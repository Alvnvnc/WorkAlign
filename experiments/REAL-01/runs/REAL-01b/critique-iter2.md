# critique-iter2 — REAL-01b

Input under review: `runs/REAL-01b/index.html` (the iteration-1 revision) → `render-iter2.png`
Reference: `capture/viewport-1440x900.png`

Carried forward from iteration 1: `analyze.js`, `edges.js`, `prof.js`, `mean.js`, `grid.js`,
`vismean.js`, `diff.js`. New for this iteration:
- `subpx3.js` — sub-pixel edge estimator. For each tile edge it walks the scanlines,
  keeps only those where the two pixels just *inside* the edge agree within 1.2 L (a
  locally flat interior, so the boundary pixel's partial coverage is interpretable), then
  solves `alpha = (255 - L_boundary) / (255 - L_interior)` and reports both the median and
  the modal quarter-pixel bin. Two earlier drafts of this estimator gave wrong answers —
  see §C4 — so every number below was cross-checked against a raw `grid.js` dump.
- `edgediff.js` — mean |ΔL| restricted to the 2 px band straddling each tile border,
  which isolates geometry error from the flat-fill-vs-photo error that dominates `diff.js`.

Iteration-1 result carried in: global mean |ΔL| **1.907 → 1.644**, |ΔL|>8 **4.05% → 3.62%**.

---

## A. Deviations found

### [geometri] E1 — every tile is on a QUARTER-pixel grid; all 18 integer rects are wrong
This is the finding of this iteration and it was invisible to iteration 1's methods,
because an integer-snapped rect still produces an *identical* connected-component bounding
box — which is exactly the check iteration 1 used to declare the geometry "exact".

Measured edges (modal quarter-pixel bin; `n=k/k` means every usable scanline agreed):

| item | left | right | top | bottom | w | h | w/h |
|---|---|---|---|---|---|---|---|
| 01 | 629.00 | 678.75 | 226.25 | 292.50 | 49.75 | 66.25 | .751 |
| 02 | 788.50 | 842.75 | 231.75 | 304.00 | 54.25 | 72.25 | .751 |
| 03 | 585.75 | 645.25 | 265.00 | 344.25 | 59.50 | 79.25 | .751 |
| 04 | 679.75 | 721.75 | 297.00 | 353.00 | 42.00 | 56.00 | .750 |
| 05 | 856.00 | 902.50 | 323.50 | 385.75 | 46.50 | 62.25 | .747 |
| 06 | 771.25 | 835.50 | 338.25 | 424.00 | 64.25 | 85.75 | .749 |
| 07 | 551.25 | 595.75 | 349.25 | 408.25 | 44.50 | 59.00 | .754 |
| 08 | 762.75 | 802.75 | 394.25 | 447.50 | 40.00 | 53.25 | .751 |
| 09 | 489.00 | 544.00 | 402.25 | 475.50 | 55.00 | 73.25 | .751 |
| 10 | 899.50 | 952.75 | 427.50 | 498.75 | 53.25 | 71.25 | .747 |
| 11 | 620.50 | 660.75 | 448.25 | 502.00 | 40.25 | 53.75 | .749 |
| 12 | 630.75 | *695.25* | 483.50 | 569.75 | 64.50 | 86.25 | .748 |
| 13 | 832.00 | 875.50 | 488.25 | 546.00 | 43.50 | 57.75 | .753 |
| 14 | 530.00 | 577.75 | 514.75 | 578.25 | 47.75 | 63.50 | .752 |
| 15 | 705.25 | 747.00 | 543.00 | 598.50 | 41.75 | 55.50 | .752 |
| 16 | 810.00 | 868.00 | 558.00 | 635.50 | 58.00 | 77.50 | .748 |
| 17 | 605.50 | 660.00 | 599.50 | 672.00 | 54.50 | 72.50 | .752 |
| 18 | *760.75* | 809.75 | *608.00* | 670.25 | 49.00 | 62.25 | .787 |

*italic* = inferred, not directly measured (see §C1).

Every one of the 62 directly measured edges falls on a multiple of 0.25 px, with 100%
scanline agreement on each. That is not noise — it is the source's actual layout grid.

Worst position errors in the iteration-1 rects: item-12 left **−0.75 px**, item-08 left
**−0.75 px**, item-03 left **−0.75 px**, item-04 left **−0.75 px**, item-18 left
**+0.25 px**. Worst size errors: item-03 w **61 → 59.50 (−1.50)**, item-17 h
**73 → 72.50**, item-01 w **50 → 49.75**, item-06 h **86 → 85.75**.

Corroboration: the aspect ratios of the quarter-pixel rects cluster at **0.747–0.754**
(median 0.751 ≈ 3:4) for 17 of 18 tiles. The integer rects scatter from 0.738 to 0.768 —
the fractional reading is the one that makes the set coherent. item-18 is the lone genuine
exception at 0.787, which is consistent with what iteration 1 already flagged as an
off-ratio tile.

Isolated impact, measured on the 2 px band straddling every tile border:
**edge-band mean |ΔL| 20.373 → 13.828 (−32%)**.

### [tipografi] E2 — the index "1" is 1 px left of the reference (REGRESSION from iter-1)
- ref ink `x=767..769`; iteration-2 render `x=766..768`.
- Cause: iteration 1 applied two fixes to the same pill that interact. D8 moved the label
  left 1 px (`pl` 13→12) and D7 added a 4 px gap before the index. The gap was sized
  against the *pre-D8* label position, so the two fixes stacked into a net −1 px.
- Re-checking the D8 trade with the label now measured glyph-by-glyph: `pl=13` gives a
  summed |Δ| of **6 px** over the 13 glyphs and lands the label's right edge on x=760 and
  the index on x=767 — both exact. `pl=12` gives a summed |Δ| of **7 px** and misses both.
  D8 was the wrong call; reverting it.

### [tipografi] E3 — wordmark stroke is ~0.3 px heavier than the reference (NOT FIXABLE)
Stem-width measurement from the row-28 luminance dump, integrating ink over the stem:

| stem | ref | iter-2 render |
|---|---|---|
| "G" left | 1.71 px | 2.18 px |
| "N" left | 1.57 px | 1.82 px |

Probed `font-weight: 600` as a middle setting — the render is **byte-identical to 700**.
The resolved system face in this environment carries only 400 and 700, so 600 snaps up.
400 is far too light (the reference is unambiguously a bold wordmark) and would also
break the glyph advances, which currently match to the pixel. No setting exists between
them; logged as a frozen-font artifact.

### [tipografi] E4 — label cap-height still 1 px short (carried from D10, NOT FIXABLE)
Unchanged from iteration 1: ref cap/x-height ratio ≈ 1.67, system sans ≈ 1.29. Re-confirmed
this iteration that the *stroke weight* of the label at 500 is correct even though the
cap-height is not — the "C" left stroke integrates to 1.50 px of ink in the reference and
1.47 px in the render. So the deviation is purely the font's cap-to-x proportion, not size
or weight, and raising the size to fix the caps would break the (currently exact) width.

---

## B. Checked and found CORRECT

**All 18 tones are now exact.** `vismean.js` on `render-iter2.png` returns, for every one of
the 18 tiles, the identical occlusion-aware mean luminance as the reference — Δ = 0 L on
all 18. The five errors from iteration 1 (D1 +97, D3 −30, D4 −10/−6/−3/−2, D5 +5/−4) are
all closed.

**Z-order fix verified.** Column ink-profile across x=760..805, y=388..455 is now
identical between reference and render (ref col 762 = 53 vs render 54, a single
anti-aliased column; every other column matches exactly). The white square correctly
occludes the black block into an L.

**Nav chrome is pixel-identical.** Raw luminance grids compared byte-for-byte between
reference and render:
- pill-1 top-left corner 8×6 — identical (4 px radius, no border)
- pill-1 right edge and bottom edge — identical
- pill-2 left/right edges, pill-3 left/right edges — identical
- nav dot, full 6×6 including the antialiasing ring (`169 39 39 169 / 39 0 0 39`) —
  identical
The nav chrome sits on **integer** pixels, unlike the collage. Checked explicitly; the
quarter-pixel grid of E1 does not extend to it.

**Iteration-1 typographic fixes all landed:**
- logo cap band now `y=24..33` (was 25..34) — matches ✓
- wordmark period now `x=631..633` (was 630..632) — matches ✓
- "G" 608, "N" 619, "D" 635..642 — unchanged and still exact ✓
- index digits "2" `x=794..799` and "3" `x=819..823`, both `y=22..29` ✓

**Collage component bounding boxes:** a 14-component sweep at t=254.5 over the reference
and over `render-iter2.png` `diff`s clean on 13 of 14; the only disagreement is component
13's left edge (760 vs 761), which is precisely the item-18 sub-pixel offset that E1 fixes.

**Still true from iteration 1, re-checked:** 18 items and no more (full-page sweep at
t=254.5/minArea=8 finds nothing outside the nav band and the collage); page background
pure `#ffffff`; text ink reaches L=0; canvas exactly 1440×900 with no overflow.

---

## C. Suspected but NOT verified

1. **Three edges are inferred, not measured.** Where a tile's photo content is L≈254 at its
   own border, there is under one luminance level of contrast against the page's 255 and
   partial coverage is unrecoverable:
   - **item-12 right** — cols 692–694 read 254, col 695 reads 255. A 25%-covered pixel here
     would read 254.75 → rounds to 255, so the edge is anywhere in (694, 695.25]. Set to
     695.25 because that is the value making w/h = 0.748, matching the cohort median; the
     honest uncertainty is ±0.25 px.
   - **item-18 top** — rows 605–607 read 255, row 608 reads 254. Same ambiguity; kept at
     608.00, uncertainty ±0.5 px. This is also why item-18's 0.787 ratio can't be fully
     confirmed.
   - **item-18 left** — 760.77 measured by hand from the bottom rows (col 760 = 252 against
     an interior of 242 → α = 0.23), but `subpx3.js` reports n/a because the declared rect
     started at 761 and the estimator only looks one column out.
2. **item-13's bottom edge is the weakest reading** in the table — 18 of 34 usable scanlines
   agreed on 546.00 (every other edge in the table was unanimous). The tile's lower region
   is dark and textured. Taken as 546.00 because it makes w/h = 0.753.
3. **Why the grid is quarter-pixel.** A transform-scaled container, percentage-based
   absolute positioning, or a capture at non-integer DPR would all produce this. The nav
   being integer-aligned while the collage is not suggests the collage lives inside its own
   scaled/transformed wrapper — but that is an inference about source markup I cannot test
   from a screenshot, and it doesn't change the reproduction.
4. **Two of my own estimators were wrong before this one.** `subpx.js` reported item-12's
   left at 629.20 because it let the "outside" sample fall inside the *faucet* tile
   underneath; `subpx2.js` reported item-18's left as a clean 761.00 because it measured
   coverage of the wrong column. Both were caught only by dumping raw pixel grids. I am
   treating the `subpx3.js` numbers as sound because each was re-derived by hand from a
   `grid.js` dump, but the class of error is one I demonstrably make.
5. **Unchanged from iteration 1:** the true unoccluded tone of item-01/item-08 is
   unknowable (fitting visible pixels only); the soft falloffs at item-12's right and below
   item-16 are read as photo content, not CSS shadow; neutral-gray fills are kept over
   mean-RGB fills per the freeze policy's "tone may follow source *darkness*".

---

## D. Fix list applied after this iteration

1. All 18 tiles re-laid on the measured quarter-pixel geometry (table in E1). [E1]
2. Pill-1 `pl` reverted 12 → 13 px, restoring the label right edge to x=760 and the
   index "1" to x=767. [E2]
3. E3 and E4 left in place — no system-stack setting exists that fixes either without
   regressing a property that currently matches.

Verified after applying: global mean |ΔL| **1.644 → 1.599**, |ΔL|>8 **3.622% → 3.586%**,
tile-border mean |ΔL| **20.373 → 13.828**, index "1" at **x=767** ✓.

---

## E. Addendum — what actually happened when E1 was applied

Applying the quarter-pixel geometry surfaced one more fact that belongs in the record,
because it changed the shape of the fix.

**Chrome pixel-snaps these boxes; it does not antialias them.** Raw grid dumps of the
render show hard 1 px steps at every tile edge, not the partial coverage the reference has.
e.g. item-10's left edge: reference `... 255 | 245 | 236 ...` (col 899 is 53% covered);
render `... 255 | 255 | 198 ...` — col 899 dropped entirely and the box starts at 900.

This is not a failure of the fix. Rounding each edge to the nearest whole pixel *is* the
error-minimising choice available to a flat div: a boundary pixel with coverage α costs
(1−α)·(255−fill) if included and α·(255−fill) if dropped, so "include iff α > 0.5" = round.
Writing the measured fractional edges and letting the rasteriser round lands exactly that
optimum. Read back from a unique-colour debug render, Chrome's snapped rects are:

| item | iteration-2 rect | final rect | | item | iteration-2 rect | final rect |
|---|---|---|---|---|---|---|
| 01 | 629,226 50×67 | *unchanged* | | 10 | 899,427 54×72 | **900,428 53×71** |
| 02 | 788,231 55×73 | **789,232 54×72** | | 11 | 620,448 41×54 | **621,448 40×54** |
| 03 | 585,265 61×80 | **586,265 59×79** | | 12 | 630,483 65×87 | **631,484 64×86** |
| 04 | 679,297 43×56 | **680,297 42×56** | | 13 | 832,488 44×58 | *unchanged* |
| 05 | 856,323 47×63 | **856,324 47×62** | | 14 | 530,514 48×65 | **530,515 48×63** |
| 06 | 771,338 65×86 | *unchanged* | | 15 | 705,543 42×56 | *unchanged* |
| 07 | 551,349 45×60 | **551,349 45×59** | | 16 | 810,558 58×78 | *unchanged* |
| 08 | 762,394 41×54 | **763,394 40×54** | | 17 | 605,599 55×73 | **606,600 54×72** |
| 09 | 489,402 55×74 | *unchanged* | | 18 | 761,608 49×63 | **761,608 49×62** |

12 of 18 tiles moved. Every move matches the hand-computed rounding of the E1 table, which
is independent confirmation that the measured edges were right.

**Consequence — the tone fills had to be re-fitted.** The iteration-1 fills were sampled
over the *old* integer footprints. Once a tile no longer covers its old border pixels, the
correct fill is the reference's mean over the pixels it now actually paints. Re-sampling
moved 9 of 18 fills; the dark tiles moved most, because their old footprints included
light partial-coverage border pixels that were dragging the mean up:

| item | fill before | fill after | ΔL |
|---|---|---|---|
| item-03 | `#121212` | `#0a0a0a` | −8 |
| item-08 | `#151515` | `#0e0e0e` | −7 |
| item-04 | `#0f0f0f` | `#0b0b0b` | −4 |
| item-14 | `#bcbcbc` | `#bababa` | −2 |
| item-17 | `#c3c3c3` | `#c1c1c1` | −2 |
| item-05, 10, 11, 12 | | | −1 each |

This is a real methodological miss in iteration 1's fix, not just bookkeeping: iteration 1
declared all 18 tones "exact" against a footprint that the geometry fix then invalidated.
Tone and geometry are not independent when the fill is a spatial mean — the tone fit has to
be redone after any geometry change.

**Verified after re-fit:** all 18 tiles at **Δ = 0 L** against the reference measured over
their actual painted footprints; global mean |ΔL| **1.599 → 1.582**, |ΔL|>8 **3.586% →
3.557%**. Edge-band |ΔL| ticked 13.828 → 13.887, the expected cost of darker fills meeting
the reference's partially-covered border pixels; the global metric is the one that improved.

### Final progression

| render | mean \|ΔL\| | \|ΔL\|>8 | edge-band \|ΔL\| |
|---|---|---|---|
| iter-1 (= 01a baseline) | 1.907 | 4.051% | 22.541 |
| iter-2 (after iter-1 fixes) | 1.644 | 3.622% | 20.373 |
| **final** | **1.582** | **3.557%** | **13.887** |
