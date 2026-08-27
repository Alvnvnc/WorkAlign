# Workalign — aturan untuk agent (opencode dan lainnya)

**WAJIB sebelum membangun atau menilai halaman: baca dan patuhi `ATURAN-HARNESS.md`** (akar repo — sumber tunggal hukum harness).

Inti yang tidak bisa ditawar:
1. Artefak hero belum selesai sebelum `node experiments/tools/vet.js <artefak> <dir>/vet` keluar kode 0 dan vonisnya segar (sha cocok — periksa murah: `python3 experiments/tools/vet-check.py <artefak>`).
2. Ambang selalu **dibaca** dari `experiments/TASTE-01/gate-g6-v3.json` dan `experiments/REF-01/replicate-guard.json`, tidak pernah disalin (F169).
3. **Lolos gerbang ≠ bagus.** Klaim taste/mutu/expert BELUM TERUJI (F216, F218, F220); gerbang dilarang dipakai memilih best-of-n. Pemilihnya manusia, sampai JUDGE-02 selesai.
4. Dilarang menyunting berkas gerbang/ambang/instrumen dari dalam loop, dan dilarang mengubah flag tangkapan per-situs (F219).
5. Setiap angka dilaporkan bersama sumber berkas dan lantai deraunya.

Protokol loop lengkap: `experiments/LOOP-PROTOCOL.md`. Riwayat bukti: `experiments/FINDINGS-INDEX.md`. Jurnal wajib: berkas baru bernomor di `halusinasi/` tiap memulai hal baru.
