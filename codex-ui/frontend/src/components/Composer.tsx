/* Composer: one component, three variants (chat / work / codex).
   - Chat: single-line capsule (logged-in-06/07a) — "+" / input /
     "Medium" thinking-effort pill (slider popover, logged-in-07a) /
     mic (zh+en menu) / blue voice button when empty, blue send button
     when there is text. No Deep Research chip, no model picker.
   - Work: attach / use-desktop-apps, model picker.
   - Codex: big box (logged-in-03/04/30) — attach / image / dictate
     (mic, zh+en menu), model picker, effort + sandbox selects.
   Voice is Chinese + English only (user scope, 2026-12-05). */
import { useState } from "react";
import { useApp, type BaseModel, type VoiceLang } from "../store";
import { MODEL_LABELS, VOICE_LANGS } from "../data/mock";
import { ModelPicker } from "./ModelPicker";
import { Popover } from "./Menu";
import { IconApps, IconAttach, IconImage, IconMic, IconPlus, IconSend, IconVoice } from "./Icons";

const EFFORTS = ["Low", "Medium", "High", "Max"];

function VoiceMenuButton({ onVoice }: { onVoice: (lang: VoiceLang) => void }) {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <button
        className="tool-btn"
        title={s.t("comp.voice")}
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
      >
        <IconMic />
      </button>
      {anchor ? (
        <Popover anchor={anchor} onClose={() => setAnchor(null)}>
          <div className="menu-label">{s.t("voice.chooseLang")}</div>
          {VOICE_LANGS.map((l) => (
            <button
              key={l.code}
              className={"menu-item" + (s.voiceLang === l.code ? " selected" : "")}
              onClick={() => { s.setVoiceLang(l.code); onVoice(l.code); setAnchor(null); }}
            >
              <span>{l.label}</span>
              <span className="menu-check">✓</span>
            </button>
          ))}
          <div className="menu-sep" />
          <div className="menu-label">{s.t("voice.note")}</div>
        </Popover>
      ) : null}
    </>
  );
}

function EffortPill() {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const idx = Math.max(0, EFFORTS.indexOf(s.effort));
  return (
    <>
      <button
        className="model-trigger"
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        title={s.t("comp.thinkingEffort")}
      >
        <span>{s.effort}</span><span> ▾</span>
      </button>
      {anchor ? (
        <Popover anchor={anchor} onClose={() => setAnchor(null)} className="mini-menu effort-pop">
          <div className="ep-head">{s.effort} ›</div>
          <input
            type="range" min={0} max={3} step={1} value={idx}
            aria-label={s.t("comp.thinkingEffort")}
            onChange={(e) => s.setEffort(EFFORTS[Number(e.target.value)])}
          />
          <div className="ep-labels"><span>{EFFORTS[0]}</span><span>{EFFORTS[3]}</span></div>
          <div className="ep-labels"><span>{s.t("comp.thinkingEffort")}</span></div>
        </Popover>
      ) : null}
    </>
  );
}

export function Composer({
  variant, placeholder, onSend, onVoice, onTool, value: controlledValue, onValueChange
}: {
  variant: "chat" | "work" | "codex";
  placeholder: string;
  onSend: (text: string) => void;
  onVoice: (lang: VoiceLang) => void;
  onTool?: (kind: "attach" | "image" | "apps") => void;
  /** Optional controlled input (used by ChatHome so a suggestion card can fill it). */
  value?: string;
  onValueChange?: (v: string) => void;
}) {
  const s = useApp();
  const [inner, setInner] = useState("");
  const value = controlledValue ?? inner;
  const setValue = onValueChange ?? setInner;
  const hasText = value.trim().length > 0;

  const send = () => {
    if (!hasText) return;
    onSend(value);
    setValue("");
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const pickCodexModel = (m: BaseModel) => s.setCodexModel(MODEL_LABELS[m].codex);
  const pickWorkModel = (m: BaseModel) => s.setWorkModel(MODEL_LABELS[m].work);

  /* Round 7 — Chat is a single-line capsule (logged-in-06/07a): "+" +
     input + Medium pill + mic + blue voice button in one row. No Deep
     Research chip, no model picker in the capsule. Codex keeps the big
     box (logged-in-03), Work keeps its own layout. */
  if (variant === "chat") {
    return (
      <div className="composer-box composer-capsule">
        <button className="tool-btn" title={s.t("comp.attachFile")} onClick={() => onTool?.("attach")}>
          <IconPlus />
        </button>
        <textarea
          rows={1}
          className="composer-input"
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <div className="composer-controls">
          <EffortPill />
          <VoiceMenuButton onVoice={onVoice} />
          {hasText ? (
            <button className="send-btn blue" onClick={send} title={s.t("comp.send")}>
              <IconSend />
            </button>
          ) : (
            <button
              className="voice-btn-blue"
              title={s.t("comp.voice")}
              onClick={() => onVoice(s.voiceLang)}
            >
              <IconVoice size={15} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="composer-box">
      <textarea
        rows={2}
        className="composer-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <div className="composer-bar">
        <div className="composer-tools">
          <button className="tool-btn" title={s.t("comp.attachFile")} onClick={() => onTool?.("attach")}>
            <IconAttach />
          </button>
          {variant !== "work" ? (
            <button className="tool-btn" title={variant === "codex" ? s.t("comp.addImage") : s.t("comp.createImage")} onClick={() => onTool?.("image")}>
              <IconImage />
            </button>
          ) : null}
          {variant === "work" ? (
            <button className="tool-btn" title={s.t("misc.useDesktopApps")} onClick={() => onTool?.("apps")}>
              <IconApps />
            </button>
          ) : (
            <VoiceMenuButton onVoice={onVoice} />
          )}
        </div>
        <div className="composer-controls">
          {variant === "work" ? (
            <ModelPicker
              value={s.workModel === "GPT-6.1 Sol Light" ? null : (s.workModel as BaseModel)}
              label={s.workModel}
              onPick={pickWorkModel}
            />
          ) : null}
          {variant === "codex" ? (
            <>
              <ModelPicker
                value={s.codexModel === "GPT-6.2 Sol Light" ? "GPT-6.2" : (s.codexModel as BaseModel)}
                label={s.codexModel}
                onPick={pickCodexModel}
              />
              <div className="picker-wrap">
                <select value={s.effort} onChange={(e) => s.setEffort(e.target.value)} title={s.t("sel.effort")}>
                  {EFFORTS.map((e) => <option key={e}>{e}</option>)}
                </select>
                <svg className="picker-chev" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <div className="picker-wrap">
                <select value={s.sandbox} onChange={(e) => s.setSandbox(e.target.value)} title={s.t("sel.sandbox")}>
                  <option>Read-only</option>
                  <option>Workspace write</option>
                  <option>Full access</option>
                </select>
                <svg className="picker-chev" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </>
          ) : null}
          {hasText ? (
            <button className="send-btn blue" onClick={send} title={s.t("comp.send")}>
              <IconSend />
            </button>
          ) : variant === "codex" ? (
            <button className="send-btn blue" onClick={send} title={s.t("comp.send")}>
              <IconSend />
            </button>
          ) : (
            <button
              className="voice-btn-blue"
              title={s.t("comp.voice")}
              onClick={() => onVoice(s.voiceLang)}
            >
              <IconVoice size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
