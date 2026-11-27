"""Launch Playwright's Chromium with a remote-debugging port and run scripts/lighthouse.mjs against it.

Needed on this machine because neither Node (chrome-launcher: "spawn UNKNOWN") nor a direct
Start-Process ("side-by-side configuration is incorrect") can start the Playwright Chromium binary.
Usage (from site-audit/):  .venv\\Scripts\\python.exe scripts\\run_lighthouse.py
"""
import os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = "9333"
NODE = ROOT / "tools" / "node" / "node.exe"
if not NODE.exists():
    NODE = "node"

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=[f"--remote-debugging-port={PORT}"])
    env = {**os.environ, "LH_PORT": PORT}
    rc = subprocess.call([str(NODE), str(ROOT / "scripts" / "lighthouse.mjs")], cwd=ROOT, env=env)
    browser.close()
sys.exit(rc)
