/* =========================================================
   Ananya Shahi · AI Lab: page interactions
   ========================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Recruiter mode ----------
   Remembered between visits. Link straight to it with ?view=recruiter */
(function modeToggle() {
  const btn = document.getElementById("mode-toggle");
  const params = new URLSearchParams(location.search);
  const fromUrl = params.get("view");
  let saved = null;
  try { saved = localStorage.getItem("view"); } catch (e) { /* storage blocked */ }
  const startRecruiter = fromUrl ? fromUrl === "recruiter" : saved === "recruiter";

  function apply(isRecruiter) {
    document.body.classList.toggle("recruiter", isRecruiter);
    btn.setAttribute("aria-pressed", String(isRecruiter));
    try { localStorage.setItem("view", isRecruiter ? "recruiter" : "lab"); } catch (e) { /* storage blocked */ }
    document.dispatchEvent(new CustomEvent("viewchange", { detail: { recruiter: isRecruiter } }));
  }
  apply(startRecruiter);
  btn.addEventListener("click", () => {
    apply(!document.body.classList.contains("recruiter"));
    window.scrollTo({ top: 0 });
  });
})();

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Neural network background ---------- */
(function neuralBackground() {
  const canvas = document.getElementById("neural-bg");
  const ctx = canvas.getContext("2d");
  const mouse = { x: -9999, y: -9999 };
  let nodes = [];
  let w, h, dpr, raf;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(110, Math.floor((w * h) / 16000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.6,
      hue: Math.random() < 0.7 ? "94,234,212" : "167,139,250",
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const LINK = 130;
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
      // gentle pull towards the cursor
      const dx = mouse.x - n.x, dy = mouse.y - n.y;
      const md = Math.hypot(dx, dy);
      if (md < 180) { n.x += dx * 0.004; n.y += dy * 0.004; }
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(${a.hue},${(1 - d / LINK) * 0.18})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(mouse.x - a.x, mouse.y - a.y);
      if (md < 180) {
        ctx.strokeStyle = `rgba(94,234,212,${(1 - md / 180) * 0.45})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = `rgba(${a.hue},${md < 180 ? 0.95 : 0.55})`;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }

  function start() {
    cancelAnimationFrame(raf);
    if (document.body.classList.contains("recruiter")) return;
    if (reduceMotion) { draw(); cancelAnimationFrame(raf); return; }
    raf = requestAnimationFrame(draw);
  }

  resize();
  start();
  window.addEventListener("resize", () => { resize(); start(); });
  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  document.addEventListener("visibilitychange", () => (document.hidden ? cancelAnimationFrame(raf) : start()));
  document.addEventListener("viewchange", start);
})();

/* ---------- Typed tagline ---------- */
(function typed() {
  const el = document.getElementById("typed");
  const lines = [
    "turning messy financial data into decisions.",
    "training 3D U-Nets on MRI volumes.",
    "building assistants with the Gemini API.",
    "teaching YOLO to switch off the lights.",
  ];
  if (reduceMotion) { el.textContent = lines[0]; return; }
  let li = 0, ci = 0, deleting = false;
  (function tick() {
    const line = lines[li];
    ci += deleting ? -1 : 1;
    el.textContent = line.slice(0, ci);
    let delay = deleting ? 28 : 55;
    if (!deleting && ci === line.length) { deleting = true; delay = 1800; }
    else if (deleting && ci === 0) { deleting = false; li = (li + 1) % lines.length; delay = 350; }
    setTimeout(tick, delay);
  })();
})();

/* ---------- Scroll reveal + stat counters ---------- */
(function reveal() {
  const targets = document.querySelectorAll(".section-head, .about-grid, .tl-item, .exp, .dash, .skill-card, .stats, .contact-lead, .contact-links");
  targets.forEach((t) => t.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  targets.forEach((t) => io.observe(t));

  const counters = document.querySelectorAll("[data-count]");
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const el = e.target;
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || "0", 10);
      if (reduceMotion) { el.textContent = end.toFixed(dec); return; }
      const t0 = performance.now(), dur = 1400;
      (function step(now) {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.5 });
  counters.forEach((c) => cio.observe(c));
})();

/* ---------- Segmentation demo (synthetic MRI slice) ---------- */
(function segmentation() {
  const canvas = document.getElementById("seg-canvas");
  const slider = document.getElementById("seg-slider");
  const ctx = canvas.getContext("2d");
  const S = canvas.width;
  const cx = S / 2, cy = S / 2, rx = S * 0.36, ry = S * 0.43;
  const tx = S * 0.6, ty = S * 0.38;

  // irregular tumour radius at a given angle
  const tumourR = (ang, base) => base * (1 + 0.18 * Math.sin(3 * ang + 0.7) + 0.1 * Math.sin(5 * ang + 2.1));

  // pseudo-random but stable noise
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // raw scan
  const raw = document.createElement("canvas");
  raw.width = raw.height = S;
  const rctx = raw.getContext("2d");
  const img = rctx.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const d = nx * nx + ny * ny;
      let v = 6 + rand() * 8;
      if (d < 1.08 && d > 0.93) v = 150 + rand() * 40; // skull
      else if (d <= 0.9) {
        // gyri-like folds + texture
        v = 82 + 22 * Math.sin(x * 0.09 + Math.sin(y * 0.05) * 3) * Math.cos(y * 0.08 + Math.sin(x * 0.04) * 2) + rand() * 26;
        v *= 1 - d * 0.25;
        // ventricles
        const v1 = ((x - cx + 22) / 14) ** 2 + ((y - cy) / 42) ** 2;
        const v2 = ((x - cx - 22) / 14) ** 2 + ((y - cy) / 42) ** 2;
        if (v1 < 1 || v2 < 1) v = 22 + rand() * 12;
        // tumour with surrounding oedema
        const ang = Math.atan2(y - ty, x - tx), td = Math.hypot(x - tx, y - ty);
        if (td < tumourR(ang, 34)) v = 175 + rand() * 45;
        else if (td < tumourR(ang, 56)) v = Math.max(v, 128 + rand() * 30);
      }
      const i = (y * S + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  rctx.putImageData(img, 0, 0);

  // predicted mask: oedema (cyan) + core (violet)
  const mask = document.createElement("canvas");
  mask.width = mask.height = S;
  const mctx = mask.getContext("2d");
  function blob(base, fill, stroke) {
    mctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.05) {
      const r = tumourR(a, base);
      const px = tx + Math.cos(a) * r, py = ty + Math.sin(a) * r;
      a === 0 ? mctx.moveTo(px, py) : mctx.lineTo(px, py);
    }
    mctx.fillStyle = fill; mctx.fill();
    mctx.strokeStyle = stroke; mctx.lineWidth = 2; mctx.stroke();
  }
  blob(56, "rgba(94,234,212,0.28)", "rgba(94,234,212,0.9)");
  blob(34, "rgba(167,139,250,0.55)", "rgba(167,139,250,1)");

  function render() {
    const split = (slider.value / 100) * S;
    ctx.drawImage(raw, 0, 0);
    ctx.save();
    ctx.beginPath(); ctx.rect(split, 0, S - split, S); ctx.clip();
    ctx.drawImage(mask, 0, 0);
    ctx.restore();
    ctx.fillStyle = "#fff";
    ctx.fillRect(split - 1, 0, 2, S);
    ctx.font = "12px JetBrains Mono, monospace";
    ctx.fillStyle = "rgba(230,232,239,0.8)";
    ctx.fillText("T2 · axial", 12, 22);
    if (split < S - 110) {
      ctx.fillStyle = "rgba(167,139,250,1)"; ctx.fillText("■ core", S - 98, S - 34);
      ctx.fillStyle = "rgba(94,234,212,1)"; ctx.fillText("■ oedema", S - 98, S - 16);
    }
  }
  slider.addEventListener("input", render);
  render();
})();

/* ---------- DeepFake demo: alternate example outputs ---------- */
(function deepfake() {
  const real = document.getElementById("df-real");
  const fake = document.getElementById("df-fake");
  const samples = [[0.88, 0.12], [0.17, 0.83], [0.93, 0.07], [0.24, 0.76]];
  let i = 0;
  function show() {
    const [r, f] = samples[i++ % samples.length];
    real.style.width = r * 100 + "%";
    fake.style.width = f * 100 + "%";
  }
  show();
  if (!reduceMotion) setInterval(show, 2600);
})();

/* ---------- Occupancy simulation (power monitoring) ---------- */
(function room() {
  const canvas = document.getElementById("room-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const countEl = document.getElementById("room-count");
  const lightEl = document.getElementById("room-light");
  const savedEl = document.getElementById("room-saved");
  let people = [];
  let onTime = 0, total = 0, last = performance.now(), visible = false, autoTimer = 0;

  const newPerson = (x, y) => ({
    x: x ?? 60 + Math.random() * (W - 120),
    y: y ?? 70 + Math.random() * (H - 120),
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    conf: (0.86 + Math.random() * 0.12).toFixed(2),
  });
  people = [newPerson(), newPerson()];

  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * H;
    const hit = people.findIndex((p) => Math.abs(p.x - x) < 22 && Math.abs(p.y - y) < 32);
    if (hit >= 0) people.splice(hit, 1);
    else if (people.length < 6) people.push(newPerson(x, y));
    autoTimer = -8000; // pause the automatic scenario after user input
  });

  function frame(now) {
    const dt = Math.min(64, now - last);
    last = now;
    if (visible) {
      total += dt;
      if (people.length) onTime += dt;
      autoTimer += dt;
      if (autoTimer > 4500) {
        autoTimer = 0;
        if (people.length && Math.random() < 0.55) people.pop();
        else if (people.length < 4) people.push(newPerson());
      }
    }
    const lit = people.length > 0;

    // room
    ctx.fillStyle = lit ? "#151b2a" : "#0a0c13";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 40; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // light
    if (lit) {
      const g = ctx.createRadialGradient(W / 2, 22, 4, W / 2, 22, 220);
      g.addColorStop(0, "rgba(251,191,119,0.35)");
      g.addColorStop(1, "rgba(251,191,119,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.fillStyle = lit ? "#fbbf77" : "#2a2f40";
    ctx.beginPath(); ctx.arc(W / 2, 20, 9, 0, Math.PI * 2); ctx.fill();

    // people with detection boxes
    ctx.font = "10px JetBrains Mono, monospace";
    for (const p of people) {
      if (visible && !reduceMotion) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 30 || p.x > W - 30) p.vx *= -1;
        if (p.y < 70 || p.y > H - 40) p.vy *= -1;
      }
      ctx.fillStyle = "#c9ccd8";
      ctx.beginPath(); ctx.arc(p.x, p.y - 14, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(p.x - 7, p.y - 5, 14, 22);
      ctx.strokeStyle = "#5eead4"; ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x - 16, p.y - 27, 32, 50);
      ctx.fillStyle = "#5eead4";
      ctx.fillRect(p.x - 16, p.y - 39, 70, 12);
      ctx.fillStyle = "#04120f";
      ctx.fillText(`person ${p.conf}`, p.x - 13, p.y - 30);
    }

    countEl.textContent = people.length;
    lightEl.textContent = lit ? "ON" : "OFF";
    savedEl.textContent = total ? Math.round((1 - onTime / total) * 100) + "%" : "0%";
    requestAnimationFrame(frame);
  }
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(canvas);
  requestAnimationFrame(frame);
})();

/* ---------- Peer comparison dashboard (sample data) ---------- */
(function dashboard() {
  const funds = [
    { name: "Alpha Bluechip",     cagr: 14.2, sharpe: 1.12, expense: 0.85, stdev: 12.8 },
    { name: "Nova Flexi Cap",     cagr: 17.6, sharpe: 1.31, expense: 0.72, stdev: 14.9 },
    { name: "Orbit Midcap",       cagr: 21.3, sharpe: 1.18, expense: 0.95, stdev: 19.6 },
    { name: "Zenith Large & Mid", cagr: 16.1, sharpe: 1.05, expense: 1.10, stdev: 15.2 },
    { name: "Summit Index 50",    cagr: 13.4, sharpe: 0.98, expense: 0.20, stdev: 13.1 },
    { name: "Vertex Smallcap",    cagr: 24.8, sharpe: 1.09, expense: 1.05, stdev: 23.4 },
  ];
  const metrics = {
    cagr:    { fmt: (v) => v.toFixed(1) + "%", higher: true,  rule: "higher is better",
               insight: "Vertex Smallcap has the highest 3-year CAGR, but also the highest volatility. Return alone can mislead, so compare it with the Sharpe ratio." },
    sharpe:  { fmt: (v) => v.toFixed(2),       higher: true,  rule: "return per unit of risk · higher is better",
               insight: "Adjusted for risk, Nova Flexi Cap leads. It earns the most return for each unit of volatility, even though its raw CAGR is mid-pack." },
    expense: { fmt: (v) => v.toFixed(2) + "%", higher: false, rule: "lower is better",
               insight: "Summit Index 50 is the cheapest by a wide margin. Over 10+ years a fee gap of nearly 1% compounds into a big difference in what the investor keeps." },
    stdev:   { fmt: (v) => v.toFixed(1) + "%", higher: false, rule: "annualised standard deviation · lower is better",
               insight: "Alpha Bluechip is the steadiest fund. The mid-cap and small-cap funds swing 1.5–1.8× as much, which matters for short horizons." },
  };
  const chart = document.getElementById("dash-chart");
  const insight = document.getElementById("dash-insight-text");
  const ruleEl = document.getElementById("dash-rule");

  // build rows once, then animate their widths and order
  const rows = funds.map((f) => {
    const row = document.createElement("div");
    row.className = "bar-row";
    row.innerHTML = `<span class="bar-name">${f.name}</span><div class="bar-track"><div class="bar-fill"></div></div><span class="bar-val"></span>`;
    row.fund = f;
    return row;
  });

  function render(key) {
    const m = metrics[key];
    const max = Math.max(...funds.map((f) => f[key]));
    const sorted = [...rows].sort((a, b) => (m.higher ? b.fund[key] - a.fund[key] : a.fund[key] - b.fund[key]));
    chart.innerHTML = "";
    sorted.forEach((row, i) => {
      row.classList.toggle("best", i === 0);
      row.querySelector(".bar-val").textContent = m.fmt(row.fund[key]);
      const fill = row.querySelector(".bar-fill");
      fill.style.width = "0";
      chart.appendChild(row);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        fill.style.width = (row.fund[key] / max) * 100 + "%";
      }));
    });
    insight.textContent = m.insight;
    ruleEl.textContent = m.rule;
  }

  document.querySelectorAll(".chip[data-metric]").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip[data-metric]").forEach((c) => {
        c.classList.toggle("active", c === chip);
        c.setAttribute("aria-selected", String(c === chip));
      });
      render(chip.dataset.metric);
    });
  });
  render("cagr");
})();
