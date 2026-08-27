// WHEEL-PROBE: apakah halaman digerakkan roda (virtual scroll), bukan scrollY?
//
// Kenapa ada: 21hrs.space punya maxScroll 4 — sapuan scroll kami tidak punya
// apa-apa untuk dikatakan. Tapi "tidak bergulir" punya dua makna yang berbeda
// nasib: (a) halaman statis, (b) halaman membajak roda dan menggulir DUNIA
// VIRTUAL sementara window.scrollY diam. Sapuan kami mengendalikan scrollY,
// jadi (b) tak terlihat olehnya menurut konstruksi.
//
// Probe ini memisahkan keduanya secara mekanis: potret -> kirim N kejadian
// wheel -> potret lagi. Kalau piksel berubah sementara scrollY diam, itu (b).
// Dua potret per tahap supaya perubahan-karena-waktu (F137) bisa dikurangkan:
// pasangan dalam-tahap adalah lantai deraunya.
//
// Pemakaian: node wheel-probe.js <url> <outdir> [nWheel=12] [deltaY=600]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const [, , url, outdir, nArg, dArg] = process.argv;
if (!url || !outdir) {
  console.error('Pemakaian: node wheel-probe.js <url> <outdir> [nWheel] [deltaY]');
  process.exit(1);
}
const N = +(nArg || 12);
const DY = +(dArg || 600);
fs.mkdirSync(outdir, { recursive: true });

const ae = (a, b) => {
  try {
    execFileSync('compare', ['-metric', 'AE', a, b, 'null:'], { stdio: 'pipe' });
    return 0;
  } catch (e) {
    return parseFloat(e.stderr.toString()) || NaN;
  }
};

(async () => {
  const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const pg = await br.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await pg.waitForTimeout(4000);

  const shot = async (nm) => {
    const p = path.join(outdir, nm);
    await pg.screenshot({ path: p });
    return p;
  };
  const state = async () => pg.evaluate(() => ({ y: window.scrollY, x: window.scrollX }));

  const a1 = await shot('pra-1.png');
  await pg.waitForTimeout(800);
  const a2 = await shot('pra-2.png');
  const s0 = await state();

  for (let i = 0; i < N; i++) {
    await pg.mouse.wheel(0, DY);
    await pg.waitForTimeout(250);
  }
  await pg.waitForTimeout(1200);

  const b1 = await shot('pasca-1.png');
  await pg.waitForTimeout(800);
  const b2 = await shot('pasca-2.png');
  const s1 = await state();
  await br.close();

  const lantai = Math.max(ae(a1, a2), ae(b1, b2));
  const efek = ae(a2, b1);
  const out = {
    url, nWheel: N, deltaY: DY,
    scrollY: { pra: s0.y, pasca: s1.y },
    aePx: { lantaiDalamTahap: lantai, praVsPasca: efek },
    vonis: efek > 3 * Math.max(lantai, 1) && Math.abs(s1.y - s0.y) < 8
      ? 'DIGERAKKAN-RODA: piksel berubah jauh di atas lantai sementara scrollY diam'
      : Math.abs(s1.y - s0.y) >= 8
        ? 'scrollY ikut bergerak — halaman gulir biasa'
        : 'tidak ada bukti gerak-roda di atas lantai derau',
  };
  fs.writeFileSync(path.join(outdir, 'wheel-probe.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
})();
