# Critique — iteration 1

**Subject:** `iter0.html` (= verbatim copy of `REAL-01/runs/CAL-D0-opus5/index.html`, the direct screenshot→code run)
**Render:** `iter0.png` · **Reference:** `../../reference.png`
**Method:** visual side-by-side + programmatic pixel sampling (`probe.py`, `probe2.py`–`probe5.py`, numpy LSQ fit of the background gradient) + a typography calibration sweep (`calib.html`, `calib2.html`) rendered in the same engine, so font sizes/weights are solved rather than guessed.

Ink extents below are bounding boxes of pixels with luminance < 200 (text) or < 246 (1 px borders), measured identically on both images.

---

## A. Deviations

### [warna]

| # | Item | Reference | iter0 | Δ |
|---|---|---|---|---|
| A1 | Background gradient — peak alpha | rgba(99,102,241, **0.090**) | rgba(99,102,241, **0.15**) | 1.67× too strong |
| A2 | Background gradient — vertical radius | **300 px** (41.7% of 720) | 26% = 187 px | 113 px too short |
| A3 | Background gradient — horizontal radius | **538 px** (37.4%) | 38% = 547 px | −9 px (minor) |
| A4 | Background gradient — stop shape | 2 stops, **linear** ramp α→0 | 3 stops (0.15 / 0.06@45% / 0) | falloff curve wrong |
| A5 | Eyebrow "New" text colour | **#6366f1** (indigo-500) | #4f46e5 (indigo-600) | too dark/violet |
| A6 | Eyebrow body text colour | **#475569** (slate-600) | #1e293b (slate-800) | far too dark |
| A7 | Eyebrow pill border colour | **#e2e8f0** (slate-200) | #e5e7eb (gray-200) | wrong hue family |
| A8 | Eyebrow pill fill | translucent white (≈ **65%**) — gradient reads through it (interior 253,253,255 where bg is 249) | opaque `bg-white` (255,255,255) | pill sits "on top of" the page instead of in it |

Sampled evidence for A1–A4: reference at (720, 0) = (241,241,253) ⇒ α = 0.0897; at (720,160) still (248,248,254); iter0 at (720,0) = (231,232,252) but already pure white by y=170. Least-squares fit over 233 k content-free pixels: **Rx=538, Ry=300, A=0.0902, RMS = 0.27/255** — i.e. at quantisation noise, so the model is exact.

### [tipografi]

| # | Item | Reference | iter0 | Δ |
|---|---|---|---|---|
| B1 | Heading font-size | **64 px** | 68 px | +4 px (+6.3%) |
| B2 | Heading letter-spacing | **−0.025em** (`tracking-tight`) | −0.02em | −0.005em |
| B3 | Description font-size | **18 px** | 19 px | +1 px |
| B4 | Both CTA labels font-weight | **500** (medium) | 600 (semibold) | one step too heavy |
| B5 | Eyebrow "New" font-size | **14 px** | 13 px | +1 px |

Calibration sweep (rendered, then ink-measured) resolving B1–B5:

| candidate | ink width | reference target |
|---|---|---|
| 64px/700/−0.025em "into clear momentum" | **658** | **658** ✔ |
| 64px/700/−0.02em | 664 | 658 ✘ |
| 64px/700/−0.03em | 653 | 658 ✘ |
| 63px/700/−0.02em | 654 | 658 ✘ |
| 65px/700/−0.025em | 669 | 658 ✘ |
| 64px/**800**/−0.025em | 683 | 658 ✘ (weight 700 confirmed) |
| 64px/700/−0.025em "Turn scattered work" | **615** | **615** ✔ |
| 18px/400 description L1 | **606** | **606** ✔ (19px would give 640) |
| 16px/**500** "View demo" | **83** | **83** ✔ (16/600 → 87 ✘, 15/600 → 82 but cap-height 11 ≠ 12 ✘) |
| 16px/**500** "Start free" | **70** | **70** ✔ (16/600 → 75 ✘) |
| pill w/ "New" @ **14px**/600 | **214** | **214** ✔ (13px → 211 ✘, 15px → 216 ✘) |

Heading line-height is **68 px** in both (line tops 230→298 in ref, 228→296 in iter0) — i.e. iter0 accidentally had `leading` correct while the font-size was wrong, so the block height 136 px was right for the wrong reason.

### [geometri]

| # | Item | Reference | iter0 | Δ |
|---|---|---|---|---|
| C1 | Eyebrow pill height | **34 px** (y 163–196) | 32 px (y 164–195) | −2 px |
| C2 | Eyebrow pill width | **214 px** (x 613–826) | 216 px (x 612–827) | +2 px |
| C3 | Eyebrow horizontal padding | **16 px** | 18 px | +2 px |
| C4 | Primary CTA width | **122 px** (x 586–707) | 124 px (x 583–706) | +2 px |
| C5 | Secondary CTA width | **134 px** (x 720–853) | 138 px (x 719–856) | +4 px |
| C6 | Button-group total width | **268 px** (586–853) | 274 px (583–856) | +6 px |
| C7 | Heading L1 ink width | **615 px** | 660 px | +45 px (+7.3%) |
| C8 | Heading L2 ink width | **658 px** | 705 px | +47 px |
| C9 | Description L1 ink width | **606 px** | 640 px | +34 px |
| C10 | Description L2 ink width | **389 px** | 411 px | +22 px |
| C11 | Whole content block top | y **163** | y 164 | −1 px |
| C12 | Whole content block height | **394 px** | 392 px | +2 px (consequence of C1) |
| C13 | Button row top | y **465** | y 464 | −1 px |
| C14 | Metadata ink baseline row | y **555** | y 554 | −1 px |

C11–C14 are all downstream of C1: the block is flex-centred, so a 34 px pill pushes the whole stack to 163 and every subsequent element down 1 px. The inter-element margins in iter0 (24 / 20 / 32 / 24) are already correct — 34+24+136+20+56+32+48+24+20 = **394 = 720 − 2×163** ✔.

### [lain]

| # | Item | Reference | iter0 | Δ |
|---|---|---|---|---|
| D1 | Primary CTA shadow | **none** — row y=513 is (255,255,255) | `0 1px 2px rgba(15,23,42,.15)` → (228,229,231) | spurious shadow |
| D2 | Secondary CTA shadow | **none** — (255,255,255) at y=513 | `0 1px 2px rgba(15,23,42,.05)` → (246,246,247) | spurious shadow |
| D3 | Eyebrow pill shadow | **none** | `0 1px 2px rgba(15,23,42,.04)` | spurious shadow |

The reference is completely flat — no elevation anywhere. iter0 invented three shadows.

### [komposisi]

| # | Observation |
|---|---|
| E1 | The reference glow is **wide, pale and deep** (reaches y≈300, ~42% of the hero); iter0's is **narrow, saturated and shallow** (dead by y≈170). Same idea, wrong proportions — the reference glow acts as a soft field behind the whole eyebrow+headline, iter0's reads as a bar hugging the top edge. |
| E2 | The reference headline is **smaller relative to its measure** (615/658 px wide vs iter0's 660/705), so the reference composition has visibly more air on the left and right of the h1 and a tighter, denser word-image. |
| E3 | Reference contrast ramp inside the eyebrow is much softer (#6366f1 + #475569 on translucent white) vs iter0's hard #4f46e5 + #1e293b on solid white. |

---

## B. Checked and correct in iter0 (no change)

So that later misses are measurable, these were explicitly verified and match:

- **Page/section geometry:** section 1440×720 at (0,0), page 1440×900, no horizontal overflow, area below y=720 pure white in both.
- **Centring:** every element's ink centre-x is 719.0–721.0 in both images; block is horizontally centred and vertically flex-centred.
- **Heading colour** #0f172a — exact byte match (15,23,42).
- **Description colour** #475569 — exact byte match (71,85,105).
- **Metadata colour** #94a3b8 — exact byte match (148,163,184).
- **Metadata font-size 14 px / line-height 20 px** — ink width 272 px in *both*, exact.
- **Metadata copy** "No credit card required · Setup in minutes" incl. the `·` separator.
- **Description line-height 28 px** — line tops 28 px apart in both.
- **Heading line-height 68 px** — line tops 68 px apart in both.
- **Heading line break** after "work" (2 lines) ✔; **description break** after "so your" ✔.
- **Heading font-weight 700** — 800 would give 683 px ink vs the measured 658.
- **Description font-weight 400** — 18px/400 reproduces 606 px exactly.
- **Eyebrow body font-weight 500** — 14/500 → 140 px ink vs ref 139; 14/400 → 137 ✘.
- **Button height 48 px** (y-extent 48 in both) and **corner radius 10 px** (reference corner inset profile 8/5/4/3/2/1/1/1/0 from the top row matches r=10 to ±1 px).
- **Button gap 12 px** — ref primary ends 707, secondary starts 720.
- **Primary CTA fill** #0f172a — exact byte match.
- **Secondary CTA border** #e2e8f0 — exact byte match (226,232,240).
- **Secondary CTA fill** white.
- **Eyebrow pill radius** — full/pill (arc profile consistent with r = h/2 = 17).
- **Inter-element margins** 24 / 20 / 32 / 24 px.
- **Font stack, antialiasing** — identical ink widths at matched sizes prove the same face and the same `-webkit-font-smoothing: antialiased`.
- **All 9 `data-el` tags** present and correctly assigned.

---

## C. Suspected but not verifiable at this resolution

- **S1 — pill fill alpha.** Fit lands at 0.63–0.65 but the SSE curve is flat from 0.60 to 0.70 (Δ SSE < 1%), because the gradient behind the pill is only ~5/255 units from white. Applying **0.65**; will re-solve in iteration 2 by differencing my own render against the reference at identical pixels (same gradient on both sides removes the model error).
- **S2 — how the 122/134 px CTA widths are authored.** `px-25` on primary + `px-24`+1px border on secondary reproduces both exactly (verified: 122 ✔ / 134 ✔), but so would `px-24` on both with a 1 px border on the primary. Pixel-identical; unresolvable from the screenshot.
- **S3 — `tracking-tight` vs literal `-0.025em`.** Identical output; the round number suggests the Tailwind token but this is inference, not measurement.
- **S4 — gradient radii as px vs %.** 538 px ≈ 37.36% and 300 px ≈ 41.67%; the author may have written `37%`/`42%` or similar. Using fitted px values.
- **S5 — whether the eyebrow is `<a>`/`<div>`, and whether "New" is a nested badge.** Not observable in a static raster.
- **S6 — hover/focus states.** Out of scope for a static screenshot; none specified.
