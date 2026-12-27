# GoldenHour — First-Hour Cyber Scam Response (India)

> **Lost money to an online scam? Act in your Golden Hour.**  
> A calm, offline-first, privacy-hardened Progressive Web App (PWA) that guides Indian cyber-fraud victims through the critical first hour with step-by-step playbooks, 1930 call cards, RBI reporting-window calculators, and ready-to-send complaint drafts.

Built by **Team Kainova** for the **SnowCode Hackathon 2026 (Cybersecurity Track)**.

---

## Why GoldenHour?

In cyber-financial fraud, speed determines whether banks can place a lien/freeze on stolen funds before they hop across mule accounts. Most victims panic, lose critical minutes searching for helplines (often landing on fake customer-care numbers), or struggle to draft formal bank and NCRP complaints.

GoldenHour turns panic into a structured, private, one-step-at-a-time response—working **100% offline** with zero external runtime dependencies, and optionally enhanced by **Google Gemini** for structured triage and screenshot evidence extraction.

---

## Key Features

* **15 Indian Cyber-Scam Playbooks:** Tailored checklists mapped to ISCM / MITRE ATT&CK categories, including UPI/OTP/QR Collect Fraud, Fake "Digital Arrest", Fake Investment/Trading Apps, Fake Part-Time Job/Task Scams, Malicious APKs (RTO Challan/PM Kisan), Remote-Access Apps (AnyDesk/TeamViewer), Sextortion, Illegal Loan Apps, SIM Swap, Account Hijack, AI Voice Clone, Fake Customer Care, and Pre-Loss Protection.
* **Golden Hour Ring & Action Log:** Tracks elapsed time since the incident and timestamps every completed checklist step for bank/police follow-up.
* **1930 Call Card & Bank Call Mode:** Offline-ready, word-for-word call scripts with a built-in call timer and post-call complaint reference logger.
* **RBI Reporting Window & Complaint Drafts:** Automatically generates a Bank Dispute Letter and NCRP (`cybercrime.gov.in`) portal text (200–1,500 chars, stripped of restricted symbols), adapting to **RBI 2017 Circular** vs. **RBI 2027 Directions** based on the transaction date.
* **Check Before You Pay (Prevention Mode):** Instant offline scam verdict for suspicious SMS, WhatsApp messages, or payment requests (also supports Android Web Share Target).
* **Multilingual & Accessible:** Available in **English, Hinglish, Hindi (हिंदी), and Kannada (ಕನ್ನಡ)** with voice dictation, read-aloud (`speechSynthesis`), Big Text (Senior) mode, Calm Mode for distress/blackmail cases, and a Quick Exit button (`Esc` twice).
* **Evidence Reader & Trail Map:** Extracts amounts, 12-digit UTRs, UPI IDs, phones, and non-clickable URLs; strips EXIF/GPS metadata from screenshots locally; detects duplicate uploads/UTRs; and visualizes the mule-account money trail.
* **Export & Print:** One-page printable PDF case file, local JSON export/import, and one-tap WhatsApp Family Guardian Share.

---

## Privacy & Security by Design

GoldenHour was security-tested across **6 suites (231 checks, 0 failures)** (see [`SECURITY_REPORT.md`](./SECURITY_REPORT.md)):

* **Local-First & Stateless:** Case data autosaves only to your browser's `localStorage` and is never auto-submitted to any portal.
* **Two-Layer Secret Redaction:** OTPs, UPI PINs, CVVs, passwords, PAN, card numbers, and Aadhaar numbers are automatically stripped in the browser *and* again on the server proxy.
* **Explicit AI Consent:** Nothing is sent to Gemini until the user reviews the exact redacted payload in the **"Show What AI Will See"** modal (with an option to send text-only and omit screenshots).
* **Hardened Proxy & Headers:** Strict Content-Security-Policy (`script-src 'self'`, zero inline scripts), same-origin CORS enforcement, per-IP rate limiting (12 req/min), strict payload validation, and HSTS/COOP/CORP headers.

---

## Tech Stack

* **Frontend:** Vanilla HTML5, CSS3, ES6+ JavaScript, Canvas/WebGL (`shader.js`, `landing.js`), embedded Manrope variable font (`fonts.css`), Service Worker PWA (`sw.js`, `manifest.json`). Zero npm/CDN frontend dependencies.
* **Backend / AI Proxy:** Netlify Functions (`gemini.js`) or Node.js (`server.js`) calling `gemini-2.5-flash` with strict JSON schema output and automatic fallback to the deterministic offline rules engine.

---

## Project Structure

```text
├── index.html            # Landing site + 6-screen GoldenHour app
├── styles.css            # Dark-mode UI, Senior/Big-Text mode, 1-page print stylesheet
├── fonts.css             # Embedded Manrope variable font (zero external font requests)
├── data.js               # 15 playbooks, triggers, translations, redaction & RBI engine
├── app.js                # Core app logic, state migration, offline triage, AI consent, PDF print
├── landing.js            # Landing page interactions, beams, dotted map, physics badges
├── shader.js             # Hero WebGL background shader
├── sw.js                 # Service worker for offline PWA support
├── manifest.json         # PWA manifest & Web Share Target config
├── _headers              # Netlify security headers (CSP, HSTS, Permissions-Policy)
├── server.js             # Hardened Node.js static server + AI proxy (for Render/local)
├── netlify/functions/
│   └── gemini.js         # Hardened Netlify serverless function for Gemini API
├── SECURITY_REPORT.md    # Full security audit & test results (231 checks)
└── PASTE_GUIDE.md        # Deployment file placement checklist


## Disclaimer

**GoldenHour provides guidance, not legal advice.** It is an independent, free project and is not affiliated with the Reserve Bank of India (RBI), the Government of India, police, I4C/NCRP, or any bank. Always verify steps with your bank and [cybercrime.gov.in](https://cybercrime.gov.in).  
**National Cyber Fraud Helpline:** `1930` · **Emergency:** `112` · **Tele-MANAS Mental Health Support:** `14416`
