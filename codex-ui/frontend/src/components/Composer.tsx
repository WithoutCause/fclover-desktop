/* Composer: one component, three variants (chat / work / codex).
   - Chat: single-line capsule (logged-in-06/07a) — "+" / input /
     "Medium" thinking-effort pill (slider popover, logged-in-07a) /
     mic (zh+en menu) / blue voice button when empty, blue send button
     when there is text. No Deep Research chip, no model picker.
   - Work: attach / use-desktop-apps, model picker.
   - Codex (round 8, Mac mac_codex_empty.jpg / mac_codex_thread.jpg):
     big box — bottom-left "+" + the permission control ("完全访问" on
     the user's Mac, "Ask for approval" on the fresh VM account),
     bottom-right the model button ("{model} {effort}", e.g.
     "GPT-6.1 Sol 高") + mic + blue send. No separate effort or
     sandbox pills in the composer bar — effort lives in the model
     picker's first-level menu, permission in the bottom-left control.
   Voice is Chinese + English only (user scope, 2026-12-05). */
import { useState } from "react";
import { useApp, type BaseModel, type VoiceLang } from "../store";
import { MODEL_LABELS, VOICE_LANGS } from "../data/mock";
import { ModelPicker } from "./ModelPicker";
import { Popover } from "./Menu";
import { IconApps, IconAttach, IconCheck, IconMic, IconPlus, IconSend, IconVoice } from "./Icons";

const EFFORTS = ["Low", "Medium", "High", "Max"];

const SANDBOX_LEVELS = ["Read-only", "Workspace write", "Full access"] as const;
const SANDBOX_KEYS = {
  "Read-only": "sandbox.readOnly",
  "Workspace write": "sandbox.workspaceWrite",
  "Full access": "sandbox.fullAccess"
} as const;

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

/* Round 8: the permission control inside the Codex composer, bottom-left
   next to "+". Shows the sandbox level ("完全访问" on the user's Mac) or
   "Ask for approval" when approval mode is on (fresh VM account). The
   menu picks a sandbox level or toggles approval mode. */
function PermissionButton() {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const key = SANDBOX_KEYS[s.sandbox as keyof typeof SANDBOX_KEYS] ?? "sandbox.workspaceWrite";
  const label = s.approveOn ? s.t("empty.askApproval") : s.t(key);
  return (
    <>
      <button
        className="perm-btn"
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        title={s.t("comp.approveForMe")}
      >
        <span>{label}</span><span> ▾</span>
      </button>
      {anchor ? (
        <Popover anchor={anchor} onClose={() => setAnchor(null)}>
          {SANDBOX_LEVELS.map((lv) => (
            <button
              key={lv}
              className={"menu-item" + (lv === s.sandbox && !s.approveOn ? " selected" : "")}
              onClick={() => { s.setSandbox(lv); if (s.approveOn) s.toggleApprove(); setAnchor(null); }}
            >
              <span>{s.t(SANDBOX_KEYS[lv])}</span>
              <span className="menu-check"><IconCheck size={13} /></span>
            </button>
          ))}
          <div className="menu-sep" />
          <button
            className={"menu-item" + (s.approveOn ? " selected" : "")}
            onClick={() => s.toggleApprove()}
          >
            <span>{s.t("empty.askApproval")}</span>
            <span className="menu-check"><IconCheck size={13} /></span>
          </button>
        </Popover>
      ) : null}
    </>
  );
}

export function Composer({
  variant, placeholder, onSend, onVoice, onTool, value: controlledValue, onValueChange, modelLabel, onPickCodex
}: {
  variant: "chat" | "work" | "codex";
  placeholder: string;
  onSend: (text: string) => void;
  onVoice: (lang: VoiceLang) => void;
  onTool?: (kind: "attach" | "image" | "apps") => void;
  /** Optional controlled input (used by ChatHome so a suggestion card can fill it). */
  value?: string;
  onValueChange?: (v: string) => void;
  /** Round 8: override the Codex model-button label, e.g. a thread's own
      model ("GPT-6.2 Sol 高") instead of the global selection. */
  modelLabel?: string;
  /** Round 8: Codex pick handler override (thread composer updates the
      thread's own model too). */
  onPickCodex?: (m: string) => void;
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
            {variant === "codex" ? <IconPlus /> : <IconAttach />}
          </button>
          {variant === "work" ? (
            <button className="tool-btn" title={s.t("misc.useDesktopApps")} onClick={() => onTool?.("apps")}>
              <IconApps />
            </button>
          ) : (
            <PermissionButton />
          )}
        </div>
        <div className="composer-controls">
          {variant === "work" ? (
            <ModelPicker
              value={s.workModel === "GPT-6.1 Sol Light" ? null : (s.workModel as BaseModel)}
              label={s.workModel}
              onPick={pickWorkModel}
            />
          ) : (
            <>
              <ModelPicker variant="codex" label={modelLabel ?? s.codexModelLabel()} onPickCodex={onPickCodex} />
              <VoiceMenuButton onVoice={onVoice} />
            </>
          )}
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
