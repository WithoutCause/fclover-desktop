/* Terminal tab (right panel): mock zsh output for the current thread. */
import { useApp } from "../../store";

export function TerminalPanel() {
  const s = useApp();
  return (
    <div id="panel-terminal" className="panel-body scroll">
      <div className="term-body" dangerouslySetInnerHTML={{ __html: s.currentThread.terminal }} />
    </div>
  );
}
