// Collaudo dell'editor della mappa (giro completo, come lo fa Gem):
// 1. nell'editor accorcia una scalinata, aggiunge un muretto, sposta la porta del Piz Stop (foto dell'editor);
// 2. "Prova nel gioco": il gioco con le bozze del telefono le ha tutte, e non salva niente;
// 3. esporta il pacchetto zip (correzioni.json + foto prima/dopo) → docs/editor/collaudo.zip;
// 4. riapplica: mette correzioni.json in data/, ricostruisce, controlla nel gioco normale; poi rimette data/correzioni.json com'era.
// Uso:  node tools/editor-collaudo.mjs
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), SHOTS = join(ROOT, 'tools', 'shots'), DOC = join(ROOT, 'docs', 'editor');
mkdirSync(SHOTS, { recursive: true }); mkdirSync(DOC, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const BASE = 'http://127.0.0.1:' + srv.address().port + '/', b = await chromium.launch(), errs = [];
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, acceptDownloads: true });
const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push('editor: ' + e.message));
const out = [], ok = (c, t) => out.push((c ? 'ok ' : 'FAIL ') + t);
// ---- 1. le tre modifiche nell'editor ----
await pg.goto(BASE + 'editor-app.html?x=30405&y=25372&z=1'); await pg.waitForTimeout(2500);
await pg.evaluate(() => { localStorage.removeItem(CORR_KEY); ED.corr = []; });
const r1 = await pg.evaluate(() => {
  // la scalinata: la più vicina al Cantareddu lunga almeno 6 m; si accorcia di un terzo dalla fine (maniglia dell'estremo, nel suo asse)
  let best = null, bd = 1e18; for (const f of ROADS) { if (f.cls !== 'steps' || f.p.length !== 4) continue; const L = Math.hypot(f.p[2] - f.p[0], f.p[3] - f.p[1]) / PXM; if (L < 6) continue;
    const d = (f.p[0] - 30405 * PXM) ** 2 + (f.p[1] - 25372 * PXM) ** 2; if (d < bd) { bd = d; best = f; } }
  ED.sel = { k: 'strada', f: best }; const c = edSelCorr(true), P = c.punti, L0 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]);
  const start = { x: P[1][0], y: P[1][1], orig: P.map(p => p.slice()) }, tx = P[1][0] + (P[0][0] - P[1][0]) / 3, ty = P[1][1] + (P[0][1] - P[1][1]) / 3;
  edDragHandle({ k: 'v', i: 1 }, tx, ty, start); c.commento = 'collaudo: scalinata accorciata'; edChanged();
  const L1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]);
  // il muretto sulla piazza alta
  edNew({ tipo: 'muro', punti: [[30424, 25397], [30432, 25391.5]], stile: 'muretto', ferma: 'tutti', commento: 'collaudo: muretto' });
  // la porta del Piz Stop, spostata sotto la scala dell'aiuola
  const pz = POIS.find(p => p.n === 'Piz Stop'); ED.sel = { k: 'poi', p: pz }; const cp = edSelCorr(true); cp.porta = [30403.5, 25381]; cp.commento = 'collaudo: porta del Piz Stop'; edChanged();
  ED.sel = { k: 'corr', c }; edPanel();
  return { L0, L1, mid: [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], n: ED.corr.length, saved: !!localStorage.getItem(CORR_KEY), stairs: { nome: best.name, a: c.rif.a, b: c.rif.b } }; });
ok(r1.n === 3 && r1.saved, 'tre correzioni fatte e salvate sul telefono');
ok(r1.L1 < r1.L0 * .75, 'scalinata accorciata da ' + r1.L0.toFixed(1) + ' a ' + r1.L1.toFixed(1) + ' m');
await pg.waitForTimeout(600); await pg.screenshot({ path: join(SHOTS, 'editor-collaudo-modifica.png') });
// i livelli di aiuto accesi (muri e collisioni) e il pannello dei livelli
await pg.evaluate(() => { ED.lay.muri = 1; ED.lay.collisioni = 1; ED.lay.livelli = 1; edLayers(); $('edlayers').style.display = 'block'; ED.sel = null; edPanel(); });
await pg.waitForTimeout(900); await pg.screenshot({ path: join(SHOTS, 'editor-livelli.png') });
await pg.evaluate(() => { ED.lay.muri = 0; ED.lay.collisioni = 0; ED.lay.livelli = 0; edLayers(); $('edlayers').style.display = 'none'; });
// "Aggiorna": la pagina si ricarica e i dati sono rifatti con le correzioni
await pg.evaluate(() => $('edref').click()); await pg.waitForTimeout(3000);
const r2 = await pg.evaluate(() => ({ n: ED.corr.length, err: CORR_ERR.length, steps: Object.keys(CORR_IDX.R).length }));
ok(r2.n === 3 && r2.err === 0 && r2.steps === 1, 'dopo Aggiorna le correzioni sono applicate ai dati (' + r2.err + ' non applicate)');
await pg.screenshot({ path: join(SHOTS, 'editor-aggiornato.png') });
// ---- 2. Prova nel gioco: stesso telefono (stesse bozze), gioco con ?prova=1 ----
const gp = await ctx.newPage(); gp.on('pageerror', e => errs.push('prova: ' + e.message));
await gp.evaluate ? 0 : 0; await gp.goto(BASE + 'index.html?prova=1&x=30405&y=25385'); await gp.waitForTimeout(3500);
const r3 = await gp.evaluate(([mid]) => { const pz = POIS.find(p => p.n === 'Piz Stop'), d = doorOf(pz); const wallMid = [30428 * PXM, 25394.25 * PXM];
  const st = ROADS.find(f => f.cls === 'steps' && Math.hypot((f.p[0] + f.p[f.p.length - 2]) / 2 - mid[0] * PXM, (f.p[1] + f.p[f.p.length - 1]) / 2 - mid[1] * PXM) < 15);
  return { started, door: Math.hypot(d.x - 30403.5 * PXM, d.y - 25381 * PXM), wall: solidAt(...wallMid), steps: !!st, save: localStorage.getItem(SAVE_KEY) }; }, [r1.mid]);
ok(r3.started && r3.door < 2 && r3.wall && r3.steps, 'Prova nel gioco: parte lì, porta spostata, muretto che blocca, scalinata nuova');
ok(r3.save === null, 'in prova non si salva niente');
await gp.evaluate(() => { cam.z = baseZ * 1.6; }); await gp.waitForTimeout(800); await gp.screenshot({ path: join(SHOTS, 'editor-prova-nel-gioco.png') }); await gp.close();
// chi gioca normalmente (senza ?prova) non vede le bozze
const np = await ctx.newPage(); await np.goto(BASE + 'index.html'); await np.waitForTimeout(2500);
const r4 = await np.evaluate(() => ({ n: CORR.length, door: (() => { const p = POIS.find(p => p.n === 'Piz Stop'), d = doorOf(p); return Math.hypot(d.x - 30403.5 * PXM, d.y - 25381 * PXM); })() }));
ok(r4.n === 0 && r4.door > 2, 'nel gioco normale le bozze non ci sono');
await np.close();
// ---- 3. esporta ----
const dl = pg.waitForEvent('download', { timeout: 120000 }); await pg.evaluate(() => edExport()); const d = await dl; const zipPath = join(DOC, 'collaudo.zip'); await d.saveAs(zipPath);
const zbuf = readFileSync(zipPath), names = []; for (let p = 0; p + 30 < zbuf.length && zbuf.readUInt32LE(p) === 0x04034b50;) { const sz = zbuf.readUInt32LE(p + 18), nl = zbuf.readUInt16LE(p + 26), el = zbuf.readUInt16LE(p + 28); names.push([zbuf.subarray(p + 30, p + 30 + nl).toString(), p + 30 + nl + el, sz]); p += 30 + nl + el + sz; }
const jpg = names.filter(n => n[0].endsWith('.jpg'));
ok(names.some(n => n[0] === 'correzioni.json') && jpg.length >= 2, 'pacchetto esportato: ' + names.map(n => n[0]).join(', '));
for (const [n, o, s] of jpg) writeFileSync(join(DOC, 'collaudo-' + n), zbuf.subarray(o, o + s));
const json = (() => { const e = names.find(n => n[0] === 'correzioni.json'); return zbuf.subarray(e[1], e[1] + e[2]).toString(); })();
// ---- 4. riapplica: il file nel repo, build, gioco normale ----
const keep = readFileSync(join(ROOT, 'data', 'correzioni.json'));
writeFileSync(join(ROOT, 'data', 'correzioni.json'), json); execFileSync(process.execPath, [join(ROOT, 'tools', 'build.mjs')], { stdio: 'pipe' });
const ap = await ctx.newPage(); ap.on('pageerror', e => errs.push('gioco: ' + e.message)); await ap.goto(BASE + 'index.html'); await ap.waitForTimeout(2500);
const r5 = await ap.evaluate(() => { localStorage.removeItem(CORR_KEY); const pz = POIS.find(p => p.n === 'Piz Stop'), d = doorOf(pz); return { n: CORR.length, err: CORR_ERR.length, door: Math.hypot(d.x - 30403.5 * PXM, d.y - 25381 * PXM), wall: solidAt(30428 * PXM, 25394.25 * PXM) }; });
ok(r5.n === 3 && r5.err === 0 && r5.door < 2 && r5.wall, 'riapplicate dal file del repo: le vedono tutti');
await ap.close();
writeFileSync(join(ROOT, 'data', 'correzioni.json'), keep); execFileSync(process.execPath, [join(ROOT, 'tools', 'build.mjs')], { stdio: 'pipe' });
console.log(out.join('\n')); console.log(errs.length ? 'ERRORI JS:\n' + errs.join('\n') : 'Nessun errore JS');
await b.close(); srv.close(); process.exit(out.some(l => l.startsWith('FAIL')) || errs.length ? 1 : 0);
