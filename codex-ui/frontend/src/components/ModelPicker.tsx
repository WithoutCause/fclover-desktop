/* Model picker popover.
   - Standard (Chat/Work): single list, verified by
     logged-in-07b-model-picker.png: GPT-6.2 (current) / GPT-6 /
     GPT-5.6 with the note "Leaving on December 23".
   - Codex (round 8, Mac mac_model_picker.jpg; round 9,
     mac_model_picker_models.jpg / mac_model_picker_effort.jpg): two
     levels. First a small menu — Enable quick mode / Select model /
     Reset to default / Effort — then the model list: Default
     ("Recommended set of models") plus the Sol/Astra/Terra/Luna
     variants, checked on the current selection. The list ends at
     GPT-5.6 Luna, nothing below it. The Effort level is a slider panel
     (tier label + current model + slider), not a tier list. */
import { useState } from "react";
import { CODEX_DEFAULT_RESOLVED, CODEX_MODELS, EFFORTS, EFFORT_KEYS, MODELS, type BaseModel } from "../data/mock";
import { useApp } from "../store";
import { Popover } from "./Menu";
import { IconCheck, IconReset, IconSparkle } from "./Icons";

type Level = "menu" | "models" | "effort";

/* Round 9 (Mac mac_model_picker_effort.jpg): the effort control is a
   continuous slider panel, not a list of tiers — sparkle + current tier
   + reset at the top, the current model ("GPT-6.1 Sol ›", jumping to the
   model list) below it, then the slider. The slider snaps to the four
   tiers (Low / Medium / High / Max); the number of stops is the replica's
   model, the Mac shot only shows one handle position (~75%). Shared by
   the Codex picker's effort level and the Chat capsule's effort pill. */
export function EffortSliderPanel({
  effort, onEffort, modelName, onModelClick, onReset
}: {
  effort: string;
  onEffort: (e: string) => void;
  modelName?: string;
  onModelClick?: () => void;
  onReset: () => void;
}) {
  const s = useApp();
  const idx = Math.max(0, EFFORTS.indexOf(effort));
  return (
    <>
      <div className="ep-head-row">
        <span className="ep-spark"><IconSparkle size={14} /></span>
        <span className="ep-tier">{s.t(EFFORT_KEYS[idx])}</span>
        <button className="icon-btn ep-reset" onClick={onReset} title={s.t("picker.resetDefault")}>
          <IconReset size={14} />
        </button>
      </div>
      {modelName && onModelClick ? (
        <button className="ep-model" onClick={onModelClick}>{modelName} ›</button>
      ) : null}
      <input
        type="range" min={0} max={3} step={1} value={idx}
        className="ep-slider"
        style={{ "--fill": `${(idx / 3) * 100}%` } as React.CSSProperties}
        aria-label={s.t("comp.thinkingEffort")}
        onChange={(e) => onEffort(EFFORTS[Number(e.target.value)])}
      />
    </>
  );
}

export function ModelPicker({
  value, label, onPick, variant = "standard", onPickCodex
}: {
  /** Currently picked base model, or null when the composer shows a preset
      that is not one of the picker options (e.g. Work's "GPT-6.1 Sol Light").
      Only used by the standard variant. */
  value?: BaseModel | null;
  label: string;
  onPick?: (m: BaseModel) => void;
  variant?: "standard" | "codex";
  /** Round 8: Codex pick handler override — a thread composer passes one
      so picking also updates that thread's own model. Defaults to the
      global selection. */
  onPickCodex?: (m: string) => void;
}) {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [level, setLevel] = useState<Level>("menu");
  const open = (e: React.MouseEvent<HTMLElement>) => {
    setLevel("menu");
    setAnchor(anchor ? null : e.currentTarget);
  };
  const close = () => setAnchor(null);

  /* ---------- Codex two-level picker ---------- */
  if (variant === "codex") {
    const pickModel = (m: string) => {
      if (onPickCodex) onPickCodex(m);
      else s.setCodexModel(m);
    };
    const pickDefault = () => {
      pickModel("Default");
      s.setCodexEffort(CODEX_DEFAULT_RESOLVED.effort);
      close();
    };
    return (
      <>
        <button className="model-trigger" onClick={open} title={s.t("sel.model")}>
          <span>{label}</span><span> ▾</span>
        </button>
        {anchor ? (
          <Popover key={level} anchor={anchor} onClose={close} className={"mini-menu model-pop model-pop-" + level}>
            {level === "menu" ? (
              <>
                <button
                  className={"menu-item" + (s.codexQuickMode ? " selected" : "")}
                  onClick={() => s.setCodexQuickMode(!s.codexQuickMode)}
                >
                  <span>{s.t("picker.quickMode")}</span>
                  <span className="menu-check"><IconCheck size={13} /></span>
                </button>
                <button className="menu-item" onClick={() => setLevel("models")}>
                  <span>{s.t("picker.selectModel")}</span>
                  <span className="menu-chev">›</span>
                </button>
                <button className="menu-item" onClick={pickDefault}>
                  <span>{s.t("picker.resetDefault")}</span>
                </button>
                <button className="menu-item" onClick={() => setLevel("effort")}>
                  <span>{s.t("picker.effort")}</span>
                  <span className="menu-chev">›</span>
                </button>
              </>
            ) : level === "models" ? (
              <div className="model-list">
                <div className="menu-label model-list-head">
                  <button className="menu-back" onClick={() => setLevel("menu")} aria-label={s.t("picker.back")}>‹</button>
                  {s.t("picker.selectModel")}
                </div>
                {CODEX_MODELS.map((m) => (
                  <button
                    key={m.id}
                    className={"menu-item" + (m.id === s.codexModel ? " selected" : "")}
                    onClick={() => {
                      if (m.id === "Default") pickDefault();
                      else { pickModel(m.id); close(); }
                    }}
                  >
                    {m.sub === "defaultSet" ? (
                      <span className="menu-item-col">
                        <span>{s.t("picker.default")}</span>
                        <span className="menu-sub2">{s.t("picker.defaultSet")}</span>
                      </span>
                    ) : (
                      <span>{m.id}</span>
                    )}
                    <span className="menu-check"><IconCheck size={13} /></span>
                  </button>
                ))}
              </div>
            ) : (
              /* No header row here (unlike the models level): the real
                 effort panel opens directly with the sparkle + tier +
                 reset row (Mac mac_model_picker_effort.jpg, VM
                 vm_model_picker_effort_dark.png). Back navigation is
                 the "{model} ›" link to the models level, whose "‹"
                 returns to the menu; the Popover also closes on
                 outside mousedown / Esc, so there is no dead end. */
              <div className="effort-pop-in">
                <EffortSliderPanel
                  effort={s.codexEffort}
                  onEffort={(e) => s.setCodexEffort(e)}
                  modelName={s.codexModel === "Default" ? CODEX_DEFAULT_RESOLVED.model : s.codexModel}
                  onModelClick={() => setLevel("models")}
                  /* Reset target is unverified (the button was not
                     clicked on the Mac); it restores the account's
                     observed default effort, High. */
                  onReset={() => s.setCodexEffort("High")}
                />
              </div>
            )}
          </Popover>
        ) : null}
      </>
    );
  }

  /* ---------- Standard single-level picker ---------- */
  return (
    <>
      <button
        className="model-trigger"
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        title={s.t("sel.model")}
      >
        <span>{label}</span><span> ▾</span>
      </button>
      {anchor ? (
        <Popover anchor={anchor} onClose={() => setAnchor(null)}>
          {MODELS.map((m) => (
            <button
              key={m.id}
              className={"menu-item" + (m.id === value ? " selected" : "")}
              onClick={() => { onPick?.(m.id); setAnchor(null); }}
            >
              <span>{m.label}</span>
              {m.leaving ? <span className="menu-sub">{s.t("model.leaving")}</span> : null}
              <span className="menu-check"><IconCheck size={13} /></span>
            </button>
          ))}
        </Popover>
      ) : null}
    </>
  );
}
