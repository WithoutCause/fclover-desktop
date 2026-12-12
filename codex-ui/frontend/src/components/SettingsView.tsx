/* Settings (guide §15, logged-in-13..27, 31..43, 46).
   Full nav: 30 entries in 5 groups (round 9 Mac nav; the round-6
   "27 subpages" count is stale — profile and account are separate
   entries routing to the same page body).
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

/* Round 11: toggle/select initial states are mock defaults unless the
   page comment cites a screenshot/guide value (General, Voice,
   Configuration and Appearance were Mac/guide-verified; Notifications
   desktop toggles and Git select defaults were not). Declared in the
   README unverified list — do not present them as captured state. */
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

/* Round 9 (Mac mac_settings_account.jpg): no profile-head card —
   the page is a plain row list: 姓名 / 用户名 / 电子邮箱 / 套餐 /
   年龄 / GPT 构建者个人资料, then the 删除账户 row with a red
   删除 button. */
function AccountPage() {
  const s = useApp();
  return (
    <div className="set-inner">
      <h1>{s.t("settings.account")}</h1>
      <Row label={s.t("set.name")} value={ACCOUNT_PROFILE.name} />
      <Row label={s.t("set.username")} value={ACCOUNT_PROFILE.username} />
      <Row label={s.t("set.email")} value={ACCOUNT_PROFILE.email} />
      <Row label={s.t("set.plan")} value={ACCOUNT_PROFILE.plan} />
      <Row label={s.t("set.age")} value={s.t("set.ageValue")} />
      <Row label={s.t("set.gptBuilder")} value={ACCOUNT_PROFILE.displayName} />
      <div className="set-divider" />
      <Row
        label={s.t("set.deleteAccount")}
        sub={s.t("set.deleteAccountSub")}
        control={<button className="btn danger" onClick={() => {}}>{s.t("set.delete")}</button>}
      />
    </div>
  );
}

/* Round 9 (Mac mac_settings_general.jpg): the full General page —
   permission toggles, project chat folder, default open location,
   app language (自动检测 — this is where the language switcher
   lives, logged-in-45), menu-bar, close confirmation, full view,
   sleep prevention, auto-archive and history compression. */
function GeneralPage() {
  const s = useApp();
  return (
    <div className="set-inner">
      <h1>{s.t("set.general")}</h1>
      <p className="set-sub">{s.t("set.generalSub")}</p>
      <Row label={s.t("set.defaultPermissions")} sub={s.t("set.defaultPermissionsSub")} control={<Toggle initial label={s.t("set.defaultPermissions")} />} />
      <Row label={s.t("set.fullAccessPermissions")} sub={s.t("set.fullAccessPermissionsSub")} control={<Toggle initial label={s.t("set.fullAccessPermissions")} />} />
      <Row
        label={s.t("set.projectChatFolder")}
        sub={s.t("set.projectChatFolderSub")}
        control={
          <span className="set-value-with-btn">
            <span className="set-value-chip">/Users/sjl/Documents/Codex</span>
            <button className="btn" onClick={() => {}}>{s.t("set.change")}</button>
          </span>
        }
      />
      <Row label={s.t("set.defaultOpenLocation")} sub={s.t("set.defaultOpenLocationSub")} value="Zed" />
      <Row
        label={s.t("set.appLanguage")}
        sub={s.t("set.appLanguageSub")}
        control={
          <select
            value={s.langAuto ? "auto" : s.lang}
            onChange={(e) => {
              if (e.target.value === "auto") s.setLangAuto(true);
              else { s.setLangAuto(false); s.setLang(e.target.value as "zh-CN" | "en"); }
            }}
          >
            <option value="auto">{s.t("set.autoDetect")}</option>
            <option value="zh-CN">简体中文</option>
            <option value="en">English</option>
          </select>
        }
      />
      <Row label={s.t("set.showInMenuBar")} sub={s.t("set.showInMenuBarSub")} control={<Toggle initial label={s.t("set.showInMenuBar")} />} />
      <Row label={s.t("set.confirmClose")} sub={s.t("set.onlyCloseShortcut")} control={<Toggle label={s.t("set.confirmClose")} />} />
      <Row label={s.t("set.defaultFullView")} sub={s.t("set.defaultFullViewSub")} control={<Toggle label={s.t("set.defaultFullView")} />} />
      <Row label={s.t("set.preventSleep")} sub={s.t("set.preventSleepSub")} control={<Toggle label={s.t("set.preventSleep")} />} />
      <Row label={s.t("set.autoArchive")} sub={s.t("set.autoArchiveSub")} value={s.t("set.never")} />
      <Row label={s.t("set.compressHistory")} sub={s.t("set.compressHistorySub")} control={<Toggle initial label={s.t("set.compressHistory")} />} />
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
                className={"color-mode-card cm-" + m + (s.themeMode === m ? " selected" : "")}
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
        control={<span className="set-value-chip"><span className="swatch" style={{ background: "#3a83f7" }} />{s.t("set.accentBlue")}</span>}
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
      <Row label={s.t("set.font")} sub={s.t("set.fontSub")} value={s.t("set.system")} />
      <button className="set-link">{s.t("set.advanced")} ›</button>
      {/* Round 9 (Mac mac_settings_appearance.jpg): 重置为默认设置 sits
          at the bottom of the page. */}
      <div className="set-divider" />
      <Row
        label={s.t("set.resetDefaults")}
        control={<button className="btn" onClick={() => s.setThemeMode("system")}>{s.t("set.resetDefaults")}</button>}
      />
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
      <Row label={s.t("set.notifSound")} value={s.t("set.notifSoundDefault")} />
      <div className="set-section"><h3>{s.t("set.chatgptNotifs")}</h3></div>
      {/* Round 11 (logged-in-16): Codex and dots rows show Push as the
          value; there is no separate Push toggle row. */}
      <Row label="Codex" value={s.t("set.push")} />
      <Row label={s.t("nav.dots")} value={s.t("set.push")} />
    </div>
  );
}

/* Round 9 (Mac mac_settings_voice.jpg): the full Voice page —
   microphone, language (自动检测), voice-chat voice and shortcut,
   screen context, dictation, global dictation / click shortcut
   adders, system permissions, and the recent recordings section
   (empty: 暂无录音). */
function VoicePage() {
  const s = useApp();
  return (
    <div className="set-inner">
      <h1>{s.t("set.voice")}</h1>
      <p className="set-sub">{s.t("set.voiceSub")}</p>
      <Row label={s.t("set.mic")} sub={s.t("set.micSub")} value="系统默认 MacBook Pro 麦克风 (Built-in)" />
      <Row
        label={s.t("set.voiceLang")}
        sub={s.t("set.voiceLangSub")}
        control={
          <select
            value={s.voiceLangAuto ? "auto" : s.voiceLang}
            onChange={(e) => {
              if (e.target.value === "auto") s.setVoiceLangAuto(true);
              else { s.setVoiceLangAuto(false); s.setVoiceLang(e.target.value as "zh" | "en"); }
            }}
          >
            <option value="auto">{s.t("set.autoDetect")}</option>
            {VOICE_LANGS.map((v) => (
              <option key={v.code} value={v.code}>{v.label}</option>
            ))}
          </select>
        }
      />
      <Row label={s.t("set.voiceChat")} sub={s.t("set.voiceChatSub")} value="Juniper" />
      <Row label={s.t("set.voiceChatShortcut")} sub={s.t("set.voiceChatShortcutSub")} value={s.t("set.off")} />
      <Row label={s.t("set.screenContext")} sub={s.t("set.screenContextSub")} control={<Toggle initial label={s.t("set.screenContext")} />} />
      <Row label={s.t("set.dictation")} sub={s.t("set.dictationSub")} value="ChatGPT 语音输入 ⇧⌘D" />
      <Row label={s.t("set.globalDictation")} sub={s.t("set.globalDictationSub")} control={<button className="btn" onClick={() => {}}>+ {s.t("set.add")}</button>} />
      <Row label={s.t("set.clickShortcut")} sub={s.t("set.clickShortcutSub")} control={<button className="btn" onClick={() => {}}>+ {s.t("set.add")}</button>} />
      <Row label={s.t("set.systemPermissions")} sub={s.t("set.systemPermissionsSub")} control={<button className="btn" onClick={() => {}}>{s.t("set.setup")}</button>} />
      <div className="set-section"><h3>{s.t("set.recentRecordings")}</h3></div>
      <p className="set-note">{s.t("set.noRecordings")}</p>
    </div>
  );
}

function ShortcutsPage() {
  const s = useApp();
  const [cat, setCat] = useState<I18nKey>("set.scAll");
  const shown = SHORTCUTS.filter((sc) => cat === "set.scAll" || sc.category === cat);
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
          {shown.length ? shown.map((sc) => (
            <tr key={sc.labelKey}>
              <td>{s.t(sc.labelKey)}</td>
              <td><span className="kbd">{sc.keys}</span></td>
            </tr>
          )) : (
            <tr><td>{s.t("set.scEmpty")}</td><td /></tr>
          )}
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

/* Round 9 (Mac mac_settings_config_codex.jpg /
   mac_settings_config_work.jpg): the Configuration page has a
   segmented Codex | Work switcher at the top right. Work scope
   (cloud tasks' defaults): model, default effort, speed, context
   window, auto-compact limit, approval policy, file / network / web
   access. Codex scope (defaults for tasks on this computer): config
   scope and file, approval policy, sandbox, web search, output
   verbosity, reasoning summary, tools, diagnostics, reinstall, and
   the current version at the bottom. */
function ConfigurationPage() {
  const s = useApp();
  const [scope, setScope] = useState<"codex" | "work">("codex");
  return (
    <div className="set-inner">
      <div className="set-head-row">
        <h1>{s.t("set.configuration")}</h1>
        <div className="mode-seg">
          {(["codex", "work"] as const).map((sc) => (
            <button
              key={sc}
              className={"mode-btn" + (scope === sc ? " active" : "")}
              onClick={() => setScope(sc)}
            >
              {s.t(sc === "codex" ? "set.codexScope" : "set.workScope")}
            </button>
          ))}
        </div>
      </div>
      {scope === "work" ? (
        <>
          <p className="set-sub">{s.t("set.configWorkSub")}</p>
          <div className="set-section"><h3>{s.t("set.modelSettings")}</h3></div>
          <Row label={s.t("set.model")} value="GPT-6.1 Sol" />
          <Row label={s.t("set.defaultEffort")} value={s.t("set.lightEffort")} />
          <Row label={s.t("set.speed")} value={s.t("set.standardSpeed")} />
          <Row label={s.t("set.contextWindow")} sub={s.t("set.tokenLimitsSub")} value="500,000（默认）" />
          <Row label={s.t("set.autoCompressLimit")} value="450,000（默认）" />
          <div className="set-section"><h3>{s.t("set.permissionsScope")}</h3></div>
          <Row label={s.t("set.approvalPolicy")} sub={s.t("set.approvalPolicyWorkSub")} value={s.t("set.onRequestDefault")} />
          <Row label={s.t("set.fileAccess")} value={s.t("set.readOnlyDefault")} />
          <Row label={s.t("set.networkAccess")} value={s.t("set.offDefault")} />
          <Row label={s.t("set.webSearch")} value={s.t("set.offDefault")} />
        </>
      ) : (
        <>
          <p className="set-sub">{s.t("set.configCodexSub")}</p>
          <div className="set-section"><h3>{s.t("set.agentConfig")}</h3></div>
          <Row label={s.t("set.configScope")} value={s.t("set.userConfig")} />
          <Row
            label={s.t("set.configFile")}
            sub={s.t("set.configFileSub")}
            control={
              <span className="set-value-with-btn">
                <span className="set-value-chip">config.toml</span>
                <button className="btn" onClick={() => {}}>{s.t("set.open")}</button>
              </span>
            }
          />
          <div className="set-section"><h3>{s.t("set.agentDefaults")}</h3></div>
          <Row label={s.t("set.approvalPolicy")} sub={s.t("set.approvalPolicySub")} value={s.t("set.onRequest")} />
          <Row label={s.t("set.sandboxSetting")} sub={s.t("set.sandboxSettingSub")} value={s.t("set.fullAccess")} />
          <Row label={s.t("set.webSearch")} sub={s.t("set.webSearchSub")} value={s.t("set.live")} />
          <Row label={s.t("set.outputVerbosity")} sub={s.t("set.outputVerbositySub")} value={s.t("set.modelDefault")} />
          <Row label={s.t("set.reasoningSummary")} sub={s.t("set.reasoningSummarySub")} value={s.t("set.auto")} />
          <div className="set-section"><h3>{s.t("set.workspaceTools")}</h3></div>
          <Row label={s.t("set.tools")} sub={s.t("set.toolsSub")} control={<Toggle initial label={s.t("set.tools")} />} />
          <Row
            label={s.t("set.checkTools")}
            sub={s.t("set.checkToolsSub")}
            control={
              <span className="set-value-with-btn">
                <span className="set-value-chip">{s.t("set.diagnose")}</span>
                <button className="btn" onClick={() => {}}>{s.t("set.diagnose")}</button>
              </span>
            }
          />
          <Row
            label={s.t("set.reinstallTools")}
            sub={s.t("set.reinstallToolsSub")}
            control={<button className="btn danger" onClick={() => {}}>{s.t("set.reinstall")}</button>}
          />
          <div className="set-divider" />
          <p className="set-note">{s.t("set.currentVersion", { version: "26.1205.10035" })}</p>
        </>
      )}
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
    case "profile": return <AccountPage />;
    case "account": return <AccountPage />;
    case "general": return <GeneralPage />;
    case "appearance": return <AppearancePage />;
    case "notifications": return <NotificationsPage />;
    case "voice": return <VoicePage />;
    case "configuration": return <ConfigurationPage />;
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
                  {/* Round 9 (Mac): the 个人资料 nav item shows the
                      display name (无故 ↗), not the group label. */}
                  {p.id === "profile" ? `${ACCOUNT_PROFILE.displayName} ↗` : s.t(p.titleKey)}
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
