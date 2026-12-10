// Fotografa cada slide no estado final (#deck.still). Uso: node build/previa.cjs <deck.html> <pasta> [n1,n2|all] [escala]
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const [IN, OUT, LIST, SCALE] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: Number(SCALE || 1) });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const url = 'file://' + path.resolve(IN);
  await p.goto(url + '#1', { waitUntil: 'networkidle' });
  const total = await p.evaluate(() => document.querySelectorAll('#deck .slide').length);
  const want = LIST && LIST !== 'all' ? LIST.split(',').map(Number) : [...Array(total)].map((_, i) => i + 1);
  for (const n of want) {
    await p.goto(url + '?n=' + n + '#' + n, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => { document.getElementById('deck').classList.add('still'); document.getElementById('hud').style.visibility = 'hidden'; });
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(OUT, `s${String(n).padStart(2, '0')}.png`) });
  }
  console.log('ok', want.length, 'de', total, errs.length ? 'ERROS: ' + errs.slice(0, 5).join(' | ') : 'sem erros');
  await b.close();
})();
