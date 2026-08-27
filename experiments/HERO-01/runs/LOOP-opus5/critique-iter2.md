# Critique — iteration 2

**Subject:** `iter1.html` (the revision produced at the end of iteration 1)
**Render:** `iter1.png` · **Reference:** `../../reference.png`
**Result of iteration 1:** all 7 text ink bands (y0, y1, height, x0, x1, width, centre-x, peak row) now match the reference **exactly**. Mean absolute error fell from 5.424 to 0.00589 (920×); pixels off by more than 8 units fell from 43 653 to 94.

**Noise floor established first.** `iter1.html` was rendered three times and the three PNGs are **byte-identical** (0 differing pixels, max Δ = 0). The renderer is fully deterministic, so *every* residual below is real signal, not sampling noise — a 1-unit difference is meaningful.

Only three deviations survive at this stage, and all three are sub-glyph/sub-pixel. They are listed with the same tags for comparability with iteration 1.

---

## A. Deviations

### [tipografi]

**F1 — the "e" of "exactly" is displaced ≈0.25 px left.** *(46 px, max Δ = 49)*

Description line 2 is otherwise byte-identical: the word runs are at *identical* positions in both images — `(525,549) (553,566) (574,628) (636,687) (694,750) (756,797) (804,867) (875,882) (886,913)` — and every pixel outside x 694–702 matches exactly. Only the first glyph of "exactly" differs, consistently lighter on its right edge and darker on its left:

```
y=418  x=694..702   REF 201  83 190 255 255 255 170  83 222
                    CUR 157  86 230 255 255 255 127  96 252
```

Cause: iter1 used an explicit `<br>` inside a `max-w-[700px]` paragraph. As a flex item the `<p>` then shrinks to **max-content**, which is a *fractional* width (606.x px), so line 2's centred start lands on a different quarter-pixel phase than the reference. Chrome quantises glyph x-positions to ¼ px, so exactly one glyph — the one sitting on a bucket boundary — falls differently. Everything else is unaffected, which is why the defect looked like a single broken letter.

### [geometri]

**F2 — primary CTA corner arcs are 1 px "thin".** *(77 px, max Δ = 47, confined to y 465–474 and y 503–512, x 586–707)*

The fill reaches full width one row later than the reference (y 474 vs y 473), and the corner antialiasing is systematically lighter:

```
y=465  x=586..595   REF 255 255 255 255 255 255 177 130  74  35
                    CUR 255 255 255 255 255 255 185 134  89  43
```

The **secondary** CTA's corners are byte-identical over the same rows, so the radius (10 px) is right — what differs is *how the shape is painted*. iter1 reached 122 px width via `px-[25px]`; the reference paints a 1 px border arc over the background, which lays down slightly heavier coverage on the curve.

### [warna]

**F3 — background gradient and pill fill each off by 1 unit.** *(12 476 px, all |Δ| = 1)*

| region | iter1 setting | measured direction |
|---|---|---|
| pill interior (3301 px) | `rgba(255,255,255,0.65)` | reference **lighter** by +0.86 mean → fill alpha too low |
| gradient field (9039 px) | radii `538px 300px` | reference **darker** by −0.51 mean → ellipse slightly too small |

The gradient residual rose monotonically with radial distance (0.87 % of pixels at d < 0.2 up to 4.5 % at d ≈ 0.9), the signature of a sub-pixel radius error rather than a wrong alpha.

---

## B. Fixes applied (each verified by re-render, not assumed)

| # | Change | Evidence |
|---|---|---|
| F1 | Description: drop the `<br>`, let it wrap naturally inside `max-w-[640px]` (an integer box width) | Description region: 46 → **0** differing pixels. A sweep of 14 alternatives (natural wrap at max-w 610–650; `<br>` with explicit `w-` 606/607/608/620/640) *all* reached 0 — any integer box width fixes it, confirming the fractional-width diagnosis rather than a specific magic number. |
| F2 | Primary CTA: `border border-[#0f172a]` + `px-[24px]` in place of `px-[25px]` (identical 122 px width) | Primary-button region: 77 → **0** differing pixels, max Δ 47 → **0**. This also resolves open question **S2** from iteration 1 — the two candidate authorings are *not* pixel-identical after all, and the border form is the correct one. |
| F3a | Pill fill `rgba(255,255,255,0.65)` → **`0.70`** | 8-value sweep: 0.65 → 3301 px, **0.70 → 165 px**, 0.72 → 2944, 0.75 → 2949, 0.80 → 3018, 0.85 → 5991. A sharp, unambiguous minimum. Resolves open question **S1**. |
| F3b | Gradient radii `538px 300px` → **`539.5px 300.5px`** | 25-point integer grid then a 12-point half-pixel grid: (538,300) → 9039 px, (539,301) → 2044, **(539.5,300.5) → 1722**. |
| — | Gradient alpha left at 0.09 | Sweep 0.088→0.094 showed 0.089/0.090/0.091/0.092 give *identical* output — Chrome quantises the alpha channel to 8 bits (23/255 = 0.0902), so 0.09 is already exactly optimal and no finer value exists. |

---

## C. Checked and correct in iter1 (no change)

Verified explicitly at this iteration so that misses stay measurable:

- **All 7 ink bands** — y-extent, x-extent, width, height, centre-x and peak-density row identical to the reference for eyebrow, heading L1, heading L2, description L1, description L2, button row, metadata. `diff` of the two band tables is empty.
- **Secondary CTA corners** — byte-identical, confirming radius 10 px and border colour #e2e8f0.
- **Heading** — zero residual anywhere in its ink: 64 px / 700 / −0.025em / 68 px leading confirmed correct, and its own `<br>` + fractional shrink-to-fit box (665 px) causes **no** glyph displacement, so F1's fix was not needed here.
- **Metadata, description, button labels, below-hero area** — 100 % exact, max Δ = 0.
- **Absence of box-shadows** — the rows immediately under both CTAs and the pill are pure white / pure gradient in both images.
- **Element box geometry** from the render's own measurement JSON: section 1440×720 @ (0,0); container y 163, h 394; eyebrow 214×34 @ (613,163); button-group 268×48 @ (586,465); primary 122×48; secondary 134×48; no horizontal overflow.
- **All 9 `data-el` tags** present, uniquely assigned, spelled exactly as specified.
- Constraints honoured: Tailwind Play CDN + one `<style>` block, system font stack only, no external fonts/images/icons, no JS behaviour, no build step.

---

## D. Suspected but still unverifiable

- **S4 (carried over) — how the gradient is authored.** `539.5px × 300.5px` reproduces the reference to the quantisation floor, but that is a *measurement*, not the source. A Figma-style export of a 1079 × 601 px glow box with `radial-gradient(50% 50% at 50% 50%)` would give exactly these radii; so would several percentage spellings (37.47 % × 41.74 %). Indistinguishable from a raster.
- **S3 (carried over) — `tracking-tight` vs literal `-0.025em`.** Identical output.
- **S7 — the 1756 remaining pixels are probably irreducible.** All lie in the gradient field (y 0–292), all differ by exactly 1/255 in one channel, and the sign is *mixed* (534 reference-lighter, 348 reference-darker, 874 differing only in G or B). A systematic parameter error produces a single-signed residual; mixed signs at a 1-LSB amplitude are gradient rasterisation rounding. Further tuning would be fitting to rounding noise, so it was stopped here deliberately rather than pushed.
- **S5, S6 (carried over) — element semantics (`<a>` vs `<div>`, nested badge) and hover/focus states.** Not observable in a static screenshot.

---

## E. Final pixel-level self-assessment

Reference vs `index.html` render, whole 1440 × 900 page:

| metric | iter0 (starting point) | iter1 | **final** |
|---|---|---|---|
| exactly-matching pixels | 81.425 % | 99.037 % | **99.865 %** |
| pixels with \|Δ\| > 1 | 167 951 | 133 | **0** |
| pixels with \|Δ\| > 2 | 120 688 | 123 | **0** |
| pixels with \|Δ\| > 8 | 43 653 | 94 | **0** |
| max channel error | 240 | 49 | **1** |
| mean absolute error | 5.42430 | 0.00589 | **0.00047** |
| RMSE | 31.9053 | 0.2360 | **0.0216** |

Per-region exactness of the final render:

| region | exact pixels | max Δ |
|---|---|---|
| description | **100.00 %** | 0 |
| button group | **100.00 %** | 0 |
| metadata | **100.00 %** | 0 |
| page below the hero (y ≥ 720) | **100.00 %** | 0 |
| heading block | 99.67 % | 1 |
| eyebrow pill | 99.53 % | 1 |

The heading and eyebrow figures are not text errors — their ink is exact; the shortfall is the ±1 gradient field showing through behind them (of the 1756 differing pixels, 1712 are pale background at lum ≥ 246, 34 are antialiasing fringe, and 10 are text-edge pixels whose blend inherits the 1-unit background difference).

**Every remaining difference is exactly 1/255 in a single channel, confined to y 0–292, and mixed in sign.** Against a measured noise floor of 0 differing pixels, this is the quantisation limit of the 8-bit PNG, not a modelling error.
