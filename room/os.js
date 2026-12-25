/* =========================================================
   AnanyaOS: window manager, apps and terminal.
   The 3D scene talks to it through window.AnanyaOS:
     show(), hide(), place(left, top, width), paintWallpaper(), onExit
   ========================================================= */
(function () {
  const root = document.getElementById("os-screen");
  const W = 1280, H = 800;
  let scale = 1, booted = false, z = 10;
  const GH = "https://github.com/Ananya419";
  const EMAIL = "shahiananya381@gmail.com";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- wallpaper: a painted dusk landscape ---------------- */
  function paintWallpaper(g, w, h) {
    let s = 20261104;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const sky = g.createLinearGradient(0, 0, 0, h * 0.75);
    sky.addColorStop(0, "#1e2a4a"); sky.addColorStop(0.45, "#5b5677"); sky.addColorStop(0.75, "#c98b7a"); sky.addColorStop(1, "#efb98a");
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const sun = g.createRadialGradient(w * 0.62, h * 0.6, 0, w * 0.62, h * 0.6, w * 0.45);
    sun.addColorStop(0, "rgba(255,226,180,0.85)"); sun.addColorStop(0.15, "rgba(255,200,150,0.35)"); sun.addColorStop(1, "rgba(255,190,140,0)");
    g.fillStyle = sun; g.fillRect(0, 0, w, h);
    // mountain ranges, far to near (atmospheric perspective)
    const ranges = [["#9a7f88", 0.56, 0.08], ["#6e5d72", 0.62, 0.1], ["#463f57", 0.7, 0.12], ["#2a2738", 0.8, 0.1], ["#17161f", 0.9, 0.06]];
    ranges.forEach(([col, base, amp]) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, h);
      let y = h * base, v = 0;
      for (let x = 0; x <= w; x += 6) {
        v += (rnd() - 0.5) * 3.2; v *= 0.96;
        y = Math.min(h * (base + amp), Math.max(h * (base - amp), y + v));
        g.lineTo(x, y);
      }
      g.lineTo(w, h); g.closePath(); g.fill();
    });
    // film grain so it reads like a photo, not a gradient
    const img = g.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(img, 0, 0);
  }

  /* ---------------- icons ---------------- */
  const ICON = {
    doc: `<svg viewBox="0 0 48 48"><path d="M11 4h18l10 10v30H11z" fill="#fff" stroke="#9aa3ae"/><path d="M29 4v10h10" fill="#e8ebef" stroke="#9aa3ae"/><path d="M16 22h17M16 27h17M16 32h17M16 37h11" stroke="#6b7a8c" stroke-width="1.6"/></svg>`,
    folder: `<svg viewBox="0 0 48 48"><path d="M4 12a2 2 0 0 1 2-2h12l4 4h20a2 2 0 0 1 2 2v4H4z" fill="#e0a92f"/><path d="M4 18h40v20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#f5c451"/></svg>`,
    pdf: `<svg viewBox="0 0 48 48"><path d="M11 4h18l10 10v30H11z" fill="#fff" stroke="#9aa3ae"/><path d="M29 4v10h10" fill="#e8ebef" stroke="#9aa3ae"/><rect x="8" y="26" width="24" height="11" rx="2" fill="#d93025"/><text x="20" y="34.5" font-size="8" font-family="Segoe UI,Arial" font-weight="700" fill="#fff" text-anchor="middle">PDF</text></svg>`,
    term: `<svg viewBox="0 0 48 48"><rect x="4" y="8" width="40" height="32" rx="3" fill="#1e1e1e" stroke="#555"/><path d="M11 18l6 5-6 5" fill="none" stroke="#ddd" stroke-width="2.2"/><path d="M20 30h10" stroke="#ddd" stroke-width="2.2"/></svg>`,
    db: `<svg viewBox="0 0 48 48"><ellipse cx="24" cy="11" rx="15" ry="5" fill="#5b8def"/><path d="M9 11v26c0 2.8 6.7 5 15 5s15-2.2 15-5V11c0 2.8-6.7 5-15 5S9 13.8 9 11z" fill="#3a6fd8"/><path d="M9 20c0 2.8 6.7 5 15 5s15-2.2 15-5M9 29c0 2.8 6.7 5 15 5s15-2.2 15-5" fill="none" stroke="#9db9f5" stroke-width="1.5"/></svg>`,
    chart: `<svg viewBox="0 0 48 48"><rect x="5" y="6" width="38" height="36" rx="3" fill="#fff" stroke="#9aa3ae"/><path d="M11 34l8-9 6 5 10-13" fill="none" stroke="#1a73e8" stroke-width="2.4"/><circle cx="35" cy="17" r="2.5" fill="#1a73e8"/></svg>`,
    mail: `<svg viewBox="0 0 48 48"><rect x="5" y="11" width="38" height="27" rx="3" fill="#fff" stroke="#9aa3ae"/><path d="M6 13l18 14 18-14" fill="none" stroke="#1a73e8" stroke-width="2"/></svg>`,
    award: `<svg viewBox="0 0 48 48"><path d="M17 28l-5 15 7-3 4 6 3-14zM31 28l5 15-7-3-4 6-3-14z" fill="#3a6fd8"/><circle cx="24" cy="19" r="13" fill="#f2b632" stroke="#c98d12" stroke-width="2"/><circle cx="24" cy="19" r="7" fill="none" stroke="#c98d12" stroke-width="1.5"/></svg>`,
  };

  /* ---------------- content ---------------- */
  const PROJECTS = [
    { repo: "Neuroinsight_AI", name: "NeuroInsight AI", when: "Aug – Nov 2025", what: "3D brain tumour segmentation",
      text: "A 3D U-Net that segments brain tumours and detects regions of interest in volumetric MRI scans. I owned the preprocessing, training and evaluation pipeline.",
      stack: "TensorFlow, 3D U-Net" },
    { repo: "SymptomIQ", name: "SymptomIQ", when: "Mar – Jun 2025", what: "AI health prediction assistant",
      text: "A Flask web application that predicts likely health conditions from user-reported symptoms using a TensorFlow model, and generates personalised recommendations through the Google Gemini API.",
      stack: "TensorFlow, Flask, Google Gemini API" },
    { repo: "DeepFakeDetection", name: "DeepFake Detector", when: "Jan – Feb 2025", what: "Image authenticity classifier",
      text: "A TensorFlow-based image classifier served through a Flask interface that labels uploaded images as FAKE or REAL to help flag manipulated media.",
      stack: "TensorFlow, Flask" },
    { repo: "Automated-Power-Monitoring-System", name: "Automated Power Monitoring", when: "Sep – Nov 2024", what: "Real-time occupancy detection",
      text: "A real-time computer vision system for human presence detection that monitors room occupancy and automates appliance control to cut energy waste. It won the Intra-Institutional Start-up Competition.",
      stack: "OpenCV, YOLO" },
  ];

  const APPS = {
    about: { title: "About me.txt", icon: "doc", w: 640, h: 560, render: aboutApp },
    projects: { title: "Projects", icon: "folder", w: 780, h: 500, render: projectsApp },
    journey: { title: "Experience.docx", icon: "doc", w: 640, h: 580, render: journeyApp },
    resume: { title: "Resume.pdf", icon: "pdf", w: 720, h: 640, render: () => ({ html: `<iframe src="../assets/Ananya_Shahi_Resume.pdf" title="Resume"></iframe>` }) },
    awards: { title: "Achievements.txt", icon: "award", w: 600, h: 480, render: awardsApp },
    sql: { title: "Query my resume (SQL)", icon: "db", w: 920, h: 620, render: () => ({ html: `<iframe src="../demos/query-resume.html" title="SQL demo"></iframe>` }) },
    neural: { title: "Neural network demo", icon: "chart", w: 980, h: 640, render: () => ({ html: `<iframe src="../demos/neural-playground.html" title="Neural network demo"></iframe>` }) },
    terminal: { title: "Terminal", icon: "term", w: 660, h: 420, render: terminalApp },
    contact: { title: "New message", icon: "mail", w: 560, h: 440, render: contactApp },
  };
  const ORDER = ["about", "projects", "journey", "resume", "awards", "sql", "neural", "terminal", "contact"];
  const DESKTOP = ["about", "projects", "journey", "resume", "awards", "sql", "neural", "terminal", "contact"];

  /* ---------------- apps ---------------- */
  const docTools = `<div class="os-doc-tools"><span>File</span><span>Edit</span><span>View</span></div>`;
  function aboutApp() {
    return `${docTools}<div class="os-doc">
      <h1>Ananya Shahi</h1>
      <p class="meta">Data Analyst · Machine Learning · Applied AI · Raipur, India</p>
      <p>I'm a final-year B.Tech Computer Science (AI &amp; ML) student at Kalinga University, Raipur, with a CGPA of 9.28/10.</p>
      <p>I like work where data and models meet: cleaning and analysing real datasets, then building deep learning systems on top of them. This year I completed a Data Analyst internship at Bluestock Fintech, working with mutual fund data in Python, SQL and Pandas.</p>
      <p>My projects include 3D medical image segmentation, computer vision and NLP. I was also a Google Gemini Student Ambassador at my university, and I've won Best Anchor at school and college events.</p>
      <h2>Skills</h2>
      <ul><li><b>Languages and data:</b> Python, SQL, Java, C, MySQL, Pandas, NumPy, Matplotlib, Seaborn</li>
      <li><b>Machine learning:</b> Scikit-Learn, TensorFlow, Keras, CNNs, 3D U-Net</li>
      <li><b>Computer vision and NLP:</b> OpenCV, YOLO, NLTK, TF-IDF</li>
      <li><b>Generative AI and web:</b> Google Gemini API, prompt engineering, Flask, REST APIs</li></ul>
      <div class="os-row"><button class="os-btn pri" data-open="projects">Open Projects folder</button><button class="os-btn" data-open="resume">Open Resume.pdf</button></div>
    </div>`;
  }

  function projectsApp(win) {
    setTimeout(() => {
      const sec = win.querySelector("section");
      const show = (i) => {
        const p = PROJECTS[i];
        sec.innerHTML = `<h1>${p.name}</h1><p class="sub">${p.what}</p><p>${p.text}</p>
          <table><tr><td>Date</td><td>${p.when}</td></tr><tr><td>Built with</td><td>${p.stack}</td></tr></table>
          <a class="os-btn" href="${GH}/${p.repo}" target="_blank" rel="noopener">View on GitHub</a>`;
        win.querySelectorAll("nav button").forEach((b) => b.classList.toggle("sel", Number(b.dataset.p) === i));
      };
      win.querySelector("nav").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) show(Number(b.dataset.p)); });
      show(0);
    });
    return { html: `<div class="os-ex"><div class="os-ex-path">← → <span>This PC › Documents › Projects</span></div>
      <nav>${PROJECTS.map((p, i) => `<button data-p="${i}">${ICON.folder}${p.name}</button>`).join("")}</nav><section></section></div>` };
  }

  function journeyApp() {
    return `${docTools}<div class="os-doc">
      <h1>Experience</h1><p class="meta">Last updated December 2026</p>
      <h2>Data Analyst Intern, Bluestock Fintech</h2><p class="when">May 2026 – Jul 2026</p>
      <ul><li>Analysed financial and mutual fund datasets using Python, SQL and Pandas: data cleaning, exploratory analysis and fund performance analysis.</li>
      <li>Built components of a Financial Ratio Engine and a Screener and Peer Comparison module to benchmark key ratios across funds and companies.</li>
      <li>Contributed to dashboard and valuation workflows, turning analysis into Matplotlib and Seaborn charts and stakeholder-ready reports.</li></ul>
      <h2>Google Gemini Student Ambassador, Kalinga University</h2><p class="when">2026 – 4 November 2026 (completed)</p>
      <ul><li>Promoted AI literacy and responsible use of generative AI among students, with practical Gemini demonstrations.</li>
      <li>Supported student AI initiatives and campus events, and mentored peers.</li></ul>
      <hr />
      <h2>Education</h2>
      <p><b>B.Tech, Computer Science (AI and ML)</b>, Kalinga University, Raipur · 2023 – 2027 · CGPA 9.28/10</p>
      <p>Class XII (Science), Radhika Senior Secondary School, Gorakhpur (CBSE), 2023<br />Class X, Oxford Public School, Gorakhpur (CBSE), 2021</p>
    </div>`;
  }

  function awardsApp() {
    return `${docTools}<div class="os-doc">
      <h1>Achievements</h1>
      <ul><li>Top 400 of 23,000+ participants, PromptWars Virtual Challenge 1 (Google for Developers × Hack2Skill, 2026)</li>
      <li>Top 5 Finalist, HackGenX Hackathon (2025)</li>
      <li>Winner, Intra-Institutional Start-up Competition (2024)</li>
      <li>Best Anchor at school and college events</li></ul>
      <h2>Certifications</h2>
      <ul><li>5-Day AI Agents Intensive, Google and Kaggle (2026)</li><li>Programming in Python and SQL, HackerRank (2024)</li><li>Artificial Intelligence and Machine Learning, Teach Nook (2024)</li></ul>
    </div>`;
  }

  function contactApp(win) {
    setTimeout(() => {
      const subj = win.querySelector("#os-subj"), body = win.querySelector("textarea");
      win.querySelector("#os-send").addEventListener("click", () => {
        location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subj.value)}&body=${encodeURIComponent(body.value)}`;
      });
    });
    return { html: `<div class="os-mail">
      <div class="f"><label>To</label><input value="${EMAIL}" readonly aria-label="To" /></div>
      <div class="f"><label>Subject</label><input id="os-subj" value="Opportunity for you" aria-label="Subject" /></div>
      <textarea aria-label="Message">Hi Ananya,\n\nI came across your portfolio and would like to talk about a role on our team.\n\n</textarea>
      <div class="acts"><button class="os-btn pri" id="os-send">Send</button>
      <a class="os-btn" href="https://www.linkedin.com/in/ananya-shahi-1a1390305/" target="_blank" rel="noopener">LinkedIn</a>
      <a class="os-btn" href="${GH}" target="_blank" rel="noopener">GitHub</a><small>opens your email app</small></div></div>` };
  }

  /* ---------------- terminal ---------------- */
  function terminalApp(win) {
    setTimeout(() => {
      const term = win.querySelector(".os-term"), out = term.querySelector(".out"), input = term.querySelector("input");
      const hist = []; let hi = 0;
      const print = (html) => { out.insertAdjacentHTML("beforeend", `<div class="ln">${html}</div>`); term.scrollTop = term.scrollHeight; };
      const CMDS = {
        help: () => `commands:\n  whoami       short bio\n  projects     list projects\n  skills       technical skills\n  open &lt;app&gt;   about, projects, journey, resume, awards, sql, neural, contact\n  contact      contact details\n  clear        clear the screen\n  exit         leave the computer`,
        whoami: () => `Ananya Shahi\nB.Tech CSE (AI & ML), Kalinga University · CGPA 9.28\nData Analyst · Machine Learning · Applied AI`,
        ls: () => `<span class="b">Projects/</span>  About me.txt  Experience.docx  Resume.pdf  Achievements.txt`,
        projects: () => PROJECTS.map((p) => `<span class="y">${p.name.padEnd(28)}</span>${p.stack}`).join("\n"),
        skills: () => [["languages", "Python, SQL, Java, C, MySQL"], ["data", "Pandas, NumPy, Matplotlib, Seaborn"], ["ml", "Scikit-Learn, TensorFlow, Keras, CNNs, 3D U-Net"], ["cv / nlp", "OpenCV, YOLO, NLTK, TF-IDF"], ["genai", "Gemini API, prompt engineering, Flask"]]
          .map(([k, v]) => `<span class="g">${k.padEnd(11)}</span>${v}`).join("\n"),
        contact: () => `email     ${EMAIL}\nlinkedin  linkedin.com/in/ananya-shahi-1a1390305\ngithub    github.com/Ananya419`,
        exit: () => { setTimeout(() => api.onExit && api.onExit(), 250); return "logout"; },
      };
      const run = (raw) => {
        const line = raw.trim();
        print(`<span class="g">ananya@desktop</span>:<span class="b">~</span>$ ${esc(line)}`);
        if (!line) return;
        hist.push(line); hi = hist.length;
        const [cmd, arg] = line.split(/\s+/);
        if (cmd === "clear") { out.innerHTML = ""; return; }
        if (cmd === "open") { if (APPS[arg]) { openApp(arg); } else print(`open: no such app: ${esc(arg || "")}`); return; }
        const fn = CMDS[cmd.toLowerCase()];
        print(fn ? fn() : `${esc(cmd)}: command not found`);
      };
      term.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp" && hist.length) { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = hist[hi]; }
        if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; }
      });
      term.addEventListener("click", () => input.focus());
      print(`Type 'help' for a list of commands.`);
      input.focus();
    });
    return { html: `<div class="os-term"><div class="out"></div><form><span class="g">ananya@desktop</span>:<span class="b">~</span>$<input aria-label="Terminal input" spellcheck="false" autocomplete="off" /></form></div>` };
  }

  /* ---------------- window manager ---------------- */
  const wins = {};
  let cascade = 0;

  function focusWin(id) {
    Object.entries(wins).forEach(([k, w]) => w.classList.toggle("blur", k !== id));
    if (wins[id]) wins[id].style.zIndex = ++z;
    root.querySelectorAll(".os-task").forEach((t) => t.classList.toggle("on", t.dataset.app === id));
  }

  function openApp(id) {
    const app = APPS[id];
    if (!app) return;
    if (wins[id]) { wins[id].style.display = ""; focusWin(id); return; }
    const win = document.createElement("div");
    win.className = "os-win";
    const w = Math.min(app.w, W - 120), h = Math.min(app.h, H - 90);
    const left = 120 + ((cascade * 30) % 240), top = 24 + ((cascade * 26) % 100);
    cascade++;
    Object.assign(win.style, { width: w + "px", height: h + "px", left: Math.min(left, W - w - 10) + "px", top: Math.min(top, H - h - 54) + "px" });
    win.innerHTML = `<div class="bar">${ICON[app.icon]}<span class="t">${app.title}</span><button class="m" aria-label="Minimise">—</button><button class="x" aria-label="Close">✕</button></div><div class="body"></div>`;
    root.querySelector(".os-desk").appendChild(win);
    wins[id] = win;
    const res = app.render(win);
    win.querySelector(".body").innerHTML = typeof res === "string" ? res : res.html;

    win.addEventListener("pointerdown", () => focusWin(id));
    win.querySelector(".x").addEventListener("click", (e) => { e.stopPropagation(); closeApp(id); });
    win.querySelector(".m").addEventListener("click", (e) => { e.stopPropagation(); win.style.display = "none"; focusWin(null); });
    win.querySelector(".body").addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) openApp(b.dataset.open); });
    drag(win, win.querySelector(".bar"));
    renderTasks();
    focusWin(id);
  }

  function closeApp(id) {
    const win = wins[id];
    if (!win) return;
    delete wins[id];
    win.classList.add("closing");
    setTimeout(() => win.remove(), 120);
    renderTasks();
    focusWin(Object.keys(wins).pop() || null);
  }

  function drag(win, handle) {
    let sx, sy, ox, oy, on = false;
    handle.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      on = true; sx = e.clientX; sy = e.clientY; ox = win.offsetLeft; oy = win.offsetTop;
      handle.setPointerCapture(e.pointerId);
      win.querySelectorAll("iframe").forEach((f) => (f.style.pointerEvents = "none"));
    });
    handle.addEventListener("pointermove", (e) => {
      if (!on) return;
      const nx = ox + (e.clientX - sx) / scale, ny = oy + (e.clientY - sy) / scale;
      win.style.left = Math.max(-win.offsetWidth + 100, Math.min(W - 100, nx)) + "px";
      win.style.top = Math.max(0, Math.min(H - 80, ny)) + "px";
    });
    const end = () => { on = false; win.querySelectorAll("iframe").forEach((f) => (f.style.pointerEvents = "")); };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }

  function renderTasks() {
    const top = Object.keys(wins).find((k) => !wins[k].classList.contains("blur"));
    root.querySelector(".os-tasks").innerHTML = Object.keys(wins).map((id) =>
      `<button class="os-task${id === top ? " on" : ""}" data-app="${id}">${ICON[APPS[id].icon]}${APPS[id].title}</button>`).join("");
  }

  /* ---------------- build desktop ---------------- */
  const wp = document.createElement("canvas"); wp.width = W; wp.height = H;
  paintWallpaper(wp.getContext("2d"), W, H);
  root.style.backgroundImage = `url(${wp.toDataURL("image/jpeg", 0.9)})`;

  root.innerHTML = `
    <div class="os-icons">${DESKTOP.map((id) => `<button class="os-icon" data-app="${id}">${ICON[APPS[id].icon]}${APPS[id].title.replace(/\.(txt|docx|pdf)$/, "<br/>.$1").replace(" (SQL)", "")}</button>`).join("")}</div>
    <div class="os-desk"></div>
    <div class="os-taskbar">
      <button class="os-start" data-app="about"><span class="lg">A</span>Ananya</button>
      <div class="os-tasks" style="display:flex;gap:2px"></div>
      <div class="os-tray"><svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M1 6a10 10 0 0 1 14 0M3.5 8.5a6.5 6.5 0 0 1 9 0M6 11a3 3 0 0 1 4 0" fill="none" stroke="#333" stroke-width="1.4"/><circle cx="8" cy="13.2" r="1" fill="#333"/></svg><svg class="ic" width="16" height="16" viewBox="0 0 16 16"><path d="M2 6h3l4-3v10L5 10H2z" fill="#333"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.6a6 6 0 0 1 0 8.8" fill="none" stroke="#333" stroke-width="1.3"/></svg><span id="os-clock"></span><button id="os-power">Leave computer</button></div>
    </div>
    <div class="os-login"><div class="av">AS</div><div class="nm">Ananya Shahi</div><div class="st"><span class="os-spin"></span>Welcome</div></div>`;

  // desktop icons: single click selects, double click opens (like a real desktop)
  root.querySelector(".os-icons").addEventListener("click", (e) => {
    const b = e.target.closest(".os-icon"); if (!b) return;
    root.querySelectorAll(".os-icon").forEach((i) => i.classList.toggle("sel", i === b));
  });
  root.querySelector(".os-icons").addEventListener("dblclick", (e) => { const b = e.target.closest(".os-icon"); if (b) openApp(b.dataset.app); });
  root.querySelector(".os-icons").addEventListener("keydown", (e) => { const b = e.target.closest(".os-icon"); if (b && e.key === "Enter") openApp(b.dataset.app); });
  root.querySelector(".os-taskbar").addEventListener("click", (e) => {
    const b = e.target.closest(".os-task, .os-start"); if (!b) return;
    const id = b.dataset.app, w = wins[id];
    if (w && w.style.display !== "none" && !w.classList.contains("blur") && b.classList.contains("os-task")) { w.style.display = "none"; focusWin(null); renderTasks(); return; }
    openApp(id);
  });
  root.querySelector(".os-desk").addEventListener("pointerdown", (e) => { if (e.target.classList.contains("os-desk")) root.querySelectorAll(".os-icon").forEach((i) => i.classList.remove("sel")); });
  root.querySelector("#os-power").addEventListener("click", () => api.onExit && api.onExit());

  const clock = root.querySelector("#os-clock");
  const tick = () => {
    const d = new Date();
    clock.innerHTML = `${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}<br/>${d.toLocaleDateString()}`;
  };
  tick(); setInterval(tick, 15000);

  function boot() {
    if (booted) return;
    booted = true;
    setTimeout(() => { root.querySelector(".os-login").classList.add("done"); openApp("about"); }, 1400);
  }

  /* ---------------- public API ---------------- */
  const api = {
    onExit: null,
    show() { root.classList.add("on"); boot(); },
    hide() { root.classList.remove("on"); },
    place(left, top, width) {
      scale = width / W;
      root.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
    },
    paintWallpaper,
    openApp,
  };
  window.AnanyaOS = api;
})();
