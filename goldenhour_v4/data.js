// GOLDENHOUR DATA v4: original rules engine, 15 playbooks, translations, plus additions at the bottom.
// ============================================================
// GOLDENHOUR DATA & DETERMINISTIC RULES ENGINE (Track 3)
// ============================================================
window.GOLDENHOUR = {
  TRIAGE_RULES: {
    protective_negatives: [
      "do not share", "never share", "will never ask", "share mat karo",
      "kabhi share nahi", "साझा न करें", "शेयर न करें"
    ],
    triage_triggers: {
      digital_arrest: ["cbi", "digital arrest", "warrant", "narcotics", "customs", "fedex", "kisi ko mat batana", "safe account", "video call par rehna"],
      sextortion: ["nude", "intimate", "private video", "blackmail", "sextort", "viral", "contacts"],
      fake_investment: ["guaranteed returns", "double your money", "stock tips", "vip telegram", "vip whatsapp", "withdrawal tax"],
      fake_job: ["work from home", "part-time job", "youtube likes", "prepaid task", "ghar baithe", "commission task"],
      parcel_sms: [".apk", "anydesk", "teamviewer", "quicksupport", "screen share", "kyc link", "bit.ly"],
      upi_otp: ["collect request", "enter upi pin to receive", "scan qr to receive", "electricity disconnect", "bijli", "otp", "refund pin"]
    }
  },

  BANK_HELPLINES: [
    { name: "State Bank of India (SBI)", number: "1800 11 1109", alt: "1800 1234" },
    { name: "HDFC Bank", number: "1800 1600", alt: "1800 2600" },
    { name: "ICICI Bank", number: "1800 2662", alt: "1800 1080" },
    { name: "Axis Bank", number: "1800 419 5577", alt: "1860 419 5555" },
    { name: "Kotak Mahindra Bank", number: "1800 209 0000", alt: "1860 266 2666" },
    { name: "Canara Bank", number: "1800 103 0018", alt: "1800 208 3333" },
    { name: "Punjab National Bank (PNB)", number: "1800 180 2222", alt: "1800 180 2345" },
    { name: "Bank of Baroda", number: "1800 258 4455", alt: "1800 102 4455" },
    { name: "NPCI BHIM / UPI Dispute Line", number: "1800 120 1740", alt: "upihelp@npci.org.in" }
  ],

  PLAYBOOKS: {
    upi_otp: {
      name: "UPI / OTP / QR Collect Fraud",
      iscm: "ISCM: FIN · ATT&CK T1657 / T1660",
      calmMode: false,
      steps: [
        { title: "Call 1930 immediately", why: "Starts the inter-bank CFCFRMS fund-freeze alert before money hops to mule accounts. Save the SMS acknowledgement number." },
        { title: "Call your bank's 24×7 fraud helpline", why: "Block your UPI ID / card and register an unauthorised transaction dispute. Get a written complaint reference number." },
        { title: "Stop all contact & reject collect requests", why: "Remember: you NEVER enter your UPI PIN or scan a QR code to receive a refund." },
        { title: "File on cybercrime.gov.in within 24 hours", why: "Use your 1930 acknowledgement number, 12-digit UTR, and screenshots to lock the formal case." },
        { title: "Preserve all evidence (do not delete anything)", why: "Keep bank debit SMS, UPI app receipt, call logs, and suspect UPI ID for bank/police verification." }
      ],
      warnings: [
        "Scammers often call back posing as 'bank refund support' and send a UPI Collect Request—declining it stops a second debit.",
        "Do not search Google for bank customer care numbers; use only the verified number on your card or above."
      ]
    },
    digital_arrest: {
      name: "Fake 'Digital Arrest' Impersonation",
      iscm: "ISCM: NFIN · ATT&CK T1684.001",
      calmMode: true,
      steps: [
        { title: "Disconnect the video/voice call right now", why: "I4C confirms: NO real police, CBI, ED, customs, or court ever arrests anyone over Skype, WhatsApp, or video call." },
        { title: "Call a trusted family member immediately", why: "Scammers rely on isolating you ('don't tell anyone'). Breaking silence breaks their hold." },
        { title: "If you transferred money, call 1930 immediately", why: "Report the beneficiary account and UTR to trigger an urgent lien/freeze." },
        { title: "Contact your bank & uninstall remote-access apps", why: "If you installed AnyDesk/TeamViewer, uninstall it immediately and change banking passwords from another device." },
        { title: "File on cybercrime.gov.in & Sanchar Saathi Chakshu", why: "Upload screenshots of the fake warrant/caller and report the spoofed phone number." }
      ],
      warnings: [
        "They will call back from new numbers threatening that an arrest team is outside your door. It is a bluff—block and ignore.",
        "Never pay a 'verification deposit' to an 'RBI Safe Account'—no such account exists."
      ]
    },
    fake_investment: {
      name: "Fake Investment / Trading App Scam",
      iscm: "ISCM: FIN · ATT&CK T1657",
      calmMode: false,
      steps: [
        { title: "Stop paying 'withdrawal tax' or 'margin fees'", why: "The profits shown inside the fake trading app are fabricated numbers. Paying more will not unlock withdrawals." },
        { title: "Call 1930 immediately with all UTR numbers", why: "Report every bank/UPI transfer made to the syndicate's accounts so CFCFRMS can mark liens." },
        { title: "Notify your bank's fraud desk immediately", why: "Log each transaction as fraudulent and secure your banking credentials." },
        { title: "Screenshot the WhatsApp/Telegram group & app", why: "Capture admin phone numbers, fake SEBI certificates, APK download links, and bank account details before they delete the group." },
        { title: "File formal complaint on cybercrime.gov.in", why: "Attach your transaction list and screenshots under Financial Cyber Crime." }
      ],
      warnings: [
        "Expect a fake 'SEBI recovery officer' or 'cyber lawyer' to message you offering to unlock your frozen balance for a fee. Block immediately.",
        "Admins will soon kick you from the group and delete chat history—take screenshots now."
      ]
    },
    fake_job: {
      name: "Fake Part-Time Job / Task Scam",
      iscm: "ISCM: FIN · ATT&CK T1657",
      calmMode: false,
      steps: [
        { title: "Stop depositing 'prepaid task' unlock money", why: "Small early payouts are bait to make you deposit larger sums that stay locked forever." },
        { title: "Call 1930 immediately", why: "Provide every UPI/bank UTR from your deposits to attempt a mule-account hold." },
        { title: "Report to your bank & freeze compromised channels", why: "Register the fraud complaint and obtain a bank reference number." },
        { title: "Save Telegram/WhatsApp chats & recruiter handles", why: "Export chats and screenshot usernames, task portal URLs, and payment receipts." },
        { title: "File on cybercrime.gov.in & Chakshu", why: "Submit the consolidated incident description and report the recruiter numbers." }
      ],
      warnings: [
        "The 'mentor' will claim one final deposit will release your entire commission—this is the classic sunk-cost trap.",
        "Do not let them use your bank account to 'receive and forward' money—that turns you into a money mule."
      ]
    },
    parcel_sms: {
      name: "Parcel / SMS Phishing / Malicious APK",
      iscm: "ISCM: FIN · ATT&CK T1660 (Mobile)",
      calmMode: false,
      steps: [
        { title: "Turn on Airplane Mode if you installed an APK", why: "Stops silent SMS-forwarding malware from stealing OTPs while you secure your accounts." },
        { title: "Call 1930 & your bank from a DIFFERENT phone", why: "Freeze your bank account, UPI, and cards immediately before further debits happen." },
        { title: "Change banking & email passwords from another device", why: "Assume any password entered on the infected phone is compromised." },
        { title: "Back up photos, then factory-reset the infected phone", why: "Malicious banking APKs hide as system services; a reset ensures complete removal." },
        { title: "File on cybercrime.gov.in & Sanchar Saathi Chakshu", why: "Report the phishing SMS, shortened link, and APK filename." }
      ],
      warnings: [
        "Malicious APKs silently forward your incoming OTPs to attackers—leaving the phone online risks draining every linked bank account.",
        "Do not tap the link again to 'check' it."
      ]
    },
    sextortion: {
      name: "Sextortion / Video-Call Blackmail",
      iscm: "ISCM: NFIN · ATT&CK T1657",
      calmMode: true,
      steps: [
        { title: "Do NOT pay any money", why: "Paying never deletes the video—it proves you will pay and triggers repeated demands." },
        { title: "Lock down & deactivate social media accounts", why: "Set Instagram/Facebook/WhatsApp privacy to 'Nobody' or temporarily deactivate so they cannot harvest your contacts." },
        { title: "Save evidence before blocking", why: "Screenshot the threats, caller number, profile URLs, and any UPI IDs they sent." },
        { title: "Report on cybercrime.gov.in (anonymous option available)", why: "Use the Women/Children or Other Cyber Crime category. If you already paid money, also call 1930 immediately." },
        { title: "Talk to someone you trust or call Tele-MANAS (14416)", why: "You are the victim of a crime, not at fault. Support is free and confidential." }
      ],
      warnings: [
        "Scammers often call back posing as a 'YouTube/Cyber Police officer' demanding a fee to delete the clip—it is the same gang.",
        "Block every new number without replying."
      ]
    }
  },

  DEMO_CASES: {
    upi_otp: {
      story: "Received an urgent SMS claiming my home electricity will be disconnected tonight at 9:30 PM. Caller told me to pay Rs 10 verification on a link http://bill-pay-now.xyz and approve a UPI collect request. Rs 48,500 was debited from my bank account to powerbill.desk@okexample, UTR 412345678901, caller phone 9876500000.",
      amount: "48500", utr: "412345678901", upi: "powerbill.desk@okexample", phone: "+91-9876500000", urls: ["http://bill-pay-now.xyz"], date: "2026-12-11"
    },
    digital_arrest: {
      story: "A man on WhatsApp video call claimed to be Inspector Verma from CBI cyber crime branch. He said a FedEx parcel in my name had drugs, showed an arrest warrant, told me kisi ko mat batana and stay on video call, and forced me to transfer Rs 1,50,000 to RBI Safe Account via UPI safe.verify@okexample UTR 509876543210.",
      amount: "150000", utr: "509876543210", upi: "safe.verify@okexample", phone: "+91-9000011223", urls: [], date: "2026-12-11"
    },
    fake_investment: {
      story: "Joined a VIP WhatsApp stock trading group promising 40% monthly guaranteed returns. Installed their trading app and transferred Rs 35,000 to trade.vip@okexample (UTR 611223344556). Now they blocked withdrawal and are demanding 20% withdrawal tax to unlock.",
      amount: "35000", utr: "611223344556", upi: "trade.vip@okexample", phone: "+91-9111122334", urls: ["http://vip-trade-app.top"], date: "2026-12-11"
    }
  },

  I18N: {
    en: {
      heroH1: "Lost money to a scam? Breathe. We will walk you through this.",
      heroSub: "Tell us what happened by voice or text, upload screenshots, and get your exact 1930 checklist + bank & cybercrime complaints in 60 seconds.",
      panicBtn: "🚨 I JUST GOT SCAMMED"
    },
    hi: {
      heroH1: "स्कैम में पैसे चले गए? घबराएं नहीं, हम आपके साथ हैं।",
      heroSub: "बोलकर या लिखकर बताएं क्या हुआ, स्क्रीनशॉट अपलोड करें और 60 सेकंड में 1930 चेकलिस्ट और बैंक शिकायत तैयार करें।",
      panicBtn: "🚨 मेरे साथ अभी स्कैम हुआ है"
    },
    kn: {
      heroH1: "ವಂಚನೆಯಲ್ಲಿ ಹಣ ಕಳೆದುಕೊಂಡಿದ್ದೀರಾ? ಗಾಬರಿಯಾಗಬೇಡಿ, ನಾವು ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತೇವೆ.",
      heroSub: "ಏನಾಯಿತು ಎಂದು ಮಾತನಾಡಿ ಅಥವಾ ಬರೆಯಿರಿ, ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು 60 ಸೆಕೆಂಡುಗಳಲ್ಲಿ 1930 ಕ್ರಮಗಳು ಹಾಗೂ ದೂರು ಪತ್ರ ಪಡೆಯಿರಿ.",
      panicBtn: "🚨 ನನಗೆ ಈಗ ವಂಚನೆಯಾಗಿದೆ"
    }
  },

  QUIZ_ITEMS: [
    {
      q: "1. Someone calls saying: 'I am from Cyber Police Recovery Cell. Pay ₹2,500 processing fee to release your frozen ₹48,500.'",
      isScam: true,
      why: "SCAM! Official refunds via banks or the MHA Money Restoration Module NEVER charge a fee."
    },
    {
      q: "2. You get an SMS: '482913 is your OTP for Rs 500. Bank never asks for OTP. Do not share.'",
      isScam: false,
      why: "GENUINE ALERT. It contains protective wording and does not ask you to call a private number or click a link."
    },
    {
      q: "3. A caller on video says: 'A CBI warrant is out. Stay on camera, kisi ko mat batana, transfer to RBI Safe Account.'",
      isScam: true,
      why: "SCAM! Indian law has no 'digital arrest' and there is no such thing as an RBI Safe Account."
    }
  ],

  normalizeDigits(str) {
    return str.replace(/[०-९]/g, d => String(d.charCodeAt(0) - 0x0966));
  },

  redactSecrets(raw) {
    let clean = this.normalizeDigits(raw);
    let redacted = false;
    const mark = (rx, repl) => {
      if (rx.test(clean)) { redacted = true; clean = clean.replace(rx, repl); }
    };

    mark(/\b\d{4,8}\b(?=\s+is\s+(?:your\s+|the\s+)?(?:otp|one[- ]time))/gi, "[SECRET REMOVED]");
    mark(/(?:\b(?:otp|pin|mpin|cvv|cvc|password|passcode)\b|ओटीपी|पिन|पासवर्ड)(?:(?!rs\b|inr\b|₹|rupee)[^\d\n]){0,20}\d{2,8}/gi, "[SECRET REMOVED]");
    mark(/\b\d{4}\s\d{4}\s\d{4}\b/g, "[ID REMOVED]");
    mark(/\b\d{4}-\d{4}-\d{4}\b/g, "[ID REMOVED]");
    mark(/(?:\baadhaar\b|\baadhar\b|\buid\b|आधार|ಆಧಾರ್)(?:(?!rs\b|inr\b|₹|rupee)[^\d\n]){0,20}\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/gi, "[ID REMOVED]");
    mark(/\b[A-Z]{5}\d{4}[A-Z]\b/g, "[ID REMOVED]");
    mark(/\b(?:verification|security|auth(?:entication)?|login|access|reset|confirmation)\s+code\b(?:(?!rs\b|inr\b|₹|rupee)[^\d\n]){0,20}\d{4,8}\b/gi, "[SECRET REMOVED]");
    mark(/\b(?:\d[ -]?){12,18}\d\b/g, m => {
      const d = m.replace(/\D/g, "");
      return d.length === 12 ? m : "X".repeat(d.length - 4) + d.slice(-4);
    });

    const mentionsSecret = /\b(?:otps?|pins?|mpin|cvv|cvc|passwords?|passcodes?)\b|ओटीपी|पिन|पासवर्ड/i;
    clean = clean.replace(/[^.!?\n।]+[.!?\n।]?/g, sent => {
      if (!mentionsSecret.test(sent)) return sent;
      return sent.replace(/(?<![\w.,:/₹-])\d{4,8}(?![\w,:/-])/g, (code, offset) => {
        if (code.length === 4 && +code >= 1900 && +code <= 2099) return code;
        if (/(?:rs\.?|inr|₹|rupees?)\s*$/i.test(sent.slice(0, offset))) return code;
        redacted = true;
        return "[SECRET REMOVED]";
      });
    });
    return { clean, redacted };
  },

  extractFromText(text) {
    const norm = this.normalizeDigits(text);
    const amtM = norm.match(/(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i);
    const utrM = norm.match(/(?<!\d)(\d{12})(?!\d)/);
    const upiM = norm.match(/\b([\w.-]{2,}@[a-z][\w.-]{1,})\b/i);
    const phoneM = norm.match(/(?<!\d)(?:\+?91[\s-]?)?([6-9]\d{9})(?!\d)/);
    const urls = norm.match(/https?:\/\/[^\s]+/gi) || [];
    return {
      amount: amtM ? amtM[1].replace(/,/g, "") : "",
      utr: utrM ? utrM[1] : "",
      upi: upiM ? upiM[1] : "",
      phone: phoneM ? "+91-" + phoneM[1] : "",
      urls
    };
  },

  offlineTriage(story) {
    const s = story.toLowerCase();
    const hasProtective = this.TRIAGE_RULES.protective_negatives.some(p => s.includes(p));
    const hasLossSignal = /(?:debited|lost|transferred|cut|blocked|warrant|arrest|anydesk|paid|scam)/.test(s);
    const isBenignAlert = hasProtective && !hasLossSignal;

    const order = ["digital_arrest", "sextortion", "fake_investment", "fake_job", "parcel_sms", "upi_otp"];
    for (const key of order) {
      if (this.TRIAGE_RULES.triage_triggers[key].some(t => s.includes(t))) {
        return { scam_type: key, urgency: "CRITICAL", isBenignAlert };
      }
    }
    return { scam_type: "upi_otp", urgency: "CRITICAL", isBenignAlert };
  },

  writeComplaint(details, todayIso) {
    const pb = this.PLAYBOOKS[details.scamType] || this.PLAYBOOKS.upi_otp;
    const bank = this.BANK_HELPLINES[details.selectedBankIdx]?.name || "[Bank Name]";
    const amt = details.evidence.amount ? `Rs ${Number(details.evidence.amount).toLocaleString("en-IN")}` : "[Amount Debited]";
    const utr = details.evidence.utr || "[12-Digit UTR / Transaction ID]";
    const upi = details.evidence.upi || "[Beneficiary UPI ID / Account]";
    const phone = details.evidence.phone || "[Suspect Phone Number]";
    const txnDateStr = details.evidence.date || todayIso;
    const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

    const isNewRegime = txnDateStr >= "2027-01-01";
    const isPureDeception = ["fake_investment", "fake_job"].includes(details.scamType);
    const amtNum = Number(details.evidence.amount) || 0;
    const compEligible = amtNum > 0 && amtNum <= 50000 && !isPureDeception;
    const smsLine = details.missingSmsAlert
      ? (isNewRegime
          ? "\n• Note: I did not receive a mandatory SMS alert for a debit above Rs 500, which constitutes bank negligence under Para 76D / 4(20B)(ii), entitling me to Zero Liability under Para 76L."
          : "\n• Note: I did not receive a bank debit alert, placing the burden of proof and Zero Liability on the bank under 2017 Circular Para 5, 6(i) & 12.")
      : "";

    const regimeBadge = isNewRegime ? "RBI 2027 Directions" : "RBI 2017 Circular";
    const rbiSummary = isNewRegime
      ? "RBI 2026-27 Customer Protection Directions (transactions on/after 1 Jan 2027): Bank bears burden of proof (76K). Bank fault or missing SMS alert >Rs 500 = Zero Liability (76L). Third-party breach reported within 5 calendar days = Zero Liability (76M). Note: 5-day shadow reversal applies to credit cards only. " +
        (isPureDeception ? "Pure deception/investment scams without credential theft or coercion have uncertain coverage under 4(15A)—request manual review." : "Bona fide losses <=Rs 50,000 reported to both 1930/NCRP and bank within 5 days may qualify for 85% compensation up to Rs 25,000 (76T).")
      : "RBI Circular DBR.No.Leg.BC.78/09.07.005/2017-18 (transactions before 1 Jan 2027): Bank bears burden of proof (Para 12). Report within 3 working days of alert for Zero Liability on bank/third-party breach (Para 6). Provisional shadow credit due within 10 working days for all unauthorised EBTs (Para 9); full resolution within 90 days (Para 10).";

    const rbiAsks = isNewRegime
      ? `1. Register this fraud complaint and provide the complaint number and timestamp (Para 76I).\n2. Trigger an immediate inter-bank lien/freeze on the beneficiary account via CFCFRMS.\n3. The bank carries the burden of proving customer liability (Para 76K). Reverse any unauthorised debit with value-dating (Para 76R)${compEligible ? ", or if reviewed under Para 76N, share the Annex II(1) form for Para 76T compensation" : ""}.\n4. Decide and reply in writing within 45 calendar days (Para 76Q), stating written reasons for any rejection (Para 76S).${smsLine}`
      : `1. Register this unauthorised electronic banking transaction complaint and issue a written acknowledgement.\n2. Trigger an immediate inter-bank freeze/lien on the beneficiary account.\n3. Under RBI Circular DBR.No.Leg.BC.78/09.07.005/2017-18 (Para 12), the burden of proving customer liability rests on the bank. Please provide provisional shadow credit within 10 working days (Para 9) and resolve within 90 days (Para 10).${smsLine}`;

    const bankLetter = `Date: ${today}
To: The Branch Manager / Principal Nodal Officer
${bank}

Subject: Urgent Fraudulent Transaction Dispute (${pb.name}) — Request for Immediate Freeze & Reversal

Dear Sir/Madam,

I, [Your Full Name], holding account ending [Last 4 Digits] with ${bank}, report the following fraudulent electronic banking transaction and request immediate action:

• Fraud Category: ${pb.name}
• Transaction Date: ${txnDateStr}
• Debited Amount: ${amt}
• UTR / Transaction Ref: ${utr}
• Suspect Beneficiary: ${upi}
• Suspect Contact: ${phone}
• 1930 / NCRP Acknowledgement No.: [Enter 1930 Ack Number]

Incident Summary:
${details.story || "[Describe who contacted you, how, and what happened.]"}

My Requests under RBI Directions:
${rbiAsks}

If I do not receive a satisfactory reply within the RBI timeline, I reserve the right to approach the RBI Ombudsman under RB-IOS 2026 (cms.rbi.org.in, helpline 14448) within 90 days.

Yours faithfully,
[Your Full Name]
[Phone Number] | [Email] | [Signature]

Note: Prepared with GoldenHour (guidance, not legal advice). Verify all facts before signing.`;

    let portalText = `I am reporting a financial cyber fraud (${pb.name}) on ${txnDateStr} involving a loss of ${amt} from my ${bank} account. Transaction Ref UTR is ${utr}, transferred to beneficiary ${upi} (suspect contact ${phone}). Incident details: ${details.story || "Fraudulent transaction occurred and was reported immediately."} I have contacted the 1930 helpline and my bank to request an urgent freeze on the beneficiary account and trace the money trail. All transaction alerts and screenshots are preserved for investigation.`;
    portalText = portalText.replace(/[#$^*<>]/g, "").replace(/\s+/g, " ").trim();
    if (portalText.length < 200) {
      portalText += " Kindly register this complaint, initiate inter-bank lien marking through CFCFRMS, and share the official acknowledgement number for follow-up with my bank.";
    }
    portalText = portalText.slice(0, 1490);

    return { regimeBadge, rbiSummary, bankLetter, portalText };
  }
};

// ---- Extra playbooks, triggers and language packs (moved here from index.html) ----
  window.GOLDENHOUR.EXTRA_PLAYBOOKS = {
    malicious_apk: {
      name: "Malicious APK (RTO Challan / PM Kisan / Bank APK)",
      iscm: "ISCM: FIN · ATT&CK T1660 (Mobile)",
      calmMode: false,
      steps: [
        { title: "Turn on Airplane Mode immediately", why: "Cuts off silent SMS/OTP forwarding malware so attackers cannot drain accounts." },
        { title: "Call 1930 & your bank from a DIFFERENT phone", why: "Freeze UPI, cards, and net-banking immediately before more debits happen." },
        { title: "Uninstall the unknown APK & revoke Accessibility/SMS permissions", why: "Check Settings -> Apps for recently installed apps with blank names or 'Challan/Kisan/Bank'." },
        { title: "Change banking & email passwords from another clean device", why: "Assume credentials typed on the infected phone were captured." },
        { title: "Back up photos, then factory-reset the phone & file on NCRP", why: "Banking trojans hide deep in Android; a reset ensures full removal." }
      ],
      warnings: ["Do not turn mobile data or Wi-Fi back on until your bank accounts are frozen and the APK is removed."]
    },
    remote_access: {
      name: "Remote-Access App Scam (AnyDesk / TeamViewer / QuickSupport)",
      iscm: "ISCM: FIN · ATT&CK T1219",
      calmMode: false,
      steps: [
        { title: "Disconnect Wi-Fi & mobile data right now", why: "Immediately kicks the scammer off your live screen." },
        { title: "Uninstall AnyDesk / TeamViewer / RustDesk / QuickSupport", why: "Removes persistent unattended remote control." },
        { title: "Call 1930 & your bank from another phone if any debit occurred", why: "Register a fraud dispute and request a beneficiary lien." },
        { title: "Change UPI PIN, banking passwords & revoke unknown devices", why: "Lock out any session they observed on your screen." },
        { title: "Report the caller number on Sanchar Saathi Chakshu & NCRP", why: "Helps block the scammer's telecom line." }
      ],
      warnings: ["No genuine bank, courier, or electricity board ever asks you to install a screen-sharing app."]
    },
    loan_app: {
      name: "Illegal Loan-App Harassment & Morphed Photos",
      iscm: "ISCM: NFIN · Extortion",
      calmMode: true,
      steps: [
        { title: "Do NOT pay further extortion demands", why: "Paying illegal loan apps never stops harassment; they keep demanding more." },
        { title: "Warn your close contacts proactively", why: "Send a short message: 'My phone was targeted by a fake loan app scam—ignore any morphed messages.'" },
        { title: "Save screenshots of threats, app name, UPI IDs & numbers", why: "Do not delete chats before capturing evidence for police." },
        { title: "Uninstall the loan app & revoke Contacts/Gallery permissions", why: "Stops further contact-list harvesting." },
        { title: "File on cybercrime.gov.in & call Tele-MANAS (14416) if stressed", why: "Report under Cyber Crime / Harassment; free emotional support is available 24x7." }
      ],
      warnings: ["Scammers may pose as 'recovery lawyers' offering to delete your photos for a fee—block them."]
    },
    account_hijack: {
      name: "WhatsApp / Social Media Account Hijack",
      iscm: "ISCM: NFIN · Account Takeover",
      calmMode: false,
      steps: [
        { title: "Warn friends & family on another channel immediately", why: "Hijackers message your contacts asking for urgent 'emergency' UPI transfers." },
        { title: "Re-register WhatsApp with your SIM & enable Two-Step Verification", why: "Logs out the attacker; if locked out, email support@whatsapp.com with your number." },
        { title: "Check Linked Devices & log out all unknown sessions", why: "Attackers often stay logged in via WhatsApp Web." },
        { title: "Change email & social passwords and enable 2FA", why: "Prevents password-reset hijacking." },
        { title: "Report on cybercrime.gov.in & Chakshu", why: "Documents impersonation in case any contact sends money." }
      ],
      warnings: ["Never share a 6-digit WhatsApp verification code or dial *21* / *401* call-forwarding codes."]
    },
    sim_swap: {
      name: "SIM Swap / Lost Phone / Sudden 'No Signal'",
      iscm: "ISCM: FIN · Telecom Hijack",
      calmMode: false,
      steps: [
        { title: "Call your telecom operator immediately from another phone", why: "Verify if a duplicate SIM was issued without your consent and block it." },
        { title: "Call your bank & 1930 immediately", why: "Freeze UPI/net-banking before attackers receive your bank OTPs on the swapped SIM." },
        { title: "Block lost/stolen phone IMEI on Sanchar Saathi (CEIR)", why: "Prevents the stolen handset from working on Indian networks." },
        { title: "Check TAFCOP (tafcop.sancharsaathi.gov.in) for unauthorized SIMs", why: "Report any mobile numbers issued in your name without consent." },
        { title: "File on cybercrime.gov.in & lock Aadhaar biometrics", why: "Prevents misuse of your identity for new SIMs or AePS withdrawals." }
      ],
      warnings: ["Sudden 'No Service' after missed calls from unknown numbers is a classic SIM-swap warning sign."]
    },
    fake_support: {
      name: "Fake Customer Care Number (Search Ad Scam)",
      iscm: "ISCM: FIN · Impersonation",
      calmMode: false,
      steps: [
        { title: "Hang up immediately & do not follow any SMS link", why: "The number found on search/maps was a scammer's fake helpline." },
        { title: "Call 1930 & your bank using the number on the back of your card", why: "Only trust the number printed on your physical card or inside your official bank app." },
        { title: "Reject all UPI collect requests & uninstall any app they suggested", why: "Fake support agents commonly push AnyDesk or 'refund collect' requests." },
        { title: "Save call logs, fake number & debit UTR", why: "Needed for bank dispute and NCRP." },
        { title: "Report the fake number on Sanchar Saathi Chakshu & NCRP", why: "Helps telecom authorities disconnect the scammer's number." }
      ],
      warnings: ["Never enter your UPI PIN or share an OTP to 'verify' or 'receive' a refund."]
    },
    qr_receive: {
      name: "Receive-Money / QR Code / Marketplace Scam",
      iscm: "ISCM: FIN · Collect Fraud",
      calmMode: false,
      steps: [
        { title: "Stop scanning QR codes or entering your UPI PIN", why: "Golden rule: You NEVER enter your UPI PIN or scan a QR code to RECEIVE money." },
        { title: "Call 1930 immediately if money was debited", why: "Provide the 12-digit UTR and suspect UPI ID to trigger a lien." },
        { title: "Report to your bank via the official helpline on your card", why: "Register the fraud complaint and get a reference number." },
        { title: "Screenshot the buyer/seller chat, QR code & payment receipt", why: "Preserves proof before the scammer deletes the listing." },
        { title: "File on cybercrime.gov.in", why: "Submit your UTR, amount, and screenshots." }
      ],
      warnings: ["Scammers often say 'the first transfer failed, try once more with double amount'—hang up."]
    },
    voice_clone: {
      name: "AI Voice Clone / 'Beta Emergency' Family Scam",
      iscm: "ISCM: FIN · Social Engineering",
      calmMode: true,
      steps: [
        { title: "Hang up & call your family member directly on their saved number", why: "Scammers clone voices or fake police/hospital emergencies to create panic." },
        { title: "Verify using a private family question or code word", why: "An AI voice clone cannot answer a personal memory only your family knows." },
        { title: "If money was already sent, call 1930 & your bank immediately", why: "Give the UTR and beneficiary account to attempt a freeze." },
        { title: "Report the caller number on Sanchar Saathi Chakshu", why: "Flags the spoofed/scam number." },
        { title: "File on cybercrime.gov.in if money was lost", why: "Lock the official complaint with your acknowledgement number." }
      ],
      warnings: ["Never transfer money because of an urgent voice call without independent callback verification."]
    },
    pre_loss: {
      name: "Pre-Loss Protection (Shared OTP / Link / App — No Debit Yet)",
      iscm: "ISCM: PREV · Containment",
      calmMode: false,
      steps: [
        { title: "Temporarily block/freeze your card & UPI in your official bank app", why: "Stops any delayed unauthorized debit before it happens." },
        { title: "If you installed an app or clicked a link, turn off internet & uninstall it", why: "Prevents background OTP theft or remote control." },
        { title: "Change your UPI PIN, net-banking & email passwords", why: "Invalidates any credentials the scammer may have captured." },
        { title: "Monitor SMS & bank statement for the next 48 hours", why: "If any unauthorized debit appears, call 1930 and your bank immediately." },
        { title: "Report the suspicious number/link on Sanchar Saathi Chakshu", why: "Helps protect others even when no money was lost." }
      ],
      warnings: ["You caught this in time. Ignore any follow-up call claiming 'your account will be blocked unless you share another OTP'."]
    }
  };

  window.GOLDENHOUR.EXTRA_TRIGGERS = {
    malicious_apk: [".apk", "challan.apk", "pm kisan", "kisan.apk", "rto challan", "install app"],
    remote_access: ["anydesk", "teamviewer", "quicksupport", "rustdesk", "screen share"],
    loan_app: ["loan app", "morphed", "harass", "contacts list", "recovery agent loan"],
    account_hijack: ["whatsapp hacked", "account hacked", "instagram hacked", "6 digit code", "*21*", "*401*"],
    sim_swap: ["no signal", "sim swap", "sim blocked", "phone stolen", "phone lost", "no service"],
    fake_support: ["google number", "customer care number", "helpline from google", "fake customer care"],
    qr_receive: ["scan qr to receive", "enter upi pin to receive", "olx", "army officer", "receive money qr"],
    voice_clone: ["voice clone", "ai voice", "beta emergency", "son arrested", "accident hospital money"],
    pre_loss: ["no money lost", "didn't lose money", "paisa nahi gaya", "clicked link", "shared otp but"]
  };

  window.GOLDENHOUR.LANG_PACK = {
    en: {
      htmlLang: "en", speechLang: "en-IN",
      heroH1: "Scam happened or worried right now? Pick what matches best.",
      heroSub: "Fast reporting helps banks place lien alerts earlier. Everything stays private on your device.",
      btnLive: "Scammer is on the line now", btnLiveSub: "Fake CBI/police call, threats, or live screen-share",
      btnMoney: "Money was debited", btnMoneySub: "UPI, card, QR, job, or trading scam",
      btnPreloss: "Shared OTP / link / app — no debit yet", btnPrelossSub: "Stop damage before any money moves",
      btnBlackmail: "Photo, video, or loan-app threat", btnBlackmailSub: "Sextortion, morphed photos, or harassment",
      prevTitle: "Check Before You Pay (Suspicious Message?)",
      nav: ["Home", "Story", "Plan", "Papers", "Trail", "Care"],
      callScript: (bank, amt, utr) =>
`"Hello, I am reporting an urgent cyber fraud transaction from my ${bank} account.
1. Amount debited: ${amt}.
2. Transaction UTR / Ref: ${utr}.
3. Please block my compromised UPI/card immediately, mark this as an unauthorised fraud transaction, and trigger a lien/freeze on the beneficiary account.
4. Please give me my complaint reference number via SMS right now."`
    },
    hinglish: {
      htmlLang: "hi-Latn", speechLang: "hi-IN",
      heroH1: "Scam hua hai ya abhi darr lag raha hai? Jo match kare uspe tap karo.",
      heroSub: "Jaldi report karne se bank ko paise freeze karne ka mauka milta hai. Sab data sirf aapke phone mein rehta hai.",
      btnLive: "Scammer abhi line par hai", btnLiveSub: "Fake CBI/police call, dhamki, ya screen-share",
      btnMoney: "Paisa account se kat gaya", btnMoneySub: "UPI, card, QR, job ya trading scam",
      btnPreloss: "OTP / link / app diya — paisa nahi gaya", btnPrelossSub: "Paisa katne se pehle account bachao",
      btnBlackmail: "Photo, video ya loan-app ki dhamki", btnBlackmailSub: "Sextortion, morphed photo ya harassment",
      prevTitle: "Paise Bhejne Se Pehle Check Karo",
      nav: ["Home", "Story", "Plan", "Papers", "Trail", "Care"],
      callScript: (bank, amt, utr) =>
`"Namaste, mere ${bank} account se urgent cyber fraud transaction hua hai.
1. Kitna paisa kata: ${amt}.
2. Transaction UTR / Ref number: ${utr}.
3. Kripya mera UPI/card turant block karein, isey unauthorised fraud mark karein aur beneficiary account par lien/freeze lagwayein.
4. Kripya mujhe SMS par complaint reference number abhi dijiye."`
    },
    hi: {
      htmlLang: "hi", speechLang: "hi-IN",
      heroH1: "क्या अभी स्कैम हुआ है या शक है? जो सही लगे उस पर टैप करें।",
      heroSub: "जल्दी रिपोर्ट करने से बैंक को पैसे होल्ड करने में मदद मिलती है। आपका डेटा सिर्फ आपके फोन में रहता है।",
      btnLive: "स्कैमर अभी कॉल पर है", btnLiveSub: "नकली CBI/पुलिस कॉल, धमकी या स्क्रीन-शेयर",
      btnMoney: "पैसे कट गए हैं", btnMoneySub: "UPI, कार्ड, QR, जॉब या ट्रेडिंग स्कैम",
      btnPreloss: "OTP/लिंक/ऐप दिया — पैसे नहीं कटे", btnPrelossSub: "नुकसान होने से पहले खाता सुरक्षित करें",
      btnBlackmail: "फोटो, वीडियो या लोन-ऐप की धमकी", btnBlackmailSub: "ब्लैकमेल, मॉर्फ्ड फोटो या उत्पीड़न",
      prevTitle: "पैसे भेजने से पहले संदेश जांचें",
      nav: ["होम", "विवरण", "प्लान", "दस्तावेज़", "ट्रेल", "मदद"],
      callScript: (bank, amt, utr) =>
`"नमस्ते, मेरे ${bank} खाते से तुरंत साइबर फ्रॉड लेनदेन हुआ है।
1. कटी हुई राशि: ${amt}।
2. ट्रांजैक्शन UTR / रेफरेंस नंबर: ${utr}।
3. कृपया मेरा UPI/कार्ड तुरंत ब्लॉक करें, इसे अनधिकृत फ्रॉड दर्ज करें और लाभार्थी खाते पर लियन/फ्रीज लगाएं।
4. कृपया मुझे अभी SMS द्वारा शिकायत संख्या दें।"`
    },
    kn: {
      htmlLang: "kn", speechLang: "kn-IN",
      heroH1: "ಈಗ ವಂಚನೆಯಾಗಿದೆಯೇ ಅಥವಾ ಅನುಮಾನವಿದೆಯೇ? ಸರಿಯಾದ ಆಯ್ಕೆಯನ್ನು ಒತ್ತಿರಿ.",
      heroSub: "ತಕ್ಷಣ ದೂರು ನೀಡಿದರೆ ಬ್ಯಾಂಕ್ ಹಣವನ್ನು ತಡೆಯಲು ಸಹಾಯವಾಗುತ್ತದೆ. ನಿಮ್ಮ ಮಾಹಿತಿ ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿಯೇ ಇರುತ್ತದೆ.",
      btnLive: "ವಂಚಕರು ಈಗ ಕರೆಯಲ್ಲಿದ್ದಾರೆ", btnLiveSub: "ನಕಲಿ CBI/ಪೊಲೀಸ್ ಕರೆ, ಬೆದರಿಕೆ ಅಥವಾ ಸ್ಕ್ರೀನ್ ಶೇರ್",
      btnMoney: "ಹಣ ಕಡಿತವಾಗಿದೆ", btnMoneySub: "UPI, ಕಾರ್ಡ್, QR, ಉದ್ಯೋಗ ಅಥವಾ ಟ್ರೇಡಿಂಗ್ ವಂಚನೆ",
      btnPreloss: "OTP / ಲಿಂಕ್ / ಆ್ಯಪ್ ಹಂಚಿದ್ದೇನೆ — ಹಣ ಹೋಗಿಲ್ಲ", btnPrelossSub: "ಹಣ ಹೋಗುವ ಮುನ್ನ ಖಾತೆ ಸುರಕ್ಷಿತಗೊಳಿಸಿ",
      btnBlackmail: "ಫೋಟೋ, ವೀಡಿಯೊ ಅಥವಾ ಲೋನ್-ಆ್ಯಪ್ ಬೆದರಿಕೆ", btnBlackmailSub: "ಬ್ಲ್ಯಾಕ್‌ಮೇಲ್ ಅಥವಾ ಕಿರುಕುಳ",
      prevTitle: "ಹಣ ಕಳುಹಿಸುವ ಮುನ್ನ ಪರಿಶೀಲಿಸಿ",
      nav: ["ಹೋಮ್", "ವಿವರ", "ಪ್ಲಾನ್", "ಪತ್ರ", "ಟ್ರೇಲ್", "ಸಹಾಯ"],
      callScript: (bank, amt, utr) =>
`"ನಮಸ್ಕಾರ, ನನ್ನ ${bank} ಖಾತೆಯಿಂದ ತುರ್ತು ಸೈಬರ್ ವಂಚನೆ ವಹಿವಾಟು ನಡೆದಿದೆ.
1. ಕಡಿತವಾದ ಮೊತ್ತ: ${amt}.
2. UTR / ವಹಿವಾಟು ಸಂಖ್ಯೆ: ${utr}.
3. ದಯವಿಟ್ಟು ನನ್ನ UPI/ಕಾರ್ಡ್ ತಕ್ಷಣ ಬ್ಲಾಕ್ ಮಾಡಿ, ಇದನ್ನು ಅನಧಿಕೃತ ವಂಚನೆ ಎಂದು ದಾಖಲಿಸಿ ಮತ್ತು ಹಣ ಹೋದ ಖಾತೆಯನ್ನು ಫ್ರೀಜ್ ಮಾಡಿ.
4. ದಯವಿಟ್ಟು SMS ಮೂಲಕ ದೂರು ಸಂಖ್ಯೆಯನ್ನು ಈಗಲೇ ನೀಡಿ."`
    }
  };

// ============================================================
// ADDITIONS (v4): multilingual triggers, official links, sourced stats, RBI reporting-window helper
// ============================================================
window.GOLDENHOUR.MULTILINGUAL_TRIGGERS = {
  digital_arrest: ["डिजिटल अरेस्ट", "सीबीआई", "गिरफ्तार", "वारंट", "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್", "ಸಿಬಿಐ", "ಬಂಧನ", "ವಾರಂಟ್", "giraftar", "arrest warrant"],
  sextortion: ["न्यूड", "ब्लैकमेल", "अश्लील", "ನಗ್ನ", "ಬ್ಲ್ಯಾಕ್‌ಮೇಲ್", "ಬ್ಲ್ಯಾಕ್ಮೇಲ್", "dhamki video"],
  fake_investment: ["निवेश", "मुनाफा", "मुनाफ़ा", "ट्रेडिंग", "ಹೂಡಿಕೆ", "ಲಾಭ", "ಟ್ರೇಡಿಂಗ್", "nivesh", "munafa"],
  fake_job: ["नौकरी", "घर बैठे", "वर्क फ्रॉम होम", "ಕೆಲಸ", "ಉದ್ಯೋಗ", "naukri"],
  parcel_sms: ["पार्सल", "कूरियर", "ಪಾರ್ಸೆಲ್", "ಕೊರಿಯರ್", "parcel", "courier"],
  upi_otp: ["ओटीपी", "यूपीआई", "ಒಟಿಪಿ", "ಯುಪಿಐ", "paisa kat gaya", "पैसे कट"],
  remote_access: ["एनीडेस्क", "ಎನಿಡೆಸ್ಕ್"],
  loan_app: ["लोन ऐप", "ಲೋನ್ ಆ್ಯಪ್"]
};

window.GOLDENHOUR.OFFICIAL_LINKS = [
  { label: "NCRP (cybercrime.gov.in)", href: "https://cybercrime.gov.in" },
  { label: "Sanchar Saathi Chakshu", href: "https://sancharsaathi.gov.in/sfc/" },
  { label: "TAFCOP (Check SIMs)", href: "https://tafcop.sancharsaathi.gov.in/" },
  { label: "Lock Aadhaar Biometrics", href: "https://myaadhaar.uidai.gov.in/" },
  { label: "RBI Ombudsman (RB-IOS)", href: "https://cms.rbi.org.in" }
];

// Statistics shown on the landing page. Re-check each one on its source page before presenting (see README).
window.GOLDENHOUR.STATS = [
  { value: "₹22,495 crore", label: "reported lost to cyber-financial fraud in 2025, across 24+ lakh complaints", source: "MHA reply in Rajya Sabha (PIB release 2226441)", url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2226441&lang=1&reg=3" },
  { value: "51%", label: "of UPI users who faced fraud never filed a complaint (1 in 5 faced fraud in 3 years)", source: "LocalCircles survey, reported by Business Standard", url: "" },
  { value: "1930", label: "is the national cyber-fraud helpline. Reporting early helps banks act while money can still be held.", source: "I4C / Ministry of Home Affairs", url: "https://cybercrime.gov.in" }
];

// RBI reporting-window helper. Old regime: transactions before 2027-01-01. New regime: on/after 2027-01-01.
// Working days approximate: Sundays and 2nd/4th Saturdays are off; public holidays are NOT modelled.
window.GOLDENHOUR.RBI = {
  NEW_START: "2027-01-01",
  parse(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return (Number.isNaN(d.getTime()) || d.getUTCMonth() !== +m[2] - 1) ? null : d;
  },
  fmt(d) { return d.toISOString().slice(0, 10); },
  addDays(d, n) { return new Date(d.getTime() + n * 86400000); },
  isWorkingDay(d) {
    const dow = d.getUTCDay();
    if (dow === 0) return false;
    if (dow === 6) { const nth = Math.ceil(d.getUTCDate() / 7); if (nth === 2 || nth === 4) return false; }
    return true;
  },
  addWorkingDays(d, n) {
    let c = new Date(d.getTime()), left = n;
    while (left > 0) { c = this.addDays(c, 1); if (this.isWorkingDay(c)) left--; }
    return c;
  },
  workingDaysBetween(start, end) {
    let c = this.addDays(start, 1), n = 0;
    while (c <= end) { if (this.isWorkingDay(c)) n++; c = this.addDays(c, 1); }
    return n;
  },
  // txnIso = incident date, alertIso = date the bank alert SMS arrived (optional), reportIso = date reported to bank (optional)
  windowFor(txnIso, alertIso, reportIso, todayIso) {
    const txn = this.parse(txnIso);
    if (!txn) return null;
    const alert = this.parse(alertIso) || txn;
    const report = this.parse(reportIso);
    const today = this.parse(todayIso) || this.parse(new Date().toISOString());
    const isNew = this.fmt(txn) >= this.NEW_START;
    const out = { regime: isNew ? "NEW" : "OLD", status: "", statusLevel: "warn", deadlines: [] };
    if (!isNew) {
      const zeroBy = this.addWorkingDays(alert, 3), cappedBy = this.addWorkingDays(alert, 7);
      out.deadlines.push({ label: "Report to your bank by this date for the zero-liability window (3 working days after the bank alert)", date: this.fmt(zeroBy) });
      out.deadlines.push({ label: "Report by this date for the capped-liability window (7 working days)", date: this.fmt(cappedBy) });
      if (report) {
        const used = this.workingDaysBetween(alert, report);
        out.status = used <= 3 ? "You reported inside the earliest window. Keep the bank's complaint number and timestamp." :
          used <= 7 ? "You reported inside the second window. Keep the bank's complaint number and timestamp." :
          "Reported after 7 working days: the bank's own policy applies. Ask for it in writing.";
        out.statusLevel = used <= 3 ? "safe" : used <= 7 ? "warn" : "danger";
        out.deadlines.push({ label: "Bank should provisionally credit a covered unauthorised amount within 10 working days of your report", date: this.fmt(this.addWorkingDays(report, 10)) });
        out.deadlines.push({ label: "Bank should resolve the complaint within 90 days of your report", date: this.fmt(this.addDays(report, 90)) });
      } else {
        out.status = today <= zeroBy ? "You are inside the earliest reporting window. Report to your bank now." :
          today <= cappedBy ? "The earliest window has passed but you are inside the next one. Report now." :
          "The early windows have passed. Still report to your bank and 1930 immediately.";
        out.statusLevel = today <= zeroBy ? "safe" : today <= cappedBy ? "warn" : "danger";
      }
    } else {
      const safe = this.addDays(txn, 4), outer = this.addDays(txn, 5);
      out.deadlines.push({ label: "Report to your bank by this date (safe reading: 4 days after the transaction)", date: this.fmt(safe) });
      out.deadlines.push({ label: "Outer limit (5 calendar days after the transaction)", date: this.fmt(outer) });
      if (report) {
        const d = Math.round((report.getTime() - txn.getTime()) / 86400000);
        out.status = d <= 4 ? "You reported inside the earliest window. Keep proof of the date and time." :
          d === 5 ? "You reported at the edge of the window. Keep proof of the date and time." :
          "Reported after 5 days: the bank's own policy applies. Ask for it in writing.";
        out.statusLevel = d <= 4 ? "safe" : d === 5 ? "warn" : "danger";
        out.deadlines.push({ label: "Bank should decide within 45 days of your report", date: this.fmt(this.addDays(report, 45)) });
      } else {
        out.status = today <= safe ? "You are inside the earliest reporting window. Report to your bank now." :
          today <= outer ? "You are at the edge of the reporting window. Report now." :
          "The early window has passed. Still report to your bank and 1930 immediately.";
        out.statusLevel = today <= safe ? "safe" : today <= outer ? "warn" : "danger";
      }
    }
    out.caveat = "A hint, not a legal finding. Cover applies to unauthorised transactions; payments you approved yourself are uncertain and the bank decides, with written reasons if it declines. Public holidays are not modelled. Re-check on rbi.org.in.";
    return out;
  }
};
