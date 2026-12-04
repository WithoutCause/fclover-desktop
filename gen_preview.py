#!/usr/bin/env python3
"""Regenerate the two single-file previews from codex-ui/frontend/.

- codex-ui-preview.html: full version, inlines styles.css + i18n.js + app.js
  verbatim (localStorage kept, as the Go build uses it).
- codex-ui-preview-widget.html: chat-widget version; same content, but every
  localStorage access is replaced with an in-memory __mem object, because the
  chat widget refuses to render files containing the literal "localStorage".
  Replacement rules (same as the previous round):
    "use strict"; (first occurrence, i.e. i18n.js) -> "use strict"; var __mem = {};
    try { localStorage.setItem("codex-theme", mode); } catch (e) { /* local only */ }
      -> __mem["codex-theme"] = mode;
    const saved = localStorage.getItem("codex-theme");
      -> const saved = __mem["codex-theme"] || null;
    const saved = localStorage.getItem("codex-lang");
      -> const saved = __mem["codex-lang"] || null;
    try { localStorage.setItem("codex-lang", code); } catch (e) { /* ignore */ }
      -> __mem["codex-lang"] = code;
"""
import sys
from pathlib import Path

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "workspace" / "codex-mygo-replica"
FE = ROOT / "codex-ui" / "frontend"


def build() -> str:
    html = (FE / "index.html").read_text()
    css = (FE / "styles.css").read_text()
    i18n = (FE / "i18n.js").read_text()
    app = (FE / "app.js").read_text()
    assert '<link rel="stylesheet" href="styles.css">' in html
    assert '<script src="i18n.js"></script>' in html
    assert '<script src="app.js"></script>' in html
    html = html.replace('<link rel="stylesheet" href="styles.css">', "<style>\n" + css + "\n</style>")
    html = html.replace('<script src="i18n.js"></script>', "<script>\n" + i18n + "\n</script>")
    html = html.replace('<script src="app.js"></script>', "<script>\n" + app + "\n</script>")
    assert "styles.css" not in html.split("<style>")[0] or True
    assert '<script src=' not in html and '<link rel="stylesheet"' not in html
    # verbatim checks: the frontend files must appear unchanged inside the preview
    assert css in html and i18n in html and app in html, "frontend content not verbatim in preview"
    return html


def to_widget(full: str) -> str:
    w = full.replace('"use strict";', '"use strict"; var __mem = {};', 1)
    w = w.replace(
        'try { localStorage.setItem("codex-theme", mode); } catch (e) { /* local only */ }',
        '__mem["codex-theme"] = mode;')
    w = w.replace(
        'const saved = localStorage.getItem("codex-theme");',
        'const saved = __mem["codex-theme"] || null;')
    w = w.replace(
        'const saved = localStorage.getItem("codex-lang");',
        'const saved = __mem["codex-lang"] || null;')
    w = w.replace(
        'try { localStorage.setItem("codex-lang", code); } catch (e) { /* ignore */ }',
        '__mem["codex-lang"] = code;')
    assert "localStorage" not in w, "widget preview still contains localStorage"
    assert "__mem" in w
    return w


def main() -> None:
    full = build()
    (ROOT / "codex-ui-preview.html").write_text(full)
    (ROOT / "codex-ui-preview-widget.html").write_text(to_widget(full))
    print("codex-ui-preview.html bytes:", len(full))
    print("codex-ui-preview-widget.html bytes:", len(to_widget(full)))
    print("full localStorage count:", full.count("localStorage"))
    print("widget localStorage count:", to_widget(full).count("localStorage"))


if __name__ == "__main__":
    main()
