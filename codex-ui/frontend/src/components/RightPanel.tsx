/* Right review panel shell (Codex only). The panel bodies live in
   panels.tsx / PRPanel.tsx. */
import { useApp } from "../store";
import { DiffPanel } from "./panels/DiffPanel";
import { TerminalPanel } from "./panels/TerminalPanel";
import { ReviewPanel } from "./panels/ReviewPanel";
import { PRPanel } from "./PRPanel";
import { IconClose } from "./Icons";

export function RightPanel() {
  const s = useApp();
  const th = s.currentThread;
  const n = th.diffFiles.length;
  return (
    <aside id="rightPanel">
      <div className="panel-tabs">
        {(["diff", "terminal", "review", "pr"] as const).map((p) => (
          <button
            key={p}
            className={"panel-tab" + (s.panel === p ? " active" : "")}
            onClick={() => s.setPanel(p)}
          >
            {s.t(p === "diff" ? "panel.diff" : p === "terminal" ? "panel.terminal" : p === "review" ? "panel.review" : "panel.pr")}
          </button>
        ))}
        <button className="icon-btn panel-close" onClick={() => s.setPanelOpen(false)} title={s.t("misc.closePanel")}>
          <IconClose />
        </button>
      </div>
      {s.panel === "diff" ? <DiffPanel /> : null}
      {s.panel === "terminal" ? <TerminalPanel /> : null}
      {s.panel === "review" ? <ReviewPanel /> : null}
      {s.panel === "pr" ? <PRPanel /> : null}
      {s.panel === "diff" ? (
        <div className="panel-foot" id="panelFoot">
          <span id="footChanges">
            {n ? (<><span className="a">+{th.diffAdd}</span> <span className="d">−{th.diffDel}</span></>) : s.t("panel.noChanges")}
          </span>
          <span className="foot-sep">·</span>
          <span id="footModel">{s.codexModelLabel()}</span>
        </div>
      ) : null}
    </aside>
  );
}
