/* Codex view: header, then the empty state or the thread, then the
   composer. Round 8 (Mac mac_codex_thread.jpg / mac_codex_empty.jpg):
   the header is just the thread title + back/forward + "…" + share +
   panel toggle — no repo picker, no Local/Worktree/Cloud segmented
   control, no status pill, no project/branch crumbs. The thread
   composer has no context-chips row and no hint line below it; its
   placeholder is "和 Codex 一起工作". */
import { useState } from "react";
import { useApp } from "../store";
import { CodexEmpty, UsageBanner } from "./CodexEmpty";
import { CodexThread } from "./CodexThread";
import { Composer } from "./Composer";
import { NavHistory } from "./NavHistory";
import { Popover } from "./Menu";
import { IconMore, IconPanel, IconShare } from "./Icons";
import type { VoiceLang } from "../store";

function MoreMenu() {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const items: { label: string }[] = [
    { label: s.t("menu.rename") },
    { label: s.t("menu.duplicate") },
    { label: s.t("menu.archive") },
    { label: s.t("menu.deleteThread") }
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
            <button key={it.label} className="menu-item" onClick={() => setAnchor(null)}>
              <span>{it.label}</span>
            </button>
          ))}
        </Popover>
      ) : null}
    </>
  );
}

function ShareButton() {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <button
        className="icon-btn"
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        title={s.t("share.title")}
      >
        <IconShare />
      </button>
      {anchor ? (
        <Popover anchor={anchor} onClose={() => setAnchor(null)} className="mini-menu">
          <div className="menu-label">{s.t("share.title")}</div>
          <button className="menu-item" onClick={() => setAnchor(null)}>
            <span>{s.t("share.copyLink")}</span>
          </button>
        </Popover>
      ) : null}
    </>
  );
}

export function CodexView() {
  const s = useApp();
  const th = s.currentThread;
  const voiceNote = (lang: VoiceLang) => {
    const label = lang === "zh" ? "中文" : "English";
    s.sendCodex(`Voice (${label}) — (Mock — no microphone is used.)`);
  };
  return (
    <section id="viewCodex" className="centre-view">
      <header id="threadHead">
        <div className="head-left">
          <div className="thread-title" id="threadTitle">
            {s.showingEmpty ? s.t("thread.new") : th.title}
          </div>
        </div>
        <div className="head-right">
          <NavHistory />
          <MoreMenu />
          <ShareButton />
          <button className="icon-btn" onClick={s.togglePanel} title={s.t("misc.togglePanel")}>
            <IconPanel />
          </button>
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
    </section>
  );
}
