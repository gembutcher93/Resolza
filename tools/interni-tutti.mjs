// Tutti gli interni generati di Ozieri: li crea, li controlla (genCheck in src/interni.js) e fa il foglio con le miniature.
// Uso:  node tools/interni-tutti.mjs        → docs/interni/tutti.png (nome sotto ogni interno, in rosso i problemi) ed elenco a schermo
// Esce con codice 1 se un interno ha problemi.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'docs', 'interni');
mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 412, height: 915 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('http://127.0.0.1:' + srv.address().port + '/'); await pg.waitForTimeout(2000);
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} document.getElementById('boot').click(); }); await pg.waitForTimeout(300);
await pg.evaluate(() => { endIntro(false); hideMenu(); player.name = 'Test'; beginGame(3); }); await pg.waitForTimeout(800);
const res = await pg.evaluate(() => {
  const oz = p => p.x > 29800 * PXM && p.x < 31200 * PXM && p.y > 24800 * PXM && p.y < 26000 * PXM, L = [];
  for (const p of POIS) { if (!oz(p) || !enterable(p)) continue; p.int = null; let I; try { I = makeShopInterior(p); } catch (e) { L.push({ n: p.n, err: e.message }); continue; }
    if (!I.gen) continue; L.push({ n: I.name, k: I.kind, I, probs: genCheck(I) }); p.int = null; }
  L.sort((a, b) => (a.k || '').localeCompare(b.k || '') || a.n.localeCompare(b.n));
  // foglio: celle da 200×236, 10 colonne
  const CW = 200, CH = 236, COLS = 10, rows = Math.ceil(L.length / COLS), c = document.createElement('canvas'); c.width = COLS * CW; c.height = rows * CH + 40; const g = c.getContext('2d');
  g.fillStyle = '#16181c'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#f2b632'; g.font = '800 22px sans-serif'; g.textBaseline = 'middle';
  g.fillText('FURO ' + VERSIONE + ' – tutti gli interni generati di Ozieri (' + L.length + ')   ·   arancio = personale, azzurro = clienti, verde = servizi', 12, 20);
  L.forEach((e, i) => { const x0 = (i % COLS) * CW, y0 = 40 + ((i / COLS) | 0) * CH; g.fillStyle = e.probs && e.probs.length ? '#3a1a1a' : '#202328'; g.fillRect(x0 + 3, y0 + 3, CW - 6, CH - 6);
    if (e.I) { const I = e.I, s = Math.min(188 / (I.w + 2 * IPAD), 190 / (I.h + 2 * IPAD)), ox = x0 + CW / 2 - (I.w + 2 * IPAD) * s / 2, oy = y0 + 6;
      g.drawImage(I.img, ox, oy, (I.w + 2 * IPAD) * s, (I.h + 2 * IPAD) * s); const T = (u, v) => [ox + (u + IPAD) * s, oy + (v + IPAD) * s];
      for (const n of I.npcs) { const [x, y] = T(n.x, n.y); g.fillStyle = n.seated ? '#6fb7ff' : '#ff9a2e'; g.strokeStyle = '#000'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, Math.max(2.5, 6 * s), 0, 6.283); g.fill(); g.stroke(); }
      for (const v of I.svc) { const [x, y] = T(v.x, v.y); g.strokeStyle = '#7be38f'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, Math.max(3, 9 * s), 0, 6.283); g.stroke(); } }
    g.fillStyle = '#fff'; g.font = '700 12px sans-serif'; g.textAlign = 'center'; g.fillText(e.n.slice(0, 30), x0 + CW / 2, y0 + 204);
    g.fillStyle = e.probs && e.probs.length || e.err ? '#ff6b5e' : '#9aa0a8'; g.font = '600 10px sans-serif'; g.fillText(e.err ? 'ERRORE ' + e.err : e.probs.length ? e.probs.join(', ').slice(0, 40) : e.k, x0 + CW / 2, y0 + 221); g.textAlign = 'left'; });
  return { png: c.toDataURL('image/png'), list: L.map(e => ({ n: e.n, k: e.k, probs: e.probs || [], err: e.err })) };
});
writeFileSync(join(OUT, 'tutti.png'), Buffer.from(res.png.split(',')[1], 'base64'));
const bad = res.list.filter(e => e.err || e.probs.length), tipi = {};
for (const e of res.list) tipi[e.k] = (tipi[e.k] || 0) + 1;
for (const e of bad) console.log('  ' + e.n + ' [' + e.k + ']: ' + (e.err || e.probs.join(', ')));
console.log((bad.length ? 'FAIL ' + bad.length + ' interni con problemi' : 'ok nessun problema') + ' — ' + res.list.length + ' interni: ' + Object.entries(tipi).map(([k, v]) => k + ' ' + v).join(', '));
console.log(errs.length ? 'ERRORI JS: ' + errs.join(' | ') : 'Nessun errore JS');
console.log('foglio: docs/interni/tutti.png');
await b.close(); srv.close(); process.exit(bad.length || errs.length ? 1 : 0);
