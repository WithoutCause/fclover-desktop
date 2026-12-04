/* ChatGPT desktop app (Dec 2026) — UI-only replica.
   Visual tokens are from the 26.1123.101703 dissection
   (~/workspace/codex-design-26.1123/guide/): light-dark() tokens from the
   official Linux .deb webview.asar stylesheet. The left column follows
   the user's own screenshot of the latest Codex (2026-12-04); i18n via
   frontend/i18n.js (8 languages, t() lookups).
   Static mock data only. No network calls of any kind, no backend.
   Everything rendered below is hard-coded sample content.
   Models are shown by their package-verified slugs only (guide §12):
   gpt-6-sol-wm, gpt-6-astra, gpt-5.6-sol, gpt-5.6-terra, gpt-5.6-luna.
   "GPT-6.2 Astra/Sol" and "GPT-6.1" display names occur 0 times in the
   extracted build and are treated as UNVERIFIED (likely server-issued);
   they are not presented as facts anywhere here. "GPT-5.6 retired" is
   likewise unconfirmed: 5.6 slugs and presets are still in the package. */

"use strict";

/* ================= shared helpers ================= */
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ================= theme (26.1123 tokens; default light) ================= */
let themeMode = "light"; // light | dark | system
function resolveTheme() {
  if (themeMode === "system") {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return themeMode;
}
function applyTheme() {
  document.documentElement.setAttribute("data-theme", resolveTheme());
  const btn = $("#themeBtn");
  if (btn) btn.textContent = t("theme.label") + ": " + t(themeMode === "light" ? "theme.light" : themeMode === "dark" ? "theme.dark" : "theme.system");
}
function setTheme(mode) {
  themeMode = mode;
  try { localStorage.setItem("codex-theme", mode); } catch (e) { /* local only */ }
  applyTheme();
}
function initTheme() {
  try {
    const saved = localStorage.getItem("codex-theme");
    if (saved === "light" || saved === "dark" || saved === "system") themeMode = saved;
  } catch (e) { /* ignore */ }
  applyTheme();
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (themeMode === "system") applyTheme(); });
  }
}

/* ================= language ================= */
function detectSystemLang() {
  const nav = (navigator.language || "en").toLowerCase();
  if (nav.startsWith("zh-tw") || nav.startsWith("zh-hk") || nav.startsWith("zh-mo")) return "zh-TW";
  if (nav.startsWith("zh")) return "zh-CN";
  if (nav.startsWith("ja")) return "ja";
  if (nav.startsWith("ko")) return "ko";
  if (nav.startsWith("es")) return "es";
  if (nav.startsWith("fr")) return "fr";
  if (nav.startsWith("de")) return "de";
  return "en";
}
function initLang() {
  let lang = detectSystemLang();
  try {
    const saved = localStorage.getItem("codex-lang");
    if (saved && I18N[saved]) lang = saved;
  } catch (e) { /* ignore */ }
  currentLang = lang;
  document.documentElement.lang = lang;
}
function setLang(code) {
  if (!I18N[code]) { console.error("[i18n] unsupported language: " + code); return; }
  currentLang = code;
  document.documentElement.lang = code;
  try { localStorage.setItem("codex-lang", code); } catch (e) { /* ignore */ }
  applyI18n();
}
function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  const langBtn = $("#langBtn");
  if (langBtn) { const cur = SUPPORTED_LANGS.find((l) => l.code === currentLang); langBtn.textContent = cur ? cur.name : currentLang; }
  applyTheme();
  updateModeTriggers();
  updateApproveToggle();
  updateDeepResearchBtn();
  renderChatRecents();
  if (currentApp === "codex") renderAllCodex();
  else if (currentChatMode === "chat") renderChat();
  else renderWork();
  if (currentSimpleKey) showSimple(currentSimpleKey);
  showView(currentView, false);
}
function updateModeTriggers() {
  const label = t(currentChatMode === "chat" ? "mode.chat" : "mode.work");
  const c = $("#chatModeTriggerLabel");
  if (c) c.textContent = label;
  const w = $("#workModeTriggerLabel");
  if (w) w.textContent = label;
}
let approveOn = false;
function updateApproveToggle() {
  const b = $("#approveToggle");
  if (!b) return;
  b.classList.toggle("on", approveOn);
  b.textContent = approveOn ? t("comp.approveForMeOn") : t("comp.approveForMe");
}
function updateDeepResearchBtn() {
  const b = $("#deepResearchBtn");
  if (!b) return;
  b.classList.toggle("on", deepResearchOn);
  b.textContent = deepResearchOn ? t("comp.deepResearchOn") : t("comp.deepResearch");
}

/* ================= popover menus (theme / language / "…") ================= */
let openMenu = null;
function closeMenu() { if (openMenu) { openMenu.remove(); openMenu = null; } }
function buildMenu(anchor, items) {
  closeMenu();
  const menu = document.createElement("div");
  menu.className = "mini-menu";
  items.forEach((it) => {
    if (it.sep) { const s = document.createElement("div"); s.className = "menu-sep"; menu.appendChild(s); return; }
    if (it.header) { const h = document.createElement("div"); h.className = "menu-label"; h.textContent = it.header; menu.appendChild(h); return; }
    const b = document.createElement("button");
    b.className = "menu-item" + (it.selected ? " selected" : "");
    const label = document.createElement("span");
    label.textContent = it.label;
    const check = document.createElement("span");
    check.className = "menu-check";
    check.textContent = "✓";
    b.appendChild(label);
    if (it.sub) { const sub = document.createElement("span"); sub.className = "menu-sub"; sub.textContent = it.sub; b.appendChild(sub); }
    b.appendChild(check);
    b.addEventListener("click", () => { closeMenu(); it.onClick(); });
    menu.appendChild(b);
  });
  document.body.appendChild(menu);
  const r = anchor.getBoundingClientRect();
  menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - menu.offsetWidth - 8)) + "px";
  const below = r.bottom + 6;
  // Flip upward when the anchor sits near the bottom (e.g. the rail avatar).
  if (below + menu.offsetHeight > window.innerHeight - 8) {
    menu.style.top = Math.max(8, r.top - menu.offsetHeight - 6) + "px";
  } else {
    menu.style.top = below + "px";
  }
  openMenu = menu;
}
document.addEventListener("click", (e) => { if (openMenu && !openMenu.contains(e.target)) closeMenu(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

/* ================= Customize panel (sidebar customize) ================= */
const CUSTOMIZE_DATA = {
  plugins: [
    { name: "GitHub", desc: "Repos, PRs and issues", on: true },
    { name: "Linear", desc: "Issues and cycles", on: true },
    { name: "Figma", desc: "Design files and frames", on: false },
    { name: "1Password", desc: "Sign in to websites", on: true }
  ],
  skills: [
    { name: "Code review", desc: "Review diffs for correctness", on: true },
    { name: "Test repair", desc: "Fix failing tests", on: false },
    { name: "Docs writer", desc: "Write and update docs", on: false }
  ],
  integrations: [
    { name: "GitHub", desc: "Connected · codex-ui", on: true },
    { name: "Slack", desc: "Connected · workspace", on: false },
    { name: "Linear", desc: "Connected · team", on: true }
  ]
};
function renderCustomize() {
  [["custPlugins", "plugins"], ["custSkills", "skills"], ["custIntegrations", "integrations"]].forEach(([id, key]) => {
    const host = $("#" + id);
    if (!host) return;
    host.innerHTML = "";
    CUSTOMIZE_DATA[key].forEach((item) => {
      const row = document.createElement("div");
      row.className = "cust-row";
      row.innerHTML = '<button class="cust-check' + (item.on ? " on" : "") + '">' + (item.on ? "✓" : "") + '</button><span><span class="cust-name"></span><span class="cust-desc"></span></span>';
      row.querySelector(".cust-name").textContent = item.name;
      row.querySelector(".cust-desc").textContent = item.desc;
      row.querySelector(".cust-check").addEventListener("click", (e) => {
        item.on = !item.on;
        e.currentTarget.classList.toggle("on", item.on);
        e.currentTarget.textContent = item.on ? "✓" : "";
      });
      host.appendChild(row);
    });
  });
}
function openCustomize() { renderCustomize(); $("#customizeOverlay").classList.remove("hidden"); }
function closeCustomize() { $("#customizeOverlay").classList.add("hidden"); }

/* ================= Explore tools grid (2026-12-02 mobile look, desktop form) ================= */
const EXPLORE_TOOLS = [
  { id: "codex", label: "Codex", view: "codex" },
  { id: "images", label: "Images", view: "chat" },
  { id: "plugins", labelKey: "nav.plugins", view: "plugins" },
  { id: "space", labelKey: "nav.space", view: "space" },
  { id: "finance", labelKey: "nav.finances", view: "finances" },
  { id: "sites", labelKey: "nav.sites", view: "sites" },
  { id: "health", labelKey: "explore.health", view: "dots" },
  { id: "projects", labelKey: "sec.projects", view: "space" },
  { id: "scheduled", labelKey: "nav.scheduled", view: "scheduled" }
];
function openTool(tool) {
  if (tool.view === "codex") { showApp("codex"); return; }
  if (tool.view === "chat") { showApp("chatgpt"); showChatMode("chat"); $("#chatInput").focus(); return; }
  showApp("chatgpt");
  showSimple(tool.view);
}

/* ================= ChatGPT recents (Chat + Work mixed) ================= */
const CHAT_RECENTS = [
  { id: "c1", title: "gpt-6-sol-wm vs gpt-6-astra — coding agents", kind: "chat", pinned: true, time: "Today · 21:52", model: "gpt-6-sol-wm" },
  { id: "c2", title: "AI coding assistants — Q4 research brief", kind: "work", pinned: true, time: "Today · 20:14", model: "gpt-6-astra" },
  { id: "c3", title: "Explain the new shared quota to me", kind: "chat", pinned: false, time: "Today · 18:03", model: "gpt-6-sol-wm" },
  { id: "c4", title: "Q3 spend review — slides draft", kind: "work", pinned: false, time: "Yesterday", model: "gpt-6-sol-wm" },
  { id: "c5", title: "Plan a Tokyo trip in April", kind: "chat", pinned: false, time: "Yesterday", model: "gpt-5.6-luna" },
  { id: "c6", title: "Home renovation budget — spreadsheet", kind: "work", pinned: false, time: "Dec 2", model: "gpt-6-astra" }
];

/* ================= Chat conversation (gpt-6-sol-wm, Intelligent UI) ================= */
let chatMessages = [
  {
    role: "user", time: "21:52",
    text: "gpt-6-sol-wm 和 gpt-6-astra 做编码助手有什么区别？如果每天跑 2 小时，一个月大概用多少 token？"
  },
  {
    role: "agent", time: "21:52", model: "gpt-6-sol-wm",
    text: "简单说：Sol 是全能主力，Astra 是为长任务和深度推理调校的版本。两者都能跑 Codex，但分工不同：",
    iu: {
      title: "Sol vs Astra — coding agents",
      badge: "Intelligent UI",
      rows: [
        ["Best for", "Everyday coding, fast iteration", "Long-running tasks, deep reasoning"],
        ["Context", "500K tokens", "1M tokens"],
        ["Reasoning", "Balanced, low latency", "Extended reasoning by default"],
        ["In Codex", "Default for threads", "Pick it for refactors & reviews"]
      ],
      winCol: 2,
      bars: [
        { label: "Input / month", val: "21.4M", pct: 82, cls: "" },
        { label: "Cache reads", val: "12.1M", pct: 46, cls: "alt" },
        { label: "Output / month", val: "7.8M", pct: 30, cls: "" }
      ],
      note: "Estimate for 2 h/day of agent coding, 22 working days. Reasoning tokens count as output."
    }
  },
  { role: "user", time: "21:54", text: "把结论画成一张图给我" },
  {
    role: "agent", time: "21:54", model: "gpt-6-sol-wm",
    text: "画好了 — Sol 适合日常高频任务，Astra 适合长推理。图里是按每天 2 小时估算的月用量。",
    image: true
  }
];

const CHAT_EMPTY_SUGGESTIONS = [
  { t: "home.sugg1t", d: "home.sugg1d", p: "Compare gpt-6-sol-wm and gpt-6-astra for a coding agent, with a table." },
  { t: "home.sugg2t", d: "home.sugg2d", p: "Research the top AI coding assistants for Q4 and draft a brief." },
  { t: "home.sugg3t", d: "home.sugg3d", p: "Explain how the shared ChatGPT and Codex token quota works since December." }
];
let chatIsEmpty = false;
let deepResearchOn = false;

/* ================= Work view ================= */
const WORK_DELIVERABLES = [
  {
    id: "doc", ico: "doc", icoText: "Doc", title: "Q4 coding-assistant brief",
    meta: "Document · 12 pages · Updated today",
    detailTitle: "Q4 coding-assistant brief — Document",
    detailTag: "Doc · 12 pages",
    detail: "Executive summary\n\nWe evaluated six coding assistants on agentic tasks (multi-file edits, test repair, PR review) over three weeks. gpt-6-astra led on long-horizon refactors; gpt-6-sol-wm was fastest for day-to-day iteration and cheapest per completed task.\n\nRecommendation: Sol as the daily default, Astra for refactors, reviews and anything over ~30 minutes of agent work."
  },
  {
    id: "sheet", ico: "sheet", icoText: "XLS", title: "Vendor pricing comparison",
    meta: "Spreadsheet · 6 vendors · Updated today",
    detailTitle: "Vendor pricing comparison — Spreadsheet",
    detailTag: "Sheet · 6 rows",
    detailTable: [
      ["Vendor", "Model", "Input / 1M", "Output / 1M"],
      ["OpenAI", "gpt-6-sol-wm", "$1.20", "$6.00"],
      ["OpenAI", "gpt-6-astra", "$2.00", "$10.00"],
      ["SubQ", "Savant 1.4", "$0.10", "$0.50"],
      ["MiniMax", "M4", "$0.80", "$3.10"],
      ["Z.ai", "GLM 5.4", "$1.40", "$4.40"],
      ["Alibaba", "Qwen4-35B", "$0.06", "$0.36"]
    ],
    detail: "Prices are list prices as of Dec 4, 2026. Cached input is cheaper everywhere — see the notes column in the full sheet."
  },
  {
    id: "slides", ico: "slides", icoText: "Deck", title: "Q4 recommendations deck",
    meta: "Slides · 14 slides · Updated yesterday",
    detailTitle: "Q4 recommendations deck — Slides",
    detailTag: "Slides · 14 slides",
    detail: "1.  Why we re-evaluated (shared quota changes the math)\n2.  Method — 3 weeks, 6 assistants, 40 tasks\n3.  Sol vs Astra — where each one wins\n4.  Cost per completed task\n5.  Recommendation & rollout plan"
  },
  {
    id: "site", ico: "site", icoText: "Site", title: "Interactive comparison site",
    meta: "Site · Published · 214 views",
    detailTitle: "Interactive comparison site — Site",
    detailTag: "Site · Published",
    detail: "A one-page interactive site built from the brief: model picker, cost calculator and the full comparison table. Published to your workspace Sites; link is shareable inside the org.\n\nPreview: hero + comparison table + calculator. (Mock preview — the real site opens in the built-in browser.)"
  }
];
let workDeliverable = "doc";
let browserOpen = false;

/* ================= Simple views ================= */
function getSimpleViews() {
  return {
  space: {
    title: t("sv.spaceTitle"), crumb: t("sv.spaceCrumb"),
    html: '<div class="simple-inner"><h2>' + t("sv.spaceH2") + '</h2><p class="simple-sub">' + t("sv.spaceSub") + '</p><div class="simple-grid">' +
      [["Page", "Q4 research notes", "Page · Edited today"], ["Slides", "Recommendations deck", "Slides · 14 slides"],
       ["Site", "Comparison site", "Site · Published"], ["Image", "Architecture diagram", "Image · Images 2.6"],
       ["File", "pricing.csv", "File · 6 vendors"], ["Page", "Meeting notes — Dec", "Page · Edited Dec 2"]]
      .map((c) => '<button class="simple-card"><span class="sc-title">' + c[0] + '<span class="sc-badge">' + c[0] + '</span></span><span class="sc-meta">' + c[1] + "<br>" + c[2] + "</span></button>").join("") +
      "</div></div>"
  },
  finances: {
    title: t("sv.finTitle"), crumb: t("sv.finCrumb"),
    html: '<div class="simple-inner"><h2>' + t("sv.finH2") + '</h2><p class="simple-sub">' + t("sv.finSub") + '</p>' +
      '<div class="kv-card"><div class="kv-big">$184,320<span class="kv-unit">.50 total</span></div><div class="kv-delta">+2.4% this month</div>' +
      '<div class="kv-row"><span class="kv-name">Brokerage</span><span class="kv-val">$96,400.00</span></div>' +
      '<div class="kv-row"><span class="kv-name">Retirement</span><span class="kv-val">$71,200.00</span></div>' +
      '<div class="kv-row"><span class="kv-name">Cash</span><span class="kv-val">$16,720.50</span></div></div>' +
      '<p class="simple-sub">Ask in Chat for a breakdown, e.g. “How did my brokerage change this quarter?”</p></div>'
  },
  dots: {
    title: t("sv.dotsTitle"), crumb: t("sv.dotsCrumb"),
    html: '<div class="simple-inner"><h2>' + t("sv.dotsH2") + '</h2><p class="simple-sub">' + t("sv.dotsSub") + '</p><div class="simple-grid">' +
      [["ArXiv watcher", "Scans new cs.SE papers every morning.", "2 digests ready", true],
       ["Calendar prep", "Briefs you 30 min before each meeting.", "Active", true],
       ["Inbox triage", "Drafts replies for newsletters and receipts.", "Paused", false]]
      .map((c) => '<button class="simple-card"><span class="sc-title"><span class="dot-status" style="' + (c[3] ? "" : "background: var(--text-3); box-shadow: none;") + '"></span>' + c[0] + '<span class="sc-badge">' + c[2] + '</span></span><span class="sc-meta">' + c[1] + "</span></button>").join("") +
      "</div></div>"
  },
  scheduled: {
    title: t("sv.schedTitle"), crumb: t("sv.schedCrumb"),
    html: '<div class="simple-inner"><h2>' + t("sv.schedH2") + '</h2><p class="simple-sub">' + t("sv.schedSub") + '</p><div class="kv-card">' +
      '<div class="kv-row"><span class="kv-name">Morning brief</span><span class="kv-sub">News + calendar</span><span class="kv-val">Daily · 08:00</span></div>' +
      '<div class="kv-row"><span class="kv-name">Weekly model digest</span><span class="kv-sub">New low-price / free models</span><span class="kv-val">Mon · 09:00</span></div>' +
      '<div class="kv-row"><span class="kv-name">Review open PRs</span><span class="kv-sub">Summary in Chat</span><span class="kv-val">Fri · 17:00</span></div></div></div>'
  },
  "scheduled-codex": {
    title: t("sv.schedCxTitle"), crumb: t("sv.schedCxCrumb"),
    html: '<div class="simple-inner"><h2>' + t("sv.schedCxH2") + '</h2><p class="simple-sub">' + t("sv.schedCxSub") + '</p><div class="kv-card">' +
      '<div class="kv-row"><span class="kv-name">Nightly test run</span><span class="kv-sub">codex-ui · main</span><span class="kv-val">Daily · 02:00</span></div>' +
      '<div class="kv-row"><span class="kv-name">Weekly dependency review</span><span class="kv-sub">All repos</span><span class="kv-val">Mon · 09:00</span></div></div></div>'
  },
  sites: {
    title: t("sv.sitesTitle"), crumb: t("sv.sitesCrumb"),
    html: '<div class="simple-inner"><h2>' + t("sv.sitesH2") + '</h2><p class="simple-sub">' + t("sv.sitesSub") + '</p><div class="kv-card">' +
      '<div class="kv-row"><span class="kv-name">Comparison site</span><span class="kv-sub">workspace.sites/comparison</span><span class="kv-val">214 views</span></div>' +
      '<div class="kv-row"><span class="kv-name">Docs preview</span><span class="kv-sub">workspace.sites/docs-preview</span><span class="kv-val">86 views</span></div>' +
      '<div class="kv-row"><span class="kv-name">Status page</span><span class="kv-sub">workspace.sites/status</span><span class="kv-val">1,204 views</span></div></div></div>'
  },
  plugins: {
    title: t("sv.plugTitle"), crumb: t("sv.plugCrumb"),
    html: '<div class="simple-inner"><h2>' + t("sv.plugH2") + '</h2><p class="simple-sub">' + t("sv.plugSub") + '</p><div class="kv-card">' +
      [["GitHub", "Repos, PRs and issues", true], ["Linear", "Issues and cycles", true],
       ["Figma", "Design files and frames", false], ["1Password", "Sign in to websites", true]]
      .map((p, i) => '<div class="kv-row"><span class="kv-name">' + p[0] + '</span><span class="kv-sub">' + p[1] + '</span><button class="toggle' + (p[2] ? " on" : "") + '" data-plugin="' + i + '" title="Toggle ' + p[0] + '"></button></div>').join("") +
      "</div></div>"
  }
  };
}

/* ================= Codex threads (unchanged mock data) ================= */
const MOCK = {
  threads: [
    {
      id: "t1",
      title: "Add rate limiting to /api/chat",
      project: "codex-ui",
      branch: "feat/rate-limit",
      status: "running",
      statusLabel: "Running",
      time: "2m ago",
      tokens: "12,480 tokens",
      diffAdd: 101,
      diffDel: 1,
      messages: [
        { role: "user", time: "21:41", text: "Add rate limiting to the /api/chat endpoint. 100 requests per minute per API key, return 429 with a Retry-After header when exceeded. Add tests." },
        {
          role: "plan", title: "Plan",
          steps: [
            { text: "Find the /api/chat handler and its auth middleware", state: "done" },
            { text: "Add a token-bucket limiter keyed by API key", state: "done" },
            { text: "Return 429 + Retry-After on overflow", state: "done" },
            { text: "Add unit + integration tests", state: "now" },
            { text: "Run pnpm test and fix failures", state: "todo" }
          ]
        },
        { role: "tool", name: "shell", icon: "term", cmd: "rg -n \"api/chat\" src --type ts", status: "done · 0.4s", output: "src/server/routes.ts:42  router.post(\"/api/chat\", auth, chatHandler)\nsrc/server/chat.ts:18  export async function chatHandler(req, res) {" },
        { role: "tool", name: "read", icon: "file", cmd: "src/server/chat.ts", status: "done", output: "18  export async function chatHandler(req, res) {\n19    const { messages } = req.body;\n20    const stream = await model.chat(messages);\n21    res.json({ stream });\n22  }" },
        { role: "tool", name: "edit", icon: "edit", cmd: "src/server/ratelimit.ts", status: "done", output: "Created src/server/ratelimit.ts (+38 lines)\nWired checkLimit into the chat route" },
        {
          role: "diff", file: "src/server/ratelimit.ts", status: "M", add: 38, del: 0, startOld: 1, startNew: 1,
          lines: [
            { t: "ctx", s: " export const WINDOW_MS = 60_000;" },
            { t: "add", s: "+export const MAX_REQUESTS = 100;" },
            { t: "add", s: "+export const buckets = new Map<string, { count: number; resetAt: number }>();" },
            { t: "ctx", s: " " },
            { t: "add", s: "+export function checkLimit(apiKey: string): { ok: boolean; retryAfter?: number } {" },
            { t: "add", s: "+  const now = Date.now();" },
            { t: "add", s: "+  const b = buckets.get(apiKey) ?? { count: 0, resetAt: now + WINDOW_MS };" },
            { t: "add", s: "+  if (now > b.resetAt) { b.count = 0; b.resetAt = now + WINDOW_MS; }" },
            { t: "add", s: "+  b.count += 1; buckets.set(apiKey, b);" },
            { t: "add", s: "+  if (b.count > MAX_REQUESTS) return { ok: false, retryAfter: Math.ceil((b.resetAt - now) / 1000) };" },
            { t: "add", s: "+  return { ok: true };" },
            { t: "add", s: "+}" }
          ]
        },
        { role: "approval", title: "Approval requested", text: "Codex wants to run `pnpm test` in the worktree. It can read files and run tests, but cannot touch files outside the workspace.", approve: "Approve", deny: "Deny" },
        { role: "agent", time: "21:42", text: "Limiter is in place and wired into the chat route — over-limit requests now get a 429 with `Retry-After`. Writing the tests next, then I'll run the suite." }
      ],
      diffFiles: [
        { file: "src/server/ratelimit.ts", status: "A", add: 38, del: 0 },
        { file: "src/server/routes.ts", status: "M", add: 6, del: 1 },
        { file: "src/server/ratelimit.test.ts", status: "A", add: 57, del: 0 }
      ],
      terminal: "<span class=\"prompt\">➜ codex-ui</span> git:(feat/rate-limit) pnpm test src/server/ratelimit.test.ts\n\n<span class=\"pass\">✓</span> allows 100 requests inside the window\n<span class=\"pass\">✓</span> returns 429 with Retry-After on request 101\n<span class=\"pass\">✓</span> resets the bucket after the window elapses\n<span class=\"pass\">✓</span> isolates buckets per API key\n\n<span class=\"pass\">4 passed</span> · 0 failed · 1.2s\n<span class=\"prompt\">➜ codex-ui</span> git:(feat/rate-limit) <span class=\"cursor\"></span>",
      review: [
        { sev: "P0", cls: "ok", text: "No issues found in the limiter logic.", file: "src/server/ratelimit.ts" },
        { sev: "P1", cls: "p1", text: "Consider a shared store (Redis) if the API runs on more than one instance.", file: "src/server/ratelimit.ts:6" },
        { sev: "OK", cls: "ok", text: "Tests cover the 429 path and the reset path.", file: "src/server/ratelimit.test.ts" }
      ]
    },
    {
      id: "t2",
      title: "Fix flaky auth tests",
      project: "api-server",
      branch: "fix/flaky-auth",
      status: "ready",
      statusLabel: "Ready",
      time: "1h ago",
      tokens: "8,204 tokens",
      diffAdd: 14,
      diffDel: 10,
      messages: [
        { role: "user", time: "20:15", text: "The auth tests fail about one time in five on CI. Find the race and fix it." },
        { role: "agent", time: "20:31", text: "Found it — the token refresh test shared a single in-memory store across parallel test files. I gave each file its own store and the suite is green 20/20 runs locally." },
        { role: "tool", name: "shell", icon: "term", cmd: "pnpm test src/auth --run-in-band", status: "done · 3.1s", output: "Test Files  3 passed (3)\n     Tests  27 passed (27)" }
      ],
      diffFiles: [
        { file: "src/auth/store.test.ts", status: "M", add: 12, del: 9 },
        { file: "vitest.config.ts", status: "M", add: 2, del: 1 }
      ],
      terminal: "<span class=\"prompt\">➜ api-server</span> git:(fix/flaky-auth) pnpm test src/auth\n\n<span class=\"pass\">✓</span> 27 passed · 0 failed · 3.1s\n<span class=\"prompt\">➜ api-server</span> git:(fix/flaky-auth) <span class=\"cursor\"></span>",
      review: [{ sev: "OK", cls: "ok", text: "Race fixed; no new issues.", file: "src/auth/store.test.ts" }]
    },
    {
      id: "t3",
      title: "Refactor token counter",
      project: "codex-ui",
      branch: "refactor/tokens",
      status: "needs-input",
      statusLabel: "Needs input",
      time: "3h ago",
      tokens: "5,910 tokens",
      diffAdd: 0,
      diffDel: 0,
      messages: [
        { role: "user", time: "18:02", text: "Refactor the token counter so the UI and the CLI share one implementation." },
        { role: "agent", time: "18:20", text: "I can move it into `packages/token-count`, but that changes the CLI's import path. Do you want me to keep a re-export in the old location for backwards compatibility, or break it cleanly?" }
      ],
      diffFiles: [],
      terminal: "<span class=\"prompt\">➜ codex-ui</span> git:(refactor/tokens) pnpm --filter token-count build\n\n<span class=\"prompt\">›</span> waiting for input…\n<span class=\"prompt\">➜ codex-ui</span> git:(refactor/tokens) <span class=\"cursor\"></span>",
      review: [{ sev: "P1", cls: "p1", text: "Waiting on your call about the backwards-compatible re-export.", file: "packages/token-count" }]
    }
  ]
};

const PR_DATA = {
  title: "Add rate limiting to /api/chat",
  meta: "#142 · codex-ui · feat/rate-limit → main · +101 −1 · 3 files",
  comments: [
    { sev: "P1", cls: "p1", who: "Mira", text: "The in-memory bucket won't survive a restart or a second instance. Fine for now, but track a Redis follow-up before this ships to prod.", file: "src/server/ratelimit.ts:6" },
    { sev: "OK", cls: "ok", who: "Kai", text: "429 path and Retry-After header look right, and the tests cover the boundary at exactly 100 requests.", file: "src/server/ratelimit.test.ts" }
  ]
};
let prDecision = "";

const REPO_BRANCHES = { "codex-ui": "feat/rate-limit", "api-server": "fix/flaky-auth", "mygo-replica": "feat/ui" };

/* ================= state ================= */
let currentApp = "chatgpt";       // chatgpt | codex
let currentChatMode = "chat";     // chat | work (inside ChatGPT)
let currentThread = MOCK.threads[0];
let currentRepo = "codex-ui";
let showingEmpty = false;
let currentMode = "Local";
let currentView = "viewChat";
let currentSimpleKey = null;
let recentFilter = "all";
let recentSort = "recent"; // recent | manual (was a <select> before the 2026-12-04 sidebar rebuild)
let editingDiff = null;           // message object being inline-edited, or null

const ICONS = {
  term: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 17l6-5-6-5M12 19h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  file: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 2.5h8L19 8v13.5H6V2.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13.5 2.5V8H19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  edit: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
};

/* ================= view switching ================= */
/* Back/forward history: each programmatic view change pushes a "go" closure;
   the < > arrows in the centre top bar walk it without pushing again. */
let viewHistory = [];
let histIndex = -1;
function pushHistory(entry) {
  viewHistory = viewHistory.slice(0, histIndex + 1);
  viewHistory.push(entry);
  histIndex = viewHistory.length - 1;
  updateHistButtons();
}
function updateHistButtons() {
  const backDisabled = histIndex <= 0;
  const fwdDisabled = histIndex >= viewHistory.length - 1;
  $$("[data-nav='back']").forEach((b) => { b.disabled = backDisabled; b.classList.toggle("dim", backDisabled); });
  $$("[data-nav='forward']").forEach((b) => { b.disabled = fwdDisabled; b.classList.toggle("dim", fwdDisabled); });
}

function showView(id, push = true) {
  currentView = id;
  if (id !== "viewSimple") currentSimpleKey = null;
  ["viewChat", "viewWork", "viewCodex", "viewSimple"].forEach((v) => $("#" + v).classList.toggle("hidden", v !== id));
  const inCodex = id === "viewCodex";
  $("#app").classList.toggle("no-panel", !inCodex);
  if (inCodex) {
    $("#statusBranch").textContent = currentThread.branch;
    $("#statusMode").textContent = currentMode;
    $("#statusTokens").textContent = currentThread.tokens;
  } else if (id === "viewChat") {
    $("#statusBranch").textContent = "ChatGPT";
    $("#statusMode").textContent = t("status.chat") + " · " + $("#chatModelSelect").value;
    $("#statusTokens").textContent = t("status.quotaLeft");
  } else if (id === "viewWork") {
    $("#statusBranch").textContent = "ChatGPT";
    $("#statusMode").textContent = t("status.work") + " · " + $("#workModelSelect").value;
    $("#statusTokens").textContent = t("status.quotaLeft");
  } else {
    $("#statusBranch").textContent = "ChatGPT";
    $("#statusMode").textContent = t("status.spaceTools");
    $("#statusTokens").textContent = t("status.quotaLeft");
  }
  if (push) {
    const app = currentApp, mode = currentChatMode;
    pushHistory({ run: () => { showApp(app, false); if (id === "viewChat") showChatMode("chat", false); else if (id === "viewWork") showChatMode("work", false); } });
  }
  updateHistButtons();
}

function showApp(app, push = true) {
  currentApp = app;
  $("#productName").textContent = app === "codex" ? "Codex" : "ChatGPT";
  $("#sideChatGPT").classList.toggle("hidden", app !== "chatgpt");
  $("#sideCodex").classList.toggle("hidden", app !== "codex");
  document.title = app === "codex" ? "Codex" : "ChatGPT";
  if (app === "chatgpt") showView(currentChatMode === "chat" ? "viewChat" : "viewWork", push);
  else showView("viewCodex", push);
}

function showChatMode(mode, push = true) {
  currentChatMode = mode;
  $$("#chatWorkSeg .mode-btn, #workChatSeg .mode-btn").forEach((b) =>
    b.classList.toggle("active", b.dataset.cw === mode));
  showView(mode === "chat" ? "viewChat" : "viewWork", push);
  if (mode === "chat") renderChat();
  else renderWork();
  updateModeTriggers();
}

function showSimple(key, push = true) {
  const v = getSimpleViews()[key];
  if (!v) return;
  $("#simpleTitle").textContent = v.title;
  $("#simpleCrumb").textContent = v.crumb;
  $("#simpleBody").innerHTML = v.html;
  showView("viewSimple", false);
  currentSimpleKey = key;
  $$("#simpleBody .toggle").forEach((t) =>
    t.addEventListener("click", () => t.classList.toggle("on")));
  if (push) pushHistory({ run: () => showSimple(key, false) });
  updateHistButtons();
}

function setActiveNav(scope, el) {
  $$(scope).forEach((b) => b.classList.remove("active"));
  if (el) el.classList.add("active");
}

/* ================= ChatGPT recents ================= */
function renderChatRecents() {
  const list = $("#chatRecentList");
  const q = ($("#threadSearch").value || "").toLowerCase();
  const sort = recentSort;
  let items = CHAT_RECENTS.filter((r) =>
    (recentFilter === "all" || r.kind === recentFilter) &&
    (!q || r.title.toLowerCase().includes(q)));
  items.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (sort === "manual") return a.title.localeCompare(b.title); // mock stand-in for the user's manual order
    return 0; // mock order is already most-recent-first
  });
  list.innerHTML = "";
  if (!items.length) {
    list.innerHTML = '<li><span class="t-col"><span class="t-title">' + esc(t("misc.noMatches")) + "</span></span></li>";
    return;
  }
  items.forEach((r) => {
    const li = document.createElement("li");
    li.innerHTML =
      '<span class="t-col"><span class="t-title">' + esc(r.title) + '</span>' +
      '<span class="t-meta">' + esc(r.time) + " · " + esc(r.model) + "</span></span>";
    li.addEventListener("click", () => {
      setActiveNav("#sideChatGPT .nav-item", null);
      if (r.kind === "work") showChatMode("work");
      else { showChatMode("chat"); chatIsEmpty = false; renderChat(); }
    });
    list.appendChild(li);
  });
}

/* ================= Chat view ================= */
function iuCardHTML(iu) {
  return '<div class="iu-card"><div class="iu-head">' + esc(iu.title) +
    '<span class="iu-badge">' + esc(iu.badge) + "</span></div>" +
    '<table class="iu-table"><tr><th></th><th>gpt-6-sol-wm</th><th>gpt-6-astra</th></tr>' +
    iu.rows.map((r) =>
      "<tr><td>" + esc(r[0]) + "</td><td" + (iu.winCol === 1 ? ' class="win"' : "") + ">" + esc(r[1]) +
      "</td><td" + (iu.winCol === 2 ? ' class="win"' : "") + ">" + esc(r[2]) + "</td></tr>").join("") +
    "</table>" +
    '<div class="bar-chart">' +
    iu.bars.map((b) =>
      '<div class="bar-row"><span class="bar-label">' + esc(b.label) + '</span>' +
      '<span class="bar-track"><span class="bar-fill ' + b.cls + '" style="width:' + b.pct + '%"></span></span>' +
      '<span class="bar-val">' + esc(b.val) + "</span></div>").join("") +
    "</div>" +
    '<div class="iu-actions"><button class="btn primary" data-iu-work>' + esc(t("chat.openAsWork")) + "</button>" +
    '<button class="btn" data-iu-research>' + esc(t("chat.deepResearchThis")) + "</button></div>" +
    '<div class="iu-note">' + esc(iu.note) + "</div></div>";
}

function genImageHTML() {
  return '<div class="gen-image">' +
    '<svg viewBox="0 0 560 260" role="img" aria-label="Generated chart: Sol vs Astra monthly usage">' +
    '<rect width="560" height="260" fill="#131313"/>' +
    '<text x="28" y="34" fill="#ececec" font-size="15" font-weight="600" font-family="sans-serif">Sol vs Astra — monthly usage, 2 h/day</text>' +
    '<rect x="28" y="70" width="300" height="26" rx="5" fill="#10a37f"/>' +
    '<text x="338" y="88" fill="#a1a1a1" font-size="12" font-family="monospace">Sol input 21.4M</text>' +
    '<rect x="28" y="112" width="170" height="26" rx="5" fill="#58a6ff"/>' +
    '<text x="208" y="130" fill="#a1a1a1" font-size="12" font-family="monospace">Cache 12.1M</text>' +
    '<rect x="28" y="154" width="110" height="26" rx="5" fill="#3fb950"/>' +
    '<text x="148" y="172" fill="#a1a1a1" font-size="12" font-family="monospace">Output 7.8M</text>' +
    '<text x="28" y="224" fill="#737373" font-size="12" font-family="sans-serif">Sol: fast daily driver · Astra: long-horizon reasoning</text>' +
    "</svg>" +
    '<div class="gen-cap"><span>Sol vs Astra — monthly usage</span><span class="gen-tag">Images 2.6 · 1024 × 512</span></div></div>';
}

function renderChat() {
  const body = $("#chatBody");
  body.innerHTML = "";
  if (chatIsEmpty) {
    $("#viewChat").classList.add("chat-empty");
    const wrap = document.createElement("div");
    wrap.className = "chat-home";
    wrap.innerHTML =
      "<h1>" + esc(t("home.title")) + "</h1>" +
      '<p class="empty-sub">' + esc(t("home.subtitle")) + "</p>" +
      '<div class="composer-box"><textarea id="chatEmptyInput" rows="2"></textarea>' +
      '<div class="composer-bar"><div class="composer-tools"></div><div class="composer-controls">' +
      '<button id="chatEmptySendBtn" class="send-btn" title="' + esc(t("comp.send")) + '">' +
      '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      "</button></div></div></div>" +
      '<div class="chat-home-suggest">' +
      CHAT_EMPTY_SUGGESTIONS.map((s) =>
        '<button class="suggest-card" data-prompt="' + esc(s.p) + '"><span class="suggest-title">' + esc(t(s.t)) +
        '</span><span class="suggest-desc">' + esc(t(s.d)) + "</span></button>").join("") +
      "</div>";
    const emptyInput = wrap.querySelector("#chatEmptyInput");
    emptyInput.placeholder = t("comp.askAnything");
    wrap.querySelectorAll(".suggest-card").forEach((card) =>
      card.addEventListener("click", () => { emptyInput.value = card.dataset.prompt; emptyInput.focus(); }));
    const sendEmpty = () => {
      const text = emptyInput.value.trim();
      if (!text) return;
      chatMessages.push({ role: "user", text });
      chatIsEmpty = false;
      renderChat();
      setTimeout(() => {
        chatMessages.push({
          role: "agent", model: $("#chatModelSelect").value,
          text: "(Mock reply — no backend connected.) Noted. In the real ChatGPT app this would get an answer from the selected model; here the UI just records your message locally."
        });
        renderChat();
      }, 700);
    };
    wrap.querySelector("#chatEmptySendBtn").addEventListener("click", sendEmpty);
    emptyInput.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendEmpty(); } });
    body.appendChild(wrap);
    return;
  }
  $("#viewChat").classList.remove("chat-empty");
  chatMessages.forEach((m) => {
    const div = document.createElement("div");
    div.className = "msg";
    if (m.role === "user") {
      div.innerHTML =
        '<div class="msg-role"><span class="who">You</span>' + (m.time ? '<span class="msg-time">' + esc(m.time) + "</span>" : "") + "</div>" +
        '<div class="msg-text">' + esc(m.text) + "</div>";
    } else if (m.role === "agent") {
      div.innerHTML =
        '<div class="msg-role"><span class="who">ChatGPT</span><span class="model">' + esc(m.model || "gpt-6-sol-wm") + "</span>" +
        (m.time ? '<span class="msg-time">' + esc(m.time) + "</span>" : "") + "</div>" +
        '<div class="msg-text">' + esc(m.text || "") + "</div>";
      if (m.iu) {
        const holder = document.createElement("div");
        holder.innerHTML = iuCardHTML(m.iu);
        div.appendChild(holder.firstChild);
        const wBtn = div.querySelector("[data-iu-work]");
        if (wBtn) wBtn.addEventListener("click", () => showChatMode("work"));
        const rBtn = div.querySelector("[data-iu-research]");
        if (rBtn) rBtn.addEventListener("click", () => appendResearchProgress());
      }
      if (m.image) {
        const holder = document.createElement("div");
        holder.innerHTML = genImageHTML();
        div.appendChild(holder.firstChild);
      }
    } else if (m.role === "research") {
      div.innerHTML =
        '<div class="research-progress"><div class="rp-head"><span class="spin"></span>' + esc(t("chat.researchTitle")) + "</div>" +
        "<ul>" +
        m.steps.map((s) => '<li class="' + s.state + '">' + (s.state === "done" ? "✓ " : "· ") + esc(s.text) + "</li>").join("") +
        "</ul></div>";
    }
    body.appendChild(div);
  });
  body.scrollTop = body.scrollHeight;
}

function appendResearchProgress() {
  chatMessages.push({
    role: "research",
    steps: [
      { text: "Searched 12 sources — docs, benchmarks, changelogs", state: "done" },
      { text: "Reading model cards and Codex usage notes", state: "done" },
      { text: "Drafting comparison table and cost estimate", state: "now" }
    ]
  });
  renderChat();
  setTimeout(() => {
    chatMessages.push({
      role: "agent", model: "gpt-6-sol-wm",
      text: "Deep Research finished — 12 sources. Bottom line stays the same: Sol for daily coding, Astra for long refactors. I saved the full brief to Work so you can turn it into a doc."
    });
    renderChat();
  }, 700);
}

function sendChat() {
  const input = $("#chatInput");
  const text = input.value.trim();
  if (!text) return;
  chatIsEmpty = false;
  chatMessages.push({ role: "user", text });
  input.value = "";
  renderChat();
  setTimeout(() => {
    if (deepResearchOn) {
      appendResearchProgress();
    } else {
      chatMessages.push({
        role: "agent", model: $("#chatModelSelect").value,
        text: "(Mock reply — no backend connected.) Noted. In the real ChatGPT app this would get an answer from the selected model; here the UI just records your message locally."
      });
      renderChat();
    }
  }, 700);
}

/* ================= Work view ================= */
function renderWork() {
  const body = $("#workBody");
  const d = WORK_DELIVERABLES.find((x) => x.id === workDeliverable);
  let detailHTML = "";
  if (d.detailTable) {
    detailHTML = '<table><tr>' + d.detailTable[0].map((h) => "<th>" + esc(h) + "</th>").join("") + "</tr>" +
      d.detailTable.slice(1).map((r) => "<tr>" + r.map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>").join("") +
      "</table><div class=\"dd-body\">" + esc(d.detail) + "</div>";
  } else {
    detailHTML = '<div class="dd-body">' + esc(d.detail) + "</div>";
  }
  body.innerHTML =
    '<div class="banner-1p"><span class="lock-ico"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></span>' +
    "<span>" + esc(t("work.banner")) + "</span></div>" +
    '<div class="work-section"><h2>' + esc(t("work.briefH")) + "</h2>" +
    "<p>Three weeks of hands-on testing, six assistants, 40 agentic tasks — multi-file edits, test repair, PR review. Sources: vendor docs, model cards, and our own runs in Codex (Local and Cloud).</p>" +
    "<ul class=\"findings\">" +
    "<li><b>Sol wins on speed:</b> median task done in 6 min, lowest cost per completed task.</li>" +
    "<li><b>Astra wins on long tasks:</b> refactors over 30 min finished without losing context.</li>" +
    "<li><b>Shared quota changes the math:</b> since December, ChatGPT and Codex draw from one pool — Instant chats don't count.</li>" +
    "</ul></div>" +
    '<div class="work-section"><h2>' + esc(t("work.deliverH")) + "</h2></div>" +
    '<div class="deliver-grid">' +
    WORK_DELIVERABLES.map((x) =>
      '<button class="deliver-card' + (x.id === workDeliverable ? " active" : "") + '" data-deliver="' + x.id + '">' +
      '<span class="deliver-ico ' + x.ico + '">' + esc(x.icoText) + "</span>" +
      '<span><span class="deliver-title">' + esc(x.title) + '</span><span class="deliver-meta" style="display:block">' + esc(x.meta) + "</span></span></button>"
    ).join("") + "</div>" +
    '<div class="deliver-detail"><div class="dd-head">' + esc(d.detailTitle) + '<span class="dd-tag">' + esc(d.detailTag) + "</span></div>" + detailHTML + "</div>" +
    '<div class="browser-pane" id="workBrowser" style="' + (browserOpen ? "" : "display:none") + '">' +
    '<div class="browser-bar"><span class="browser-url">vendor.example/pricing — built-in browser (separate from your system browser)</span>' +
    '<button class="btn" id="browserClose">' + esc(t("cust.close")) + "</button></div>" +
    '<div class="browser-body"><h3>Vendor pricing — December 2026</h3>' +
    "<p>SubQ Savant 1.4 — $0.10 / 1M input, $0.50 / 1M output. MiniMax M4 — $0.80 / $3.10. Z.ai GLM 5.4 — $1.40 / $4.40. (Mock page — the built-in browser renders real pages in the desktop app; here it is sample text.)</p>" +
    "<p>Work can read pages you open here and cite them in the brief, with your permission.</p></div></div>";
  body.querySelectorAll("[data-deliver]").forEach((card) =>
    card.addEventListener("click", () => { workDeliverable = card.dataset.deliver; renderWork(); }));
  const closeBtn = $("#browserClose");
  if (closeBtn) closeBtn.addEventListener("click", () => { browserOpen = false; renderWork(); });
  body.scrollTop = 0;
}

function sendWork() {
  const input = $("#workInput");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  const body = $("#workBody");
  const note = document.createElement("div");
  note.className = "work-section";
  note.innerHTML = '<p class="tool-note">You: ' + esc(text) + ' — (Mock reply — no backend connected.) Work would revise the brief or a deliverable here; the note is recorded locally only.</p>';
  body.appendChild(note);
  body.scrollTop = body.scrollHeight;
}

/* ================= Codex: diff / thread / panel ================= */
function diffLinesHTML(lines, startOld, startNew) {
  let oldNo = startOld || 1;
  let newNo = startNew || 1;
  return lines.map((l) => {
    let o = "", n = "", sign = " ";
    if (l.t === "add") { n = String(newNo++); sign = "+"; }
    else if (l.t === "del") { o = String(oldNo++); sign = "−"; }
    else { o = String(oldNo++); n = String(newNo++); }
    return '<div class="diff-line ' + (l.t === "add" ? "add" : l.t === "del" ? "del" : "ctx") + '">' +
      '<span class="ln">' + o + '</span><span class="ln">' + n + '</span>' +
      '<span class="sign">' + sign + '</span><span class="code">' + esc(l.s) + "</span></div>";
  }).join("");
}

function renderThreadList(filter) {
  const list = $("#recentList");
  if (!list) return;
  const q = (filter || "").toLowerCase();
  list.innerHTML = "";
  const items = MOCK.threads.filter((t) =>
    t.project === currentRepo &&
    (!q || t.title.toLowerCase().includes(q) || t.project.toLowerCase().includes(q)));
  if (recentSort === "manual") items.sort((a, b) => a.title.localeCompare(b.title));
  if (!items.length) {
    list.innerHTML = '<li><span class="t-col"><span class="t-title">' + esc(t("misc.noThreads", { repo: currentRepo })) + "</span>" +
      '<span class="t-meta">' + esc(t("misc.startNew")) + "</span></span></li>";
    return;
  }
  items.forEach((t) => {
    const li = document.createElement("li");
    if (t.id === currentThread.id && !showingEmpty) li.className = "active";
    li.innerHTML =
      '<span class="status-dot ' + t.status + '"></span>' +
      '<span class="t-col"><span class="t-title">' + esc(t.title) + '</span>' +
      '<span class="t-meta">' + esc(t.statusLabel) + ' · ' + esc(t.project) + ' · ' + esc(t.time) + "</span></span>";
    li.addEventListener("click", () => {
      currentThread = t;
      showingEmpty = false;
      $$(".sb-thread").forEach((el) => el.classList.remove("active"));
      renderAllCodex();
    });
    list.appendChild(li);
  });
}

function renderThread() {
  $("#threadTitle").textContent = showingEmpty ? "New thread" : currentThread.title;
  $("#crumbProject").textContent = currentThread.project;
  $("#crumbBranch").textContent = currentThread.branch;
  $("#chipProject").textContent = currentThread.project;
  $("#chipBranch").textContent = currentThread.branch;
  $("#statusBranch").textContent = currentThread.branch;
  const pill = $("#headStatus");
  pill.className = "status-pill " + currentThread.status;
  pill.innerHTML = '<span class="pulse-dot"></span>' + esc(currentThread.statusLabel);
  $("#statusTokens").textContent = currentThread.tokens;
  $("#emptyState").classList.toggle("hidden", !showingEmpty);
  $("#threadBody").classList.toggle("hidden", showingEmpty);
  if (showingEmpty) return;

  const body = $("#threadBody");
  body.innerHTML = "";
  currentThread.messages.forEach((m) => {
    const div = document.createElement("div");
    div.className = "msg";
    if (m.role === "user") {
      div.innerHTML =
        '<div class="msg-role"><span class="who">You</span>' + (m.time ? '<span class="msg-time">' + esc(m.time) + "</span>" : "") + "</div>" +
        '<div class="msg-text">' + esc(m.text) + "</div>";
    } else if (m.role === "agent") {
      div.innerHTML =
        '<div class="msg-role"><span class="who">Codex</span><span class="model">' + esc($("#modelSelect").value) + "</span>" +
        (m.time ? '<span class="msg-time">' + esc(m.time) + "</span>" : "") + "</div>" +
        '<div class="msg-text">' + esc(m.text) + "</div>";
    } else if (m.role === "plan") {
      const done = m.steps.filter((s) => s.state === "done").length;
      div.innerHTML =
        '<div class="plan"><div class="plan-head"><div class="plan-title">' + esc(t("thread.plan")) + "</div>" +
        '<div class="plan-progress">' + done + "/" + m.steps.length + " " + esc(t("misc.done")) + "</div></div><ul>" +
        m.steps.map((s) =>
          '<li class="' + s.state + '"><span class="plan-check">' + (s.state === "done" ? "✓" : "") + '</span><span class="plan-text">' + esc(s.text) + "</span></li>"
        ).join("") + "</ul></div>";
    } else if (m.role === "tool") {
      div.innerHTML =
        '<div class="tool-call"><div class="tool-head"><span class="tool-ico">' + (ICONS[m.icon] || ICONS.term) + '</span>' +
        '<span class="tool-name">' + esc(m.name) + '</span><span class="tool-cmd">' + esc(m.cmd) + '</span>' +
        '<span class="tool-status"><span class="ok">✓</span> ' + esc(m.status) + '</span></div>' +
        '<div class="tool-out">' + esc(m.output) + "</div></div>";
    } else if (m.role === "diff") {
      if (editingDiff === m) {
        const added = m.lines.filter((l) => l.t === "add").map((l) => l.s.replace(/^\+/, "")).join("\n");
        div.innerHTML =
          '<div class="diff-inline"><div class="diff-file"><span class="file-ico">' + ICONS.file + "</span>" + esc(m.file) +
          '<span class="chg">' + esc(t("thread.editingAdded")) + "</span></div>" +
          '<div class="diff-edit"><textarea id="diffEditArea">' + esc(added) + "</textarea></div>" +
          '<div class="diff-edit-btns"><button class="btn primary" data-diff-save>' + esc(t("thread.saveEdit")) + "</button>" +
          '<button class="btn" data-diff-cancel>' + esc(t("thread.cancel")) + "</button>" +
          '<span class="note" style="align-self:center; font-size:12px; color:var(--text-3)">' + esc(t("thread.localOnly")) + "</span></div></div>";
        div.querySelector("[data-diff-save]").addEventListener("click", () => {
          const text = div.querySelector("#diffEditArea").value;
          const newAdds = text.split("\n").map((s) => ({ t: "add", s: "+" + s }));
          const ctxLines = m.lines.filter((l) => l.t !== "add");
          const merged = [];
          let ai = 0;
          m.lines.forEach((l) => {
            if (l.t === "add") { if (ai < newAdds.length) merged.push(newAdds[ai++]); }
            else merged.push(l);
          });
          while (ai < newAdds.length) merged.push(newAdds[ai++]);
          m.lines = merged;
          m.add = newAdds.length;
          editingDiff = null;
          renderThread();
          renderRightPanel();
        });
        div.querySelector("[data-diff-cancel]").addEventListener("click", () => {
          editingDiff = null;
          renderThread();
        });
      } else {
        div.innerHTML =
          '<div class="diff-inline"><div class="diff-file"><span class="file-ico">' + ICONS.file + "</span>" + esc(m.file) +
          '<span class="chg"><span class="a">+' + m.add + "</span> " + (m.del ? '<span class="d">−' + m.del + "</span>" : "") + "</span>" +
          '<button class="diff-edit-btn" data-diff-edit>' + esc(t("thread.editInline")) + "</button></div>" +
          diffLinesHTML(m.lines, m.startOld, m.startNew) + "</div>";
        div.querySelector("[data-diff-edit]").addEventListener("click", () => {
          editingDiff = m;
          renderThread();
        });
      }
    } else if (m.role === "approval") {
      div.innerHTML =
        '<div class="approval"><div class="approval-title"><span class="warn-ico"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 3 22 20H2L12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 10v4.5M12 17.5v.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>' + esc(t("thread.approvalTitle")) + '</div><p>' +
        esc(m.text) + '</p><div class="row"><button class="btn primary" data-approve>' +
        esc(t("thread.approve")) + '</button><button class="btn" data-deny>' + esc(t("thread.deny")) + '</button>' +
        '<span class="note">' + esc(t("thread.approvalNote")) + "</span></div></div>";
      div.querySelector("[data-approve]").addEventListener("click", (e) => {
        const card = e.target.closest(".approval");
        card.querySelector("p").textContent = t("thread.approved");
        e.target.disabled = true;
        card.querySelector("[data-deny]").disabled = true;
      });
      div.querySelector("[data-deny]").addEventListener("click", (e) => {
        e.target.closest(".approval").querySelector("p").textContent = t("thread.denied");
      });
    }
    body.appendChild(div);
  });
  body.scrollTop = body.scrollHeight;
}

function renderRightPanel() {
  const diff = $("#panel-diff");
  const n = currentThread.diffFiles.length;
  $("#diffCount").textContent = n ? n + " " + (n === 1 ? t("panel.fileChanged") : t("panel.filesChanged")) : t("panel.noChanges");
  $("#footChanges").innerHTML = n
    ? '<span class="a">+' + currentThread.diffAdd + "</span> <span class=\"d\">−" + currentThread.diffDel + "</span>"
    : t("panel.noChanges");
  diff.innerHTML = n
    ? currentThread.diffFiles.map((f, i) =>
        '<div class="diff-file-row' + (i === 0 ? " active" : "") + '"><span class="f-status ' + f.status.toLowerCase() + '">' + esc(f.status) + "</span>" +
        '<span class="f-name">' + esc(f.file) + '</span><span class="chg"><span class="a">+' + f.add + "</span> <span class=\"d\">−" + f.del + "</span></span></div>"
      ).join("") +
      currentThread.messages.filter((m) => m.role === "diff").map((m) =>
        '<div class="diff-hunk"><div class="diff-file"><span class="file-ico">' + ICONS.file + "</span>" + esc(m.file) + "</div>" +
        diffLinesHTML(m.lines.slice(0, 12), m.startOld, m.startNew) + "</div>"
      ).join("")
    : '<p class="empty-note">' + esc(t("panel.noChangesNote")) + "</p>";
  $("#panel-terminal").innerHTML = '<div class="term-body">' + currentThread.terminal + "</div>";
  $("#panel-review").innerHTML =
    '<div class="review-head">' + esc(t("panel.reviewLastTurn")) + esc(currentThread.title) + "</div>" +
    currentThread.review.map((r) =>
      '<div class="review-item"><span class="sev ' + r.cls + '">' + esc(r.sev) + "</span><span class=\"r-text\">" + esc(r.text) +
      (r.file ? '<span class="r-file">' + esc(r.file) + "</span>" : "") + "</span></div>"
    ).join("");
  $("#panel-pr").innerHTML =
    '<div class="review-head">' + esc(t("panel.prReview")) + "</div>" +
    '<div class="pr-item"><div class="pr-title">' + esc(PR_DATA.title) + '</div><div class="pr-meta">' + esc(PR_DATA.meta) + "</div></div>" +
    PR_DATA.comments.map((c) =>
      '<div class="pr-comment"><span class="sev ' + c.cls + '">' + esc(c.sev) + "</span><span class=\"r-text\"><b style=\"color:var(--text)\">" + esc(c.who) + "</b> — " + esc(c.text) +
      '<span class="r-file">' + esc(c.file) + "</span></span></div>"
    ).join("") +
    '<div class="pr-actions"><button class="btn primary" data-pr-approve>' + esc(t("thread.approve")) + "</button>" +
    '<button class="btn" data-pr-changes>' + esc(t("pr.requestChanges")) + "</button></div>" +
    (prDecision ? '<div class="pr-status">' + esc(prDecision) + "</div>" : "");
  const ap = $("#panel-pr [data-pr-approve]");
  if (ap) ap.addEventListener("click", () => { prDecision = t("pr.approved"); renderRightPanel(); });
  const rc = $("#panel-pr [data-pr-changes]");
  if (rc) rc.addEventListener("click", () => { prDecision = t("pr.changesRequested"); renderRightPanel(); });
}

function renderAllCodex() {
  renderThreadList($("#threadSearch").value);
  renderThread();
  renderRightPanel();
}

/* ================= Screenshot sidebar (Codex, 2026-12-04) ================= */
/* Thread titles are mock data copied from the user's screenshot; like the
   MOCK threads they are data, not UI copy, so they are not translated. */
const SIDEBAR_THREADS = {
  "pin-migrate": { title: "*迁移脚本", project: "mlms", branch: "main" },
  "pin-anomaly": { title: "异常比对", project: "mlms", branch: "main" },
  "pin-expiry": { title: "那首页那个「近30过期」和「月度计划完成情况」", project: "mlms", branch: "main" },
  "vk-report": { title: "调研一下 github 上的 codex，输出一个报告", project: "vibekanban研究", branch: "main" },
  "vk-memory": { title: "codex 中的记忆是怎么存的？", project: "vibekanban研究", branch: "main" },
  "vk-compare": { title: "比对一下现在的 workbench 和 vibe-kanban 的区别", project: "vibekanban研究", branch: "main" },
  "vk-read": { title: "先阅读 vibe-kanban 的研究报告，看看是否需要调整", project: "vibekanban研究", branch: "main" }
};
function openSidebarThread(id) {
  const item = SIDEBAR_THREADS[id];
  if (!item) return;
  currentThread = {
    id, title: item.title, project: item.project, branch: item.branch,
    status: "ready", statusLabel: "Ready", time: "", tokens: "—",
    messages: [
      { role: "user", text: item.title },
      { role: "agent", text: "(Mock reply — no backend connected.) This is a sample thread from the sidebar mock data. In the real Codex app this would show the saved conversation; here the UI just opens the workbench for the selected title." }
    ],
    diffFiles: [],
    terminal: '<span class="prompt">➜ ' + esc(item.project) + '</span> git:(main) <span class="cursor"></span>',
    review: []
  };
  showingEmpty = false;
  $$(".sb-thread").forEach((el) => el.classList.toggle("active", el.dataset.thread === id));
  $$("#recentList li").forEach((el) => el.classList.remove("active"));
  renderAllCodex();
}
function filterSidebar(q) {
  const query = (q || "").toLowerCase();
  $$("#sideCodex .sb-thread, #sideCodex .sb-folder").forEach((row) => {
    const title = (row.dataset.title || "").toLowerCase();
    row.classList.toggle("hidden", !!query && !title.includes(query));
  });
  $$("#sideCodex .sb-children").forEach((c) => {
    c.classList.toggle("hidden", query ? false : c.dataset.collapsed === "true");
  });
}
function openPRPanel() {
  showApp("codex");
  document.querySelectorAll(".panel-tab").forEach((t) => t.classList.toggle("active", t.dataset.panel === "pr"));
  ["diff", "terminal", "review", "pr"].forEach((p) => $("#panel-" + p).classList.toggle("hidden", p !== "pr"));
  $("#diffSubtabs").classList.add("hidden");
  $("#panelFoot").classList.add("hidden");
  $("#app").classList.remove("panel-collapsed");
}
function moreMenuItems() {
  return [
    { label: t("more.projects"), onClick: () => showSimple("space") },
    { label: t("more.sites"), onClick: () => showSimple("sites") },
    { label: t("more.maps"), onClick: () => showSimple("sites") },
    { label: t("more.gpts"), onClick: () => showSimple("plugins") },
    { label: t("more.pullRequests"), onClick: openPRPanel }
  ];
}

/* ================= wiring ================= */
$("#threadSearch").addEventListener("input", (e) => {
  if (currentApp === "codex") { filterSidebar(e.target.value); renderThreadList(e.target.value); }
  else renderChatRecents();
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("#sideSearchRow").classList.remove("hidden");
    $("#threadSearch").focus();
  }
});

/* ---- screenshot sidebar: product switcher, filter, search ---- */
$("#productSwitcher").addEventListener("click", (e) => {
  buildMenu(e.currentTarget, [
    { label: "ChatGPT", selected: currentApp === "chatgpt", onClick: () => showApp("chatgpt") },
    { label: "Codex", selected: currentApp === "codex", onClick: () => showApp("codex") }
  ]);
});
$("#sideFilterBtn").addEventListener("click", (e) => {
  if (currentApp === "chatgpt") {
    buildMenu(e.currentTarget, [
      { label: t("filter.all"), selected: recentFilter === "all", onClick: () => { recentFilter = "all"; renderChatRecents(); } },
      { label: t("filter.chat"), selected: recentFilter === "chat", onClick: () => { recentFilter = "chat"; renderChatRecents(); } },
      { label: t("filter.work"), selected: recentFilter === "work", onClick: () => { recentFilter = "work"; renderChatRecents(); } },
      { sep: true },
      { label: t("sort.recent"), selected: recentSort === "recent", onClick: () => { recentSort = "recent"; renderChatRecents(); } },
      { label: t("sort.manual"), selected: recentSort === "manual", onClick: () => { recentSort = "manual"; renderChatRecents(); } }
    ]);
  } else {
    buildMenu(e.currentTarget, [
      { label: t("sort.recent"), selected: recentSort === "recent", onClick: () => { recentSort = "recent"; renderThreadList($("#threadSearch").value); } },
      { label: t("sort.manual"), selected: recentSort === "manual", onClick: () => { recentSort = "manual"; renderThreadList($("#threadSearch").value); } }
    ]);
  }
});
$("#sideSearchBtn").addEventListener("click", () => {
  const row = $("#sideSearchRow");
  const hidden = row.classList.toggle("hidden");
  if (!hidden) { $("#threadSearch").focus(); return; }
  $("#threadSearch").value = "";
  filterSidebar("");
  if (currentApp === "codex") renderThreadList("");
  else renderChatRecents();
});

/* ---- screenshot sidebar: folders, threads, recents ---- */
$$("#sideCodex [data-folder-toggle]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const kids = document.querySelector('[data-children="' + btn.dataset.folderToggle + '"]');
    if (kids) kids.classList.toggle("hidden");
    btn.closest(".sb-group").classList.toggle("open");
  }));
$$("#sideCodex .sb-thread").forEach((row) =>
  row.addEventListener("click", () => openSidebarThread(row.dataset.thread)));
$("#recentToggle").addEventListener("click", () => {
  const list = $("#recentList");
  const hidden = list.classList.toggle("hidden");
  $("#recentToggle").classList.toggle("open", !hidden);
  if (!hidden) renderThreadList($("#threadSearch").value);
});

/* ---- icon rail ---- */
$("#railHome").addEventListener("click", () => {
  showApp("chatgpt", false);
  showChatMode("chat");
  chatIsEmpty = true;
  renderChat();
});
$("#railFiles").addEventListener("click", () => { showApp("chatgpt", false); showSimple("space"); });
$("#railCalendar").addEventListener("click", () => { showApp("chatgpt", false); showSimple("scheduled"); });
$("#railExplore").addEventListener("click", (e) => {
  buildMenu(e.currentTarget, EXPLORE_TOOLS.map((tool) => ({
    label: tool.labelKey ? t(tool.labelKey) : tool.label,
    onClick: () => openTool(tool)
  })));
});
$("#railMore").addEventListener("click", (e) => buildMenu(e.currentTarget, moreMenuItems()));
$("#railImages").addEventListener("click", () => {
  showApp("chatgpt", false);
  showChatMode("chat");
  chatIsEmpty = false;
  chatMessages.push({ role: "agent", model: $("#chatModelSelect").value, text: "Image tool: describe the picture you want in the box below (Images 2.6)." });
  renderChat();
  $("#chatInput").focus();
});
$("#railDots").addEventListener("click", () => { showApp("chatgpt", false); showSimple("dots"); });
$("#railAvatar").addEventListener("click", (e) => {
  buildMenu(e.currentTarget, [
    { header: t("theme.label") },
    { label: t("theme.light"), selected: themeMode === "light", onClick: () => setTheme("light") },
    { label: t("theme.dark"), selected: themeMode === "dark", onClick: () => setTheme("dark") },
    { label: t("theme.system"), selected: themeMode === "system", onClick: () => setTheme("system") },
    { sep: true },
    { header: t("lang.label") },
    ...SUPPORTED_LANGS.map((l) => ({ label: l.name, selected: l.code === currentLang, onClick: () => setLang(l.code) })),
    { sep: true },
    { label: t("nav.customize"), onClick: openCustomize }
  ]);
});

/* ---- back / forward arrows (centre top bar) ---- */
$$("[data-nav]").forEach((b) =>
  b.addEventListener("click", () => {
    if (b.dataset.nav === "back" && histIndex > 0) { histIndex--; viewHistory[histIndex].run(); updateHistButtons(); }
    if (b.dataset.nav === "forward" && histIndex < viewHistory.length - 1) { histIndex++; viewHistory[histIndex].run(); updateHistButtons(); }
  }));

$$("#chatWorkSeg .mode-btn, #workChatSeg .mode-btn").forEach((btn) =>
  btn.addEventListener("click", () => showChatMode(btn.dataset.cw)));

$("#navNewChat").addEventListener("click", (e) => {
  setActiveNav("#sideChatGPT .nav-item", e.currentTarget);
  showChatMode("chat");
  chatIsEmpty = true;
  renderChat();
  $("#chatInput").focus();
});
$("#navNewWork").addEventListener("click", (e) => {
  setActiveNav("#sideChatGPT .nav-item", e.currentTarget);
  showChatMode("work");
  $("#workInput").focus();
});
$$("#sideChatGPT .project").forEach((li) =>
  li.addEventListener("click", () => {
    setActiveNav("#sideChatGPT .project", li);
    showSimple("space");
  }));

$("#navNewCodex").addEventListener("click", () => {
  showingEmpty = true;
  $$(".sb-thread").forEach((el) => el.classList.remove("active"));
  $$("#recentList li").forEach((el) => el.classList.remove("active"));
  renderAllCodex();
  $("#composerInput").focus();
});
$("#navDot").addEventListener("click", (e) => {
  setActiveNav("#sideCodex .nav-item", e.currentTarget);
  showApp("chatgpt", false);
  showSimple("dots");
});

/* Codex repo switching (multi-repo) */
$("#repoSelect").addEventListener("change", (e) => {
  currentRepo = e.target.value;
  const first = MOCK.threads.find((t) => t.project === currentRepo);
  if (first) { currentThread = first; showingEmpty = false; }
  else { showingEmpty = true; }
  renderAllCodex();
});

/* right panel tabs */
document.querySelectorAll(".panel-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".panel-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    ["diff", "terminal", "review", "pr"].forEach((p) => {
      $("#panel-" + p).classList.toggle("hidden", p !== tab.dataset.panel);
    });
    $("#diffSubtabs").classList.toggle("hidden", tab.dataset.panel !== "diff");
    $("#panelFoot").classList.toggle("hidden", tab.dataset.panel !== "diff");
  });
});
document.querySelectorAll(".subtab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".subtab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
  });
});
document.querySelectorAll("#modeSeg .mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#modeSeg .mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
    $("#chipMode").textContent = currentMode;
    $("#statusMode").textContent = currentMode;
  });
});

$("#collapseBtn").addEventListener("click", () => document.getElementById("app").classList.toggle("side-collapsed"));
$("#panelClose").addEventListener("click", () => document.getElementById("app").classList.toggle("panel-collapsed"));
$("#panelToggle").addEventListener("click", () => document.getElementById("app").classList.toggle("panel-collapsed"));

document.querySelectorAll("#viewCodex .suggest-card").forEach((card) => {
  card.addEventListener("click", () => {
    $("#composerInput").value = card.dataset.prompt;
    $("#composerInput").focus();
  });
});

$("#approveToggle").addEventListener("click", () => {
  approveOn = !approveOn;
  updateApproveToggle();
});

function syncPickers() {
  const model = $("#modelSelect").value;
  const effort = $("#effortSelect").value;
  $("#chipModel").textContent = model + " · " + effort;
  $("#footModel").textContent = model;
  $("#chipSandbox").textContent = $("#sandboxSelect").value;
}
["modelSelect", "effortSelect", "sandboxSelect"].forEach((id) => {
  $("#" + id).addEventListener("change", syncPickers);
});
$("#chatModelSelect").addEventListener("change", () => {
  if (currentChatMode === "chat") { $("#statusMode").textContent = "Chat · " + $("#chatModelSelect").value; }
});
$("#workModelSelect").addEventListener("change", () => {
  if (currentChatMode === "work") { $("#statusMode").textContent = "Work · " + $("#workModelSelect").value; }
});

$("#deepResearchBtn").addEventListener("click", () => {
  deepResearchOn = !deepResearchOn;
  updateDeepResearchBtn();
});
$$("[data-chat-tool]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const kind = btn.dataset.chatTool;
    const note = kind === "image"
      ? "Image tool: describe the picture you want in the box below (Images 2.6)."
      : kind === "voice"
        ? "Voice: hold to talk — GPT-Live voice answers in this window. (Mock — no microphone is used.)"
        : "Attach: pick a file to add to the conversation. (Mock — nothing is uploaded.)";
    chatMessages.push({ role: "agent", model: $("#chatModelSelect").value, text: note });
    renderChat();
  }));
$("#browserBtn").addEventListener("click", () => { browserOpen = !browserOpen; renderWork(); });

function sendCodex() {
  const input = $("#composerInput");
  const text = input.value.trim();
  if (!text) return;
  if (showingEmpty) {
    showingEmpty = false;
    currentThread.messages.push({ role: "user", text });
    input.value = "";
    renderAllCodex();
  } else {
    currentThread.messages.push({ role: "user", text });
    input.value = "";
    renderThread();
  }
  setTimeout(() => {
    currentThread.messages.push({
      role: "agent",
      text: "(Mock reply — no backend connected.) Noted. In the real Codex app this would start an agent run; here the UI just records your message locally."
    });
    renderThread();
  }, 700);
}
$("#sendBtn").addEventListener("click", sendCodex);
$("#composerInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendCodex(); }
});
$("#chatSendBtn").addEventListener("click", sendChat);
$("#chatInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(); }
});
$("#workSendBtn").addEventListener("click", sendWork);
$("#workInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendWork(); }
});

/* ================= sidebar: Projects hover actions, "…" menu, Customize ================= */
$("#projectsToggle").addEventListener("click", (e) => {
  const hidden = $("#chatProjects").classList.toggle("hidden");
  e.currentTarget.textContent = hidden ? "▸" : "▾";
});
$("#projectsNewBtn").addEventListener("click", () => {
  const li = document.createElement("li");
  li.className = "project";
  li.innerHTML = '<span class="folder">▸</span> Untitled project';
  li.addEventListener("click", () => showSimple("space"));
  $("#chatProjects").appendChild(li);
});
$("#projectsMoreBtn").addEventListener("click", (e) => {
  buildMenu(e.currentTarget, moreMenuItems());
});
$("#customizeClose").addEventListener("click", closeCustomize);
$("#customizeOverlay").addEventListener("click", (e) => { if (e.target.id === "customizeOverlay") closeCustomize(); });

/* ================= init ================= */
initLang();
initTheme();
syncPickers();
renderChatRecents();
renderChat();
renderWork();
showingEmpty = true;
renderAllCodex();
showApp("codex");
applyI18n();
