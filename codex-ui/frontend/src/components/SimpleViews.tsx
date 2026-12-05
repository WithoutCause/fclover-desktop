/* Simple pages: Space / Finances / Dots / Scheduled / Sites / Plugins
   (plus the Codex "scheduled-codex" automations page).
   The Scheduled page follows logged-in-44-scheduled-tasks.png: "+ New
   task" in the sidebar, "No scheduled tasks", columns Task / Next run /
   Scheduled, "No tasks match your filters", Search + "+ Add" top-right. */
import { useState } from "react";
import { useApp } from "../store";
import { CUSTOMIZE_DATA } from "../data/mock";
import { NavHistory } from "./NavHistory";
import { IconFilter, IconSearch } from "./Icons";

function PageShell({ title, crumb, children, headRight }: {
  title: string;
  crumb: string;
  children: React.ReactNode;
  headRight?: React.ReactNode;
}) {
  return (
    <section id="viewSimple" className="centre-view">
      <header className="view-head">
        <div className="head-left">
          <div className="thread-title">{title}</div>
          <div className="crumbs">{crumb}</div>
        </div>
        <div className="head-right">
          {headRight}
          <NavHistory />
        </div>
      </header>
      <div className="scroll view-body">{children}</div>
    </section>
  );
}

function SpacePage() {
  const s = useApp();
  const cards: [string, string, string][] = [
    ["Page", "Q4 research notes", "Page · Edited today"],
    ["Slides", "Recommendations deck", "Slides · 14 slides"],
    ["Site", "Comparison site", "Site · Published"],
    ["Image", "Architecture diagram", "Image · Images 2.6"],
    ["File", "pricing.csv", "File · 6 vendors"],
    ["Page", "Meeting notes — Dec", "Page · Edited Dec 2"]
  ];
  return (
    <PageShell title={s.t("sv.spaceTitle")} crumb={s.t("sv.spaceCrumb")}>
      <div className="simple-inner">
        <h2>{s.t("sv.spaceH2")}</h2>
        <p className="simple-sub">{s.t("sv.spaceSub")}</p>
        <div className="simple-grid">
          {cards.map((c) => (
            <button key={c[1]} className="simple-card">
              <span className="sc-title">{c[0]}<span className="sc-badge">{c[0]}</span></span>
              <span className="sc-meta">{c[1]}<br />{c[2]}</span>
            </button>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

function FinancesPage() {
  const s = useApp();
  return (
    <PageShell title={s.t("sv.finTitle")} crumb={s.t("sv.finCrumb")}>
      <div className="simple-inner">
        <h2>{s.t("sv.finH2")}</h2>
        <p className="simple-sub">{s.t("sv.finSub")}</p>
        <div className="kv-card">
          <div className="kv-big">$184,320<span className="kv-unit">.50 total</span></div>
          <div className="kv-delta">+2.4% this month</div>
          <div className="kv-row"><span className="kv-name">Brokerage</span><span className="kv-val">$96,400.00</span></div>
          <div className="kv-row"><span className="kv-name">Retirement</span><span className="kv-val">$71,200.00</span></div>
          <div className="kv-row"><span className="kv-name">Cash</span><span className="kv-val">$16,720.50</span></div>
        </div>
        <p className="simple-sub">Ask in Chat for a breakdown, e.g. “How did my brokerage change this quarter?”</p>
      </div>
    </PageShell>
  );
}

function DotsPage() {
  const s = useApp();
  const dots: [string, string, string, boolean][] = [
    ["ArXiv watcher", "Scans new cs.SE papers every morning.", "2 digests ready", true],
    ["Calendar prep", "Briefs you 30 min before each meeting.", "Active", true],
    ["Inbox triage", "Drafts replies for newsletters and receipts.", "Paused", false]
  ];
  return (
    <PageShell title={s.t("sv.dotsTitle")} crumb={s.t("sv.dotsCrumb")}>
      <div className="simple-inner">
        <h2>{s.t("sv.dotsH2")}</h2>
        <p className="simple-sub">{s.t("sv.dotsSub")}</p>
        <div className="simple-grid">
          {dots.map((c) => (
            <button key={c[0]} className="simple-card">
              <span className="sc-title">
                <span className="dot-status" style={c[3] ? undefined : { background: "var(--text-3)", boxShadow: "none" }} />
                {c[0]}
                <span className="sc-badge">{c[2]}</span>
              </span>
              <span className="sc-meta">{c[1]}</span>
            </button>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

function ScheduledPage() {
  const s = useApp();
  const [q, setQ] = useState("");
  return (
    <section id="viewSimple" className="centre-view">
      <header className="view-head">
        <div className="head-left">
          <div className="thread-title">{s.t("sv.schedTitle")}</div>
          <div className="crumbs">{s.t("sv.schedCrumb")}</div>
        </div>
        <div className="head-right">
          <button className="icon-btn" title={s.t("side.filter")}><IconFilter size={15} /></button>
          <div className="sched-search">
            <IconSearch size={14} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={s.t("search.placeholder")} />
          </div>
          <button className="btn primary">+ {s.t("sched.add")}</button>
          <NavHistory />
        </div>
      </header>
      <div className="scroll view-body">
        <div className="sched-table">
          <div className="st-head">
            <span>{s.t("sched.colTask")}</span><span>{s.t("sched.colNextRun")}</span><span>{s.t("sched.colScheduled")}</span>
          </div>
          <div className="st-empty">{s.t("sched.noMatch")}</div>
        </div>
      </div>
    </section>
  );
}

function ScheduledCodexPage() {
  const s = useApp();
  return (
    <PageShell title={s.t("sv.schedCxTitle")} crumb={s.t("sv.schedCxCrumb")}>
      <div className="simple-inner">
        <h2>{s.t("sv.schedCxH2")}</h2>
        <p className="simple-sub">{s.t("sv.schedCxSub")}</p>
        <div className="kv-card">
          <div className="kv-row"><span className="kv-name">Nightly test run</span><span className="kv-sub">codex-ui · main</span><span className="kv-val">Daily · 02:00</span></div>
          <div className="kv-row"><span className="kv-name">Weekly dependency review</span><span className="kv-sub">All repos</span><span className="kv-val">Mon · 09:00</span></div>
        </div>
      </div>
    </PageShell>
  );
}

function SitesPage() {
  const s = useApp();
  return (
    <PageShell title={s.t("sv.sitesTitle")} crumb={s.t("sv.sitesCrumb")}>
      <div className="simple-inner">
        <h2>{s.t("sv.sitesH2")}</h2>
        <p className="simple-sub">{s.t("sv.sitesSub")}</p>
        <div className="kv-card">
          <div className="kv-row"><span className="kv-name">Comparison site</span><span className="kv-sub">workspace.sites/comparison</span><span className="kv-val">214 views</span></div>
          <div className="kv-row"><span className="kv-name">Docs preview</span><span className="kv-sub">workspace.sites/docs-preview</span><span className="kv-val">86 views</span></div>
          <div className="kv-row"><span className="kv-name">Status page</span><span className="kv-sub">workspace.sites/status</span><span className="kv-val">1,204 views</span></div>
        </div>
      </div>
    </PageShell>
  );
}

function PluginsPage() {
  const s = useApp();
  const [on, setOn] = useState<boolean[]>(() => CUSTOMIZE_DATA[0].items.map((p) => p.on));
  return (
    <PageShell title={s.t("sv.plugTitle")} crumb={s.t("sv.plugCrumb")}>
      <div className="simple-inner">
        <h2>{s.t("sv.plugH2")}</h2>
        <p className="simple-sub">{s.t("sv.plugSub")}</p>
        <div className="kv-card">
          {CUSTOMIZE_DATA[0].items.map((p, i) => (
            <div key={p.name} className="kv-row">
              <span className="kv-name">{p.name}</span>
              <span className="kv-sub">{p.desc}</span>
              <button
                className={"toggle" + (on[i] ? " on" : "")}
                title={"Toggle " + p.name}
                onClick={() => setOn((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
              />
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

export function SimpleView() {
  const s = useApp();
  switch (s.simpleKey) {
    case "space": return <SpacePage />;
    case "finances": return <FinancesPage />;
    case "dots": return <DotsPage />;
    case "scheduled": return <ScheduledPage />;
    case "scheduled-codex": return <ScheduledCodexPage />;
    case "sites": return <SitesPage />;
    case "plugins": return <PluginsPage />;
    default: return <SpacePage />;
  }
}
