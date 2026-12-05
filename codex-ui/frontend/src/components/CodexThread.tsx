/* Codex thread: user/agent messages, plan card, tool calls, inline diff
   (with inline edit), approval card. All data is local mock data. */
import { useEffect, useRef, useState } from "react";
import { useApp } from "../store";
import type { ThreadMessage } from "../data/mock";
import { IconEdit, IconFile, IconTerm, IconWarn } from "./Icons";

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

function DiffMessage({ m }: { m: Extract<ThreadMessage, { role: "diff" }> }) {
  const s = useApp();
  const [draft, setDraft] = useState("");
  const editing = s.editingDiffId === m.id;
  useEffect(() => {
    if (editing) {
      setDraft(m.lines.filter((l) => l.t === "add").map((l) => l.s.replace(/^\+/, "")).join("\n"));
    }
  }, [editing, m]);
  if (editing) {
    return (
      <div className="diff-inline">
        <div className="diff-file">
          <span className="file-ico"><IconFile /></span>{m.file}
          <span className="chg">{s.t("thread.editingAdded")}</span>
        </div>
        <div className="diff-edit">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
        </div>
        <div className="diff-edit-btns">
          <button
            className="btn primary"
            onClick={() => {
              const newAdds = draft.split("\n").map((x) => ({ t: "add" as const, s: "+" + x }));
              const merged: { t: "ctx" | "add" | "del"; s: string }[] = [];
              let ai = 0;
              m.lines.forEach((l) => {
                if (l.t === "add") { if (ai < newAdds.length) merged.push(newAdds[ai++]); }
                else merged.push(l);
              });
              while (ai < newAdds.length) merged.push(newAdds[ai++]);
              s.updateThread(s.currentThread.id, (th) => ({
                ...th,
                messages: th.messages.map((msg) =>
                  msg.id === m.id && msg.role === "diff"
                    ? { ...msg, lines: merged, add: newAdds.length } : msg)
              }));
              s.setEditingDiffId(null);
            }}
          >
            {s.t("thread.saveEdit")}
          </button>
          <button className="btn" onClick={() => s.setEditingDiffId(null)}>{s.t("thread.cancel")}</button>
          <span className="note" style={{ alignSelf: "center", fontSize: 12, color: "var(--text-3)" }}>
            {s.t("thread.localOnly")}
          </span>
        </div>
      </div>
    );
  }
  return (
    <div className="diff-inline">
      <div className="diff-file">
        <span className="file-ico"><IconFile /></span>{m.file}
        <span className="chg">
          <span className="a">+{m.add}</span> {m.del ? <span className="d">−{m.del}</span> : null}
        </span>
        <button className="diff-edit-btn" onClick={() => s.setEditingDiffId(m.id)}>
          {s.t("thread.editInline")}
        </button>
      </div>
      <DiffLines lines={m.lines} startOld={m.startOld} startNew={m.startNew} />
    </div>
  );
}

function DiffSummaryMessage({ m }: { m: Extract<ThreadMessage, { role: "diffSummary" }> }) {
  const s = useApp();
  const [expanded, setExpanded] = useState(false);
  const [reverted, setReverted] = useState(false);
  if (reverted) {
    return <div className="thread-notice">{s.t("thread.reverted")}</div>;
  }
  return (
    <div className="diff-summary">
      <div className="diff-sum-head">
        <span className="file-ico"><IconFile /></span>
        <span>{s.t("thread.filesEdited", { count: String(m.totalFiles) })}</span>
        <span className="chg">
          <span className="a">+{m.add}</span> <span className="d">−{m.del}</span>
        </span>
      </div>
      <ul className="diff-sum-files">
        {m.files.map((f) => (
          <li key={f.file}>
            <span className="diff-sum-file">{f.file}</span>
            <span className="chg">
              <span className="a">+{f.add}</span> <span className="d">−{f.del}</span>
            </span>
          </li>
        ))}
      </ul>
      {m.hidden > 0 ? (
        expanded ? (
          <div className="diff-sum-more">{s.t("thread.moreFilesNote", { count: String(m.hidden) })}</div>
        ) : (
          <button className="diff-sum-more-btn" onClick={() => setExpanded(true)}>
            {s.t("thread.showMoreFiles", { count: String(m.hidden) })}
          </button>
        )
      ) : null}
      <div className="diff-sum-actions">
        <button className="btn" onClick={() => setReverted(true)}>{s.t("thread.revert")}</button>
        <button
          className="btn primary"
          onClick={() => { s.setPanel("diff"); s.setPanelDetail("diff"); s.setPanelOpen(true); }}
        >
          {s.t("thread.viewChanges")}
        </button>
      </div>
    </div>
  );
}

function MessageView({ m }: { m: ThreadMessage }) {
  const s = useApp();
  if (m.role === "notice") {
    return (
      <div className="thread-notice">
        {m.kind === "context" ? s.t("notice.contextCompressed") : s.t("notice.usageLimit")}
      </div>
    );
  }
  if (m.role === "diffSummary") {
    return <DiffSummaryMessage m={m} />;
  }
  if (m.role === "quota") {
    /* Round 9 (Mac mac_codex_thread.jpg): the "目标使用受限" card under
       the diff summary — detail line plus the countdown. */
    return (
      <div className="quota-card">
        <div className="quota-title">{s.t("thread.targetLimited")}</div>
        <div className="quota-detail">{m.detail}</div>
        <div className="quota-count">{m.countdown}</div>
      </div>
    );
  }
  if (m.role === "user") {
    /* Round 9 (Mac mac_codex_thread.jpg): the user message is plain
       text, no "You" header and no bubble. */
    return <div className="msg-text">{m.text}</div>;
  }
  if (m.role === "agent") {
    /* Round 9 (Mac): no "Codex · GPT-6.2 Sol" role header on agent
       turns either — plain text. */
    return <div className="msg-text">{m.text}</div>;
  }
  if (m.role === "plan") {
    const done = m.steps.filter((x) => x.state === "done").length;
    return (
      <div className="plan">
        <div className="plan-head">
          <div className="plan-title">{s.t("thread.plan")}</div>
          <div className="plan-progress">{done}/{m.steps.length} {s.t("misc.done")}</div>
        </div>
        <ul>
          {m.steps.map((step) => (
            <li key={step.text} className={step.state}>
              <span className="plan-check">{step.state === "done" ? "✓" : ""}</span>
              <span className="plan-text">{step.text}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (m.role === "tool") {
    return (
      <div className="tool-call">
        <div className="tool-head">
          <span className="tool-ico">{m.icon === "term" ? <IconTerm /> : m.icon === "file" ? <IconFile /> : <IconEdit />}</span>
          <span className="tool-name">{m.name}</span>
          <span className="tool-cmd">{m.cmd}</span>
          <span className="tool-status"><span className="ok">✓</span> {m.status}</span>
        </div>
        <div className="tool-out">{m.output}</div>
      </div>
    );
  }
  if (m.role === "diff") {
    return <DiffMessage m={m} />;
  }
  // approval
  const result = m.state === "approved" ? s.t("thread.approved") : m.state === "denied" ? s.t("thread.denied") : m.text;
  return (
    <div className="approval">
      <div className="approval-title">
        <span className="warn-ico"><IconWarn /></span>{s.t("thread.approvalTitle")}
      </div>
      <p>{result}</p>
      <div className="row">
        <button
          className="btn primary"
          disabled={m.state !== null}
          onClick={() => s.updateThread(s.currentThread.id, (th) => ({
            ...th,
            messages: th.messages.map((msg) => msg.id === m.id && msg.role === "approval" ? { ...msg, state: "approved" as const } : msg)
          }))}
        >
          {s.t("thread.approve")}
        </button>
        <button
          className="btn"
          disabled={m.state !== null}
          onClick={() => s.updateThread(s.currentThread.id, (th) => ({
            ...th,
            messages: th.messages.map((msg) => msg.id === m.id && msg.role === "approval" ? { ...msg, state: "denied" as const } : msg)
          }))}
        >
          {s.t("thread.deny")}
        </button>
        <span className="note">{s.t("thread.approvalNote")}</span>
      </div>
    </div>
  );
}

export function CodexThread() {
  const s = useApp();
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [s.currentThread]);
  return (
    <div id="threadBody" className="scroll" ref={bodyRef}>
      {s.currentThread.messages.map((m) => (
        <div key={m.id} className="msg"><MessageView m={m} /></div>
      ))}
    </div>
  );
}
