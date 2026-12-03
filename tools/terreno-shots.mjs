// Screenshot di terreno, alberi, mappa grande e Oschiri + tempi di caricamento su un telefono simulato (CPU 4× più lenta).
// Uso:  node tools/build.mjs && node tools/terreno-shots.mjs <prefisso>   → tools/shots/<prefisso>-*.png
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), PRE = process.argv[2] || 'ora';
const OUT = join(ROOT, 'tools', 'shots'); mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  if (!f.startsWith(ROOT)) throw 0; const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const BASE = 'http://127.0.0.1:' + srv.address().port + '/';
const b = await chromium.launch(), errs = [];
const pg = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
pg.on('pageerror', e => errs.push(e.message));
const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await pg.goto(BASE + '?nointro');
const nav = await pg.evaluate(() => Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd));
await pg.waitForTimeout(1500);
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} document.getElementById('boot')?.click(); });
await pg.waitForTimeout(300);
// tempo per avere tutto il terreno e gli alberi intorno al giocatore, in campagna
const ready = () => pg.evaluate(() => new Promise(r => { const t0 = performance.now(); const f = () => { if (!groundQueue.length && !groundJob && performance.now() - t0 > 300) r(Math.round(performance.now() - t0)); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
await pg.evaluate(() => { endIntro(false); hideMenu(); player.name = 'Test'; player.inv = {}; beginGame(3); });
await pg.evaluate(() => { player.x = 278000; player.y = 240000; cam.x = player.x; cam.y = player.y; });
const tCampagna = await ready();
const fps = await pg.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; player.x += 6; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(Math.round(n / 3)); }; requestAnimationFrame(f); }));
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
const go = async (n, x, y, z) => { await pg.evaluate(([x, y, z]) => { player.x = x; player.y = y; cam.x = x; cam.y = y; userZoom = z || 1; }, [x, y, z]); await ready(); await pg.waitForTimeout(600); await pg.screenshot({ path: join(OUT, PRE + '-' + n + '.png') }); };
await go('campagna', 278000, 240000);
await go('campagna-lontano', 278000, 240000, 0.55);
await go('sughere', 314000, 243000);
await go('macchia', 283000, 255000, 0.7);
const lago = await pg.evaluate(() => { for (let r = 0; r < 9000; r += 200) for (let a = 0; a < 6.28; a += .3) { const x = 341430 + Math.cos(a) * r, y = 73660 + Math.sin(a) * r; if (areaAt(x, y) === 0 && areaAt(x + 300, y) !== 0 && !onRoadAt(x+300,y)) return [x + 150, y]; } return [341430, 73660]; });
await go('lago', lago[0], lago[1], 0.8);
await go('oschiri', 387000, 105500, 0.7);
const map = async (n, x, y, s) => { await pg.evaluate(([x, y, s]) => { toggleBig(); bv.cx = x; bv.cy = y; bv.s = bW / s; bigClamp(); }, [x, y, s]); await pg.waitForTimeout(700);
  await pg.screenshot({ path: join(OUT, PRE + '-mappa-' + n + '.png') }); await pg.evaluate(() => toggleBig()); };
await map('ozieri', 295000, 245000, 30000);
await map('vicino', 285000, 242000, 6000);
await map('oschiri', 360000, 160000, 70000);
console.log(`[${PRE}] DOM pronto ${nav} ms, terreno in campagna pronto in ${tCampagna} ms, FPS in macchina simulata (CPU ×4) ${fps}`);
console.log(errs.length ? 'ERRORI:\n' + errs.join('\n') : 'Nessun errore JS');
await b.close(); srv.close();
