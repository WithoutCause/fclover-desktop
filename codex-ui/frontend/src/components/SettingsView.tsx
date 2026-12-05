/* Settings (guide §15, logged-in-13..27, 31..43, 46).
   Full nav: 27 pages in Account / App / Data & Privacy groups.
   Verified content is used for Appearance (color mode, theme, accent,
   background/foreground values), General (language zh-CN/en), Voice
   (language zh/en only), Account (profile values from logged-in-13),
   Git, Notifications and Shortcuts. Other pages show only their title
   plus the verified subtitle from §15 — no invented detail.
   Theme and language switching live here now (logged-in-45: the avatar
   menu has no theme/language items). */
import { useMemo, useState } from "react";
import { useApp } from "../store";
import type { I18nKey } from "../i18n";
import { ACCOUNT_PROFILE, SETTINGS_NAV, SHORTCUTS, SHORTCUT_CATEGORIES, VOICE_LANGS } from "../data/mock";
import type { SettingsPageId } from "../data/mock";
import { IconSearch } from "./Icons";

function Toggle({ initial = false, label }: { initial?: boolean; label: string }) {
  const [on, setOn] = useState(initial);
  return (
    <button className={"toggle" + (on ? " on" : "")} title={label} onClick={() => setOn(!on)} />
  );
}

function Row({ label, sub, value, control }: {
  label: string;
  sub?: string;
  value?: React.ReactNode;
  control?: React.ReactNode;
}) {
  return (
    <div className="set-row">
      <div>
        <div className="set-label">{label}</div>
        {sub ? <div className="set-desc">{sub}</div> : null}
      </div>
      <div className="set-control">{control ?? value}</div>
    </div>
  );
}

/* Subtitle keys known from guide §15 (verified); pages without one show
   the title only — nothing is invented. */
const SUBS: Partial<Record<SettingsPageId, I18nKey>> = {
  parental: "set.parentalSub",
  usage: "set.usageSub",
  general: "set.generalSub",
  appearance: "set.appearanceSub",
  voice: "set.voiceSub",
  configuration: "set.configSub",
  personalization: "set.personalSub",
  minipets: "set.miniPetsSub",
  import: "set.importSub",
  archived: "set.archivedSub",
  "device-storage": "set.deviceStorageSub",
  "data-controls": "set.dataControlsSub",
  plugins: "set.pluginsSub",
  passwords: "set.passwordsSub",
  "computer-use": "set.computerUseSub",
  browser: "set.browserSub",
  "cloud-computer": "set.cloudComputerSub",
  hooks: "set.hooksSub",
  "codex-cloud": "set.codexCloudSub",
  "code-review": "set.codeReviewSub",
  worktrees: "set.worktreesSub"
};

function AccountPage() {
  const s = useApp();
  return (
    <div className="set-inner">
      <h1>{s.t("settings.account")}</h1>
      <div className="profile-head">
        <span className="avatar-lg">无</span>
        <div>
          <div className="profile-name">{ACCOUNT_PROFILE.displayName}</div>
          <div className="profile-plan">{ACCOUNT_PROFILE.plan}</div>
        </div>
      </div>
      <Row label={s.t("set.name")} value={ACCOUNT_PROFILE.name} />
      <Row label={s.t("set.username")} value={ACCOUNT_PROFILE.username} />
      <Row label={s.t("set.email")} value={ACCOUNT_PROFILE.email} />
      <Row label={s.t("set.plan")} value={ACCOUNT_PROFILE.plan} />
      <Row label={s.t("set.age")} value={s.t("set.ageValue")} />
      <Row label={s.t("set.gptBuilder")} value={ACCOUNT_PROFILE.displayName} />
    </div>
  );
}

function GeneralPage() {
  const s = useApp();
  return (
    <div className="set-inner">
      <h1>{s.t("set.general")}</h1>
      <p className="set-sub">{s.t("set.generalSub")}</p>
      <Row
        label={s.t("set.language")}
        control={
          <select value={s.lang} onChange={(e) => s.setLang(e.target.value as "zh-CN" | "en")}>
            <option value="zh-CN">简体中文</option>
            <option value="en">English</option>
          </select>
        }
      />
    </div>
  );
}

function AppearancePage() {
  const s = useApp();
  const dark = s.theme === "dark";
  return (
    <div className="set-inner">
      <h1>{s.t("set.appearance")}</h1>
      <p className="set-sub">{s.t("set.appearanceSub")}</p>
      <div className="set-section"><h3>{s.t("set.visualStyle")}</h3></div>
      <Row
        label={s.t("set.colorMode")}
        sub={s.t("set.colorModeSub")}
        control={
          <div className="color-mode-cards">
            {(["system", "light", "dark"] as const).map((m) => (
              <button
                key={m}
                className={"color-mode-card" + (s.themeMode === m ? " selected" : "")}
                onClick={() => s.setThemeMode(m)}
                title={s.t(m === "system" ? "set.system" : m === "light" ? "set.light" : "set.dark")}
              >
                <span className="cm-thumb">
                  {m === "system" ? (<><i className="cm-l" /><i className="cm-d" /></>) : (<i className={m === "light" ? "cm-l" : "cm-d"} />)}
                </span>
                <span className="cm-name">{s.t(m === "system" ? "set.system" : m === "light" ? "set.light" : "set.dark")}</span>
              </button>
            ))}
          </div>
        }
      />
      <Row label={s.t("set.theme")} sub={s.t("set.themeSub")} value="ChatGPT" />
      <Row
        label={s.t("set.accent")}
        sub={s.t("set.accentSub")}
        control={<span className="set-value-chip"><span className="swatch" style={{ background: "#3a83f7" }} />Blue</span>}
      />
      <Row
        label={s.t("set.background")}
        sub={s.t("set.backgroundSub")}
        value={<span className="set-value-chip">{dark ? "#181818" : "#FFFFFF"}</span>}
      />
      <Row
        label={s.t("set.foreground")}
        sub={s.t("set.foregroundSub")}
        value={<span className="set-value-chip">{dark ? "#FFFFFF" : "#1A1C1F"}</span>}
      />
      <Row label={s.t("set.font")} sub={s.t("set.fontSub")} value="System" />
      <button className="set-link">{s.t("set.advanced")} ›</button>
    </div>
  );
}

function NotificationsPage() {
  const s = useApp();
  return (
    <div className="set-inner">
      <h1>{s.t("set.notifications")}</h1>
      <div className="set-section"><h3>{s.t("set.desktopNotifs")}</h3></div>
      <Row label={s.t("set.turnCompletion")} control={<Toggle initial label={s.t("set.turnCompletion")} />} />
      <Row label={s.t("set.permission")} control={<Toggle initial label={s.t("set.permission")} />} />
      <Row label={s.t("set.question")} control={<Toggle initial label={s.t("set.question")} />} />
      <Row label={s.t("set.dot")} control={<Toggle label={s.t("set.dot")} />} />
      <Row label={s.t("set.notifSound")} value="Default" />
      <div className="set-section"><h3>{s.t("set.chatgptNotifs")}</h3></div>
      <Row label="Codex" control={<Toggle initial label="Codex" />} />
      <Row label={s.t("nav.dots")} control={<Toggle initial label={s.t("nav.dots")} />} />
      <Row label="Push" control={<Toggle initial label="Push" />} />
    </div>
  );
}

function VoicePage() {
  const s = useApp();
  return (
    <div className="set-inner">
      <h1>{s.t("set.voice")}</h1>
      <p className="set-sub">{s.t("set.voiceSub")}</p>
      <Row
        label={s.t("set.voiceLang")}
        sub={s.t("set.voiceLangNote")}
        control={
          <select
            value={s.voiceLang}
            onChange={(e) => s.setVoiceLang(e.target.value as "zh" | "en")}
          >
            {VOICE_LANGS.map((v) => (
              <option key={v.code} value={v.code}>{v.label}</option>
            ))}
          </select>
        }
      />
      <p className="set-note">{s.t("voice.note")}</p>
    </div>
  );
}

function ShortcutsPage() {
  const s = useApp();
  const [cat, setCat] = useState<I18nKey>("set.scAll");
  return (
    <div className="set-inner">
      <h1>{s.t("set.shortcuts")}</h1>
      <div className="pill-row">
        {SHORTCUT_CATEGORIES.map((c) => (
          <button key={c} className={"pill" + (cat === c ? " active" : "")} onClick={() => setCat(c)}>
            {s.t(c)}
          </button>
        ))}
      </div>
      <table className="set-kbd-table">
        <tbody>
          {SHORTCUTS.map((sc) => (
            <tr key={sc.labelKey}>
              <td>{s.t(sc.labelKey)}</td>
              <td><span className="kbd">{sc.keys}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GitPage() {
  const s = useApp();
  const [prefix, setPrefix] = useState("codex/");
  return (
    <div className="set-inner">
      <h1>{s.t("set.git")}</h1>
      <Row
        label={s.t("set.branchPrefix")}
        control={<input className="set-input" value={prefix} onChange={(e) => setPrefix(e.target.value)} />}
      />
      <Row
        label={s.t("set.mergeMethod")}
        control={
          <select defaultValue="Merge">
            <option>Merge</option>
            <option>Squash</option>
          </select>
        }
      />
      <Row label={s.t("set.forcePush")} control={<Toggle label={s.t("set.forcePush")} />} />
      <Row label={s.t("set.draftPRs")} control={<Toggle initial label={s.t("set.draftPRs")} />} />
      <Row
        label={s.t("set.reviewDelivery")}
        control={
          <select defaultValue="Inline">
            <option>Inline</option>
            <option>Detached</option>
          </select>
        }
      />
      <Row
        label={s.t("set.commitInstructions")}
        control={<input className="set-input" placeholder="Add instructions for commit messages…" />}
      />
    </div>
  );
}

function PluginsSettingsPage() {
  const s = useApp();
  return (
    <div className="set-inner">
      <h1>{s.t("nav.plugins")}</h1>
      <p className="set-sub">{s.t("set.pluginsSub")}</p>
      <button className="btn">{s.t("set.browseDir")}</button>
    </div>
  );
}

function SettingsPageBody({ page }: { page: SettingsPageId }) {
  const s = useApp();
  switch (page) {
    case "account": return <AccountPage />;
    case "general": return <GeneralPage />;
    case "appearance": return <AppearancePage />;
    case "notifications": return <NotificationsPage />;
    case "voice": return <VoicePage />;
    case "shortcuts": return <ShortcutsPage />;
    case "git": return <GitPage />;
    case "plugins": return <PluginsSettingsPage />;
    default: {
      const navPage = SETTINGS_NAV.flatMap((g) => g.pages).find((p) => p.id === page);
      return (
        <div className="set-inner">
          <h1>{navPage ? s.t(navPage.titleKey) : page}</h1>
          {SUBS[page] ? <p className="set-sub">{s.t(SUBS[page]!)}</p> : null}
        </div>
      );
    }
  }
}

export function SettingsView() {
  const s = useApp();
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const groups = useMemo(
    () =>
      SETTINGS_NAV.map((g) => ({
        ...g,
        pages: g.pages.filter((p) => !query || s.t(p.titleKey).toLowerCase().includes(query))
      })).filter((g) => g.pages.length > 0),
    [query, s]
  );
  return (
    <section id="viewSettings" className="centre-view">
      <div className="settings-wrap">
        <nav className="settings-nav">
          <div className="settings-search">
            <IconSearch size={14} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={s.t("search.placeholder")} />
          </div>
          {groups.map((g) => (
            <div key={g.group}>
              <div className="settings-group">{s.t(g.group)}</div>
              {g.pages.map((p) => (
                <button
                  key={p.id}
                  className={"nav-item" + (s.settingsPage === p.id ? " active" : "")}
                  onClick={() => s.openSettings(p.id)}
                >
                  {s.t(p.titleKey)}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="settings-body scroll">
          <SettingsPageBody page={s.settingsPage ?? "general"} />
        </div>
      </div>
    </section>
  );
}
