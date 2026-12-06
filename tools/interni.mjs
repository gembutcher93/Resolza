// Foto degli interni per il confronto prima/dopo (docs/interni/).
// Uso:  node tools/interni.mjs prima   → docs/interni/<locale>-prima.png (prima delle modifiche)
//       node tools/interni.mjs dopo    → docs/interni/<locale>-dopo.png e <locale>.png con prima e dopo affiancati
import { chromium } from 'playwright';
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'docs', 'interni'), MODE = process.argv[2] || 'dopo';
mkdirSync(OUT, { recursive: true });
// i sei locali del confronto: [file, nome del luogo nei dati]
const LOCALI = [['bar', 'Jolly bar'], ['ristorante', 'Trattoria Le 2 Lanterne'], ['negozio', 'Manunta Sport Calzature'], ['armeria', 'Armeria'], ['agenzia-funebre', 'Agenzia Funebre Ozierese'], ['ufficio', 'Poste Italiane']];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
pg.on('pageerror', e => console.log('ERRORE', e.message));
await pg.goto('http://127.0.0.1:' + srv.address().port + '/'); await pg.waitForTimeout(2000);
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} document.getElementById('boot').click(); }); await pg.waitForTimeout(300);
await pg.evaluate(() => { endIntro(false); hideMenu(); player.name = 'Test'; player.inv = {}; beginGame(3); setZoom(1); });
await pg.waitForTimeout(1500);
for (const [k, n] of LOCALI) {
  const r = await pg.evaluate(n => { if (INT) exitInterior(); while (dlgOpen) nextLine(); const p = POIS.find(p => p.n === n); if (!p) return 'manca ' + n;
    p.int = null; const I = makeShopInterior(p); enterInterior(I, { x: p.x, y: p.y }); while (dlgOpen) nextLine(); $('district').style.opacity = 0; return I.name + ' ' + I.w + '×' + I.h; }, n);
  await pg.waitForTimeout(1200); await pg.screenshot({ path: join(OUT, k + '-' + MODE + '.png') }); console.log(k, r);
}
// affiancati: prima a sinistra, dopo a destra
if (MODE === 'dopo') for (const [k] of LOCALI) {
  const a = join(OUT, k + '-prima.png'), d = join(OUT, k + '-dopo.png'); if (!existsSync(a)) continue;
  const u = f => 'data:image/png;base64,' + readFileSync(f).toString('base64');
  const p2 = await b.newPage({ viewport: { width: 860, height: 960 } });
  await p2.setContent(`<body style="margin:0;background:#111;font:700 22px sans-serif;color:#f2b632;display:flex;gap:12px;padding:12px">
    <div><div style="margin-bottom:8px">Prima (0.27)</div><img src="${u(a)}" style="width:412px"></div><div><div style="margin-bottom:8px">Dopo (0.28)</div><img src="${u(d)}" style="width:412px"></div></body>`);
  await p2.waitForTimeout(300); await p2.screenshot({ path: join(OUT, k + '.png'), fullPage: true }); await p2.close();
}
await b.close(); srv.close();
