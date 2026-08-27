# PADAT-01 — praregistrasi

Ditulis 13 Agustus 2026, **sebelum** satu baris halaman mana pun ada. Urutan
dapat diperiksa dari mtime, bukan dari kalimat ini.

Berkas yang sudah ada saat baris ini ditulis, dan hanya ini:

- `halusinasi/89.md`
- `experiments/PADAT-01/brief.md`, sha256
  `c2bb88aa98176a150ad84b827946c479f0e383c12b54ba8f0314bb0636b6f576`

## 1. Pertanyaan

F253 menolak paket readability v2: lengan H kalah 3 dari 3 brief pada kedua
pertanyaan, dengan copy identik sampai multiset kata dan geometri bentuk
identik. Tetapi H mengubah **empat dimensi sekaligus**. Run ini menanyakan satu
hal: **dimensi mana yang merugikan, dan apakah sendirian pun ia merugikan.**

Ini pilot dekomposisi. Tugasnya menominasikan tersangka, bukan memutuskannya.
Nominasi wajib dikonfirmasi pada beberapa brief di run terpisah.

## 2. Lima versi, satu brief

| kode | versi | yang berubah dari K | yang ditahan |
|---|---|---|---|
| K | control | — (dibangun menurut `EXPERT-REF-01/candidate-rules.md` v1) | — |
| A1 | relokasi | blok pendukung tiga kolom dipindah keluar layar pertama ke section sendiri | ukuran, jarak, measure |
| A2 | ukuran metadata | font-size metadata dan anotasi dinaikkan | tata letak, jarak, urutan |
| A3 | jarak | margin/padding antar-bagian dinaikkan | ukuran huruf, urutan |
| A4 | tipe dan measure | font-size dasar dan display dinaikkan, lebar `wrap` dipersempit | jarak antar-bagian, urutan |

Besarannya dikunci di sini supaya dapat diperiksa terhadap berkasnya, dan
sengaja disamakan dengan yang lengan H lakukan di EXPERT-PAIR-02 agar
dekomposisinya menjumlah kembali ke H:

- **A2**: `prov` 11,5→13 · `sheet-sub` 12,5→14 · `read` 12,5→14,5 ·
  `legend` 12,5→14,5 · teks dalam SVG 11→13 dan 11,5→13,5 · `footer` 12→13,5
- **A3**: `sheet` margin-top 34→52 · `friction` margin-top 44→72 ·
  `act` margin 34→48 dan 60→96 · jarak sebelum blok pendukung →96 dengan garis ·
  `sheet-head` padding 16/22→20/26 · `sheet-foot` padding 15/22→22/26
- **A4**: `body` 15→16 · `h1` 40→46 · `lede` 17→19 · `nav` 13,5→14 ·
  `wrap` max-width 1280→1180

**Copy identik pada kelimanya**, diperiksa `EXPERT-PAIR-02/text-identity.py`
sebagai urutan maupun multiset termasuk `aria-label`. Satu pengecualian
dinyatakan di muka: A1 memindahkan blok, sehingga urutan teksnya boleh berbeda
sedangkan multisetnya wajib identik.

Control dibangun **lebih dulu**; mtime wajib membuktikannya.

## 3. Lantai derau penilaian — ulangan

Satu halaman ditampilkan **dua kali di bawah dua kode berbeda**. Halaman mana
ditentukan sha256 dari benih terkunci, dan kedua kodenya wajib berjarak
**minimal 3 posisi** pada urutan tampil.

Selisih posisi kedua kode itu adalah **lantai test-retest** penilai pada tugas
ini. Aturan yang mengikat, dikunci sebelum data ada:

> **Selisih peringkat yang lebih kecil atau sama dengan lantai ulangan DILARANG
> ditafsirkan.** Bila lantai 0, seluruh selisih ≥1 boleh dibaca. Bila lantai ≥2,
> tidak ada tersangka boleh dinominasikan dari run ini, dan itu dilaporkan
> sebagai hasil yang sah.

Sampai hari ini penilaian taste manusia di proyek ini belum pernah punya lantai
test-retest kecuali di JUDGE-03 fase 2. Ini yang pertama untuk tugas peringkat.

## 4. Ukuran

**Primer:** urutan keenam kartu untuk *"mana yang paling authored / paling
sedikit terasa generic AI?"*

**Sekunder:** urutan untuk *"mana yang paling layak dikirim?"*. Penilai boleh
menjawab "sama" bila urutannya identik dengan primer; itu dicatat sebagai
identik, bukan sebagai data hilang. Di F253 keduanya identik pada ketiga
kelompok, jadi kemungkinan itu dinyatakan di muka.

Keduanya disimpan ke `verdict.json` **sebelum** `blind-key.json` dibaca.

## 5. Sel tafsir — dikunci sebelum data ada

Dihitung pada primer, sesudah aturan lantai §3 diterapkan.

| pola | tafsir |
|---|---|
| lantai ulangan ≥2 | run tidak berdaya membedakan versi; **tidak ada tersangka dinominasikan** |
| K di atas keempat lengan, seluruh selisih di atas lantai | tiap perubahan tunggal sudah merugikan sendirian; kerugian paket **bukan** emergent |
| tepat satu lengan di bawah K melebihi lantai, tiga lainnya tidak | lengan itu **tersangka tunggal** |
| ada lengan di atas K melebihi lantai | perubahan itu membantu sendirian; kerugian H datang dari **kombinasi**, bukan dari komponennya |
| keempat lengan di atas K | dekomposisi membantah F253 pada brief ini; sebab kekalahan H harus dicari di luar keempat dimensi |
| primer dan sekunder berlawanan melebihi lantai | authored dan kelayakan-kirim dua konstruk terpisah |

Satu brief, satu penilai: **studi kasus, bukan uji statistik.** Tanpa p, tanpa
CI, tanpa klaim populasi.

## 6. Kepadatan — deskriptif, dan dilarang memilih

Vet mencatat kepadatan tiap halaman. Angka itu **dilaporkan** bersama sumber
berkas dan lantainya, dan **dilarang** dipakai memilih, memeringkat, atau
menafsirkan versi mana pun.

Alasannya ditulis di muka supaya tidak bisa dianggap belakangan: pada F253
lengan H punya kepadatan terendah sekaligus peringkat terendah di ketiga brief,
dan itu **bukan** bukti kepadatan melacak taste. Treatment H dirancang
memindahkan isi keluar dari layar pertama, jadi kepadatannya turun **menurut
konstruksi**; kesejajaran itu hanya menyatakan treatment mendarat. F218 dan F220
tetap berlaku, dan ATURAN-HARNESS §4 melarang klaim taste dari kepadatan.

## 7. Gerbang teknis

Keenam halaman — lima versi, ulangan memakai berkas yang sama — wajib
`node experiments/tools/vet.js` keluar **kode 0**, maksimum 5 iterasi per
halaman. Gagal setelah 5 dilaporkan apa adanya dan halaman tetap masuk board
dengan statusnya dinyatakan.

## 8. Kebutaan

Kode dan urutan tampil ditentukan sha256 dari benih terkunci. Pemetaan hanya ada
di `blind-key.json`, **tidak pernah ditulis ke percakapan**, dan tidak satu
render pun ditampilkan sebelum `verdict.json` tersimpan. Board menukar halaman
pada ukuran 1:1 dan tidak memperkecilnya, karena ukuran huruf dan jarak justru
yang sedang diuji.

## 9. Deklarasi kontaminasi berarah

Saya mengarang keenam halaman **dan saya sudah tahu arah hasil F253**. Bias itu
baru dan tidak ada di run sebelumnya: saya bisa, tanpa sengaja, membangun lengan
yang mengonfirmasi hipotesis kelapangan.

Maka arahnya diketahui dan karena itu bisa dipakai:

- hasil yang **mengonfirmasi** hipotesis kelapangan adalah **bukti lemah**;
- hasil yang **membantahnya** adalah **bukti kuat**.

Peredam yang tersedia hanya satu dan lemah: besaran tiap lengan sudah ditulis di
§2 sebelum halaman ada, sehingga tiap berkas dapat diperiksa terhadap angka itu.

## 10. Larangan

- mengubah gerbang, ambang, atau instrumen mana pun;
- menyalin ambang ke halaman atau skrip;
- memakai kepadatan untuk memilih;
- menyunting `brief.md` setelah halaman mulai dibangun;
- menampilkan render atau pemetaan sebelum vonis tersimpan;
- menafsirkan selisih yang tidak melebihi lantai ulangan.

---

## AMANDEMEN 1 — 13 Agustus 2026, sebelum satu lengan pun dibangun

Ditulis setelah `runs/K/index.html` ada dan **sebelum** A1–A4 ada; mtime
membuktikannya. Sebabnya pengukuran, bukan preferensi.

**Yang diukur.** Posisi tiap blok pada control di viewport rancangan 1440×900,
dibaca dari DOM lewat playwright (tinggi halaman 1677, lipatan 900):

| blok | atas | bawah | status |
|---|---|---|---|
| sheet | 453 | 982 | mulai di layar pertama |
| band (blok pendukung) | 1016 | 1124 | **sudah di bawah lipatan** |
| friction | 1168 | 1376 | di bawah lipatan |
| act | 1410 | 1457 | di bawah lipatan |

Resolusi pembacaan DOM 1 px; angka dibulatkan ke piksel.

**Konsekuensinya.** Dimensi A1 sebagaimana ditulis di §2 — "blok pendukung
dipindah keluar layar pertama" — **tidak dapat ada**, karena pada control blok
itu sudah berada di luar layar pertama. Layar pertama control hanya memuat
premis dan pembuka bukti, yaitu sudah ≤3 tingkat perhatian yang R2 tuntut.

Ini juga mengoreksi pemahaman tentang F253: lengan H **tidak** memindahkan
detail keluar dari layar pertama, karena tidak ada yang perlu dipindahkan. Yang
H lakukan pada blok itu adalah **memisahkannya lebih jauh** — jarak 96 px,
garis pemisah, dan celah antar-kolom 56 px. Itu jatuh ke dimensi jarak.

Maka paket H sesungguhnya berisi **tiga** dimensi, bukan empat, dan salah satu
sub-aturan R2 yang F253 uji ternyata **sudah dipenuhi control sejak awal**
sehingga kepatuhan H terhadapnya hampa.

**Perubahan rancangan.** A1 dibatalkan. Run ini menjadi **empat versi**:

| kode | versi | yang berubah dari K |
|---|---|---|
| K | control | — |
| A2 | ukuran metadata | font-size metadata dan anotasi dinaikkan |
| A3 | jarak dan pemisahan | margin/padding antar-bagian dinaikkan, termasuk pemisahan blok pendukung sebagaimana H melakukannya |
| A4 | tipe dan measure | font-size dasar dan display dinaikkan, `wrap` dipersempit |

Besaran A2, A3, A4 tetap seperti §2, dengan tambahan yang semula terhitung A1
kini masuk A3 secara eksplisit: `.band` mendapat section sendiri dengan
margin-top 96, padding-top 40, garis atas, dan `gap` antar-kolom 56.

Kartu menjadi **lima**: empat versi ditambah satu ulangan. Aturan lantai §3
tidak berubah; jarak minimal dua kode ulangan disesuaikan menjadi **minimal 2
posisi** karena jumlah kartu turun dari enam ke lima.

Sel tafsir §5 dibaca dengan "keempat lengan" diganti "ketiga lengan"; tidak ada
sel yang ditambah, dihapus, atau dilonggarkan.

**Apa yang amandemen ini TIDAK boleh dipakai untuk membenarkan.** Ia tidak
mengubah ukuran primer, tidak mengubah aturan lantai, dan tidak menyentuh
gerbang. Ia menghapus satu lengan yang pengukuran nyatakan tidak dapat ada, dan
alasan itu dapat diperiksa ulang dengan mengukur `runs/K/index.html`.
