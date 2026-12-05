/* ChatGPT · Chat view.
   Round 9 (Mac mac_chat_home.jpg / mac_chat_thread.jpg): the header
   differs by state. Home shows only the centred Chat/Work switch and
   a 临时对话 button on the right — no thread title, no crumbs, no
   history, no share. A thread shows the title + back/forward + "…"
   (one item: 在新聊天中创建分支) + 分享 (opens the share dialog) +
   摘要 toggle (checked) + panel toggle — no Chat/Work switch, no
   crumbs. The thread composer is the single-line capsule; there is no
   hint line under it. */
import { useState } from "react";
import { useApp } from "../store";
import { ChatHome } from "./ChatHome";
import { ChatThread } from "./ChatThread";
import { Composer } from "./Composer";
import { ModeSwitcher } from "./ModeSwitcher";
import { NavHistory } from "./NavHistory";
import { ShareDialog } from "./ShareDialog";
import { Popover } from "./Menu";
import { IconMore, IconPanel, IconShare } from "./Icons";
import type { VoiceLang } from "../store";

/* The mock Chat thread's title (as before); the share dialog and the
   thread header use it. */
const THREAD_TITLE = "GPT-6.2 vs GPT-6 — coding agents";

function ChatMoreMenu() {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <button
        className="icon-btn"
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        title={s.t("more.title")}
      >
        <IconMore />
      </button>
      {anchor ? (
        <Popover anchor={anchor} onClose={() => setAnchor(null)} className="mini-menu">
          <button
            className="menu-item"
            onClick={() => {
              setAnchor(null);
              s.showChatMode("chat");
              s.setChatIsEmpty(true);
            }}
          >
            <span>{s.t("menu.branchNewChat")}</span>
          </button>
        </Popover>
      ) : null}
    </>
  );
}

export function ChatView() {
  const s = useApp();
  const [shareOpen, setShareOpen] = useState(false);
  const voiceNote = (lang: VoiceLang) => {
    const label = lang === "zh" ? "中文" : "English";
    s.pushChatNote(`Voice (${label}): hold to talk — GPT-Live voice answers in this window. (Mock — no microphone is used.)`);
  };
  const toolNote = (kind: "attach" | "image" | "apps") => {
    const note = kind === "image"
      ? "Image tool: describe the picture you want in the box below (Images 2.6)."
      : "Attach: pick a file to add to the conversation. (Mock — nothing is uploaded.)";
    s.pushChatNote(note);
  };
  const shareMessages = s.chatMessages
    .filter((m) => m.role === "user" || m.role === "agent")
    .map((m) => ({ role: m.role as "user" | "agent", text: m.text }));

  if (s.chatIsEmpty) {
    return (
      <section id="viewChat" className="centre-view">
        <header className="view-head view-head-centered">
          <div className="head-left" />
          <div className="head-center"><ModeSwitcher /></div>
          <div className="head-right">
            <button
              className="temp-chat-btn"
              onClick={() => { s.showChatMode("chat"); s.setChatIsEmpty(true); }}
              title={s.t("misc.tempChat")}
            >
              {s.t("misc.tempChat")}
            </button>
          </div>
        </header>
        <ChatHome />
      </section>
    );
  }

  return (
    <section id="viewChat" className="centre-view">
      <header id="threadHead">
        <div className="head-left">
          <div className="thread-title">{THREAD_TITLE}</div>
        </div>
        <div className="head-right">
          <NavHistory />
          <ChatMoreMenu />
          <button className="icon-btn" onClick={() => setShareOpen(true)} title={s.t("misc.share")}>
            <IconShare />
          </button>
          <label className="summary-toggle">
            <input type="checkbox" checked={s.summaryOn} onChange={s.toggleSummary} />
            <span>{s.t("misc.summary")}</span>
          </label>
          <button className="icon-btn" onClick={s.togglePanel} title={s.t("misc.togglePanel")}>
            <IconPanel />
          </button>
        </div>
      </header>
      <ChatThread />
      <div className="composer-wrap">
        <Composer
          variant="chat"
          placeholder={s.t("comp.askAnything")}
          onSend={(text) => s.sendChat(text)}
          onVoice={voiceNote}
          onTool={toolNote}
        />
      </div>
      {shareOpen ? (
        <ShareDialog title={THREAD_TITLE} messages={shareMessages} onClose={() => setShareOpen(false)} />
      ) : null}
    </section>
  );
}
