/* Diff tab (right panel): Unstaged/Staged subtabs, changed-file list,
   and the first hunk of each inline diff. */
import { useApp } from "../../store";
import { IconFile } from "../Icons";

function DiffLines({ lines, startOld, startNew }: {
  lines: { t: "ctx" | "add" | "del"; s: string }[];
  startOld: number;
  startNew: number;
}) {
  let oldNo = startOld || 1;
  let newNo = startNew || 1;
  return (
    <>
      {lines.map((l, i) => {
        let o = "", n = "", sign = " ";
        if (l.t === "add") { n = String(newNo++); sign = "+"; }
        else if (l.t === "del") { o = String(oldNo++); sign = "−"; }
        else { o = String(oldNo++); n = String(newNo++); }
        return (
          <div key={i} className={"diff-line " + (l.t === "add" ? "add" : l.t === "del" ? "del" : "ctx")}>
            <span className="ln">{o}</span><span className="ln">{n}</span>
            <span className="sign">{sign}</span><span className="code">{l.s}</span>
          </div>
        );
      })}
    </>
  );
}

export function DiffPanel() {
  const s = useApp();
  const th = s.currentThread;
  /* Round 11: the detail header must agree with the thread's inline
     diff summary (vk-report: 21 files, +831 -44) even though only the
     3 captured file names are listed; the rest are noted as uncaptured. */
  const summaryMsg = th.messages.find((m) => m.role === "diffSummary");
  const summary = summaryMsg?.role === "diffSummary" ? summaryMsg : undefined;
  const n = summary ? summary.totalFiles : th.diffFiles.length;
  const hidden = summary ? summary.hidden : Math.max(0, n - th.diffFiles.length);
  return (
    <>
      <div className="panel-subtabs" id="diffSubtabs">
        <button className={"subtab" + (s.diffScope === "unstaged" ? " active" : "")} onClick={() => s.setDiffScope("unstaged")}>
          {s.t("panel.unstaged")}
        </button>
        <button className={"subtab" + (s.diffScope === "staged" ? " active" : "")} onClick={() => s.setDiffScope("staged")}>
          {s.t("panel.staged")}
        </button>
        <span className="subtab-note">
          {n ? `${n} ${n === 1 ? s.t("panel.fileChanged") : s.t("panel.filesChanged")}` : s.t("panel.noChanges")}
        </span>
      </div>
      <div id="panel-diff" className="panel-body scroll">
        {n ? (
          <>
            {th.diffFiles.map((f, i) => (
              <div key={f.file} className={"diff-file-row" + (i === 0 ? " active" : "")}>
                <span className={"f-status " + f.status.toLowerCase()}>{f.status}</span>
                <span className="f-name">{f.file}</span>
                <span className="chg"><span className="a">+{f.add}</span> <span className="d">−{f.del}</span></span>
              </div>
            ))}
            {hidden > 0 ? <p className="empty-note">{s.t("thread.moreFilesNote", { count: String(hidden) })}</p> : null}
            {th.messages.filter((m) => m.role === "diff").map((m) => m.role === "diff" ? (
              <div key={m.id} className="diff-hunk">
                <div className="diff-file"><span className="file-ico"><IconFile /></span>{m.file}</div>
                <DiffLines lines={m.lines.slice(0, 12)} startOld={m.startOld} startNew={m.startNew} />
              </div>
            ) : null)}
          </>
        ) : (
          <p className="empty-note">{s.t("panel.noChangesNote")}</p>
        )}
      </div>
    </>
  );
}
