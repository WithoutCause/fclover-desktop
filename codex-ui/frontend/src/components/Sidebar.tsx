/* Left sidebar: product switcher header, filter/search, then the
   per-mode body. Round 9 (Mac mac_chat_home.jpg / mac_codex_empty.jpg /
   mac_pinned_options.jpg): the body is shared across modes — 新聊天 /
   Dot, then 置顶 (pinned threads + the expanded mlms folder with its
   five threads; the 置顶 header has an options menu: 最近更新 /
   手动排序 ✓), then 项目 (the folder list differs by mode: Codex
   shows vibekanban研究 / osqc / yageer-boot / head-swap / fclover_v2 /
   head-swap, Chat shows vibekanban研究 / 技术调研 / MyGo /
   装修识图测试 / osqc), then 最近 (a collapsed "最近 ›" row). The
   "Getting started" card is gone for this account (it still shows on
   a fresh account, logged-in-04/07a/08/30) — the used-account sidebar
   ends with the 最近 row. */
import { useState } from "react";
import { useApp } from "../store";
import {
  CHAT_RECENTS, CHAT_SIDEBAR_FOLDERS, PINNED_THREADS, SIDEBAR_FOLDERS, SIDEBAR_THREADS
} from "../data/mock";
import { Menu, Popover, type MenuItemDef } from "./Menu";
import { ProductSwitcher } from "./ProductSwitcher";
import { IconDot, IconEdit, IconFilter, IconFolder, IconPlus, IconSearch } from "./Icons";

function PinnedOptionsMenu() {
  const s = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <button
        className="icon-btn sb-pinned-opts"
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        title={s.t("side.pinnedOptions")}
      >
        …
      </button>
      {anchor ? (
        <Popover anchor={anchor} onClose={() => setAnchor(null)} className="mini-menu">
          <button
            className={"menu-item" + (s.recentSort === "recent" ? " selected" : "")}
            onClick={() => { s.setRecentSort("recent"); setAnchor(null); }}
          >
            <span>{s.t("sort.recent")}</span>
          </button>
          <button
            className={"menu-item" + (s.recentSort === "manual" ? " selected" : "")}
            onClick={() => { s.setRecentSort("manual"); setAnchor(null); }}
          >
            <span>{s.t("sort.manual")}</span>
          </button>
        </Popover>
      ) : null}
    </>
  );
}

function FolderGroup({ folderId, folders }: { folderId: string; folders: { id: string; title: string; threads: string[] }[] }) {
  const s = useApp();
  const f = folders.find((x) => x.id === folderId);
  if (!f) return null;
  return (
    <div key={f.id} className={"sb-group" + (s.foldersOpen[f.id] ? " open" : "")}>
      <button className="nav-item sb-row sb-folder" onClick={() => s.toggleFolder(f.id)}>
        <IconFolder size={16} /><span className="t-title">{f.title}</span>
      </button>
      {s.foldersOpen[f.id] ? (
        <div className="sb-children">
          {f.threads.length === 0 ? (
            <div className="sb-empty">{s.t("side.emptyFolder")}</div>
          ) : f.threads.map((id) => {
            const item = SIDEBAR_THREADS[id];
            if (!item) return null;
            const active = s.sidebarActiveId === id;
            return (
              <button
                key={id}
                className={"nav-item sb-row sb-child" + (active ? " active" : "")}
                onClick={() => s.openSidebarThread(id)}
              >
                <span className="t-title">{item.title}</span>
                {active ? <span className="sb-dot" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function SidebarBody() {
  const s = useApp();
  const isCodex = s.app === "codex";
  const projectFolders = isCodex
    ? SIDEBAR_FOLDERS.filter((f) => f.section === "projects")
    : CHAT_SIDEBAR_FOLDERS;
  const repoThreads = s.threads.filter((x) => x.project === s.repo);
  const sorted = [...repoThreads];
  if (s.recentSort === "manual") sorted.sort((a, b) => a.title.localeCompare(b.title));
  const chatRecents = CHAT_RECENTS.filter((r) => s.recentFilter === "all" || r.kind === s.recentFilter).sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (s.recentSort === "manual") return a.title.localeCompare(b.title);
    return 0;
  });

  return (
    <div id={isCodex ? "sideCodex" : "sideChatGPT"} className="side-body">
      <nav className="side-nav">
        <button className="nav-item sb-row" onClick={isCodex ? s.newCodexThread : () => { s.showChatMode("chat"); s.setChatIsEmpty(true); }}>
          <IconEdit size={16} /><span>{s.t("nav.newChat")}</span>
        </button>
        <button className="nav-item sb-row" onClick={() => { s.showApp("chatgpt"); s.showSimple("dots"); }}>
          <IconDot size={16} /><span>{s.t("nav.dots")}</span>
        </button>
      </nav>

      <div className="side-section">
        <div className="side-label-row">
          <span className="side-label">{s.t("sec.pinned")}</span>
          <PinnedOptionsMenu />
        </div>
        {PINNED_THREADS.map((id) => {
          const item = SIDEBAR_THREADS[id];
          return (
            <button
              key={id}
              className={"nav-item sb-row" + (s.sidebarActiveId === id ? " active" : "")}
              onClick={() => s.openSidebarThread(id)}
            >
              <span className="sb-dot" aria-hidden="true" />
              <span className="t-title">{item.title}</span>
            </button>
          );
        })}
        {SIDEBAR_FOLDERS.filter((f) => f.section === "pinned").map((f) => (
          <FolderGroup key={f.id} folderId={f.id} folders={SIDEBAR_FOLDERS} />
        ))}
      </div>

      <div className="side-section">
        <div className="side-label">{s.t("sec.projects")}</div>
        {projectFolders.map((f) => (
          <FolderGroup key={f.id} folderId={f.id} folders={projectFolders} />
        ))}
      </div>

      <div className="side-section">
        <button
          className={"nav-item sb-row sb-recent" + (s.codexRecentsOpen ? " open" : "")}
          onClick={() => s.setCodexRecentsOpen(!s.codexRecentsOpen)}
        >
          <span>{s.t("sec.recents")}</span><span className="sb-caret" aria-hidden="true">›</span>
          <span className="sb-spacer" /><span className="sb-dot" aria-hidden="true" />
        </button>
        {s.codexRecentsOpen ? (
          isCodex ? (
            <ul className="sb-list" id="recentList">
              {sorted.length === 0 ? (
                <li>
                  <span className="t-col">
                    <span className="t-title">{s.t("misc.noThreads", { repo: s.repo })}</span>
                    <span className="t-meta">{s.t("misc.startNew")}</span>
                  </span>
                </li>
              ) : sorted.map((th) => (
                <li
                  key={th.id}
                  className={th.id === s.currentThread.id && !s.showingEmpty ? "active" : ""}
                  onClick={() => s.openThreadById(th.id)}
                >
                  <span className={"status-dot " + th.status} />
                  <span className="t-col">
                    <span className="t-title">{th.title}</span>
                    <span className="t-meta">{th.statusLabel} · {th.project} · {th.time}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="thread-list sb-list">
              {chatRecents.map((r) => (
                <li key={r.id} onClick={() => {
                  if (r.kind === "work") { s.showChatMode("work"); s.setWorkIsEmpty(false); }
                  else { s.showChatMode("chat"); s.setChatIsEmpty(false); }
                }}>
                  <span className="t-col">
                    <span className="t-title">{r.title}</span>
                    <span className="t-meta">{r.time} · {r.model}</span>
                  </span>
                </li>
              ))}
            </ul>
          )
        ) : null}
      </div>
    </div>
  );
}

function ScheduledBody() {
  const s = useApp();
  // Scheduled tasks page (logged-in-44): "+ New task" + "No scheduled tasks".
  return (
    <div id="sideChatGPT" className="side-body">
      <nav className="side-nav">
        <button className="nav-item sb-row" onClick={() => { s.showChatMode("chat"); s.setChatIsEmpty(true); }}>
          <IconPlus size={15} /><span>{s.t("sched.newTask")}</span>
        </button>
      </nav>
      <div className="side-section"><div className="sb-empty">{s.t("sched.noTasks")}</div></div>
    </div>
  );
}

export function Sidebar() {
  const s = useApp();
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const filterItems: MenuItemDef[] = s.app === "chatgpt"
    ? [
        { key: "all", label: s.t("filter.all"), selected: s.recentFilter === "all", onClick: () => s.setRecentFilter("all") },
        { key: "chat", label: s.t("filter.chat"), selected: s.recentFilter === "chat", onClick: () => s.setRecentFilter("chat") },
        { key: "work", label: s.t("filter.work"), selected: s.recentFilter === "work", onClick: () => s.setRecentFilter("work") },
        { key: "sep", sep: true },
        { key: "recent", label: s.t("sort.recent"), selected: s.recentSort === "recent", onClick: () => s.setRecentSort("recent") },
        { key: "manual", label: s.t("sort.manual"), selected: s.recentSort === "manual", onClick: () => s.setRecentSort("manual") }
      ]
    : [
        { key: "recent", label: s.t("sort.recent"), selected: s.recentSort === "recent", onClick: () => s.setRecentSort("recent") },
        { key: "manual", label: s.t("sort.manual"), selected: s.recentSort === "manual", onClick: () => s.setRecentSort("manual") }
      ];
  return (
    <aside id="sidebar">
      <div className="side-head-new">
        <ProductSwitcher />
        <span className="side-head-icons">
          <button
            className="icon-btn"
            onClick={(e) => setFilterAnchor(filterAnchor ? null : e.currentTarget)}
            title={s.t("side.filter")}
          >
            <IconFilter />
          </button>
          <button className="icon-btn" onClick={() => s.setPaletteOpen(true)} title={s.t("side.search")}>
            <IconSearch />
          </button>
        </span>
      </div>
      {filterAnchor ? <Menu anchor={filterAnchor} items={filterItems} onClose={() => setFilterAnchor(null)} /> : null}
      {s.simpleKey === "scheduled" && s.app === "chatgpt" ? <ScheduledBody /> : <SidebarBody />}
    </aside>
  );
}
