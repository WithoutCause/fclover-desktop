/* App shell: icon rail, sidebar, centre view, right panel (any open
   thread: Codex "输出内容" or Chat/Work "更改"), status bar, command
   palette and customize dialog overlays.
   ⌘K / Ctrl+K opens the command palette. */
import { useEffect } from "react";
import { StoreProvider, useApp } from "../store";
import { IconRail } from "./IconRail";
import { Sidebar } from "./Sidebar";
import { ChatView } from "./ChatView";
import { WorkView } from "./WorkView";
import { CodexView } from "./CodexView";
import { SimpleView } from "./SimpleViews";
import { SettingsView } from "./SettingsView";
import { RightPanel } from "./RightPanel";
import { StatusBar } from "./StatusBar";
import { CommandPalette } from "./CommandPalette";
import { CustomizeDialog } from "./CustomizeDialog";

function Shell() {
  const s = useApp();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        s.setPaletteOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [s]);

  useEffect(() => {
    document.title = s.app === "codex" ? "Codex" : "ChatGPT";
  }, [s.app]);

  const centre = s.view === "settings" ? (
    <SettingsView />
  ) : s.view === "simple" ? (
    <SimpleView />
  ) : s.view === "work" ? (
    <WorkView />
  ) : s.view === "chat" ? (
    <ChatView />
  ) : (
    <CodexView />
  );

  /* Round 7 (logged-in-03): the fresh empty Codex state has no right
     panel — Diff/Terminal/Review/PR only appear once a thread with
     changes is open. Round 9 (Mac mac_chat_thread.jpg): the "更改"
     panel appears in Chat/Work threads too, so the panel shows in any
     open thread, not just Codex. */
  const showPanel =
    s.panelOpen && (
      (s.app === "codex" && !s.showingEmpty) ||
      (s.view === "chat" && !s.chatIsEmpty) ||
      (s.view === "work" && !s.workIsEmpty)
    );
  const cls = [
    showPanel ? "" : "no-panel",
    s.sidebarCollapsed ? "side-collapsed" : ""
  ].filter(Boolean).join(" ");

  return (
    <div id="app" className={cls}>
      <IconRail />
      <Sidebar />
      {centre}
      {showPanel ? <RightPanel /> : null}
      <StatusBar />
      {s.paletteOpen ? <CommandPalette /> : null}
      {s.customizeOpen ? <CustomizeDialog /> : null}
    </div>
  );
}

export function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
