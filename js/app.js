"use strict";
/* A Nonna Sapi — logica dell'app. Nessun framework, nessuna rete oltre al dataset locale. */

const THEMES = ["soldi", "amore", "famiglia", "lavoro", "amici", "pazienza", "furbizia", "cibo", "vita"];
const THEME_LABELS = {
  soldi: "Soldi", amore: "Amore", famiglia: "Famiglia", lavoro: "Lavoro",
  amici: "Amici", pazienza: "Pazienza", furbizia: "Furbizia", cibo: "Cibo", vita: "Vita"
};
/* Parole che l'utente potrebbe scrivere -> tema */
const KEYWORD_THEMES = {
  soldi: ["soldi", "denaro", "euro", "spesa", "spendere", "comprare", "vendere", "prestito", "prestare", "debito", "stipendio", "prezzo", "costa", "costoso", "ricco", "povero", "risparmio", "budget", "conto", "pagare", "affitto", "mutuo", "investire"],
  amore: ["amore", "fidanzato", "fidanzata", "moglie", "marito", "sposare", "matrimonio", "gelosia", "geloso", "innamorato", "innamorata", "coppia", "cuore", "bacio", "lasciare", "ex", "relazione"],
  famiglia: ["famiglia", "figlio", "figlia", "figli", "madre", "mamma", "padre", "papa", "genitori", "nonna", "nonno", "casa", "parenti", "fratello", "sorella", "bambini", "suocera", "suocero"],
  lavoro: ["lavoro", "ufficio", "capo", "collega", "colleghi", "mestiere", "studio", "studiare", "esame", "progetto", "carriera", "azienda", "fatica", "licenziarmi", "assunzione", "clienti"],
  amici: ["amico", "amica", "amici", "amicizia", "vicino", "vicini", "litigio", "litigare", "fiducia", "tradimento", "compagni", "gente", "festa"],
  pazienza: ["pazienza", "aspettare", "aspetto", "tempo", "speranza", "calma", "ansia", "preoccupato", "difficolta", "momento", "futuro", "resistere", "stanco"],
  furbizia: ["furbo", "furbizia", "inganno", "bugia", "bugie", "segreto", "consiglio", "prudenza", "trappola", "fidarmi", "parlare", "silenzio", "astuzia", "fregare"],
  cibo: ["cibo", "mangiare", "vino", "pane", "fame", "tavola", "cucina", "cucinare", "dolce", "caffe", "pesce", "gola", "pranzo", "cena", "dieta", "cassata", "arancino"],
  vita: ["vita", "mondo", "fortuna", "sorte", "morte", "vecchiaia", "giovani", "verita", "destino", "felicita", "triste", "giornata"]
};
/* Sentenze pratiche della nonna, per tema (ruotano in base al proverbio) */
const VERDICTS = {
  soldi: [
    "Prima guarda i conti, poi fai il passo. E niente firme a stomaco vuoto.",
    "I soldi si contano due volte: quando escono e quando rientrano. Se rientrano.",
    "Se devi pensarci più di una notte, la risposta è già quasi no."
  ],
  amore: [
    "Il cuore comanda, ma la testa deve stare nella stessa stanza.",
    "Chi ti vuole bene te lo dimostra coi fatti, non solo con le parole dolci.",
    "Prima mangia qualcosa, poi parla d'amore: a fame si decide male."
  ],
  famiglia: [
    "La famiglia è come la pasta: se la trascuri, si attacca e si brucia.",
    "A casa si torna sempre: tratta bene chi ti aspetta.",
    "Le parole in famiglia pesano il doppio: usale con misura."
  ],
  lavoro: [
    "Testa bassa e mani in movimento: il resto viene dopo.",
    "Fai bene una cosa alla volta, che due fatte male non contano.",
    "Chi semina con costanza, raccoglie senza chiedere permesso."
  ],
  amici: [
    "Gli amici veri si contano nei giorni brutti, non alle feste.",
    "Prima di fidarti, guarda come tratta gli altri quando non gli servono.",
    "Una parola di troppo rompe più di un piatto caduto."
  ],
  pazienza: [
    "Respira. Le tempeste passano, chi resta in piedi sei tu.",
    "Non tutto si risolve oggi: alcune cose maturano come i fichi.",
    "Aspetta, osserva, poi muoviti una volta sola e bene."
  ],
  furbizia: [
    "Occhi aperti e bocca chiusa: la nonna approva.",
    "Se una cosa sembra troppo bella, controlla dove sta il trucco.",
    "La prudenza non è paura: è intelligenza con le scarpe comode."
  ],
  cibo: [
    "A tavola non si invecchia. Ma con misura, che la panza ricorda tutto.",
    "Mangia bene, bevi meglio, e lascia sempre un boccone per chi arriva dopo.",
    "La ricetta giusta è quella che fa stare tutti seduti un po' di più."
  ],
  vita: [
    "La vita è corta: non sprecarla a inseguire chi non ti guarda.",
    "Ogni giorno porta il suo: tu porta il sorriso, che pesa poco.",
    "Chi ha salute, un tetto e qualcuno a tavola è già ricco."
  ]
};

const state = {
  proverbs: [],
  theme: null,
  oracleId: null,
  daily: null,
  quizMode: "complete",
  quiz: null,
  score: loadScore(),
  archiveShown: 24
};

const $ = (id) => document.getElementById(id);
const normalize = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const visible = () => state.proverbs;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}
function verdictFor(p) {
  const theme = p.themes[0] || "vita";
  const list = VERDICTS[theme] || VERDICTS.vita;
  return list[hashString(p.id) % list.length];
}
function shareText(p) {
  return `«${p.text}»\n${p.translation}\n— A Nonna Sapi, proverbi siciliani`;
}

/* ---------- punteggio quiz ---------- */
function loadScore() {
  try {
    const s = JSON.parse(localStorage.getItem("nonna-score") || "{}");
    return { points: s.points || 0, streak: s.streak || 0, best: s.best || 0, correct: s.correct || 0, total: s.total || 0 };
  } catch { return { points: 0, streak: 0, best: 0, correct: 0, total: 0 }; }
}
function saveScore() { localStorage.setItem("nonna-score", JSON.stringify(state.score)); renderScore(); }
function renderScore() {
  $("score-points").textContent = state.score.points;
  $("score-streak").textContent = state.score.streak;
  $("score-best").textContent = state.score.best;
  $("score-accuracy").textContent = state.score.total
    ? Math.round((state.score.correct / state.score.total) * 100) + "%" : "—";
}

/* ---------- oracolo ---------- */
function scoreProverb(p, words, theme) {
  let score = 0;
  if (theme && p.themes.includes(theme)) score += 10;
  const tags = p.tags.map(normalize);
  const hay = normalize(p.text + " " + p.translation + " " + p.meaning);
  for (const w of words) {
    if (w.length < 3) continue;
    if (tags.includes(w)) score += 4;
    else if (tags.some((t) => t.startsWith(w) || w.startsWith(t))) score += 2;
    if (hay.includes(w)) score += 2;
    for (const [t, kws] of Object.entries(KEYWORD_THEMES)) {
      if (kws.includes(w) && p.themes.includes(t)) score += 5;
    }
  }
  return score;
}
function askNonna() {
  const pool = visible();
  if (!pool.length) return;
  const dilemma = $("dilemma").value.trim();
  const words = normalize(dilemma).split(/[^a-z0-9]+/).filter(Boolean);
  let candidates;
  if (words.length || state.theme) {
    const scored = pool.map((p) => ({ p, s: scoreProverb(p, words, state.theme) }))
      .sort((a, b) => b.s - a.s);
    const top = scored[0].s;
    candidates = top > 0
      ? scored.filter((x) => x.s >= Math.max(1, top - 4)).map((x) => x.p)
      : pool.filter((p) => p.themes.includes("vita") || p.themes.includes("pazienza"));
  } else {
    candidates = pool;
  }
  let choice = pick(candidates);
  if (candidates.length > 1) {
    let guard = 0;
    while (choice.id === state.oracleId && guard++ < 12) choice = pick(candidates);
  }
  state.oracleId = choice.id;
  $("oracle-text").textContent = "«" + choice.text + "»";
  $("oracle-translation").textContent = choice.translation;
  $("oracle-meaning").textContent = choice.meaning;
  $("oracle-verdict").textContent = verdictFor(choice);
  $("oracle-card").dataset.proverbId = choice.id;
}

/* ---------- proverbio del giorno ---------- */
function renderDaily() {
  const pool = visible();
  if (!pool.length) return;
  const now = new Date();
  const key = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  const p = pool[hashString("nonna-" + key) % pool.length];
  state.daily = p;
  $("daily-date").textContent = now.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("daily-text").textContent = "«" + p.text + "»";
  $("daily-translation").textContent = p.translation;
  $("daily-meaning").textContent = p.meaning;
}
function dailyFeedback(msg) { $("daily-feedback").textContent = msg; }
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "", yy = y;
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, x, yy); line = w; yy += lineHeight; }
    else line = test;
  }
  if (line) { ctx.fillText(line, x, yy); yy += lineHeight; }
  return yy;
}
function countLines(ctx, text, maxWidth) {
  const words = text.split(" ");
  let line = "", lines = 1;
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines++; line = w; }
    else line = test;
  }
  return lines;
}
function downloadDailyCard() {
  const p = state.daily;
  if (!p) return;
  // Formato orizzontale compatto 1200x630, come le anteprime social.
  const W = 1200, H = 630;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#14457a"; ctx.fillRect(0, 0, W, H);
  // maiolica dots, una riga sopra e una sotto
  const colors = ["#f2b705", "#c4552d", "#fdf6e9"];
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = colors[i % 3];
    ctx.beginPath(); ctx.arc(30 + i * 60, 34, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(30 + i * 60, H - 34, 11, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = "center";
  // Dimensioni adattive in base alla lunghezza del proverbio
  const proverbSize = p.text.length <= 55 ? 62 : p.text.length <= 105 ? 52 : 44;
  const proverbLH = Math.round(proverbSize * 1.25);
  ctx.font = "italic 600 " + proverbSize + "px Georgia, serif";
  const proverbLines = countLines(ctx, "«" + p.text + "»", 1020);
  ctx.font = "italic 33px Georgia, serif";
  const translationLines = countLines(ctx, p.translation, 980);
  ctx.font = "29px system-ui, sans-serif";
  const meaningLines = countLines(ctx, p.meaning, 980);
  const blockH = 34 + 26 + proverbLines * proverbLH + 18 + translationLines * 44 + 14 + meaningLines * 40;
  let y = Math.max(96, (H - blockH) / 2 + 34);
  ctx.fillStyle = "#f2b705";
  ctx.font = "700 27px system-ui, sans-serif";
  ctx.fillText("A NONNA SAPI · PROVERBIO DEL GIORNO", W / 2, y);
  y += 26;
  ctx.fillStyle = "#ffffff";
  ctx.font = "italic 600 " + proverbSize + "px Georgia, serif";
  y = wrapText(ctx, "«" + p.text + "»", W / 2, y + proverbLH - 14, 1020, proverbLH);
  ctx.fillStyle = "#cfe0f0";
  ctx.font = "italic 33px Georgia, serif";
  y = wrapText(ctx, p.translation, W / 2, y + 18, 980, 44);
  ctx.fillStyle = "#fdf6e9";
  ctx.font = "29px system-ui, sans-serif";
  wrapText(ctx, p.meaning, W / 2, y + 14, 980, 40);
  ctx.fillStyle = "#f2b705";
  ctx.font = "700 25px system-ui, sans-serif";
  ctx.fillText("alessandrocarrera.github.io/a-nonna-sapi", W / 2, H - 66);
  const a = document.createElement("a");
  a.download = "a-nonna-sapi-proverbio-del-giorno.png";
  a.href = c.toDataURL("image/png");
  a.click();
  dailyFeedback("Card scaricata. La nonna è fiera di te.");
}

/* ---------- quiz ---------- */
function splitProverb(text) {
  const clean = text.replace(/[.!?…]+$/, "");
  const words = clean.split(/\s+/);
  if (words.length < 4) return null;
  const cut = Math.max(2, Math.ceil(words.length / 2));
  return { start: words.slice(0, cut).join(" "), end: words.slice(cut).join(" ") };
}
function newQuiz() {
  const pool = visible();
  if (pool.length < 4) return;
  $("quiz-feedback").textContent = "";
  $("quiz-feedback").className = "feedback";
  $("quiz-next").hidden = true;
  let p, question, correct, distractors;
  if (state.quizMode === "complete") {
    const usable = pool.filter((x) => splitProverb(x.text));
    p = pick(usable);
    const parts = splitProverb(p.text);
    question = "«" + parts.start + " …»";
    correct = parts.end;
    distractors = shuffle(usable.filter((x) => x.id !== p.id))
      .map((x) => splitProverb(x.text).end)
      .filter((e) => normalize(e) !== normalize(correct))
      .slice(0, 3);
    $("quiz-kicker").textContent = "Completa il proverbio";
  } else {
    p = pick(pool);
    question = "«" + p.text + "»";
    correct = p.meaning;
    distractors = shuffle(pool.filter((x) => x.id !== p.id)).slice(0, 3).map((x) => x.meaning);
    $("quiz-kicker").textContent = "Indovina il significato";
  }
  state.quiz = { p, correct, answered: false };
  $("quiz-question").textContent = question;
  const box = $("quiz-options");
  box.innerHTML = "";
  for (const opt of shuffle([correct, ...distractors])) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "quiz-option";
    b.textContent = opt;
    b.addEventListener("click", () => answerQuiz(b, opt));
    box.appendChild(b);
  }
}
function answerQuiz(btn, opt) {
  if (!state.quiz || state.quiz.answered) return;
  state.quiz.answered = true;
  const ok = opt === state.quiz.correct;
  state.score.total += 1;
  if (ok) {
    state.score.correct += 1;
    state.score.points += 10 + Math.min(state.score.streak, 5) * 2;
    state.score.streak += 1;
    state.score.best = Math.max(state.score.best, state.score.streak);
  } else {
    state.score.streak = 0;
  }
  saveScore();
  for (const b of $("quiz-options").children) {
    b.disabled = true;
    if (b.textContent === state.quiz.correct) b.classList.add("correct");
    else if (b === btn) b.classList.add("wrong");
  }
  const p = state.quiz.p;
  const fb = $("quiz-feedback");
  fb.className = "feedback " + (ok ? "ok" : "ko");
  fb.textContent = (ok ? "Bravo! " : "Eh, no. ") + "«" + p.text + "» — " + p.translation + " " + p.meaning;
  $("quiz-next").hidden = false;
  $("quiz-next").focus();
}

/* ---------- archivio ---------- */
function renderArchive() {
  const q = normalize($("archive-search").value.trim());
  const theme = $("archive-theme").value;
  let list = visible();
  if (theme) list = list.filter((p) => p.themes.includes(theme));
  if (q) {
    list = list.filter((p) =>
      normalize(p.text + " " + p.translation + " " + p.meaning + " " + p.tags.join(" ")).includes(q));
  }
  $("archive-count").textContent = list.length + (list.length === 1 ? " proverbio trovato" : " proverbi trovati");
  const grid = $("archive-grid");
  grid.innerHTML = "";
  for (const p of list.slice(0, state.archiveShown)) {
    const card = document.createElement("article");
    card.className = "archive-card";
    const tags = p.themes.map((t) => `<span class="tag">${THEME_LABELS[t]}</span>`).join("")
      + (p.spicy ? `<span class="tag spicy">Nonna vera</span>` : "");
    card.innerHTML = `
      <blockquote class="proverb-text">«${escapeHtml(p.text)}»</blockquote>
      <p class="proverb-translation">${escapeHtml(p.translation)}</p>
      <p class="proverb-meaning">${escapeHtml(p.meaning)}</p>
      <div class="tag-row">${tags}</div>`;
    grid.appendChild(card);
  }
  $("archive-more").hidden = list.length <= state.archiveShown;
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- conteggio hero ---------- */
function renderMode() {
  $("hero-count").textContent = visible().length + " proverbi autentici pronti, belli tosti inclusi.";
}

/* ---------- avvio ---------- */
function buildChips() {
  const box = $("theme-chips");
  for (const t of THEMES) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = THEME_LABELS[t];
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      state.theme = state.theme === t ? null : t;
      for (const c of box.children) c.setAttribute("aria-pressed", String(c === b && state.theme === t));
      askNonna();
    });
    box.appendChild(b);
  }
  const sel = $("archive-theme");
  for (const t of THEMES) {
    const o = document.createElement("option");
    o.value = t; o.textContent = THEME_LABELS[t];
    sel.appendChild(o);
  }
}
function bindEvents() {
  // Navigazione interna senza ancora nell'URL: il link condiviso resta pulito.
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (a.getAttribute("href") === "#top") {
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      } else {
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      }
      history.replaceState(null, "", location.pathname + location.search);
    });
  });
  $("oracle-form").addEventListener("submit", (e) => { e.preventDefault(); askNonna(); });
  $("oracle-again").addEventListener("click", askNonna);
  $("daily-copy").addEventListener("click", async () => {
    if (!state.daily) return;
    try { await navigator.clipboard.writeText(shareText(state.daily)); dailyFeedback("Copiato. Incollalo dove vuoi."); }
    catch { dailyFeedback(shareText(state.daily)); }
  });
  $("daily-download").addEventListener("click", downloadDailyCard);
  $("quiz-mode-complete").addEventListener("click", () => setQuizMode("complete"));
  $("quiz-mode-meaning").addEventListener("click", () => setQuizMode("meaning"));
  $("quiz-next").addEventListener("click", newQuiz);
  $("archive-form").addEventListener("submit", (e) => e.preventDefault());
  $("archive-search").addEventListener("input", () => { state.archiveShown = 24; renderArchive(); });
  $("archive-theme").addEventListener("change", () => { state.archiveShown = 24; renderArchive(); });
  $("archive-more").addEventListener("click", () => { state.archiveShown += 24; renderArchive(); });
}
function setQuizMode(mode) {
  state.quizMode = mode;
  $("quiz-mode-complete").setAttribute("aria-pressed", String(mode === "complete"));
  $("quiz-mode-meaning").setAttribute("aria-pressed", String(mode === "meaning"));
  newQuiz();
}

async function init() {
  buildChips();
  bindEvents();
  renderScore();
  try {
    const res = await fetch("data/proverbs.json");
    if (!res.ok) throw new Error("HTTP " + res.status);
    state.proverbs = await res.json();
  } catch (e) {
    $("hero-count").textContent = "La nonna non trova il quaderno dei proverbi. Riprova tra un attimo.";
    console.error("Impossibile caricare data/proverbs.json", e);
    return;
  }
  renderMode();
  askNonna();
  renderDaily();
  newQuiz();
  renderArchive();
}
document.addEventListener("DOMContentLoaded", init);
