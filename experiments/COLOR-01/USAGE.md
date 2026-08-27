# Memakai palet tema otomatis

Muat token fallback lalu runtime di `<head>`:

```html
<html data-color-theme="grove">
<head>
  <link rel="stylesheet" href="palette.css">
  <script src="palette-themes.js"></script>
</head>
```

Tema yang tersedia: `mineral`, `grove`, `tide`, `orchid`. Tanpa query lain,
runtime memilih satu dari tiga varian secara acak dan mempertahankannya selama
browser session tersebut.

## URL

```text
?theme=tide
?theme=tide&palette=tide-2
?theme=tide&paletteSeed=campaign-2026
```

- `theme` memilih keluarga warna;
- `palette` memilih varian persis;
- `paletteSeed` memilih varian secara deterministik dan dapat direproduksi.

Untuk A/B test atau screenshot berpasangan, gunakan `theme` dan `paletteSeed`
yang sama pada kedua lengan. Jangan memakai random bebas per lengan.

## JavaScript

```js
WorkalignColor.apply('orchid', { persist: true });
WorkalignColor.apply('tide', { seed: 'launch-42' });
WorkalignColor.randomize('grove');
WorkalignColor.current();
```

Perubahan memicu event:

```js
window.addEventListener('workaligncolorchange', (event) => {
  console.log(event.detail.theme, event.detail.palette, event.detail.tokens);
});
```

Runtime menulis `data-color-theme-active` dan `data-color-palette-active` pada
elemen `<html>` untuk audit dan integrasi UI.
