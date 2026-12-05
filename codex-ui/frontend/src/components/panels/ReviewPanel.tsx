/* Review tab (right panel): last-turn review findings for the thread. */
import { useApp } from "../../store";

export function ReviewPanel() {
  const s = useApp();
  const th = s.currentThread;
  return (
    <div id="panel-review" className="panel-body scroll">
      <div className="review-head">{s.t("panel.reviewLastTurn")}{th.title}</div>
      {th.review.map((r, i) => (
        <div key={i} className="review-item">
          <span className={"sev " + r.cls}>{r.sev}</span>
          <span className="r-text">{r.text}{r.file ? <span className="r-file">{r.file}</span> : null}</span>
        </div>
      ))}
    </div>
  );
}
