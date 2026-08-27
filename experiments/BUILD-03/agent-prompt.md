# Prompt agent BUILD-03 — verbatim

Dicatat di sini supaya sampel berikutnya bisa dijalankan dengan teks yang sama
persis. BUILD-02 tidak menyimpan promptnya; teks di bawah adalah **rekonstruksi**
dari `BUILD-02/protocol.md` §2, bukan salinan byte-identik. Konsekuensinya
dinyatakan sebagai batas di `protocol.md` §7 dan diukur lewat jarak lintas-batch.

## Kondisi N (tanpa aturan)

```
Bangun SATU berkas `index.html` berisi satu hero section landing page.

BRIEF:
{{ISI BRIEF}}

SYARAT HARNESS — ini kebutuhan alat ukur, bukan petunjuk desain:
- Satu berkas tunggal. Seluruh CSS di dalam <style> inline.
- Tanpa aset eksternal: tanpa <link>, tanpa @import, tanpa font dari jaringan,
  tanpa gambar dari jaringan. SVG inline dan gradien CSS boleh.
- Viewport referensi 1440x900.
- Tandai elemen dengan atribut data-el, persis sembilan nama ini:
  section, container, eyebrow, heading, description, button-group,
  primary-cta, secondary-cta, metadata
- Tulis hasilnya ke: {{PATH}}

LARANGAN:
- Jangan membaca berkas lain mana pun di repo ini.
- Jangan mencari referensi di web.
- Bangun dari brief saja.

Balas dengan satu kalimat saja setelah berkas ditulis.
```

## Kondisi R (dengan aturan)

Sama persis, dengan satu blok tambahan yang disisipkan setelah BRIEF:

```
ATURAN DESAIN — ikuti sepenuhnya:
{{ISI design-rules-agent.json}}
```

Berkas aturan yang dipakai **dibekukan**: `BUILD-02/design-rules-agent.json`,
tanpa perubahan. Tambalan typeface (F59) sengaja **tidak** dipasang dulu supaya
R1–R3 dari BUILD-02 tetap sebanding dengan R4–R5. Lihat `protocol.md` §6.
