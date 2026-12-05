/* Codex empty state (logged-in-03): centred "What should we build?",
   "Do anything" composer, "Ask for approval" chip. Round 7 removed the
   usage banner and the "This computer / Choose project" row — 03 (fresh
   empty state) has neither; the banner now lives in the thread view
   (CodexView), per 07a/08. The four suggestion tiles of the old
   independent Codex app are gone — the real empty state has none. */
import { useApp } from "../store";
import { Composer } from "./Composer";
import { IconPlus, IconSparkle } from "./Icons";
import type { VoiceLang } from "../store";

/* Shared usage-exhausted banner (logged-in-04/08/30): used by the Codex
   thread view and the Work view, not by the empty state. */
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
  return (
    <div id="emptyState" className="scroll" style={{ display: "flex", flexDirection: "column" }}>
      <div className="empty-inner" style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <svg className="empty-mark" viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">
          <path d="M12 2.5 21 12l-9 9.5L3 12l9-9.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M12 7.5 16.5 12 12 16.5 7.5 12 12 7.5Z" fill="currentColor" />
        </svg>
        <h1>{s.t("empty.title")}</h1>
      </div>
      <div style={{ flex: "none", padding: "0 20px 10px" }}>
        <Composer
          variant="codex"
          placeholder={s.t("empty.doAnything")}
          onSend={(text) => s.sendCodex(text)}
          onVoice={voiceNote}
        />
        <div className="composer-ask-row">
          <button
            className={"chip chip-btn" + (s.approveOn ? " on" : "")}
            onClick={s.toggleApprove}
            title={s.t("comp.approveForMe")}
          >
            <IconPlus size={12} /> {s.approveOn ? s.t("comp.approveForMeOn") : s.t("empty.askApproval")}
          </button>
        </div>
      </div>
    </div>
  );
}
