# JUDGE-06 — praregistrasi

Ditulis 21 Agustus 2026, **sebelum** satu hakim dijalankan. Jurnal pembuka
`halusinasi/103.md` sha256
`c084c58f2a732bb73ba6b86a7f57a469c79cd7e7a1dd2373d716c2223c183914`.

Tidak ada halaman dibangun, tidak ada manusia ditanya, tidak satu berkas ronde
lain disunting.

## 1. Pertanyaan

**Apakah hakim menyepakati jawaban Alvn pada ujian yang identik — di atas
artefak berperusahaan fiktif, tempat pengenalan merek tidak tersedia.**

Ini uji transfer kedua. Yang pertama (F228) runtuh: 120/120 divonis "PRODUKSI".
F268 menyingkirkan delapan pintasan piksel bagi AUC 0,9831 dan menamai yang
tersisa — merek — yang justru absen di sini.

## 2. Bahan — aturan penyertaan MEKANIS

Disertakan: **setiap ronde di repo yang memakai instrumen dua-pilihan biner
dengan pertanyaan primer identik, buta, dan kartunya masih tersimpan.**

Pertanyaan primer diverifikasi identik **kata demi kata** di ketiganya:
*"Lebih authored / lebih sedikit terasa generic AI"*.

| ronde | perbandingan | tak-identik | identik |
|---|---:|---:|---:|
| LANTAI-01 | 10 | 6 (J 3 · D 3) | 4 |
| LANTAI-02 | 10 | 6 | 4 |
| LANTAI-03 | 10 | 6 | 4 |
| BAHASA-01 | 4 | 4 | 0 |
| EXPERT-PAIR-03 | 4 | 4 | 0 |
| **total** | **38** | **26** | **12** |

Dikeluarkan oleh aturan yang sama, bukan oleh pilihan: **EXPERT-PAIR-02** dan
**PADAT-01** (tugasnya peringkat, bukan dua-pilihan) · **THEME-TYPE-01/02/03**
dan **TYPE-COLOR-02** (pertanyaannya lain) · **EXPERT-PAIR-01** (**non-buta**,
F235) · **JUDGE-02/04** (sortir laci, bukan berpasangan).

**Perbedaan konteks yang tidak dapat dihilangkan, dinyatakan di muka:**
BAHASA-01 dan EXPERT-PAIR-03 menanyakan **pertanyaan kedua** ("Lebih layak
dikirim", dengan opsi "sama") pada pasangan yang sama; LANTAI tidak. Pertanyaan
primernya biner di ketiganya, tetapi konteks sesinya berbeda. Hakim hanya
ditanya pertanyaan primer, jadi tugas hakim seragam sementara konteks manusia
tidak.

## 3. Hakim

**Lengan A saja — holistik, tanpa rubrik.** Lengan B tidak ada di ronde ini:
pagar rubriknya sudah gugur di JUDGE-05 (`JUDGE-05/pagar-rubrik.json`),
dontboardme 3/6 dan koto 3/6 terhadap ambang 4/6.

Prompt **identik** dengan lengan A JUDGE-05, berubah hanya pada daftar berkas dan
nama berkas keluaran. Instrumen: dua kartu, render 1:1 pada 1440×900, satu
pertanyaan, pilihan biner tanpa opsi "sama", ditambah peluang `p_A`.

**Empat invokasi independen** (3 + 1 ulangan), bentuk F227.

## 4. Plafon atenuasi — dibaca dari F267, bukan dikarang

| pasangan | p manusia | plafon hakim |
|---|---:|---:|
| J | 7/9 | **0,7778** |
| D | 6/9 | **0,6667** |
| gabungan J+D | 13/18 | **0,7222** |

Untuk BAHASA-01 dan EXPERT-PAIR-03, p manusia **tidak terukur** (4 penyajian,
tanpa ulangan lintas-sesi). Plafon gabungan 26 penyajian karena itu **tidak
dapat dihitung**, dan tidak akan dikarang; 0,7222 dipakai sebagai acuan yang
sumbernya J+D saja, dan itu dinyatakan tiap kali ia muncul.

## 5. Kriterium — satu-sisi, dan alasannya dihitung sebelum dijalankan

> **LULUS bila selang 95% Wilson kesepakatan hakim MENGECUALIKAN 0,5.**
> Pada n = 26 itu berarti **k ≥ 18** (0,692).
>
> **BENDERA TERPISAH** bila batas bawah selang **melampaui plafon** — hakim
> mengklaim kinerja di atas oracle, yang wajib diselidiki sebagai kecocokan
> terhadap derau penilai atau kebocoran, **bukan dirayakan**.

Kenapa satu-sisi, sementara JUDGE-05 dua-sisi: kriterium dua-sisi menyempit
justru ketika plafonnya rendah. Dihitung sebelum menjalankan — pada plafon
0,7222 dayanya **0,39**; satu-sisi memberi **0,72** pada n = 26.
**JUDGE-05 tidak diubah**: kriteriumnya terkunci dan ramalannya tersegel.

**Daya, dihitung sebelum dijalankan** (n = 26, satu-sisi):

| kesepakatan sejati | peluang lulus |
|---|---:|
| 0,78 | 0,902 |
| 0,7222 (plafon J+D) | **0,719** |
| 0,65 | 0,411 |
| 0,60 | 0,226 |
| **0,50 (koin)** | **0,038** |

> **Bukti asimetris: lulus = bukti kuat (kebetulan 3,8 %); gagal = lemah.**

## 6. Ukuran yang dilaporkan

1. **Kesepakatan agregat** hakim dengan jawaban Alvn pada **26 penyajian
   tak-identik**, dengan selang Wilson.
2. **Kesepakatan per pasangan** — J, D, BAHASA-01, EXPERT-PAIR-03 — dibaca
   terhadap plafonnya masing-masing bila ada.
3. **Brier + dekomposisi Murphy** atas `p_A`, dengan acuan pemeramal tetap 0,5
   (0,2500) dan oracle `p(1−p)` dicetak berdampingan.
4. **Lantai hakim**: bias posisi pada **12 kartu identik**, dan test-retest
   antar-invokasi — dijalankan **lebih dulu**.
5. **Bias panjang**: korelasi `p_A` dengan selisih jumlah kata antar-kartu.
6. **Kesepakatan pada pasangan D** dilaporkan terpisah dan ditandai: modus
   manusianya sendiri **berbalik lintas-hari** (F265), jadi "jawaban benar" di
   sana bukan target yang stabil.

## 7. Sel tafsir — dikunci sebelum satu hakim dijalankan

| pola | tafsir |
|---|---|
| **lulus** (CI mengecualikan 0,5) | hakim menyepakati manusia di atas kebetulan **pada artefak berperusahaan fiktif** — angka transfer pertama yang proyek ini punya. Status: **kandidat penyaring**, bukan pemilih. Wajib replikasi |
| **gagal** | **tidak informatif** (§5): daya 0,72 bahkan pada hakim seakurat oracle. DILARANG disimpulkan "hakim AI tidak bekerja" |
| kesepakatan **≈ 0,5 atau di bawahnya** pada **J** — pasangan berjarak preferensi terbesar | ini **bukan** sekadar gagal: hakim gagal pada pasangan termudah yang proyek ini punya. Jalur hakim untuk tugas ini **ditutup** sampai alat lain diusulkan |
| batas bawah selang **di atas plafon** | **bendera merah**, diselidiki sebagai kecocokan terhadap derau atau kebocoran |
| **lantai §6.4 gagal** (bias posisi kuat atau test-retest rendah) | seluruh §5 dan §6.1–6.3 **tidak boleh dibaca** |

## 8. Larangan

- Menambah atau membuang ronde sesudah hasilnya terlihat.
- Mengubah pertanyaan, opsi, ukuran render, atau prompt hakim.
- Membuka `JUDGE-05/ramalan-tersegel.json`.
- Memakai hasil ronde ini sebagai pemilih; ATURAN-HARNESS §4 tidak berubah.
- Menyimpulkan sesuatu tentang mutu lengan mana pun — ronde ini tentang **alat**.
