/* Codex empty state.
   Round 8 (Mac mac_codex_empty.jpg, project vibekanban研究): the hero
   mark is a cloud outline containing ">_" (not the diamond), the title
   is project-aware ("我们应该在vibekanban研究中做些什么？"), and — when
   usage is exhausted, as on the user's Mac — the usage banner and the
   "此计算机 / {project}" row sit above the composer. (The fresh empty
   state in logged-in-03 has neither; the mock account mirrors the
   Mac's exhausted state, so both are shown.) The composer placeholder
   is "随心输入". The four suggestion tiles of the old independent
   Codex app are gone — the real empty state has none. */
import { useApp } from "../store";
import { PROJECT_SUGGESTIONS, SIDEBAR_THREADS } from "../data/mock";
import { Composer } from "./Composer";
import { IconCloudTerminal, IconSparkle } from "./Icons";
import type { VoiceLang } from "../store";

/* Shared usage-exhausted banner (logged-in-04/08/30, Mac): used by the
   Codex thread view, the Work view, and — when exhausted — the Codex
   empty state. */
export function UsageBanner() {
  const s = useApp();
  return (
    <div className="usage-banner">
      <span className="ub-ico"><IconSparkle size={16} /></span>
      <span>
        <span className="ub-title">{s.t("banner.usageOut")}</span><br />
        {s.t("banner.usageOutSub")}
      </span>
      <span className="ub-actions">
        <button className="btn">{s.t("banner.resetUsage")}</button>
        <button className="btn upgrade">✦ {s.t("banner.upgrade")}</button>
      </span>
    </div>
  );
}

export function CodexEmpty() {
  const s = useApp();
  const voiceNote = (lang: VoiceLang) => {
    const label = lang === "zh" ? "中文" : "English";
    s.sendCodex(`Voice (${label}) — (Mock — no microphone is used.)`);
  };
  /* The empty state belongs to the sidebar-selected project
     (vibekanban研究 on the Mac); fall back to the current thread. */
  const project = (s.sidebarActiveId ? SIDEBAR_THREADS[s.sidebarActiveId]?.project : undefined)
    ?? s.currentThread.project;
  /* Round 9 (Mac mac_codex_empty.jpg): the mlms empty state shows a
     suggestion chip above the banner; other projects show none. The
     "…" pill in the project row also appears only for mlms — what
     opens it is unverified. */
  const suggestion = PROJECT_SUGGESTIONS[project];
  return (
    <div id="emptyState" className="scroll" style={{ display: "flex", flexDirection: "column" }}>
      <div className="empty-inner" style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div className="empty-mark"><IconCloudTerminal size={48} /></div>
        <h1>{s.t("empty.titleInProject", { project })}</h1>
      </div>
      <div style={{ flex: "none", padding: "0 20px 10px" }}>
        {suggestion ? (
          <button className="empty-suggestion" onClick={() => s.sendCodex(suggestion)}>
            {suggestion}
          </button>
        ) : null}
        <div className="empty-banner-wrap">
          <UsageBanner />
        </div>
        <div className="empty-project-row">
          <span className="empty-chip">{s.t("empty.thisComputer")}</span>
          <span className="empty-chip">{project}</span>
          {project === "mlms" ? <span className="empty-chip empty-chip-more">…</span> : null}
        </div>
        <Composer
          variant="codex"
          placeholder={s.t("empty.doAnything")}
          onSend={(text) => s.sendCodex(text)}
          onVoice={voiceNote}
        />
      </div>
    </div>
  );
}
