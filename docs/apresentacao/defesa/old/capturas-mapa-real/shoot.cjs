// Fotografa cada slide de um deck HTML (palco 1600×900) via #n. Uso: node shoot.cjs <deck.html> <pasta-saida> [n1,n2,...] [espera-ms]
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require(process.env.PW || 'playwright');
const [IN, OUT, LIST, WAIT] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const url = 'file://' + path.resolve(IN);
  await p.goto(url + '#1', { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const total = await p.evaluate(() => document.querySelectorAll('#deck .slide').length);
  const want = LIST && LIST !== 'all' ? LIST.split(',').map(Number) : [...Array(total)].map((_, i) => i + 1);
  for (const n of want) {
    await p.goto(url + '?n=' + n + '#' + n, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(Number(WAIT || 2600));
    await p.screenshot({ path: path.join(OUT, `s${String(n).padStart(2, '0')}.png`) });
  }
  console.log('ok', want.length, 'de', total, errs.length ? 'ERROS: ' + errs.slice(0, 5).join(' | ') : 'sem erros');
  await b.close();
})();
