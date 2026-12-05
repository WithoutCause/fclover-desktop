/* Central UI state for the replica. All state is local mock state:
   navigation, threads, messages, panels, theme, language. No network,
   no backend. Components read it through useApp(). */
import {
  createContext, useCallback, useContext, useEffect, useState,
  type ReactNode
} from "react";
import { detectSystemLang, t as translate, type I18nKey, type Lang } from "./i18n";
import { loadPref, savePref } from "./storage";
import {
  CHAT_DEFAULT_MODEL, CODEX_DEFAULT_EFFORT, CODEX_DEFAULT_MODEL,
  CODEX_DEFAULT_RESOLVED, EFFORTS, EFFORT_KEYS, INITIAL_CHAT_MESSAGES, MOCK_THREADS,
  SIDEBAR_THREADS, WORK_DEFAULT_MODEL,
  type ChatMessage, type CodexThread, type SettingsPageId, type ThreadMessage
} from "./data/mock";

export type AppId = "chatgpt" | "codex";
export type ChatMode = "chat" | "work";
export type ViewId = "chat" | "work" | "codex" | "simple" | "settings";
export type SimpleKey = "space" | "finances" | "dots" | "scheduled" | "scheduled-codex" | "sites" | "plugins";
export type PanelId = "diff" | "terminal" | "review" | "pr";
export type ThemeMode = "light" | "dark" | "system";
export type VoiceLang = "zh" | "en";

export interface NavEntry {
  app: AppId;
  chatMode: ChatMode;
  view: ViewId;
  simpleKey: SimpleKey | null;
  settingsPage: SettingsPageId | null;
  threadId: string | null;
  showingEmpty: boolean;
}

export type BaseModel = "GPT-6.2" | "GPT-6" | "GPT-5.6";

export function cloneThreads(): CodexThread[] {
  return JSON.parse(JSON.stringify(MOCK_THREADS)) as CodexThread[];
}

export function syntheticSidebarThread(id: string): CodexThread | null {
  const item = SIDEBAR_THREADS[id];
  if (!item) return null;
  /* Round 8: vk-report is the thread open on the user's Mac
     (mac_codex_thread.jpg, top bar title "调研一下 github 上的 codex ，
     输出一个报告给我。同样，要准备 1:1 复刻。"). Its flow mirrors the
     live thread's structure — agent turn, tool calls, context-compression
     notice, usage-limit line, inline diff summary (21 files, +831 −44,
     file names and counts from the Mac screenshot). Agent prose is mock. */
  if (id === "vk-report") {
    return {
      id, title: "调研一下 github 上的 codex ，输出一个报告给我。同样，要准备 1:1 复刻。",
      project: item.project, branch: item.branch,
      status: "ready", statusLabel: "Ready", time: "", tokens: "—",
      model: "GPT-6.2 Sol",
      messages: [
        { id: `${id}-m1`, role: "user", text: "调研一下 github 上的 codex ，输出一个报告给我。同样，要准备 1:1 复刻。" },
        { id: `${id}-m2`, role: "agent", text: "调研完成，报告已按 1:1 复刻的要求整理好，改动汇总如下。" },
        { id: `${id}-m3`, role: "tool", name: "read", icon: "file", cmd: "internal/config/model_catalog.go", status: "done", output: "internal/config/model_catalog.go — model registry and capability flags" },
        { id: `${id}-m4`, role: "tool", name: "edit", icon: "edit", cmd: "internal/config/config.go", status: "done", output: "Updated internal/config/config.go (+22 lines)" },
        { id: `${id}-m5`, role: "tool", name: "shell", icon: "term", cmd: "go test ./internal/config/...", status: "done · 1.8s", output: "ok  internal/config  1.8s" },
        { id: `${id}-m6`, role: "notice", kind: "context" },
        { id: `${id}-m7`, role: "notice", kind: "usage" },
        {
          id: `${id}-m8`, role: "diffSummary", add: 831, del: 44, totalFiles: 21, hidden: 18,
          files: [
            { file: "internal/config/model_catalog.go", add: 99, del: 13 },
            { file: "internal/config/config.go", add: 22, del: 0 },
            { file: "internal/config/write.go", add: 2, del: 2 }
          ]
        },
        /* Round 9 (Mac mac_codex_thread.jpg): the "Target usage limited"
           card under the diff summary, with its countdown. */
        {
          id: `${id}-m9`, role: "quota",
          detail: "按 codex-go 既有六期到跳线三期剩余工作及第四期…",
          countdown: "23h 53m 59s"
        }
      ],
      diffFiles: [
        { file: "internal/config/model_catalog.go", status: "M", add: 99, del: 13 },
        { file: "internal/config/config.go", status: "M", add: 22, del: 0 },
        { file: "internal/config/write.go", status: "M", add: 2, del: 2 }
      ],
      diffAdd: 831,
      diffDel: 44,
      terminal: `<span class="prompt">➜ ${item.project}</span> git:(main) go test ./internal/config/...\n\n<span class="pass">ok</span>  internal/config  1.8s\n<span class="prompt">➜ ${item.project}</span> git:(main) <span class="cursor"></span>`,
      review: []
    };
  }
  return {
    id, title: item.title, project: item.project, branch: item.branch,
    status: "ready", statusLabel: "Ready", time: "", tokens: "—",
    model: "GPT-6.2 Sol",
    messages: [
      { id: `${id}-m1`, role: "user", text: item.title },
      { id: `${id}-m2`, role: "agent", text: "(Mock reply — no backend connected.) This is a sample thread from the sidebar mock data. In the real Codex app this would show the saved conversation; here the UI just opens the workbench for the selected title." }
    ],
    diffFiles: [],
    diffAdd: 0,
    diffDel: 0,
    terminal: `<span class="prompt">➜ ${item.project}</span> git:(main) <span class="cursor"></span>`,
    review: []
  };
}

const MOCK_REPLY =
  "(Mock reply — no backend connected.) Noted. In the real app this would get an answer from the selected model; here the UI just records your message locally.";

export interface Store {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: I18nKey, vars?: Record<string, string>) => string;
  themeMode: ThemeMode;
  setThemeMode: (m: ThemeMode) => void;
  theme: "light" | "dark";
  app: AppId;
  chatMode: ChatMode;
  view: ViewId;
  simpleKey: SimpleKey | null;
  settingsPage: SettingsPageId | null;
  showApp: (a: AppId) => void;
  showChatMode: (m: ChatMode) => void;
  showSimple: (k: SimpleKey) => void;
  openSettings: (p?: SettingsPageId) => void;
  goBack: () => void;
  goForward: () => void;
  canBack: boolean;
  canForward: boolean;
  threads: CodexThread[];
  currentThread: CodexThread;
  showingEmpty: boolean;
  sidebarActiveId: string | null;
  openThreadById: (id: string) => void;
  openSidebarThread: (id: string) => void;
  newCodexThread: () => void;
  repo: string;
  setRepo: (r: string) => void;
  execMode: string;
  setExecMode: (m: string) => void;
  codexModel: string;
  setCodexModel: (m: string) => void;
  /* Round 8 (Mac): Codex reasoning effort, separate from Chat's `effort`
     (Chat capsule shows "Medium"; the Mac Codex composer shows "高").
     `codexModelLabel` renders "{model} {effort}" for a model id, or for
     the current selection; the "Default" preset resolves to GPT-6.2 Sol
     at Light effort (fresh VM account). */
  codexEffort: string;
  setCodexEffort: (e: string) => void;
  codexQuickMode: boolean;
  setCodexQuickMode: (v: boolean) => void;
  codexModelLabel: (model?: string) => string;
  workModel: string;
  setWorkModel: (m: string) => void;
  chatModel: BaseModel;
  setChatModel: (m: BaseModel) => void;
  effort: string;
  setEffort: (e: string) => void;
  sandbox: string;
  setSandbox: (s: string) => void;
  approveOn: boolean;
  toggleApprove: () => void;
  panel: PanelId;
  setPanel: (p: PanelId) => void;
  /* Round 9 (Mac): the right panel defaults to the single outputs /
     changes layout; a detail view (diff / terminal / review / pr) is
     shown only when panelDetail is set (e.g. 查看变更 opens diff). */
  panelDetail: PanelId | null;
  setPanelDetail: (p: PanelId | null) => void;
  panelOpen: boolean;
  setPanelOpen: (b: boolean) => void;
  togglePanel: () => void;
  /* Round 9 (Mac): the 摘要 checkbox in thread headers, on by default. */
  summaryOn: boolean;
  toggleSummary: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  diffScope: "unstaged" | "staged";
  setDiffScope: (s: "unstaged" | "staged") => void;
  editingDiffId: string | null;
  setEditingDiffId: (id: string | null) => void;
  prDecision: string;
  setPrDecision: (s: string) => void;
  updateThread: (id: string, fn: (t: CodexThread) => CodexThread) => void;
  sendCodex: (text: string) => void;
  chatMessages: ChatMessage[];
  chatIsEmpty: boolean;
  setChatIsEmpty: (b: boolean) => void;
  sendChat: (text: string) => void;
  pushChatNote: (text: string) => void;
  startResearch: () => void;
  deepResearchOn: boolean;
  toggleDeepResearch: () => void;
  workIsEmpty: boolean;
  setWorkIsEmpty: (b: boolean) => void;
  workDeliverable: string;
  setWorkDeliverable: (id: string) => void;
  browserOpen: boolean;
  setBrowserOpen: (b: boolean) => void;
  workNotes: string[];
  sendWork: (text: string) => void;
  recentFilter: "all" | "chat" | "work";
  setRecentFilter: (f: "all" | "chat" | "work") => void;
  recentSort: "recent" | "manual";
  setRecentSort: (s: "recent" | "manual") => void;
  paletteOpen: boolean;
  setPaletteOpen: (b: boolean) => void;
  customizeOpen: boolean;
  setCustomizeOpen: (b: boolean) => void;
  voiceLang: VoiceLang;
  setVoiceLang: (l: VoiceLang) => void;
  /* Round 9 (Mac): app language and voice language both show 自动检测. */
  langAuto: boolean;
  setLangAuto: (b: boolean) => void;
  voiceLangAuto: boolean;
  setVoiceLangAuto: (b: boolean) => void;
  codexRecentsOpen: boolean;
  setCodexRecentsOpen: (b: boolean) => void;
  foldersOpen: Record<string, boolean>;
  toggleFolder: (id: string) => void;
}

const StoreContext = createContext<Store | null>(null);

export function useApp(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error("useApp must be used inside <StoreProvider>");
  return s;
}

const INITIAL_ENTRY: NavEntry = {
  app: "codex", chatMode: "chat", view: "codex",
  simpleKey: null, settingsPage: null, threadId: "t1", showingEmpty: true
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const s = loadPref("codex-lang");
    return s === "zh-CN" || s === "en" ? s : detectSystemLang();
  });
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    const s = loadPref("codex-theme");
    return s === "light" || s === "dark" || s === "system" ? s : "system";
  });
  const [systemDark, setSystemDark] = useState(
    () => typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-color-scheme: dark)").matches : false
  );
  const theme: "light" | "dark" = themeMode === "system" ? (systemDark ? "dark" : "light") : themeMode;

  const [app, setApp] = useState<AppId>("codex");
  const [chatMode, setChatMode] = useState<ChatMode>("chat");
  const [view, setView] = useState<ViewId>("codex");
  const [simpleKey, setSimpleKey] = useState<SimpleKey | null>(null);
  const [settingsPage, setSettingsPage] = useState<SettingsPageId | null>(null);
  const [history, setHistory] = useState<NavEntry[]>([INITIAL_ENTRY]);
  const [histIndex, setHistIndex] = useState(0);

  const [threads, setThreads] = useState<CodexThread[]>(cloneThreads);
  const [currentThread, setCurrentThread] = useState<CodexThread>(() => cloneThreads()[0]);
  const [showingEmpty, setShowingEmpty] = useState(true);
  const [sidebarActiveId, setSidebarActiveId] = useState<string | null>("vk-report");
  const [repo, setRepo] = useState("codex-ui");
  const [execMode, setExecMode] = useState("Local");
  const [codexModel, setCodexModel] = useState(CODEX_DEFAULT_MODEL);
  const [codexEffort, setCodexEffort] = useState(CODEX_DEFAULT_EFFORT);
  const [codexQuickMode, setCodexQuickMode] = useState(false);
  const [workModel, setWorkModel] = useState(WORK_DEFAULT_MODEL);
  const [chatModel, setChatModel] = useState<BaseModel>(CHAT_DEFAULT_MODEL);
  const [effort, setEffort] = useState("Medium");
  /* Round 8 (Mac mac_codex_empty.jpg): the user's Mac runs Full access. */
  const [sandbox, setSandbox] = useState("Full access");
  const [approveOn, setApproveOn] = useState(false);
  const [panel, setPanel] = useState<PanelId>("diff");
  const [panelDetail, setPanelDetail] = useState<PanelId | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);
  const [summaryOn, setSummaryOn] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [diffScope, setDiffScope] = useState<"unstaged" | "staged">("unstaged");
  const [editingDiffId, setEditingDiffId] = useState<string | null>(null);
  const [prDecision, setPrDecision] = useState("");

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [chatIsEmpty, setChatIsEmpty] = useState(false);
  const [deepResearchOn, setDeepResearchOn] = useState(false);
  const [workIsEmpty, setWorkIsEmpty] = useState(false);
  const [workDeliverable, setWorkDeliverable] = useState("doc");
  const [browserOpen, setBrowserOpen] = useState(false);
  const [workNotes, setWorkNotes] = useState<string[]>([]);

  const [recentFilter, setRecentFilter] = useState<"all" | "chat" | "work">("all");
  const [recentSort, setRecentSort] = useState<"recent" | "manual">("recent");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [voiceLang, setVoiceLang] = useState<VoiceLang>("zh");
  const [langAuto, setLangAuto] = useState(true);
  const [voiceLangAuto, setVoiceLangAuto] = useState(true);
  const [codexRecentsOpen, setCodexRecentsOpen] = useState(false);
  const [foldersOpen, setFoldersOpen] = useState<Record<string, boolean>>({
    mlms: true, vibekanban: true, osqc: false, "yageer-boot": false,
    "head-swap": false, fclover_v2: false, "head-swap-2": false,
    "tech-research": false, mygo: false, decoration: false
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const h = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    savePref("codex-lang", l);
  }, []);
  const setThemeMode = useCallback((m: ThemeMode) => {
    setThemeModeState(m);
    savePref("codex-theme", m);
  }, []);
  const t = useCallback((key: I18nKey, vars?: Record<string, string>) => translate(lang, key, vars), [lang]);

  /* Round 8: "{model} {effort}" for the Codex composer button and the
     agent-turn label, e.g. "GPT-6.1 Sol 高" (zh) / "GPT-6.1 Sol High"
     (en). `model` defaults to the current selection; "Default" resolves
     to GPT-6.2 Sol at Light effort (fresh VM account). */
  const codexModelLabel = useCallback((model?: string) => {
    const m = model ?? codexModel;
    if (m === "Default") {
      const e = CODEX_DEFAULT_RESOLVED.effort;
      return `${CODEX_DEFAULT_RESOLVED.model} ${translate(lang, EFFORT_KEYS[Math.max(0, EFFORTS.indexOf(e))])}`;
    }
    return `${m} ${translate(lang, EFFORT_KEYS[Math.max(0, EFFORTS.indexOf(codexEffort))])}`;
  }, [codexModel, codexEffort, lang]);

  const resolveThread = useCallback((id: string, list: CodexThread[]): CodexThread | null => {
    return list.find((x) => x.id === id) ?? syntheticSidebarThread(id);
  }, []);

  const applyEntry = useCallback((e: NavEntry, list: CodexThread[]) => {
    setApp(e.app);
    setChatMode(e.chatMode);
    setView(e.view);
    setSimpleKey(e.simpleKey);
    setSettingsPage(e.settingsPage);
    setShowingEmpty(e.showingEmpty);
    if (e.threadId) {
      const th = resolveThread(e.threadId, list);
      if (th) setCurrentThread(th);
    }
  }, [resolveThread]);

  const navTo = useCallback((partial: Partial<NavEntry>) => {
    const cur = history[histIndex];
    const next: NavEntry = {
      app: partial.app ?? cur.app,
      chatMode: partial.chatMode ?? cur.chatMode,
      view: partial.view ?? cur.view,
      simpleKey: partial.simpleKey !== undefined ? partial.simpleKey : cur.simpleKey,
      settingsPage: partial.settingsPage !== undefined ? partial.settingsPage : cur.settingsPage,
      threadId: partial.threadId !== undefined ? partial.threadId : cur.threadId,
      showingEmpty: partial.showingEmpty !== undefined ? partial.showingEmpty : cur.showingEmpty
    };
    const sliced = history.slice(0, histIndex + 1);
    sliced.push(next);
    setHistory(sliced);
    setHistIndex(sliced.length - 1);
    applyEntry(next, threads);
  }, [history, histIndex, applyEntry, threads]);

  const goBack = useCallback(() => {
    if (histIndex <= 0) return;
    const next = histIndex - 1;
    setHistIndex(next);
    applyEntry(history[next], threads);
  }, [histIndex, history, applyEntry, threads]);
  const goForward = useCallback(() => {
    if (histIndex >= history.length - 1) return;
    const next = histIndex + 1;
    setHistIndex(next);
    applyEntry(history[next], threads);
  }, [histIndex, history, applyEntry, threads]);

  const showApp = useCallback((a: AppId) => {
    if (a === "chatgpt") {
      navTo({ app: a, view: chatMode === "chat" ? "chat" : "work", simpleKey: null, settingsPage: null });
    } else {
      navTo({ app: a, view: "codex", simpleKey: null, settingsPage: null });
    }
  }, [chatMode, navTo]);
  const showChatMode = useCallback((m: ChatMode) => {
    navTo({ app: "chatgpt", chatMode: m, view: m === "chat" ? "chat" : "work", simpleKey: null, settingsPage: null });
  }, [navTo]);
  const showSimple = useCallback((k: SimpleKey) => {
    navTo({ app: "chatgpt", view: "simple", simpleKey: k, settingsPage: null });
  }, [navTo]);
  const openSettings = useCallback((p: SettingsPageId = "general") => {
    navTo({ app: "chatgpt", view: "settings", simpleKey: null, settingsPage: p });
  }, [navTo]);

  const updateThread = useCallback((id: string, fn: (th: CodexThread) => CodexThread) => {
    setThreads((prev) => prev.map((x) => (x.id === id ? fn(x) : x)));
    setCurrentThread((prev) => (prev.id === id ? fn(prev) : prev));
  }, []);

  const openThreadById = useCallback((id: string) => {
    const th = resolveThread(id, threads);
    if (!th) return;
    setCurrentThread(th);
    setShowingEmpty(false);
    setSidebarActiveId(null);
    navTo({ app: "codex", view: "codex", threadId: id, showingEmpty: false, simpleKey: null, settingsPage: null });
  }, [resolveThread, threads, navTo]);
  const openSidebarThread = useCallback((id: string) => {
    const th = syntheticSidebarThread(id);
    if (!th) return;
    setCurrentThread(th);
    setShowingEmpty(false);
    setSidebarActiveId(id);
    navTo({ app: "codex", view: "codex", threadId: id, showingEmpty: false, simpleKey: null, settingsPage: null });
  }, [navTo]);
  const newCodexThread = useCallback(() => {
    setShowingEmpty(true);
    setSidebarActiveId(null);
    navTo({ app: "codex", view: "codex", showingEmpty: true, simpleKey: null, settingsPage: null });
  }, [navTo]);

  const setRepoAndThread = useCallback((r: string) => {
    setRepo(r);
    const first = threads.find((x) => x.project === r);
    if (first) {
      setCurrentThread(first);
      setShowingEmpty(false);
      setSidebarActiveId(null);
    } else {
      setShowingEmpty(true);
    }
  }, [threads]);

  const appendResearch = useCallback(() => {
    const id = `r${Date.now()}`;
    setChatMessages((prev) => [...prev, {
      id,
      role: "research",
      steps: [
        { text: "Searched 12 sources — docs, benchmarks, changelogs", state: "done" },
        { text: "Reading model cards and Codex usage notes", state: "done" },
        { text: "Drafting comparison table and cost estimate", state: "now" }
      ]
    }]);
    window.setTimeout(() => {
      setChatMessages((prev) => [...prev, {
        id: `r${Date.now()}-done`, role: "agent", model: chatModel,
        text: "Deep Research finished — 12 sources. Bottom line stays the same: GPT-6.2 for daily coding, GPT-6 for long refactors. I saved the full brief to Work so you can turn it into a doc."
      }]);
    }, 700);
  }, [chatModel]);

  const sendChat = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setChatIsEmpty(false);
    setChatMessages((prev) => [...prev, { id: `u${Date.now()}`, role: "user", text: trimmed }]);
    window.setTimeout(() => {
      if (deepResearchOn) appendResearch();
      else {
        setChatMessages((prev) => [...prev, { id: `a${Date.now()}`, role: "agent", model: chatModel, text: MOCK_REPLY }]);
      }
    }, 700);
  }, [deepResearchOn, appendResearch, chatModel]);

  const pushChatNote = useCallback((text: string) => {
    setChatIsEmpty(false);
    setChatMessages((prev) => [...prev, { id: `n${Date.now()}`, role: "agent", model: chatModel, text }]);
  }, [chatModel]);

  const sendCodex = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ThreadMessage = { id: `u${Date.now()}`, role: "user", text: trimmed };
    setShowingEmpty(false);
    updateThread(currentThread.id, (th) => ({ ...th, messages: [...th.messages, userMsg] }));
    window.setTimeout(() => {
      updateThread(currentThread.id, (th) => ({
        ...th,
        messages: [...th.messages, { id: `a${Date.now()}`, role: "agent", text: MOCK_REPLY }]
      }));
    }, 700);
  }, [currentThread.id, updateThread]);

  const sendWork = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setWorkNotes((prev) => [...prev, trimmed]);
  }, []);

  const toggleFolder = useCallback((id: string) => {
    setFoldersOpen((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const store: Store = {
    lang, setLang, t, themeMode, setThemeMode, theme,
    app, chatMode, view, simpleKey, settingsPage,
    showApp, showChatMode, showSimple, openSettings,
    goBack, goForward, canBack: histIndex > 0, canForward: histIndex < history.length - 1,
    threads, currentThread, showingEmpty, sidebarActiveId,
    openThreadById, openSidebarThread, newCodexThread,
    repo, setRepo: setRepoAndThread, execMode, setExecMode,
    codexModel, setCodexModel, codexEffort, setCodexEffort,
    codexQuickMode, setCodexQuickMode, codexModelLabel,
    workModel, setWorkModel,
    chatModel, setChatModel, effort, setEffort, sandbox, setSandbox,
    approveOn, toggleApprove: () => setApproveOn((v) => !v),
    panel, setPanel, panelDetail, setPanelDetail, panelOpen, setPanelOpen,
    togglePanel: () => { setPanelDetail(null); setPanelOpen((v) => !v); },
    summaryOn, toggleSummary: () => setSummaryOn((v) => !v),
    sidebarCollapsed, toggleSidebar: () => setSidebarCollapsed((v) => !v),
    diffScope, setDiffScope, editingDiffId, setEditingDiffId,
    prDecision, setPrDecision,
    updateThread, sendCodex,
    chatMessages, chatIsEmpty, setChatIsEmpty, sendChat, pushChatNote,
    startResearch: appendResearch,
    deepResearchOn, toggleDeepResearch: () => setDeepResearchOn((v) => !v),
    workIsEmpty, setWorkIsEmpty, workDeliverable, setWorkDeliverable,
    browserOpen, setBrowserOpen, workNotes, sendWork,
    recentFilter, setRecentFilter, recentSort, setRecentSort,
    paletteOpen, setPaletteOpen, customizeOpen, setCustomizeOpen,
    voiceLang, setVoiceLang, langAuto, setLangAuto, voiceLangAuto, setVoiceLangAuto,
    codexRecentsOpen, setCodexRecentsOpen, foldersOpen, toggleFolder
  };

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}
