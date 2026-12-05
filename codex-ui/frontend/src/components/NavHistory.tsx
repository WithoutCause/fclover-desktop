/* Back / forward arrows in the centre top bar (screenshot top-right < >).
   They walk the local view history kept in the store. */
import { useApp } from "../store";
import { IconBack, IconForward } from "./Icons";

export function NavHistory() {
  const s = useApp();
  return (
    <span className="nav-history">
      <button
        className={"icon-btn nav-hist" + (s.canBack ? "" : " dim")}
        disabled={!s.canBack}
        onClick={s.goBack}
        title={s.t("misc.navBack")}
      >
        <IconBack />
      </button>
      <button
        className={"icon-btn nav-hist" + (s.canForward ? "" : " dim")}
        disabled={!s.canForward}
        onClick={s.goForward}
        title={s.t("misc.navForward")}
      >
        <IconForward />
      </button>
    </span>
  );
}
