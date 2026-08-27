
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const a of ['K','P','E']) {
    const p = await b.newPage({ viewport: { width:1440, height:900 } });
    await p.goto('file://' + process.cwd() + '/runs/' + a + '/index.html', { waitUntil:'domcontentloaded' });
    await p.waitForTimeout(500);
    out[a] = await p.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll('body *')) {
        const t = [...el.childNodes].some(n => n.nodeType===3 && n.textContent.trim().length>1);
        if (!t) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom > 900.5 && r.height < 600) bad.push({ tag: el.tagName, teks: el.textContent.trim().slice(0,40), bottom: Math.round(r.bottom) });
        if (r.right > 1440.5 || r.left < -0.5) bad.push({ tag: el.tagName, teks: el.textContent.trim().slice(0,40), right: Math.round(r.right), left: Math.round(r.left) });
      }
      return { lebarGulir: document.documentElement.scrollWidth, tinggiGulir: document.documentElement.scrollHeight, cacat: bad };
    });
    await p.close();
  }
  await b.close();
  console.log(JSON.stringify(out, null, 1));
})();
