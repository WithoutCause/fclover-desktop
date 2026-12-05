/* PR review tab (right panel). */
import { useApp } from "../store";
import { PR_DATA } from "../data/mock";

export function PRPanel() {
  const s = useApp();
  return (
    <div id="panel-pr" className="panel-body scroll">
      <div className="review-head">{s.t("panel.prReview")}</div>
      <div className="pr-item">
        <div className="pr-title">{PR_DATA.title}</div>
        <div className="pr-meta">{PR_DATA.meta}</div>
      </div>
      {PR_DATA.comments.map((c, i) => (
        <div key={i} className="pr-comment">
          <span className={"sev " + c.cls}>{c.sev}</span>
          <span className="r-text">
            <b style={{ color: "var(--text)" }}>{c.who}</b> — {c.text}
            <span className="r-file">{c.file}</span>
          </span>
        </div>
      ))}
      <div className="pr-actions">
        <button className="btn primary" onClick={() => s.setPrDecision(s.t("pr.approved"))}>
          {s.t("thread.approve")}
        </button>
        <button className="btn" onClick={() => s.setPrDecision(s.t("pr.changesRequested"))}>
          {s.t("pr.requestChanges")}
        </button>
      </div>
      {s.prDecision ? <div className="pr-status">{s.prDecision}</div> : null}
    </div>
  );
}
