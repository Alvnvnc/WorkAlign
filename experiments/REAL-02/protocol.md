# REAL-02 — Protokol: Target Nyata dengan Motion (alethia.earth)

**Target:** https://www.alethia.earth/ (situs Framer, dark theme, pinned full-viewport scenes, video 3D + canvas WebGL)
**Status:** FROZEN 6 Agustus 2026 (rep1 kanonik, rep2 floor, masks terderivasi) — eksekusi kondisi a menunggu
**Prasyarat baca:** `experiments/FINDINGS.md` (F1–F21). Protokol ini gabungan REAL-01 (target nyata) + MOTION-01 (domain gerak) + koreksi metode F21.

---

## 1. Rekognisi medan (hasil recon + sweep)

- **Framer site** (`Made in Framer`), docHeight 13472px; body `rgb(15,31,16)` (hijau gelap).
- **Struktur pinned scenes:** ≥4 layer `position:fixed` 1440×900 bertumpuk; scene berganti lewat scroll (scroll-driven), bukan flow dokumen biasa. Konsekuensi: koordinat dokumen elemen di scene belakang TIDAK mencerminkan urutan visual; urutan visual hanya bisa dibaca dari sweep frames.
- **Tiga scene dalam scope (y 0–2700):**
  1. **Hero** (y≈0–800): canvas WebGL 1440×900 (batu 3D melayang + HUD label ter-track 3D), video `scan.webm`, H1 "Where Ecosystem Science and Enterprise Strategy Meet", CTA "Let's Talk", counter `-8.3 tCO₂e` (count-up time-driven, settle setelah ±6s).
  2. **Vision** (y≈900–1400): video landscape 3D + teks besar "Our Ecosystem-Level Accounting Solutions…" + 4 chip HUD "CO₂ EMISSIONS REACH RECORD HIGH IN 2024" + label mono kiri-atas.
  3. **Steps** (y≈1500–2700): heading "Scientific Credibility to Corporate Climate Action", kartu "Accumulated carbon balance / 24 tCO₂e" + sparkline JAN–JUN, list accordion 01–05 (GOLD-STANDARD OBSERVATION SYSTEMS s/d BUILT FOR SCALE AND COMPLEXITY), video menara sensor.
- **Font ter-load:** Geist (400/500/600), Geist Mono (400/500/600), Fragment Mono 400 — semua tersedia gratis di Google Fonts ⇒ kebijakan font baru: **font asli diizinkan** (keputusan Alvn; berbeda dari REAL-01).
- **Appear animations:** hanya 1 elemen ber-`data-framer-appear-id`; gerak dikendalikan runtime via inline style → inventori gerak diukur lewat sweep scrollY, bukan atribut DOM.
- **Elemen lazy-mount:** konten scene 2–3 belum ada di DOM pada scrollY=0 → probe statis load-time tidak lengkap; sweep frames adalah sumber kebenaran visual.

### Artefak beku (kanonik — JANGAN re-capture sebagai pengganti)

```text
REAL-02/capture/
├── rep1/frames/y0000..y2700.png   ← INPUT KANONIK (10 posisi scroll, video freeze t=1.0)
├── rep1/sweep-log.json            ← per-frame: scrollY, video state, element states (op/tf/vy)
├── rep1/probe.json                ← inventory load-time (els, fixed layers, fonts)
├── rep2/…                         ← rep independen = kontrol floor (F21)
├── masks/keep-yXXXX.png           ← keep-mask deterministik (putih=ikut metrik, hitam=exclude)
└── recon-probe.json               ← recon awal (headings, videos, canvases)
```

## 2. Mengapa target ini anak tangga yang benar

REAL-01 menguji karakter statis di target nyata; MOTION-01 menguji loop di gerak sintetis dengan ground truth penuh. REAL-02 menyatukannya: **target nyata DENGAN motion scroll-driven**, di mana (a) gerak scroll-driven deterministik terhadap scrollY → terukur pixel-diff per posisi (remedi F21: phase-lock via scrub), dan (b) media time-driven (video/canvas 3D) tak-deterministik → kebijakan placeholder + mask. Pertanyaan payung: apakah loop kritik + Motion library bisa "mendekati" karakter situs produksi — komposisi scene, sistem tipografi, koreografi appear — bukan piksel medianya.

## 3. Kebijakan pembeku variabel (WAJIB identik antar kondisi)

1. **Media time-driven (video, canvas WebGL, objek 3D, chip HUD ter-track):** agent membangun **placeholder scene**: visual ambient via CSS/Motion yang meniru tone/komposisi (langit abu, massa hijau, bidang gelap; bentuk melayang pelan). Konten media TIDAK dinilai; geometri teks/kartu/list + koreografi dinilai.
2. **Font:** Geist, Geist Mono, Fragment Mono via Google Fonts **dizinkan** (keputusan). Size/weight/case/tracking/hierarchy dinilai.
3. **Tooling gerak:** library **Motion (motion.dev) via CDN** diizinkan (penerus framer-motion; target dibuat di Framer). rAF/CSS murni juga boleh. Yang dinilai: hasil gerak, bukan pilihan alat.
4. **Scope halaman:** lebar 1440, tinggi dokumen ≈ 2700–3000px, TIGA scene pinned meniru reference (hero/vision/steps). Di luar itu (solutions dst.) TIDAK dikerjakan.
5. **Probe rekognisi (kontrol kontaminasi, F13):** wajib di baris pertama: kenal / tidak / samar + alasan.
6. **Input agent = HANYA pack** (`pack/`: contact sheet per scene + frames mentah + sweep-log.json). Sampling piksel programatik DIIZINKAN. Tanpa URL, tanpa web, tanpa file lain. Frames/mask/holdout di luar pack dilarang masuk.
7. **Output:** satu file HTML self-contained. Tag `data-el` wajib: `nav`, `hero-title`, `hero-cta`, `hero-counter`, `vision-title`, `vision-chip-1..4`, `steps-heading`, `carbon-card`, `step-01`..`step-05`.

## 4. Tangga kondisi

### REAL-02a — Baseline direct (1 run)
Pack → HTML+JS (Motion CDN). Prompt = adaptasi REAL-01a (probe, kebijakan §3, daftar data-el, scope).

### REAL-02b — Loop kritik k=2 (prioritas; F10/F14/F16)
Mulai dari output 02a. Per iterasi: sweep-render output dengan protokol capture yang SAMA (scrollY list identik, video agent bebas karena placeholder) → agent menerima [contact sheet reference | sweep sendiri | kode sendiri] → tulis `deviations.json` (kelas penyimpangan kini: geometri scene, tipografi, koreografi appear, tone placeholder) → revisi. k=2 wajib (penangkap regresi, F16).

(Kondisi pipeline spec opsional — F14: investasi di loop, bukan ekstraksi.)

## 5. Metrik

| Metrik | Alat | Catatan |
|---|---|---|
| Diff piksel per posisi scroll, **masked** | `compare` + `masks/keep-*.png` (multiply ke kedua sisi) | dilaporkan berdampingan dengan floor rep1-vs-rep2 masked (F19/F21) |
| Koreografi per `data-el`: opacity/transform vs scrollY | `sweep-local.js` (adaptasi sweep) di reference & output | invarian-fase karena scroll-driven; bandingkan kurva, bukan frame |
| Rubrik karakter buta berpasangan | Claude & Alvn terpisah | 4 dimensi: komposisi scene, sistem tipografi, koreografi/motion feel, kualitas placeholder; skala 1–5 |
| Validitas teknis | sweep-render + inspeksi | render, overflow, tiga scene pinned, data-el lengkap |
| Probe rekognisi | run log | dilaporkan apa adanya |

**Aturan angka (pelajaran audit MOTION-01):** setiap angka di FINDINGS wajib tertaut ke artefak + kunci JSON; klaim di bawah floor dinyatakan "tak terbedakan dari sempurna"; kondisi `reference` (rep1 vs rep2) adalah kontrol standar batch.

## 6. Artefak wajib per kondisi

`runs/<kondisi>/index.html` · `results/<kondisi>-sweep/` (frames + sweep-log) · `deviations.json` per iterasi (02b) · run log (probe) · entri FINDINGS (F106+) · jurnal `halusinasi/11.md`.

## 7. Checklist sesi eksekusi

- [x] Recon + sweep rep1/rep2 + masks (6 Agustus 2026).
- [ ] Bangun pack: contact sheet per scene (montage frames), salin sweep-log; verifikasi TIDAK ada file mask/rep2 di pack.
- [ ] Jalankan 02a (claude -p, model opus; timeout ≥30m).
- [ ] Sweep-render 02a; skor masked + koreografi vs floor.
- [ ] Jalankan 02b (loop k=2) dari 02a; skor ulang; kurva konvergensi.
- [ ] Rubrik buta berpasangan; FINDINGS + jurnal.
