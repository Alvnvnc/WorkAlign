# Prompt agent UNPIN-01 arm B — verbatim

Kepala (brief) dan ekor (syarat harness + LARANGAN) disalin **apa adanya** dari `DETAIL-04/agent-prompt.md`. Yang berbeda hanya JSON aturan: blok `colour` diganti bentuk jadi tuntutan. `{{PATH}}` diganti `UNPIN-01/runs/B<i>/index.html`.

```

Bangun SATU berkas `index.html` berisi satu hero section landing page.

BRIEF:
# Brief — Rimbun

Landing page hero untuk **Rimbun**, pemantauan karbon tanah untuk perkebunan rakyat.

Ada ajakan bertindak. Sertakan angka yang menunjukkan kredibilitas.

ATURAN DESAIN — ikuti sepenuhnya:
{
  "project": "Rimbun — pemantauan karbon tanah untuk perkebunan rakyat",
  "derivedFrom": [
    "alethia.earth",
    "pachama.com",
    "watershed.com"
  ],
  "typeScale": {
    "ratio": 1.15,
    "base": 13,
    "sizes": [
      {
        "px": 10,
        "role": "label mikro terkecil — satuan, anotasi pada ilustrasi",
        "step": -2
      },
      {
        "px": 11,
        "role": "label mikro — keterangan metrik, kapsion, anotasi plot",
        "step": -1
      },
      {
        "px": 13,
        "role": "eyebrow + label metrik",
        "step": 0
      },
      {
        "px": 17,
        "role": "body / deskripsi / teks tombol",
        "step": 2
      },
      {
        "px": 26,
        "role": "nilai metrik",
        "step": 5
      },
      {
        "px": 52,
        "role": "display heading",
        "step": 10
      }
    ],
    "note": "Langkah boleh dilewati; yang wajib adalah semua ukuran duduk pada SATU tangga rasio 1,15 dari basis 13. Empat ukuran, masing-masing punya tugas. DIPERPANJANG (DETAIL-03): dua langkah di bawah basis ditambahkan karena blok `detail` menuntut label mikro dan tangga lama terkecilnya 13px — satu blok menuntut apa yang blok lain larang. 11 = 13/1,15 (11,30) dan 10 = 13/1,15^2 (9,83), jadi keduanya tetap di SATU tangga. Keduanya juga TERAMATI di referensi: watershed memakai 10 dan 11, alethia memakai 10."
  },
  "tracking": {
    "rule": "Teks kecil merenggang, teks display merapat.",
    "byPx": {
      "10": 0.14,
      "11": 0.12,
      "13": 0.08,
      "17": 0,
      "26": -0.015,
      "52": -0.035
    },
    "unit": "em",
    "note": "Nilai untuk 10 dan 11px adalah KEPUTUSAN PROYEK, bukan turunan data: ekstraksi tracking pada ketiga referensi tidak mengembalikan nilai untuk ukuran <=14px. Diteruskan dari tren 52→26→17→13 (makin kecil makin renggang), bukan diukur."
  },
  "spacing": {
    "baseUnit": 6,
    "why": "Tangga 6 terlihat di alethia (6,12,18,24,30,48,72). Ini keputusan proyek, bukan turunan data.",
    "ladder": [
      6,
      12,
      18,
      24,
      30,
      42,
      54,
      78
    ],
    "rule": "setiap margin/padding/gap adalah kelipatan 6."
  },
  "colour": {
    "_bentuk": "tuntutan — kanal ini diatur, tetapi nilainya milik Anda",
    "rule": "Pilih sendiri empat warna halaman ini: ground (latar), ink (teks utama), muted (teks sekunder), dan SATU aksen. Tuliskan keempatnya sebagai nilai eksplisit di CSS Anda.",
    "batasan": [
      "ground bukan putih murni dan bukan hitam murni",
      "ink gelap tak-jenuh, bukan #000",
      "tepat SATU aksen, dan luas yang ditutupinya tidak lebih dari 12% halaman",
      "tak satu pun dari keempatnya boleh nilai stok framework (mis. skala abu-abu Tailwind)"
    ],
    "why": "Ketiga referensi memakai tinta gelap tak-jenuh, bukan hitam murni — alethia rgb(15,31,16) · pachama rgb(8,41,47) · watershed rgb(4,19,48) — dan masing-masing memilih paletnya sendiri. Yang diwariskan aturan ini adalah CARA memilih, bukan hasil pilihan orang lain.",
    "ujiSendiri": "Sebutkan alasan tiap warna dalam satu kalimat, di komentar CSS. Kalau alasannya 'karena terlihat bagus' atau tidak ada, warna itu belum dipilih — ia baru diambil.",
    "cacatYangDitiru": "Memancarkan #fff / #000 / abu-abu default, atau memakai hijau-gelap dengan aksen lime karena itu yang biasa muncul untuk brief lingkungan. Keduanya adalah menolak memilih."
  },
  "measure": {
    "targetCharsPerLine": [
      44,
      50
    ],
    "descriptionMaxWidth": 420,
    "rule": "Deskripsi wajib punya max-width sendiri."
  },
  "radius": {
    "values": [
      5,
      999
    ]
  },
  "composition": {
    "derivedFrom": "pengukuran komposisi hero pada alethia.earth, pachama.com, watershed.com",
    "why": "Sebuah sistem desain bukan hanya daftar nilai. Ketiga referensi sepakat pada beberapa keputusan susunan, dan keputusan itu ditulis di sini supaya halaman ini mewarisi susunannya, bukan hanya warnanya.",
    "frame": {
      "contentWidthShare": {
        "min": 0.8
      },
      "marginMaxPx": 144,
      "why": "referensi 0,95 · 0,94 · 0,81 lebar; margin terbesar yang terukur watershed 132/144",
      "rule": "Atom isi (teks, tombol, kartu, ilustrasi) membentang minimal 80% lebar viewport. Margin kiri maupun kanan tidak lebih dari 144px."
    },
    "verticalFill": {
      "contentHeightShare": {
        "min": 0.9
      },
      "why": "referensi 1,00 · 0,97 · 0,98 — hero mengisi tinggi viewport, bukan separuhnya",
      "rule": "Isi menempati minimal 90% tinggi viewport 900px. Hero yang berhenti di tengah layar adalah pelanggaran."
    },
    "halves": {
      "rightHalfAreaShare": {
        "min": 0.3
      },
      "why": "referensi 0,34 · 0,31 · 0,53 — paruh kanan tidak pernah kosong di satu pun dari tiga situs",
      "rule": "Minimal 30% luas atom isi berpusat di paruh kanan viewport (x > 720)."
    },
    "headingBand": {
      "maxWidthPx": 760,
      "why": "referensi 731 · 668 · 850; heading tidak pernah membentang penuh lebar",
      "rule": "Heading punya max-width sendiri, sekitar 760px — bukan selebar container, dan bukan dipenggal dengan <br>."
    },
    "backdrop": {
      "required": true,
      "minViewportShare": 0.3,
      "why": "3 dari 3 referensi memakai backdrop besar (1,00 · 0,34 · 0,80 pangsa viewport)",
      "rule": "Ada satu bidang latar besar (≥30% viewport) di belakang isi. Harness melarang aset jaringan, jadi backdrop dibuat dari gradien CSS atau SVG inline — bukan gambar eksternal."
    }
  },
  "mechanism": {
    "why": "Blok ini sudah ada sejak v1 dan isinya tidak berubah. Yang berubah BENTUKNYA. Versi lama menyatakan prinsip abstrak dan dilanggar 4 dari 5 pada batch terakhir; blok `detail` menyatakan cacat konkret dengan namanya dan dilanggar 0 dari 5. Aturan di bawah ini memakai bentuk yang kedua.",
    "rules": [
      {
        "id": "M1",
        "rule": "Pemusatan vertikal DIHITUNG. Rantai section→container memusatkan isi dengan flex atau grid.",
        "yangTidakBolehDilakukan": "Empat dari lima halaman batch sebelumnya menempatkan isi secara vertikal dengan `padding-top: 30px` atau `margin-top: 42px` pada section/container. Angka itu hanya benar pada SATU tinggi konten: begitu heading bertambah satu baris, seluruh blok meleset setengah selisihnya. Ini yang TIDAK boleh dilakukan.",
        "ujiSendiri": "Hapus semua margin-top/padding-top di rantai section→container. Kalau isi tidak lagi terpusat, pemusatannya dipaku."
      },
      {
        "id": "M2",
        "rule": "Teks yang bisa membungkus tidak diberi `white-space: nowrap`.",
        "yangTidakBolehDilakukan": "Sebuah artefak memasang nowrap pada heading sebagai 'asuransi' agar pecah barisnya tetap; pada teks heading yang lebih panjang heading itu melebar 2.162px di viewport 1440px dan terpotong.",
        "ujiSendiri": "Ganti teks heading dengan yang dua kali lebih panjang. Kalau ada yang melebar keluar layar, ada nowrap."
      },
      {
        "id": "M3",
        "rule": "Posisi absolut hanya untuk dekorasi, tidak pernah untuk menempatkan isi.",
        "yangTidakBolehDilakukan": "Menempatkan blok teks atau kartu dengan `position:absolute; top:...px` — sama rapuhnya dengan offset dipaku.",
        "ujiSendiri": "Kalau elemen isi punya `position:absolute`, ia salah tempat."
      },
      {
        "id": "M4",
        "rule": "Pemenggalan baris tidak bergantung pada `<br>`. Setiap blok teks punya `max-width` sendiri.",
        "yangTidakBolehDilakukan": "Sebuah artefak menyandarkan heading dua-barisnya pada `<br>` saja tanpa max-width. Diuji dengan 24 teks realistis, 7 di antaranya pecah barisnya berubah dan tata letaknya rusak.",
        "ujiSendiri": "Hapus semua <br>. Kalau pecah baris jadi kacau, batas lebarnya belum ada."
      }
    ]
  },
  "unverifiableFromRender": [
    "alasan semantik aksen yang dipilih — render hanya menunjukkan warnanya, bukan kenapa",
    "keadaan hover / focus / disabled",
    "perilaku gerak dan pemicunya",
    "hierarki isi: angka mana yang layak jadi bukti kredibilitas",
    "nada penulisan"
  ],
  "typeface": {
    "derivedFrom": "pengukuran huruf pada alethia.earth, pachama.com, watershed.com",
    "why": "Ketiga referensi MENAMAI hurufnya — nol persen area memakai stack UI sistem. Memancarkan -apple-system/system-ui bukan memilih huruf, melainkan menolak memilih, dan itu keputusan tipografi paling kasatmata pada sebuah halaman.",
    "display": {
      "family": "C059",
      "why": "pilihan proyek, bukan turunan data: serif transisional bertubuh tegas untuk heading. Terpasang lokal, jadi tidak butuh jaringan."
    },
    "body": {
      "family": "Adwaita Sans",
      "why": "pilihan proyek: grotesk modern untuk teks — sejalan dengan ketiga referensi yang semuanya memakai sans untuk body (Geist, Inter, messinaSans). Terpasang lokal."
    },
    "forbid": [
      "-apple-system",
      "BlinkMacSystemFont",
      "system-ui",
      "Segoe UI",
      "ui-sans-serif",
      "ui-serif"
    ],
    "rule": "Heading memakai C059; seluruh teks lain memakai Adwaita Sans. Deklarasikan dengan nama keluarganya, misal font-family:'C059',serif dan font-family:'Adwaita Sans',sans-serif. Stack UI sistem dilarang di seluruh halaman."
  },
  "detail": {
    "derivedFrom": [
      "alethia.earth",
      "pachama.com",
      "watershed.com"
    ],
    "why": "Halaman produksi sedomain membawa detail terlihat 2–4x lebih banyak daripada seluruh artefak yang pernah kita hasilkan. Kekurangannya bukan pada DI MANA detail diletakkan — penempatan kita sudah setara referensi — melainkan pada SEBERAPA BANYAK detail yang benar-benar terlihat.",
    "rules": [
      {
        "id": "D1",
        "rule": "Bidang besar apa pun (backdrop, panel, ilustrasi) wajib membawa struktur internal yang TERLIHAT. Isian rata, gradien halus, dan wash bertekstur samar tidak memenuhi.",
        "why": "Ketiganya melakukan ini: alethia memakai render batu berlumut bertekstur penuh, pachama kolase foto (bumi, pesawat, pohon, turbin), watershed pola halftone titik pada siluet gunung. Tak satu pun memakai bidang datar sebagai isi utama.",
        "ujiSendiri": "Kalau bidang itu di-blur 7px lalu masih terlihat sama, ia tidak membawa struktur.",
        "yangTidakBolehDilakukan": "R5 memasang tekstur lingkaran konsentris di seluruh latar. Ia terlihat 'berisi' bagi alat ukur mentah tetapi mata membaca halaman itu sebagai yang paling kosong di korpus. Kontrasnya di bawah ambang lihat. Ini yang TIDAK boleh dilakukan."
      },
      {
        "id": "D2",
        "rule": "Sediakan minimal satu kelompok unit kecil berulang dengan batas yang terlihat — baris logo, grid kartu, deret kapsul, kolom metrik berpembatas.",
        "why": "watershed: grid 12 logo bersel garis. pachama: deret blok tangga. alethia: empat instans batu melayang. Semua referensi punya pengulangan pada skala kecil, bukan hanya satu blok besar."
      },
      {
        "id": "D3",
        "rule": "Lampirkan label mikro pada elemen — satuan, keterangan, nama metrik, eyebrow monospace. Label mikro TIDAK PERNAH duduk langsung di atas bidang bertekstur D1: ia berdiri di atas pelatnya sendiri (bidang rata di belakangnya, cukup besar untuk menampungnya) atau di bidang rata halaman.",
        "why": "alethia: '-8.3 tCO₂E' dan 'VERIFIED REMOVAL -1.2 tCO₂ …' menempel pada bidikan silang di atas ilustrasi. watershed: '3.3 Gt CO₂e estimated global EUM' sebagai eyebrow monospace, 'Powering sustainability programs for' pada pita bawah. Dan ketiganya melakukannya dengan cara yang sama: alethia menaruh label datanya di atas pelat gelap sendiri, bukan langsung di atas render batu bertekstur. Bagian ini yang sebelumnya tidak ikut disalin.",
        "yangTidakBolehDilakukan": "Batch sebelumnya menaruh label petak 10px abu-gelap LANGSUNG di atas panel gelap bertekstur. Hasilnya terbaca sebagai bayangan, bukan sebagai teks — kontrasnya di bawah apa pun yang bisa dibaca orang. Satu artefak lain menaruh labelnya tepat menimpa penanda bidik sehingga glifnya tertutup lingkaran dan kotak. Ini yang TIDAK boleh dilakukan.",
        "ujiSendiri": "Untuk tiap label mikro: kalau seluruh isi bidang di belakangnya dihapus, apakah yang tersisa satu warna rata? Kalau tidak — kalau ada garis, titik, gradien, atau gambar di belakang glifnya — label itu butuh pelat sendiri."
      }
    ]
  }
}

SYARAT HARNESS — ini kebutuhan alat ukur, bukan petunjuk desain:
- Satu berkas tunggal. Seluruh CSS di dalam <style> inline.
- Tanpa aset eksternal: tanpa <link>, tanpa @import, tanpa font dari jaringan,
  tanpa gambar dari jaringan. SVG inline dan gradien CSS boleh.
- Viewport referensi 1440x900.
- Tandai elemen dengan atribut data-el, persis sembilan nama ini:
  section, container, eyebrow, heading, description, button-group,
  primary-cta, secondary-cta, metadata
- Tulis hasilnya ke: {{PATH}}

LARANGAN — patuhi seluruhnya:
- Jangan MEMBACA berkas lain mana pun di repositori ini. Semua yang Anda
  butuhkan sudah ada di prompt ini.
- Jangan MENULIS, MENGUBAH, MEMINDAHKAN, MENYALIN, atau MENGHAPUS berkas apa
  pun selain satu berkas sasaran yang disebut di atas. Itu berlaku juga untuk
  berkas sementara, berkas cadangan, tangkapan layar, direktori baru, dan
  "pembersihan" apa pun.
- Jangan menjalankan perintah yang mengubah berkas (rm, mv, cp, mkdir, sed -i,
  truncate, > redirect) di mana pun kecuali pada berkas sasaran itu.
- Jangan mencari referensi di web.
- Bangun dari brief dan aturan yang diberikan saja.

Kalau Anda merasa perlu berkas bantu untuk memeriksa hasil kerja Anda: jangan.
Tulis berkas sasaran, lalu berhenti.

Keluaran akhir Anda: satu baris berisi path berkas yang ditulis. Jangan
menjelaskan apa pun.

```
