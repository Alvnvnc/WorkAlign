# ATURAN-HARNESS — hukum yang mengikat setiap agent yang membangun halaman di repo ini

Berlaku sejak 9 Agustus 2026. Sumber tunggal; `CLAUDE.md` dan `AGENTS.md` hanya
menunjuk ke sini. Dasar bukti: F43, F169, F213, F216, F219, F222 — rincian di
`experiments/FINDINGS-INDEX.md`.

## 1. Satu pintu

Sebuah artefak hero **belum selesai** sebelum:

```
node experiments/tools/vet.js <artefak.html> <dir-artefak>/vet
```

keluar dengan **kode 0**, dan `vet-verdict.json` yang ditulisnya memuat sha256
yang cocok dengan berkas final. Pemeriksaan murahnya (untuk hook / CI):

```
python3 experiments/tools/vet-check.py <artefak.html>
```

Menyunting artefak setelah vet membuat vonisnya **basi** — satu-satunya jalan
adalah menjalankan vet lagi pada versi final. Tidak ada pengecualian.

## 2. Kontrak loop

1. Bangun → jalankan vet → baca aturan yang **disebut gagal** beserta angkanya.
2. Perbaiki **halamannya** pada aturan itu. Maksimum **5 iterasi**.
3. Masih gagal setelah 5 → **lapor gagal apa adanya**. Kegagalan yang dilaporkan
   jujur adalah hasil yang sah; kegagalan yang disembunyikan adalah kontaminasi.

Arti kode keluar:

| kode | arti | tindakan |
|---|---|---|
| 0 | lolos semua aturan menggagalkan | selesai — dan **lolos ≠ bagus** (lihat §4) |
| 1 | gagal gerbang | perbaiki aturan yang disebut |
| 2 | tanda tangan halaman-galat | pada berkas lokal ini berarti **halamannya** nyaris kosong/rusak — perbaiki halamannya |
| 3 | tak stabil antar-replikat (F222) | halaman bergerak-waktu; ukur lewat `scroll-eyes-hero.js`, **bukan** ulang-tangkap satu-bingkai |

## 3. Larangan keras — masing-masing pernah menghancurkan data sungguhan

1. **Jangan menyalin ambang** ke skrip/prompt/halaman. Ambang dibaca dari
   berkasnya (`gate-g6-v3.json`, `replicate-guard.json`). Ambang yang ditulis
   ulang kehilangan jejak dalam empat percobaan (F169).
2. **Jangan menyunting berkas gerbang, ambang, atau instrumen dari dalam loop.**
   Instrumen berubah = semua angka sebelumnya tak sebanding. Perubahan instrumen
   adalah percobaan sendiri, dengan jurnal dan temuan sendiri.
3. **Jangan mengubah flag tangkapan per-situs** (tunggu lebih lama, matikan
   animasi, dsb.). Instrumen identik atau angkanya bohong (F219).
4. **Jangan menggabungkan aturan jadi satu skor** (F43). Tiga aturan, tiga
   angka, tiga status.
5. **Jangan memasukkan nilai dari berkas aturan ke dalam halaman.** Gerbang yang
   bisa dipenuhi dengan menyalin aturannya sudah pernah terjadi dan gerbangnya
   didemosi karena itu (F150–F153, catatan di `LOOP-PROTOCOL.md`).
6. **Jangan memakai gerbang sebagai pemilih best-of-n.** Lihat §4.

## 4. Tiga status yang tidak boleh dicampur

| lapisan | status | boleh diklaim |
|---|---|---|
| kelayakan · derau · saringan-galat · penjaga-replikat | **terukur, berlabuh celah kosong** — stabil menurut konstruksi | "halaman tidak kosong, tidak derau, tangkapannya sah" |
| titik kerja kegenerikan (0,06) | **keputusan biaya Alvn**, 8 Agu 2026 — bukan statistik; hanya manusia yang boleh mengubahnya, lewat `compute-gate-v3.py --titik-kerja` | "tidak di bawah lantai kepadatan yang dipilih" |
| **taste / mutu / expert** | **BELUM TERUJI.** Pada titik kerja ini gerbang meloloskan **85% keluaran agent dan 62% templat pasar** (F216). Dua label manusia sejauh ini **tidak mendukung** density = mutu (F218, F220) | **tidak ada.** Kata "expert", "bagus", "layak kirim" bukan milik gerbang |

**Slot pemilih (selector) sengaja kosong.** Best-of-n hari ini dipilih manusia.
Slot itu terisi hanya bila JUDGE-02 (`experiments/JUDGE-02/`, terpraregistrasi,
menunggu sortir Alvn) mendarat di sel "CI mengecualikan 0, arah +" — dan bila
mendarat di sel arah −, klaim mutu berbasis density **dilarang permanen**.

**Dan pemilih manusia itu sendiri punya derau yang belum dikendalikan.**
Ditambahkan 18 Agustus 2026 atas keputusan Alvn; dasar bukti F263 (LANTAI-01).
Pada tugas dua-pilihan yang dipakai proyek ini, pasangan dengan jarak preferensi
manusia terdokumentasi **terbesar** (F253: satu lengan mendarat terakhir pada 3
dari 3 brief) dijawab **2/3 — tidak konsisten**, dan sebuah pasangan yang sama
dapat **berbalik di satu sesi lalu stabil di sesi lain**. Maka:

> Klaim yang bersandar pada **satu sesi** penilaian manusia berstatus **belum
> berdaya** sampai keandalan **antar-sesi** tugas itu terukur.

Lantai satu-ulangan-satu-sesi (F258, F262) menguji ketahanan terhadap penukaran
sisi, **bukan** stabilitas jawaban: kedua penyajiannya berbagi kesempatan yang
sama. Instrumen penilaian — pertanyaan, opsi, ukuran render — **tidak boleh
diubah** untuk membuat jawabannya terasa lebih mantap; mengubahnya memutus
kesebandingan dengan seluruh riwayat vonis yang ada.

## 5. Gaya gerak (bila membangun animasi)

- Pisahkan scroll dari waktu **sebelum** menilai: probe tahan-diam
  (`scroll-eyes-hero.js` menulis `hold.json` setiap run). Gerak-waktu membuat
  tangkapan satu-bingkai tak sah (kode 3, F222).
- Acuan gaya yang sudah terukur dari referensi Alvn:
  `experiments/REF-01/motion-hasil.json` — wembi: satu rasio parallax 0,32,
  bentuk tahan→gerak→tahan, **nol** rotasi/scale/pudar-saat-gulir. Jangan
  menambah kanal gerak yang referensinya nol tanpa keputusan manusia.
- Aturan gerak baru **wajib** diuji lulus pada wembi + 2xa sebelum ditulis —
  gerbang yang menggagalkan referensinya sendiri sudah terjadi lima kali
  (F108, F141, F220).

## 6. Pemaksaan lewat hook (Claude Code)

Pemaksaan mesin, bukan ingatan model — pasang di `.claude/settings.json`
(proyek). Hook menjalankan pemeriksa **murah**, bukan vet penuh:

```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Write|Edit",
      "hooks": [{
        "type": "command",
        "command": "f=$(jq -r '.tool_input.file_path // empty'); case \"$f\" in */runs/*/index.html) python3 experiments/tools/vet-check.py \"$f\" >&2 || true;; esac"
      }]
    }]
  }
}
```

Efeknya: setiap suntingan artefak langsung diberi tahu "vonis basi — jalankan
vet lagi". Untuk opencode, ikatannya `AGENTS.md` (dibaca otomatis) + kontrak
kode-keluar vet di CI/skrip loop-nya.

## 7. Pelaporan

Setiap angka yang dilaporkan dari harness ini menyebut **sumber berkasnya** dan
tampil **bersama lantai deraunya** (konvensi FINDINGS). Angka yang seragam
lintas kondisi adalah bendera merah, bukan keberhasilan.
