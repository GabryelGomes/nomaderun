// Exporta quadros das telas animadas (corrida, resumo, feed) para virar GIF. Uso: node build/gifs.cjs <deck.html> <pasta>
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const [IN, OUT] = process.argv.slice(2);
const TELAS = [['corrida', 14, '.phone.xl', 80], ['resumo', 13, '.phone:has([data-live=resumo])', 50], ['feed', 15, '.phone:has([data-live=feed])', 45]];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 });
  const url = 'file://' + path.resolve(IN);
  for (const [nome, n, sel, N] of TELAS) {
    const dir = path.join(OUT, nome); fs.mkdirSync(dir, { recursive: true });
    await p.goto(url + '?g=' + nome + '#' + n, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1500);
    for (let i = 0; i < N; i++) {
      await p.evaluate(v => { window.__P = v; }, i / N);
      await p.waitForTimeout(90);
      await p.locator(sel).first().screenshot({ path: path.join(dir, String(i).padStart(3, '0') + '.png'), omitBackground: false });
    }
  }
  await b.close();
  console.log('ok');
})();
