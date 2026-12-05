/* Chat / Work segmented control at the top centre of the ChatGPT view
   (logged-in-07a/08). This is the real app's Work entry point: the
   product switcher has no Work item (logged-in-04). */
import { useApp } from "../store";

export function ModeSwitcher() {
  const s = useApp();
  return (
    <div className="mode-seg-centre" role="tablist" aria-label="Chat or Work">
      <button
        className={"mode-btn" + (s.chatMode === "chat" ? " active" : "")}
        onClick={() => s.showChatMode("chat")}
      >
        {s.t("mode.chat")}
      </button>
      <button
        className={"mode-btn" + (s.chatMode === "work" ? " active" : "")}
        onClick={() => s.showChatMode("work")}
      >
        {s.t("mode.work")}
      </button>
    </div>
  );
}
