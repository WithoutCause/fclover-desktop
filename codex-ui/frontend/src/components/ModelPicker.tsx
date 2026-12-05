/* Model picker popover.
   Verified by logged-in-07b-model-picker.png: GPT-6.2 (current) / GPT-6 /
   GPT-5.6 with the note "Leaving on December 23". */
import { useState } from "react";
import { MODELS, type BaseModel } from "../data/mock";
import { useApp } from "../store";
import { Popover } from "./Menu";
import { IconCheck } from "./Icons";

export function ModelPicker({
  value, label, onPick
}: {
  /** Currently picked base model, or null when the composer shows a preset
      that is not one of the picker options (e.g. Work's "GPT-6.1 Sol Light"). */
  value: BaseModel | null;
  label: string;
  onPick: (m: BaseModel) => void;
}) {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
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
              onClick={() => { onPick(m.id); setAnchor(null); }}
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
