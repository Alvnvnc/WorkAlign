# TYPE-COLOR-01 — guard teknis gagal

TYPE-COLOR-01 selesai tanpa repair pasca-lock dan tidak menghasilkan pilihan
font + color.

P1, P2, dan P3 lulus. P4 meleset karena bukti berbasis lebar tidak dapat
membedakan JetBrains Mono dari generic `monospace`: keduanya merender probe pada
lebar 396px, delta 0px di seluruh empat sel. Sumber:
`captures.json -> named_fonts_used.*.mono` dan
`captures.*.font_probes.mono`.

Ini bukan bukti JetBrains Mono tidak dipakai. Ini bukti bahwa alat F82-F83 yang
valid untuk proportional font tidak mengidentifikasi bentuk glyph monospace:
dua font fixed-width dapat memiliki advance identik dan bentuk berbeda.

Sesuai `protocol.md -> Kriteria berhenti`, instrumen dan treatment tidak diubah
dalam run. Blind board tidak boleh dipakai memilih pemenang TYPE-COLOR-01.
Eksperimen berikutnya harus memeriksa bentuk glyph lewat piksel dan menguji
kontrol positif serta negatif sebelum membuka selector manusia.
