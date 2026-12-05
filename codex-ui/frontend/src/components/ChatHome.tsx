/* Chat empty state (logged-in-06/07a): "What's on your mind today?",
   single-line capsule composer ("Ask ChatGPT", "Medium" effort pill,
   mic, blue voice button), then two recent-task rows below — same data
   as the sidebar Recents list. Round 7 removed the subtitle and the
   three suggestion cards: 06 has neither. */
import { useState } from "react";
import { useApp } from "../store";
import { CHAT_RECENTS } from "../data/mock";
import { Composer } from "./Composer";
import { IconCompass, IconFiles } from "./Icons";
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
    <div className="chat-home">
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
        {CHAT_RECENTS.slice(0, 2).map((r) => (
          <button key={r.id} className="recent-row" onClick={() => openRecent(r.kind)}>
            {r.kind === "work" ? <IconFiles size={18} /> : <IconCompass size={18} />}
            <span className="recent-title">{r.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
