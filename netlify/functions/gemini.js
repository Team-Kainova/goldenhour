export default async (req) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "GEMINI_API_KEY is not set in Netlify environment variables" }), {
      status: 500,
      headers
    });
  }

  try {
    const { agent, story, imageBase64, mimeType } = await req.json();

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
      return new Response(
        JSON.stringify({ error: "Upstream Gemini API error", status: geminiRes.status, details: errText }),
        { status: 502, headers }
      );
    }

    const data = await geminiRes.json();
    const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

    return new Response(rawJson, { status: 200, headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Proxy failure", message: err.message }), {
      status: 500,
      headers
    });
  }
};