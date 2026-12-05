/* Sidebar product switcher ("Codex ⌄" / "ChatGPT ⌄").
   Per logged-in-04-mode-switcher.png it lists exactly two items —
   ChatGPT ("Create, learn, and explore") and Codex ("Build, debug, and
   ship") — with a check on the current one. There is no Work item here:
   Work is reached through the Chat/Work segmented control at the top of
   the ChatGPT view (logged-in-07a/08). */
import { useState } from "react";
import { useApp } from "../store";
import { Menu } from "./Menu";
import { IconChevronDown } from "./Icons";

export function ProductSwitcher() {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const label = s.simpleKey === "scheduled" ? s.t("nav.scheduled") : s.app === "codex" ? "Codex" : "ChatGPT";
  return (
    <>
      <button
        className="product-switch"
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        title={s.t("side.switchApp")}
      >
        <span id="productName">{label}</span>
        <IconChevronDown size={14} />
      </button>
      {anchor ? (
        <Menu
          anchor={anchor}
          onClose={() => setAnchor(null)}
          items={[
            {
              key: "chatgpt",
              label: (
                <span className="menu-item-col">
                  <span>ChatGPT</span>
                  <span className="menu-sub2">{s.t("mode.chatDesc")}</span>
                </span>
              ),
              selected: s.app === "chatgpt",
              onClick: () => s.showApp("chatgpt")
            },
            {
              key: "codex",
              label: (
                <span className="menu-item-col">
                  <span>Codex</span>
                  <span className="menu-sub2">{s.t("mode.codexDesc")}</span>
                </span>
              ),
              selected: s.app === "codex",
              onClick: () => s.showApp("codex")
            }
          ]}
        />
      ) : null}
    </>
  );
}
