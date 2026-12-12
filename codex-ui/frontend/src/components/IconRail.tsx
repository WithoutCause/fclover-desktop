/* 64px icon rail (user screenshot 2026-12-04 + logged-in screenshots).
   Menus use the shared Menu/Popover components (outside-mousedown close).
   Round 9 (Mac mac_explore_menu.jpg): the 探索 (compass) menu holds the
   same eight items as the "…" more menu — 项目 / 图像 / 健康 / 财务 /
   站点 / 地图 / GPT / 代码审查 — each with a hover-only
   "固定到侧边栏" button in the real app. */
import { useState } from "react";
import { useApp } from "../store";
import { ACCOUNT_PROFILE } from "../data/mock";
import { Menu, Popover, type MenuItemDef } from "./Menu";
import {
  IconCalendar, IconCollapse, IconCompass, IconDots, IconFiles, IconHome,
  IconImages, IconMore
} from "./Icons";

type RailMenu = "explore" | "more" | "avatar" | null;

export function IconRail() {
  const s = useApp();
  const [menu, setMenu] = useState<{ kind: Exclude<RailMenu, null>; anchor: HTMLElement } | null>(null);
  const close = () => setMenu(null);
  const toggle = (kind: Exclude<RailMenu, null>) => (e: React.MouseEvent<HTMLElement>) => {
    setMenu((m) => (m && m.kind === kind ? null : { kind, anchor: e.currentTarget }));
  };

  const exploreItems: MenuItemDef[] = moreMenuItems(s);

  const avatarMenu = (
    <Popover anchor={menu?.kind === "avatar" ? menu.anchor : null} onClose={close}>
      <div style={{ padding: "6px 10px 4px", display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--account-avatar-bg)", color: "#fff", display: "grid", placeContent: "center", fontSize: 13, fontWeight: 600 }}>无</span>
        <span>
          <span style={{ display: "block", fontSize: 14, fontWeight: 500 }}>{ACCOUNT_PROFILE.displayName}</span>
          <span style={{ display: "block", fontSize: 12, color: "var(--text-3)" }}>{ACCOUNT_PROFILE.plan}</span>
        </span>
      </div>
      <div className="menu-sep" />
      {([
        { key: "pet", label: s.t("menu.showPet"), onClick: () => { s.showApp("chatgpt"); s.showChatMode("chat"); s.pushChatNote("(Mock) Show Pet is a UI-only mock — the mini pet is not rendered here."); } },
        { key: "invite", label: s.t("menu.inviteFriend"), onClick: () => { s.showApp("chatgpt"); s.showChatMode("chat"); s.pushChatNote("(Mock) Invite a friend is a UI-only mock — no invite is sent."); } },
        { key: "personalization", label: s.t("menu.personalization"), onClick: () => s.openSettings("personalization") },
        { key: "profile", label: s.t("menu.profile"), onClick: () => s.openSettings("account") },
        { key: "settings", label: s.t("misc.settings"), sub: "⌘,", onClick: () => s.openSettings("general") },
        { key: "help", label: s.t("menu.help"), sub: "›", onClick: () => { s.showApp("chatgpt"); s.showChatMode("chat"); s.pushChatNote("(Mock) Help is a UI-only mock — no help page opens."); } },
        { key: "logout", label: s.t("menu.logout"), onClick: () => { s.showApp("chatgpt"); s.showChatMode("chat"); s.pushChatNote("(Mock) Log out is disabled in this UI-only replica."); } }
      ] as MenuItemDef[]).map((it) => {
        if (!("label" in it)) return null;
        return (
          <button key={it.key} className="menu-item" onClick={() => { it.onClick(); close(); }}>
            <span>{it.label}</span>
            {it.sub ? <span className="menu-sub">{it.sub}</span> : null}
          </button>
        );
      })}
    </Popover>
  );

  return (
    <nav id="iconRail" aria-label="App">
      <div className="rail-top">
        <button className="rail-btn" onClick={s.toggleSidebar} title={s.t("misc.collapseSidebar")}>
          <IconCollapse />
        </button>
        <button
          className={"rail-btn" + (s.app === "chatgpt" ? " active" : "")}
          onClick={() => { s.showApp("chatgpt"); s.showChatMode("chat"); s.setChatIsEmpty(true); }}
          title={s.t("rail.home")}
        >
          <IconHome />
        </button>
        <button
          className={"rail-btn" + (s.simpleKey === "space" ? " active" : "")}
          onClick={() => { s.showApp("chatgpt"); s.showSimple("space"); }}
          title={s.t("rail.files")}
        >
          <IconFiles />
        </button>
        <button
          className={"rail-btn" + (s.simpleKey === "scheduled" ? " active" : "")}
          onClick={() => { s.showApp("chatgpt"); s.showSimple("scheduled"); }}
          title={s.t("nav.scheduled")}
        >
          <IconCalendar />
        </button>
        <button className="rail-btn" onClick={toggle("explore")} title={s.t("nav.explore")}>
          <IconCompass />
        </button>
        <button className="rail-btn" onClick={toggle("more")} title={s.t("more.title")}>
          <IconMore />
        </button>
      </div>
      <div className="rail-sep" aria-hidden="true" />
      <button
        className="rail-btn"
        onClick={() => {
          s.showApp("chatgpt"); s.showChatMode("chat"); s.setChatIsEmpty(false);
          s.pushChatNote("Image tool: describe the picture you want in the box below (Images 2.6).");
        }}
        title={s.t("rail.images")}
      >
        <IconImages />
      </button>
      <div className="rail-spacer" />
      <button
        className={"rail-btn" + (s.simpleKey === "dots" ? " active" : "")}
        onClick={() => { s.showApp("chatgpt"); s.showSimple("dots"); }}
        title={s.t("nav.dots")}
      >
        <IconDots />
      </button>
      {/* Round 9 (Mac): a "!" button sits above the avatar at the
          bottom of the rail. Its function is unverified — it is a
          mock that notes itself, like the other mock rail actions. */}
      <button
        className="rail-btn rail-notif"
        onClick={() => { s.showApp("chatgpt"); s.showChatMode("chat"); s.pushChatNote("(Mock) Notifications is a UI-only mock — its real action is unverified."); }}
        title={s.t("misc.notifications")}
      >
        !
      </button>
      <button className="rail-avatar" onClick={toggle("avatar")} title={ACCOUNT_PROFILE.displayName}>无</button>
      {menu?.kind === "explore" ? <Menu anchor={menu.anchor} items={exploreItems} onClose={close} /> : null}
      {menu?.kind === "more" ? <Menu anchor={menu.anchor} items={moreMenuItems(s)} onClose={close} /> : null}
      {menu?.kind === "avatar" ? avatarMenu : null}
    </nav>
  );
}

/* The "…" menu (logged-in-10-more-menu.png): Projects / Images / Health /
   Finances / Sites / Maps / GPTs / Code Review. Shared by the icon rail
   and the ChatGPT sidebar's Projects "…" button. */
export function moreMenuItems(s: ReturnType<typeof useApp>): MenuItemDef[] {
  const openPRPanel = () => {
    s.showApp("codex");
    s.setPanel("pr");
    s.setPanelOpen(true);
  };
  return [
    { key: "projects", label: s.t("more.projects"), onClick: () => { s.showApp("chatgpt"); s.showSimple("space"); } },
    { key: "images", label: s.t("rail.images"), onClick: () => {
      s.showApp("chatgpt"); s.showChatMode("chat"); s.setChatIsEmpty(false);
      s.pushChatNote("Image tool: describe the picture you want in the box below (Images 2.6).");
    } },
    { key: "health", label: s.t("explore.health"), onClick: () => { s.showApp("chatgpt"); s.showSimple("dots"); } },
    { key: "finances", label: s.t("nav.finances"), onClick: () => { s.showApp("chatgpt"); s.showSimple("finances"); } },
    { key: "sites", label: s.t("nav.sites"), onClick: () => { s.showApp("chatgpt"); s.showSimple("sites"); } },
    { key: "maps", label: s.t("more.maps"), onClick: () => { s.showApp("chatgpt"); s.showSimple("sites"); } },
    { key: "gpts", label: s.t("more.gpts"), onClick: () => { s.showApp("chatgpt"); s.showSimple("plugins"); } },
    { key: "codereview", label: s.t("more.codeReview"), onClick: openPRPanel }
  ];
}
