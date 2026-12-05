/* Chat empty state (logged-in-06/07a). Round 9 (Mac mac_chat_home.jpg):
   the greeting is "我们从哪里开始？", the single-line capsule composer
   ("+ 询问 ChatGPT", "中" effort pill, mic, blue voice button), then
   two recent-task rows (real Mac titles), and the disclaimer at the
   very bottom of the page. Round 7 removed the subtitle and the three
   suggestion cards: 06 has neither. */
import { useState } from "react";
import { useApp } from "../store";
import { HOME_RECENTS } from "../data/mock";
import { Composer } from "./Composer";
import { IconChevronRight, IconCompass, IconFiles } from "./Icons";
import type { VoiceLang } from "../store";

export function ChatHome() {
  const s = useApp();
  const [draft, setDraft] = useState("");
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
  const openRecent = (kind: "chat" | "work") => {
    if (kind === "work") { s.showChatMode("work"); s.setWorkIsEmpty(false); }
    else { s.showChatMode("chat"); s.setChatIsEmpty(false); }
  };
  return (
    <div className="chat-home scroll">
      <div className="home-inner">
        <h1>{s.t("home.whatsOnMind")}</h1>
        <Composer
          variant="chat"
          placeholder={s.t("chat.askChatGPT")}
          value={draft}
          onValueChange={setDraft}
          onSend={(text) => { s.sendChat(text); setDraft(""); }}
          onVoice={voiceNote}
          onTool={toolNote}
        />
        <div className="chat-home-recents">
          {HOME_RECENTS.map((r) => (
            <button key={r.id} className="recent-row" onClick={() => openRecent(r.kind)}>
              {r.kind === "work" ? <IconFiles size={18} /> : <IconCompass size={18} />}
              <span className="recent-title">{r.title}</span>
              <span className="recent-chev"><IconChevronRight /></span>
            </button>
          ))}
        </div>
      </div>
      <div className="home-disclaimer">{s.t("home.disclaimer")}</div>
    </div>
  );
}
