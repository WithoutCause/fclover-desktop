/* ChatGPT · Work view (logged-in-05/08/29).
   Empty state: "What should we work on?", "Work with ChatGPT" composer,
   Choose project / Files / Plugins row, "GPT-6.1 Sol Light", and the
   5-hour usage-limit banner. Thread state: the Q4 research brief with
   four deliverables, the 1Password banner and the built-in browser pane. */
import { useApp } from "../store";
import { WORK_DELIVERABLES } from "../data/mock";
import { Composer } from "./Composer";
import { ModeSwitcher } from "./ModeSwitcher";
import { NavHistory } from "./NavHistory";
import { IconFolder, IconGlobe, IconLock, IconPanel, IconSparkle } from "./Icons";
import type { VoiceLang } from "../store";

function UsageBanner() {
  const s = useApp();
  return (
    <div className="usage-banner">
      <span className="ub-ico"><IconSparkle size={16} /></span>
      <span>
        <span className="ub-title">{s.t("banner.workLimit")}</span><br />
        {s.t("banner.workLimitSub")}
      </span>
      <span className="ub-actions">
        <button className="btn">{s.t("banner.addCredits")}</button>
        <button className="btn upgrade">✦ {s.t("banner.upgrade")}</button>
      </span>
    </div>
  );
}

export function WorkView() {
  const s = useApp();
  const d = WORK_DELIVERABLES.find((x) => x.id === s.workDeliverable) ?? WORK_DELIVERABLES[0];
  const voiceNote = (lang: VoiceLang) => {
    const label = lang === "zh" ? "中文" : "English";
    s.sendWork(`Voice (${label}) — (Mock — no microphone is used.)`);
  };
  const toolNote = () => s.sendWork("(Mock) Attach — nothing is uploaded.");

  if (s.workIsEmpty) {
    return (
      <section id="viewWork" className="centre-view">
        <header className="view-head view-head-centered">
          <div className="head-left">
            <div className="thread-title">Work</div>
            <div className="crumbs">ChatGPT · Work</div>
          </div>
          <div className="head-center"><ModeSwitcher /></div>
          <div className="head-right"><NavHistory /></div>
        </header>
        <div className="chat-home">
          <h1>{s.t("work.whatWorkOn")}</h1>
          <Composer
            variant="work"
            placeholder={s.t("work.workWith")}
            onSend={(text) => { s.sendWork(text); s.setWorkIsEmpty(false); }}
            onVoice={voiceNote}
            onTool={toolNote}
          />
          <div className="work-under-row">
            <button onClick={() => s.showSimple("space")}><IconFolder size={14} /> {s.t("empty.chooseProject")}</button>
            <button onClick={() => s.showSimple("space")}><IconFolder size={14} /> {s.t("rail.files")}</button>
            <button onClick={() => s.showSimple("plugins")}><IconGlobe size={14} /> {s.t("nav.plugins")}</button>
          </div>
          <div style={{ height: 48 }} />
          <UsageBanner />
        </div>
      </section>
    );
  }

  return (
    <section id="viewWork" className="centre-view">
      <header className="view-head view-head-centered">
        <div className="head-left">
          <div className="thread-title">AI coding assistants — Q4 research brief</div>
          <div className="crumbs">Work · GPT-6 · 4 deliverables</div>
        </div>
        <div className="head-center"><ModeSwitcher /></div>
        <div className="head-right">
          <NavHistory />
          <button className="tool-btn" onClick={() => s.setBrowserOpen(!s.browserOpen)} title={s.t("misc.openBrowser")}>
            <IconGlobe />
          </button>
          {/* Round 9 (Mac mac_chat_thread.jpg): the thread header has a
              panel toggle — the "更改" panel opens beside a Work thread
              too. */}
          <button className="icon-btn" onClick={s.togglePanel} title={s.t("misc.togglePanel")}>
            <IconPanel />
          </button>
        </div>
      </header>
      <div id="workBody" className="scroll view-body">
        <div className="banner-1p">
          <span className="lock-ico"><IconLock /></span>
          <span>{s.t("work.banner")}</span>
        </div>
        <div className="work-section">
          <h2>{s.t("work.briefH")}</h2>
          <p>Three weeks of hands-on testing, six assistants, 40 agentic tasks — multi-file edits, test repair, PR review. Sources: vendor docs, model cards, and our own runs in Codex (Local and Cloud).</p>
          <ul className="findings">
            <li><b>GPT-6.2 wins on speed:</b> median task done in 6 min, lowest cost per completed task.</li>
            <li><b>GPT-6 wins on long tasks:</b> refactors over 30 min finished without losing context.</li>
            <li><b>Shared quota changes the math:</b> since December, ChatGPT and Codex draw from one pool — Instant chats don&apos;t count.</li>
          </ul>
        </div>
        <div className="work-section"><h2>{s.t("work.deliverH")}</h2></div>
        <div className="deliver-grid">
          {WORK_DELIVERABLES.map((x) => (
            <button
              key={x.id}
              className={"deliver-card" + (x.id === s.workDeliverable ? " active" : "")}
              onClick={() => s.setWorkDeliverable(x.id)}
            >
              <span className={"deliver-ico " + x.ico}>{x.icoText}</span>
              <span>
                <span className="deliver-title">{x.title}</span>
                <span className="deliver-meta" style={{ display: "block" }}>{x.meta}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="deliver-detail">
          <div className="dd-head">{d.detailTitle}<span className="dd-tag">{d.detailTag}</span></div>
          {d.detailTable ? (
            <>
              <table>
                <thead><tr>{d.detailTable[0].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {d.detailTable.slice(1).map((r) => (
                    <tr key={r.join("|")}>{r.map((c) => <td key={c}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
              <div className="dd-body">{d.detail}</div>
            </>
          ) : (
            <div className="dd-body">{d.detail}</div>
          )}
        </div>
        {s.browserOpen ? (
          <div className="browser-pane">
            <div className="browser-bar">
              <span className="browser-url">vendor.example/pricing — built-in browser (separate from your system browser)</span>
              <button className="btn" onClick={() => s.setBrowserOpen(false)}>{s.t("cust.close")}</button>
            </div>
            <div className="browser-body">
              <h3>Vendor pricing — December 2026</h3>
              <p>SubQ Savant 1.4 — $0.10 / 1M input, $0.50 / 1M output. MiniMax M4 — $0.80 / $3.10. Z.ai GLM 5.4 — $1.40 / $4.40. (Mock page — the built-in browser renders real pages in the desktop app; here it is sample text.)</p>
              <p>Work can read pages you open here and cite them in the brief, with your permission.</p>
            </div>
          </div>
        ) : null}
        {s.workNotes.map((n, i) => (
          <div key={i} className="work-section">
            <p className="tool-note">You: {n} — (Mock reply — no backend connected.) Work would revise the brief or a deliverable here; the note is recorded locally only.</p>
          </div>
        ))}
      </div>
      <div className="composer-wrap">
        <Composer
          variant="work"
          placeholder={s.t("comp.keepResearching")}
          onSend={(text) => s.sendWork(text)}
          onVoice={voiceNote}
          onTool={toolNote}
        />
        <div className="composer-hint">{s.t("comp.hintWork")}</div>
      </div>
    </section>
  );
}
