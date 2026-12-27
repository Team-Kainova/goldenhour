/* GoldenHour landing.js: all site interactions (no libraries).
   reveal-on-scroll, beams, dotted world map, physics badges, hands, text scramble, content grids. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var G = window.GOLDENHOUR || {};

  // ------------------------------------------------------------ EDIT YOUR TEAM HERE
  var TEAM = [
    { n: "Teammate One", r: "Design and Frontend Lead", kind: "human" },
    { n: "Teammate Two", r: "AI Agents and Prompts", kind: "human" },
    { n: "Teammate Three", r: "Playbooks and Source Checks", kind: "human" },
    { n: "Teammate Four", r: "Trail Map, Demo and Pitch", kind: "human" },
    { n: "Triage Agent", r: "Gemini-assisted, rules fallback", kind: "ai" },
    { n: "Evidence Reader", r: "Vision with local sanitizer", kind: "ai" }
  ];
  var SCENARIOS = [
    { tag: "DIGITAL ARREST", q: "A man on a video call says I am under \u201Cdigital arrest\u201D and must not tell anyone.", a: "Calm mode starts. Hang up: no agency arrests anyone over video. Then call 1930 and your bank.", who: "Scenario", role: "Fake CBI call", icon: "i-eye-off" },
    { tag: "UPI REFUND", q: "Someone asked me to enter my UPI PIN to receive a refund.", a: "Receiving money never needs a PIN. Check Before You Pay flags this instantly, even offline.", who: "Scenario", role: "Fake refund", icon: "i-swap" },
    { tag: "FAKE INVESTMENT", q: "A trading group promised 40% returns, then asked for a \u201Ctax\u201D to withdraw.", a: "Stop paying, call 1930, save evidence, and watch for the recovery-agent second scam.", who: "Scenario", role: "Trading app scam", icon: "i-rupee" },
    { tag: "MALICIOUS APK", q: "I tapped an RTO challan link and installed an app. Then money left my account.", a: "Step one is airplane mode. Then call 1930 and the bank from a different phone.", who: "Scenario", role: "Challan APK", icon: "i-code" },
    { tag: "BLACKMAIL", q: "A stranger is threatening to send morphed photos to my family.", a: "Do not pay. Evidence first, calm mode on, and Tele-MANAS 14416 for support.", who: "Scenario", role: "Sextortion", icon: "i-shield" },
    { tag: "FAMILY HELPER", q: "My father lost money and cannot read English forms.", a: "Helper mode, big text and Hindi or Kannada read-aloud, with a one-tap family summary.", who: "Scenario", role: "Family support", icon: "i-users" }
  ];
  var PB_ICON = { digital_arrest: "i-eye-off", upi_otp: "i-swap", fake_investment: "i-rupee", fake_job: "i-users", parcel_sms: "i-link", sextortion: "i-shield", malicious_apk: "i-code", remote_access: "i-screen", loan_app: "i-bank", account_hijack: "i-lock", sim_swap: "i-sim", fake_support: "i-phone", qr_receive: "i-hex", voice_clone: "i-wave", pre_loss: "i-bell" };

  function svgIcon(id) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#" + id);
    s.appendChild(u);
    return s;
  }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  // ------------------------------------------------------------ open app / playbooks / scroll links
  document.addEventListener("click", function (e) {
    var open = e.target.closest("[data-open-app]");
    if (open && window.GH_APP) { e.preventDefault(); window.GH_APP.open(open.getAttribute("data-open-app") || "home"); return; }
    var pb = e.target.closest("[data-playbook]");
    if (pb && window.GH_APP) { e.preventDefault(); window.GH_APP.openPlaybook(pb.getAttribute("data-playbook")); return; }
    var sc = e.target.closest("[data-scroll]");
    if (sc) {
      e.preventDefault();
      var t = document.getElementById(sc.getAttribute("data-scroll"));
      if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  });

  // quick exit (site) + double Escape anywhere
  function quickExit() { window.location.replace("https://www.google.com"); }
  var qe = document.getElementById("siteQuickExit"); if (qe) qe.addEventListener("click", quickExit);
  var lastEsc = 0;
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var now = Date.now();
    if (now - lastEsc < 650) quickExit();
    lastEsc = now;
  });

  // install prompt
  var deferred = null, ib = document.getElementById("installBtn");
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; if (ib) ib.hidden = false; });
  if (ib) ib.addEventListener("click", function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; ib.hidden = true; }); });
  window.addEventListener("appinstalled", function () { if (ib) ib.hidden = true; });

  // ------------------------------------------------------------ content grids
  (function buildContent() {
    var sg = document.getElementById("statGrid");
    (G.STATS || []).forEach(function (s, i) {
      var d = h("article", "stat bracket reveal"); d.style.setProperty("--d", (i * 0.1) + "s");
      d.appendChild(h("strong", "", s.value)); d.appendChild(h("p", "", s.label));
      var sm = h("small", ""); sm.appendChild(document.createTextNode("Source: "));
      if (s.url) { var a = h("a", "", s.source); a.href = s.url; a.target = "_blank"; a.rel = "noopener noreferrer"; sm.appendChild(a); } else sm.appendChild(document.createTextNode(s.source));
      d.appendChild(sm); sg.appendChild(d);
    });
    var pg = document.getElementById("pbGrid");
    var pbs = Object.assign({}, G.PLAYBOOKS || {}, G.EXTRA_PLAYBOOKS || {});
    Object.keys(pbs).forEach(function (k, i) {
      var b = h("button", "pb bracket reveal"); b.type = "button"; b.setAttribute("data-playbook", k); b.style.setProperty("--d", ((i % 5) * 0.06) + "s");
      b.appendChild(svgIcon(PB_ICON[k] || "i-shield"));
      b.appendChild(h("b", "", pbs[k].name.replace(/\s*\(.*\)\s*$/, "")));
      b.appendChild(h("small", "", (pbs[k].iscm || "").replace(/^ISCM:\s*/, "") || "Playbook"));
      pg.appendChild(b);
    });
    var tg = document.getElementById("teamGrid");
    TEAM.forEach(function (m, i) {
      var c = h("article", "member bracket reveal"); c.style.setProperty("--d", ((i % 3) * 0.1) + "s");
      var p = h("div", "portrait");
      p.innerHTML = m.kind === "ai"
        ? '<svg viewBox="0 0 200 220" aria-hidden="true"><defs><linearGradient id="g' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262a38"/><stop offset="1" stop-color="#0b0c12"/></linearGradient></defs><rect x="44" y="52" width="112" height="112" rx="20" fill="url(#g' + i + ')" stroke="#4a68ff" stroke-opacity=".6"/><circle cx="84" cy="102" r="9" fill="#6f93ff"/><circle cx="116" cy="102" r="9" fill="#6f93ff"/><path d="M80 134h40" stroke="#6f93ff" stroke-width="6" stroke-linecap="round"/><path d="M100 52V32" stroke="#6f93ff" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="26" r="7" fill="#2956f0"/></svg>'
        : '<svg viewBox="0 0 200 240" aria-hidden="true"><defs><linearGradient id="g' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2d3a"/><stop offset="1" stop-color="#0c0d13"/></linearGradient></defs><circle cx="100" cy="86" r="42" fill="url(#g' + i + ')"/><path d="M14 240c4-62 40-92 86-92s82 30 86 92z" fill="url(#g' + i + ')"/></svg>';
      c.appendChild(p);
      var nm = h("div", "name"), b = h("b", "", m.n); b.setAttribute("data-scramble", "1"); nm.appendChild(b); nm.appendChild(h("span", "", m.r)); c.appendChild(nm);
      if (m.kind === "human") {
        var so = h("div", "socials");
        ["i-gh", "i-link", "i-mail"].forEach(function (ic) { var s = h("span", "soc"); s.appendChild(svgIcon(ic)); so.appendChild(s); });
        c.appendChild(so);
      }
      tg.appendChild(c);
    });
    var sc = document.getElementById("scenGrid");
    SCENARIOS.forEach(function (s, i) {
      var c = h("article", "scen bracket reveal"); c.style.setProperty("--d", ((i % 3) * 0.1) + "s");
      c.appendChild(h("span", "tag", s.tag)); c.appendChild(h("q", "", s.q)); c.appendChild(h("p", "ans", s.a));
      var w = h("div", "who"), av = h("span", "av"); av.appendChild(svgIcon(s.icon)); w.appendChild(av);
      var t = h("div"); t.appendChild(h("b", "", s.who)); t.appendChild(h("span", "", s.role)); w.appendChild(t); c.appendChild(w);
      sc.appendChild(c);
    });
  })();

  // ------------------------------------------------------------ reveal on scroll + scramble
  var CH = "!<>-_\\/[]{}=+*^?#0123456789";
  function scramble(el, dur) {
    if (el.__scr) return; el.__scr = true;
    var nodes = [], walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = walker.nextNode())) nodes.push({ node: n, text: n.nodeValue });
    if (reduce) return;
    var t0 = performance.now();
    (function step(now) {
      var p = clamp((now - t0) / (dur || 900), 0, 1);
      nodes.forEach(function (o) {
        var out = "", len = o.text.length, cut = Math.floor(p * len);
        for (var i = 0; i < len; i++) { var c = o.text[i]; out += (i < cut || /\s/.test(c)) ? c : CH[Math.floor(Math.random() * CH.length)]; }
        o.node.nodeValue = out;
      });
      if (p < 1) requestAnimationFrame(step); else nodes.forEach(function (o) { o.node.nodeValue = o.text; });
    })(t0);
  }
  window.GH_scramble = scramble;

  var revealEls = $$(".reveal");
  if (!("IntersectionObserver" in window) || reduce) {
    revealEls.forEach(function (e) { e.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        $$("[data-scramble]", en.target).forEach(function (s) { scramble(s, 1000); });
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (e) { io.observe(e); });
  }

  // ------------------------------------------------------------ beams (channels -> logo)
  function drawBeams() {
    var grid = document.getElementById("channelGrid"), svg = document.getElementById("beams");
    if (!grid || !svg) return;
    var sr = svg.getBoundingClientRect(), gr = grid.getBoundingClientRect();
    if (!sr.width) return;
    var w = Math.max(10, sr.width), hh = Math.max(10, sr.height);
    svg.setAttribute("viewBox", "0 0 " + w + " " + hh);
    var n = w < 700 ? 4 : 6, cx = w / 2, left = gr.left - sr.left, gw = gr.width, html = "";
    for (var i = 0; i < n; i++) {
      var x = left + gw * (0.115 + (0.77 * i) / (n - 1));
      var d = "M" + x.toFixed(1) + " 0 C " + x.toFixed(1) + " " + (hh * 0.56).toFixed(1) + " " + cx.toFixed(1) + " " + (hh * 0.30).toFixed(1) + " " + cx.toFixed(1) + " " + (hh - 4).toFixed(1);
      html += '<path class="base" d="' + d + '"/><path class="pulse" style="--bd:' + (i * 0.55).toFixed(2) + 's" d="' + d + '"/>';
    }
    svg.innerHTML = html;
  }

  // ------------------------------------------------------------ dotted world map
  var MASK = { W: 144, H: 64, latTop: 80, latBot: -58, b64: "AAAAAjvP//8AD4AAAAPAAAAAAAABgG+P//8AAAAAIADgAAAAAAAAMA8Af/8AAAADAB/wAAAAAAADda8AP/wAAAAECP//8OAAAfgAHmf4P/wAAHAAG/////8Ag///xHpYH/AAA/8v+///////9/////w6H4PAB/z/////////AP////ccHwGAD3/////////+A////+BgDgAAPn////////68AfD//8BwAAAAPj////////yAACAf/+B+AAACBj///////wGAAAAP//5/AAACEH///////AOAAAAP//7/wAAPP////////4MAAAAH////QAADf////////wAAAAAD///04AAD/////////wAAAAAD///+AAAB//X3/////gAAAAAD///4AAAB++Xv/////AAAAAAD///wAAAPlOBn////8IAAAAAD///AAAAPEt/3////YIAAAAAB//+AAAAPBN/3///+MAAAAAAB///AAAAA8AP/////EwAAAAAAf/8AAAAH8AP/////DAAAAAAAX/4AAAAP/Ov/////iAAAAAAAH8EAAAAP///v////gAAAAAAAL4EAAAAf//v3////AAAAAAAAF4AAAAA///36H///gAAAAAAAA4EAAAB///z/D//8AAAAAEAAA4hAAAB///7+B+fgAAAAAAAAAdg4AAA///5+B8PQAAAAAAAAAHgAAAB///94B4PggAAAAAAAAB4AAAB////wAwHwgAAAAAAAAAYQAAB///+AAwFwAAAAAAAAAAIuAAA////wAQEhAAAAAAAAAAF/AAAf///wAIAAYAAAAAAAAAB/4AAPP//wAACCAAAAAAAAAAB/8AAAD//gAAGGAAAAAAAAAAD/8AAAD//AAADOAAAAAAAAAAD/+AAAD/+AAACODAAAAAAAAAD//wAAD/8AAABOl4AAAAAAAAD//8AAB/8AAAAAAcgAAAAAAAD//8AAB/8AAAAYAeAAAAAAAAB//8AAB/8AAAAAABAAAAAAAAB//4AAB/8AAAAAAAAAAAAAAAB//wAAB/8QAAAADAAAAAAAAAA//wAAB/8wAAAAPkAAAAAAAAAP/wAAB/4wAAAAf8AAAAAAAAAP/wAAB/wgAAAA/+AAAAAAAAAP/gAAA/xgAAAD//AAAAAAAAAP+AAAA/wgAAAH//gAAAAAAAAP+AAAA/gAAAAH//gAAAAAAAAf8AAAAfgAAAAD//gAAAAAAAAf8AAAAfAAAAAD//gAAAAAAAAf4AAAAeAAAAADw/gAAAAAAAAfgAAAAAAAAAAAAfAEAAAAAAAfgAAAAAAAAAAAAPAAAAAAAAAeAAAAAAAAAAAAAAACAAAAAAA8AAAAAAAAAAAAACAEAAAAAAAcAAAAAAAAAAAAAAAIAAAAAAA4AAAAAAAAAAAAAAAQAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" };
  var maskBits = null, mapGeom = null;
  function decodeMask() {
    if (maskBits) return maskBits;
    var bin = atob(MASK.b64), bits = new Uint8Array(MASK.W * MASK.H);
    for (var i = 0; i < bits.length; i++) bits[i] = (bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1;
    maskBits = bits; return bits;
  }
  function mapXY(lon, lat) {
    if (!mapGeom) return { x: 0, y: 0 };
    return { x: mapGeom.ox + ((lon + 180) / 360) * mapGeom.mw, y: mapGeom.oy + ((MASK.latTop - lat) / (MASK.latTop - MASK.latBot)) * mapGeom.mh };
  }
  function drawMap() {
    var c = document.getElementById("mapCanvas"); if (!c) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, hh = c.clientHeight;
    if (!w || !hh) return;
    c.width = Math.floor(w * dpr); c.height = Math.floor(hh * dpr);
    var g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, hh);
    var bits = decodeMask();
    var mw = w * 1.04, mh = Math.min(hh * 0.96, mw / (MASK.W / MASK.H) * 1.12);
    mapGeom = { ox: (w - mw) / 2, oy: (hh - mh) / 2, mw: mw, mh: mh };
    var sp = w < 700 ? 7 : 9.5, rowH = sp * 0.866;
    for (var row = 0, y = mapGeom.oy; y < mapGeom.oy + mh; row++, y += rowH) {
      for (var x = mapGeom.ox + (row % 2 ? sp / 2 : 0); x < mapGeom.ox + mw; x += sp) {
        var mx = Math.floor(((x - mapGeom.ox) / mw) * MASK.W), my = Math.floor(((y - mapGeom.oy) / mh) * MASK.H);
        if (mx < 0 || my < 0 || mx >= MASK.W || my >= MASK.H || !bits[my * MASK.W + mx]) continue;
        g.globalAlpha = 0.72 + 0.28 * ((x * 13.7 + y * 7.3) % 1);
        g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, sp * 0.3, 0, 6.2832); g.fill();
      }
    }
    g.globalAlpha = 1;
  }
  var CITIES = [[72.8, 19.1], [77.2, 28.6], [-0.1, 51.5], [-74, 40.7], [103.8, 1.3], [151.2, -33.9], [55.3, 25.2], [139.7, 35.7]];
  function mapDotLoop() {
    var dot = document.getElementById("mapDot"), bento = document.getElementById("bento");
    if (!dot || !bento) return;
    var seg = 0, t0 = performance.now(), running = false;
    function place(lon, lat) { var p = mapXY(lon, lat); dot.style.transform = "translate(" + (p.x - 8) + "px," + (p.y - 8) + "px)"; }
    function frame(now) {
      if (!running) return;
      var k = (now - t0) / 3200;
      if (k >= 1) { seg = (seg + 1) % CITIES.length; t0 = now; k = 0; }
      var a = CITIES[seg], b = CITIES[(seg + 1) % CITIES.length], e = k * k * (3 - 2 * k);
      place(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e);
      requestAnimationFrame(frame);
    }
    function go() { if (running || reduce) return; running = true; t0 = performance.now(); requestAnimationFrame(frame); }
    function stop() { running = false; }
    if (reduce) { place(CITIES[0][0], CITIES[0][1]); return; }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) go(); else stop(); }).observe(bento); else go();
  }

  // ------------------------------------------------------------ learn list focus
  function learnFocus() {
    var items = $$("#learnList li"); if (!items.length) return;
    var mid = window.innerHeight * 0.5, best = -1, bd = 1e9;
    items.forEach(function (li, i) {
      var r = li.getBoundingClientRect(), c = r.top + r.height / 2, d = Math.abs(c - mid);
      if (d < bd) { bd = d; best = i; }
      li.classList.toggle("on", d < window.innerHeight * 0.26);
    });
    if (best >= 0) items[best].classList.add("on");
  }

  // ------------------------------------------------------------ physics badges
  var BADGES = ["1930", "NCRP", "RBI", "UPI", "CHAKSHU", "TAFCOP", "CFCFRMS", "112"];
  function badgePhysics() {
    var stage = document.getElementById("badgeStage"), cv = document.getElementById("badgeCanvas");
    if (!stage || !cv) return;
    var ctx = cv.getContext("2d"), dpr = 1, W = 0, H = 0, bodies = [], running = false, last = 0, mouse = { x: -999, y: -999 }, started = false;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = stage.clientWidth; H = stage.clientHeight;
      cv.width = Math.floor(W * dpr); cv.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function reset() {
      bodies = [];
      var base = clamp(W * 0.085, 26, 46);
      BADGES.forEach(function (label, i) {
        var r = base * (0.9 + (i % 3) * 0.14);
        bodies.push({ x: W * (0.16 + 0.68 * ((i * 0.618) % 1)), y: -r - i * 110, vx: (Math.random() - 0.5) * 120, vy: 0, r: r, label: label });
      });
    }
    function step(dt) {
      var g = 1500, rest = 0.32, M = 14;
      bodies.forEach(function (b) {
        b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x - b.r < M) { b.x = b.r + M; b.vx = Math.abs(b.vx) * rest; }
        if (b.x + b.r > W - M) { b.x = W - M - b.r; b.vx = -Math.abs(b.vx) * rest; }
        if (b.y + b.r > H - M) { b.y = H - M - b.r; b.vy = -Math.abs(b.vy) * rest; b.vx *= 0.96; if (Math.abs(b.vy) < 30) b.vy = 0; }
        var dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < b.r + 70 && d > 0.1) { var f = (1 - d / (b.r + 70)) * 900 * dt * 9; b.vx += (dx / d) * f; b.vy += (dy / d) * f; }
      });
      for (var it = 0; it < 4; it++) {
        for (var i = 0; i < bodies.length; i++) for (var j = i + 1; j < bodies.length; j++) {
          var a = bodies[i], c = bodies[j], dx2 = c.x - a.x, dy2 = c.y - a.y, dist = Math.sqrt(dx2 * dx2 + dy2 * dy2), min = a.r + c.r;
          if (dist > 0 && dist < min) {
            var nx = dx2 / dist, ny = dy2 / dist, ov = (min - dist) / 2;
            a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov;
            var rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
            if (rv < 0) { var imp = -(1 + rest) * rv / 2; a.vx -= imp * nx; a.vy -= imp * ny; c.vx += imp * nx; c.vy += imp * ny; }
          }
        }
        bodies.forEach(function (b) { if (b.y + b.r > H - M) b.y = H - M - b.r; if (b.x - b.r < M) b.x = b.r + M; if (b.x + b.r > W - M) b.x = W - M - b.r; });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      bodies.forEach(function (b) {
        var gr = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.1, b.x, b.y, b.r);
        gr.addColorStop(0, "#5f86ff"); gr.addColorStop(1, "#2147d9");
        ctx.shadowColor = "rgba(47,91,255,.55)"; ctx.shadowBlur = 22;
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 5, 0, 6.2832); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = "800 " + Math.round(b.r * (b.label.length > 5 ? 0.30 : 0.42)) + "px Manrope, sans-serif";
        ctx.fillText(b.label, b.x, b.y + 1);
      });
    }
    function loop(now) {
      if (!running) return;
      var dt = Math.min(0.033, (now - last) / 1000); last = now;
      step(dt); draw(); requestAnimationFrame(loop);
    }
    function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
    function stop() { running = false; }
    size(); reset();
    if (reduce) { bodies.forEach(function (b, i) { b.y = H - b.r - Math.floor(i / 3) * b.r * 1.7; b.x = W * (0.2 + 0.3 * (i % 3)); }); draw(); }
    stage.addEventListener("pointermove", function (e) { var r = stage.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    stage.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
    window.addEventListener("resize", function () { size(); if (!started) return; bodies.forEach(function (b) { b.x = clamp(b.x, b.r + 14, W - b.r - 14); }); });
    if (!reduce && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { if (!started) { started = true; size(); reset(); } start(); } else stop();
      }, { threshold: 0.25 }).observe(stage);
    } else if (!reduce) { started = true; start(); }
  }

  // ------------------------------------------------------------ hands
  var TIP = 0.64; // fraction of hand width where the index fingertip sits
  function handSVG(kind) {
    var robot = kind === "robot", id = robot ? "rb" : "hm";
    var fingers = [
      { b: [286, 318], a: [24, 40, 58], l: [60, 46, 38], w: [30, 26, 22] },
      { b: [300, 290], a: [14, 28, 44], l: [86, 64, 52], w: [34, 29, 24] },
      { b: [306, 260], a: [4, 12, 22], l: [96, 72, 58], w: [36, 31, 26] },
      { b: [296, 232], a: [-6, -4, 0], l: [90, 68, 56], w: [34, 29, 24] }
    ];
    var thumb = { b: [214, 222], a: [-46, -22], l: [74, 58], w: [38, 32] };
    function chain(f) {
      var x = f.b[0], y = f.b[1], pts = [[x, y]];
      for (var i = 0; i < f.a.length; i++) { var r = f.a[i] * Math.PI / 180; x += Math.cos(r) * f.l[i]; y += Math.sin(r) * f.l[i]; pts.push([x, y]); }
      return pts;
    }
    var out = '<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg"><defs>' +
      '<linearGradient id="' + id + 'g" gradientUnits="userSpaceOnUse" x1="0" y1="190" x2="0" y2="390">' + (robot ? '<stop offset="0" stop-color="#f7f8fb"/><stop offset=".55" stop-color="#c3c7d2"/><stop offset="1" stop-color="#7d8394"/>' : '<stop offset="0" stop-color="#f6cdb1"/><stop offset=".6" stop-color="#dba17f"/><stop offset="1" stop-color="#b77857"/>') + '</linearGradient>' +
      '<radialGradient id="' + id + 'glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6f93ff" stop-opacity=".9"/><stop offset="1" stop-color="#2956f0" stop-opacity="0"/></radialGradient></defs>';
    var stroke = robot ? "#4a4f5e" : "#9a5c40", fillUrl = "url(#" + id + "g)";
    out += '<g stroke-linecap="round" stroke-linejoin="round" fill="none">';
    out += '<path d="M-260 318 L190 292" stroke="' + stroke + '" stroke-width="' + (robot ? 128 : 118) + '"/><path d="M-260 318 L190 292" stroke="' + fillUrl + '" stroke-width="' + (robot ? 120 : 110) + '"/>';
    if (robot) out += '<path d="M40 252 L40 336 M96 250 L96 338" stroke="#5a5f70" stroke-width="3"/>';
    function seg(p0, p1, w) {
      var d = "M" + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + " L" + p1[0].toFixed(1) + " " + p1[1].toFixed(1);
      return '<path d="' + d + '" stroke="' + stroke + '" stroke-width="' + (w + 6) + '"/><path d="' + d + '" stroke="' + fillUrl + '" stroke-width="' + w + '"/>';
    }
    function drawFinger(f) {
      var pts = chain(f), s = "";
      for (var i = 0; i < pts.length - 1; i++) s += seg(pts[i], pts[i + 1], f.w[i]);
      if (robot) { for (var j = 1; j < pts.length - 1; j++) s += '<circle cx="' + pts[j][0].toFixed(1) + '" cy="' + pts[j][1].toFixed(1) + '" r="' + (f.w[j] * 0.34).toFixed(1) + '" fill="#5a5f70" stroke="#2f3340" stroke-width="2"/>'; }
      else { var t = pts[pts.length - 1], r2 = f.a[f.a.length - 1], cx = (t[0] - 6).toFixed(1), cy = (t[1] - 2).toFixed(1); s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="12" ry="9" transform="rotate(' + r2 + ' ' + cx + ' ' + cy + ')" fill="#f4d9c5" stroke="none" opacity=".75"/>'; }
      return s;
    }
    out += drawFinger(fingers[0]) + drawFinger(fingers[1]) + drawFinger(fingers[2]);
    if (robot) out += '<rect x="170" y="206" width="160" height="150" rx="40" fill="' + fillUrl + '" stroke="' + stroke + '" stroke-width="6"/><path d="M200 232h100M200 282h100M200 332h100" stroke="#6b7080" stroke-width="2.4" opacity=".7"/><circle cx="250" cy="282" r="14" fill="url(#' + id + 'glow)" stroke="none"/><circle cx="250" cy="282" r="5" fill="#9fb8ff" stroke="none"/>';
    else out += '<path d="M168 236 C 220 204 300 214 330 244 L 332 330 C 300 366 214 374 166 346 Z" fill="' + fillUrl + '" stroke="' + stroke + '" stroke-width="6"/>';
    out += drawFinger(fingers[3]) + drawFinger(thumb);
    out += '</g></svg>';
    return out;
  }

  function hands() {
    var stage = document.getElementById("handsStage"), L = document.getElementById("handLeft"), R = document.getElementById("handRight");
    if (!stage || !L || !R) return;
    L.innerHTML = handSVG("robot"); R.innerHTML = handSVG("human");
    R.firstChild.style.transform = "scaleX(-1)";
    var spark = h("i", "touch-spark"); stage.appendChild(spark);
    var text = document.getElementById("h-hands"), scrambled = false;
    function layout() {
      var sw = stage.clientWidth, hw = Math.min(sw * (sw < 700 ? 0.96 : 0.62), 780), gap = sw < 700 ? 14 : 30;
      [L, R].forEach(function (e) { e.style.width = hw + "px"; });
      L.style.left = (sw / 2 - TIP * hw - gap) + "px"; L.style.right = "auto";
      R.style.left = (sw / 2 + gap - (1 - TIP) * hw) + "px"; R.style.right = "auto";
      stage.__sw = sw;
    }
    function update() {
      var r = stage.getBoundingClientRect(), vh = window.innerHeight, mid = r.top + r.height / 2;
      var p = reduce ? 1 : clamp(1 - (mid - vh * 0.48) / (vh * 0.62), 0, 1);
      var e = p * p * (3 - 2 * p), off = (1 - e) * (stage.__sw || stage.clientWidth) * 0.62;
      L.style.transform = "translate(" + (-off) + "px,-50%)";
      R.style.transform = "translate(" + off + "px,-50%)";
      spark.style.opacity = String(clamp((p - 0.82) / 0.18, 0, 1) * 0.9);
      if (p > 0.45 && !scrambled && text) { scrambled = true; window.GH_scramble(text, 1100); }
    }
    layout(); update();
    window.addEventListener("resize", function () { layout(); update(); });
    window.addEventListener("scroll", update, { passive: true });
  }

  // ------------------------------------------------------------ scroll/resize wiring + init
  var ticking = false;
  window.addEventListener("scroll", function () { if (ticking) return; ticking = true; requestAnimationFrame(function () { learnFocus(); ticking = false; }); }, { passive: true });
  var rs;
  window.addEventListener("resize", function () { clearTimeout(rs); rs = setTimeout(function () { drawBeams(); drawMap(); }, 120); });
  window.addEventListener("gh:site-shown", function () { drawBeams(); drawMap(); learnFocus(); });

  function init() {
    drawBeams(); drawMap(); mapDotLoop(); learnFocus(); badgePhysics(); hands();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawBeams(); drawMap(); });
    setTimeout(function () { drawBeams(); drawMap(); }, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
