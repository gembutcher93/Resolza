// Confronto "prima / dopo" di un lavoro che non deve cambiare niente nel gioco (es. lo spostamento degli oggetti dal codice ai dati).
// Uso:  node tools/confronto.mjs prima   → tools/shots/confronto/<punto>-prima.png
//       node tools/confronto.mjs dopo    → …-dopo.png e la differenza in pixel per ogni punto (esce con 1 se un punto cambia)
// Mappa ferma: niente macchine, pedoni e animali, tempo fermo, giocatore lontano.
import { chromium } from 'playwright';
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'tools', 'shots', 'confronto'), MODE = process.argv[2] || 'dopo';
mkdirSync(OUT, { recursive: true });
const PUNTI = [['sbarra-rai', 30478, 25745, 1], ['parcheggio-ospedale', 30540, 25805, .6], ['piazzetta-ospedale', 30385, 25745, 1], ['cantaro', 30170, 25300, .5], ['cantareddu', 30405, 25372, .6],
  ['stazione', 24658, 22620, .7], ['hangar', 28965, 22670, .5], ['garibaldi', 30330, 25230, .7], ['studio', 30487, 25375, 1], ['aviosuperficie', 20750, 22500, .3], ['portici', 30300, 25212, 1],
  ['oschiri', 39468, 11078, .6], ['ponte-manunta', 30271, 25370, 1.2], ['ospedale', 30420, 25640, .5]];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 400, height: 700 } }), errs = [];
pg.on('pageerror', e => errs.push(e.message));
await pg.goto('http://127.0.0.1:' + srv.address().port + '/'); await pg.waitForTimeout(2000);
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} document.getElementById('boot').click(); }); await pg.waitForTimeout(300);
await pg.evaluate(() => { endIntro(false); hideMenu(); player.name = 'T'; beginGame(6); while (dlgOpen) nextLine(); document.querySelectorAll('body>*:not(#game)').forEach(e => e.style.visibility = 'hidden'); });
await pg.waitForTimeout(1500);
let bad = 0;
for (const [n, x, y, z] of PUNTI) {
  await pg.evaluate(([x, y, z]) => { paused = true; if (!window.__pend && typeof PENDENZA !== 'undefined') { PENDENZA.vie = 0; CAMT.k = 0; CAMT.ox = 0; CAMT.oy = 0; } cars.length = 0; peds.length = 0; if (typeof animals !== 'undefined') animals.length = 0; foes.length = 0; time = 0; player.x = -1e7; player.y = -1e7;
    cam.x = x * PXM; cam.y = y * PXM; cam.z = z; }, [x, y, z]);
  await pg.waitForTimeout(1600);
  const f = join(OUT, n + '-' + MODE + '.png'); await pg.screenshot({ path: f });
  if (MODE === 'dopo') { const a = join(OUT, n + '-prima.png'); if (!existsSync(a)) { console.log(n, 'manca la foto prima'); continue; }
    const d = await pg.evaluate(async ([A, B]) => { const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
      const [ia, ib] = await Promise.all([load(A), load(B)]), c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height; const g = c.getContext('2d');
      g.drawImage(ia, 0, 0); const da = g.getImageData(0, 0, c.width, c.height).data; g.drawImage(ib, 0, 0); const db = g.getImageData(0, 0, c.width, c.height).data;
      let n = 0; for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 30) n++; return n / (da.length / 4) * 100; },
      [readFileSync(a).toString('base64'), readFileSync(f).toString('base64')]);
    const ok = d < .5; if (!ok) bad++; console.log((ok ? 'ok   ' : 'DIVERSO ') + n + ': ' + d.toFixed(2) + '% di pixel diversi'); }
  else console.log('foto', n);
}
console.log(errs.length ? 'ERRORI JS: ' + errs.join(' | ') : 'Nessun errore JS');
await b.close(); srv.close(); process.exit(bad || errs.length ? 1 : 0);
