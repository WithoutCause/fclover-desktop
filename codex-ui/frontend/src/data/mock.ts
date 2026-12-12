import type { I18nKey } from "../i18n";

/* All mock data for the UI-only replica, in one typed module.
   No network, no backend: everything rendered is hard-coded here.
   Model display names are the verified ones from the 2026-12-04/05
   logged-in screenshots (guide §12/§15) and the 2026-12-05 live Mac
   comparison (round 8): the Chat picker lists GPT-6.2 / GPT-6 /
   GPT-5.6 ("Leaving on December 23"); the Codex picker lists the
   Default preset plus the Sol/Astra/Terra/Luna variants (see
   CODEX_MODELS). Codex defaults to "GPT-6.1 Sol" at High effort on
   the user's Mac, Work to "GPT-6.1 Sol Light".
   Thread titles, file names, diffs and terminal output are invented
   sample content, as in previous rounds — except the vk-report
   thread, whose diff summary mirrors the live Mac thread. */

export type BaseModel = "GPT-6.2" | "GPT-6" | "GPT-5.6";

export interface ModelOption {
  id: BaseModel;
  label: string;
  leaving?: boolean;
}

/* Verified by logged-in-07b-model-picker.png: the Chat-mode picker lists
   GPT-6.2 / GPT-6 / GPT-5.6 ("Leaving on December 23"). The Work picker
   keeps this short list (its own list was not captured live). */
export const MODELS: ModelOption[] = [
  { id: "GPT-6.2", label: "GPT-6.2" },
  { id: "GPT-6", label: "GPT-6" },
  { id: "GPT-5.6", label: "GPT-5.6", leaving: true }
];

/* Round 8 (Mac, 2026-12-05, mac_model_picker.jpg): the Codex picker is
   NOT the short list — it is a two-level menu whose model list holds the
   "Default" preset (recommended set of models) plus these variants, in
   this order. On the user's Mac GPT-6.1 Sol is checked; on the fresh VM
   account Default is checked and the composer reads "GPT-6.2 Sol Light".
   The list scrolls; anything below GPT-5.6 Luna is unverified. */
export type CodexModelId =
  | "Default"
  | "GPT-6.2 Sol" | "GPT-6.2 Astra" | "GPT-6.1 Terra" | "GPT-6.1 Sol"
  | "GPT-6 Astra" | "GPT-6 Sol" | "GPT-6 Luna" | "GPT-5.6 Luna";

export const CODEX_MODELS: { id: CodexModelId; sub?: "defaultSet" }[] = [
  { id: "Default", sub: "defaultSet" },
  { id: "GPT-6.2 Sol" },
  { id: "GPT-6.2 Astra" },
  { id: "GPT-6.1 Terra" },
  { id: "GPT-6.1 Sol" },
  { id: "GPT-6 Astra" },
  { id: "GPT-6 Sol" },
  { id: "GPT-6 Luna" },
  { id: "GPT-5.6 Luna" }
];

/* The "Default" preset resolves to this model + Light effort, as seen on
   the fresh VM account (composer "GPT-6.2 Sol Light", Default checked). */
export const CODEX_DEFAULT_RESOLVED: { model: string; effort: string } = {
  model: "GPT-6.2 Sol",
  effort: "Low"
};

/* Reasoning-effort levels. The composer button shows "{model} {effort}",
   e.g. "GPT-6.2 Sol Light" (VM, fresh) / "GPT-6.1 Sol 高" (Mac).
   Display labels live in i18n as effort.low/medium/high/max. */
export const EFFORTS = ["Low", "Medium", "High", "Max"];
export const EFFORT_KEYS = ["effort.low", "effort.medium", "effort.high", "effort.max"] as const;

/* Composer label per view for each picked base model. The "Sol Light"
   suffix is only verified for GPT-6.2 in Codex (logged-in-03) and
   GPT-6.1 in Work (logged-in-05/08); other picks show the base name. */
export const MODEL_LABELS: Record<BaseModel, { chat: string; codex: string; work: string }> = {
  "GPT-6.2": { chat: "GPT-6.2", codex: "GPT-6.2 Sol Light", work: "GPT-6.2" },
  "GPT-6": { chat: "GPT-6", codex: "GPT-6", work: "GPT-6" },
  "GPT-5.6": { chat: "GPT-5.6", codex: "GPT-5.6", work: "GPT-5.6" }
};

/* Round 8: the mock account mirrors the user's Mac — Codex selection is
   GPT-6.1 Sol at High effort (empty-state composer "GPT-6.1 Sol 高").
   Work keeps "GPT-6.1 Sol Light" (logged-in-05/08). */
export const CODEX_DEFAULT_MODEL = "GPT-6.1 Sol";
export const CODEX_DEFAULT_EFFORT = "High";
export const WORK_DEFAULT_MODEL = "GPT-6.1 Sol Light";
export const CHAT_DEFAULT_MODEL: BaseModel = "GPT-6.2";

/* Voice is Chinese + English only (user scope, 2026-12-05). */
export const VOICE_LANGS: { code: "zh" | "en"; label: string }[] = [
  { code: "zh", label: "中文" },
  { code: "en", label: "English" }
];

/* ================= ChatGPT recents (Chat + Work mixed) ================= */
/* Round 9 (Mac mac_command_palette_chat.jpg): the Chat palette's chat
   rows are the user's real recent threads. Titles are mock data copied
   from the Mac screenshot; like the sidebar threads they are data, not
   UI copy, so they are not translated. */
export interface ChatRecent {
  id: string;
  title: string;
  kind: "chat" | "work";
  pinned: boolean;
  time: string;
  model: string;
}

export const CHAT_RECENTS: ChatRecent[] = [
  { id: "c1", title: "打开文件夹交流", kind: "chat", pinned: false, time: "Today · 21:40", model: "GPT-6.2" },
  { id: "c2", title: "打招呼交流", kind: "chat", pinned: false, time: "Today · 20:14", model: "GPT-6.2" },
  { id: "c3", title: "技术方案咨询", kind: "chat", pinned: false, time: "Today · 18:03", model: "GPT-6.2" },
  { id: "c4", title: "问候交流", kind: "chat", pinned: false, time: "Yesterday", model: "GPT-6.2" },
  { id: "c5", title: "分析销售报告", kind: "chat", pinned: false, time: "Yesterday", model: "GPT-5.6" }
];

/* Round 9 (Mac mac_chat_home.jpg): the two recent-task rows under the
   Chat home composer. Same source as CHAT_RECENTS (mock data). */
export const HOME_RECENTS: { id: string; title: string; kind: "chat" | "work" }[] = [
  { id: "home-osqc", title: "制定 OSQC 实时语音落表地计划", kind: "chat" },
  { id: "home-weekly", title: "每周一汇总云原生基础设施的重要更新、安全公告及升级兼容性变化", kind: "work" }
];

/* Round 9 (Mac mac_command_palette_codex*.jpg): the Codex palette's
   "Recent files" section. Paths are the repo paths shown in the
   screenshots; the first three rows show no path. */
export const PALETTE_RECENT_FILES: { title: string; path: string }[] = [
  { title: "android-ai-preview-template.zip", path: "" },
  { title: "从一句“开发一个地府管理系统”到可运行软件：Codex 的端到端工作机制研究", path: "" },
  { title: "合格证衔接表_号型独立交互方案.html", path: "" },
  { title: "config.go", path: "codex-go/internal/config" },
  { title: "write.go", path: "codex-go/internal/config" },
  { title: "compact.go", path: "codex-go/internal/engine" },
  { title: "remote_compaction.go", path: "codex-go/internal/engine" },
  { title: "compaction.go", path: "codex-go/internal/provider" },
  { title: "provider.go", path: "codex-go/internal/provider" },
  { title: "compare-remote-compaction.py", path: "codex-go/scripts" },
  { title: "原版验收清单.csv", path: "codex-go/docs" },
  { title: "README.md", path: "codex-go" },
  { title: "复刻路线.md", path: "codex-go/docs" }
];

/* Round 9 (Mac mac_chat_thread.jpg / mac_codex_thread.jpg): sample
   content for the right outputs/changes panel. The changes line and the
   clipboard source names are copied from the Mac screenshots. */
export const PANEL_MOCK = {
  changesLine: { project: "mlms", branch: "main", add: 2002, del: 25 },
  chatSources: [
    "codex-clipboard-45cfd0f-0d2b-47",
    "codex-clipboard-42257f3-457d-4c",
    "codex-clipboard-b7f98c5-279b-47"
  ],
  codexSources: ["ChatGPT App Tools"],
  sideChat: ["进程多少了？"]
};

/* ================= Chat conversation ================= */
export interface IUCard {
  title: string;
  badge: string;
  cols: [string, string];
  rows: [string, string, string][];
  winCol: 1 | 2;
  bars: { label: string; val: string; pct: number; cls: string }[];
  note: string;
}

export type ChatMessage =
  | { id: string; role: "user"; time?: string; text: string }
  /* Round 9 (Mac mac_chat_thread.jpg): assistant turns carry a "Took
     X" duration label. Durations below are sample values. */
  | { id: string; role: "agent"; time?: string; model?: string; duration?: string; text: string; iu?: IUCard; image?: boolean }
  | { id: string; role: "research"; steps: { text: string; state: "done" | "now" | "todo" }[] };

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "m1", role: "user", time: "21:52",
    text: "GPT-6.2 和 GPT-6 做编码助手有什么区别？如果每天跑 2 小时，一个月大概用多少 token？"
  },
  {
    id: "m2", role: "agent", time: "21:52", model: "GPT-6.2", duration: "8m 2s",
    text: "简单说：GPT-6.2 是全能主力，GPT-6 是为长任务和深度推理调校的版本。两者都能跑 Codex，但分工不同：",
    iu: {
      title: "GPT-6.2 vs GPT-6 — coding agents",
      badge: "Intelligent UI",
      cols: ["GPT-6.2", "GPT-6"],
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
  { id: "m3", role: "user", time: "21:54", text: "把结论画成一张图给我" },
  {
    id: "m4", role: "agent", time: "21:54", model: "GPT-6.2", duration: "24m 34s",
    text: "画好了 — GPT-6.2 适合日常高频任务，GPT-6 适合长推理。图里是按每天 2 小时估算的月用量。",
    image: true
  }
];

/* NOTE (round 7): the old Chat-home suggestion cards were removed —
   logged-in-06 shows two recent-task rows instead (CHAT_RECENTS above). */

/* ================= Work view ================= */
export interface WorkDeliverable {
  id: string;
  ico: string;
  icoText: string;
  title: string;
  meta: string;
  detailTitle: string;
  detailTag: string;
  detailTable?: string[][];
  detail: string;
}

export const WORK_DELIVERABLES: WorkDeliverable[] = [
  {
    id: "doc", ico: "doc", icoText: "Doc", title: "Q4 coding-assistant brief",
    meta: "Document · 12 pages · Updated today",
    detailTitle: "Q4 coding-assistant brief — Document",
    detailTag: "Doc · 12 pages",
    detail: "Executive summary\n\nWe evaluated six coding assistants on agentic tasks (multi-file edits, test repair, PR review) over three weeks. GPT-6 led on long-horizon refactors; GPT-6.2 was fastest for day-to-day iteration and cheapest per completed task.\n\nRecommendation: GPT-6.2 as the daily default, GPT-6 for refactors, reviews and anything over ~30 minutes of agent work."
  },
  {
    id: "sheet", ico: "sheet", icoText: "XLS", title: "Vendor pricing comparison",
    meta: "Spreadsheet · 6 vendors · Updated today",
    detailTitle: "Vendor pricing comparison — Spreadsheet",
    detailTag: "Sheet · 6 rows",
    detailTable: [
      ["Vendor", "Model", "Input / 1M", "Output / 1M"],
      ["OpenAI", "GPT-6.2", "$1.20", "$6.00"],
      ["OpenAI", "GPT-6", "$2.00", "$10.00"],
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
    detail: "1.  Why we re-evaluated (shared quota changes the math)\n2.  Method — 3 weeks, 6 assistants, 40 tasks\n3.  GPT-6.2 vs GPT-6 — where each one wins\n4.  Cost per completed task\n5.  Recommendation & rollout plan"
  },
  {
    id: "site", ico: "site", icoText: "Site", title: "Interactive comparison site",
    meta: "Site · Published · 214 views",
    detailTitle: "Interactive comparison site — Site",
    detailTag: "Site · Published",
    detail: "A one-page interactive site built from the brief: model picker, cost calculator and the full comparison table. Published to your workspace Sites; link is shareable inside the org.\n\nPreview: hero + comparison table + calculator. (Mock preview — the real site opens in the built-in browser.)"
  }
];

/* ================= Codex threads ================= */
export type DiffLineType = "ctx" | "add" | "del";

export type ThreadMessage =
  | { id: string; role: "user"; time?: string; text: string }
  | { id: string; role: "agent"; time?: string; text: string }
  | { id: string; role: "plan"; steps: { text: string; state: "done" | "now" | "todo" }[] }
  | { id: string; role: "tool"; name: string; icon: "term" | "file" | "edit"; cmd: string; status: string; output: string }
  | { id: string; role: "diff"; file: string; status: string; add: number; del: number; startOld: number; startNew: number; lines: { t: DiffLineType; s: string }[] }
  | { id: string; role: "approval"; text: string; state: "approved" | "denied" | null }
  /* Round 8 (Mac mac_codex_thread.jpg): a one-line notice inside the
     thread flow — context compression, or the usage-limit line. */
  | { id: string; role: "notice"; kind: "context" | "usage" }
  /* Round 9 (Mac mac_codex_thread.jpg): the "Target usage limited"
     card under the diff summary, with a countdown. `detail` is the
     truncated text visible in the screenshot. */
  | { id: string; role: "quota"; detail: string; countdown: string }
  /* Round 8 (Mac mac_codex_thread.jpg): the inline diff-summary card —
     "已编辑 N 个文件， +A −D", a file list, "再显示 N 个文件", and
     撤回 / 查看变更. `files` holds the first rows; `hidden` the rest. */
  | { id: string; role: "diffSummary"; add: number; del: number; totalFiles: number; hidden: number; files: { file: string; add: number; del: number }[] };

export interface CodexThread {
  id: string;
  title: string;
  project: string;
  branch: string;
  status: "running" | "ready" | "needs-input";
  statusLabel: string;
  time: string;
  tokens: string;
  /* Round 8: per-thread Codex model (variant id, e.g. "GPT-6.2 Sol").
     The thread composer and the agent-turn label show "{model} {effort}". */
  model: string;
  diffAdd: number;
  diffDel: number;
  messages: ThreadMessage[];
  diffFiles: { file: string; status: string; add: number; del: number }[];
  terminal: string;
  review: { sev: string; cls: string; text: string; file: string }[];
}

export const MOCK_THREADS: CodexThread[] = [
  {
    id: "t1",
    title: "Add rate limiting to /api/chat",
    project: "codex-ui",
    branch: "feat/rate-limit",
    status: "running",
    statusLabel: "Running",
    time: "2m ago",
    tokens: "12,480 tokens",
    model: "GPT-6.2 Sol",
    diffAdd: 101,
    diffDel: 1,
    messages: [
      { id: "t1m1", role: "user", time: "21:41", text: "Add rate limiting to the /api/chat endpoint. 100 requests per minute per API key, return 429 with a Retry-After header when exceeded. Add tests." },
      {
        id: "t1m2", role: "plan",
        steps: [
          { text: "Find the /api/chat handler and its auth middleware", state: "done" },
          { text: "Add a token-bucket limiter keyed by API key", state: "done" },
          { text: "Return 429 + Retry-After on overflow", state: "done" },
          { text: "Add unit + integration tests", state: "now" },
          { text: "Run pnpm test and fix failures", state: "todo" }
        ]
      },
      { id: "t1m3", role: "tool", name: "shell", icon: "term", cmd: "rg -n \"api/chat\" src --type ts", status: "done · 0.4s", output: "src/server/routes.ts:42  router.post(\"/api/chat\", auth, chatHandler)\nsrc/server/chat.ts:18  export async function chatHandler(req, res) {" },
      { id: "t1m4", role: "tool", name: "read", icon: "file", cmd: "src/server/chat.ts", status: "done", output: "18  export async function chatHandler(req, res) {\n19    const { messages } = req.body;\n20    const stream = await model.chat(messages);\n21    res.json({ stream });\n22  }" },
      { id: "t1m5", role: "tool", name: "edit", icon: "edit", cmd: "src/server/ratelimit.ts", status: "done", output: "Created src/server/ratelimit.ts (+38 lines)\nWired checkLimit into the chat route" },
      {
        id: "t1m6", role: "diff", file: "src/server/ratelimit.ts", status: "M", add: 38, del: 0, startOld: 1, startNew: 1,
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
      { id: "t1m7", role: "approval", text: "Codex wants to run `pnpm test` in the worktree. It can read files and run tests, but cannot touch files outside the workspace.", state: null },
      { id: "t1m8", role: "agent", time: "21:42", text: "Limiter is in place and wired into the chat route — over-limit requests now get a 429 with `Retry-After`. Writing the tests next, then I'll run the suite." }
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
    model: "GPT-6.1 Sol",
    diffAdd: 14,
    diffDel: 10,
    messages: [
      { id: "t2m1", role: "user", time: "20:15", text: "The auth tests fail about one time in five on CI. Find the race and fix it." },
      { id: "t2m2", role: "agent", time: "20:31", text: "Found it — the token refresh test shared a single in-memory store across parallel test files. I gave each file its own store and the suite is green 20/20 runs locally." },
      { id: "t2m3", role: "tool", name: "shell", icon: "term", cmd: "pnpm test src/auth --run-in-band", status: "done · 3.1s", output: "Test Files  3 passed (3)\n     Tests  27 passed (27)" }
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
    model: "GPT-6.2 Sol",
    diffAdd: 0,
    diffDel: 0,
    messages: [
      { id: "t3m1", role: "user", time: "18:02", text: "Refactor the token counter so the UI and the CLI share one implementation." },
      { id: "t3m2", role: "agent", time: "18:20", text: "I can move it into `packages/token-count`, but that changes the CLI's import path. Do you want me to keep a re-export in the old location for backwards compatibility, or break it cleanly?" }
    ],
    diffFiles: [],
    terminal: "<span class=\"prompt\">➜ codex-ui</span> git:(refactor/tokens) pnpm --filter token-count build\n\n<span class=\"prompt\">›</span> waiting for input…\n<span class=\"prompt\">➜ codex-ui</span> git:(refactor/tokens) <span class=\"cursor\"></span>",
    review: [{ sev: "P1", cls: "p1", text: "Waiting on your call about the backwards-compatible re-export.", file: "packages/token-count" }]
  }
];

export const PR_DATA = {
  title: "Add rate limiting to /api/chat",
  meta: "#142 · codex-ui · feat/rate-limit → main · +101 −1 · 3 files",
  comments: [
    { sev: "P1", cls: "p1", who: "Mira", text: "The in-memory bucket won't survive a restart or a second instance. Fine for now, but track a Redis follow-up before this ships to prod.", file: "src/server/ratelimit.ts:6" },
    { sev: "OK", cls: "ok", who: "Kai", text: "429 path and Retry-After header look right, and the tests cover the boundary at exactly 100 requests.", file: "src/server/ratelimit.test.ts" }
  ]
};

export const REPO_BRANCHES: Record<string, string> = { "codex-ui": "feat/rate-limit", "api-server": "fix/flaky-auth", "mygo-replica": "feat/ui" };

/* ================= Screenshot sidebar (Codex, 2026-12-04 user screenshot) ================= */
/* Thread titles are mock data copied from the user's screenshot; like the
   MOCK threads they are data, not UI copy, so they are not translated. */
export const SIDEBAR_THREADS: Record<string, { title: string; project: string; branch: string }> = {
  "pin-migrate": { title: "*迁移脚本", project: "mlms", branch: "main" },
  "pin-anomaly": { title: "异常比对", project: "mlms", branch: "main" },
  "pin-expiry": { title: "那首页那个「近30过期」和「月度计划完成情况」", project: "mlms", branch: "main" },
  /* Round 9 (Mac mac_codex_empty.jpg / mac_chat_thread.jpg): the mlms
     folder's threads, in sidebar order. "你好" is the Chat/Work thread
     whose right panel reads "更改". */
  "mlms-reset": { title: "重置 admin 的权限的 SQL 生成一个，权限搞坏了。", project: "mlms", branch: "main" },
  "mlms-ops": { title: "操作记录和登录记录，只查询最近 3 年的。", project: "mlms", branch: "main" },
  "mlms-dup": { title: "相同的设备为什么会重复出现？", project: "mlms", branch: "main" },
  "mlms-hello": { title: "你好", project: "mlms", branch: "main" },
  "mlms-instr": { title: "仪器信息列表，只显示「未封存」的这个条件带了没？", project: "mlms", branch: "main" },
  "vk-report": { title: "调研一下 github 上的 codex，输出一个报告", project: "vibekanban研究", branch: "main" },
  "vk-memory": { title: "codex 中的记忆是怎么存的？", project: "vibekanban研究", branch: "main" },
  "vk-compare": { title: "比对一下现在的 workbench 和 vibe-kanban 的区别", project: "vibekanban研究", branch: "main" },
  "vk-read": { title: "先阅读 vibe-kanban 的研究报告，看看是否需要调整", project: "vibekanban研究", branch: "main" },
  /* Round 9 (Mac mac_command_palette_codex_scrolled.jpg): a fclover_v2
     thread visible in the Codex palette. Title as shown (truncated). */
  "fcl-repair": { title: "基于 fujian-agent 再做一个维修 Agent，中文名「装修 Agent」，英文名「RenoAgent」", project: "fclover_v2", branch: "main" }
};

export const SIDEBAR_FOLDERS: { id: string; title: string; section: "pinned" | "projects"; open: boolean; threads: string[] }[] = [
  { id: "mlms", title: "mlms", section: "pinned", open: true, threads: ["mlms-reset", "mlms-ops", "mlms-dup", "mlms-hello", "mlms-instr"] },
  { id: "vibekanban", title: "vibekanban研究", section: "projects", open: true, threads: ["vk-report", "vk-memory", "vk-compare", "vk-read"] },
  { id: "osqc", title: "osqc", section: "projects", open: false, threads: [] },
  { id: "yageer-boot", title: "yageer-boot", section: "projects", open: false, threads: [] },
  { id: "head-swap", title: "head-swap", section: "projects", open: false, threads: [] },
  { id: "fclover_v2", title: "fclover_v2", section: "projects", open: false, threads: ["fcl-repair"] },
  { id: "head-swap-2", title: "head-swap", section: "projects", open: false, threads: [] }
];

/* Round 9 (Mac mac_chat_home.jpg): the Chat sidebar's 项目 list is
   NOT the Codex one — it shows vibekanban研究, 技术调研, MyGo,
   装修识图测试, osqc, in that order. These three extra folders only
   exist in Chat mode. */
export const CHAT_SIDEBAR_FOLDERS: { id: string; title: string; open: boolean; threads: string[] }[] = [
  { id: "vibekanban", title: "vibekanban研究", open: true, threads: ["vk-report", "vk-memory", "vk-compare", "vk-read"] },
  { id: "tech-research", title: "技术调研", open: false, threads: [] },
  { id: "mygo", title: "MyGo", open: false, threads: [] },
  { id: "decoration", title: "装修识图测试", open: false, threads: [] },
  { id: "osqc", title: "osqc", open: false, threads: [] }
];

/* Round 9 (Mac mac_model_picker_effort.jpg / mac_pinned_options.jpg):
   the mlms empty state shows a suggested-task chip above the composer.
   The vibekanban empty state has none — the chip is per-project. */
export const PROJECT_SUGGESTIONS: Record<string, string> = {
  mlms: "补齐仪器信息迁移的可观察列表，确认这轮全量刷新结果"
};

export const PINNED_THREADS = ["pin-migrate", "pin-anomaly", "pin-expiry"];

/* ================= Customize panel ================= */
export const CUSTOMIZE_DATA: { key: "plugins" | "skills" | "integrations"; items: { name: string; desc: string; on: boolean }[] }[] = [
  {
    key: "plugins",
    items: [
      { name: "GitHub", desc: "Repos, PRs and issues", on: true },
      { name: "Linear", desc: "Issues and cycles", on: true },
      { name: "Figma", desc: "Design files and frames", on: false },
      { name: "1Password", desc: "Sign in to websites", on: true }
    ]
  },
  {
    key: "skills",
    items: [
      { name: "Code review", desc: "Review diffs for correctness", on: true },
      { name: "Test repair", desc: "Fix failing tests", on: false },
      { name: "Docs writer", desc: "Write and update docs", on: false }
    ]
  },
  {
    key: "integrations",
    items: [
      { name: "GitHub", desc: "Connected · codex-ui", on: true },
      { name: "Slack", desc: "Connected · workspace", on: false },
      { name: "Linear", desc: "Connected · team", on: true }
    ]
  }
];

/* ================= Explore tools grid ================= */
export type ExploreView = "codex" | "chat" | "plugins" | "space" | "finances" | "sites" | "dots" | "scheduled";
export const EXPLORE_TOOLS: { id: string; label?: string; labelKey?: I18nKey; view: ExploreView }[] = [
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

/* ================= Getting started (logged-in-04/07a/08/30) ================= */
export const GETTING_STARTED: { key: I18nKey; icon: "daily" | "linear" | "github" | "drive" }[] = [
  { key: "getting.daily", icon: "daily" },
  { key: "getting.linear", icon: "linear" },
  { key: "getting.triage", icon: "github" },
  { key: "getting.review", icon: "drive" }
];

/* ================= Settings navigation (guide §15) ================= */
/* Groups and order follow the Mac settings window (round 9,
   mac_settings_*.jpg): 个人资料 (profile link) / 账户 / 应用 /
   数据与隐私 / 集成. The extra Codex pages below 浏览器 sit in 集成 —
   the Mac nav scrolls past 浏览器, so their exact group is unverified. */
export type SettingsPageId =
  | "profile" | "account" | "parental" | "trusted" | "usage" | "giftcard"
  | "general" | "appearance" | "notifications" | "voice" | "configuration"
  | "personalization" | "minipets" | "shortcuts"
  | "import" | "archived" | "device-storage" | "data-controls" | "plugins"
  | "passwords" | "computer-use" | "app-snapshot" | "browser" | "cloud-computer" | "hooks"
  | "connections" | "codex-cloud" | "code-review" | "git" | "worktrees";

export const SETTINGS_NAV: { group: "settings.profile" | "settings.account" | "settings.app" | "settings.dataPrivacy" | "settings.integrations"; pages: { id: SettingsPageId; titleKey: I18nKey }[] }[] = [
  {
    group: "settings.profile",
    pages: [
      { id: "profile", titleKey: "settings.account" }
    ]
  },
  {
    group: "settings.account",
    pages: [
      { id: "account", titleKey: "settings.account" },
      { id: "parental", titleKey: "set.parental" },
      { id: "trusted", titleKey: "set.trustedTitle" },
      { id: "usage", titleKey: "set.usage" },
      { id: "giftcard", titleKey: "set.giftCardTitle" }
    ]
  },
  {
    group: "settings.app",
    pages: [
      { id: "general", titleKey: "set.general" },
      { id: "appearance", titleKey: "set.appearance" },
      { id: "notifications", titleKey: "set.notifications" },
      { id: "voice", titleKey: "set.voice" },
      { id: "configuration", titleKey: "set.configuration" },
      { id: "personalization", titleKey: "set.personalization" },
      { id: "minipets", titleKey: "set.miniPets" },
      { id: "shortcuts", titleKey: "set.shortcuts" }
    ]
  },
  {
    group: "settings.dataPrivacy",
    pages: [
      { id: "import", titleKey: "set.import" },
      { id: "archived", titleKey: "set.archived" },
      { id: "device-storage", titleKey: "set.deviceStorage" },
      { id: "data-controls", titleKey: "set.dataControls" }
    ]
  },
  {
    group: "settings.integrations",
    pages: [
      { id: "plugins", titleKey: "nav.plugins" },
      { id: "passwords", titleKey: "set.passwords" },
      { id: "computer-use", titleKey: "set.computerUse" },
      { id: "app-snapshot", titleKey: "set.appSnapshot" },
      { id: "browser", titleKey: "set.browser" },
      { id: "cloud-computer", titleKey: "set.cloudComputer" },
      { id: "hooks", titleKey: "set.hooks" },
      { id: "connections", titleKey: "set.connections" },
      { id: "codex-cloud", titleKey: "set.codexCloud" },
      { id: "code-review", titleKey: "more.codeReview" },
      { id: "git", titleKey: "set.git" },
      { id: "worktrees", titleKey: "set.worktrees" }
    ]
  }
];

/* Keyboard shortcuts page (logged-in-21 + File menu, logged-in-12).
   Round 11: category pills now filter. The category names are verified
   (logged-in-21); the assignment of these 7 captured shortcuts to
   categories is replica mock data and is declared unverified in the
   README — the real per-category lists were not captured. */
export const SHORTCUTS: { labelKey: I18nKey; keys: string; category: I18nKey }[] = [
  { labelKey: "nav.newChat", keys: "Ctrl+N", category: "set.scChat" },
  { labelKey: "set.newTempChat", keys: "Ctrl+Shift+N", category: "set.scChat" },
  { labelKey: "set.newWindow", keys: "", category: "set.scNav" },
  { labelKey: "set.openFolder", keys: "Ctrl+O", category: "set.scNav" },
  { labelKey: "set.close", keys: "Ctrl+W", category: "set.scNav" },
  { labelKey: "misc.settings", keys: "Ctrl+,", category: "set.scOther" },
  { labelKey: "set.quit", keys: "Ctrl+Q", category: "set.scOther" }
];

export const SHORTCUT_CATEGORIES: I18nKey[] = [
  "set.scAll", "set.scChat", "set.scVoice", "set.scDots", "set.scNav",
  "set.scBrowsers", "set.scDocs", "set.scCoding", "set.scOther"
];

/* Account page values as shown in logged-in-13-settings-account.png. */
export const ACCOUNT_PROFILE = {
  displayName: "无故",
  name: "zhang san",
  username: "@shijieling",
  email: "shijieling123@gmail.com",
  plan: "Plus"
};
