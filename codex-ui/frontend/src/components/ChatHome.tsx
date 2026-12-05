/* Chat empty state (logged-in-06/07a): "What's on your mind today?",
   centred composer ("Ask ChatGPT", "Medium" effort pill, model picker),
   suggestion cards below. */
import { useState } from "react";
import { useApp } from "../store";
import { CHAT_EMPTY_SUGGESTIONS } from "../data/mock";
import { Composer } from "./Composer";
import type { VoiceLang } from "../store";

export function ChatHome() {
  const s = useApp();
  const [draft, setDraft] = useState("");
  const voiceNote = (lang: VoiceLang) => {
    const label = lang === "zh" ? "中文" : "English";
    s.pushChatNote(`Voice (${label}): hold to talk — GPT-Live voice answers in this window. (Mock — no microphone is used.)`);
  };
  return (
    <div className="chat-home">
      <h1>{s.t("home.whatsOnMind")}</h1>
      <p className="empty-sub">{s.t("home.subtitle")}</p>
      <Composer
        variant="chat"
        placeholder={s.t("chat.askChatGPT")}
        value={draft}
        onValueChange={setDraft}
        onSend={(text) => { s.sendChat(text); setDraft(""); }}
        onVoice={voiceNote}
      />
      <div className="chat-home-suggest">
        {CHAT_EMPTY_SUGGESTIONS.map((sugg) => (
          <button
            key={sugg.t}
            className="suggest-card"
            onClick={() => setDraft(sugg.p)}
          >
            <span className="suggest-title">{s.t(sugg.t as never)}</span>
            <span className="suggest-desc">{s.t(sugg.d as never)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
