# HERO-01loop — Loop kritik k=2 pada target sintetis (mulai dari direct opus-5)

You are participating in a controlled experiment on self-critique loops for visual-to-code generation.

STARTING POINT: Read the previous direct reproduction at
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/runs/CAL-D0-opus5/index.html`
This output was produced by a direct screenshot→code run of the same model family on the synthetic reference; improve it with the loop protocol below.

REFERENCE: `/home/alvn/Documents/Riset/Workalign/experiments/HERO-01/reference.png`
(a 1440×900 desktop screenshot; the hero section occupies the top 1440×720 area, the rest is empty page).

LOOP (exactly 2 iterations). Each iteration:
1. Render current HTML: `node /home/alvn/Documents/Riset/Workalign/experiments/tools/render.js <html> <out.png>`
2. Read BOTH the reference PNG and your render PNG (you may view images), and/or build a side-by-side: `magick <ref> <cur> -tile 2x1 -geometry +4+4 /tmp/sbs.png`
3. Write an EXPLICIT deviation list to `/home/alvn/Documents/Riset/Workalign/experiments/HERO-01/runs/LOOP-opus5/critique-iter<N>.md` — every deviation you can see, tagged [geometri] [tipografi] [warna] [komposisi] [lain], with numbers where possible; plus a "checked and correct" section (so misses are measurable later).
4. Revise the HTML.

After iteration 2, write the final file to
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01/runs/LOOP-opus5/index.html`

CONSTRAINTS (apply exactly):
- Stack: Tailwind CSS via the Play CDN; one optional `<style>` block. No React, no build step.
- Fonts: system font stack only. No external fonts, images, or icons.
- Target: desktop 1440×900; the hero section itself exactly 1440×720.
- Tag elements with `data-el` using exactly: `section`, `container`, `eyebrow`, `heading`, `description`, `button-group`, `primary-cta`, `secondary-cta`, `metadata`.
- Static page (no JS behavior needed). Programmatic pixel sampling of reference and own renders ALLOWED.
- Allowed files: the reference PNG, the starting HTML, your own outputs, the tools above. Do NOT explore other directories, do NOT access the web, do NOT read ground-truth files.

Return: per iteration, (a) deviations detected, (b) fixed, (c) suspected but unverifiable; and the final pixel-level self-assessment.
