// Grava o vídeo plano B (slides 12 a 15, com as telas animadas). Uso: node build/video.cjs <deck.html> <pasta-saida>
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const [IN, OUT] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, recordVideo: { dir: OUT, size: { width: 1600, height: 900 } } });
  const p = await ctx.newPage();
  await p.goto('file://' + path.resolve(IN) + '#12', { waitUntil: 'load' });
  await p.evaluate(() => { document.fonts.ready; document.getElementById('hud').style.visibility = 'hidden'; });
  await p.waitForTimeout(5000);
  for (const ms of [11000, 27000, 10000]) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(ms); }
  const v = p.video(); await ctx.close(); await b.close();
  const src = await v.path();
  fs.renameSync(src, path.join(OUT, 'demonstracao-animada.webm'));
  console.log('ok', (fs.statSync(path.join(OUT, 'demonstracao-animada.webm')).size / 1048576).toFixed(1), 'MB');
})();
