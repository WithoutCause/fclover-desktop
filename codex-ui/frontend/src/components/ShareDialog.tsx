/* Share dialog (round 9, Mac mac_chat_share.jpg): centred modal —
   "分享 {title}", the privacy note + 了解更多, a preview card with the
   thread's first exchanges (user bubbles right, assistant text left),
   and a footer row — "任何拥有此链接的人都可以查看此对话" +
   复制链接. Copying is a mock: the button flips to a copied note. */
import { useState } from "react";
import { useApp } from "../store";
import { IconClose, IconLink } from "./Icons";

export function ShareDialog({
  title, messages, onClose
}: {
  title: string;
  messages: { role: "user" | "agent"; text: string }[];
  onClose: () => void;
}) {
  const s = useApp();
  const [copied, setCopied] = useState(false);
  return (
    <div className="share-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="share-dialog" role="dialog" aria-label={s.t("share.title")}>
        <div className="share-head">
          <span className="share-title">{s.t("share.dialogTitle", { title })}</span>
          <button className="icon-btn" onClick={onClose} title={s.t("cust.close")}><IconClose /></button>
        </div>
        <p className="share-note">
          {s.t("share.privacy")}{" "}
          <button className="share-link" onClick={() => {}}>{s.t("share.learnMore")}</button>
        </p>
        <div className="share-preview">
          {messages.slice(0, 4).map((m, i) => (
            m.role === "user" ? (
              <div key={i} className="share-bubble-row">
                <span className="share-bubble">{m.text}</span>
              </div>
            ) : (
              <div key={i} className="share-agent">{m.text}</div>
            )
          ))}
        </div>
        <div className="share-foot">
          <span>{s.t("share.anyoneLink")}</span>
          <button
            className="btn"
            onClick={() => setCopied(true)}
          >
            <span className="share-copy-ico"><IconLink size={14} /></span>
            {copied ? s.t("share.copied") : s.t("share.copyLink")}
          </button>
        </div>
      </div>
    </div>
  );
}
