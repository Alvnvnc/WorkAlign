# LOOP-PROTOCOL — kriteria berhenti dan langkah wajib pasca-loop

**Berlaku sejak:** 6 Agustus 2026 · **Menggantikan:** aturan informal "loop k=2 default" (REAL-01 §Berikutnya poin 4)
**Dasar bukti:** F16-R, F19, F21, F22–F28, F29–F31, F32–F34, F35–F36 (lihat `FINDINGS-INDEX.md`)

> **Revisi 7 Agustus 2026 (F150–F153).** Susunan gerbang mutu berubah: **G4
> didemosikan** jadi penyaring generik saja, dan digantikan **G5 (sebaran)** dan
> **G6 (kepadatan)**. Sebabnya satu kalimat: gerbang berupa skor per halaman
> dapat dipenuhi dengan menyalin nilai dari berkas aturan ke dalam halaman, dan
> itu yang terjadi — 15 dari 15 artefak agent lulus G4 dengan mengungguli situs
> produksi yang jadi sumber aturannya. Gerbang mutu harus punya tanda yang
> berlawanan: **memasok lebih banyak nilai lewat aturan harus membuatnya lebih
> sulit, bukan lebih mudah.** Detail di `G4-DISCRIMINATE/results.md`.

---

## 1. Kriteria berhenti lama, dan mengapa ia salah

Loop HERO-01L berhenti di lantai noise kuantisasi dengan alasan yang terdengar disiplin: *"further tuning would be fitting to rounding noise."* Itu memang keputusan anti-overfitting yang benar **terhadap noise pengukuran** — dan tetap berhenti di titik yang salah, karena pada saat itu artefaknya masih memaku posisi vertikal, kehilangan `max-width` heading, dan (jalur B) memasang `whitespace-nowrap`. Diukur pada keadaan teramati: sempurna. Diukur pada 24 copy realistis: menyimpang di 29% (F22).

**Pelajaran:** "tak ada lagi yang bisa diperbaiki dari piksel" bukan kriteria berhenti. Ia hanya menandai bahwa **saluran umpan balik ini** sudah habis — bukan bahwa artefaknya benar. Kontrol F32 membuktikannya secara langsung: iterasi piksel tambahan dari benih yang sudah 0 px menghasilkan **salinan byte-exact**.

## 2. Tiga gerbang loop

Loop dinyatakan selesai hanya bila **ketiganya** lulus. Gerbang gagal → iterasi tambahan **dengan saluran yang sesuai gerbang itu**, bukan iterasi piksel lagi.

> Ketiganya adalah gerbang **loop reproduksi** dan tetap utuh. Gerbang **mutu**
> ada di bawah dan sudah bukan tiga: G4 (didemosikan jadi penyaring generik),
> **G5 sebaran**, **G6 kepadatan**, dan komposisi yang masih tanpa gerbang.

### G1 — Fidelity pada keadaan teramati (saluran: render/piksel)

- Minimal **k = 2** iterasi. k=1 mengirim regresi buatan-loop (F16-R).
- Diff dilaporkan **berdampingan dengan noise floor terukur** pada sesi yang sama (F19). Di bawah floor dinyatakan *"tak terbedakan dari sempurna"*, bukan sebagai angka presisi.
- Domain gerak: **dilarang** memakai diff frame-per-frame terhadap satu capture tetap. Pakai ukuran invarian-fase atau kunci fase rAF (F21), dan sertakan kondisi `reference` (kode identik) sebagai kontrol batch.
- Satu perubahan terukur per iterasi; dua fix yang berinteraksi tanpa pengukuran di antaranya adalah cara regresi masuk (F16-R).

### G2 — Mekanisme (saluran: audit struktural atas kode sendiri)

- Jalankan `tools/structural-audit.js`. **Kontrol wajib keluar bersih**: bila reference sendiri menghasilkan temuan, auditornya yang rusak, bukan artefaknya (tiga bug tertangkap dengan aturan ini).
- Pertanyaan audit: *"nilai ini dipaku atau dihitung?"* Ditandai hanya bila reference menurunkan besaran yang sama lewat mekanisme yang beradaptasi terhadap konten.
- Pemeriksaan minimum: posisi/pemusatan (dipaku vs flex/grid), `<br>` tanpa `max-width` cadangan, `whitespace-nowrap`, dan **pengikat lebar** tiap elemen teks (`tools/binding-width-probe.js` — sebuah elemen yang lebarnya tak dibatasi apa pun akan melebar ke viewport, F36).
- Umpan balik ke agent dirumuskan sebagai **observasi tentang implementasinya sendiri**, bukan fakta tentang target — jika tidak, gerbang ini membocorkan ground truth dan eksperimennya batal (F32).
- Syarat keras: perbaikan mekanisme **tidak boleh menurunkan G1**. B3-struct mengganti tiga konstruksi dipaku sambil tetap 0 px — itu standarnya.

### G3 — Nilai pada keadaan tak teramati (saluran: sweep holdout, lalu spec)

- Pilih dimensi sweep **per kelas properti yang ingin diaktifkan**. "Jalankan sweep holdout" saja terlalu kabur (F26):

| Kelas properti laten | Dimensi yang mengaktifkan | Catatan |
|---|---|---|
| pengatur wrap (`max-width`, tracking, ukuran font) | konten teks (deskripsi **dan** heading) | dimensi paling produktif sejauh ini (F22–F24, F27) |
| mekanisme layout (dipaku vs dihitung) | konten apa pun yang mengubah tinggi/lebar blok | F28 |
| unit relatif-viewport | lebar/tinggi viewport | nihil bila artefak memakai ukuran piksel tetap (F26) |
| pembulatan sub-piksel | deviceScaleFactor | nihil bila render sudah pixel-identik (F26) |
| lebar container | **hanya** bila container adalah pengikat bagi kontennya | tertutup total di layout satu-kolom terpusat (F35) |

- Sebelum menjalankan sweep, **periksa dulu apakah dimensinya bisa mengaktifkan apa pun**. Probe pengikat-lebar menjawab itu dengan 28 pengukuran dan nol token model; 40 state sweep sebelumnya menjawabnya dengan nol informasi.
- Divergensi yang ditemukan diperbaiki sebagai **koreksi nilai** (analog F23: satu nilai, 7/24 → 0/24), lalu G1 diulang.

## 3. Yang tidak akan pernah lulus lewat loop

Sebagian besaran **tidak dapat ditentukan dari render, secara prinsip** — bukan karena loopnya kurang teliti. Reference HERO-01 merender byte-identik untuk `max-width` heading 690, 704, 730, 760, dan 768 karena `<br>` paksa menutupi batas itu (F34). Untuk kelas ini satu-satunya saluran yang bekerja adalah **spec atau akses sumber**.

Konsekuensinya untuk arsitektur sistem: **tiga saluran, tiga kelas cacat, tidak saling menggantikan** —

| Saluran | Memperbaiki | Terbukti gagal pada |
|---|---|---|
| Render/piksel (loop) | nilai **teramati** yang salah | mekanisme (F30, F32); nilai tak teramati (F34) |
| Audit struktural | **mekanisme** dipaku vs dihitung | nilai apa pun (F33) |
| Spec / akses sumber | nilai **tak teramati** | — (butuh sumber tepercaya) |

## 4. Larangan di prompt loop

1. **Dilarang menambah constraint "asuransi"** yang tidak ada di reference untuk mengamankan keadaan teramati — `whitespace-nowrap` di B1/B2 lahir dari alasan yang masuk akal terhadap apa yang terlihat, dan merusak keadaan tak teramati (F27).
2. **Dilarang memaku besaran yang reference-nya diturunkan.** Bila posisi benar hanya karena angkanya dipaku, gerbang G2 akan menandainya; lebih murah tidak menulisnya sejak awal (F28).
3. Menjawab "tidak ada penyimpangan" **boleh dan diharapkan** bila memang begitu. Penolakan terkalibrasi terbukti muncul spontan dan tidak menimbulkan over-correction pada k=2 (F12-L).

## 5. Pelaporan (aturan keterlacakan)

- Laporkan **dua angka**, selalu: fidelity pada keadaan teramati, dan divergensi pada sweep holdout. Angka pertama saja menyesatkan (F25).
- Setiap angka di FINDINGS wajib dapat ditelusuri ke **file artefak + kunci JSON**-nya. Angka yang seragam sempurna di banyak kondisi adalah bendera merah, bukan tanda keberhasilan (audit MOTION-01).
- Nomor temuan baru diambil dari `FINDINGS-INDEX.md`, tidak dikira-kira dari nomor terakhir yang terlihat.

### 5a. Statistik — WAJIB, berlaku sejak F195–F199

Dijalankan lewat `tools/report-stats.py`, bukan dihitung tangan.

1. **Rata-rata sebagai statistik utama untuk lengan perbandingan; median dilaporkan
   berdampingan, tidak pernah dipakai membandingkan.** Median-dari-5 membuang 20%
   presisi (SE 0,0115 lawan 0,0092) dan pernah **membalikkan tanda** sebuah kontras
   (UNPIN-03: median −0,0087, rata-rata +0,0010) — F197.
   *Pengecualian:* untuk **distribusi referensi** yang miring dan berpencilan
   (H: mean 0,1359, median 0,0994, satu foto hutan di 0,3570), kuantil penuh tetap
   yang benar. Gerbang G6 v2 memang sudah memakai Q1/Q3.
2. **Setiap kontras dilaporkan dengan selang kepercayaan 95%-nya.** Selisih
   telanjang tanpa selang tidak boleh masuk FINDINGS.
3. **Setiap hasil nol dilaporkan bersama MDE-nya.** "Tidak terdeteksi" tanpa "kami
   tak akan bisa mendeteksi apa pun di bawah X" adalah setengah kalimat (F196).
   MDE memakai nilai-t, bukan hampiran normal — pada n=5 hampiran normal memberi
   0,036 sementara nilai-t yang benar 0,041, dan optimis adalah arah yang salah
   untuk keliru.
4. **"y dari 5" DIPENSIUNKAN sebagai statistik pembanding.** Binomial n=5 punya
   CI 95% kira-kira 0,28–0,99 untuk 4/5; ia tidak membedakan apa pun. Gerbang
   tetap dipakai untuk **menilai satu artefak**, tidak untuk membandingkan kondisi.
5. **Sebelum menjalankan batch, hitung MDE-nya.** Kalau efek yang dicari lebih
   kecil daripada MDE, batch itu tidak akan menjawab apa pun berapa pun hasilnya —
   naikkan n atau ganti pertanyaan. Acuan: σ ≈ 0,0205 pada density ⇒ n=5 → MDE
   0,041 · n=16 → 0,020 · n=25 → 0,016.
6. **Ukuran sekunder yang keluar signifikan bukan temuan, melainkan kandidat
   replikasi terpraregistrasi.** Multiplisitasnya tidak terkendali, dan sd
   gabungan dari n=5 sendiri berderau lebar.
7. **Jangan menyesuaikan kovariat.** Diuji dan gagal (F198): seluruh ukuran yang
   terkumpul adalah **pasca-perlakuan**, dan menyesuaikannya membuang sinyal —
   `top8share` menghapus 68–82% efek pada dua kontras. Tidak ada kovariat
   pra-perlakuan di korpus ini.

## 6. Checklist eksekusi

- [ ] G1: k≥2, diff + noise floor sesi yang sama, satu perubahan terukur per iterasi.
- [ ] G1 (gerak): ukuran invarian-fase atau fase terkunci; kondisi `reference` disertakan.
- [ ] G2: audit struktural bersih; kontrol reference bersih lebih dulu.
- [ ] G2: probe pengikat-lebar — tiap elemen teks punya pengikat yang benar.
- [ ] G2: bila ada temuan → iterasi umpan balik struktural, verifikasi G1 tidak turun.
- [ ] G3: dimensi sweep dipilih per kelas properti, dan diverifikasi bisa mengaktifkan sesuatu.
- [ ] G3: divergensi → koreksi nilai → ulang G1.
- [ ] Besaran tak teramati didaftar eksplisit sebagai **kebutuhan spec**, bukan dibiarkan sebagai tebakan loop.
- [ ] Dua angka dilaporkan; setiap angka tertaut artefak; nomor temuan diambil dari registri.
- [ ] G4 **hanya** dipakai sebagai penyaring generik (KHAS > 0/5). BERISISTEM tidak dipakai sama sekali.
- [ ] G5: n≥3 artefak dari brief yang sama; sebaran dalam-batch per saluran, lantai tangkapan berdampingan, vonis pada median.
- [ ] G6: density + `contrastPersistence` dibaca **berpasangan**; ambang pita referensi 0,1191.
- [ ] G5 dan G6 dijalankan pada **batch yang sama**.
- [ ] Komposisi dinyatakan eksplisit sebagai **tanpa gerbang** — dinilai mata, dan itu ditulis.

---

## G4 — Kekhasan (saluran: aturan desain berbasis data)

Ditambahkan 6 Agustus 2026. Dasar: F42–F46, detail di `DESIGN-RULES.md`.

> ## ⚠ DIDEMOSIKAN 7 Agustus 2026 (F150–F153) — bukan lagi gerbang mutu
>
> **Lulus G4 sekarang hanya berarti: KHAS > 0/5.** Tidak lebih. Ambang lama
> (KHAS ≥ 4/5 **dan** BERISISTEM ≥ 3/4) **tidak berlaku** dan tidak boleh
> dipakai untuk menyatakan sebuah halaman baik.
>
> Alasannya diukur, bukan diperkirakan. Pada perbandingan setara — hero lawan
> hero, `design-rules-scoped.js --viewport 900`:
>
> | halaman | KHAS | BERISISTEM |
> |---|---|---|
> | 15 artefak agent (RD·RE·RF) | **5/5 pada 15/15** | 4/4 pada 12/15 |
> | alethia (produksi) | 5/5 | **1/4** |
> | pachama (produksi) | **4/5** | 2/4 |
> | watershed (produksi) | **4/5** | 3/4 |
> | kontrol generik (Tailwind stok) | 0/5 | **4/4** |
>
> Artefak kami **mengungguli** dua dari tiga situs produksi expert pada KHAS dan
> ketiganya pada BERISISTEM; halaman yang sengaja dibuat generik mendapat
> koherensi sempurna. Nol dari lima sinyal KHAS masih memisahkan artefak dari
> referensi, dan `ritme spasi` memisahkan **terbalik** (0/3 situs produksi
> mematuhinya, 15/15 artefak kami mematuhinya).
>
> Sebabnya struktural, dan berlaku untuk gerbang skor-per-halaman apa pun:
> **sumbu KHAS mengukur jarak dari default framework, dan kami menyerahkan ke
> agent sebuah berkas aturan penuh nilai non-default.** Agent menyalinnya —
> RF1–5 memakai `radius: [5, 999]` yang identik, persis isi berkas aturan, lima
> belas kali. Yang diukur G4 adalah kepatuhan pada berkas aturan kami, pekerjaan
> yang sudah dikerjakan FC5.
>
> **Sumbu BERISISTEM: berhenti memakainya sama sekali.** Ia mengukur
> keseragaman, dan keseragaman maksimal justru milik default framework.
>
> Yang masih sah dari G4: ia memisahkan halaman yang **jelas generik** (0/5)
> dengan bersih. Pakai untuk itu saja. Penggantinya sebagai gerbang mutu adalah
> **G5 dan G6** di bawah.

G1–G3 semuanya **dilalui** oleh halaman yang seluruhnya tersusun dari default framework (`DESIGN-RULES/generic-control.html`): ia memusatkan dengan flex, tidak memaku offset, tidak memakai `nowrap`, dan kokoh terhadap perubahan konten. Ketiga gerbang lama tidak punya cara menyatakan bahwa halaman itu tidak memuat satu pun keputusan desain.

**Lulus bila KHAS ≥ 4/5 dan BERISISTEM ≥ 3/4** (`tools/design-rules.js`), dinilai **per section** untuk halaman multi-scene.

> **Skala berubah 6 Agustus 2026 (F62).** Sumbu KHAS naik dari 4 ke 5 sinyal (huruf bernama dipromosikan), dan ambangnya dari 3/4 ke 4/5 agar maknanya tetap sama: *paling banyak satu saluran dibiarkan pada nilai default*. Angka `x/4` di catatan bertanggal lebih awal memakai skala lama — jangan dibandingkan langsung.

- Sumbu **KHAS**: font/spasi/radius non-stok + tracking optis + **huruf bernama**. Generik = 0/5.
  Empat sinyal pertama hanya memisahkan halaman berbasis framework; pada agent yang menulis CSS mentah keempatnya lulus (F55). Sinyal huruf adalah satu-satunya yang menggigit di sana — dan tetap tidak menangkap gaya rumah (F58).
- Sumbu **BERISISTEM**: skala geometrik, ritme spasi, kehematan aksen, measure terkendali. Default framework = 4/4 — koheren, tapi bukan milik Anda.
- Gerbang gagal → saluran perbaikannya **aturan desain berbasis data**, bukan piksel/audit/spec. Tidak satu pun saluran lain dapat memberitahu agent bahwa `rounded-lg` adalah pilihan orang lain.

**Peringatan kalibrasi:** skor gabungan tunggal pernah memberi situs produksi expert nilai yang sama dengan kontrol generik (F43). Jangan pernah melaporkan G4 sebagai satu angka.

---

## G5 — Sebaran (saluran: konvergensi antar sampel independen)

Ditambahkan 7 Agustus 2026. Dasar: F58, F64, VIS-01 §2–§3, F150–F153.

**Kenapa berbentuk sebaran, bukan skor.** G4 gagal karena ia menilai satu halaman
sendirian, dan skor per halaman apa pun bisa dipenuhi dengan menyalin daftar
angka ke dalamnya. Ukuran sebaran punya tanda yang berlawanan: **setiap nilai
yang dipasok berkas aturan menurunkan sebaran.** Berkas aturan yang lebih kaya
membuat gerbang ini lebih sulit, bukan lebih mudah — dan itulah syarat minimum
sebuah gerbang mutu yang tidak bisa dijenuhkan oleh pekerjaan kita sendiri.
F58 sudah merumuskannya: yang bisa mendeteksi kelas ini bukan penilaian satu
halaman melainkan konvergensi antar sampel independen.

**Alat:** `tools/visual-distance.js` pada tangkapan **hero-only** (pita chrome
dipotong; `VIS-01/samples-heroonly.json` adalah polanya).

**Ini gerbang BATCH, bukan gerbang halaman.** Butuh **n ≥ 3** artefak independen
dari brief yang sama. Satu halaman tidak dapat dinilai dengan G5.

**Lantai instrumen** (VIS-01 §1, wajib dilaporkan berdampingan):

| | neural | ink | tone | chroma | edge |
|---|---|---|---|---|---|
| ekstraksi | 0,00000 | 0,00000 | 0,00000 | 0,00000 | 0,00000 |
| tangkapan (maks) | 0,02213 | 0,00267 | 0,00391 | 0,00425 | **0,00806** |

**Pita sasaran = sebaran dalam-H** (tiga situs produksi expert, median antar
pasangan, hero-only) — dan keadaan sekarang:

| saluran | dalam-H (sasaran) | dalam-N (tanpa aturan) | dalam-R | dalam-RC |
|---|---|---|---|---|
| ink | **0,6807** | 0,0258 | — | — |
| tone | **0,7814** | 0,0811 | — | — |
| neural | **0,6747** | 0,1775 | — | — |
| edge | **0,1709** | 0,0589 | 0,0879 | 0,0734 |
| ~~chroma~~ | ~~0,9711~~ | ~~0,8858~~ | | **DIKELUARKAN — lihat catatan** |

**Lulus bila median sebaran dalam-batch mencapai pita dalam-H pada `ink`, `tone`,
`neural`, dan `edge`.** Dilaporkan **per saluran, tidak pernah digabung** (F43).

> **`chroma` dikeluarkan karena dua alasan berbeda, dan yang kedua lebih penting**
> (F154). Pada batch tanpa aturan ia jenuh (dalam-N 0,8858 sudah 91% pita). Pada
> batch beraturan ia justru **runtuh ke sepertiga** (0,254–0,291) karena berkas
> aturan menetapkan warnanya — ia adalah kanal yang **nilainya dipasok**, persis
> kelas yang klausul asimetri F58 larang dihitung sebagai bukti. Aturan umum yang
> mengikuti: **setiap saluran yang nilainya ditetapkan berkas aturan dikeluarkan
> dari G5 batch itu.** Ukur sebaran pada apa yang aturan TIDAK sebutkan.

**Belum ada satu batch pun yang lulus.** Itu bukan cacat gerbangnya; itu keadaan
yang sebenarnya. Tiga agensi expert yang tidak pernah berkoordinasi menghasilkan
hero 2,9–26× lebih berbeda satu sama lain daripada lima agent kami pada brief
yang sama.

Tiga syarat pembacaan, semuanya wajib:

1. **Vonis pada median batch, bukan pada pasangan tunggal.** Pemisahannya pada
   median dan badan sebaran, bukan support yang disjoint — ekor R × N mencapai
   0,1725 dan menyentuh pita manusia. Satu artefak yang kebetulan jauh bukan
   bukti apa pun.
2. **Berkas aturan bersama menurunkan sebaran secara konstruksi**, jadi
   perbandingan yang bersih adalah **N (tanpa aturan) lawan H**. Untuk batch
   beraturan, pertanyaannya bukan "apakah setara H" melainkan **"apakah aturan
   menggeser sebaran MENUJU H"** — sejauh ini ya, tetapi kecil: edge 0,0589 →
   0,0879. Konvergensi pada sumbu yang memang diatur berkas aturan **tidak boleh
   dihitung** sebagai bukti generik (asimetri F58).
3. **Sebaran perlu, tidak cukup.** Tiga halaman buruk juga bisa sangat berbeda
   satu sama lain. G5 mendeteksi selera-model-yang-berulang; ia tidak mendeteksi
   selera yang baik.

**Gerbang gagal → saluran perbaikannya: apa yang berkas aturan TIDAK sebutkan.**
Menambah nilai yang diatur justru menurunkan G5. Catatan terukur: tidak satu
versi aturan pun mengecilkan jarak ke klaster manusia — N tanpa aturan 0,1357;
setelah tiga generasi aturan 0,1609 / 0,1449 / 0,1559. Bila ada arah, ia menjauh.

---

## G6 — Kepadatan (saluran: aturan berbentuk TUNTUTAN isi)

Ditambahkan 7 Agustus 2026. Dasar: F97–F100, F110, F119, F133, F135.

Satu-satunya sumbu dari tujuh besaran kepadatan yang memisahkan referensi dari
model secara penuh (F98). Ia sudah hero-only sejak awal, jadi tidak terkena
confound lingkup yang menjatuhkan enam besaran G4 (F152).

**Alat:** `tools/detail-density.js`.

| | nilai |
|---|---|
| pita referensi (3 situs) | **0,1191 – 0,2452** |
| 21 artefak model (3 versi aturan, 2 brief) | 0,0342 – 0,0860 — terpisah penuh |
| ambang pemisah tervalidasi (F100) | **0,10** — dilewati 3/3 referensi dengan margin, digagalkan 21/21 artefak |
| **ambang G6** | **0,1191** (lantai pita referensi) |
| terbaik yang pernah dicapai | RE median **0,1106**, 3/5 di atas 0,10 (F119) |
| batch terakhir | RF median **0,0833**, 1/5 (F133) |

**Penjaga anti-curang wajib, dan wajib dibaca BERPASANGAN:**
`contrastPersistence ≥ 0,50`. Ia tidak berarti apa pun sendirian — halaman yang
nyaris kosong justru mencetak 0,958–0,965; referensi 0,685–0,807; kasus tekstur
di bawah ambang lihat (R5) 0,078. Density tinggi **dan** persistence sehat, atau
tidak lulus.

**Batas atas 0,30 tidak berbasis bukti** (tak ada sampel di atas 0,245). Jangan
diperlakukan sebagai langit-langit.

**Gerbang gagal → saluran perbaikannya aturan berbentuk TUNTUTAN ISI**, bukan
pembatasan. Dasar: F99 (setiap berkas aturan berbentuk pembatasan menurunkan
detail terlihat di bawah baseline tanpa-aturan, 13 dari 13 di bawah 5 dari 5) →
F110 (blok `detail`, satu-satunya blok berbentuk tuntutan, membalik pola itu
dengan kontrol berpasangan).

---

## G5 × G6 — jalankan bersama, karena keduanya mungkin tarik-menarik

> **DIUJI 7 Agustus 2026 (F155): dugaan tarik-menarik TIDAK didukung.** Pada seri
> RD→RE→RF, langkah yang paling jelas bergerak (RE→RF) menjatuhkan **keduanya
> sekaligus** — density −0,027 dan sebaran turun di seluruh saluran. Kewajiban
> menjalankan bersama **tetap berlaku, dan alasannya sekarang lebih kuat**: satu
> perubahan ternyata bisa membayar dua gerbang sekaligus, dan itu hanya terlihat
> kalau keduanya diukur di batch yang sama. Batas: n=3 batch, tiap langkah
> mengubah >1 variabel.

Dugaan awal ketika bagian ini ditulis: aturan yang menaikkan kepadatan berbentuk
**tuntutan**; tuntutan menambah nilai yang diatur; nilai yang diatur
**menurunkan sebaran**. Dugaan ini belum diuji saat itu dan
**tidak boleh diasumsikan ke arah mana pun** — tetapi kalau memang begitu, ia
harus terlihat sebagai satu temuan dan bukan dua kebingungan di dua sesi
berbeda. Karena itu: **G5 dan G6 dijalankan pada batch yang sama, selalu.**

F135 sudah mencatat pola yang sejenis tiga kali berturut-turut: kegagalan
berpindah, bukan hilang.

---

## Yang MASIH tidak punya gerbang

**Komposisi.** Empat percobaan, dan dua yang terakhir gagal pada **data
referensi** sendiri (F52, F54, F108, F141). Sampai ada gerbangnya, **mata manusia
adalah satu-satunya saluran**, dan itu wajib dinyatakan saat melaporkan
kelulusan gerbang mana pun — bukan dibiarkan tersirat.

---

## Mode MEMBANGUN — bila tidak ada referensi yang harus disamai

Ditambahkan 6 Agustus 2026. Dasar: BUILD-01 (F51, F53), protokol di `BUILD-01/protocol.md`.

Semua yang di atas mengasumsikan ada referensi. Saat halaman **dibangun** dari brief, asumsi itu hilang dan satu gerbang jadi hampa:

- **G1 TIDAK BERLAKU.** Tidak ada ground truth piksel. Membiarkannya "lulus" akan jadi gerbang kosong yang menaikkan rasa aman tanpa menambah bukti.
- **Penggantinya FC5 — kepatuhan aturan** (`tools/rules-compliance.js`): ekstrak ulang sistem desain dari halaman jadi, bandingkan dengan berkas aturan yang seharusnya diikuti. Menyimpang = "membangun terhadap aturan" tidak benar-benar terjadi.
- G2, G3, G4 berlaku penuh dan tidak berubah.

**Aturannya harus turunan data, dan asal-usul tiap nilai ditandai.** `design-rules.js` dijalankan pada 1–3 referensi nyata **sedomain**; nilai yang konvergen = temuan, nilai yang tidak konvergen = keputusan proyek dan ditandai `"provenance": "pilihan"`. Nilai yang tak dapat ditentukan dari render mana pun (F34) didaftar terpisah sebagai kewajiban manusia. Jangan pernah menyamarkan pilihan sebagai temuan data — di BUILD-01 unit dasar spasi 6px adalah pilihan, karena `baseUnit` tak terdeteksi di **4 dari 4** situs produksi yang diukur (F49).

**FC5 wajib menolak mengklaim parameter yang tak teridentifikasi.** Sebuah parameter yang *cocok* belum tentu parameter yang *teridentifikasi*: dengan 4 ukuran font, rasio 1,125 dan 1,15 sama-sama muat sempurna (F48). Bila `scaleFit.identified === false`, kepatuhan dicatat tetapi **tidak dihitung sebagai bukti**.

### G3 diperluas: cacat render pada viewport rancangan

Ditambahkan 6 Agustus 2026 (F75 → F76). Sweep holdout memeriksa overflow
horizontal dan pelarian dari container — dan **melewatkan tiga cacat yang jelas
terlihat mata**. `tools/render-defects.js` (dipakai ulang di dalam
`g3-robustness.js`) menambahkan tiga cek pada viewport rancangan 1440×900:

| cek | menangkap |
|---|---|
| **di bawah lipatan** | teks yang jatuh di luar layar pada ukuran yang halaman itu targetkan sendiri |
| **oklusi** | teks tertutup elemen lain yang benar-benar mencat di atasnya |
| **terpotong** | teks terpangkas leluhur ber-overflow tersembunyi (termasuk `<svg>`) |

Tiga hal yang harus ikut dibaca, karena semuanya lahir dari kontrol yang menolak
versi pertama:

1. Cek lipatan hanya berlaku pada **viewport rancangan**. Pada sweep h600/h720
   hampir semua hero wajar melampaui layar; menjalankannya di sana akan salah tuduh.
2. Cek lipatan hanya menghitung **elemen berteks**. SVG latar dekoratif memang
   dirancang membanjir keluar layar (N4/N5, y=−72..972) dan itu bukan cacat.
3. Oklusi disampel dari **kotak teks sebenarnya** (`Range.getClientRects`), bukan
   dari kotak-batas elemen — dan penghalang hanya dihitung bila ia **benar-benar
   mencat**. `elementFromPoint` melaporkan hit-testing: lapisan bening menangkap
   titik tanpa menutupi satu piksel pun.

Kalibrasi: dijalankan atas 19 artefak, menyala tepat pada tiga yang mata memang
menandai rusak (S2 lipatan+terpotong, S3 oklusi, N1 oklusi), diam pada semua
kontrol yang dikenal baik.

### Yang keempat gerbang ini masih tidak lihat

**Komposisi.** BUILD-01 v1 lolos G2+G3+G4+FC5 sambil menyisakan separuh kanan halaman kosong; v2 mengisinya dengan setiap nilai sistem desain identik, dan **skor G4-nya sama persis** (F52). Dua metrik komposisi pra-registrasi sudah dicoba dan dua-duanya gagal kriterianya sendiri (F54) — belum ada G5. Sampai ada, **mata manusia adalah satu-satunya saluran untuk cacat ini**, dan itu harus dinyatakan saat melaporkan kelulusan empat gerbang, bukan dibiarkan tersirat.
