/* Model picker popover.
   - Standard (Chat/Work): single list, verified by
     logged-in-07b-model-picker.png: GPT-6.2 (current) / GPT-6 /
     GPT-5.6 with the note "Leaving on December 23".
   - Codex (round 8, Mac mac_model_picker.jpg): two levels. First a
     small menu — Enable quick mode / Select model / Reset to default /
     Effort — then the model list: Default ("Recommended set of
     models") plus the Sol/Astra/Terra/Luna variants, checked on the
     current selection. The list scrolls; anything below GPT-5.6 Luna
     is unverified. */
import { useState } from "react";
import { CODEX_DEFAULT_RESOLVED, CODEX_MODELS, EFFORTS, EFFORT_KEYS, MODELS, type BaseModel } from "../data/mock";
import { useApp } from "../store";
import { Popover } from "./Menu";
import { IconCheck } from "./Icons";

type Level = "menu" | "models" | "effort";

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
          <Popover key={level} anchor={anchor} onClose={close} className="mini-menu model-pop">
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
              <>
                <div className="menu-label model-list-head">
                  <button className="menu-back" onClick={() => setLevel("menu")} aria-label={s.t("picker.back")}>‹</button>
                  {s.t("picker.effort")}
                </div>
                {EFFORTS.map((e, i) => (
                  <button
                    key={e}
                    className={"menu-item" + (e === s.codexEffort ? " selected" : "")}
                    onClick={() => { s.setCodexEffort(e); close(); }}
                  >
                    <span>{s.t(EFFORT_KEYS[i])}</span>
                    <span className="menu-check"><IconCheck size={13} /></span>
                  </button>
                ))}
              </>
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
