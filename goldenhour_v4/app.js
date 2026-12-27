/* GoldenHour app logic (v4).
   Original v3 engine kept intact (triage, quick check, evidence, drafts, voice, offline).
   v4 adds: golden-hour ring, 1930 call card, RBI reporting window, action log, one-page print file,
   scenario switcher, scored quiz, site<->app routing, Escape-twice quick exit. */
(function () {
  "use strict";

  const BASE_GH = window.GOLDENHOUR || {};
  const TODAY_ISO = (() => { const n = new Date(), p2 = (x) => String(x).padStart(2, "0"); return `${n.getFullYear()}-${p2(n.getMonth() + 1)}-${p2(n.getDate())}`; })();
  const STORAGE_KEY = "goldenhour_case_v3";
  const IS_FILE_PROTOCOL = window.location.protocol === "file:";
  const URL_PARAMS = new URLSearchParams(window.location.search);
  let IS_JUDGE = URL_PARAMS.get("judge") === "1";

  const CONFIG = {
    USE_DEMO_MODE: IS_FILE_PROTOCOL,
    PROXY_URL: "/.netlify/functions/gemini",
    SCHEMA_VERSION: 3
  };

  // Data now lives in data.js (window.GOLDENHOUR): playbooks, triggers, translations.
  const EXTRA_PLAYBOOKS = BASE_GH.EXTRA_PLAYBOOKS || {};
  const EXTRA_TRIGGERS = BASE_GH.EXTRA_TRIGGERS || {};
  // Null-prototype objects: keys like "__proto__" or "constructor" (from tampered storage or a forged AI reply)
  // simply do not exist, so lookups safely fall back instead of returning Object.prototype.
  const LANG_PACK = Object.assign(Object.create(null), BASE_GH.LANG_PACK || {});
  const PLAYBOOKS = Object.assign(Object.create(null), BASE_GH.PLAYBOOKS || {}, EXTRA_PLAYBOOKS);
  const siteEl = document.getElementById("site"), appEl = document.getElementById("app");

  function parseAmount(val) {
    if (val === null || val === undefined) return null;
    const cleaned = String(val).replace(/[₹,\s]|rs\.?|inr/gi, "").trim();
    if (!cleaned || !/^\d+(\.\d+)?$/.test(cleaned)) return null;
    const num = Number(cleaned);
    return Number.isFinite(num) && num > 0 ? num : null;
  }

  function formatRupees(val, fallback = "[Amount not entered]") {
    const num = parseAmount(val);
    return num !== null ? `Rs ${num.toLocaleString("en-IN")}` : fallback;
  }

  function fastHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 2) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function redactText(raw) {
    return typeof BASE_GH.redactSecrets === "function" ? BASE_GH.redactSecrets(raw) : { clean: raw, redacted: false };
  }

  function extractFields(text) {
    return typeof BASE_GH.extractFromText === "function" ? BASE_GH.extractFromText(text) : { amount: "", utr: "", upi: "", phone: "", urls: [] };
  }

  function defaultState(lang = "en", senior = false) {
    return {
      schemaVersion: CONFIG.SCHEMA_VERSION,
      langPicked: false, lang, senior,
      scamType: "upi_otp", confidence: "medium", matchedTriggers: [], urgentBanner: "",
      dontKnow: false, helperMode: false, missingSmsAlert: false, story: "",
      evidence: { bankName: "", amount: "", utr: "", complaintRef: "", upi: "", phone: "", date: TODAY_ISO, time: "", urls: [], imageHash: "", imageName: "", victimName: "", last4: "", victimPhone: "", alertDate: "", reportDate: "" },
      stepLog: {},
      transactions: [], uploadedImageHashes: [], customWarnings: [], checkedSteps: {}, selectedBankIdx: 0, lastSavedAt: null
    };
  }

  let state = defaultState();
  let uploadedImageBase64 = "";
  let elapsedInterval = null;
  let callTimerInterval = null;
  let callSeconds = 0;
  let recognition = null;
  let autosaveTimer = null;

  function migrateState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== "object") return base;
    const ev = (raw.evidence && typeof raw.evidence === "object") ? raw.evidence : {};
    return {
      ...base, ...raw,
      schemaVersion: CONFIG.SCHEMA_VERSION,
      lang: LANG_PACK[raw.lang] ? raw.lang : "en",
      senior: Boolean(raw.senior),
      scamType: PLAYBOOKS[raw.scamType] ? raw.scamType : "upi_otp",
      evidence: { ...base.evidence, ...ev, urls: Array.isArray(ev.urls) ? ev.urls : [] },
      transactions: Array.isArray(raw.transactions) ? raw.transactions.slice(0, 20) : [],
      uploadedImageHashes: Array.isArray(raw.uploadedImageHashes) ? raw.uploadedImageHashes.slice(-20) : [],
      customWarnings: Array.isArray(raw.customWarnings) ? raw.customWarnings.slice(0, 8) : [],
      checkedSteps: (raw.checkedSteps && typeof raw.checkedSteps === "object") ? raw.checkedSteps : {},
      stepLog: (raw.stepLog && typeof raw.stepLog === "object") ? raw.stepLog : {}
    };
  }

  function saveState() {
    state.schemaVersion = CONFIG.SCHEMA_VERSION;
    state.lastSavedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    updateSaveMeta();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { showToast("Storage full/restricted — keeping case in active memory."); }
  }

  function scheduleAutosave() {
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => { syncInputsToState(); saveState(); }, 250);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("goldenhour_case_v2");
      if (raw) state = migrateState(JSON.parse(raw));
    } catch (e) {
      state = defaultState();
      showToast("Recovered cleanly from corrupted local save.");
    }
  }

  function updateSaveMeta() {
    const online = navigator.onLine !== false;
    const stamp = state.lastSavedAt ? `Saved locally ${state.lastSavedAt}` : "Autosave ready";
    const helper = state.helperMode ? " · Helper Mode" : "";
    document.getElementById("saveMeta").textContent = `${stamp} · ${online ? "Online" : "Offline Ready"} · Draft only (not submitted)${helper}`;
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.style.display = "block";
    clearTimeout(window.__ghToast);
    window.__ghToast = setTimeout(() => { t.style.display = "none"; }, 2600);
  }

  function runOfflineTriage(story) {
    const s = (story || "").toLowerCase();
    const baseRules = (BASE_GH.TRIAGE_RULES && BASE_GH.TRIAGE_RULES.triage_triggers) || {};
    const protective = (BASE_GH.TRIAGE_RULES && BASE_GH.TRIAGE_RULES.protective_negatives) || ["do not share", "never share", "will never ask", "साझा न करें"];
    const hasProtective = protective.some(p => s.includes(p));
    const hasLoss = /(debited|lost|transferred|cut|blocked|warrant|arrest|anydesk|paid|scam|kat gaya|bheja)/.test(s);
    const isBenignAlert = hasProtective && !hasLoss;

    const allTriggerMap = {};
    [baseRules, EXTRA_TRIGGERS, BASE_GH.MULTILINGUAL_TRIGGERS || {}].forEach(src => {
      Object.keys(src).forEach(k => { allTriggerMap[k] = (allTriggerMap[k] || []).concat(src[k]); });
    });
    const priorityOrder = ["digital_arrest", "sextortion", "loan_app", "malicious_apk", "remote_access", "sim_swap", "account_hijack", "voice_clone", "fake_support", "qr_receive", "fake_investment", "fake_job", "parcel_sms", "pre_loss", "upi_otp"];

    for (const key of priorityOrder) {
      const hits = (allTriggerMap[key] || []).filter(kw => s.includes(kw));
      if (hits.length) return { scam_type: PLAYBOOKS[key] ? key : "upi_otp", matched: hits, confidence: hits.length >= 2 ? "high" : "medium", isBenignAlert };
    }
    return { scam_type: "upi_otp", matched: [], confidence: "low", isBenignAlert };
  }

  function checkBeforeYouPay(msg) {
    const raw = (msg || "").trim();
    if (!raw) return null;
    const { clean } = redactText(raw);
    const s = clean.toLowerCase();
    const tri = runOfflineTriage(clean);
    const redFlags = [];
    if (/(enter.*pin|upi pin.*receive|scan qr.*receive)/.test(s)) redFlags.push("Asks for UPI PIN or QR scan to RECEIVE money (100% scam)");
    if (/(processing fee|registration fee|withdrawal tax|unlock fee|customs fee)/.test(s)) redFlags.push("Demands an advance fee or tax to release money");
    if (/(anydesk|teamviewer|quicksupport|\.apk)/.test(s)) redFlags.push("Asks to install a remote-access app or APK file");
    if (/(cbi|digital arrest|arrest warrant|safe account|kisi ko mat batana)/.test(s)) redFlags.push("Fake police/agency threat or isolation tactic");
    if (/(guaranteed return|double your money|40%|vip telegram|prepaid task)/.test(s)) redFlags.push("Unrealistic guaranteed returns or prepaid task bait");
    if (/(electricity.*disconnect|bijli.*cut|kyc.*expire|account.*block.*today)/.test(s)) redFlags.push("Artificial urgency threat (bill cut / KYC block)");
    if (/https?:\/\/|bit\.ly|tinyurl/.test(s)) redFlags.push("Contains an external link — do not tap");

    if (tri.isBenignAlert && !redFlags.length) {
      return { level: "safe", title: "Likely Genuine Bank Safety Alert", flags: ["Contains protective bank wording ('never share OTP') with no scam request."], doNot: "Still never share any OTP or PIN with anyone who calls." };
    }
    if (redFlags.length >= 2 || tri.matched.length >= 1) {
      return { level: "danger", title: `HIGH RISK — Likely Scam (${PLAYBOOKS[tri.scam_type].name})`, flags: redFlags.length ? redFlags : [`Matched scam triggers: ${tri.matched.join(", ")}`], doNot: "DO NOT pay, DO NOT scan QR, DO NOT share OTP/PIN, and DO NOT install any app." };
    }
    return { level: "warn", title: "CAUTION — Verify Independently Before Paying", flags: ["No obvious scam keyword matched, but unknown payment requests still carry risk."], doNot: "Verify by calling the person/organization on an official saved number — never the number inside the message." };
  }

  function detectContradictions() {
    const s = (state.story || "").toLowerCase();
    const issues = [];
    const saysSent = /\b(sent money|transferred|debited|paid|paise bheje|bhej diya)\b/.test(s);
    const saysNoSend = /\b(didn'?t send|did not send|no money sent|paisa nahi gaya)\b/.test(s);
    if (saysSent && saysNoSend) issues.push("Conflicting statement: Story mentions both sending money and not sending money. Please clarify whether a debit occurred.");
    if (saysSent && parseAmount(state.evidence.amount) === null && !state.dontKnow) issues.push("Amount missing: You mentioned a transfer, but no valid numeric amount is entered yet (we will not guess it).");
    if (state.evidence.date && state.evidence.date > TODAY_ISO) issues.push("Date check: Incident date is set in the future. Please verify.");
    return issues;
  }

  function go(screenId) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById("screen-" + screenId).classList.add("active");
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.screen === screenId));
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!document.getElementById("app").hidden) { try { history.replaceState(null, "", "#/app/" + screenId); } catch (e) { /* ignore */ } }
    if (screenId === "story") renderTxnList();
    if (screenId === "plan") renderPlan();
    if (screenId === "papers") renderPapersScreen();
    if (screenId === "trail") renderTrailScreen();
    if (screenId === "care") renderCareScreen();
  }

  function setLanguage(lang, markPicked = true) {
    const pack = LANG_PACK[lang] || LANG_PACK.en;
    state.lang = lang;
    if (markPicked) { state.langPicked = true; document.getElementById("firstLangCard").style.display = "none"; }
    document.documentElement.lang = pack.htmlLang;
    document.getElementById("langSelect").value = lang;
    document.getElementById("t-hero-h1").textContent = pack.heroH1;
    document.getElementById("t-hero-sub").textContent = pack.heroSub;
    document.getElementById("t-btn-live").textContent = pack.btnLive;
    document.getElementById("t-btn-live-sub").textContent = pack.btnLiveSub;
    document.getElementById("t-btn-money").textContent = pack.btnMoney;
    document.getElementById("t-btn-money-sub").textContent = pack.btnMoneySub;
    document.getElementById("t-btn-preloss").textContent = pack.btnPreloss;
    document.getElementById("t-btn-preloss-sub").textContent = pack.btnPrelossSub;
    document.getElementById("t-btn-blackmail").textContent = pack.btnBlackmail;
    document.getElementById("t-btn-blackmail-sub").textContent = pack.btnBlackmailSub;
    document.getElementById("t-prev-title").textContent = pack.prevTitle;
    const navIds = ["navHome", "navStory", "navPlan", "navPapers", "navTrail", "navCare"];
    navIds.forEach((id, i) => { document.getElementById(id).textContent = pack.nav[i]; });
    saveState();
    if (document.getElementById("screen-plan").classList.contains("active")) renderCallScript();
  }

  function updateElapsedTime() {
    const clock = document.getElementById("elapsedClock");
    const banner = document.getElementById("elapsedBanner");
    const pb = PLAYBOOKS[state.scamType] || PLAYBOOKS.upi_otp;
    if (pb.calmMode) {
      banner.classList.add("calm"); clock.textContent = "CALM MODE";
      document.getElementById("elapsedSubtitle").textContent = "Take a breath. No agency arrests on video call. Follow one step at a time.";
      return;
    }
    banner.classList.remove("calm");
    document.getElementById("elapsedSubtitle").textContent = "Time since incident — faster reporting improves freeze chances";
    if (!state.evidence.date) { clock.textContent = "Set date/time in Story"; return; }
    const dt = new Date(`${state.evidence.date}T${state.evidence.time || "00:00"}:00`);
    if (Number.isNaN(dt.getTime())) { clock.textContent = "Time not set"; return; }
    const diffMs = Date.now() - dt.getTime();
    if (diffMs < 0) { clock.textContent = "Future date — check"; return; }
    const mins = Math.floor(diffMs / 60000);
    if (!state.evidence.time) { const days = Math.floor(mins / 1440); clock.textContent = days === 0 ? "Today (add time in Story)" : `${days} day(s) ago`; return; }
    if (mins < 60) clock.textContent = `${mins} min since incident`;
    else if (mins < 1440) clock.textContent = `${Math.floor(mins / 60)}h ${mins % 60}m since incident`;
    else clock.textContent = `${Math.floor(mins / 1440)}d ${Math.floor((mins % 1440) / 60)}h since incident`;
  }

  function renderCallScript() {
    const pack = LANG_PACK[state.lang] || LANG_PACK.en;
    document.getElementById("cheatCardText").textContent = pack.callScript(state.evidence.bankName || "[Your Bank Name]", formatRupees(state.evidence.amount, "[amount]"), state.evidence.utr || "[12-digit UTR]");
    document.getElementById("postCallComplaintRef").value = state.evidence.complaintRef || "";
  }

  function renderPlan() {
    const pb = PLAYBOOKS[state.scamType] || PLAYBOOKS.upi_otp;
    document.getElementById("planScamName").textContent = pb.name;
    document.getElementById("planIscmTag").textContent = pb.iscm || "ISCM";
    document.getElementById("planConfBadge").textContent = `Confidence: ${state.confidence.toUpperCase()}`;
    document.getElementById("distressCard").style.display = ["digital_arrest", "sextortion", "loan_app"].includes(state.scamType) ? "block" : "none";

    const urgentEl = document.getElementById("urgentOverrideNotice");
    urgentEl.style.display = state.urgentBanner ? "block" : "none";
    urgentEl.textContent = state.urgentBanner || "";

    const issues = detectContradictions();
    const cEl = document.getElementById("planContradictionAlert");
    cEl.style.display = issues.length ? "block" : "none";
    cEl.textContent = issues.join(" ");

    const wrap = document.getElementById("checklistWrap");
    wrap.textContent = "";
    let doneCount = 0, firstPendingIdx = -1;
    pb.steps.forEach((step, idx) => {
      const key = `${state.scamType}_${idx}`;
      const isDone = Boolean(state.checkedSteps[key]);
      if (isDone) doneCount++;
      else if (firstPendingIdx === -1) firstPendingIdx = idx;

      const label = el("label", "step-item" + (isDone ? " done" : ""));
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = isDone;
      cb.addEventListener("change", () => { state.checkedSteps[key] = cb.checked; logStep(key, cb.checked, step.title); saveState(); renderPlan(); });
      const textWrap = document.createElement("div");
      textWrap.appendChild(el("div", "small", `Step ${idx + 1}`));
      textWrap.appendChild(el("strong", "", step.title));
      textWrap.appendChild(el("div", "muted small", step.why));
      label.appendChild(cb); label.appendChild(textWrap);
      wrap.appendChild(label);
    });

    document.getElementById("progressPill").textContent = `${doneCount} / ${pb.steps.length} Done`;
    const markBtn = document.getElementById("markFocusDoneBtn");
    if (firstPendingIdx === -1) {
      document.getElementById("focusStepBadge").textContent = "All Steps Complete";
      document.getElementById("focusStepTitle").textContent = "You completed every step in this checklist.";
      document.getElementById("focusStepWhy").textContent = "Open 'Papers' next to check your complaint quality and save/print your PDF.";
      markBtn.style.display = "none";
    } else {
      const st = pb.steps[firstPendingIdx];
      document.getElementById("focusStepBadge").textContent = `Current Action · Step ${firstPendingIdx + 1} of ${pb.steps.length}`;
      document.getElementById("focusStepTitle").textContent = st.title;
      document.getElementById("focusStepWhy").textContent = `Why this matters: ${st.why}`;
      markBtn.style.display = "inline-flex";
      markBtn.onclick = () => { const k = `${state.scamType}_${firstPendingIdx}`; state.checkedSteps[k] = true; logStep(k, true, st.title); saveState(); renderPlan(); };
    }
    renderCallScript();
    render1930Card();
    renderScenarioSelect();
    updateElapsedTime();
    updateGoldenRing();
    clearInterval(elapsedInterval);
    elapsedInterval = setInterval(() => { updateElapsedTime(); updateGoldenRing(); }, 30000);
  }

  function syncInputsToState() {
    const rawStory = document.getElementById("storyInput").value;
    const { clean, redacted } = redactText(rawStory);
    document.getElementById("redactionBadge").style.display = redacted ? "inline-flex" : "none";
    state.story = clean;
    state.dontKnow = document.getElementById("dontKnowFlag").checked;
    state.helperMode = document.getElementById("helperModeFlag").checked;
    state.missingSmsAlert = document.getElementById("missingSmsFlag").checked;

    const ext = extractFields(clean);
    if (ext.amount && !document.getElementById("evAmount").value) document.getElementById("evAmount").value = ext.amount;
    if (ext.utr && !document.getElementById("evUtr").value) document.getElementById("evUtr").value = ext.utr;
    if (ext.upi && !document.getElementById("evUpi").value) document.getElementById("evUpi").value = ext.upi;
    if (ext.phone && !document.getElementById("evPhone").value) document.getElementById("evPhone").value = ext.phone;

    state.evidence.bankName = document.getElementById("evBankName").value.trim();
    state.evidence.amount = document.getElementById("evAmount").value.trim();
    state.evidence.utr = document.getElementById("evUtr").value.trim().replace(/\s+/g, "");
    state.evidence.complaintRef = document.getElementById("evComplaintRef").value.trim();
    state.evidence.upi = document.getElementById("evUpi").value.trim();
    state.evidence.phone = document.getElementById("evPhone").value.trim();
    state.evidence.date = document.getElementById("evDate").value || TODAY_ISO;
    state.evidence.time = document.getElementById("evTime").value || "";
    state.evidence.urls = ext.urls;
    state.evidence.victimName = redactText(document.getElementById("evVictimName").value.trim()).clean.slice(0, 80);
    state.evidence.last4 = document.getElementById("evLast4").value.replace(/\D/g, "").slice(0, 4);
    state.evidence.victimPhone = redactText(document.getElementById("evVictimPhone").value.trim()).clean.slice(0, 80);
    state.evidence.alertDate = document.getElementById("evAlertDate").value || "";
    state.evidence.reportDate = document.getElementById("evReportDate").value || "";
    document.getElementById("evUrls").textContent = ext.urls.length ? ext.urls.join(" , ") : "None detected";

    const issues = detectContradictions();
    const cBox = document.getElementById("contradictionBox");
    cBox.style.display = issues.length ? "block" : "none";
    cBox.textContent = issues.join(" ");
  }

  function renderTxnList() {
    const txnWrap = document.getElementById("txnListWrap");
    txnWrap.textContent = "";
    if (state.transactions.length) {
      txnWrap.appendChild(el("div", "kv-label", `Logged Additional Transactions (${state.transactions.length})`));
      state.transactions.forEach((t, idx) => {
        const row = el("div", "kv", `#${idx + 1}: ${formatRupees(t.amount, "Amount?")} · UTR: ${t.utr || "N/A"} · Date: ${t.date || "-"} ${t.time || ""}`);
        row.style.marginTop = "6px";
        txnWrap.appendChild(row);
      });
    }
  }

  function renderPapersScreen() {
    syncInputsToState();
    const ev = state.evidence;
    const issues = detectContradictions();

    const qGrid = document.getElementById("qualityGrid");
    qGrid.textContent = "";
    const parsedAmt = parseAmount(ev.amount);
    [
      ["Transaction Amount", parsedAmt !== null ? `₹${parsedAmt.toLocaleString("en-IN")}` : (state.dontKnow ? "Unknown" : "Missing")],
      ["12-Digit UTR", /^\d{12}$/.test(ev.utr) ? ev.utr : "Pending / Missing"],
      ["Incident Date & Time", `${ev.date || "Missing"} ${ev.time || "(time pending)"}`],
      ["Bank Complaint Ref", ev.complaintRef || "Pending"],
      ["Screenshot", ev.imageHash ? `Sanitized (${ev.imageHash})` : "None attached"],
      ["Contradictions", issues.length ? `${issues.length} conflict(s)` : "None"]
    ].forEach(([lbl, val]) => {
      const box = el("div", "kv");
      box.appendChild(el("div", "kv-label", lbl));
      box.appendChild(el("div", "kv-val", val));
      qGrid.appendChild(box);
    });

    const missing = parsedAmt === null || !/^\d{12}$/.test(ev.utr) || !ev.date;
    const qBadge = document.getElementById("qualityStatusBadge");
    qBadge.textContent = issues.length ? "Fix Conflicts" : (missing ? "Partial Details" : "Ready");
    qBadge.className = "badge " + (issues.length ? "badge-red" : (missing ? "badge-warn" : "badge-green"));
    document.getElementById("qualityNotes").textContent = "Missing fields stay blank/unknown — nothing is fabricated. Replace any [bracketed] placeholders before submitting.";

    const safeForDraft = { ...state, evidence: { ...ev, amount: parsedAmt !== null ? String(parsedAmt) : "" } };
    const draft = typeof BASE_GH.writeComplaint === "function"
      ? BASE_GH.writeComplaint(safeForDraft, TODAY_ISO)
      : { regimeBadge: "Offline Draft", rbiSummary: "Contact your bank and 1930.", bankLetter: "Draft unavailable.", portalText: "Report incident on cybercrime.gov.in." };

    let letterText = draft.bankLetter;
    if (ev.bankName) letterText = letterText.replace(/State Bank of India \(SBI\)|\[Bank Name\]/g, ev.bankName);
    if (ev.complaintRef) letterText = letterText.replace("[Enter 1930 Ack Number]", ev.complaintRef);
    if (ev.victimName) letterText = letterText.split("[Your Full Name]").join(ev.victimName).split("[Signature]").join(ev.victimName);
    if (ev.last4) letterText = letterText.split("[Last 4 Digits]").join(ev.last4);
    if (ev.victimPhone) { letterText = ev.victimPhone.includes("@") ? letterText.split("[Email]").join(ev.victimPhone) : letterText.split("[Phone Number]").join(ev.victimPhone); }

    document.getElementById("rbiRegimeBadge").textContent = draft.regimeBadge;
    document.getElementById("rbiSummary").textContent = draft.rbiSummary;
    document.getElementById("bankLetterBox").textContent = letterText;
    document.getElementById("portalTextBox").textContent = draft.portalText;
    renderRbiWindow();
    document.getElementById("portalCharMeta").textContent = `Length: ${draft.portalText.length} / 1,500 chars (cybercrime.gov.in requires 200–1,500 chars, no # $ ^ *).`;
  }

  function renderTrailScreen() {
    const pb = PLAYBOOKS[state.scamType] || PLAYBOOKS.upi_otp;
    const parsedAmt = parseAmount(state.evidence.amount);
    document.getElementById("svgAmount").textContent = parsedAmt !== null ? `₹${parsedAmt.toLocaleString("en-IN")}` : "₹ Amount";
    document.getElementById("svgUpi").textContent = (state.evidence.upi || "suspect@upi").slice(0, 18);

    const wWrap = document.getElementById("warningsWrap");
    wWrap.textContent = "";
    [...(state.customWarnings || []), ...(pb.warnings || [])].forEach(w => wWrap.appendChild(el("div", "warn-item", String(w))));
    document.getElementById("trailTxnList").textContent = state.transactions.length ? "Additional logged transactions: " + state.transactions.map((t, i) => `#${i + 1} ${formatRupees(t.amount, "amount?")}`).join(" · ") : "";
  }

  function renderCareScreen() {
    const ev = state.evidence;
    const pb = PLAYBOOKS[state.scamType] || PLAYBOOKS.upi_otp;
    const doneSteps = pb.steps.filter((_, i) => state.checkedSteps[`${state.scamType}_${i}`]).map(s => `✓ ${s.title}`);
    const remSteps = pb.steps.filter((_, i) => !state.checkedSteps[`${state.scamType}_${i}`]).map(s => `• ${s.title}`);
    document.getElementById("completionSummaryBox").textContent = [
      "GOLDENHOUR CASE SUMMARY (SAVED LOCALLY — NOT SUBMITTED EXTERNALLY)",
      `Scenario: ${pb.name}`,
      `Bank: ${ev.bankName || "Not set"} | Amount: ${formatRupees(ev.amount, "Unknown")}`,
      `UTR: ${ev.utr || "Not set"} | Date/Time: ${ev.date || "-"} ${ev.time || ""}`,
      `Bank Complaint Ref: ${ev.complaintRef || "Pending"}`,
      `Helper Mode: ${state.helperMode ? "Yes (family/helper assisting)" : "No"}`,
      "", `Completed (${doneSteps.length}/${pb.steps.length}):`, ...(doneSteps.length ? doneSteps : ["None checked yet"]),
      "", `Remaining (${remSteps.length}):`, ...(remSteps.length ? remSteps : ["All steps checked"])
    ].join("\n");

    const waText = encodeURIComponent(`Hi, I need your help. Facing: ${pb.name} (${formatRupees(ev.amount, "amount pending")}). Following GoldenHour's 1930 & bank checklist (no OTPs/PINs included). Please call me.`);
    document.getElementById("waShareBtn").href = `https://wa.me/?text=${waText}`;

    const qWrap = document.getElementById("quizWrap");
    qWrap.textContent = "";
    quizResults = {}; scoreQuiz();
    (Array.isArray(BASE_GH.QUIZ_ITEMS) ? BASE_GH.QUIZ_ITEMS : []).forEach((item, qi) => {
      const box = el("div", "kv"); box.style.marginBottom = "10px";
      box.appendChild(el("p", "", item.q));
      const row = el("div", "btn-row"); row.style.marginTop = "8px";
      const fb = el("div", "small"); fb.style.marginTop = "8px";
      const bScam = el("button", "btn", "Scam"); bScam.type = "button";
      const bGen = el("button", "btn", "Genuine"); bGen.type = "button";
      bScam.onclick = () => { fb.textContent = (item.isScam ? "Correct — " : "Careful — ") + item.why; fb.style.color = item.isScam ? "#6EE7B7" : "#FDBA8C"; scoreQuiz(qi, item.isScam === true); };
      bGen.onclick = () => { fb.textContent = (!item.isScam ? "Correct — " : "Careful — ") + item.why; fb.style.color = !item.isScam ? "#6EE7B7" : "#FDBA8C"; scoreQuiz(qi, item.isScam !== true); };
      row.appendChild(bScam); row.appendChild(bGen); box.appendChild(row); box.appendChild(fb);
      qWrap.appendChild(box);
    });
    renderActionLog();
    renderJudgePanel();
  }

  function renderJudgePanel() {
    document.getElementById("judgeCard").style.display = IS_JUDGE ? "block" : "none";
    if (!IS_JUDGE) return;
    document.getElementById("judgeModeBadge").textContent = CONFIG.USE_DEMO_MODE ? "OFFLINE DEMO" : "LIVE AI + FALLBACK";
    document.getElementById("judgeMatchInfo").textContent = `Current Playbook: ${state.scamType} | Confidence: ${state.confidence} | Matched Rules: ${state.matchedTriggers.length ? state.matchedTriggers.join(", ") : "None / Manual"}`;
  }

  function startAnalyzeFlow() {
    syncInputsToState(); saveState();
    if (CONFIG.USE_DEMO_MODE || navigator.onLine === false) { runOfflineAnalysisAndGo(); return; }
    document.getElementById("aiPayloadPreview").textContent = JSON.stringify({ agent: uploadedImageBase64 ? "evidence" : "triage", story_redacted: state.story || "(empty)", image_attached: Boolean(uploadedImageBase64) }, null, 2);
    document.getElementById("aiImageConsentWrap").style.display = uploadedImageBase64 ? "block" : "none";
    document.getElementById("sendTextOnlyFlag").checked = false;
    document.getElementById("aiConsentModal").classList.add("open");
  }

  function runOfflineAnalysisAndGo() {
    const tri = runOfflineTriage(state.story || "upi fraud");
    state.scamType = tri.scam_type; state.confidence = tri.confidence; state.matchedTriggers = tri.matched; state.customWarnings = [];
    if (tri.isBenignAlert) showToast("Looks like a genuine bank safety alert — no scam action needed.");
    saveState(); go("plan");
  }

  async function executeLiveAiCall() {
    document.getElementById("aiConsentModal").classList.remove("open");
    const includeImage = Boolean(uploadedImageBase64) && !document.getElementById("sendTextOnlyFlag").checked;
    showToast("Analyzing with Gemini...");
    try {
      const res = await fetch(CONFIG.PROXY_URL, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent: includeImage ? "evidence" : "triage", story: state.story, imageBase64: includeImage ? uploadedImageBase64 : null, mimeType: "image/png" })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const ai = await res.json();
      if (ai.scam_type && PLAYBOOKS[ai.scam_type]) state.scamType = ai.scam_type;
      if (ai.extracted) {
        if (ai.extracted.amount && !document.getElementById("evAmount").value) document.getElementById("evAmount").value = ai.extracted.amount;
        if (ai.extracted.utr && !document.getElementById("evUtr").value) document.getElementById("evUtr").value = ai.extracted.utr;
        if (ai.extracted.upi && !document.getElementById("evUpi").value) document.getElementById("evUpi").value = ai.extracted.upi;
        if (ai.extracted.phone && !document.getElementById("evPhone").value) document.getElementById("evPhone").value = ai.extracted.phone;
      }
      state.customWarnings = Array.isArray(ai.ai_warnings) ? ai.ai_warnings.slice(0, 6).map(String) : [];
      state.confidence = "high"; state.matchedTriggers = ["Gemini structured triage"];
      syncInputsToState(); saveState(); go("plan");
    } catch (e) {
      showToast("AI unavailable — switched cleanly to offline rules.");
      runOfflineAnalysisAndGo();
    }
  }

  // Event Listeners (Zero inline onclicks)
  document.getElementById("brandHomeBtn").addEventListener("click", () => go("home"));
  document.getElementById("langSelect").addEventListener("change", (e) => setLanguage(e.target.value, true));
  document.querySelectorAll("[data-pick-lang]").forEach(b => b.addEventListener("click", () => setLanguage(b.dataset.pickLang, true)));
  document.getElementById("seniorBtn").addEventListener("click", () => {
    state.senior = !state.senior;
    document.body.classList.toggle("senior-mode", state.senior);
    document.getElementById("seniorBtn").classList.toggle("pill-active", state.senior);
    saveState();
  });
  document.getElementById("quickExitBtn").addEventListener("click", () => window.location.replace("https://www.google.com"));
  document.querySelectorAll(".nav-btn").forEach(b => b.addEventListener("click", () => go(b.dataset.screen)));

  document.querySelectorAll("[data-triage]").forEach(btn => {
    btn.addEventListener("click", () => {
      const map = { live_call: "digital_arrest", money_lost: "upi_otp", pre_loss: "pre_loss", blackmail: "sextortion" };
      state.scamType = map[btn.dataset.triage] || "upi_otp";
      state.confidence = "high"; state.matchedTriggers = ["User triage: " + btn.dataset.triage];
      saveState(); go("plan");
    });
  });

  const jumpSel = document.getElementById("scenarioJumpSelect");
  Object.keys(PLAYBOOKS).forEach(k => { const o = document.createElement("option"); o.value = k; o.textContent = PLAYBOOKS[k].name; jumpSel.appendChild(o); });
  document.getElementById("scenarioJumpBtn").addEventListener("click", () => { state.scamType = jumpSel.value; state.confidence = "high"; state.matchedTriggers = ["Manual selection"]; saveState(); go("plan"); });
  document.getElementById("openStoryBtn").addEventListener("click", () => go("story"));
  document.getElementById("goToPapersBtn").addEventListener("click", () => go("papers"));
  document.getElementById("goToTrailBtn").addEventListener("click", () => go("trail"));
  document.getElementById("goToCareBtn").addEventListener("click", () => go("care"));

  document.getElementById("runQuickCheckBtn").addEventListener("click", () => {
    const res = checkBeforeYouPay(document.getElementById("quickCheckInput").value);
    const out = document.getElementById("quickCheckResult");
    if (!res) return showToast("Paste a message first to check.");
    out.style.display = "block";
    out.className = "alert-box " + (res.level === "danger" ? "alert-danger" : res.level === "safe" ? "alert-safe" : "alert-warn");
    out.textContent = "";
    out.appendChild(el("strong", "", res.title));
    res.flags.forEach(f => out.appendChild(el("div", "small", "• " + f)));
    out.appendChild(el("div", "small", "Action: " + res.doNot));
  });

  document.getElementById("toggleAllStepsBtn").addEventListener("click", (e) => {
    const w = document.getElementById("checklistWrap");
    const open = w.style.display === "block";
    w.style.display = open ? "none" : "block";
    e.target.textContent = open ? "Show All Steps" : "Hide All Steps";
  });

  function speakText(text) {
    if (!("speechSynthesis" in window)) return showToast("Read-aloud not supported in this browser.");
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = (LANG_PACK[state.lang] || LANG_PACK.en).speechLang;
    u.rate = state.senior ? 0.82 : 0.95;
    window.speechSynthesis.speak(u);
  }
  document.getElementById("readFocusBtn").addEventListener("click", () => speakText(document.getElementById("focusStepTitle").textContent + ". " + document.getElementById("focusStepWhy").textContent));
  document.getElementById("readCallScriptBtn").addEventListener("click", () => speakText(document.getElementById("cheatCardText").textContent));
  document.getElementById("stopVoiceBtn").addEventListener("click", () => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); showToast("Voice stopped"); });

  document.getElementById("toggleCallTimerBtn").addEventListener("click", (e) => {
    if (callTimerInterval) { clearInterval(callTimerInterval); callTimerInterval = null; e.target.textContent = "Resume Call Timer"; return; }
    e.target.textContent = "Pause Call Timer";
    callTimerInterval = setInterval(() => {
      callSeconds++;
      document.getElementById("callTimerBadge").textContent = `Call Timer: ${String(Math.floor(callSeconds / 60)).padStart(2, "0")}:${String(callSeconds % 60).padStart(2, "0")}`;
    }, 1000);
  });
  document.getElementById("postCallComplaintRef").addEventListener("input", (e) => {
    state.evidence.complaintRef = e.target.value.trim();
    document.getElementById("evComplaintRef").value = state.evidence.complaintRef;
    scheduleAutosave();
  });

  document.getElementById("openUrgentBtn").addEventListener("click", () => document.getElementById("urgentModal").classList.add("open"));
  document.getElementById("closeUrgentModalBtn").addEventListener("click", () => document.getElementById("urgentModal").classList.remove("open"));
  document.querySelectorAll("[data-urgent]").forEach(btn => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.urgent;
      document.getElementById("urgentModal").classList.remove("open");
      if (act === "called_again") { state.urgentBanner = "Scammer called again: Do NOT answer or negotiate. Screenshot the caller number and block it."; showToast("Block caller & keep evidence."); }
      else if (act === "more_money") { state.urgentBanner = "Additional debit reported: Call 1930 & your bank immediately with the new UTR, and log it in Story."; go("story"); }
      else if (act === "threats") { state.scamType = "digital_arrest"; state.urgentBanner = "Immediate safety prioritized: Hang up on any threat call. Call family or 112 / 14416."; go("plan"); }
      else if (act === "account_locked") { state.scamType = "sim_swap"; state.urgentBanner = "SIM/Account lock detected: Call your telecom operator & bank from another phone immediately."; go("plan"); }
      else if (act === "clear_override") { state.urgentBanner = ""; showToast("Urgent notice cleared."); }
      saveState(); if (document.getElementById("screen-plan").classList.contains("active")) renderPlan();
    });
  });

  ["storyInput", "evBankName", "evAmount", "evUtr", "evComplaintRef", "evUpi", "evPhone", "evDate", "evTime", "evVictimName", "evLast4", "evVictimPhone", "evAlertDate", "evReportDate"].forEach(id => {
    document.getElementById(id).addEventListener("input", scheduleAutosave);
    document.getElementById(id).addEventListener("change", scheduleAutosave);
  });
  ["dontKnowFlag", "helperModeFlag", "missingSmsFlag"].forEach(id => document.getElementById(id).addEventListener("change", scheduleAutosave));

  document.getElementById("addTxnBtn").addEventListener("click", () => {
    syncInputsToState();
    const { utr, amount, date, time } = state.evidence;
    if (!utr && !amount) return showToast("Enter an amount or UTR first.");
    const dBox = document.getElementById("duplicateBox");
    if (utr && state.transactions.some(t => t.utr === utr)) {
      dBox.style.display = "block"; dBox.textContent = `Duplicate UTR (${utr}) already logged. Verify before adding again.`; return;
    }
    dBox.style.display = "none";
    state.transactions.push({ amount, utr, date, time });
    saveState(); renderTxnList(); showToast("Transaction logged.");
  });

  document.getElementById("screenshotInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) return showToast("Upload a valid PNG, JPG, or WEBP under 10 MB.");
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => showToast("Invalid image file.");
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 1000 / img.width);
        canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/png");
        uploadedImageBase64 = dataUrl.split(",")[1] || "";
        const hash = fastHash(uploadedImageBase64);
        const dBox = document.getElementById("duplicateBox");
        if (state.uploadedImageHashes.includes(hash) && state.evidence.imageHash !== hash) {
          dBox.style.display = "block"; dBox.textContent = "Duplicate screenshot detected (matches an earlier upload). Kept for review.";
        } else dBox.style.display = "none";
        if (!state.uploadedImageHashes.includes(hash)) state.uploadedImageHashes.push(hash);
        state.evidence.imageHash = hash; state.evidence.imageName = file.name;
        document.getElementById("imgPreview").src = dataUrl;
        document.getElementById("imgPreviewWrap").style.display = "block";
        document.getElementById("imgMetaNote").textContent = `EXIF/GPS stripped · Fingerprint: ${hash}`;
        saveState(); showToast("Screenshot sanitized locally.");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("micBtn").addEventListener("click", () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const st = document.getElementById("voiceStatus");
    if (!SR) { st.textContent = "Voice dictation works best in Chrome/Edge. Please type above."; return; }
    if (recognition) { recognition.stop(); recognition = null; document.getElementById("micBtn").textContent = "Speak Story"; st.textContent = "Dictation stopped."; return; }
    recognition = new SR();
    recognition.lang = (LANG_PACK[state.lang] || LANG_PACK.en).speechLang;
    recognition.continuous = true;
    recognition.onstart = () => { document.getElementById("micBtn").textContent = "Stop Listening"; st.textContent = "Listening..."; };
    recognition.onresult = (ev) => { const box = document.getElementById("storyInput"); box.value = (box.value + " " + ev.results[ev.results.length - 1][0].transcript).trim(); scheduleAutosave(); };
    recognition.onerror = () => { st.textContent = "Mic permission denied or unavailable."; };
    recognition.start();
  });

  document.getElementById("analyzeBtn").addEventListener("click", startAnalyzeFlow);
  document.getElementById("closeAiConsentBtn").addEventListener("click", () => document.getElementById("aiConsentModal").classList.remove("open"));
  document.getElementById("confirmSendAiBtn").addEventListener("click", executeLiveAiCall);
  document.getElementById("declineUseOfflineBtn").addEventListener("click", () => { document.getElementById("aiConsentModal").classList.remove("open"); runOfflineAnalysisAndGo(); });

  function copyFrom(id) {
    const txt = document.getElementById(id).textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => showToast("Copied to clipboard")).catch(() => showToast("Copy manually"));
    else showToast("Copy manually");
  }
  document.getElementById("copyCallScriptBtn").addEventListener("click", () => copyFrom("cheatCardText"));
  document.getElementById("copyBankLetterBtn").addEventListener("click", () => copyFrom("bankLetterBox"));
  document.getElementById("copyPortalTextBtn").addEventListener("click", () => copyFrom("portalTextBox"));
  document.getElementById("copySummaryBtn").addEventListener("click", () => copyFrom("completionSummaryBox"));
  document.getElementById("printPdfBtn").addEventListener("click", printCaseFile);

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    syncInputsToState();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `goldenhour-case-${TODAY_ISO}.json`; a.click();
    URL.revokeObjectURL(url); showToast("Case exported as JSON");
  });
  document.getElementById("importJsonInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const r = new FileReader();
    r.onload = (ev) => { try { state = migrateState(JSON.parse(ev.target.result)); populateInputsFromState(); saveState(); renderPapersScreen(); showToast("Case imported & validated"); } catch (err) { showToast("Invalid case JSON file."); } };
    r.readAsText(file);
  });

  document.getElementById("wipeCaseBtn").addEventListener("click", () => {
    if (!confirm("Wipe all saved GoldenHour case data from this browser?")) return;
    try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem("goldenhour_case_v2"); } catch (e) {}
    uploadedImageBase64 = "";
    state = defaultState(state.lang, state.senior); state.langPicked = true;
    populateInputsFromState();
    document.getElementById("imgPreview").removeAttribute("src");
    document.getElementById("imgPreviewWrap").style.display = "none";
    document.getElementById("screenshotInput").value = "";
    document.getElementById("evUrls").textContent = "None detected";
    document.getElementById("duplicateBox").style.display = "none";
    document.getElementById("contradictionBox").style.display = "none";
    updateSaveMeta(); showToast("Local case completely wiped.");
    go("home");
  });

  document.getElementById("revealJudgeBtn").addEventListener("click", () => { IS_JUDGE = !IS_JUDGE; renderJudgePanel(); });
  document.getElementById("toggleAiModeBtn").addEventListener("click", () => { CONFIG.USE_DEMO_MODE = !CONFIG.USE_DEMO_MODE; renderJudgePanel(); showToast(CONFIG.USE_DEMO_MODE ? "Offline Demo Mode" : "Live AI Mode (with Consent)"); });
  document.querySelectorAll("[data-demo]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.demo, c = BASE_GH.DEMO_CASES && BASE_GH.DEMO_CASES[key];
      if (!c) return;
      state.story = c.story;
      state.evidence = { ...defaultState().evidence, bankName: "SBI", amount: c.amount, utr: c.utr, complaintRef: "", upi: c.upi, phone: c.phone, date: TODAY_ISO, time: "08:15", urls: c.urls || [], imageHash: "", imageName: "" };
      state.scamType = key; state.confidence = "high"; state.matchedTriggers = ["Judge Demo Case: " + key];
      populateInputsFromState(); saveState(); go("plan"); showToast("Demo case loaded.");
    });
  });

  document.getElementById("runSelfTestBtn").addEventListener("click", () => {
    const tests = [
      { input: "CBI officer on video call arrest warrant safe account", expect: "digital_arrest" },
      { input: "Installed RTO challan.apk and money debited", expect: "malicious_apk" },
      { input: "Asked me to install AnyDesk for refund", expect: "remote_access" },
      { input: "482913 is your OTP. Bank will never ask. Do not share.", expectBenign: true },
      { input: "Scan QR to receive money on OLX", expect: "qr_receive" }
    ];
    const out = document.getElementById("judgeTestOutput"); out.textContent = "";
    const tbl = el("table", "judge-tbl");
    const thead = document.createElement("tr");
    ["Test Input", "Expected", "Result", "Status"].forEach(h => thead.appendChild(el("th", "", h)));
    tbl.appendChild(thead);
    let pass = 0;
    tests.forEach(t => {
      const r = runOfflineTriage(t.input);
      const ok = t.expectBenign ? r.isBenignAlert : r.scam_type === t.expect;
      if (ok) pass++;
      const tr = document.createElement("tr");
      tr.appendChild(el("td", "", t.input.slice(0, 38) + "..."));
      tr.appendChild(el("td", "", t.expectBenign ? "Benign Alert" : t.expect));
      tr.appendChild(el("td", "", t.expectBenign ? (r.isBenignAlert ? "Benign Alert" : r.scam_type) : r.scam_type));
      tr.appendChild(el("td", "", ok ? "PASS" : "FAIL"));
      tbl.appendChild(tr);
    });
    out.appendChild(el("div", "small", `Offline Triage Accuracy: ${pass}/${tests.length} passed`));
    out.appendChild(tbl);
  });

  function populateInputsFromState() {
    document.getElementById("storyInput").value = state.story || "";
    document.getElementById("evBankName").value = state.evidence.bankName || "";
    document.getElementById("evAmount").value = state.evidence.amount || "";
    document.getElementById("evUtr").value = state.evidence.utr || "";
    document.getElementById("evComplaintRef").value = state.evidence.complaintRef || "";
    document.getElementById("evUpi").value = state.evidence.upi || "";
    document.getElementById("evPhone").value = state.evidence.phone || "";
    document.getElementById("evDate").value = state.evidence.date || TODAY_ISO;
    document.getElementById("evTime").value = state.evidence.time || "";
    document.getElementById("evVictimName").value = state.evidence.victimName || "";
    document.getElementById("evLast4").value = state.evidence.last4 || "";
    document.getElementById("evVictimPhone").value = state.evidence.victimPhone || "";
    document.getElementById("evAlertDate").value = state.evidence.alertDate || "";
    document.getElementById("evReportDate").value = state.evidence.reportDate || "";
    document.getElementById("dontKnowFlag").checked = Boolean(state.dontKnow);
    document.getElementById("helperModeFlag").checked = Boolean(state.helperMode);
    document.getElementById("missingSmsFlag").checked = Boolean(state.missingSmsAlert);
  }

  loadState();
  populateInputsFromState();
  setLanguage(state.lang, state.langPicked);
  if (!state.langPicked) document.getElementById("firstLangCard").style.display = "block";
  if (state.senior) { document.body.classList.add("senior-mode"); document.getElementById("seniorBtn").classList.add("pill-active"); }
  updateSaveMeta();
  window.addEventListener("online", updateSaveMeta);
  window.addEventListener("offline", updateSaveMeta);

  const sharedText = [URL_PARAMS.get("title"), URL_PARAMS.get("text"), URL_PARAMS.get("url")].filter(Boolean).join(" ").trim();
  if (sharedText) {
    showApp("home");
    document.getElementById("quickCheckInput").value = sharedText;
    document.getElementById("runQuickCheckBtn").click();
    showToast("Shared message checked automatically.");
  }

  if ("serviceWorker" in navigator && !IS_FILE_PROTOCOL) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  // =====================================================================
  // v4 ADDITIONS
  // =====================================================================
  let quizResults = {};

  function logStep(key, checked, title) {
    if (!state.stepLog || typeof state.stepLog !== "object") state.stepLog = {};
    if (checked) state.stepLog[key] = { t: new Date().toISOString(), title: String(title || "") };
    else delete state.stepLog[key];
  }

  function scoreQuiz(idx, isCorrect) {
    if (idx !== undefined) quizResults[idx] = Boolean(isCorrect);
    const total = Object.keys(quizResults).length;
    const right = Object.values(quizResults).filter(Boolean).length;
    document.getElementById("quizScore").textContent = `Score ${right} / ${total}`;
  }

  function incidentDate() {
    const ev = state.evidence;
    if (!ev.date || !ev.time) return null;
    const dt = new Date(`${ev.date}T${ev.time}:00`);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  function updateGoldenRing() {
    const card = document.getElementById("ringCard");
    const pb = PLAYBOOKS[state.scamType] || PLAYBOOKS.upi_otp;
    if (pb.calmMode || state.scamType === "pre_loss") { card.style.display = "none"; return; }
    card.style.display = "flex";
    const C = 326.73;
    const fg = document.getElementById("ringFg"), tEl = document.getElementById("ringTime"), lEl = document.getElementById("ringLabel");
    const dt = incidentDate();
    document.getElementById("ringNowBtn").style.display = dt ? "none" : "";
    if (!dt || dt.getTime() > Date.now() + 60000) {
      fg.style.strokeDashoffset = String(C); fg.setAttribute("class", "ring-fg");
      tEl.textContent = "--"; lEl.textContent = "Add incident time in Story";
      return;
    }
    const mins = Math.floor((Date.now() - dt.getTime()) / 60000);
    fg.style.strokeDashoffset = String(C * (1 - Math.min(1, mins / 60)));
    if (mins < 60) { fg.setAttribute("class", "ring-fg"); tEl.textContent = `${60 - mins} min`; lEl.textContent = "left in your Golden Hour"; }
    else if (mins < 240) { fg.setAttribute("class", "ring-fg ring-amber"); tEl.textContent = `${Math.floor(mins / 60)}h ${mins % 60}m`; lEl.textContent = "Act now. Early reports still help"; }
    else { fg.setAttribute("class", "ring-fg ring-red"); tEl.textContent = mins < 1440 ? `${Math.floor(mins / 60)}h` : `${Math.floor(mins / 1440)}d`; lEl.textContent = "Report now. Late reports still matter"; }
  }

  function build1930Text() {
    const ev = state.evidence;
    const unk = "[not known yet: say \"I don't know\"]";
    const story = (state.story || "").replace(/\s+/g, " ").trim();
    const oneLine = story ? (story.length > 170 ? story.slice(0, 167) + "..." : story) : unk;
    const when = ev.date ? `${ev.date}${ev.time ? " at " + ev.time : " (time not set)"}` : unk;
    return [
      "Say first: \"I want to report an online financial fraud.\"",
      "",
      `1. Your name: ${ev.victimName || unk}`,
      `2. Amount lost: ${formatRupees(ev.amount, unk)}`,
      `3. Date and time: ${when}`,
      `4. Your bank / last 4 digits: ${ev.bankName || unk}${ev.last4 ? " / " + ev.last4 : ""}`,
      `5. Transaction ID (UTR): ${/^\d{12}$/.test(ev.utr) ? ev.utr : unk}`,
      `6. Money went to (UPI ID / account): ${ev.upi || unk}`,
      `7. Scammer phone or link: ${ev.phone || (ev.urls && ev.urls[0]) || unk}`,
      `8. What happened in one line: ${oneLine}`,
      "",
      "Ask: \"Please register my complaint, SMS me the acknowledgement number, and alert my bank to hold the money.\"",
      "Write down: officer name / acknowledgement number / time of call: ____________________"
    ].join("\n");
  }
  function render1930Card() { document.getElementById("call1930Text").textContent = build1930Text(); }

  function renderScenarioSelect() {
    const sel = document.getElementById("planScenarioSelect");
    if (!sel.options.length) Object.keys(PLAYBOOKS).forEach(k => { const o = document.createElement("option"); o.value = k; o.textContent = PLAYBOOKS[k].name; sel.appendChild(o); });
    sel.value = state.scamType;
  }

  function renderRbiWindow() {
    const ev = state.evidence, R = BASE_GH.RBI;
    const status = document.getElementById("rbiWindowStatus"), list = document.getElementById("rbiWindowList");
    const cav = document.getElementById("rbiWindowCaveat"), badge = document.getElementById("rbiWindowBadge");
    list.textContent = "";
    const w = R && typeof R.windowFor === "function" ? R.windowFor(ev.date, ev.alertDate, ev.reportDate, TODAY_ISO) : null;
    if (!w) { status.className = "alert-box alert-info"; status.textContent = "Add the incident date in Story to see your bank reporting window."; badge.textContent = "RBI"; cav.textContent = ""; return; }
    badge.textContent = w.regime === "NEW" ? "RBI rules from 2027" : "RBI 2017 rules";
    status.className = "alert-box " + (w.statusLevel === "safe" ? "alert-safe" : w.statusLevel === "danger" ? "alert-danger" : "alert-warn");
    status.textContent = w.status;
    w.deadlines.forEach(d => {
      const li = document.createElement("li");
      li.appendChild(el("strong", "", d.date)); li.appendChild(document.createTextNode(" · " + d.label));
      list.appendChild(li);
    });
    cav.textContent = w.caveat;
  }

  function renderActionLog() {
    const ev = state.evidence;
    const lines = [];
    if (ev.date) lines.push(`Incident: ${ev.date}${ev.time ? " " + ev.time : ""}`);
    Object.values(state.stepLog || {}).sort((a, b) => (a.t < b.t ? -1 : 1)).forEach(e => {
      const d = new Date(e.t);
      lines.push(`${d.toLocaleString([], { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })} · ✓ ${e.title}`);
    });
    if (ev.complaintRef) lines.push(`Bank complaint reference: ${ev.complaintRef}`);
    document.getElementById("actionLogBox").textContent = lines.length ? lines.join("\n") : "No steps completed yet. Tick steps in Plan and they are timestamped here.";
  }

  // ----- One-page printable case file -----
  function printCaseFile() {
    syncInputsToState(); renderPapersScreen(); renderActionLog();
    const sheet = document.getElementById("printSheet");
    sheet.textContent = "";
    const pb = PLAYBOOKS[state.scamType] || PLAYBOOKS.upi_otp, ev = state.evidence;
    sheet.appendChild(el("h1", "", "GoldenHour Case File"));
    sheet.appendChild(el("p", "ps-meta", `Prepared ${new Date().toLocaleString()} · Scenario: ${pb.name} · Local draft, not submitted`));
    const rows = [
      ["Name", ev.victimName || "-"], ["Bank / last 4", `${ev.bankName || "-"} / ${ev.last4 || "-"}`],
      ["Amount", formatRupees(ev.amount, "-")], ["Date & time", `${ev.date || "-"} ${ev.time || ""}`],
      ["UTR", ev.utr || "-"], ["Suspect UPI / account", ev.upi || "-"], ["Suspect phone", ev.phone || "-"],
      ["Bank complaint ref", ev.complaintRef || "-"]
    ];
    const tbl = el("table", "ps-table");
    rows.forEach(([k, v]) => { const tr = document.createElement("tr"); tr.appendChild(el("th", "", k)); tr.appendChild(el("td", "", v)); tbl.appendChild(tr); });
    sheet.appendChild(tbl);
    sheet.appendChild(el("h2", "", "Action log"));
    sheet.appendChild(el("pre", "", document.getElementById("actionLogBox").textContent));
    sheet.appendChild(el("h2", "", "Bank dispute letter"));
    sheet.appendChild(el("pre", "", document.getElementById("bankLetterBox").textContent));
    sheet.appendChild(el("h2", "", "Cybercrime portal text"));
    sheet.appendChild(el("pre", "", document.getElementById("portalTextBox").textContent));
    sheet.appendChild(el("p", "ps-meta", "GoldenHour gives guidance, not legal advice. Confirm every step with your bank and cybercrime.gov.in. Emergency: 112."));
    document.body.classList.add("printing-case");
    const done = () => { document.body.classList.remove("printing-case"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
  }

  // ----- New listeners -----
  document.getElementById("planScenarioBtn").addEventListener("click", () => {
    state.scamType = document.getElementById("planScenarioSelect").value;
    state.confidence = "high"; state.matchedTriggers = ["Manual switch in Plan"];
    saveState(); renderPlan(); showToast("Scenario switched.");
  });
  document.getElementById("read1930Btn").addEventListener("click", () => speakText(document.getElementById("call1930Text").textContent));
  document.getElementById("copy1930Btn").addEventListener("click", () => copyFrom("call1930Text"));
  document.getElementById("ringNowBtn").addEventListener("click", () => {
    const now = new Date(), pad = (n) => String(n).padStart(2, "0");
    state.evidence.date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    state.evidence.time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    saveState(); populateInputsFromState(); renderPlan(); showToast("Clock started from now.");
  });
  document.getElementById("backToSiteBtn").addEventListener("click", () => showSite(true));

  // Escape closes any open modal.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.getElementById("urgentModal").classList.remove("open");
      document.getElementById("aiConsentModal").classList.remove("open");
    }
  });

  // ----- Site <-> app routing -----
  function showApp(screenId) {
    siteEl.hidden = true; appEl.hidden = false;
    document.body.classList.remove("is-site"); document.body.classList.add("is-app");
    go(screenId || "home");
  }
  function showSite(pushHome) {
    appEl.hidden = true; siteEl.hidden = false;
    document.body.classList.remove("is-app"); document.body.classList.add("is-site");
    if (pushHome) { try { history.pushState(null, "", location.pathname + location.search); } catch (e) { /* ignore */ } }
    window.dispatchEvent(new Event("gh:site-shown"));
    window.scrollTo(0, 0);
  }
  function openApp(screenId) {
    const target = ["home", "story", "plan", "papers", "trail", "care"].includes(screenId) ? screenId : "home";
    try { history.pushState(null, "", "#/app/" + target); } catch (e) { /* ignore */ }
    showApp(target);
  }
  function appScreenFromHash() {
    const m = /^#\/app(?:\/(home|story|plan|papers|trail|care))?$/.exec(location.hash);
    return m ? (m[1] || "home") : null;
  }
  function syncFromLocation() { const s = appScreenFromHash(); if (s) showApp(s); else showSite(false); }
  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("hashchange", () => { const s = appScreenFromHash(); if (s && appEl.hidden) showApp(s); else if (!s && !appEl.hidden) showSite(false); });

  window.GH_APP = {
    open: openApp,
    showSite: showSite,
    toast: showToast,
    playbooks: () => Object.keys(PLAYBOOKS).map(k => ({ key: k, name: PLAYBOOKS[k].name, iscm: PLAYBOOKS[k].iscm || "" })),
    openPlaybook(key) {
      if (!PLAYBOOKS[key]) return;
      state.scamType = key; state.confidence = "high"; state.matchedTriggers = ["Playbook library: " + key];
      saveState(); openApp("plan");
    }
  };

  // Initial view: honour deep links like #/app/plan, otherwise show the website.
  (function initialView() {
    const s = appScreenFromHash();
    if (s && !sharedText) showApp(s);
    else if (!sharedText) { appEl.hidden = true; siteEl.hidden = false; document.body.classList.add("is-site"); }
  })();

})();
