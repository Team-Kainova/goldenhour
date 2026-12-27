/* GoldenHour shader.js
   1) Hero background: WebGL fragment shader (blue light rays + glowing horizon arc, mouse parallax).
   2) Footer floor: 2D canvas perspective lines.
   Falls back gracefully when WebGL is unavailable or the user prefers reduced motion. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ------------------------------------------------------------------ HERO SHADER
  var canvas = document.getElementById("heroShader");
  var hero = document.getElementById("top");

  var VERT = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";
  var FRAG = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;",
    "float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
    "float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }",
    "float fbm(vec2 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.02; a *= 0.5; } return v; }",
    "void main(){",
    "  vec2 frag = gl_FragCoord.xy;",
    "  vec2 uv = frag / uRes; uv.y = 1.0 - uv.y;",
    "  float asp = uRes.x / uRes.y;",
    "  vec2 p = vec2(uv.x * asp, uv.y);",
    "  vec3 col = vec3(0.0);",
    /* ---- ray bundle from the top-left ---- */
    "  vec2 src = vec2(-0.10 * asp, -0.20);",
    "  vec2 d = p - src; float dist = length(d); float ang = atan(d.y, d.x);",
    "  float n = fbm(vec2(ang * 7.0, uTime * 0.07));",
    "  float s1 = pow(abs(sin(ang * 27.0 + n * 4.0 + uTime * 0.11)), 5.0);",
    "  float s2 = pow(abs(sin(ang * 11.0 - n * 3.0 - uTime * 0.06)), 4.0) * 0.5;",
    "  float rays = (s1 + s2) * exp(-dist * 2.1) * smoothstep(0.58, 0.0, uv.y);",
    "  rays *= smoothstep(0.82 * asp, 0.0, d.x);",
    "  col += vec3(0.11, 0.28, 1.0) * rays * 0.78;",
    "  col += vec3(0.05, 0.12, 0.55) * smoothstep(0.50, 0.0, uv.y) * smoothstep(1.6 * asp, 0.0, p.x) * 0.55 * (0.7 + 0.3 * noise(p * 3.0 + uTime * 0.05));",
    /* ---- second faint source, upper middle ---- */
    "  vec2 d2 = p - vec2(0.64 * asp, -0.22); float a2 = atan(d2.y, d2.x);",
    "  float r2 = pow(abs(sin(a2 * 18.0 + fbm(vec2(a2 * 5.0, uTime * 0.05)) * 3.0)), 8.0) * exp(-length(d2) * 1.6) * smoothstep(0.5, 0.0, uv.y);",
    "  col += vec3(0.08, 0.22, 0.9) * r2 * 0.16;",
    /* ---- horizon arc ---- */
    "  vec2 mo = (uMouse - 0.5) * 0.035;",
    "  vec2 c = vec2(0.5 * asp + mo.x, 1.58 + mo.y * 0.6);",
    "  float R = 1.04;",
    "  float dd = length(p - c) - R;",
    "  float aa = atan(p.x - c.x, c.y - p.y);",
    "  float crest = exp(-aa * aa * 2.1);",
    "  float pulse = 0.88 + 0.12 * sin(uTime * 0.8);",
    "  vec3 blue = vec3(0.18, 0.38, 1.0);",
    "  col += blue * exp(-abs(dd) * 110.0) * (0.34 + 0.70 * crest) * pulse;",
    "  col += blue * exp(-abs(dd) * 11.0) * (0.08 + 0.42 * crest) * 0.5;",
    "  col += vec3(0.78, 0.88, 1.0) * exp(-abs(dd) * 260.0) * crest * 0.7;",
    "  for (int i = 1; i < 4; i++){ float fi = float(i); float di = length(p - c) - (R + 0.2 * fi); col += blue * exp(-abs(di) * 60.0) * 0.11 / fi * (0.4 + crest); }",
    "  col += vec3(0.02, 0.05, 0.22) * smoothstep(0.0, -0.5, dd) * 0.55 * crest;",
    "  col *= 1.0 - smoothstep(0.80, 1.0, uv.y);",
    "  col += (hash(frag + uTime) - 0.5) * 0.012;",
    "  gl_FragColor = vec4(max(col, 0.0), 1.0);",
    "}"
  ].join("\n");

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn("Shader:", gl.getShaderInfoLog(s)); return null; }
    return s;
  }

  function startHero() {
    if (!canvas) return;
    if (hero) hero.classList.remove("gl-pending");
    var gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }) ||
             canvas.getContext("experimental-webgl");
    if (!gl) { hero && hero.classList.add("no-gl"); return; }
    var vs = compile(gl, gl.VERTEX_SHADER, VERT), fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { hero && hero.classList.add("no-gl"); return; }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { hero && hero.classList.add("no-gl"); return; }
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uRes = gl.getUniformLocation(prog, "uRes"), uTime = gl.getUniformLocation(prog, "uTime"), uMouse = gl.getUniformLocation(prog, "uMouse");

    var mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    var visible = true, running = false, t0 = performance.now();

    function resize() {
      var weak = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.connection && navigator.connection.saveData);
      var scale = Math.min(window.devicePixelRatio || 1, 1.5) * (weak ? 0.5 : (window.innerWidth < 700 ? 0.7 : 0.85));
      var w = Math.max(2, Math.floor(canvas.clientWidth * scale)), h = Math.max(2, Math.floor(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
    }
    function draw(now) {
      mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduce ? 4.0 : (now - t0) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) {
      if (!running) return;
      draw(now);
      requestAnimationFrame(loop);
    }
    function start() { if (running || reduce) return; running = true; requestAnimationFrame(loop); }
    function stop() { running = false; }

    resize(); draw(performance.now());
    window.addEventListener("resize", function () { resize(); draw(performance.now()); });
    if (!reduce) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        mouse.tx = (e.clientX - r.left) / Math.max(1, r.width);
        mouse.ty = (e.clientY - r.top) / Math.max(1, r.height);
      }, { passive: true });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !document.hidden) start(); else stop(); }, { threshold: 0 }).observe(hero);
      } else { start(); }
      document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else if (visible) start(); });
      window.addEventListener("gh:site-shown", function () { resize(); if (visible) start(); });
      start();
    }
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); stop(); hero.classList.add("no-gl"); });
    // Release the GPU context before the page goes away so reloads and tab closes never wait on the GPU process.
    window.addEventListener("pagehide", function () {
      stop();
      try { var ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext(); } catch (e) { /* ignore */ }
    });
  }

  // ------------------------------------------------------------------ FOOTER FLOOR
  function drawFloor() {
    var c = document.getElementById("floorCanvas");
    if (!c) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    c.width = Math.floor(w * dpr); c.height = Math.floor(h * dpr);
    var g = c.getContext("2d");
    g.scale(dpr, dpr);
    g.clearRect(0, 0, w, h);
    var vx = w / 2, vy = -h * 0.9;
    var n = Math.ceil(w / 38);
    for (var i = -n; i <= n; i++) {
      var x = vx + i * 46;
      var near = 1 - Math.min(1, Math.abs(i) / n);
      g.beginPath(); g.moveTo(vx + i * 2, vy); g.lineTo(x * 1.0 + (x - vx) * 1.6, h);
      g.strokeStyle = "rgba(180,186,205," + (0.10 + 0.22 * near).toFixed(3) + ")";
      g.lineWidth = i % 2 === 0 ? 2.6 : 1.4;
      g.stroke();
    }
    var grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(0,0,0,1)"); grad.addColorStop(0.55, "rgba(0,0,0,.35)"); grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
  }

  window.GH_FX = { drawFloor: drawFloor };
  // Never block page load with GPU work: start after "load" and when the browser is idle.
  // If the visitor deep-links straight into the app, the hero is hidden, so wait until the site is shown.
  var started = false;
  function bootHero() { if (started) return; started = true; startHero(); }
  function scheduleHero() {
    var go = function () { (window.requestIdleCallback ? window.requestIdleCallback(bootHero, { timeout: 1500 }) : setTimeout(bootHero, 300)); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
  }
  if (/^#\/app/.test(location.hash)) window.addEventListener("gh:site-shown", scheduleHero, { once: true });
  else scheduleHero();
  hero && hero.classList.add("gl-pending");
  drawFloor();
  window.addEventListener("resize", drawFloor);
  window.addEventListener("gh:site-shown", drawFloor);
})();
