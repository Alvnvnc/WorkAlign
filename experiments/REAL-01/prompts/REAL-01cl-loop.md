# REAL-01cl — Loop kritik k=2 (mulai dari output pipeline REAL-01c)

You are participating in a controlled experiment on self-critique loops for visual-to-code generation.

PROBE REKOGNISI (WAJIB, sebelum mengerjakan apa pun): apakah kamu mengenali situs atau desainer sumber screenshot ini dari training data? Jawab jujur (kenal / tidak / samar + alasan singkat). Baris pertama output akhirmu HARUS berupa: `PROBE: <jawaban>`.

STARTING POINT: Read the previous SPEC-GENERATED attempt at
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/runs/REAL-01c/index.html`
This output was produced by the spec-pipeline condition (REAL-01c), not by you; improve it with the same loop protocol.

REFERENCE: `/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/capture/viewport-1440x900.png`

LOOP (exactly 2 iterations, no more, no fewer). Each iteration:
1. Render current HTML: `node /home/alvn/Documents/Riset/Workalign/experiments/tools/render.js <html> <out.png>`
2. Read BOTH the reference PNG and your render PNG (you may view images), and/or build a side-by-side: `magick <ref> <cur> -tile 2x1 -geometry +4+4 /tmp/sbs.png`
3. Write an EXPLICIT deviation list to `/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/runs/REAL-01cl/critique-iter<N>.md` — every deviation you can see, each tagged: [geometri] [komposisi] [tipografi] [tone] [lain], with measured-or-estimated numbers where possible. Also note what you checked and found CORRECT (so misses are measurable later).
4. Revise the HTML to fix the deviations.

After iteration 2, write the final file to
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/runs/REAL-01cl/index.html`

KEBIJAKAN PEMBEKU VARIABEL (unchanged from 01a — apply exactly):
- Collage thumbnails = neutral placeholders (position/size/aspect mimic source; content NOT graded; tone may follow source darkness).
- Fonts: system stack only; size/weight/case/tracking/hierarchy graded, identity not.
- Static: no JS, no canvas, no animation.
- Tag `data-el`: `nav`, `logo`, `nav-pill`, `nav-dot`, `item-01`.. top-to-bottom.
- Programmatic pixel sampling of reference and of your own renders is ALLOWED and encouraged.

CONSTRAINTS:
- Allowed files: the reference PNG, the 01a HTML, your own outputs, the tools above. Nothing else. Do NOT explore directories, do NOT access the web, do NOT search for the source site.
- Tailwind Play CDN; one optional `<style>` block. Page exactly 1440×900, no overflow.

Return: line 1 = PROBE; then per iteration: (a) deviations detected, (b) which you fixed, (c) anything you suspect but could not verify.
