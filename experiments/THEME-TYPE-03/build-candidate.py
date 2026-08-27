#!/usr/bin/env python3
"""Generate the paired product candidate by injecting one treatment stylesheet."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
CONTROL = ROOT / "experiments/PROD-01/index.html"
THEMES = ROOT / "experiments/THEME-TYPE-01/themes.json"
DECISION = ROOT / "experiments/THEME-TYPE-02/decision.json"
OUTPUT = HERE / "candidate.html"
STYLESHEET = HERE / "treatment.css"
RECEIPT = HERE / "build-receipt.json"


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    decision = json.loads(DECISION.read_text(encoding="utf-8"))
    expected_choice = {
        "theme": "grove",
        "display": "C059",
        "body_ui": "Adwaita Sans",
        "data_code": "JetBrains Mono",
    }
    if decision.get("project_choice") != expected_choice:
        raise RuntimeError("THEME-TYPE-02 project choice does not match preregistered treatment")

    theme_registry = json.loads(THEMES.read_text(encoding="utf-8"))
    grove = next((item for item in theme_registry["themes"] if item["id"] == "grove"), None)
    if grove is None or not grove["validation"]["all_constraints_passed"]:
        raise RuntimeError("valid Grove theme missing")
    tokens = grove["tokens"]

    css = f"""/* Generated THEME-TYPE-03 treatment. The soil horizon remains domain material. */
:root {{
  --tt-ground: {tokens['ground']};
  --tt-surface: {tokens['surface']};
  --tt-ink: {tokens['ink']};
  --tt-muted: {tokens['muted']};
  --tt-accent: {tokens['accent']};
  --tt-support: {tokens['support']};
  --paper: var(--tt-ground);
  --card: var(--tt-surface);
  --ink: var(--tt-ink);
  --ink-2: var(--tt-muted);
  --ink-3: var(--tt-muted);
  --line: var(--tt-muted);
  --green: var(--tt-accent);
  --green-deep: var(--tt-accent);
  --blue: var(--tt-support);
  --accent: var(--tt-support);
}}
body {{ font-family: "Adwaita Sans", sans-serif; }}
.mark, h1, .stat .n, h2, .col .no, .reg-row {{ font-family: "C059", serif; }}
.chart-unit, .legend, .chart-foot, .micro, .scenario-note {{ font-family: "JetBrains Mono", monospace; }}
section.method {{ background: var(--tt-surface); }}
.chart-card {{ box-shadow: 0 1px 0 rgba(2,2,2,.06), 0 12px 32px -18px rgba(2,2,2,.22); }}
.chart-card svg {{ background: var(--tt-ground); }}
.legend > span:first-child .chip {{ background: var(--tt-accent) !important; }}
.legend > span:last-child .chip {{ background: var(--tt-support) !important; }}
.chart-card svg > g:first-of-type {{ stroke: var(--tt-muted); opacity: .34; }}
.chart-card svg > g:nth-of-type(2),
.chart-card svg > g:nth-of-type(3),
.chart-card svg > g:nth-of-type(5) {{ fill: var(--tt-muted); }}
#ci-band {{ fill: var(--tt-accent); }}
#baseline-line {{ stroke: var(--tt-support); }}
#project-line {{ stroke: var(--tt-accent); }}
#round-1, #round-2, #round-3 {{ fill: var(--tt-accent); stroke: var(--tt-surface); }}
#delta-line {{ stroke: var(--tt-support); }}
.chart-card svg > g:last-of-type rect {{ fill: var(--tt-ink); }}
.chart-card svg > g:last-of-type text:first-of-type {{ fill: var(--tt-ground); }}
.chart-card svg > g:last-of-type text:last-of-type {{ fill: var(--tt-surface); }}
footer .mark span {{ color: var(--tt-accent) !important; }}
"""

    source = CONTROL.read_text(encoding="utf-8")
    anchor = "</head>"
    if source.count(anchor) != 1:
        raise RuntimeError("control head anchor changed")
    injection = '<link rel="stylesheet" href="treatment.css">\n</head>'
    candidate = source.replace(anchor, injection, 1)
    if candidate.replace('<link rel="stylesheet" href="treatment.css">\n', "", 1) != source:
        raise RuntimeError("candidate differs beyond the stylesheet injection")

    STYLESHEET.write_text(css, encoding="utf-8")
    OUTPUT.write_text(candidate, encoding="utf-8")
    receipt = {
        "schema_version": 1,
        "status": "pass",
        "method": "insert exactly one treatment.css link immediately before the sole closing head tag",
        "control_unchanged": sha256(CONTROL) == "971e08f015ac0ad533fee6bed98a6459caf942dcc8f3b6211aca8925b574a441",
        "candidate_diff_is_single_link_injection": True,
        "project_choice": expected_choice,
        "tokens": tokens,
        "theme_validation_passed": grove["validation"]["all_constraints_passed"],
        "inputs_sha256": {
            "control": sha256(CONTROL),
            "themes": sha256(THEMES),
            "decision": sha256(DECISION),
            "builder": sha256(Path(__file__)),
        },
        "outputs_sha256": {
            "candidate": sha256(OUTPUT),
            "stylesheet": sha256(STYLESHEET),
        },
    }
    RECEIPT.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    if not receipt["control_unchanged"]:
        raise RuntimeError("PROD-01 control drifted from the audited source")
    print("THEME-TYPE-03 candidate built from one stylesheet injection")


if __name__ == "__main__":
    main()
