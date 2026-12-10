/**
 * Capturas e vídeo do app (modo demonstração, sem rede) para a apresentação de defesa.
 * O mapa-base online não carrega nesta máquina: o pedido do estilo é atendido com estilo-mapa.json (mapa real do
 * entorno do Parque Flamboyant, OpenStreetMap via Overture Maps), no lugar do fundo liso das capturas de QA.
 * Uso: node capturar.cjs <dist-web> <saida> [fotos|video|tudo]
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PW || 'playwright');
const { serve } = require(path.resolve(__dirname, '../../../../apps/mobile/e2e-web/serve.cjs'));

const [DIST, OUT, MODE = 'tudo'] = process.argv.slice(2);
const PORT = 8231;
const BASE = `http://127.0.0.1:${PORT}`;
const STYLE = fs.readFileSync(path.join(__dirname, 'estilo-mapa.json'), 'utf8');
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
fs.mkdirSync(OUT, { recursive: true });

async function context(browser, opts) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo',
    permissions: ['geolocation'], geolocation: { latitude: -16.7097, longitude: -49.2388 }, ...opts,
  });
  await ctx.route((u) => !u.toString().startsWith(BASE), (r) => {
    if (/\/styles\//.test(r.request().url())) return r.fulfill({ status: 200, contentType: 'application/json', body: STYLE });
    return r.abort();
  });
  return ctx;
}
const sel = (t) => `[data-testid="${t}"]`;

async function fotos(browser) {
  const ctx = await context(browser, { deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await ctx.clock.setFixedTime(new Date('2026-10-23T09:00:00-03:00'));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('  pageerror', e.message.slice(0, 120)));
  const shot = async (n) => { await page.waitForTimeout(900); await page.screenshot({ path: path.join(OUT, `${n}.png`) }); console.log('  foto', n); };
  const id = (t) => page.locator(sel(t)).first();
  const estado = async (rota, nome, passos = [], espera = 3500) => {
    await page.goto(`${BASE}${rota}${rota.includes('?') ? '&' : '?'}cenario=cheio`, { waitUntil: 'load' });
    await page.waitForSelector('[data-testid^="tela-"]', { timeout: 15000 }).catch(() => {});
    for (const p of passos) { await page.locator(p.endsWith('*') ? `[data-testid^="${p.slice(0, -1)}"]` : sel(p)).first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500); }
    await page.waitForTimeout(espera);
    await shot(nome);
  };
  await estado('/', 'mapa', [], 6000);
  await estado('/corrida', 'nova-corrida');
  await estado('/resumo?id=demo-corrida-1', 'resumo', [], 5000);
  await estado('/arena', 'arena', ['arena-ajuda-fechar']);
  await estado('/clube', 'clube');
  await estado('/perfil', 'voce');
  // primeira abertura (sem relógio fixo para as animações de entrada terminarem)
  const ctx2 = await context(browser, { deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const p2 = await ctx2.newPage();
  const id2 = (t) => p2.locator(sel(t)).first();
  const shot2 = async (n, w = 1200) => { await p2.waitForTimeout(w); await p2.screenshot({ path: path.join(OUT, `${n}.png`) }); console.log('  foto', n); };
  await p2.goto(`${BASE}/?cenario=primeira-abertura`, { waitUntil: 'load' });
  await id2('tela-boas-vindas').waitFor({ timeout: 30000 });
  await shot2('boas-vindas', 2000);
  await id2('boas-vindas-comecar').click();
  await p2.locator(`${sel('tela-cidade')}, ${sel('tela-onboarding-times')}`).first().waitFor({ timeout: 30000 });
  if (await p2.locator(sel('tela-cidade')).count()) { await shot2('cidade', 2500); await id2('onboarding-cidade-continuar').waitFor({ timeout: 10000 }); await id2('onboarding-cidade-continuar').click(); }
  await id2('onboarding-times-volt').waitFor({ timeout: 15000 });
  await shot2('times');
  await id2('onboarding-times-volt').click();
  await shot2('time-volt');
  await id2('onboarding-entrar-time').click();
  await id2('onboarding-confirmacao-continuar').waitFor({ timeout: 15000 });
  await shot2('cerimonia', 2500);
  await id2('onboarding-confirmacao-continuar').click();
  await id2('tela-cadastro').waitFor({ timeout: 15000 });
  await id2('cadastro-email').fill('ana@exemplo.com');
  await id2('cadastro-senha').fill('Corre@2026x');
  await id2('cadastro-usuario').fill('ana_corre');
  await id2('cadastro-nascimento').fill('15/05/2000');
  await id2('cadastro-aceite').click();
  await id2('cadastro-botao').click();
  await id2('onboarding-localizacao-permitir').waitFor({ timeout: 30000 });
  await id2('onboarding-localizacao-permitir').click();
  await id2('mapa-status').waitFor({ timeout: 30000 });
  await shot2('mapa-boas-vindas', 5000);
  await id2('mapa-missao-boas-vindas').click();
  await id2('corrida-sinal-simulacao').click();
  await id2('corrida-comecar').click();
  await id2('corrida-encerrar').waitFor({ timeout: 20000 });
  await p2.waitForTimeout(Number(process.env.SIM_MS || 45000));
  await shot2('corrida', 500);
  const box = await id2('corrida-encerrar').boundingBox();
  await p2.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p2.mouse.down(); await p2.waitForTimeout(1600); await p2.mouse.up();
  await id2('resumo-recompensas').waitFor({ timeout: 15000 });
  await shot2('resumo-corrida', 3000);
  await ctx.close(); await ctx2.close();
}

async function video(browser) {
  const dir = path.join(OUT, 'video-bruto');
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await context(browser, { deviceScaleFactor: 2, recordVideo: { dir, size: { width: 780, height: 1688 } } });
  const page = await ctx.newPage();
  const id = (t) => page.locator(sel(t)).first();
  const pausa = (ms) => page.waitForTimeout(ms);
  const t0 = Date.now();
  const marca = (m) => console.log(`  ${((Date.now() - t0) / 1000).toFixed(1)} s · ${m}`);
  await page.goto(`${BASE}/?cenario=primeira-abertura`, { waitUntil: 'load' });
  await id('tela-boas-vindas').waitFor({ timeout: 30000 }); marca('boas-vindas'); await pausa(3000);
  await id('boas-vindas-comecar').click();
  await page.locator(`${sel('tela-cidade')}, ${sel('tela-onboarding-times')}`).first().waitFor({ timeout: 30000 });
  if (await page.locator(sel('tela-cidade')).count()) { marca('cidade'); await id('onboarding-cidade-continuar').waitFor({ timeout: 10000 }); await pausa(1200); await id('onboarding-cidade-continuar').click(); }
  await id('onboarding-times-volt').waitFor({ timeout: 15000 }); marca('times'); await pausa(2200);
  await id('onboarding-times-volt').click(); await pausa(2600);
  await id('onboarding-entrar-time').click();
  await id('onboarding-confirmacao-continuar').waitFor({ timeout: 15000 }); marca('cerimônia'); await pausa(4200);
  await id('onboarding-confirmacao-continuar').click();
  await id('tela-cadastro').waitFor({ timeout: 15000 }); marca('cadastro'); await pausa(800);
  await id('cadastro-email').pressSequentially('ana@exemplo.com', { delay: 20 });
  await id('cadastro-senha').fill('Corre@2026x');
  await id('cadastro-usuario').pressSequentially('ana_corre', { delay: 20 });
  await id('cadastro-nascimento').fill('15/05/2000');
  await id('cadastro-aceite').click(); await pausa(500);
  await id('cadastro-botao').click();
  await id('onboarding-localizacao-permitir').waitFor({ timeout: 30000 }); await pausa(1200);
  await id('onboarding-localizacao-permitir').click();
  await id('mapa-status').waitFor({ timeout: 30000 }); marca('mapa'); await pausa(5000);
  await id('mapa-missao-boas-vindas').click();
  await id('corrida-sinal-simulacao').waitFor({ timeout: 15000 }); marca('nova corrida'); await pausa(1800);
  await id('corrida-sinal-simulacao').click(); await pausa(800);
  await id('corrida-comecar').click();
  await id('corrida-encerrar').waitFor({ timeout: 20000 }); marca('corrida'); await pausa(Number(process.env.SIM_MS || 16000));
  const box = await id('corrida-encerrar').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down(); await pausa(1700); await page.mouse.up();
  await id('resumo-recompensas').waitFor({ timeout: 15000 }); marca('resumo'); await pausa(4500);
  await page.mouse.move(195, 600);
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 260); await pausa(700); }
  await pausa(1500);
  await id('resumo-concluir').click().catch(() => {});
  await pausa(2500);
  await id('aba-arena').click(); marca('arena');
  await id('arena-ajuda').waitFor({ timeout: 10000 }).catch(() => {}); await pausa(2500);
  await id('arena-ajuda-fechar').click().catch(() => {}); await pausa(3500);
  await id('aba-clube').click(); marca('clube'); await pausa(4500);
  marca('fim');
  const v = page.video();
  await ctx.close();
  fs.copyFileSync(await v.path(), path.join(OUT, 'demo-bruto.webm'));
}

(async () => {
  const server = await serve(path.resolve(DIST), PORT);
  const browser = await chromium.launch({ args: ARGS });
  try {
    if (MODE !== 'video') await fotos(browser);
    if (MODE !== 'fotos') await video(browser);
  } finally { await browser.close(); server.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
