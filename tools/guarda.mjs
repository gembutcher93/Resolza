// Foto veloce di un punto della mappa (per controllare a occhio).
// Uso:  node tools/guarda.mjs <x_m> <y_m> [zoom] [nome] ["codice JS da eseguire prima"]   → tools/shots/guarda-<nome>.png
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'tools', 'shots');
mkdirSync(OUT, { recursive: true });
const [x, y, z = '1', nome = 'punto', code = ''] = process.argv.slice(2);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
pg.on('pageerror', e => console.log('ERRORE', e.message));
await pg.goto('http://127.0.0.1:' + srv.address().port + '/'); await pg.waitForTimeout(2000);
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} document.getElementById('boot').click(); }); await pg.waitForTimeout(300);
await pg.evaluate(() => { endIntro(false); hideMenu(); player.name = 'Test'; beginGame(3); });
await pg.waitForTimeout(1200);
const r = await pg.evaluate(async ([x, y, z, code]) => { while (dlgOpen) nextLine(); player.x = x * PXM; player.y = y * PXM; cam.x = player.x; cam.y = player.y; setZoom(z); if (z < .5) { cam.z = z; userZoom = z / (baseZ * 1.75); }
  let out = ''; if (code) out = String(await eval(code)); while (dlgOpen) nextLine(); return out; }, [+x, +y, +z, code]);
if (r) console.log(r);
await pg.waitForTimeout(+(process.env.ATTESA||1500)); await pg.screenshot({ path: join(OUT, 'guarda-' + nome + '.png') });
await b.close(); srv.close();
