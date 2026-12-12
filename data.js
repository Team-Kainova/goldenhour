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