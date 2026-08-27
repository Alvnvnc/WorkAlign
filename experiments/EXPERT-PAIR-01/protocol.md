# EXPERT-PAIR-01 — uji redesign berpasangan

## Status

~~Dikunci setelah hasil JUDGE-02 tersimpan dan kunci dibuka, tetapi sebelum satu
baris redesign ditulis.~~ Sumber aturan: `EXPERT-REF-01/candidate-rules.md`.

> **KOREKSI KRONOLOGI (10 Agustus 2026, F233).** Kalimat yang dicoret di atas
> **tidak benar** dan dibiarkan terlihat, bukan dihapus. Urutan sebenarnya:
> berkas ini ditulis 01:11 dan kedua redesign 01:14, sedangkan
> `JUDGE-02/vonis.txt` baru ada hari ini — jadi saat protokol ini ditulis,
> hasil laci **belum tersimpan** dan kedua analisis terkunci (`analyze-laci.py`,
> `fase2-kontras.py`) **belum dijalankan**. `halusinasi/70.md` (00:51) justru
> menyatakan redesign ditunda persis sampai syarat itu terpenuhi.
>
> Kerusakan yang **tidak** terjadi, dan alasannya: Alvn menyelesaikan sortir
> 30/30 pada 9 Agustus (`halusinasi/69.md`, 22:32) — sebelum identitas dibuka
> pukul 01:11 — sehingga vonis lacinya tidak dapat dipengaruhi. Kedua kontras
> primer karenanya tetap sah.
>
> Kerusakan yang **terjadi**: pemilihan pasangan dilakukan dengan identitas dan
> laci terlihat, sehingga alasannya di §Pasangan pasca-hoc. Peredam yang tersedia
> berasal dari luar: `PAIR-01/praregistrasi.md` mengunci aturan pemilihan buta
> (dapat diedit → lengan berbeda → sha256) sebelum kunci disentuh, dan aturan itu
> mendarat pada **L16 dan L18 juga**. Pasangan yang sama dicapai dua jalur, satu
> di antaranya buta.
>
> Pertanyaan primer yang berlaku adalah **yang tertulis di berkas ini**
> ("lebih authored / lebih sedikit terasa generic AI"), karena ditulis sebelum
> artefak redesign ada. Pertanyaan "lebih layak dikirim" tetap sekunder di sini.

## Pasangan yang dipilih

1. **B5 / L16 / KIRIM** (`UNPIN-01/runs/B5/index.html`): dipilih karena Alvn
   menyebutnya “generic AI paling parah” meski tetap layak kirim. Ini menguji
   taste di atas kelayakan.
2. **X1 / L18 / BUANG** (`BUILD-03/runs/X1/index.html`): dipilih sebagai kasus
   yang harus diselamatkan, bukan hanya dipoles.

Pemilihan dilakukan sebelum redesign dilihat.

## Yang dibekukan

- viewport rancangan 1440×900;
- seluruh angka, nama, wilayah, metodologi, dan proposisi yang sudah ada;
- bahasa Indonesia;
- tidak ada aset foto atau klaim baru;
- control adalah render asli yang sudah masuk JUDGE-02.

Angka perusahaan fiktif diberi label data demonstrasi. Itu bagian intervensi P4,
bukan pengakuan bahwa angka lama nyata.

## Intervensi paket P1–P8

- satu artefak bukti dominan;
- outcome → bukti → tindakan;
- komposisi mengikuti geometri bukti;
- presisi menempel pada provenance/status;
- komponen hanya bila semantik-domain;
- tipografi berdasarkan tugas;
- satu friksi nyata terlihat;
- materi, bukan house UI, membawa variasi.

Tidak ada upaya menyalin warna, font, radius, atau layout Instrument/Pentagram/
Koto.

## Implementasi yang dikunci

### B5

Penampang 0–130 cm menjadi objek utama. Kartu analytics, chip, progress track,
dan split 50/50 dibuang. Nilai kedalaman ditanam sebagai anotasi langsung pada
core; headline dan CTA menjadi margin editorial sekunder. Friksi yang ditampilkan:
galat baku ±4,1% dan jejak audit ke titik ambil.

### X1

Karena tidak ada foto/menu nyata di sumber, desain tidak mengarang hidangan.
Artefak utama menjadi lembar dispatch/langganan demonstrasi yang menyatakan apa
yang memang ada: dimasak pagi, pengantaran harian, kantor kecil, Jabodetabek,
rating, ketepatan waktu, dan lama layanan. Friksi yang ditampilkan: halaman tidak
memiliki menu/foto asli; CTA “Lihat Menu Minggu Ini” menjadi tindakan primer
sebelum berlangganan.

## Gerbang dan ukuran

Kedua redesign wajib menjalankan:

```text
node experiments/tools/vet.js <index.html> <dir>/vet
```

Control tidak divet ulang; kuitansinya adalah data historis JUDGE-02. Vet hanya
menyatakan artefak final layak ditangkap, bukan memilih pemenang.

**Primer:** pilihan buta control vs redesign untuk pertanyaan “mana yang lebih
authored / lebih sedikit terasa generic AI?”. Urutan A/B ditentukan SHA-256 dan
dikunci sebelum halaman pasangan dibuka.

**Sekunder:** mana yang lebih layak dikirim. Dua pasangan bersifat studi kasus,
bukan uji statistik. Hasil 2/2 hanya bukti untuk dua kasus ini.

## Ancaman yang dicatat sebelum halaman pasangan dibuka

Blinding hanya parsial: Alvn sudah melihat keempat control saat JUDGE-02 dan
secara khusus mengingat L14/L15/L16/L18. Pengacakan A/B mencegah bias posisi dan
nama varian, tetapi tidak dapat menghapus memori visual. Karena itu hasilnya
adalah evaluasi paired terhadap intervensi, bukan eksperimen buta penuh.

> **KOREKSI KONTAMINASI KEDUA (F235).** Sebelum vonis pair masuk, pemetaan A/B
> sempat tertulis dalam pembaruan percakapan dan screenshot redesign sudah
> terlihat. Blinding kini **hilang penuh**, bukan parsial. Pengacakan ulang tidak
> dapat memulihkannya karena kedua varian sudah dikenali; melakukannya hanya
> memberi tampilan buta tanpa kebutaan. `pairs/index.html` tetap dipakai sebagai
> formulir penilaian berdampingan, tetapi hasilnya berstatus **paired non-buta**.
> Kemenangan redesign lemah sebagai bukti; kekalahan kuat karena melawan bias
> kebaruan, usaha, dan hipotesis yang seluruhnya menguntungkan redesign.

## Sel tafsir

- redesign dipilih 2/2 → paket P1–P8 layak direplikasi pada sampel baru;
- 1/2 → efek bergantung materi/domain; jangan promosikan paket utuh;
- 0/2 → paket ditolak;
- bila authored dan layak-kirim berlawanan → taste dan usability/kelayakan harus
  tetap dua konstruk terpisah.
