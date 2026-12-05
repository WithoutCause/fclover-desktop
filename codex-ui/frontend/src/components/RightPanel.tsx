/* Right panel (round 9, Mac mac_chat_thread.jpg / mac_codex_thread.jpg).
   The Mac has no Diff/Terminal/Review/PR tab bar: it is a single
   outputs panel. Codex threads title it "输出内容" (with a
   创建输出内容 row, a 侧边聊天 section and a 来源 section); Chat/Work
   threads title it "更改" (with the diff line "mlms · main +2,002
   −25", an 输出内容 section, 创建输出内容 and a 来源 section). Both
   end with 查看全部. The old tabbed detail views (Diff / Terminal /
   Review / PR) survive as detail views behind 查看全部 / 创建输出
   内容, with a back button — they are how the panel's contents are
   inspected, not the panel's top level. */
import { useApp } from "../store";
import { PANEL_MOCK } from "../data/mock";
import { DiffPanel } from "./panels/DiffPanel";
import { TerminalPanel } from "./panels/TerminalPanel";
import { ReviewPanel } from "./panels/ReviewPanel";
import { PRPanel } from "./PRPanel";
import { IconClose } from "./Icons";
import type { PanelId } from "../store";

const DETAIL_TITLES: Record<PanelId, "panel.diff" | "panel.terminal" | "panel.review" | "panel.pr"> = {
  diff: "panel.diff",
  terminal: "panel.terminal",
  review: "panel.review",
  pr: "panel.pr"
};

export function RightPanel() {
  const s = useApp();
  const th = s.currentThread;
  const isCodex = s.app === "codex" && !s.showingEmpty;
  const title = isCodex ? s.t("panel.outputs") : s.t("panel.changes");
  const openDetail = (p: PanelId) => { s.setPanel(p); s.setPanelDetail(p); };

  if (s.panelDetail) {
    const d = s.panelDetail;
    return (
      <aside id="rightPanel">
        <div className="panel-detail-head">
          <button className="panel-back" onClick={() => s.setPanelDetail(null)}>
            ‹ {s.t("panel.back")}
          </button>
          <span className="panel-detail-title">{s.t(DETAIL_TITLES[d])}</span>
          <button className="icon-btn panel-close" onClick={() => s.setPanelOpen(false)} title={s.t("misc.closePanel")}>
            <IconClose />
          </button>
        </div>
        <div className="panel-tabs">
          {(["diff", "terminal", "review", "pr"] as const).map((p) => (
            <button
              key={p}
              className={"panel-tab" + (d === p ? " active" : "")}
              onClick={() => s.setPanelDetail(p)}
            >
              {s.t(DETAIL_TITLES[p])}
            </button>
          ))}
        </div>
        {d === "diff" ? <DiffPanel /> : null}
        {d === "terminal" ? <TerminalPanel /> : null}
        {d === "review" ? <ReviewPanel /> : null}
        {d === "pr" ? <PRPanel /> : null}
        {d === "diff" ? (
          <div className="panel-foot" id="panelFoot">
            <span id="footChanges">
              {th.diffFiles.length ? (<><span className="a">+{th.diffAdd}</span> <span className="d">−{th.diffDel}</span></>) : s.t("panel.noChanges")}
            </span>
            <span className="foot-sep">·</span>
            <span id="footModel">{s.codexModelLabel()}</span>
          </div>
        ) : null}
      </aside>
    );
  }

  return (
    <aside id="rightPanel">
      <div className="panel-head">
        <span className="panel-title">{title}</span>
        <button className="icon-btn panel-close" onClick={() => s.setPanelOpen(false)} title={s.t("misc.closePanel")}>
          <IconClose />
        </button>
      </div>
      <div className="panel-body scroll">
        {isCodex ? (
          <>
            <button className="panel-create" onClick={() => openDetail("diff")}>
              {s.t("panel.createOutput")}
            </button>
            <div className="panel-sec">{s.t("panel.sideChat")}</div>
            {PANEL_MOCK.sideChat.map((item) => (
              <div key={item} className="panel-row">{item}</div>
            ))}
            <div className="panel-sec">{s.t("panel.sources")}</div>
            {PANEL_MOCK.codexSources.map((src) => (
              <button key={src} className="panel-row" onClick={() => openDetail("diff")}>{src}</button>
            ))}
          </>
        ) : (
          <>
            <div className="panel-changes-line">
              {PANEL_MOCK.changesLine.project} · {PANEL_MOCK.changesLine.branch} +{PANEL_MOCK.changesLine.add.toLocaleString("en-US")} −{PANEL_MOCK.changesLine.del}
            </div>
            <div className="panel-sec">{s.t("panel.outputs")}</div>
            <button className="panel-create" onClick={() => openDetail("diff")}>
              {s.t("panel.createOutput")}
            </button>
            <div className="panel-sec">{s.t("panel.sources")}</div>
            {PANEL_MOCK.chatSources.map((src) => (
              <button key={src} className="panel-row" onClick={() => openDetail("diff")}>{src}</button>
            ))}
          </>
        )}
        <button className="panel-view-all" onClick={() => openDetail("diff")}>
          {s.t("panel.viewAll")}
        </button>
      </div>
    </aside>
  );
}
