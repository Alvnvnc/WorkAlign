# COLOR-05 — urutan pengembangan sebelum run

Catatan ini bukan praregistrasi hasil. Ia mengunci urutan kerja agar alat tidak
belajar dari evaluasinya sendiri.

1. Halaman B ditulis oleh agent terpisah yang hanya menerima kontrak nama role
   dan checklist komponen; agent itu dilarang membaca COLOR-03/04.
2. Halaman B dan role contract di-hash sebelum graph A dibaca solver.
3. Fixture sintetis menguji edge grandparent, inline text, series distinction,
   disabled, inert, SVG fill/stroke, alpha/composite, dan identitas arm.
4. Deriver dikembangkan sampai fixture lulus. Iterasi development dicatat tetapi
   bukan bagian run; tidak ada angka A/B yang boleh dibaca pada tahap ini.
5. Setelah conformance lulus, alat + policy + halaman A/B dibekukan dengan hash.
6. Protokol run dan prediksi ditulis.
7. Graph A diturunkan; solver graph-aware membaca A dan menghasilkan satu CSS.
8. CSS dikunci. Baru evaluator boleh menurunkan graph B dan mengaudit baseline/G.
9. Tidak ada hasil B kembali ke solver. Bug pasca-freeze membatalkan run dan
   membutuhkan eksperimen baru.

Ambang warna selalu dibaca dari sumber COLOR-04/COLOR-03 yang tercatat; angka
ambang tidak disalin ke alat atau halaman.
