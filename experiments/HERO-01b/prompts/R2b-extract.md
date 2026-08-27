# R2b — Visual extraction, layout-box semantics (screenshot → structured spec, NO code)

You are a design-system analyst in a controlled experiment on visual understanding.

INPUT: Read the screenshot at
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01b/reference.png`
(a 1440×900 desktop screenshot; the hero section occupies the top 1440×720 area, the rest is empty page).

TASK: Produce a structured visual specification of the hero section, precise enough that a developer who has NEVER seen the screenshot could rebuild it exactly in CSS. Do NOT write any HTML/CSS code.

## CRITICAL: geometry semantics

A previous extraction round failed because it reported distances between INK edges (visible pixel edges of glyphs), while CSS works with LAYOUT boxes (line boxes that include line-height half-leading above and below the glyphs). Every spacing value you report must be a CSS layout value.

Follow this two-layer protocol for every spacing:

1. **Observe (ink layer):** measure the pixel distance between visible ink/box edges. Record it in `inkObservation` as an audit trail.
2. **Convert (layout layer):** compute the CSS value. For text, ink edges sit inside the line box by approximately `halfLeading = (lineHeight − fontSize) / 2` on each side. So:
   `marginTop = inkGap − halfLeading(previous element's last line) − halfLeading(this element's first line)`
   For elements with a visible background/border (badges, buttons), the visible edge IS the layout edge — no conversion needed.
3. Report the converted value as `marginTop`. Never report raw ink gaps as the spacing instruction.

`estimatedLayoutBox` must be the LAYOUT box: for text, height = lineHeight × number of lines, and the box extends half-leading beyond the visible ink.

## Priors for entangled properties

Some properties cannot be estimated independently from pixels (e.g., font-size × font-weight trade off against cap height). When ambiguous, prefer standard design-system values and record that you did:

- Font sizes: standard type scale 12 / 14 / 16 / 18 / 20 / 24 / 30 / 36 / 48 / 60 / 72 px.
- Font weights: 400 / 500 / 600 / 700 are overwhelmingly common in real designs; use 800+ ONLY with strong pixel evidence (very heavy stems clearly beyond bold).
- Spacing: real designs almost always use multiples of 4 px; if a converted value lands between grid points, prefer the nearest multiple of 4 and note it.

## Allowed method

Programmatic pixel sampling of the screenshot (scripts, image tools) is explicitly ALLOWED and encouraged — but every measurement must still go through the ink→layout conversion above.

## Output schema

Write a single JSON object to
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01b/runs/R2b-extract/extracted-spec.json`

containing:

- `meta`: { `boxSemantics`: "layout-box", `measurementProtocol`: one sentence, `priors`: list of priors applied anywhere in the spec }
- `section`: width, height, background (describe any gradient: shape, position, color, opacity, extent)
- `container`: estimated width, alignment, layout direction, text alignment, vertical placement
- `elements`: an ORDERED array; for each element:
  - `type` (badge / heading / paragraph / button / text / button-row)
  - exact `text` content (transcribe precisely, including capitalization and separators; note any word styled differently)
  - `fontSize` (px), `fontWeight`, `lineHeight` (px) — lineHeight is REQUIRED for every text element
  - `color` (hex), `backgroundColor`, `border`, `borderRadius` (px), `padding` where visible
  - number of `lines` and where lines break
  - `marginTop`: CSS layout margin from the previous element's layout box (for the first element: distance from section top to the element's layout-box top)
  - `marginTopDerivation`: one line showing the conversion (e.g. "ink 37px − 2px half-leading prev − 2px half-leading this = 33 → 32 (4px grid)")
  - `inkObservation`: { `gapToPreviousInk`: px, `notes`: what edges were measured }
  - `confidence`: "high" / "medium" / "low"
  - `priorUsed`: "none" / "type-scale" / "weight-common" / "spacing-grid" (or combination)
  - `estimatedLayoutBox`: { x, y, width, height } in px within the 1440×900 frame

CONSTRAINTS:
- Do NOT read any file other than the input screenshot listed above. Do NOT list or explore other directories. Do NOT access the web or search for the source design.
- Commit to specific numeric values (never ranges).

Return a one-paragraph summary of what was hardest to estimate and how the layout-box conversion changed your numbers relative to raw ink measurements.
