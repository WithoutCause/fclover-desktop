/* ChatGPT · Chat view: header (title, centred Chat/Work switch, history,
   share), then the empty home or the thread, then the composer. */
import { useApp } from "../store";
import { ChatHome } from "./ChatHome";
import { ChatThread } from "./ChatThread";
import { Composer } from "./Composer";
import { ModeSwitcher } from "./ModeSwitcher";
import { NavHistory } from "./NavHistory";
import { IconShare } from "./Icons";
import type { VoiceLang } from "../store";

export function ChatView() {
  const s = useApp();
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
  return (
    <section id="viewChat" className="centre-view">
      <header className="view-head view-head-centered">
        <div className="head-left">
          <div className="thread-title">GPT-6.2 vs GPT-6 — coding agents</div>
          <div className="crumbs">Chat · GPT-6.2</div>
        </div>
        <div className="head-center"><ModeSwitcher /></div>
        <div className="head-right">
          <NavHistory />
          <button className="icon-btn" title={s.t("misc.share")}><IconShare /></button>
        </div>
      </header>
      {s.chatIsEmpty ? (
        <ChatHome />
      ) : (
        <>
          <ChatThread />
          <div className="composer-wrap">
            <Composer
              variant="chat"
              placeholder={s.t("comp.askAnything")}
              onSend={(text) => s.sendChat(text)}
              onVoice={voiceNote}
              onTool={toolNote}
            />
            <div className="composer-hint">{s.t("comp.hintChat")}</div>
          </div>
        </>
      )}
    </section>
  );
}
