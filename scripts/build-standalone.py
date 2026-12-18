#!/usr/bin/env python3
"""
Bundle Meadow Pony (index.html + styles.css + app.js + all 16 WAV audio files)
into a 100% self-contained single-file offline HTML copy.
"""
import base64
import json
import os
import re

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOUNDS_DIR = os.path.join(ROOT_DIR, "sounds")

ARTIFACT_OUT = (
    "/home/antigravity/.gemini/jetski/brain/v1/default/"
    "jetski_remote_agents_3p_devbox/5ce0532c-0861-4351-930f-517087a72fcc/meadow-pony.html"
)
WORKSPACE_OUT = "/home/antigravity/Meadow-Pony.html"

FAVICON_TAG = (
    '  <link rel="icon" type="image/svg+xml" '
    'href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 64 64\'%3E'
    '%3Crect width=\'64\' height=\'64\' rx=\'14\' fill=\'%2354323F\'/%3E'
    '%3Ccircle cx=\'16\' cy=\'16\' r=\'8\' fill=\'%23EF9660\'/%3E'
    '%3Cpath d=\'M0 46 Q32 39 64 47 L64 64 L0 64 Z\' fill=\'%23214C35\'/%3E'
    '%3Cpath d=\'M25 22 C20 23 18 32 20 39 L30 39 C30 31 29 24 25 22 Z\' fill=\'%23F5E2AE\'/%3E'
    '%3Cpath d=\'M26 20 Q28 11 33 14 Q35 18 33 23 Z\' fill=\'%23BA6D32\'/%3E'
    '%3Cpath d=\'M24 24 C25 18 37 17 44 24 C49 29 52 36 50 42 C48 48 39 50 31 48 C25 46 23 36 24 24 Z\' fill=\'%23BA6D32\'/%3E'
    '%3Cpath d=\'M38 21 C43 24 47 30 48 34 L44 36 C42 31 39 26 36 23 Z\' fill=\'%23FAF3E3\'/%3E'
    '%3Cellipse cx=\'44\' cy=\'41\' rx=\'8\' ry=\'6.5\' transform=\'rotate(-12 44 41)\' fill=\'%23F3CFA8\'/%3E'
    '%3Cellipse cx=\'37\' cy=\'32\' rx=\'2.7\' ry=\'3.4\' fill=\'%233B261C\'/%3E'
    '%3Ccircle cx=\'38\' cy=\'31\' r=\'1\' fill=\'%23FFFFFF\'/%3E'
    '%3Cpath d=\'M26 20 C31 16 40 17 42 24 C39 26 35 23 26 20 Z\' fill=\'%23F5E2AE\'/%3E%3C/svg%3E" />'
)

OFFLINE_TIP = (
    '          <div class="iphone-tip-card">\n'
    '            <strong>Offline &amp; iPhone Tip:</strong> Works 100% offline with all sounds &amp; animations built in. '
    'On iPhone, save this file to <strong>Files</strong> and open it in an offline HTML viewer app '
    '(like <strong>HTML Viewer Q</strong> or <strong>Kodex</strong>), and keep a <strong>Restore Code</strong> in Notes anytime.\n'
    '          </div>'
)


def read_text(path: str) -> str:
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def main():
    index_html = read_text(os.path.join(ROOT_DIR, "index.html"))
    styles_css = read_text(os.path.join(ROOT_DIR, "styles.css"))
    app_js = read_text(os.path.join(ROOT_DIR, "app.js"))

    # Replace external head links with inline SVG favicon
    head_links_pat = (
        r'  <link rel="apple-touch-icon"[^>]*/>\s*\n'
        r'  <link rel="icon"[^>]*/>\s*\n'
        r'  <link rel="manifest"[^>]*/>\s*\n'
        r'  <title>([^<]+)</title>\s*\n'
        r'  <link rel="stylesheet" href="\./styles\.css" />'
    )
    m = re.search(head_links_pat, index_html)
    assert m, "Expected head link block not found in index.html"
    title = m.group(1)
    head_replacement = (
        f"  <title>{title}</title>\n"
        f"{FAVICON_TAG}\n"
        f"  <style>\n{styles_css}\n  </style>"
    )
    html = index_html[: m.start()] + head_replacement + index_html[m.end() :]

    # Update offline tip card inside Backup Vault for standalone single-file usage
    tip_pat = r'          <div class="iphone-tip-card">[\s\S]*?</div>'
    assert re.search(tip_pat, html), "Expected iphone-tip-card not found"
    html = re.sub(tip_pat, OFFLINE_TIP, html, count=1)

    # Encode all 16 WAV files as data URIs for 100% offline zero-fetch playback
    embedded_sounds = {}
    for fname in sorted(os.listdir(SOUNDS_DIR)):
        if not fname.endswith(".wav"):
            continue
        name = fname[:-4]
        with open(os.path.join(SOUNDS_DIR, fname), "rb") as sf:
            b64 = base64.b64encode(sf.read()).decode("ascii")
        embedded_sounds[name] = f"data:audio/wav;base64,{b64}"

    assert len(embedded_sounds) == 16, f"Expected 16 embedded sounds, got {len(embedded_sounds)}"

    # Omit service worker registration from standalone file
    clean_js = re.sub(
        r"  function registerServiceWorker\(\) \{[\s\S]*?\n  \}\n\n",
        "",
        app_js,
    )
    clean_js = clean_js.replace("    registerServiceWorker();\n", "")

    sound_preamble = (
        f"  window.__EMBEDDED_SOUNDS__ = {json.dumps(embedded_sounds, separators=(',', ':'))};\n\n"
    )
    standalone_js = sound_preamble + clean_js

    script_tag_pat = r'  <script src="\./app\.js"></script>'
    assert re.search(script_tag_pat, html), "Expected app.js script tag not found"
    html = html.replace(
        '  <script src="./app.js"></script>',
        f"  <script>\n{standalone_js}\n  </script>",
        1,
    )

    for out_path in (ARTIFACT_OUT, WORKSPACE_OUT):
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(html)
        sz_kb = os.path.getsize(out_path) / 1024.0
        print(f"Wrote {out_path} ({sz_kb:.1f} KB)")


if __name__ == "__main__":
    main()
