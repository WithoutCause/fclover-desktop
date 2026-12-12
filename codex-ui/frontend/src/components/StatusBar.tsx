/* Bottom status bar: repo / branch / mode / sandbox / tokens (Codex) or
   the current product and model (ChatGPT), plus remaining quota. */
import { useApp } from "../store";

export function StatusBar() {
  const s = useApp();
  const th = s.currentThread;
  if (s.app === "codex") {
    return (
      <footer id="statusBar">
        <span className="status-item">
          <span className="branch-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="12" height="12"><circle cx="6" cy="6" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="6" cy="18" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="18" cy="8" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M6 8.4v7.2M18 10.4c0 3.4-4 2.6-7 4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          </span>
          <span id="sbBranch">{th.branch}</span>
          <span className="status-sep">·</span>
          <span id="sbMode">{s.execMode === "Local" ? s.t("status.local") : s.execMode}</span>
          <span className="status-sep">·</span>
          <span id="sbSandbox">{s.sandbox === "Full access" ? s.t("status.fullAccess") : s.sandbox}</span>
        </span>
        <span className="status-right">
          <span id="sbTokens">{th.tokens}</span>
          <span className="status-sep">·</span>
          <span id="sbQuota">{s.t("status.quotaReset")}</span>
        </span>
      </footer>
    );
  }
  const label = s.view === "work"
    ? `${s.t("status.work")} · GPT-6.1 Sol Light`
    : s.view === "chat"
      ? `${s.t("status.chat")} · GPT-6.2`
      : s.view === "settings"
        ? s.t("misc.settings")
        : s.t("status.spaceTools");
  return (
    <footer id="statusBar">
      <span className="status-item">
        <span>ChatGPT</span>
        <span className="status-sep">·</span>
        <span>{label}</span>
      </span>
      <span className="status-right">
        <span>{s.t("status.quotaReset")}</span>
      </span>
    </footer>
  );
}
