#!/usr/bin/env python3
"""Regenerate the two single-file previews from the React build output.

The frontend is React + Vite now, so the previews are built from
codex-ui/dist/ (index.html + assets/*.js/*.css), inlined into one file:

- codex-ui-preview.html: full version; the bundle is inlined verbatim
  (localStorage kept, as the Go build uses it).
- codex-ui-preview-widget.html: chat-widget version; same content, but
  every localStorage access is replaced with an in-memory __mem object,
  because the chat widget refuses to render files containing the literal
  "localStorage". The bundle (storage.ts, minified) only touches
  localStorage in two places:
    localStorage.getItem(k)  -> __mem[k] ?? null
    localStorage.setItem(k, v) -> __mem[k] = v
  with `var __mem = {};` prepended to the module script. The script asserts
  the widget file contains zero occurrences of "localStorage".

The script rebuilds dist first (bun run build:web) so the previews always
match the current build.
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "workspace" / "codex-mygo-replica"
APP = ROOT / "codex-ui"
DIST = APP / "dist"


def build() -> str:
    subprocess.run(["bun", "run", "build:web"], cwd=APP, check=True)
    html = (DIST / "index.html").read_text()
    js_files = sorted((DIST / "assets").glob("*.js"))
    css_files = sorted((DIST / "assets").glob("*.css"))
    assert len(js_files) == 1 and len(css_files) == 1, f"expected one js + one css asset, got {js_files} {css_files}"
    js = js_files[0].read_text()
    css = css_files[0].read_text()
    script_re = re.compile(r'<script type="module" crossorigin src="\./assets/[^"]+\.js"></script>')
    link_re = re.compile(r'<link rel="stylesheet" crossorigin href="\./assets/[^"]+\.css">')
    assert script_re.search(html) and link_re.search(html), "dist/index.html asset tags not as expected"
    # Use callables so backslashes in the bundle are inserted literally
    # (re.sub would interpret \u etc. in a plain replacement string).
    html = script_re.sub(lambda _: "<script type=\"module\">\n" + js + "\n</script>", html, count=1)
    html = link_re.sub(lambda _: "<style>\n" + css + "\n</style>", html, count=1)
    assert '<script type="module" src=' not in html and '<link rel="stylesheet"' not in html
    assert js in html and css in html, "dist content not verbatim in preview"
    return html


def to_widget(full: str) -> str:
    w = full
    # Replace the only two localStorage touchpoints (storage.ts, minified).
    w, n_get = re.subn(r"localStorage\.getItem\((\w+)\)", r"__mem[\1] ?? null", w)
    w, n_set = re.subn(r"localStorage\.setItem\((\w+),(\w+)\)", r"__mem[\1] = \2", w)
    assert n_get == 1 and n_set == 1, f"expected 1 getItem + 1 setItem, got {n_get} + {n_set}"
    w = w.replace('<script type="module">', '<script type="module">\nvar __mem = {};', 1)
    assert "localStorage" not in w, "widget preview still contains localStorage"
    assert "__mem" in w
    return w


def main() -> None:
    full = build()
    widget = to_widget(full)
    (ROOT / "codex-ui-preview.html").write_text(full)
    (ROOT / "codex-ui-preview-widget.html").write_text(widget)
    print("codex-ui-preview.html bytes:", len(full))
    print("codex-ui-preview-widget.html bytes:", len(widget))
    print("full localStorage count:", full.count("localStorage"))
    print("widget localStorage count:", widget.count("localStorage"))


if __name__ == "__main__":
    main()
