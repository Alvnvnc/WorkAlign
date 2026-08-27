# D1 — Pipeline generation (R2's extracted spec → code, NO screenshot)

You are participating in a controlled experiment on spec-to-code generation.
You will NOT see the original design. The specification below is your ONLY source of truth — follow it exactly; do not "improve" it.

INPUT: the design specification JSON is included inline at the bottom of this prompt.
(Identical instructions to D2; the only difference is the spec source: this one was extracted from the screenshot by another agent, not authored as ground truth.)

TASK: Implement the hero section exactly as specified — geometry, spacing, typography, colors, and text content.

OUTPUT: Write ONE self-contained HTML file to
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01/runs/D1/index.html`

CONSTRAINTS (apply exactly):
- Stack: Tailwind CSS via the Play CDN (`<script src="https://cdn.tailwindcss.com"></script>`). You may add one `<style>` block only for effects Tailwind utilities cannot express (e.g., a custom gradient). No React, no build step.
- Fonts: system font stack only. No external fonts, images, or icons.
- Target: desktop 1440×900 only; the hero section itself must be exactly 1440×720. No responsive work.
- Tag elements with `data-el` attributes using exactly these names where present: `section`, `container`, `eyebrow`, `heading`, `description`, `button-group`, `primary-cta`, `secondary-cta`, `metadata`.
- Do NOT read any files. Do NOT explore directories. Do NOT access the web. The spec below is everything you get.
- Do not run a browser or screenshot tools; just write the file.

Return a one-paragraph summary of any spec details that were ambiguous, missing, or hard to implement.

---

SPECIFICATION:

(the full contents of runs/R2-extract/extracted-spec.json are inserted here at run time)
