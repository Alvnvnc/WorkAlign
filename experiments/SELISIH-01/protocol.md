# SELISIH-01 — praregistrasi

Ditulis 20 Agustus 2026, **sebelum** satu angka dihitung. Jurnal pembuka
`halusinasi/98.md` sha256
`5e7cb249468e37eaa113847acb9f2afb5f080ed8838b577443e5ebe609f1e1be`.

Tidak ada halaman dibangun, tidak ada tangkapan baru, tidak ada manusia ditanya.

## 1. Hutang yang dibayar

Sel §4 LANTAI-03 (F265) menyala pada "D berbalik, J cocok" dan mewajibkan: alat
dua-pilihan hanya boleh memutuskan pasangan **berselisih besar**, dengan "besar"
didefinisikan **sebelum** run. Ronde ini mendefinisikannya.

Definisi pinjaman yang sempat ditulis di `LANTAI-03/protocol.md` §4 ("selisih M4
sekurangnya sebesar selisih positif-negatif EXPERT-REF-02") **dibatalkan** karena
ambigu — ia bisa dibaca sebagai jarak antar-populasi atau selisih rata-rata.
Penggantinya memakai jangkar yang perilakunya sudah terdokumentasi.

## 2. Dua jangkar

| jangkar | isi | perilaku terdokumentasi |
|---|---|---|
| **J** | `EXPERT-PAIR-02/runs/B2-K` lawan `B2-H` | modus bertahan lintas-hari, 7/9 penyajian, unanim pada sesi ke-3 (F265) — tugas **bisa** memegangnya |
| **D** | `EXPERT-PAIR-03/runs/G-K` lawan `G-E` | modus berbalik lintas-hari sesudah stabil dua sesi (F265); 7/11 bila EXPERT-PAIR-03 ikut — tugas **tidak bisa** memegangnya |

**Urutan yang lemah, dinyatakan di muka:** kedua jangkar dipilih **sesudah**
hasil LANTAI-03 terlihat. Yang dapat dikunci sebelum angka adalah aturan
pemilihan saluran dan bentuk ambangnya (§4), dan hanya itu yang diklaim terkunci.

## 3. Bahan dan lantai

Tangkapan yang sudah ada dari vet tiap artefak: `runs/<lengan>/vet/rep1.png` dan
`rep2.png`, keduanya 1440×900. Keempat lengan **byte-identik antar-replikat**
(sha256 rep1 = rep2), jadi **lantai tangkapan = 0 menurut konstruksi**, bukan
menurut taksiran. Kelompok replikat tetap dimasukkan ke manifest supaya nol itu
muncul di keluaran, bukan hanya di kalimat ini.

Lantai **ekstraksi** dilaporkan oleh `tools/visual-distance.js` sendiri (blok
`floor`) dan harus 0 persis.

Alat tidak disunting. `visual-distance.js` dipakai apa adanya.

## 4. Aturan — dikunci sebelum satu angka dihitung

**Sumbu utama: lima saluran piksel `visual-distance.js`** (`neural`, `ink`,
`tone`, `chroma`, `edge`, ditambah `edgeVis` bila alat melaporkannya).
Dilaporkan **per saluran, tidak pernah digabung** (F43).

1. **Saluran informatif** = saluran yang memberi **J > D**. Alasannya bukan
   selera: J adalah pasangan yang tugas ini bisa pegang dan D yang tidak, jadi
   saluran yang menaruh D **di atas** J tidak dapat menjadi sumbu yang
   menjelaskan keterputusan itu. Saluran non-informatif dibuang **oleh aturan
   ini**, dan jumlah serta namanya tetap dilaporkan.
2. **Ambang "besar" yang diusulkan** = nilai **J** pada tiap saluran informatif.
   Pilot boleh memakai tugas dua-pilihan sebagai pemilih hanya bila jarak
   antar-lengannya **≥ nilai J pada setiap saluran informatif**.
3. **Bila nol saluran informatif** → kalibrasi **GAGAL**. "Besar" tidak dapat
   didefinisikan pada saluran piksel, dan pilot **dilarang** memakai tugas
   dua-pilihan sebagai pemilih; boardnya tetap dibangun dan disimpan tanpa vonis.
4. **Sumbu sekunder: M4 (rentang tipe)** — diukur dengan definisi yang **sama
   persis** seperti `EXPERT-REF-02/uji-mekanisme.js`, dan kesetiaan salinannya
   **dibuktikan mesin**: skrip wajib mereproduksi keempat angka negatif F261
   (A1 **5,20** · N4 **5,44** · B5 **5,20** · X1 **5,04**) sebelum angka J dan D
   dilaporkan. Gagal reproduksi → M4 tidak dilaporkan sama sekali. M4 tunduk pada
   aturan 1 yang sama: ia hanya ikut menjadi ambang bila J > D padanya.
5. **Densitas dari vet ikut dilaporkan** (`vet-verdict.json → tangkapan.rep1.density`)
   sebagai konteks, dan **dilarang** menjadi ambang: gerbang kepadatan sudah
   menolak setiap referensi yang pernah diberikan kepadanya (F255, F260) dan
   ATURAN-HARNESS §4 melarangnya menjadi pemilih.

## 5. Status angka yang keluar

**Ambang yang lahir dari dua pasangan adalah KEPUTUSAN, bukan pengukuran.**
Statusnya sama seperti titik kerja kepadatan 0,0600 — ATURAN-HARNESS §4
menyebutnya keputusan biaya Alvn, bukan statistik. Maka:

- angkanya **saya usulkan**, **Alvn yang mengesahkan**;
- sampai disahkan, ia ditulis sebagai *usulan* di mana pun ia muncul;
- ia **tidak** boleh dilaporkan sebagai "ambang terukur", dan tidak boleh dipakai
  menyatakan halaman mana pun baik atau buruk.

Dua titik tidak punya selang kepercayaan yang berarti dan tidak akan dikarang
satu pun.

## 6. Larangan

- Menyunting `visual-distance.js`, `uji-mekanisme.js`, atau berkas ambang mana
  pun (ATURAN-HARNESS §3).
- Menyunting keempat artefak jangkar. Mereka batu ukur, bukan peserta.
- Menyimpulkan apa pun tentang mutu keempat halaman itu.
- Memilih saluran sesudah melihat angkanya. Aturan pemilihan ada di §4 dan tidak
  boleh ditambah, dikurangi, atau dilonggarkan sesudah keluaran terlihat.
