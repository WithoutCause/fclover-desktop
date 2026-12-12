/* Command palette (logged-in-28, live-07, round 9 Mac
   mac_command_palette_chat.jpg / mac_command_palette_codex*.jpg).
   Centred "Search ChatGPT" modal. Sections, in order: Quick actions,
   Chats, Space, Recent files (Codex only), Your dot (Codex only).
   Bottom tabs depend on the mode — Chat has five (All / Chats /
   Actions / Space / Users), Codex adds Files and Text for seven.
   The search input carries a sparkle, quick actions show ⌘N / ⌘O,
   chat rows have a radio circle and (for Codex threads) a project
   label on the right. Opened from the sidebar search icon or ⌘K. */
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../store";
import { CHAT_RECENTS, PALETTE_RECENT_FILES, SIDEBAR_THREADS } from "../data/mock";
import { IconClose, IconFile, IconSparkle } from "./Icons";

type Filter = "all" | "actions" | "chats" | "space" | "files" | "text" | "people";

/* Round 9 (Mac): the Space section holds only these two files — the
   zip / research doc / html that used to sit here belong to Recent
   files instead. */
const SPACE_FILES = [
  { id: "sp1", title: "OSQC-streaming-voice-input-design-v1.1.md" },
  { id: "sp2", title: "OSQC-streaming-voice-input-design.md" }
];

export function CommandPalette() {
  const s = useApp();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  /* Round 10 (VM): the palette opens with the first row selected
     ("New chat" is highlighted #282828 in dark) and arrow keys move
     the selection; Enter runs it. */
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  /* Round 9 (Mac): Files / Text tabs and the Recent files + Your dot
     sections exist only in Codex mode — the Chat palette has five
     tabs and three sections. */
  const isCodex = s.app === "codex";

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") s.setPaletteOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [s]);

  const query = q.trim().toLowerCase();
  const actions = useMemo(() => {
    const all = [
      { id: "a-new-chat", label: s.t("cmd.newChat"), keys: "⌘N", run: () => { s.showChatMode("chat"); s.setChatIsEmpty(true); } },
      { id: "a-open-folder", label: s.t("cmd.openFolder"), keys: "⌘O", run: () => s.pushChatNote("Open folder — pick a local folder to attach. (Mock — no file picker is opened.)") }
    ];
    return all.filter((a) => !query || a.label.toLowerCase().includes(query));
  }, [query, s]);
  /* Round 9 (Mac): the Chats section is short — the Codex palette
     shows the five most recent Codex threads (vibekanban + fclover),
     the Chat palette shows the five chat recents with the
     "调研一下 github" Codex thread second. Showing all thirteen
     sidebar threads pushed Space / Recent files / Your dot out of
     view. */
  const codexPaletteThreads = useMemo(
    () =>
      Object.entries(SIDEBAR_THREADS)
        .filter(([, th]) => th.project !== "mlms")
        .slice(0, 5),
    []
  );
  const chats = useMemo(
    () => {
      const recents = CHAT_RECENTS.map((c) => ({
        id: "c-" + c.id,
        label: c.title,
        sub: "",
        run: () => {
          if (c.kind === "work") { s.showChatMode("work"); s.setWorkIsEmpty(false); }
          else { s.showChatMode("chat"); s.setChatIsEmpty(false); }
        }
      }));
      const vkOnly: [string, (typeof SIDEBAR_THREADS)[string]][] = [
        ["vk-report", SIDEBAR_THREADS["vk-report"]]
      ];
      const sidebar = (isCodex ? codexPaletteThreads : vkOnly)
        .map(([id, th]) => ({
          id: "t-" + id,
          label: th.title,
          sub: th.project,
          run: () => {
            if (id === "mlms-hello") { s.showChatMode("chat"); s.setChatIsEmpty(false); }
            else s.openSidebarThread(id);
          }
        }));
      const list = isCodex ? sidebar : [recents[0], ...sidebar, ...recents.slice(1)];
      return list.filter((c) => c && (!query || c.label.toLowerCase().includes(query)));
    },
    [query, s, isCodex, codexPaletteThreads]
  );
  const space = useMemo(
    () =>
      SPACE_FILES.map((f) => ({
        ...f,
        run: () => s.showSimple("space")
      })).filter((f) => !query || f.title.toLowerCase().includes(query)),
    [query, s]
  );
  const recentFiles = useMemo(
    () =>
      PALETTE_RECENT_FILES.map((f) => ({
        ...f,
        run: () => s.showSimple("space")
      })).filter((f) => !query || f.title.toLowerCase().includes(query)),
    [query, s]
  );

  const close = () => s.setPaletteOpen(false);
  const runAndClose = (fn: () => void) => { fn(); close(); };
  /* Round 9 (Mac): tab order is All / Chats / Actions / Space, then
     Files / Text (Codex only), then Users. */
  const filters: { id: Filter; labelKey: "cmd.all" | "cmd.chats" | "cmd.actions" | "cmd.space" | "cmd.files" | "cmd.text" | "cmd.people" }[] = [
    { id: "all", labelKey: "cmd.all" },
    { id: "chats", labelKey: "cmd.chats" },
    { id: "actions", labelKey: "cmd.actions" },
    { id: "space", labelKey: "cmd.space" },
    ...(isCodex
      ? [
          { id: "files", labelKey: "cmd.files" },
          { id: "text", labelKey: "cmd.text" }
        ] as const
      : []),
    { id: "people", labelKey: "cmd.people" }
  ];
  const showActions = filter === "all" || filter === "actions";
  const showChats = filter === "all" || filter === "chats" || filter === "text";
  const showSpace = filter === "all" || filter === "space";
  const showRecent = isCodex && (filter === "all" || filter === "files");
  const showDot = isCodex && filter === "all" && (!query || "dot".includes(query));
  /* Flat list of the rows actually rendered, in order, for the
     selection state and keyboard navigation. */
  const visActions = showActions ? actions : [];
  const visChats = showChats ? chats : [];
  const visSpace = showSpace ? space : [];
  const visRecent = showRecent ? recentFiles : [];
  const visDot = showDot ? [{ id: "dot", run: () => s.showSimple("dots") }] : [];
  const items: { id: string; run: () => void }[] = [
    ...visActions,
    ...visChats,
    ...visSpace,
    ...visRecent.map((f) => ({ id: "rf-" + f.title, run: f.run })),
    ...visDot
  ];
  const selIdx = items.length ? Math.min(sel, items.length - 1) : 0;
  useEffect(() => { setSel(0); }, [q, filter, isCodex]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setSel((v) => (items.length ? Math.min(v + 1, items.length - 1) : 0)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setSel((v) => Math.max(v - 1, 0)); }
      else if (e.key === "Enter" && items.length) { const it = items[selIdx]; if (it) runAndClose(it.run); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <div className="palette-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="palette" role="dialog" aria-label={s.t("cmd.title")}>
        <div className="palette-input-row">
          <IconSparkle size={16} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={s.t("cmd.title")}
          />
          <button className="icon-btn" onClick={close} title={s.t("cust.close")}><IconClose /></button>
        </div>
        <div className="palette-body scroll">
          {showActions && actions.length > 0 ? (
            <div>
              <div className="palette-sec">{s.t("cmd.quickActions")}</div>
              {actions.map((a, i) => (
                <button key={a.id} className={"palette-item" + (i === selIdx ? " active" : "")} onMouseEnter={() => setSel(i)} onClick={() => runAndClose(a.run)}>
                  <span>{a.label}</span><span className="kbd">{a.keys}</span>
                </button>
              ))}
            </div>
          ) : null}
          {showChats && chats.length > 0 ? (
            <div>
              <div className="palette-sec">{s.t("cmd.chats")}</div>
              {chats.map((c, i) => (
                <button key={c.id} className={"palette-item" + (visActions.length + i === selIdx ? " active" : "")} onMouseEnter={() => setSel(visActions.length + i)} onClick={() => runAndClose(c.run)}>
                  <span className="p-radio" aria-hidden="true" />
                  <span>{c.label}</span>
                  {c.sub ? <span className="palette-sub">{c.sub}</span> : null}
                </button>
              ))}
            </div>
          ) : null}
          {showSpace && space.length > 0 ? (
            <div>
              <div className="palette-sec">{s.t("cmd.space")}</div>
              {space.map((f, i) => (
                <button key={f.id} className={"palette-item" + (visActions.length + visChats.length + i === selIdx ? " active" : "")} onMouseEnter={() => setSel(visActions.length + visChats.length + i)} onClick={() => runAndClose(f.run)}>
                  <span className="p-ico"><IconFile size={14} /></span>
                  <span>{f.title}</span>
                </button>
              ))}
            </div>
          ) : null}
          {showRecent && recentFiles.length > 0 ? (
            <div>
              <div className="palette-sec">{s.t("cmd.recentFiles")}</div>
              {recentFiles.map((f, i) => (
                <button key={f.title} className={"palette-item" + (visActions.length + visChats.length + visSpace.length + i === selIdx ? " active" : "")} onMouseEnter={() => setSel(visActions.length + visChats.length + visSpace.length + i)} onClick={() => runAndClose(f.run)}>
                  <span className="p-ico"><IconFile size={14} /></span>
                  <span>{f.title}</span>
                  {f.path ? <span className="palette-sub">{f.path}</span> : null}
                </button>
              ))}
            </div>
          ) : null}
          {/* Round 9 (Mac): "Your dot" sits at the very bottom, after
              Recent files, and only in Codex mode. */}
          {showDot ? (
            <div>
              <div className="palette-sec">{s.t("cmd.yourDot")}</div>
              <button className={"palette-item" + (items.length - 1 === selIdx ? " active" : "")} onMouseEnter={() => setSel(items.length - 1)} onClick={() => runAndClose(() => s.showSimple("dots"))}>
                <span>dot</span>
              </button>
            </div>
          ) : null}
          {(!showActions || actions.length === 0) && (!showChats || chats.length === 0) && (!showSpace || space.length === 0) && (!showRecent || recentFiles.length === 0) && !showDot ? (
            <div className="palette-empty">{s.t("misc.noMatches")}</div>
          ) : null}
        </div>
        <div className="palette-foot">
          {filters.map((f) => (
            <button
              key={f.id}
              className={"pill" + (filter === f.id ? " active" : "")}
              onClick={() => setFilter(f.id)}
            >
              {s.t(f.labelKey)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
