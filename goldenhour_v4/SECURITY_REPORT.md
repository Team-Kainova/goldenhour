# GoldenHour v4: Security Test Report

Tested on the final delivered files, against your real `server.js` and `gemini.js`, using real attack traffic
(raw sockets, a mock Gemini server, and Chromium with hostile data). Every number below is a test I actually ran.

## Result: 6 suites, 231 checks, 0 failures (after fixes)

| Suite | Checks | Result |
|---|---|---|
| Server + AI proxy attacks (path traversal, headers, methods, CORS, rate limit, key leakage) | 102 | PASS |
| Netlify function (`gemini.js`) tested directly | 14 | PASS |
| Browser attacks (XSS, tampered storage, hostile import, forged AI reply, EXIF, consent) | 30 | PASS |
| Redaction engine (30 real-world secret formats) | 30 | PASS |
| Full app flow under the strict CSP | 41 | PASS |
| Edge cases (mobile, offline, no-WebGL, share-target, judge mode) | 15 | PASS |

## Vulnerabilities found and FIXED

| # | Severity | Finding | Fix |
|---|---|---|---|
| 1 | HIGH | AI proxy sent `Access-Control-Allow-Origin: *`: any website could make visitors' browsers spend YOUR Gemini quota | Same-origin only (optional `ALLOWED_ORIGINS` env allow-list); cross-site Origin gets 403 |
| 2 | HIGH | No rate limit on the AI proxy (quota/cost abuse) | 12 requests/min per IP (`RATE_LIMIT_PER_MIN`), 429 + Retry-After |
| 3 | HIGH | Rate limit could be dodged by forging `X-Forwarded-For` | Only the proxy-appended (last) IP is trusted, and only behind Render/`TRUST_PROXY=1`; Netlify uses its own un-forgeable IP header |
| 4 | MEDIUM | Upstream error text was returned to the browser (Google errors can quote your API key) | Upstream detail is logged server-side only; browser gets a generic message |
| 5 | MEDIUM | API key was placed in the request URL (ends up in logs) | Sent in the `x-goog-api-key` header |
| 6 | MEDIUM | CSP allowed inline scripts (`'unsafe-inline'`), no `object-src` | `script-src 'self'` only, `object-src 'none'` (app has zero inline scripts, verified) |
| 7 | MEDIUM | Static server answered POST/PUT/DELETE/TRACE and would serve ANY file type (`_headers`, `.md`, etc.) | GET/HEAD only; strict extension allow-list; config files blocked |
| 8 | MEDIUM | AI proxy accepted any agent/size/mime and unvalidated image text | Strict validation: agent allow-list, story 4000 chars, image 5.5M chars base64-only, mime allow-list, JSON content-type |
| 9 | MEDIUM | Redaction gaps: plain 12-digit Aadhaar, dashed/Hindi Aadhaar, PAN, "verification/security code" OTPs passed through | Added rules in the browser engine AND a second redaction layer on the server |
| 10 | LOW | A tampered saved case or forged AI reply with `scam_type: "__proto__"` crashed the app | Null-prototype lookup tables; invalid keys now fall back safely |
| 11 | LOW | Missing HSTS, COOP, CORP headers | Added to server.js and `_headers` |
| 12 | LOW | `_headers` began with an invisible BOM (Netlify may ignore the whole file) | Rewritten without BOM |
| 13 | LOW | Slow/complex GPU work during page load (shader) could delay load on weak phones | Shader now starts after load + idle, lower resolution on weak devices. Reload in my worst-case test fell from 9.5 s to 0.3 s |
| 14 | INFO | `//server.js` looked like a leak | Verified: it only served the home page. Path parsing is now strict anyway (400) |
| 15 | LOW | Server had no request timeouts | `requestTimeout`, `headersTimeout`, `keepAliveTimeout`, header-count limits |

## Verified safe (no change needed)
- No `eval`, `new Function`, `document.write`, inline scripts or inline event handlers anywhere.
- All user text is written with `textContent`. The 3 `innerHTML` uses only take fixed developer content.
- XSS payloads via URL params, hash, localStorage, imported JSON and a forged AI reply never executed or created elements.
- No prototype pollution from stored state, imported JSON or AI output.
- Zero third-party requests, zero cookies, no secrets in the code, no dependencies (no supply-chain exposure).
- Nothing leaves the device before the user taps "I Consent"; "text only" really omits the image.
- Screenshots are re-encoded in the browser: EXIF, GPS and camera metadata are gone before upload.
- OTP, PIN, CVV, card, Aadhaar, PAN and passwords never reach localStorage or the AI payload.
- The site cannot be embedded in another site (clickjacking blocked). Camera and geolocation are disabled.
- Service worker never caches the AI proxy and only handles same-origin GET requests.

## Residual risks (honest limits: please read)
1. **Quota abuse is reduced, not eliminated.** Anyone can call the proxy from many IPs without a browser Origin. Set a budget/quota cap and key restrictions in Google Cloud / AI Studio. This is the single most useful extra step.
2. **Rate limiting is in memory.** It resets on restart and is per-instance on Netlify.
3. **Redaction is pattern-based.** It cannot read numbers inside screenshot pixels (the app warns about this and offers text-only), and unusual formats (digits spelled out, odd spacing) can slip through.
4. **`style-src 'unsafe-inline'` remains** because the pages use inline `style=""` attributes. Script execution is still blocked.
5. **Quick Exit does not clear browser history** (the app says so).
6. Data sent to Gemini is processed by Google under their terms. That is why consent is required first.
7. Not tested: real Netlify/Render platform behaviour, TLS configuration, DDoS resilience, or a third-party penetration test. The browser tests ran in headless Chromium with software graphics.

## Recommended settings
- Render env: `GEMINI_API_KEY` (required). Optional: `RATE_LIMIT_PER_MIN` (default 12), `ALLOWED_ORIGINS`.
- Netlify env: `GEMINI_API_KEY`. Same optional variables.
- Google AI Studio / Cloud: restrict the key to the Generative Language API and set a daily quota.
- Never commit a `.env` file.
