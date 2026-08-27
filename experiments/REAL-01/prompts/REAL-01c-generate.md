# REAL-01c-G — Generasi dari SPEC-v3 (spec → HTML statis, NO screenshot)

You are participating in a controlled experiment on spec-to-code generation.
You will NOT see the original design. The specification at the bottom is your ONLY source of truth — follow it exactly; do not "improve" it.

TASK: Implement the page exactly as specified — collage geometry, z-order, tones, nav micro-typography, whitespace.

KEBIJAKAN PEMBEKU VARIABEL (apply exactly):
- Collage items = neutral placeholder rectangles with the spec's x/y/w/h and luminance tone (gray fill matching the given tone value). No image content.
- Fonts: system stack only.
- Static: no JS, no canvas, no animation.

OUTPUT: Write ONE self-contained HTML file to
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/runs/REAL-01c/index.html`

CONSTRAINTS (apply exactly):
- Tailwind CSS via Play CDN; one optional `<style>` block. No build step.
- Page exactly 1440×900; no horizontal overflow.
- Tag `data-el`: `nav`, `logo`, `nav-pill`, `nav-dot`, and `item-01`.. per spec order.
- Do NOT read any files. Do NOT explore directories. Do NOT access the web. The spec below is everything.
- Do not run a browser or screenshot tools; just write the file.

Return one paragraph: spec ambiguities, missing properties, or wrap-regime checks you performed (compare spec's ink widths/line counts against your layout).

---

SPECIFICATION (SPEC-v3):

(the full contents of runs/REAL-01c-extract/spec-v3.json are inserted here at run time)
