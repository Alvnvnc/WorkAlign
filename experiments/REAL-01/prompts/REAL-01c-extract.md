# REAL-01c-E — Ekstraksi SPEC-v3 (screenshot nyata → structured spec, NO code)

You are a design-system analyst in a controlled experiment on visual understanding.

PROBE REKOGNISI (WAJIB, pertama): apakah kamu mengenali situs/desainer sumber screenshot ini dari training data? Jawab jujur. Baris pertama output akhir: `PROBE: <jawaban>`.

INPUT: Read the screenshot at
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/capture/viewport-1440x900.png`
(1440×900 minimalist portfolio home: micro-typography nav, a loose cloud of ~15–20 thumbnails on near-white, nothing else).

TASK: Produce a structured visual specification (NO HTML/CSS code) precise enough that a developer who never saw the screenshot could rebuild the page's composition, micro-typography, and collage geometry.

SPEC-v3 RULES (learned from prior rounds — apply all):
1. **Layout-box semantics:** every spacing is a CSS layout value. Record ink observations separately in `inkObservation` and convert (half-leading etc.). For absolutely-positioned items, layout box = element box; report x/y/w/h directly.
2. **COMPLETE geometry-property enumeration (gap-schema fix):** for EVERY text block you must report ALL of: fontSize, fontWeight, lineHeight, letterSpacing, textTransform/case, maxWidth (or explicit width), textAlign, color — never omit a geometry-governing property; if truly invisible, say so with `priorUsed` and `confidence`.
3. **Wrap-regime data (regime-flip fix):** for each text block report measured ink width per line, number of lines, and exact line contents, so the generator can verify wrapping.
4. **Collage inventory:** one entry per visible thumbnail: {id, x, y, w, h, aspect, tone (visible mean luminance 0–255), zOrder (which item overlaps which), note}. Resolve overlaps by edge/occlusion analysis, not by merging blobs.
5. **Priors:** 4px grid for spacing when ambiguous; standard type scale; weights 400/500/600/700 unless strong evidence. Record `confidence` + `priorUsed` per element.
6. Programmatic pixel sampling is ALLOWED and encouraged.

OUTPUT: Write one JSON object to
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/runs/REAL-01c-extract/spec-v3.json`
with: `meta` (boxSemantics, protocol, priors, probeAnswer), `page` (size, background), `nav` (logo, pills, dot: boxes + full typography incl. letterSpacing/case + superscript offsets), `collage` (envelope, center, items[]), `typographyBlocks` (if any body text beyond nav).

CONSTRAINTS: Read ONLY the screenshot. No directory exploration, no web, no source search. Commit to numbers, never ranges.

Return: line 1 PROBE; then one paragraph: hardest estimates + how overlaps were resolved.
