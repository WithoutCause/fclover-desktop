/* Left sidebar: product switcher header, filter/search, then the
   per-product body. Codex body follows the user's 2026-12-04 screenshot
   (New chat / Dot / Pinned / Projects / Recents); ChatGPT body follows
   logged-in-07a/08 (New chat / New work / Recents / Projects / Show more).
   The "Getting started" card (logged-in-04/07a/08/30) is pinned at the
   bottom of both bodies. */
import { useState } from "react";
import { useApp } from "../store";
import {
  CHAT_RECENTS, GETTING_STARTED, PINNED_THREADS, SIDEBAR_FOLDERS, SIDEBAR_THREADS
} from "../data/mock";
import { Menu, type MenuItemDef } from "./Menu";
import { ProductSwitcher } from "./ProductSwitcher";
import { moreMenuItems } from "./IconRail";
import { IconDot, IconEdit, IconFilter, IconFolder, IconPlus, IconSearch } from "./Icons";

function GettingStarted() {
  const s = useApp();
  const done = s.gettingDone.filter(Boolean).length;
  return (
    <div className="getting-card">
      <div className="gc-head"><span>{s.t("getting.title")}</span><span>{done} of 4</span></div>
      <div className="gc-bar"><i style={{ width: `${(done / 4) * 100}%` }} /></div>
      {GETTING_STARTED.map((item, i) => (
        <button
          key={item.key}
          className={"getting-item" + (s.gettingDone[i] ? " done" : "")}
          onClick={() => s.toggleGetting(i)}
        >
          <span className="gc-check">{s.gettingDone[i] ? "✓" : ""}</span>
          <span>{s.t(item.key as never)}</span>
          <span className="gc-ico">
            {item.icon === "linear" ? <span aria-hidden="true">◐</span>
              : item.icon === "github" ? <span aria-hidden="true">◉</span>
              : item.icon === "drive" ? <span aria-hidden="true">▲</span> : null}
          </span>
        </button>
      ))}
    </div>
  );
}

function CodexBody() {
  const s = useApp();
  const repoThreads = s.threads.filter((x) => x.project === s.repo);
  const sorted = [...repoThreads];
  if (s.recentSort === "manual") sorted.sort((a, b) => a.title.localeCompare(b.title));
  const folderThreads = (folderId: string) => {
    const f = SIDEBAR_FOLDERS.find((x) => x.id === folderId);
    return f ? f.threads : [];
  };
  return (
    <div id="sideCodex" className="side-body">
      <nav className="side-nav">
        <button className="nav-item sb-row" onClick={s.newCodexThread}>
          <IconEdit size={16} /><span>{s.t("nav.newChat")}</span>
        </button>
        <button className="nav-item sb-row" onClick={() => { s.showApp("chatgpt"); s.showSimple("dots"); }}>
          <IconDot size={16} /><span>{s.t("nav.dots")}</span>
        </button>
      </nav>

      <div className="side-section">
        <div className="side-label">{s.t("sec.pinned")}</div>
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
          <div key={f.id} className={"sb-group" + (s.foldersOpen[f.id] ? " open" : "")}>
            <button className="nav-item sb-row sb-folder" onClick={() => s.toggleFolder(f.id)}>
              <IconFolder size={16} /><span className="t-title">{f.title}</span>
            </button>
            {s.foldersOpen[f.id] ? (
              <div className="sb-children">
                {folderThreads(f.id).length === 0 ? <div className="sb-empty">{s.t("side.emptyFolder")}</div> : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="side-section">
        <div className="side-label">{s.t("sec.projects")}</div>
        {SIDEBAR_FOLDERS.filter((f) => f.section === "projects").map((f) => (
          <div key={f.id} className={"sb-group" + (s.foldersOpen[f.id] ? " open" : "")}>
            <button className="nav-item sb-row sb-folder" onClick={() => s.toggleFolder(f.id)}>
              <IconFolder size={16} /><span className="t-title">{f.title}</span>
            </button>
            {s.foldersOpen[f.id] ? (
              <div className="sb-children">
                {folderThreads(f.id).length === 0 ? (
                  <div className="sb-empty">{s.t("side.emptyFolder")}</div>
                ) : folderThreads(f.id).map((id) => {
                  const item = SIDEBAR_THREADS[id];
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
        ) : null}
      </div>
    </div>
  );
}

function ChatGPTBody() {
  const s = useApp();
  const [projectsMenuAnchor, setProjectsMenuAnchor] = useState<HTMLElement | null>(null);
  // Scheduled tasks page (logged-in-44): "+ New task" + "No scheduled tasks".
  if (s.simpleKey === "scheduled") {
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
  let items = CHAT_RECENTS.filter((r) => s.recentFilter === "all" || r.kind === s.recentFilter);
  items = [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (s.recentSort === "manual") return a.title.localeCompare(b.title);
    return 0;
  });
  return (
    <div id="sideChatGPT" className="side-body">
      <nav className="side-nav">
        <button className="nav-item sb-row" onClick={() => { s.showChatMode("chat"); s.setChatIsEmpty(true); }}>
          <IconPlus size={16} /><span>{s.t("nav.newChat")}</span>
        </button>
        <button className="nav-item sb-row" onClick={() => { s.showChatMode("work"); s.setWorkIsEmpty(true); }}>
          <IconPlus size={16} /><span>{s.t("nav.newWork")}</span>
          <span className="nav-tag">{s.t("mode.work")}</span>
        </button>
      </nav>

      <div className="side-section grow">
        <div className="side-label">{s.t("sec.recents")}</div>
        <ul className="thread-list sb-list">
          {items.length === 0 ? (
            <li><span className="t-col"><span className="t-title">{s.t("misc.noMatches")}</span></span></li>
          ) : items.map((r) => (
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
      </div>

      <div className="side-section">
        <div className="side-label-row">
          <span className="side-label">{s.t("sec.projects")}</span>
          <span className="label-actions">
            <button className="icon-btn" onClick={() => s.setChatProjectsOpen(!s.chatProjectsOpen)} title="Collapse">
              {s.chatProjectsOpen ? "▾" : "▸"}
            </button>
            <button
              className="icon-btn"
              onClick={(e) => setProjectsMenuAnchor(projectsMenuAnchor ? null : e.currentTarget)}
              title={s.t("more.title")}
            >…</button>
            <button className="icon-btn" onClick={s.addChatProject} title="New">+</button>
          </span>
        </div>
        {s.chatProjectsOpen ? (
          <ul className="project-list">
            {s.chatProjects.map((p) => (
              <li key={p.name} className="project" onClick={() => s.showSimple("space")}>
                <span className="folder">▸</span> {p.name} <span className="branch">{p.files}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {projectsMenuAnchor ? (
          <Menu anchor={projectsMenuAnchor} items={moreMenuItems(s)} onClose={() => setProjectsMenuAnchor(null)} />
        ) : null}
      </div>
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
      {s.app === "codex" ? <CodexBody /> : <ChatGPTBody />}
      <GettingStarted />
    </aside>
  );
}
