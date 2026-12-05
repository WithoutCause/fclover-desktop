/* Codex view: header, then the empty state or the thread, then the
   composer. Round 8 (Mac mac_codex_thread.jpg / mac_codex_empty.jpg):
   the header is just the thread title + back/forward + "…" + share +
   摘要 + panel toggle — no repo picker, no Local/Worktree/Cloud
   segmented control, no status pill, no project/branch crumbs. The
   thread composer has no context-chips row and no hint line below it;
   its placeholder is "和 Codex 一起工作". Round 9 (Mac
   mac_codex_thread_menu.jpg / mac_chat_share.jpg): the "…" menu has
   nine items (Rename R / Pin P / Open in new window W / Fork / Copy >
   / Archive A / Delete (red), then a section for the thread's project
   with Move to project > / Remove from "project"); share opens the
   share dialog; the empty state shows no title, "…", share or
   summary toggle in its header. */
import { useState } from "react";
import { useApp } from "../store";
import { CodexEmpty, UsageBanner } from "./CodexEmpty";
import { CodexThread } from "./CodexThread";
import { Composer } from "./Composer";
import { NavHistory } from "./NavHistory";
import { ShareDialog } from "./ShareDialog";
import { Popover } from "./Menu";
import { IconMore, IconPanel, IconShare } from "./Icons";
import type { VoiceLang } from "../store";

function MoreMenu() {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const th = s.currentThread;
  const close = () => setAnchor(null);
  const items: { label: string; kbd?: string; danger?: boolean; sub?: boolean; action: () => void }[] = [
    { label: s.t("menu.rename"), kbd: "R", action: close },
    { label: s.t("menu.pinChat"), kbd: "P", action: close },
    { label: s.t("menu.openNewWindow"), kbd: "W", action: close },
    { label: s.t("menu.forkChat"), action: close },
    { label: s.t("menu.copy"), sub: true, action: close },
    { label: s.t("menu.archive"), kbd: "A", action: close },
    { label: s.t("menu.deleteThread"), danger: true, action: close }
  ];
  return (
    <>
      <button
        className="icon-btn"
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        title={s.t("more.title")}
      >
        <IconMore />
      </button>
      {anchor ? (
        <Popover anchor={anchor} onClose={() => setAnchor(null)}>
          {items.map((it) => (
            <button key={it.label} className={"menu-item" + (it.danger ? " danger" : "")} onClick={it.action}>
              <span>{it.label}</span>
              {it.sub ? <span className="menu-sub-arrow">›</span> : null}
              {it.kbd ? <span className="menu-kbd">{it.kbd}</span> : null}
            </button>
          ))}
          <div className="menu-section">{th.project}</div>
          <button className="menu-item" onClick={close}>
            <span>{s.t("menu.moveToProject")}</span>
            <span className="menu-sub-arrow">›</span>
          </button>
          <button className="menu-item" onClick={close}>
            <span>{s.t("menu.removeFromProject", { project: th.project })}</span>
          </button>
        </Popover>
      ) : null}
    </>
  );
}

export function CodexView() {
  const s = useApp();
  const th = s.currentThread;
  const [shareOpen, setShareOpen] = useState(false);
  const voiceNote = (lang: VoiceLang) => {
    const label = lang === "zh" ? "中文" : "English";
    s.sendCodex(`Voice (${label}) — (Mock — no microphone is used.)`);
  };
  const shareMessages = th.messages
    .filter((m) => m.role === "user" || m.role === "agent")
    .map((m) => ({ role: m.role as "user" | "agent", text: m.text }));
  return (
    <section id="viewCodex" className="centre-view">
      <header id="threadHead">
        <div className="head-left">
          {s.showingEmpty ? null : (
            <div className="thread-title" id="threadTitle">{th.title}</div>
          )}
        </div>
        <div className="head-right">
          <NavHistory />
          {s.showingEmpty ? null : (
            <>
              <MoreMenu />
              <button className="icon-btn" onClick={() => setShareOpen(true)} title={s.t("misc.share")}>
                <IconShare />
              </button>
              <label className="summary-toggle">
                <input type="checkbox" checked={s.summaryOn} onChange={s.toggleSummary} />
                <span>{s.t("misc.summary")}</span>
              </label>
              <button className="icon-btn" onClick={s.togglePanel} title={s.t("misc.togglePanel")}>
                <IconPanel />
              </button>
            </>
          )}
        </div>
      </header>

      {s.showingEmpty ? <CodexEmpty /> : <CodexThread />}

      {!s.showingEmpty ? (
        <div id="composer">
          <Composer
            variant="codex"
            placeholder={s.t("comp.workWithCodex")}
            modelLabel={s.codexModelLabel(th.model)}
            onPickCodex={(m) => {
              s.setCodexModel(m);
              s.updateThread(th.id, (t) => ({ ...t, model: m }));
            }}
            onSend={(text) => s.sendCodex(text)}
            onVoice={voiceNote}
          />
        </div>
      ) : null}
      {/* Round 7: usage banner lives in the thread view, pinned below the
          composer (logged-in-08 shows the same placement in Work). */}
      {!s.showingEmpty ? (
        <div className="thread-banner-wrap">
          <UsageBanner />
        </div>
      ) : null}
      {shareOpen ? (
        <ShareDialog title={th.title} messages={shareMessages} onClose={() => setShareOpen(false)} />
      ) : null}
    </section>
  );
}
