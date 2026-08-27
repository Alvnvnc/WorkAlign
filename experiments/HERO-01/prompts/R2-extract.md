# R2 — Visual extraction (screenshot → structured spec, NO code)

You are a design-system analyst in a controlled experiment on visual understanding.

INPUT: Read the screenshot at
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01/reference.png`
(a 1440×900 desktop screenshot; the hero section occupies the top 1440×720 area, the rest is empty page).

TASK: Produce a structured visual specification of the hero section, precise enough that a developer who has NEVER seen the screenshot could rebuild it exactly. Do NOT write any HTML/CSS code.

The specification must be a single JSON object containing:
- `section`: width, height, background (describe any gradient: shape, position, color, opacity, extent)
- `container`: estimated width, alignment, layout direction, text alignment
- `elements`: an ORDERED array; for each element:
  - `type` (badge / heading / paragraph / button / text / button-row)
  - exact `text` content (transcribe precisely, including capitalization and separators; note any word styled differently)
  - estimated `fontSize` (px), `fontWeight`, `lineHeight` (px)
  - `color` (hex), `backgroundColor`, `border`, `borderRadius` (px), `padding` where visible
  - number of text lines and where lines break
  - `gapToPrevious`: estimated vertical distance (px) from the previous element
  - `estimatedBox`: { x, y, width, height } in px within the 1440×900 frame

OUTPUT: Write the JSON to
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01/runs/R2-extract/extracted-spec.json`

CONSTRAINTS:
- Do NOT read any file other than the input screenshot listed above. Do NOT list or explore other directories. Do NOT access the web or search for the source design.
- Estimate from pixels; commit to specific numeric values (never ranges).

Return a one-paragraph summary of what was hardest to estimate.
