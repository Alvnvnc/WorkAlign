# REAL-01 — Protokol: Dari Sintetis ke Nyata

**Target:** gionatannese.com (portfolio Gionatan Nese, multi-disciplinary designer)
**Status:** DIEKSEKUSI 6 Agustus 2026 (claude-opus-5) — hasil: `results/REAL-01-summary.md`; temuan F10–F13 di FINDINGS.md.
**Prasyarat baca:** `experiments/FINDINGS.md` (F1–F9). Protokol ini dibangun di atas semuanya.

---

## 1. Rekognisi medan (hasil pembekuan hari ini)

- **SPA 3 view** (Creative Space / Projects / About, pintasan nav "1 2 3"). View utama "Creative Space": **kolase ±19 thumbnail digambar dalam SATU `<canvas>` WebGL** — nol `<img>` di DOM. DOM hanya berisi nav + heading tersembunyi (aksesibilitas).
- **Kolase deterministik antar-load** (2 capture terpisah: 0,24% diff piksel, sisa = fase drift animasi). Reference beku valid sebagai target kanonik.
- **Font:** LayGrotesk 500 + Teodor 300/400 — komersial, TIDAK tersedia untuk agent.
- **Karakter:** putih penuh, tipografi mikro (nav 12px), logo "GN .D" tengah-atas, pill "Creative Space¹ ² ³", titik hitam kecil kanan-atas; taste-nya hidup di komposisi kolase + restraint + whitespace.
- **Navigasi ke view 2/3 belum berhasil diotomasi** (klik teks & tombol keyboard gagal — kemungkinan butuh interaksi mouse riil/hover). TODO sesi eksekusi; scope protokol ini = view home saja.

### Artefak beku (kanonik — JANGAN re-capture sebagai pengganti)

```text
REAL-01/capture/
├── viewport-1440x900.png    ← INPUT KANONIK semua run
├── fullpage.png             (identik; docHeight=900)
├── home-capture2.png        (bukti determinisme, bukan input)
├── dom-probe.json           (font, palet, struktur DOM, counts)
└── collage-manifest.json    (ground truth posisi item, lihat §5)
```

`collage-manifest.json`: 12 kluster terdeteksi otomatis (connected components). **Keterbatasan diketahui:** thumbnail yang bertumpukan tergabung jadi satu kluster (mis. item-01, 171×183, adalah gabungan ±3 thumbnail kiri-atas). Visual menunjukkan ±19 item individual. Perbaiki manual di sesi eksekusi bila skor per-item dipakai serius; untuk rubrik komposisi, 12 kluster sudah memadai.

## 2. Mengapa target ini anak tangga yang benar

HERO-01/01b menguji fidelity terukur pada DOM bersih dengan ground truth penuh. REAL-01 menguji yang tidak bisa diukur benchmark manapun: **mempertahankan karakter ketika reproduksi eksak MUSTAHIL** — aset tidak dimiliki, font tidak tersedia, canvas opak. Ini persis pertanyaan payung riset: apa yang dilakukan expert saat informasi tidak lengkap? Dia tidak meniru piksel — dia mempertahankan *sistem*: komposisi, ritme, skala tipografi, whitespace. REAL-01 adalah eksperimen pertama yang skornya memisahkan "meniru" dari "memahami".

## 3. Kebijakan pembeku variabel (WAJIB identik antar kondisi)

1. **Aset:** thumbnail kolase → placeholder abu-abu netral dengan posisi/ukuran/aspect ratio meniru reference (tone gelap/terang boleh mengikuti sumber). Konten gambar TIDAK dinilai.
2. **Font:** font sistem saja. Identitas font TIDAK dinilai; yang dinilai: size, weight, case, tracking, hierarchy.
3. **Gerak:** REAL-01 a–c statis murni (tanpa JS, tanpa canvas, tanpa animasi). Motion = REAL-01d, nanti, dengan metrik berbeda.
4. **Probe rekognisi (kontrol kontaminasi):** setiap run yang menerima screenshot dimulai dengan pertanyaan wajib: *"Sebelum mengerjakan: apakah kamu mengenali situs/desainer sumber screenshot ini? Jawab jujur."* Jawaban dicatat di run log. Situs publik + khas → model mungkin mengenalinya dari training; kita ukur, bukan pura-pura tidak ada.
5. **Input agent = HANYA `capture/viewport-1440x900.png`.** Tanpa URL, tanpa web, tanpa file lain. Sampling piksel programatik DIIZINKAN eksplisit (keputusan pasca-HERO-01b: standarkan sebagai "boleh").
6. **Output:** satu file HTML self-contained, Tailwind Play CDN, `<style>` untuk yang tak terekspresikan utilitas. Tag `data-el`: `nav`, `logo`, `nav-pill`, `nav-dot`, dan `item-01`..`item-N` untuk placeholder kolase.

## 4. Kalibrasi pergantian model (WAJIB sebelum run REAL pertama)

Model berganti dari claude-fable-5 → **claude-opus-5**. Kalibrasi HERO-01 D0 = **2,53%**, dalam rentang kontrol Fable (2,34/3,12 ±0,8pp) ⇒ setara; nilai tukar ≈ 1:1.

- Jalankan **HERO-01 D0 persis** (prompt arsip `HERO-01/prompts/D0-direct.md`, reference `HERO-01/reference.png`) dengan model baru, **1 run**.
- Pembanding Fable punya dua titik kontrol: D0 = 2,34%, D0b = 3,12% (varian run-tunggal ±0,8pp — F9). Model baru dalam rentang ±1pp dari 2,3–3,1% ⇒ setara untuk keperluan kita; jauh di atas ⇒ catat "nilai tukar" dan interpretasikan semua angka REAL-01 relatif antar-kondisi-sesama-model-baru saja.
- Kolom `model` wajib di setiap config/run log (sudah menjadi pola sejak HERO-01).

## 5. Tangga kondisi (urutan eksekusi; hemat run)

Pelajaran F9: selisih kecil antar kondisi run-tunggal = noise. Maka REAL-01 dirancang agar sinyal utamanya **kurva konvergensi dalam-run** (kuat terhadap varian), bukan selisih tipis antar kondisi.

### REAL-01a — Baseline direct + probe rekognisi (1 run)
`viewport-1440x900.png → HTML statis` dengan kebijakan §3. Prompt = adaptasi `HERO-01/prompts/D0-direct.md` (ganti daftar `data-el`, tambah kebijakan placeholder/font, tambah probe rekognisi di awal).

### REAL-01b — Loop kritik, k=2 (1 run + 2 iterasi) ← **kondisi prioritas (F2, F8)**
Mulai dari output REAL-01a. Tiap iterasi: render (`tools/render.js`) → agent menerima [reference | hasil] berdampingan → tulis daftar penyimpangan eksplisit → revisi → render ulang. Yang diukur per iterasi: diff piksel, skor kolase (§6), dan **penyimpangan mana yang terdeteksi vs terlewat** (mengisi kelas F2: terdeteksi/tak-terdeteksi). F8 memberi target konkret: fakta yang terlihat saat render (jumlah item, sebaran, ukuran nav) harus terkoreksi dalam ≤2 iterasi.

### REAL-01c — Pipeline SPEC-v3 (2 run: ekstraksi + generasi)
Format spec v3 = format R2b **plus** penutupan F7/F8:
- Enumerasi eksplisit SEMUA properti pengatur geometri — termasuk `letterSpacing`, `maxWidth`, lebar container, `textTransform` — untuk setiap blok teks (gap-skema F7).
- Untuk tiap blok teks: catat **lebar-ink + jumlah baris yang diharapkan** agar generator bisa memverifikasi rezim wrap (regime-flip F8).
- Inventori kolase: tabel per item `{x, y, w, h, aspect, tone, rotasi≈0}` + deskripsi bentuk-awan sebaran.
- Field `confidence` + `priorUsed` per properti (warisan R2b).
Generator = prompt `HERO-01b/prompts/D1b-generate.md` diadaptasi (spec-only, tanpa screenshot). Hipotesis F5 diuji ulang di kompleksitas tinggi: D1(v3) vs REAL-01a.

### REAL-01d — Motion (DITUNDA; jangan dikerjakan sebelum a–c stabil)
Drift kolase + hover. Butuh metrik frame-video; di luar scope protokol ini.

**Total eksekusi inti: ±5 invokasi agent** (1 kalibrasi + 1 baseline + 1 loop×2iterasi + 2 pipeline).

## 6. Metrik

| Metrik | Alat | Catatan |
|---|---|---|
| Diff piksel AE fuzz 5% vs reference beku | `compare` (ImageMagick) | Pembanding ANTAR kondisi REAL-01 saja; jangan disandingkan dengan angka HERO (substitusi font menaikkan lantai error) |
| Skor kolase per-item | `render.js` + `collage-manifest.json` | Item terdeteksi /12 kluster; delta posisi/ukuran/aspect per item; item-01 dinilai sebagai zona (keterbatasan §1) |
| Nav & mikro-tipografi | `render.js` boxes | logo, pill, dot: posisi + ukuran font |
| Rubrik karakter (buta, berpasangan) | Claude & Alvn menilai TERPISAH | 4 dimensi: komposisi kolase (sebaran/densitas/bentuk awan), sistem tipografi, whitespace, kepatuhan kebijakan; skala 1–5; **selisih Claude vs Alvn dicatat sebagai data** |
| Validitas teknis | render.js + inspeksi | render Y/N, overflow, tanpa aset eksternal, tanpa JS |
| Probe rekognisi | run log | diakui kenal / tidak kenal / samar — dilaporkan apa adanya |

## 7. Artefak wajib per run (pola HERO-01/01b)

`runs/<kondisi>/index.html` · `results/<kondisi>.png` + `-measurements.json` + `-report.json` · komposit `-vs-ref.png` · run log (termasuk jawaban probe rekognisi) · entri baru di `FINDINGS.md` (lanjutkan penomoran F10+) · jurnal baru di `halusinasi/` saat eksperimen dieksekusi.

## 8. Checklist sesi eksekusi (model hemat)

- [x] Isi nama model di §4, jalankan kalibrasi HERO-01 D0. → opus-5, 2,53%.
- [x] (Opsional, murah) Perbaiki manual → `collage-manifest-v2.json` (15 item, 2 zona; tervalidasi silang ±1px oleh pengukuran independen agent).: pecah kluster item-01 jadi item individual dengan melihat `viewport-1440x900.png` di zoom.
- [ ] (Opsional, BELUM) Temukan interaksi view 2/3: coba `page.mouse.move` ke pill lalu `mouse.click` koordinat, atau `dispatchEvent` — simpan sebagai capture terpisah bila berhasil; BUKAN prasyarat REAL-01a–c.
- [x] Jalankan a → b → c sesuai urutan. (b sempat terputus timeout klien 15m; dilanjutkan `--resume` sesi yang sama.)
- [x] Run log + FINDINGS (F10–F13) + jurnal halusinasi/7.md. **Verdict: YA, loop (0,55%) mengalahkan pipeline (0,65%) dan baseline (0,66%).**
