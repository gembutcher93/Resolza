// Controllo strade: una macchina simulata percorre ogni strada carrabile dei nostri dati (fisica vera del gioco, stepCar)
// e segna dove si blocca. Due giri: al centro della strada (la Panda del giocatore) e sulla corsia di destra (il traffico).
// Uso:  node tools/strade.mjs            → riassunto a schermo e elenco in tools/shots/strade.json
//       node tools/strade.mjs --tutte    → stampa anche tutti i punti bloccati
//       node tools/strade.mjs --ozieri   → solo le strade di Ozieri (veloce, la usa lo smoke test)
//       node tools/strade.mjs --edge=N   → passo passo un solo tratto
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'tools', 'shots'); mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  if (!f.startsWith(ROOT)) throw 0; const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 400, height: 820 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('http://127.0.0.1:' + srv.address().port + '/'); await pg.waitForTimeout(2000);
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} document.getElementById('boot')?.click(); });
await pg.waitForTimeout(300);
await pg.evaluate(() => { endIntro(false); hideMenu(); player.name = 'Test'; beginGame(3); paused = true; });
await pg.waitForTimeout(800);

const ONLY = +((process.argv.find(a => a.startsWith('--edge=')) || '').slice(7)) || -1;
const OZ = process.argv.includes('--ozieri');
const res = await pg.evaluate(([ONLY, OZ]) => {
  // la prova gira dentro il gioco: auto vera, collisioni vere, niente traffico né pedoni (contano solo strade, case e ostacoli fissi)
  const saveCars = cars.slice(); cars.length = 0; const savePeds = peds.slice(); peds.length = 0; const saveIn = player.inCar;
  const DT = 1 / 30, SPEED = 140, out = { centro: [], corsia: [] }, TR = []; let nEdges = 0, km = 0;
  function drive(E, off) {
    // percorso: i punti della strada, spostati di 'off' a destra del verso di marcia
    const P = []; for (let k = 0; k < E.n; k++) { const a = Math.max(0, k - 1), bb = Math.min(E.n - 1, k + 1); let dx = E.p[2 * bb] - E.p[2 * a], dy = E.p[2 * bb + 1] - E.p[2 * a + 1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      P.push([E.p[2 * k] - dy * off, E.p[2 * k + 1] + dx * off]); }
    let x = P[0][0], y = P[0][1]; const a0 = Math.atan2(P[1][1] - y, P[1][0] - x);
    // si parte un po' dentro la strada (gli incroci sono spesso tra le case)
    let k = 1; for (let s = 0; s < 60 && carHits(x, y, a0); s += 6) { x += Math.cos(a0) * 6; y += Math.sin(a0) * 6; }
    const c = makeCar(x, y, a0, null); c.ai = 'test'; player.inCar = null; c.lv = -1; c.br = undefined; updLv(c);
    if (carHits(c.x, c.y, c.a)) return { x, y, why: 'partenza', cosa: why(c) };
    let t = 0, best = 0, bestD = 1e9, bestT = 0; const T = E.len / 90 + 6;
    while (t < T) {
      while (k < P.length - 1 && (Math.hypot(P[k][0] - c.x, P[k][1] - c.y) < 34 || ((c.x - P[k][0]) * (P[k][0] - P[k - 1][0]) + (c.y - P[k][1]) * (P[k][1] - P[k - 1][1]) > 0))) k++;
      const tx = P[k][0], ty = P[k][1], d = angDiff(Math.atan2(ty - c.y, tx - c.x), c.a), fs = c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a);
      const tgt = Math.abs(d) > .5 ? 60 : SPEED;
      stepCar(c, { throttle: fs < tgt ? .8 : -.5, steer: clamp(d * 2.5, -1, 1), hand: false }, DT); t += DT;
      if (ONLY >= 0 && Math.round(t * 30) % 15 === 0) TR.push([+t.toFixed(1), Math.round(c.x / PXM), Math.round(c.y / PXM), Math.round(fs), k, P.length, carHits(c.x + Math.cos(c.a) * 5, c.y + Math.sin(c.a) * 5, c.a) ? 'MURO' : '', Math.round(hAt(c.x, c.y)), 'lv' + c.lv, c.br ? 'br pr' + c.br.pr + ' ' + E.cls + ' BV' + Math.round(BV) + ' BU' + Math.round(BU) + ' wh' + Math.round(c.br.wh) + ' lh' + Math.round(c.br.lh) : '']);
      // progressi: un punto in più del percorso, oppure 5 m più vicino al prossimo
      const dd = Math.hypot(tx - c.x, ty - c.y);
      if (k > best || dd < bestD - 50) { best = k; bestD = dd; bestT = t; }
      if (k === P.length - 1 && Math.hypot(tx - c.x, ty - c.y) < 40) return null;
      // bloccata: niente progressi per 3 s → prova in retromarcia un attimo, come farebbe uno vero
      if (t - bestT > 3) { if (!c.rev) { c.rev = 1; for (let i = 0; i < 30; i++) stepCar(c, { throttle: -1, steer: -clamp(d * 2.5, -1, 1), hand: false }, DT); bestT = t; continue; } return { x: c.x, y: c.y, why: 'bloccata', cosa: why(c) }; }
    }
    return { x: c.x, y: c.y, why: 'lenta' };
  }
  // perché è bloccata: cosa tocca il muso della macchina
  function why(c) { const r = new Set(), ca = Math.cos(c.a), sa = Math.sin(c.a); curO = c;
    for (const [u, v] of CARPTS) for (const f of [0, 4, 8]) { const x = c.x + (u + (u > 0 ? f : -f)) * ca - v * sa, y = c.y + (u + (u > 0 ? f : -f)) * sa + v * ca; if (!carBlocked(x, y)) continue;
      if (solidAt(x, y, 1)) r.add(SOLID_HARD ? (porticoAt(x, y) ? 'portico' : 'muro/ostacolo') : 'edificio'); else if (c.br && brBlk(c, x, y, 0)) r.add('ponte'); else if (areaAt(x, y) === 0) r.add('acqua'); else if (forestAt(x, y)) r.add('bosco');
      else { const s = pedAt(x, y); r.add(s && s.cls === 'steps' ? 'scale' : 'altro'); } } curO = null; return [...r].join('+') || 'pendenza/curva'; }
  for (let i = 0; i < EDGES.length; i++) { if (ONLY >= 0 && i !== ONLY) continue; const E = EDGES[i]; if (OZ && !(E.p[0] > 29000 * PXM && E.p[0] < 31600 * PXM && E.p[1] > 24300 * PXM && E.p[1] < 26600 * PXM)) continue; if (!E.drive || E.n < 2 || E.len < 40) continue; nEdges++; km += E.len / PXM / 1000;
    for (const [lab, off] of [['centro', 0], ['corsia', laneOff(E)]]) {
      if (lab === 'corsia' && E.ow) continue;
      const r = drive(E, off); if (r) out[lab].push({ e: i, cls: E.cls, len: Math.round(E.len / PXM), x: Math.round(r.x / PXM), y: Math.round(r.y / PXM), why: r.why, cosa: r.cosa || '', via: streetAt(r.x, r.y) || '' }); } }
  cars.length = 0; cars.push(...saveCars); peds.push(...savePeds); player.inCar = saveIn;
  if (ONLY >= 0) { const E = EDGES[ONLY]; const x = E.p[2] , y = E.p[3]; const fs = grid[gi(Math.floor(x / CS), Math.floor(y / CS))].filter(f => f.L === 2 && Math.hypot(f.p[0] - x, f.p[1] - y) < 600).map(f => f.cls + ' ' + f.name + ' ' + Array.from(f.p).map(v => Math.round(v / PXM)).join(','));
    TR.push(['EDGE', Array.from(E.p).map(v => Math.round(v / PXM)).join(',')], ...fs.map(f => ['ROAD', f])); }
  return { nEdges, km: Math.round(km), out, TR };
}, [ONLY, OZ]);
if (ONLY >= 0) console.log(res.TR.map(r => r.join(' ')).join(String.fromCharCode(10)));
const sum = l => { const by = {}; for (const r of l) by[r.cls] = (by[r.cls] || 0) + 1; return Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '); };
console.log(`Strade carrabili provate: ${res.nEdges} tratti, ${res.km} km`);
console.log(`Bloccate al centro (Panda): ${res.out.centro.length}` + (res.out.centro.length ? ' → ' + sum(res.out.centro) : ''));
console.log(`Bloccate sulla corsia (traffico): ${res.out.corsia.length}` + (res.out.corsia.length ? ' → ' + sum(res.out.corsia) : ''));
const show = process.argv.includes('--tutte') ? res.out.centro.concat(res.out.corsia) : res.out.centro.slice(0, 15);
for (const r of show) console.log(`  ${r.why.padEnd(9)} ${r.cls.padEnd(12)} ${String(r.len).padStart(4)} m  (${r.x}, ${r.y})  ${r.cosa}  ${r.via}`);
if (!OZ && ONLY < 0) writeFileSync(join(OUT, 'strade.json'), JSON.stringify(res, null, 1));
if (errs.length) console.log('ERRORI JS:\n' + errs.join('\n'));
await b.close(); srv.close();
