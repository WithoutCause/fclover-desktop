/* Codex view: header (repo picker, Local / Worktree / Cloud, status pill,
   panel toggle), then the empty state or the thread, then the composer
   with context chips. */
import { useApp } from "../store";
import { CodexEmpty, UsageBanner } from "./CodexEmpty";
import { CodexThread } from "./CodexThread";
import { Composer } from "./Composer";
import { NavHistory } from "./NavHistory";
import { IconPanel } from "./Icons";
import type { VoiceLang } from "../store";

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
          <div className="crumbs">
            <span id="crumbProject">{th.project}</span>
            <span className="crumb-sep">/</span>
            <span id="crumbBranch">{th.branch}</span>
          </div>
        </div>
        <div className="head-right">
          <NavHistory />
          <div className="picker-wrap repo-picker">
            <select value={s.repo} onChange={(e) => s.setRepo(e.target.value)} title={s.t("sel.repo")}>
              <option value="codex-ui">codex-ui</option>
              <option value="api-server">api-server</option>
              <option value="mygo-replica">mygo-replica</option>
            </select>
            <svg className="picker-chev" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div className="mode-seg" id="modeSeg" role="tablist" aria-label="Execution mode">
            {(["Local", "Worktree", "Cloud"] as const).map((m) => (
              <button
                key={m}
                className={"mode-btn" + (s.execMode === m ? " active" : "")}
                onClick={() => s.setExecMode(m)}
              >
                {s.t(m === "Local" ? "mode.local" : m === "Worktree" ? "mode.worktree" : "mode.cloud")}
              </button>
            ))}
          </div>
          <span className={"status-pill " + th.status} id="headStatus">
            <span className="pulse-dot" />{th.statusLabel}
          </span>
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
            placeholder={s.t("empty.doAnything")}
            onSend={(text) => s.sendCodex(text)}
            onVoice={voiceNote}
          />
          <div className="context-chips">
            <span className="chip"><span className="chip-dot" /><span>{th.project}</span></span>
            <span className="chip">{s.execMode}</span>
            <span className="chip">{th.branch}</span>
            <span className="chip">{s.sandbox}</span>
            <span className="chip">{s.codexModel} · {s.effort}</span>
            <button
              className={"chip chip-btn" + (s.approveOn ? " on" : "")}
              onClick={s.toggleApprove}
              title={s.t("comp.approveForMe")}
            >
              {s.approveOn ? s.t("comp.approveForMeOn") : s.t("comp.approveForMe")}
            </button>
          </div>
          <div className="composer-hint">{s.t("comp.hintCodex")}</div>
        </div>
      ) : null}
      {/* Round 7: usage banner lives in the thread view, pinned below the
          composer (logged-in-08 shows the same placement in Work); the
          fresh empty state (logged-in-03) has no banner. */}
      {!s.showingEmpty ? (
        <div className="thread-banner-wrap">
          <UsageBanner />
        </div>
      ) : null}
    </section>
  );
}
