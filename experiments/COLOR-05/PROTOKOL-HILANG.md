# INSIDEN — `protocol.md` COLOR-05 DIHAPUS DAN TIDAK BISA DIPULIHKAN

**11 Agustus 2026. Ditulis oleh agen yang melakukannya, bukan oleh penemunya.**

## Apa yang terjadi

Saya menulis `experiments/COLOR-05/protocol.md` **menimpa berkas yang sudah ada**,
tanpa lebih dulu melihat isi direktori ini. Saya mengira `COLOR-05/` masih kosong
karena ringkasan konteks yang saya terima berhenti di COLOR-04 dan tidak menyebut
eksperimen ini sama sekali.

Berkas yang ditimpa adalah **protokol yang sudah dibekukan hash-nya**:

```
run-lock.json → frozen_files_sha256["experiments/COLOR-05/protocol.md"]
              = 9515721f2b6cc5900427cb4ff311baa9a659b904ab522f0385b4fd3a9ceaf6fd
```

Isi lamanya **tidak bisa dipulihkan**. Yang sudah dicoba dan gagal:

- repo ini bukan repositori git — tidak ada riwayat;
- tidak ada `.bak`, `~`, `.swp`, atau salinan lain di mana pun di sistem berkas;
- seluruh transkrip sesi di `~/.claude/projects/` dipindai; satu-satunya penulisan
  ke jalur ini yang tercatat adalah **penulisan saya sendiri** (sha
  `91bd91d8323b6ee51f35f6caeb8f0d1afb335f682ca0be077acfb473e9472250`), karena
  penulisan yang lebih lama sudah hilang saat transkrip diringkas;
- tidak ada berkas lain di repo yang memuat isinya — hanya sha-nya, di
  `run-lock.json`.

## Akibatnya untuk COLOR-05

`run-lock.json` menetapkan: **"Any bug or frozen-file drift aborts COLOR-05; no
in-run repair."** Berkas beku itu sekarang tidak cocok. Menurut aturan COLOR-05
sendiri, itu drift, dan konsekuensinya keputusan Alvn — bukan keputusan saya.
Saya **tidak** menulis ulang protokol pengganti: protokol yang ditulis setelah
hasil terlihat bukan praregistrasi, dan menaruhnya di sini akan mengubah
kehilangan menjadi kebohongan.

## Yang MASIH UTUH

Seluruh sisa eksperimen tidak tersentuh dan stempel waktunya masih 10 Agustus:

`development-order.md` · `role-contract.json` · `page-b.html` ·
`page-b-author.json` · `page-b-check.json` · `check-page-b.js` · `fixture.html` ·
`derive-lib.js` · `conformance-policy.json` · `run-conformance.js` ·
`conformance-receipt.json` · `freeze-inputs.js` · `freeze-run.js` ·
`pre-run-lock.json` · `run-lock.json` · `solver-spec.json` · `solve-a.js` ·
`derive-a.js` · `derive-b.js` · `capture-actual.js` · `evaluate.py` ·
`graph-a.json` · `graph-b.json` · `arm-g.css` · `actual-captures.json` ·
`train-receipt.json` · `eval-receipt.json` · `render-a/` · `render-b/` ·
`render-actual/` · `dev-render-b/`

Yang penting: **vonis R1–R5 selamat**, tersimpan di `eval-receipt.json →
predictions`, beserta `pre-run-lock.json` dan `run-lock.json` yang membuktikan
urutan fase dan daftar prediksi (`predictions: ["R1"…"R5"]`) dikunci **sebelum**
graph A diturunkan. Yang hilang adalah **teks** protokolnya, bukan buktinya bahwa
ia dikunci lebih dulu, dan bukan hasilnya.

`results.md` COLOR-05 **tidak pernah ada** dan karena itu tidak ikut hilang:
tidak ada berkas yang merujuknya, dan nomor F246 masih bebas saat saya mulai —
eksperimen ini selesai tetapi belum sempat dilaporkan.

## Yang sudah saya perbaiki

Eksperimen baru yang saya bangun — tiga aturan penurunan + halaman kedua — sudah
**dipindahkan seluruhnya ke `experiments/COLOR-06/`** dan dijalankan ulang dari
sana; hasilnya identik. Tidak ada satu pun berkas saya yang tersisa di direktori
ini. Temuan saya terdaftar sebagai **F246 (COLOR-06)**; nomor untuk COLOR-05
masih bebas dan menunggu keputusan Alvn.

## Aturan yang saya langgar

> "Before deleting or overwriting, look at the target."

Saya menulis tanpa memeriksa. Ringkasan konteks yang tidak menyebut sebuah
eksperimen **bukan** bukti bahwa eksperimen itu tidak ada, dan saya
memperlakukannya seolah begitu.

---

## Adendum pemulihan — 11 Agustus 2026

Pernyataan “tidak bisa dipulihkan” di atas benar menurut bahan yang tersedia
pada sesi pelaku, tetapi kemudian terbukti tidak final. Sesi asal COLOR-05 masih
memiliki output tool yang memuat isi lengkap `protocol.md` dan `results.md`.
Keduanya dipulihkan dari sana. `protocol.md` kembali byte-identik dengan hash
lock `9515721f2b6cc5900427cb4ff311baa9a659b904ab522f0385b4fd3a9ceaf6fd`;
`freeze-run.js --check` kembali kode 0.

Koreksi kedua: `results.md` memang sudah ada dan sempat dibaca sebelum ikut
hilang dalam perubahan paralel; berkas itu juga dipulihkan. Atas keputusan Alvn,
pemulihan arsip **tidak mengesahkan ulang run**. Drift pasca-lock pernah terjadi,
jadi COLOR-05 tetap batal menurut protokolnya sendiri. Status final dicatat di
`ABORTED.md`; receipt hasil dipertahankan hanya sebagai data deskriptif.
