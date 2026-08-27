# SCROLL-EYES-01 — Mata harness untuk motion scroll-driven

**Status:** DESAIN + INSTRUMEN v1 (6 Agustus 2026)
**Prasyarat baca:** `FINDINGS.md` (F21, F106, F111–F113), `MOTION-01/protocol.md` (ruang parameter), `REAL-02/protocol.md`.

---

## 1. Masalah yang dikonsolidasikan

REAL-02 meninggalkan tiga instrumen terpisah yang masing-masing setengah-buta:
- diff piksel masked → tahu "beda" tapi tidak "mengapa";
- choreo-compare v1 (F113) → kurva opacity/posisi per anchor, tapi matcher teks rapuh dan tak melihat geometri transform;
- deviasi manual agent (deviations.json) → kaya tapi tidak standar, tak bisa direplikasi harness.

Pertanyaan Alvn: bisakah harness punya **mata** yang menganalisis bagaimana scroll mengendalikan objek — vektor, pivot, ramp — sehingga gerak bisa **direkonstruksi** dari parameter, bukan ditiru pikselnya?

## 2. Ide inti: baca sinyal kendali, bukan tebak dari piksel

Motion scroll-driven adalah fungsi deterministik `state(scrollY)`. sampling scrollY rapat (step 100px) + pembacaan per objek memberi kurva kendali langsung:

Per objek, per scrollY: `bbox (x,y,w,h)`, `opacity`, `transform matrix(a,b,c,d,e,f)`, `transform-origin` (computed, px), `visibility`.

Dekomposisi per sampel:
- `scale = hypot(a,b)` (cross-check `w/w0`), `rot = atan2(b,a)`;
- translasi efektif dari pergeseran bbox-center dikurangi kontribusi scale/rot (atau `e,f` bila origin diketahui);
- **pivot** = `transform-origin` dalam px lokal elemen (resep langsung untuk rekonstruksi CSS); untuk blob piksel (tanpa DOM): regresi `center(y)` terhadap `scale(y)` → intercept = pivot (MOTION-01 §parameter-space).

Fit per kanal terhadap scrollY: **piecewise-linear** (fit global; bila residu > noise, grid-search satu changepoint; rekursi maks 2). Output per segmen: slope = **vektor kendali** `(dx/dy, dy/dy)` (dy/dy = −1 ⇒ flow 1:1; 0 ⇒ pinned; lain ⇒ parallax-r), slope scale/rot, ramp opacity (y-on/y-off dari crossing 0,05/0,95).

## 3. Dua mode identitas objek

1. **DOM-mode (primer):** identitas dari `data-el` → anchor-teks (ternormalisasi NFKC, join node, apostrof disamakan — menutup F29) → leaf-block auto-id. Berlaku untuk reference-live (instrumen terdokumentasi) dan output agent.
2. **Pixel-mode (media tanpa DOM):** blob = komponen terhubung dari ink-berubah antar frame berurutan (warisan tracker MOTION-01); hanya translasi+scale (rotasi tak reliabel dari bbox); pivot via regresi. Terbatas pada objek yang terisolasi; media fotografik tetap kebijakan placeholder.

## 4. Output: SPEC-v5

```json
{ "id": "hero-title", "mode": "dom",
  "segments": [ {"y0":0,"y1":280,"vec":[-0.02,-1.0],"scale":[1,1],"rot":[0,0],
                 "pivotPx":[12,36],"op":[1,0],"bp":"fade-out+scroll-out"} ],
  "class": ["flow","fade"] }
```

Rekonstruksi = generator SPEC-v5 → CSS `transform-origin: pivotPx` + transform per scrollY (Motion/rAF). Di v1 generator belum dibangun; yang diuji: (a) akurasi recovery vs truth sintetis, (b) jarak parameter reference-vs-output sebagai metrik baru (menggantikan choreo v1).

## 5. Validasi dulu (pola MOTION-01 §2)

`scroll-eyes-testbed.html` dengan `window.__SCROLL_TRUTH__`: flow-1:1, pinned, parallax r=0,4, fade ramp 300–600, push-in scale 1→1,6 (origin 30% 70%), rotator ±8° (origin center), kombo parallax+fade. Wajib: ratio ≤0,01, breakpoint ≤±20px, pivot ≤±2px, ramp ≤±15px, kelas 100%.

## 6. Aturanmain

- Angka di FINDINGS wajib tertaut artefak; kontrol reference-vs-reference (floor) wajib per batch (F21).
- Reference-live hanya sebagai instrumen koreografi; frame kanonik tetap freeze rep1 (REAL-02).
- Pixel-mode dilaporkan terpisah; jangan campur klaim akurasi dua mode.
