# critique-iter1 — REAL-01b

Input under review: `runs/REAL-01a/index.html` → `render-iter1.png`
Reference: `capture/viewport-1440x900.png`

Method: programmatic sampling of both PNGs.
- `analyze.js` — connected components of non-white pixels (threshold on relative luminance).
- `edges.js` — row/column luminance-step scan to split overlapping rectangles.
- `prof.js` — per-row / per-column ink counts inside a window (used at t=254.5 to catch
  near-white thumbnail rectangles that a t=252 mask cuts short).
- `vismean.js` — occlusion-aware mean: paints the 18 rects in z-order and averages only
  each rect's **visible** pixels. This matters — a mean taken over the full rect of an
  occluded item is contaminated by whatever is painted on top of it.
- `diff.js`, `grid.js`, `mean.js` — global |ΔL|, corner-radius grid, region means.

Global: mean |ΔL| = **1.907**, pixels with |ΔL|>8 = **52,496 (4.05%)**.
Most of that residual is irreducible: the reference thumbnails are photographs with high
internal variance, the reproduction is flat placeholder fill (per freeze policy). So the
gradeable tone metric is *per-item mean luminance*, not per-pixel.

---

## A. Deviations found

### [tone] D1 — item-08 fill is 97 L too light (largest single error)
- ref visible mean **L=21** (`#151515`); 01a fill `#767676` (**L=118**). Δ = **+97**.
- Cause: 01a sampled the mean over the *whole* 41×54 rect. In the reference that rect is
  ~57% covered by item-06 (the near-white square, `#f4f4f4`), so the sample averaged a
  black block with a white one. The true block is near-black.

### [komposisi] D2 — z-order of item-06 / item-08 is inverted
- Reference: the near-white square (771,338,65×86) is painted **over** the black block
  (762,394,41×54); the black is visible only as an L (cols 762–770 for rows 394–423, then
  full width 762–802 for rows 424–447).
- 01a paints strictly in y-order, so item-08 (y=394) lands **on top of** item-06 (y=338)
  and covers a 33×30 bite out of the white square's lower-left.
- Verified numerically: my render's item-06 visible mean is L=217 vs its own fill L=238,
  i.e. it is being occluded; in the reference item-06 is 100% visible at L=244.
- Row 338 and cols 630–645 are among the worst disagreement lines in `diff.js`.

### [tone] D3 — item-01 fill 30 L too dark
- ref visible mean **L=228** (`#e4e4e4`); 01a `#c6c6c6` (**L=198**). Δ = **−30**.
- Same contamination bug as D1, mirrored: item-01 (629,226,50×67) sits **under** item-03
  (the black fern), and 01a's full-rect sample pulled a light thumbnail down toward black.

### [tone] D4 — the [16,238] clamp in 01a costs 3–10 L on every light item
01a's comment says tone was "clamped to [16,238]". Four items are actually lighter than 238
and one darker than 16-equivalent; the clamp is a pure loss:

| item | ref visible L | 01a L | Δ |
|---|---|---|---|
| item-18 (cream paper) | 248 | 238 | **−10** |
| item-06 (white square) | 244 | 238 | −6 |
| item-02 (text page) | 241 | 238 | −3 |
| item-03 (fern) | 18 | 16 | −2 |

### [tone] D5 — three mid-tone items off by 4–5 L
| item | ref visible L | 01a L | Δ |
|---|---|---|---|
| item-16 (poster) | 208 | 213 | +5 |
| item-12 (car) | 216 | 212 | −4 |
| item-11 (faucet) | 229 | 230 | +1 |
- item-12 and item-11 also had the occlusion problem (item-12 covers 27% of item-11), so
  their 01a values were slightly contaminated too, just less severely than D1/D3.

### [tipografi] D6 — logo baseline sits 1 px low
- ref cap band **y=24..33**, mine **y=25..34**. Cap height 10 px in both, so this is pure
  vertical offset, not a size error.

### [tipografi] D7 — nav-pill-1 superscript index "1" is 4 px too far left
- ref ink **x=767..769**; mine **x=763..765**. Δ = **−4 px**.
- Consequence: ref gap label→index = 6 px and index→pill-right = 13 px (symmetric with the
  13 px left pad). Mine: 2 px and 17 px — the pill's optical centring is off.
- Vertical position is correct: both y=22..29, i.e. baseline 4 px above the label baseline.

### [tipografi] D8 — label "Creative Space" starts 1 px right of the reference
- ref "C" ink at x=671 (13 px from pill left edge 658); mine at x=672.

### [tipografi] D9 — the period in "GN.D" is 1 px left of the reference
- ref: N ends 627, "." occupies 631..633, D starts 635 → 3 px gap N→period.
- mine: N ends 628, "." occupies 630..632, D starts 635 → 1 px gap.
- Visible at 2× as the reference reading "GN .D" and mine reading "GN.D".

### [tipografi] D10 — label cap-height is 1 px short (NOT FIXABLE, noted)
- ref caps 10 px with x-height 6 px → cap/x ≈ **1.67**.
- mine (system sans, 13 px) caps 9 px with x-height 7 px → cap/x ≈ **1.29**.
- No font in a system stack reaches 1.67 (Arial 1.38, Georgia 1.43, Times 1.48); the
  reference is a transitional/display serif with a small x-height. Raising to 14 px would
  fix the caps but push the label from 89 px to ~96 px wide, breaking the pill fit
  (ref label width = 90 px). **Deliberately leaving 13 px** — width and letter positions
  are the composition-bearing properties and they already agree within 1 px. Logged as a
  frozen-variable artifact, not a correctable deviation.

---

## B. Checked and found CORRECT (so later misses are measurable)

**Geometry — all 18 thumbnail rects are exact.** Re-derived independently from the
reference at t=254.5 (overlaps resolved with `edges.js`); every x/y/w/h matches 01a to the
pixel:

| item | x,y | w×h | | item | x,y | w×h |
|---|---|---|---|---|---|---|
| 01 | 629,226 | 50×67 | | 10 | 899,427 | 54×72 |
| 02 | 788,231 | 55×73 | | 11 | 620,448 | 41×54 |
| 03 | 585,265 | 61×80 | | 12 | 630,483 | 65×87 |
| 04 | 679,297 | 43×56 | | 13 | 832,488 | 44×58 |
| 05 | 856,323 | 47×63 | | 14 | 530,514 | 48×65 |
| 06 | 771,338 | 65×86 | | 15 | 705,543 | 42×56 |
| 07 | 551,349 | 45×60 | | 16 | 810,558 | 58×78 |
| 08 | 762,394 | 41×54 | | 17 | 605,599 | 55×73 |
| 09 | 489,402 | 55×74 | | 18 | 761,608 | 49×63 |

Two near-traps checked and confirmed: item-12's rect really is 65 px wide — cols 684..694
are near-white photo background (L≈254), so a t≤253 mask reports a false 54 px; and
item-18's rect really starts at y=608, not 612, for the same reason.

**Item count = 18.** A full-page component sweep at t=254.5, minArea=8 found nothing
outside the nav band and the collage cluster — no missed element, no footer, no stray mark.

**Collage envelope** x 489..952, y 226..671 — matches; horizontal centre 720.5 vs page
centre 720.

**Correct tones (Δ ≤ 1 L):** item-04 (15/16), item-05 (84/84), item-07 (225/225),
item-09 (198/198), item-10 (198/198), item-13 (173/173), item-14 (188/188),
item-15 (229/229), item-17 (195/195).

**Nav chrome, exact:**
- pill 1 `x=658 w=125`, pill 2 `x=787 w=20`, pill 3 `x=811 w=21`, all `y=16 h=27`. ✓
- pill fill `#f6f6f6` (L=246) at every sample point in both. ✓
- corner radius: the 6×6 luminance grid at the pill's top-left corner is identical
  pixel-for-pixel between reference and render → 4 px radius, no border. ✓
- inter-pill gaps 4 px / 4 px. ✓
- nav dot: 4×4 at (1417,28), mean `#3e3e3e` — identical in both, consistent with an
  antialiased 4 px black circle. ✓
- logo glyph advances: G 608, N 619, D 635 — all match to the pixel (only the period and
  the 1 px baseline differ). Cap height 10 px in both → 14 px/700 confirmed. ✓
- index digits: "2" at x=794..799, "3" at x=819.., both y=22..29 and optically centred in
  their pills — matches. ✓
- text ink reaches L=0 in both; page background pure `#ffffff` in both. ✓

**Canvas**: render is exactly 1440×900, no overflow. ✓

---

## C. Suspected but NOT verified

1. **True (unoccluded) tone of item-01 and item-08.** Only their visible pixels can be
   measured; the parts hidden under item-03 / item-06 are unknowable. I am fitting the
   *visible* mean, which minimises the visible deviation but may not equal the source
   thumbnail's own mean.
2. **Soft shadows.** item-12's right side fades over x=684..688 and item-16 has a gradient
   below y=635. I read both as photo content (product shadow, poster drop shadow) rather
   than a CSS `box-shadow` on the tile, because every rect edge I sampled at t=254.5 is a
   hard 1 px step. Not reproducing them.
3. **Whether the source treats the collage as absolutely positioned tiles or a transformed
   scatter.** All 18 rects are axis-aligned with integer edges, which is consistent with
   plain absolute positioning, but a 0°-rotation transform would look identical.
4. **Neutral-gray vs mean-RGB fill.** The reference means carry colour casts
   (item-05 `#57544e` warm, item-16 `#d9ccdb` pink, item-15 `#e3e6e7` cool). I am keeping
   luminance-matched neutral grays, reading the freeze policy's "tone may follow source
   darkness" as *darkness* = luminance. Using mean RGB would lower per-pixel error but
   starts reproducing content colour.

---

## D. Fix list applied after this iteration

1. item-08 → `#151515`, and give it `z-index` below item-06 (keeping the `data-el`
   numbering y-ordered as the spec requires). [D1, D2]
2. item-01 → `#e4e4e4`. [D3]
3. Remove the [16,238] clamp: item-18 → `#f8f8f8`, item-06 → `#f4f4f4`,
   item-02 → `#f1f1f1`, item-03 → `#121212`. [D4]
4. item-16 → `#d0d0d0`, item-12 → `#d8d8d8`, item-11 → `#e5e5e5`. [D5]
5. Logo `top` 16 → 15 px. [D6]
6. Index "1" gets a 4 px left offset. [D7]
7. Pill-1 label left pad 13 → 12 px. [D8]
8. Period in the wordmark nudged +1 px without moving the "D". [D9]
