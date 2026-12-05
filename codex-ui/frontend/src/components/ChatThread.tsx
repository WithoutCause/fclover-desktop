/* Chat thread: user/agent messages, Intelligent UI card, generated-image
   placeholder, Deep Research progress. Model labels use the verified
   display names (GPT-6.2 / GPT-6). */
import { useEffect, useRef } from "react";
import { useApp } from "../store";
import type { ChatMessage, IUCard } from "../data/mock";

function IUCardView({ iu, onOpenAsWork, onResearch }: { iu: IUCard; onOpenAsWork: () => void; onResearch: () => void }) {
  const s = useApp();
  return (
    <div className="iu-card">
      <div className="iu-head">{iu.title}<span className="iu-badge">{iu.badge}</span></div>
      <table className="iu-table">
        <thead><tr><th></th><th>{iu.cols[0]}</th><th>{iu.cols[1]}</th></tr></thead>
        <tbody>
          {iu.rows.map((r) => (
            <tr key={r[0]}>
              <td>{r[0]}</td>
              <td className={iu.winCol === 1 ? "win" : ""}>{r[1]}</td>
              <td className={iu.winCol === 2 ? "win" : ""}>{r[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="bar-chart">
        {iu.bars.map((b) => (
          <div key={b.label} className="bar-row">
            <span className="bar-label">{b.label}</span>
            <span className="bar-track"><span className={"bar-fill " + b.cls} style={{ width: `${b.pct}%` }} /></span>
            <span className="bar-val">{b.val}</span>
          </div>
        ))}
      </div>
      <div className="iu-actions">
        <button className="btn primary" onClick={onOpenAsWork}>{s.t("chat.openAsWork")}</button>
        <button className="btn" onClick={onResearch}>{s.t("chat.deepResearchThis")}</button>
      </div>
      <div className="iu-note">{iu.note}</div>
    </div>
  );
}

function GenImage() {
  return (
    <div className="gen-image">
      <svg viewBox="0 0 560 260" role="img" aria-label="Generated chart: GPT-6.2 vs GPT-6 monthly usage">
        <rect width="560" height="260" fill="#131313" />
        <text x="28" y="34" fill="#ececec" fontSize="15" fontWeight="600" fontFamily="sans-serif">GPT-6.2 vs GPT-6 — monthly usage, 2 h/day</text>
        <rect x="28" y="70" width="300" height="26" rx="5" fill="#10a37f" />
        <text x="338" y="88" fill="#a1a1a1" fontSize="12" fontFamily="monospace">GPT-6.2 input 21.4M</text>
        <rect x="28" y="112" width="170" height="26" rx="5" fill="#58a6ff" />
        <text x="208" y="130" fill="#a1a1a1" fontSize="12" fontFamily="monospace">Cache 12.1M</text>
        <rect x="28" y="154" width="110" height="26" rx="5" fill="#3fb950" />
        <text x="148" y="172" fill="#a1a1a1" fontSize="12" fontFamily="monospace">Output 7.8M</text>
        <text x="28" y="224" fill="#737373" fontSize="12" fontFamily="sans-serif">GPT-6.2: fast daily driver · GPT-6: long-horizon reasoning</text>
      </svg>
      <div className="gen-cap"><span>GPT-6.2 vs GPT-6 — monthly usage</span><span className="gen-tag">Images 2.6 · 1024 × 512</span></div>
    </div>
  );
}

export function ChatThread() {
  const s = useApp();
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [s.chatMessages]);
  return (
    <div id="chatBody" className="scroll view-body" ref={bodyRef}>
      {s.chatMessages.map((m: ChatMessage) => (
        <div key={m.id} className="msg">
          {m.role === "user" ? (
            /* Round 9 (Mac mac_chat_thread.jpg): no role header. A
               centred timestamp sits above the message, and the user
               message is a right-aligned bubble. */
            <>
              {m.time ? <div className="msg-time-center">{m.time}</div> : null}
              <div className="msg-user-wrap">
                <div className="msg user-bubble"><div className="msg-text">{m.text}</div></div>
              </div>
            </>
          ) : m.role === "agent" ? (
            /* Round 9 (Mac): no "ChatGPT · GPT-6.2" role header either —
               the agent turn is plain text with a "用时 {duration} ›"
               label above it. */
            <>
              {m.duration ? (
                <div className="msg-took">{s.t("chat.took", { duration: m.duration })} ›</div>
              ) : null}
              <div className="msg-text">{m.text}</div>
              {m.iu ? (
                <IUCardView
                  iu={m.iu}
                  onOpenAsWork={() => { s.showChatMode("work"); s.setWorkIsEmpty(false); }}
                  onResearch={() => s.startResearch()}
                />
              ) : null}
              {m.image ? <GenImage /> : null}
            </>
          ) : (
            <div className="research-progress">
              <div className="rp-head"><span className="spin" />{s.t("chat.researchTitle")}</div>
              <ul>
                {m.steps.map((step) => (
                  <li key={step.text} className={step.state}>{step.state === "done" ? "✓ " : "· "}{step.text}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
