/* =========================================================
   "Ask my portfolio": a small assistant that answers from
   Ananya's resume. It runs fully in the browser (no API key,
   nothing sent anywhere). Edit KNOWLEDGE to update answers.
   ========================================================= */

const KNOWLEDGE = [
  {
    id: "intro",
    keys: ["who", "introduce", "yourself", "herself", "summary", "overview", "ananya"],
    answer:
      "Ananya Shahi is a B.Tech Computer Science (AI & ML) student at Kalinga University, Raipur (2023–2027) with a 9.28/10 CGPA. She works across data analytics, machine learning and generative AI. She completed a Data Analyst internship at Bluestock Fintech and has built deep learning projects in 3D medical imaging, computer vision and NLP.",
  },
  {
    id: "bluestock",
    keys: ["bluestock", "intern", "internship", "fintech", "mutual fund", "financial", "ratio", "screener", "peer"],
    answer:
      "At Bluestock Fintech (May–Jul 2026), Ananya was a Data Analyst Intern. She analysed financial and mutual fund datasets with Python, SQL and Pandas, built parts of a Financial Ratio Engine and a Screener & Peer Comparison module, and turned the analysis into Matplotlib/Seaborn visuals and stakeholder-ready reports.",
  },
  {
    id: "gemini",
    keys: ["gemini", "ambassador", "google", "student ambassador", "community", "ai literacy"],
    answer:
      "Ananya was a Google Gemini Student Ambassador at Kalinga University. The role ran in 2026 and was completed on 4 November 2026. She promoted AI literacy and responsible generative AI use, ran practical Gemini demos for students, and mentored peers at campus AI events.",
  },
  {
    id: "experience",
    keys: ["experience", "work", "job", "roles", "worked"],
    answer:
      "Ananya's experience: (1) Data Analyst Intern at Bluestock Fintech, May–Jul 2026, on financial and mutual fund analytics. (2) Google Gemini Student Ambassador, 2026 to 4 Nov 2026 (completed), on AI literacy and student mentoring.",
  },
  {
    id: "neuro",
    keys: ["neuro", "neuroinsight", "brain", "tumor", "tumour", "mri", "segmentation", "u-net", "unet", "medical"],
    answer:
      "NeuroInsight AI (Aug–Nov 2025) is a 3D U-Net in TensorFlow that segments brain tumours and finds regions of interest in volumetric MRI scans. Ananya owned the preprocessing, training and evaluation pipeline.",
  },
  {
    id: "symptom",
    keys: ["symptom", "symptomiq", "health", "disease", "prediction assistant", "flask app"],
    answer:
      "SymptomIQ (Mar–Jun 2025) is a Flask web app that predicts likely health conditions from reported symptoms with a TensorFlow model, then uses the Google Gemini API to generate personalised recommendations.",
  },
  {
    id: "deepfake",
    keys: ["deepfake", "deep fake", "fake", "authenticity", "manipulated", "real or fake"],
    answer:
      "DeepFake Detector (Jan–Feb 2025) is a TensorFlow image classifier served through Flask. It labels uploaded images as FAKE or REAL to help flag manipulated media.",
  },
  {
    id: "power",
    keys: ["power", "energy", "occupancy", "yolo", "opencv", "monitoring", "appliance", "startup", "start-up"],
    answer:
      "The Automated Power Monitoring System (Sep–Nov 2024) uses OpenCV and YOLO to detect people in a room in real time and switch appliances on or off automatically, cutting wasted energy. It won the Intra-Institutional Start-up Competition in 2024.",
  },
  {
    id: "projects",
    keys: ["project", "projects", "built", "build", "portfolio work", "experiments"],
    answer:
      "Four main projects: NeuroInsight AI (3D brain tumour segmentation, 3D U-Net), SymptomIQ (health prediction + Gemini recommendations), DeepFake Detector (real vs fake image classifier), and an Automated Power Monitoring System (YOLO occupancy detection, competition winner). Ask about any of them for details.",
  },
  {
    id: "skills",
    keys: ["skill", "skills", "stack", "tech", "tools", "languages", "know", "python", "sql", "tensorflow", "pandas"],
    answer:
      "Core skills: Python, SQL, Java, C and MySQL. For analytics: Pandas, NumPy, Matplotlib, Seaborn, EDA and financial ratio analysis. For ML/DL: Scikit-Learn, TensorFlow, Keras, CNNs and 3D U-Net. For CV/NLP: OpenCV, YOLO, NLTK and TF-IDF. For GenAI and web: Gemini API, prompt engineering, AI agents, Flask and REST APIs.",
  },
  {
    id: "education",
    keys: ["education", "college", "university", "degree", "cgpa", "gpa", "school", "study", "studying", "graduate", "graduation"],
    answer:
      "B.Tech in Computer Science (AI & ML) at Kalinga University, Raipur, 2023–2027, CGPA 9.28/10. Class XII (Science) at Radhika Senior Secondary School, Gorakhpur (CBSE, 2023), and Class X at Oxford Public School, Gorakhpur (CBSE, 2021).",
  },
  {
    id: "achievements",
    keys: ["achievement", "achievements", "award", "awards", "hackathon", "promptwars", "hackgenx", "won", "win", "rank", "anchor"],
    answer:
      "Highlights: Top 400 of 23,000+ in PromptWars Virtual Challenge 1 (Google for Developers × Hack2Skill, 2026), Top 5 Finalist at HackGenX (2025), Winner of the Intra-Institutional Start-up Competition (2024), and Best Anchor at school and college events.",
  },
  {
    id: "certs",
    keys: ["certification", "certifications", "certificate", "course", "kaggle", "hackerrank"],
    answer:
      "Certifications: 5-Day AI Agents Intensive (Google & Kaggle, 2026), Programming in Python and SQL (HackerRank, 2024), and Artificial Intelligence & Machine Learning (Teach Nook, 2024).",
  },
  {
    id: "contact",
    keys: ["contact", "email", "reach", "hire", "linkedin", "github", "connect", "mail"],
    answer:
      'You can email Ananya at <a href="mailto:shahiananya381@gmail.com">shahiananya381@gmail.com</a>, or find her on <a href="https://www.linkedin.com/in/ananya-shahi-1a1390305/" target="_blank" rel="noopener">LinkedIn</a> and <a href="https://github.com/Ananya419" target="_blank" rel="noopener">GitHub</a>.',
    html: true,
  },
  {
    id: "roles",
    keys: ["looking", "open to", "available", "role", "opportunity", "opportunities", "why hire", "fit"],
    answer:
      "Ananya is open to Data Analyst, Machine Learning and Applied AI roles and internships. She brings real fintech analytics experience, end-to-end deep learning projects, and strong communication: she was a Gemini Student Ambassador and is an award-winning anchor.",
  },
];

const SUGGESTIONS = [
  "Who is Ananya?",
  "What did she do at Bluestock?",
  "Tell me about NeuroInsight",
  "What are her skills?",
  "Achievements?",
  "How can I contact her?",
];

const FALLBACK =
  "I can only answer from Ananya's resume. Try asking about her experience, projects, skills, education, achievements or how to contact her.";

function findAnswer(question) {
  const q = " " + question.toLowerCase().replace(/[^a-z0-9\s\-&]/g, " ") + " ";
  let best = null;
  let bestScore = 0;
  for (const item of KNOWLEDGE) {
    let score = 0;
    for (const key of item.keys) {
      if (q.includes(key)) score += key.length; // longer, more specific keys count more
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

(function initAssistant() {
  const panel = document.getElementById("assistant");
  const log = document.getElementById("assistant-log");
  const form = document.getElementById("assistant-form");
  const input = document.getElementById("assistant-input");
  const suggest = document.getElementById("assistant-suggest");
  const closeBtn = document.getElementById("assistant-close");
  let greeted = false;

  function addMessage(text, who, isHtml) {
    const el = document.createElement("div");
    el.className = "msg " + who;
    if (isHtml) el.innerHTML = text;
    else el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function reply(question) {
    addMessage(question, "user");
    const typing = addMessage("thinking…", "bot typing");
    const match = findAnswer(question);
    setTimeout(() => {
      typing.remove();
      if (match) addMessage(match.answer, "bot", !!match.html);
      else addMessage(FALLBACK, "bot");
    }, 450 + Math.random() * 350);
  }

  function open() {
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    if (!greeted) {
      greeted = true;
      addMessage("Hi! I'm Ananya's portfolio assistant. Ask me anything about her work, projects or skills.", "bot");
    }
    setTimeout(() => input.focus(), 150);
  }

  function close() {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
  }

  SUGGESTIONS.forEach((s) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = s;
    b.addEventListener("click", () => reply(s));
    suggest.appendChild(b);
  });

  document.querySelectorAll("[data-open-assistant]").forEach((b) =>
    b.addEventListener("click", () => (panel.classList.contains("open") ? close() : open()))
  );
  closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = "";
    reply(q); // user text is rendered with textContent, so it can't inject HTML
  });
})();
