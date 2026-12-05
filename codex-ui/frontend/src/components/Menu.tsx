/* Popover menus.
   The old vanilla build had a menu bug: the menu was created inside a
   click handler while a document-level click listener closed any open
   menu whose target was outside it — the very click that opened the menu
   bubbled up to the document listener and closed it again immediately.
   This component fixes it: the outside listener runs on `mousedown`
   (which fires before the `click` that toggles the menu), and it ignores
   presses inside the menu AND inside the anchor element. So the opening
   press never closes the menu, a press on an item runs the item then
   closes, and a press anywhere else closes. Covered by
   src/components/__tests__/Menu.test.tsx (jsdom click-flow test). */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export function usePopoverClose(
  anchor: HTMLElement | null,
  onClose: () => void,
  active: boolean
) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!active) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (ref.current && ref.current.contains(target)) return;
      if (anchor && anchor.contains(target)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [active, anchor, onClose]);
  return ref;
}

export function Popover({
  anchor, onClose, className, children
}: {
  anchor: HTMLElement | null;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}) {
  const ref = usePopoverClose(anchor, onClose, true);
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !anchor) return;
    const r = anchor.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    const below = r.bottom + 6;
    const top = below + h > window.innerHeight - 8
      ? Math.max(8, r.top - h - 6)
      : below;
    setPos({ left, top });
    setReady(true);
  }, [anchor, ref]);
  return (
    <div
      ref={ref}
      className={className ?? "mini-menu"}
      style={{ position: "fixed", left: pos.left, top: pos.top, visibility: ready ? "visible" : "hidden", zIndex: 60 }}
    >
      {children}
    </div>
  );
}

export type MenuItemDef =
  | { key: string; label: ReactNode; sub?: string; selected?: boolean; onClick: () => void }
  | { key: string; sep: true }
  | { key: string; header: string };

export function Menu({
  anchor, items, onClose
}: {
  anchor: HTMLElement | null;
  items: MenuItemDef[];
  onClose: () => void;
}) {
  return (
    <Popover anchor={anchor} onClose={onClose}>
      {items.map((it) => {
        if ("sep" in it) return <div key={it.key} className="menu-sep" />;
        if ("header" in it) return <div key={it.key} className="menu-label">{it.header}</div>;
        return (
          <button
            key={it.key}
            className={"menu-item" + (it.selected ? " selected" : "")}
            onClick={() => { it.onClick(); onClose(); }}
          >
            <span>{it.label}</span>
            {it.sub ? <span className="menu-sub">{it.sub}</span> : null}
            <span className="menu-check">✓</span>
          </button>
        );
      })}
    </Popover>
  );
}
