// =====================================================================
//  snow.js — Новогодний снег (медленный, по умолчанию включён)
//  Кнопка ❄️ сама вставляется в .auth-box рядом с ✨
// =====================================================================
(function () {
  const STORAGE_KEY = "snow";

  // ---------- Стили (вставляются один раз) ----------
  if (!document.getElementById("snow-style")) {
    const st = document.createElement("style");
    st.id = "snow-style";
    st.textContent =
      "#snow-canvas{position:fixed;top:0;left:0;width:100vw;height:100vh;" +
      "pointer-events:none;z-index:90;display:none;}" +
      "body.snow-on #snow-canvas{display:block;}" +
      "@media (prefers-reduced-motion: reduce){body.snow-on #snow-canvas{display:none;}}";
    document.head.appendChild(st);
  }

  let canvas = null, ctx = null;
  let flakes = [];
  let rafId = null;
  let lastTime = 0;
  let running = false;

  function isOn() {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "off") return false;
    if (v === "on") return true;
    return !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function ensureCanvas() {
    if (canvas && ctx) return;
    canvas = document.getElementById("snow-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "snow-canvas";
      document.body.appendChild(canvas);
    }
    ctx = canvas.getContext("2d");
  }

  function resize() {
    ensureCanvas();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeFlake(fromTop) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const r = Math.random() * 2 + 1; // 1–3 px
    return {
      x: Math.random() * w,
      y: fromTop ? -10 : Math.random() * h,
      r: r,
      vy: (0.25 + Math.random() * 0.55) * (0.7 + r / 4),
      drift: (Math.random() - 0.5) * 0.35,
      phase: Math.random() * Math.PI * 2,
      swing: 0.3 + Math.random() * 0.6,
      alpha: 0.55 + Math.random() * 0.45,
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.02
    };
  }

  function fillFlakes() {
    const target = Math.max(50, Math.min(140, Math.floor(window.innerWidth / 12)));
    flakes = [];
    for (let i = 0; i < target; i++) flakes.push(makeFlake(false));
  }

  function drawFlake(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.globalAlpha = f.alpha;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, f.r * 2.2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.5, "rgba(230,244,255,0.9)");
    g.addColorStop(1, "rgba(200,230,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, f.r * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function tick(t) {
    if (!running) return;
    const dt = Math.min(50, t - lastTime || 16);
    lastTime = t;
    const k = dt / 16.67;

    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += 0.01 * k;
      f.x += (f.drift + Math.sin(f.phase) * f.swing) * k;
      f.y += f.vy * k;
      f.rot += f.rotV * k;

      if (f.y - 10 > h) { flakes[i] = makeFlake(true); continue; }
      if (f.x < -20) f.x = w + 10;
      if (f.x > w + 20) f.x = -10;

      drawFlake(f);
    }
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    ensureCanvas();
    if (running) return;
    resize();
    if (flakes.length === 0) fillFlakes();
    running = true;
    lastTime = performance.now();
    document.body.classList.add("snow-on");
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
    document.body.classList.remove("snow-on");
  }

  function updateBtn() {
    const btn = document.getElementById("snow-toggle");
    if (!btn) return;
    const on = isOn();
    btn.textContent = "❄️";
    btn.style.opacity = on ? "1" : "0.4";
    btn.title = on ? "Выключить снег" : "Включить снег";
  }

  function apply() {
    if (isOn()) start(); else stop();
    updateBtn();
  }

  window.toggleSnow = function () {
    localStorage.setItem(STORAGE_KEY, isOn() ? "off" : "on");
    apply();
  };

  function injectButton() {
    if (document.getElementById("snow-toggle")) return;
    const anchor = document.getElementById("anim-toggle") || document.getElementById("theme-toggle");
    if (!anchor) return;
    const btn = document.createElement("button");
    btn.id = "snow-toggle";
    btn.className = anchor.className || "auth-btn theme";
    btn.type = "button";
    btn.onclick = window.toggleSnow;
    btn.textContent = "❄️";
    anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    updateBtn();
  }

  window.addEventListener("resize", function () {
    if (!running) return;
    resize();
    const target = Math.max(50, Math.min(140, Math.floor(window.innerWidth / 12)));
    while (flakes.length < target) flakes.push(makeFlake(false));
    while (flakes.length > target) flakes.pop();
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; running = false; }
    } else if (isOn()) {
      start();
    }
  });

  function initSnow() {
    injectButton();
    apply();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initSnow);
  else initSnow();
})();