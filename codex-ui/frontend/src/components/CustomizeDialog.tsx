/* Customize dialog: plugins / skills / integrations toggles (mock). */
import { useState } from "react";
import { useApp } from "../store";
import { CUSTOMIZE_DATA } from "../data/mock";
import { IconClose } from "./Icons";

export function CustomizeDialog() {
  const s = useApp();
  const [on, setOn] = useState<boolean[][]>(() => CUSTOMIZE_DATA.map((g) => g.items.map((i) => i.on)));
  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) s.setCustomizeOpen(false); }}>
      <div className="modal" role="dialog" aria-label={s.t("cust.title")}>
        <div className="modal-head">
          <div>
            <div className="modal-title">{s.t("cust.title")}</div>
            <div className="modal-sub">{s.t("cust.lede")}</div>
          </div>
          <button className="icon-btn" onClick={() => s.setCustomizeOpen(false)} title={s.t("cust.close")}>
            <IconClose />
          </button>
        </div>
        {CUSTOMIZE_DATA.map((g, gi) => (
          <div key={g.key} className="cust-group">
            <div className="cust-group-label">{s.t(`cust.${g.key}`)}</div>
            {g.items.map((item, ii) => (
              <div key={item.name} className="cust-row">
                <div>
                  <div className="cust-name">{item.name}</div>
                  <div className="cust-desc">{item.desc}</div>
                </div>
                <button
                  className={"toggle" + (on[gi][ii] ? " on" : "")}
                  title={"Toggle " + item.name}
                  onClick={() =>
                    setOn((prev) => prev.map((row, r) => (r === gi ? row.map((v, c) => (c === ii ? !v : v)) : row)))
                  }
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
