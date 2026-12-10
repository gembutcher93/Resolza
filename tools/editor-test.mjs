// Test dell'editor v2: per ogni tipo di oggetto lo sposta di 5 m nell'editor, apre "Prova nel gioco" e controlla che si sia spostato davvero.
// - tutti gli oggetti messi a mano del registro (src/oggetti.json), più alcune prove sul comportamento (sbarra di Rai, parco, Hangar, un locale);
// - i tipi che si aggiungono con l'editor: muro, oggetto, scala, strada, livello, piazza, edificio, ponte, attività, terreno;
// - un ponte dei dati (quello vicino a Manunta Sport) e una strada dei dati.
// Uso:  node tools/editor-test.mjs   (esce con 1 se qualcosa non torna)
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const BASE = 'http://127.0.0.1:' + srv.address().port + '/', b = await chromium.launch(), errs = [];
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true });
const ed = await ctx.newPage(); ed.on('pageerror', e => errs.push('editor: ' + e.message));
await ed.goto(BASE + 'editor-app.html?x=30400&y=25370&z=1'); await ed.waitForTimeout(2500);
// 1. nell'editor: oggetti del registro spostati di 5 m verso est; i tipi nuovi creati in A e poi spostati di 5 m
const prima = await ed.evaluate(() => { localStorage.removeItem(CORR_KEY); ED.corr = []; const D5 = 5, mv = v => { for (const q of oggPts(v)) q[0] = Math.round((q[0] + D5) * 100) / 100; return v; };
  const ogg = {}; for (const [ref, r] of OGG_REG) { const v = JSON.parse(JSON.stringify(r.v)); if (!oggPts(v).length) continue; ogg[ref] = oggPts(v)[0].slice(); ED.corr.push({ id: 't-' + ref, tipo: 'ogg', ref, v: mv(v) }); }
  const A = [30420, 25300], add = c => { c.id = 't-' + c.tipo + '-' + (c.cosa || c.classe || ''); ED.corr.push(c); return c; };
  const nuovi = [add({ tipo: 'muro', punti: [[A[0], A[1]], [A[0] + 8, A[1]]], stile: 'muretto', ferma: 'tutti' }), add({ tipo: 'oggetto', cosa: 'panchina', pos: [A[0] + 20, A[1]], angolo: 0 }),
    add({ tipo: 'strada', nuova: 1, classe: 'steps', carrabile: false, punti: [[A[0], A[1] + 20], [A[0] + 10, A[1] + 20]], larghezza: 3 }), add({ tipo: 'strada', nuova: 1, classe: 'residential', carrabile: true, punti: [[A[0], A[1] + 40], [A[0] + 30, A[1] + 40]], larghezza: 6 }),
    add({ tipo: 'livello', poligono: [[A[0], A[1] + 60], [A[0] + 10, A[1] + 60], [A[0] + 10, A[1] + 70], [A[0], A[1] + 70]], quota: 'alto', bordo: 'muro', altezza: 1.5, collegamenti: [] }),
    add({ tipo: 'area', poligono: [[A[0] + 30, A[1] + 60], [A[0] + 45, A[1] + 60], [A[0] + 45, A[1] + 75], [A[0] + 30, A[1] + 75]], pavimento: 'cotto' }),
    add({ tipo: 'edificio', poligono: [[A[0] + 60, A[1]], [A[0] + 72, A[1]], [A[0] + 72, A[1] + 9], [A[0] + 60, A[1] + 9]], piani: 2 }),
    add({ tipo: 'ponte', da: [A[0] + 60, A[1] + 30], a: [A[0] + 75, A[1] + 30], classe: 'residential' }), add({ tipo: 'attivita', nuova: { nome: 'Prova Test', tipo: 'negozio', cat: 2 }, pos: [A[0] + 80, A[1] + 60] })];
  for (const c of nuovi) for (const q of edPts(c)) q[0] += 5;
  // un ponte dei dati e una strada dei dati
  const B = BRIDGES.find(B => B.bri != null && Math.abs(B.cx / PXM - 30271.25) < 3 && Math.abs(B.cy / PXM - 25370.25) < 3); const m = B.m;
  ED.corr.push({ id: 't-ponte-dati', tipo: 'ponte', rif: { da: [m[0], m[1]], a: [m[2], m[3]] }, da: [m[0] + 5, m[1]], a: [m[2] + 5, m[3]] });
  const R = ROADS.find(f => f.name === 'Via Roma' && f.p.length >= 6); const pts = pM(R.p); ED.corr.push({ id: 't-strada-dati', tipo: 'strada', rif: { nome: R.name, a: pts[0], b: pts.at(-1) }, punti: pts.map(([x, y], i) => i === 1 ? [x + 5, y] : [x, y]) });
  ED.corr.push({ id: 't-terreno', tipo: 'terreno', cella: 2, celle: { '15215,12650': 3 } });
  edSave();
  return { ogg, n: Object.keys(ogg).length, sb: [SB.x / PXM, SB.y / PXM], parco: PARK_M[0].slice(), hang: [HANG.cx / PXM, HANG.cy / PXM], naz: (() => { const p = POIS.find(p => p.n === 'Bar Nazionale'); return [p.x / PXM, p.y / PXM]; })(), A,
    ponte: [B.cx / PXM, B.cy / PXM], strada1: pts[1] }; });
// 2. "Prova nel gioco" con le bozze: tutto deve essere 5 m più a est
const gp = await ctx.newPage(); gp.on('pageerror', e => errs.push('prova: ' + e.message));
await gp.goto(BASE + 'index.html?prova=1&x=30400&y=25370'); await gp.waitForTimeout(3500);
const r = await gp.evaluate(([pr]) => { const isPt = a => Array.isArray(a) && a.length >= 2 && typeof a[0] === 'number' && typeof a[1] === 'number' && a[0] > 5000 && a[0] < 70000 && a[1] > 3000 && a[1] < 70000;
  const oggPtsG = (v, o = []) => { if (isPt(v)) o.push(v); else if (Array.isArray(v)) for (const x of v) oggPtsG(x, o); else if (v && typeof v === 'object') for (const k in v) oggPtsG(v[k], o); return o; };
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), near = (a, b, t) => Math.abs(a - b) < (t || .3);
  let bad = []; for (const ref in pr.ogg) { const R = OGG_REG.get(ref); if (!R) { bad.push(ref + ' (non letto)'); continue; } const q = oggPtsG(R.v)[0]; if (!q || !near(q[0], pr.ogg[ref][0] + 5)) bad.push(ref); }
  ok(!bad.length, 'oggetti del registro spostati di 5 m: ' + (pr.n - bad.length) + ' su ' + pr.n + (bad.length ? ' — non spostati: ' + bad.slice(0, 6).join(', ') : ''));
  ok(near(SB.x / PXM, pr.sb[0] + 5), 'la sbarra di Rai si sposta davvero (comportamento)');
  ok(near(PARK_M[0][0], pr.parco[0] + 5), 'il Parco del Cantaro si sposta');
  ok(Math.hypot(HANG.cx / PXM - pr.hang[0], HANG.cy / PXM - pr.hang[1]) < 1, "l'Hangar resta nel suo capannone (il punto si è spostato di 5 m ma è sempre dentro)");
  { const p = POIS.find(p => p.n === 'Bar Nazionale'); ok(near(p.x / PXM, pr.naz[0] + 5), 'un locale messo a mano (Bar Nazionale) si sposta'); }
  const A = pr.A, M = v => v * PXM;
  ok(solidAt(M(A[0] + 9), M(A[1])) && !solidAt(M(A[0] + 1), M(A[1])), 'muro: spostato di 5 m (blocca dove deve)');
  ok(CORR_OBJ.some(o => o.cosa === 'panchina' && near(o.pos[0], A[0] + 25)), 'oggetto (panchina) spostato');
  ok(ROADS.some(f => f.cls === 'steps' && near(f.p[0] / PXM, A[0] + 5, .6)), 'scala nuova spostata');
  ok(ROADS.some(f => f.cls === 'residential' && near(f.p[0] / PXM, A[0] + 5, .6) && near(f.p[1] / PXM, A[1] + 40, .6)), 'strada nuova spostata');
  ok(RAISED.some(z => near(z.p[0] / PXM, A[0] + 5, .6) && near(z.p[1] / PXM, A[1] + 60, .6)) && hAt(M(A[0] + 10), M(A[1] + 65)) - hAt(M(A[0] + 1), M(A[1] + 65)) > 1, 'livello spostato, con la sua quota');
  ok(D.SQ.some(s => s.length && near(s[0] / 2, A[0] + 35, .6)), 'piazza spostata');
  ok(BLDS.some(f => near(f.p[0] / PXM, A[0] + 65, .6) && near(f.p[1] / PXM, A[1], .6)), 'edificio spostato');
  ok(BRIDGES.some(B => near(B.cx / PXM, A[0] + 72.5, .6) && near(B.cy / PXM, A[1] + 30, .6)), 'ponte nuovo spostato');
  ok(POIS.some(p => p.n === 'Prova Test' && near(p.x / PXM, A[0] + 85)), 'attività nuova spostata');
  ok(BRIDGES.some(B => near(B.cx / PXM, pr.ponte[0] + 5, .6) && near(B.cy / PXM, pr.ponte[1], .6)), 'ponte dei dati (Manunta Sport) spostato');
  ok(ROADS.some(f => f.name === 'Via Roma' && f.p.length >= 6 && near(f.p[2] / PXM, pr.strada1[0] + 5, .6)), 'strada dei dati (via Roma) spostata');
  ok(TERR.get('15215,12650') === 3 && hAt(15215 * 20 + 10, 12650 * 20 + 10) - hAt0(15215 * 20 + 10, 12650 * 20 + 10) > 2.5, 'terreno ritoccato');
  ok(!CORR_ERR.length, 'nessuna correzione rimasta senza posto' + (CORR_ERR.length ? ': ' + JSON.stringify(CORR_ERR.slice(0, 3)) : ''));
  return out.join('\n'); }, [prima]);
console.log(r);
// 3. senza ?prova le bozze non valgono
const np = await ctx.newPage(); await np.goto(BASE + 'index.html'); await np.waitForTimeout(2500);
console.log(await np.evaluate(([sb]) => (Math.abs(SB.x / PXM - sb[0]) < .3 ? 'ok   ' : 'FAIL ') + 'nel gioco normale non cambia niente', [prima.sb]));
await ed.evaluate(() => localStorage.removeItem(CORR_KEY));
console.log(errs.length ? 'ERRORI JS:\n' + errs.join('\n') : 'Nessun errore JS');
await b.close(); srv.close(); process.exit(r.includes('FAIL') || errs.length ? 1 : 0);
