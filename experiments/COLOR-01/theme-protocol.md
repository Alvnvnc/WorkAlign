# COLOR-01 theme runtime — protokol tambahan

## Tujuan

Menghasilkan registry 4 tema × 3 varian dan menerapkan satu varian secara
otomatis. Semua varian harus lulus constraint asli COLOR-01 sebelum masuk
registry.

## Tema dan variasi

- `mineral`: warm paper, carbon ink, oxide/cobalt signals;
- `grove`: pale leaf, green-black ink, leaf/magenta signals;
- `tide`: cool mist, navy ink, blue/amber signals;
- `orchid`: pale mauve, plum ink, violet/green signals.

Tiap tema memiliki tiga pasangan seed accent/support yang berbeda minimal 20°
pada salah satu signal dari varian lain. Seed hanya menentukan sasaran pencarian;
constraint tetap menentukan kelayakan.

## Seleksi runtime

Urutan sumber tema:

1. query `?theme=<nama>`;
2. atribut `<html data-color-theme="<nama>">`;
3. fallback `mineral`.

Urutan sumber varian:

1. query `?palette=<id>` bila id anggota tema;
2. query `?paletteSeed=<teks>` melalui hash deterministik;
3. pilihan acak kriptografis yang disimpan di `sessionStorage` per tema;
4. fallback indeks 0 bila Web Crypto/storage tak tersedia.

Runtime menerapkan tepat enam token registry ke inline custom properties,
menulis `data-color-theme-active` dan `data-color-palette-active`, lalu memicu
event `workaligncolorchange`.

API publik:

```js
window.WorkalignColor.apply(theme, { palette, seed, persist })
window.WorkalignColor.randomize(theme)
window.WorkalignColor.current()
```

`randomize()` harus memilih varian berbeda dari varian aktif bila sebuah tema
punya lebih dari satu pilihan.

## Audit wajib

- 12/12 varian lolos delapan contrast checks;
- 12/12 varian lolos normal + 33 simulasi CVD;
- keempat tema dapat diterapkan pada desktop dan mobile tanpa overflow;
- seluruh enam computed token sama dengan registry untuk varian aktif;
- seed yang sama memilih id yang sama pada reload;
- randomize mengganti id dan token tanpa reload;
- tema tak dikenal jatuh ke `mineral`;
- cue label + solid/dashed tetap hadir.

## Batas

Randomisasi tidak dipakai untuk memilih palet “terbaik”. Ia hanya memberi
variasi di antara set yang constraint-valid. Taste setiap varian tetap belum
diuji manusia.
