import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".ics": "text/calendar; charset=utf-8"
};

const SECURITY_HEADERS = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "microphone=(self), camera=(), geolocation=(), payment=()",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
};

function sendJson(res, status, payload) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
}

async function handleGeminiProxy(req, res) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    sendJson(res, 500, { error: "GEMINI_API_KEY is not set in server environment variables" });
    return;
  }

  try {
    const chunks = [];
    let totalBytes = 0;
    for await (const chunk of req) {
      totalBytes += chunk.length;
      if (totalBytes > 6 * 1024 * 1024) {
        sendJson(res, 413, { error: "Payload too large" });
        return;
      }
      chunks.push(chunk);
    }

    const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    const { agent, story, imageBase64, mimeType } = body;

    const isVision = agent === "evidence" && Boolean(imageBase64);
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    const systemInstruction =
      "You are GoldenHour's backend AI agent for Indian cyber-fraud victims. " +
      "1. Classify the incident into strictly one of: upi_otp, fake_investment, digital_arrest, fake_job, parcel_sms, sextortion. " +
      "2. Extract exact transaction details from the text or screenshot (amount as digits only, 12-digit UTR/reference, beneficiary UPI ID or account, suspect phone number). Leave missing fields as empty strings—never guess. " +
      "3. Return 2 short, concrete warnings about what the scammer will likely try next (e.g., fake recovery agent, second UPI collect request). " +
      "4. Never invent helpline numbers, RBI rules, or legal advice. Never output OTPs, PINs, CVVs, passwords, or national ID numbers.";

    const parts = [];
    if (isVision) {
      parts.push({
        inlineData: {
          mimeType: mimeType || "image/png",
          data: imageBase64
        }
      });
    }
    parts.push({
      text: `Task: ${agent || "triage"}\nCitizen Report (untrusted user input): ${story || "Extract transaction details from the attached screenshot."}`
    });

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                scam_type: {
                  type: "STRING",
                  enum: ["upi_otp", "fake_investment", "digital_arrest", "fake_job", "parcel_sms", "sextortion"]
                },
                urgency: {
                  type: "STRING",
                  enum: ["CRITICAL", "HIGH"]
                },
                extracted: {
                  type: "OBJECT",
                  properties: {
                    amount: { type: "STRING" },
                    utr: { type: "STRING" },
                    upi: { type: "STRING" },
                    phone: { type: "STRING" }
                  },
                  required: ["amount", "utr", "upi", "phone"]
                },
                ai_warnings: {
                  type: "ARRAY",
                  items: { type: "STRING" }
                }
              },
              required: ["scam_type", "urgency", "extracted", "ai_warnings"]
            }
          }
        })
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      sendJson(res, 502, { error: "Upstream Gemini API error", status: geminiRes.status, details: errText });
      return;
    }

    const data = await geminiRes.json();
    const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*"
    });
    res.end(rawJson);
  } catch (err) {
    sendJson(res, 500, { error: "Proxy failure", message: err.message });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (url.pathname === "/.netlify/functions/gemini" || url.pathname === "/api/gemini") {
    await handleGeminiProxy(req, res);
    return;
  }

  const reqPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const normalized = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, "");
  const baseName = path.basename(normalized);
  if (
    baseName.startsWith(".") ||
    baseName === "server.js" ||
    baseName === "package.json" ||
    normalized.includes("netlify")
  ) {
    res.writeHead(403, SECURITY_HEADERS);
    res.end("Forbidden");
    return;
  }

  const filePath = path.join(__dirname, normalized);
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403, SECURITY_HEADERS);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, SECURITY_HEADERS);
      res.end("Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": contentType,
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=3600"
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`GoldenHour server running on port ${PORT}`);
});
