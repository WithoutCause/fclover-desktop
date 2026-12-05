/* Command palette (logged-in-28, live-07): centred "Search ChatGPT" modal.
   Quick actions, Chats, Space, Your dot; bottom filter pills All /
   Actions / Chats / Space / Files / Text / People. Opened from the
   sidebar search icon or ⌘K / Ctrl+K. */
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../store";
import { CHAT_RECENTS, MOCK_THREADS } from "../data/mock";
import { IconClose, IconSearch } from "./Icons";

type Filter = "all" | "actions" | "chats" | "space" | "files" | "text" | "people";

/* Round 8 (VM live-07-command-palette.png): the real palette's Space
   section holds these five files. */
const SPACE_FILES = [
  { id: "sp1", title: "OSQC-streaming-voice-input-design-v1.1.md" },
  { id: "sp2", title: "OSQC-streaming-voice-input-design.md" },
  { id: "sp3", title: "android-ai-preview-template.zip" },
  { id: "sp4", title: "从一句“开发一个地府管理系统”开始，聊聊 AI 编程的真实边界.md" },
  { id: "sp5", title: "合格证衔接表_号型独立交互方案.html" }
];

export function CommandPalette() {
  const s = useApp();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const inputRef = useRef<HTMLInputElement | null>(null);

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
      { id: "a-new-chat", label: s.t("cmd.newChat"), keys: "Ctrl+N", run: () => { s.showChatMode("chat"); s.setChatIsEmpty(true); } },
      { id: "a-open-folder", label: s.t("cmd.openFolder"), keys: "Ctrl+O", run: () => s.pushChatNote("Open folder — pick a local folder to attach. (Mock — no file picker is opened.)") }
    ];
    return all.filter((a) => !query || a.label.toLowerCase().includes(query));
  }, [query, s]);
  const chats = useMemo(
    () =>
      [
        ...CHAT_RECENTS.map((c) => ({
          id: "c-" + c.id,
          label: c.title,
          sub: c.model,
          run: () => {
            if (c.kind === "work") { s.showChatMode("work"); s.setWorkIsEmpty(false); }
            else { s.showChatMode("chat"); s.setChatIsEmpty(false); }
          }
        })),
        ...MOCK_THREADS.map((th) => ({
          id: "t-" + th.id,
          label: th.title,
          sub: "Codex · " + th.project,
          run: () => s.openThreadById(th.id)
        }))
      ].filter((c) => !query || c.label.toLowerCase().includes(query)),
    [query, s]
  );
  const space = useMemo(
    () =>
      SPACE_FILES.map((f) => ({
        ...f,
        run: () => s.showSimple("space")
      })).filter((f) => !query || f.title.toLowerCase().includes(query)),
    [query, s]
  );

  const close = () => s.setPaletteOpen(false);
  const runAndClose = (fn: () => void) => { fn(); close(); };
  /* Round 8 (live-07): seven bottom tabs — Files and Text were missing. */
  const filters: { id: Filter; labelKey: "cmd.all" | "cmd.actions" | "cmd.chats" | "cmd.space" | "cmd.files" | "cmd.text" | "cmd.people" }[] = [
    { id: "all", labelKey: "cmd.all" },
    { id: "actions", labelKey: "cmd.actions" },
    { id: "chats", labelKey: "cmd.chats" },
    { id: "space", labelKey: "cmd.space" },
    { id: "files", labelKey: "cmd.files" },
    { id: "text", labelKey: "cmd.text" },
    { id: "people", labelKey: "cmd.people" }
  ];
  const showDot = filter === "all" && (!query || "dot".includes(query));

  return (
    <div className="palette-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="palette" role="dialog" aria-label={s.t("cmd.title")}>
        <div className="palette-input-row">
          <IconSearch size={16} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={s.t("cmd.title")}
          />
          <button className="icon-btn" onClick={close} title={s.t("cust.close")}><IconClose /></button>
        </div>
        <div className="palette-body scroll">
          {(filter === "all" || filter === "actions") && actions.length > 0 ? (
            <div>
              <div className="palette-sec">{s.t("cmd.quickActions")}</div>
              {actions.map((a) => (
                <button key={a.id} className="palette-item" onClick={() => runAndClose(a.run)}>
                  <span>{a.label}</span><span className="kbd">{a.keys}</span>
                </button>
              ))}
            </div>
          ) : null}
          {(filter === "all" || filter === "chats" || filter === "text") && chats.length > 0 ? (
            <div>
              <div className="palette-sec">{s.t("cmd.chats")}</div>
              {chats.map((c) => (
                <button key={c.id} className="palette-item" onClick={() => runAndClose(c.run)}>
                  <span>{c.label}</span><span className="palette-sub">{c.sub}</span>
                </button>
              ))}
            </div>
          ) : null}
          {(filter === "all" || filter === "space" || filter === "files") && space.length > 0 ? (
            <div>
              <div className="palette-sec">{s.t("cmd.space")}</div>
              {space.map((f) => (
                <button key={f.id} className="palette-item" onClick={() => runAndClose(f.run)}>
                  <span>{f.title}</span>
                </button>
              ))}
            </div>
          ) : null}
          {/* Round 8 (live-07): "Your dot" sits after Space. */}
          {showDot ? (
            <div>
              <div className="palette-sec">{s.t("cmd.yourDot")}</div>
              <button className="palette-item" onClick={() => runAndClose(() => s.showSimple("dots"))}>
                <span>Dot</span>
              </button>
            </div>
          ) : null}
          {actions.length === 0 && chats.length === 0 && space.length === 0 && !showDot ? (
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
