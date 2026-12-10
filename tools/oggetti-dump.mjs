// Scrive src/oggetti.json dal registro degli oggetti (OGG_REG) del gioco: tutti quelli che i moduli leggono con P().
// Uso:  node tools/oggetti-dump.mjs   (dopo node tools/build.mjs). Tiene i valori già nei dati e aggiunge quelli nuovi.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const b = await chromium.launch(), pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('http://127.0.0.1:' + srv.address().port + '/?base=1'); await pg.waitForTimeout(2500);
const reg = await pg.evaluate(() => { const o = {}; for (const [id, r] of [...OGG_REG.entries()].sort((a, b) => a[0].localeCompare(b[0]))) o[id] = { n: r.n, v: OGG_DATI[id] ? OGG_DATI[id].v : r.v }; return o; });
if (errs.length) { console.log('ERRORI', errs); process.exit(1); }
// una riga per oggetto: si legge e si confronta bene
const lines = Object.entries(reg).map(([id, o]) => '  ' + JSON.stringify(id) + ': ' + JSON.stringify(o));
writeFileSync(join(ROOT, 'src', 'oggetti.json'), '{"versione":1,"_nota":"Oggetti della mappa messi a mano (prima erano scritti nel codice). Coordinate in metri, px = metri x 10. Si cambiano con l\'editor (editor.html): le correzioni vanno in data/correzioni.json.","oggetti":{\n' + lines.join(',\n') + '\n}}\n');
console.log(Object.keys(reg).length + ' oggetti scritti in src/oggetti.json');
await b.close(); srv.close();
