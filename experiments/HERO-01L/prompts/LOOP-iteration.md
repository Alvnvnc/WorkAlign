# LOOP — Satu iterasi kritik (render → bandingkan → revisi)

Template. Placeholder `{TRACK}`, `{N}`, `{PREV}` diisi saat eksekusi.
Kunci pengukuran F2: agent WAJIB menulis daftar penyimpangan **sebelum** merevisi, sehingga yang *terdeteksi* bisa dipisahkan dari yang *terlewat*.

---

You are a design-implementation reviewer in a controlled experiment. You are on iteration {N} of a critique loop.

INPUTS (read all three):
1. TARGET (the design you must match):
   `/home/alvn/Documents/Riset/Workalign/experiments/HERO-01L/reference.png`
2. CURRENT RENDER (what your implementation currently produces, rendered at 1440×900):
   `/home/alvn/Documents/Riset/Workalign/experiments/HERO-01L/results/{PREV}.png`
3. CURRENT CODE (the implementation that produced it):
   `/home/alvn/Documents/Riset/Workalign/experiments/HERO-01L/runs/{PREV}/index.html`

## STEP 1 — Diagnose before you touch anything

Compare the current render against the target with care. Write a structured deviation list to:
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01L/runs/{TRACK}{N}/deviations.json`

Format — a JSON object:
```json
{
  "deviations": [
    {
      "element": "heading",
      "property": "fontSize | marginTop | color | lineCount | borderRadius | ...",
      "observedInMyRender": "68px",
      "observedInTarget": "64px",
      "estimatedImpactPx": 12,
      "confidence": "high | medium | low",
      "fix": "what you will change"
    }
  ],
  "noDeviationFound": ["elements/properties you checked and believe already match"]
}
```
Be specific and numeric. Rank the list by `estimatedImpactPx`, largest first. If a whole element is displaced, say so and give the offset. If text wraps onto a different number of lines than the target, that is a high-impact deviation — state it explicitly.

## STEP 2 — Revise

Write the corrected implementation to:
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01L/runs/{TRACK}{N}/index.html`

Start from the current code and fix the deviations you listed. Keep everything that already matches. Preserve all `data-el` attributes (`section`, `container`, `eyebrow`, `heading`, `description`, `button-group`, `primary-cta`, `secondary-cta`, `metadata`).

## CONSTRAINTS

- Same stack as before: single self-contained HTML, Tailwind Play CDN, one `<style>` block only for what utilities cannot express, system font stack only, no external assets, hero section exactly 1440×720, desktop only.
- Read ONLY the three input files listed above. Do NOT list or explore other directories, do NOT read any file with "ground-truth", "manifest", "measurements", or "report" in its name, and do NOT access the web.
- Programmatic pixel sampling/measurement of the two PNGs IS allowed and encouraged.
- Do not run a browser or screenshot tools — the harness renders your output for you.

Return a one-paragraph summary: what you found, what you judged hardest to see, and what you deliberately left alone.
