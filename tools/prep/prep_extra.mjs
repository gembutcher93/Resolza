// Aggiunge a src/data.json i tag OSM che prep2.py non teneva: sport dei campi, piazze, pensiline, ponti.
// Uso:  node tools/prep/prep_extra.mjs            (scarica da Overpass)
//       node tools/prep/prep_extra.mjs file.json  (usa un estratto Overpass già scaricato)
// Scrive in D:  AS {indice area: sport}, SQ [poligoni piazze], RF [indici edifici che sono tettoie, 1=distributore], BR [ponti]
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BB = '40.492,8.642,40.814,9.290';
const Q = `[out:json][timeout:90];(way["bridge"="yes"]["highway"](${BB});way["leisure"~"^(pitch|stadium|track)$"](${BB});` +
  `way["place"="square"](${BB});way["highway"="pedestrian"]["area"="yes"](${BB});way["building"="roof"](${BB}););out tags geom;`;
let osm;
if (process.argv[2]) osm = JSON.parse(readFileSync(process.argv[2], 'utf8'));
else for (const url of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter']) {
  const r = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: Q }), headers: { 'User-Agent': 'resolza-map-tool' } }).catch(e => ({ ok: false, status: e.message }));
  if (r.ok) { osm = await r.json(); break; } console.log('Overpass', url, r.status, '- riprovo');
}
if (!osm) throw new Error('Overpass non risponde, riprova più tardi');
const file = join(ROOT, 'src', 'data.json'), D = JSON.parse(readFileSync(file, 'utf8'));
const KX = Math.cos(40.65 * Math.PI / 180) * 111320, KY = 110540;
const P = g => [(g.lon - 8.642) * KX * 2, (40.814 - g.lat) * KY * 2]; // unità dei dati: 0,5 m
const dec = (a, s) => { const o = []; let x = 0, y = 0; for (let i = s; i + 1 < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x, y]); } return o; };
const q = pts => { const o = []; let px = 0, py = 0; for (const [x, y] of pts) { const X = Math.round(x), Y = Math.round(y); o.push(X - px, Y - py); px = X; py = Y; } return o; };
const cen = p => [p.reduce((a, b) => a + b[0], 0) / p.length, p.reduce((a, b) => a + b[1], 0) / p.length];
const pip = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const W = D.W * 2, H = D.H * 2, inMap = p => p.some(([x, y]) => x > 0 && y > 0 && x < W && y < H);

const ways = osm.elements.filter(e => e.type === 'way' && e.geometry).map(e => ({ t: e.tags, p: e.geometry.map(P) })).filter(w => inMap(w.p));
// sport delle aree di tipo 5 (campi e stadi): abbinate per baricentro
const SPORT = s => /soccer|football|five-a-side|futsal/.test(s) ? 'calcio' : /tennis|padel/.test(s) ? 'tennis' : /basket/.test(s) ? 'basket' : /volley/.test(s) ? 'volley'
  : /athletics|running/.test(s) ? 'atletica' : /boules|bocce/.test(s) ? 'bocce' : /equestrian/.test(s) ? 'maneggio' : /multi/.test(s) ? 'multi' : '';
const pitches = ways.filter(w => /pitch|stadium|track/.test(w.t.leisure || ''));
const AS = {};
D.A.forEach((a, i) => { if (a[0] !== 5) return; const [x, y] = cen(dec(a, 1));
  let best = null, ba = 1e18; for (const w of pitches) { if (!pip(w.p, x, y)) continue; const b = w.p.reduce((s, [px, py], k) => { const [qx, qy] = w.p[(k + 1) % w.p.length]; return s + px * qy - qx * py; }, 0); const ar = Math.abs(b);
    if (ar < ba) { ba = ar; best = w; } }
  if (!best) return; const s = best.t.leisure === 'stadium' ? 'stadio' : best.t.leisure === 'track' ? 'atletica' : SPORT((best.t.sport || '').toLowerCase()); if (s) AS[i] = s; });
// piazze: place=square e aree pedonali
const SQ = ways.filter(w => (w.t.place === 'square' || (w.t.highway === 'pedestrian' && w.t.area === 'yes')) && w.t.tunnel !== 'yes' && w.p.length >= 4).map(w => q(w.p.slice(0, -1)));
// tettoie: edifici building=roof (pensiline dei distributori e simili)
const roofs = ways.filter(w => w.t.building === 'roof'), RF = {};
D.B.forEach((b, i) => { const [x, y] = cen(dec(b, 1)); for (const w of roofs) if (pip(w.p, x, y)) { RF[i] = w.t.amenity === 'fuel' ? 1 : 0; break; } });
// ponti stradali: [x1,y1,x2,y2,classe] (estremi del tratto in ponte, unità 0,5 m)
const BR = ways.filter(w => w.t.bridge === 'yes' && w.t.highway && D.cls.includes(w.t.highway)).map(w => { const a = w.p[0], b = w.p[w.p.length - 1];
  return [Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), D.cls.indexOf(w.t.highway)]; });
Object.assign(D, { AS, SQ, RF, BR });
writeFileSync(file, JSON.stringify(D));
console.log('sport', Object.keys(AS).length, 'piazze', SQ.length, 'tettoie', Object.keys(RF).length, 'ponti', BR.length);
