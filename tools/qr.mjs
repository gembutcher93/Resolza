// I 10 codici dal vero: QR in PNG, PDF con 10 cartoline A6 da stampare, elenco in chiaro (solo per Gem).
// Uso:  node tools/qr.mjs            → build/qr/  (poi node tools/build.mjs se i codici sono nuovi)
//       node tools/qr.mjs --nuovi    → butta i codici vecchi e ne crea 10 nuovi (i QR già stampati smettono di funzionare)
// build/qr/ sta nel .gitignore: i codici in chiaro non vanno mai su GitHub. Nel gioco c'è solo la loro impronta (SHA-256 con il sale).
const GAME_URL = 'https://furo.gembutcher.com'; // ← il dominio del gioco: quando lo cambi, rilancia lo script e ristampa

import QRCode from 'qrcode';
import { chromium } from 'playwright';
import { createHash, randomInt } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'build', 'qr'), SRC = join(ROOT, 'src', 'codici-vero.json'), TXT = join(OUT, 'codici.txt');
const SALE = 'furo·othieri·dal-vero·2026'; // uguale a SALE_VERO in src/codici.js
const AB = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // niente 0/O, 1/I/L
const hash = c => createHash('sha256').update(SALE + c).digest('hex');
const pretty = c => c.slice(0, 4) + '-' + c.slice(4);
mkdirSync(OUT, { recursive: true });
const data = JSON.parse(readFileSync(SRC, 'utf8')), N = data.codici.length;

let codes = null;
if (existsSync(TXT) && !process.argv.includes('--nuovi')) {
  codes = [...readFileSync(TXT, 'utf8').matchAll(/^\d+\s+([A-Z0-9]{4})-([A-Z0-9]{4})/gm)].map(m => m[1] + m[2]);
  if (codes.length !== N || codes.some((c, i) => hash(c) !== data.codici[i].h)) { console.error('ERRORE: build/qr/codici.txt non corrisponde alle impronte in src/codici-vero.json.\nSe vuoi rifare tutti i codici: node tools/qr.mjs --nuovi'); process.exit(1); }
} else if (data.codici.some(c => c.h) && !process.argv.includes('--nuovi')) {
  console.error('ERRORE: nel gioco ci sono già delle impronte ma manca build/qr/codici.txt.\nSe hai perso i codici in chiaro: node tools/qr.mjs --nuovi (i QR già stampati smettono di funzionare).'); process.exit(1);
} else {
  const seen = new Set(); codes = [];
  while (codes.length < N) { let c = ''; for (let i = 0; i < 8; i++) c += AB[randomInt(AB.length)]; if (!seen.has(c)) { seen.add(c); codes.push(c); } }
  data.codici.forEach((c, i) => c.h = hash(codes[i])); writeFileSync(SRC, JSON.stringify(data, null, 1) + '\n');
  console.log('Codici nuovi: impronte scritte in src/codici-vero.json. Ricordati: node tools/build.mjs');
}

const url = c => GAME_URL.replace(/\/$/, '') + '/?c=' + c;
writeFileSync(TXT, '# FURO – i 10 codici dal vero. SOLO PER GEM: non pubblicare, non mettere su GitHub.\n# n  codice     ricompensa                                indirizzo del QR\n' +
  codes.map((c, i) => `${String(i + 1).padStart(2, '0')} ${pretty(c)}  ${data.codici[i].r.nome.padEnd(40)}  ${url(c)}`).join('\n') + '\n');
const qrs = [];
for (let i = 0; i < N; i++) {
  const o = { errorCorrectionLevel: 'M', margin: 2, width: 900, color: { dark: '#14181dff', light: '#ffffffff' } };
  await QRCode.toFile(join(OUT, `qr-${String(i + 1).padStart(2, '0')}.png`), url(codes[i]), o); qrs.push(await QRCode.toDataURL(url(codes[i]), o));
}

// cartoline A6 (105 × 148 mm): stemma, QR grande, codice da scrivere a mano, frase, numero
const stemma = 'data:image/png;base64,' + readFileSync(join(ROOT, 'assets', 'logo', 'furo-stemma.png')).toString('base64');
const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bungee&family=Rubik:wght@500;800&display=block" rel="stylesheet">
<style>@page{size:105mm 148mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Rubik,sans-serif;color:#14181d}
.c{width:105mm;height:148mm;padding:7mm 8mm 6mm;background:#f4efe4;position:relative;display:flex;flex-direction:column;align-items:center;page-break-after:always;overflow:hidden}
.c::before{content:'';position:absolute;inset:3mm;border:.6mm solid #14181d;border-radius:4mm;pointer-events:none}
.c::after{content:'';position:absolute;left:3mm;right:3mm;top:3mm;height:2.2mm;background:#e8762c;border-radius:4mm 4mm 0 0}
.st{height:30mm;margin-top:2mm}.qr{width:66mm;height:66mm;margin-top:3mm;background:#fff;border-radius:3mm;padding:1mm}
.k{font:800 9.5mm/1 'Rubik',monospace;letter-spacing:.9mm;margin-top:3.5mm}.k small{display:block;font:500 2.6mm Rubik;letter-spacing:0;text-align:center;color:#5a564e;margin-bottom:1mm}
.f{font:400 4.1mm/1.25 Bungee,Impact,sans-serif;text-align:center;margin-top:3mm;color:#14181d}.f b{color:#c0392b;font-weight:400}
.n{position:absolute;right:7mm;bottom:5.5mm;font:800 3.2mm Rubik;color:#5a564e}.u{position:absolute;left:7mm;bottom:5.5mm;font:500 2.6mm Rubik;color:#5a564e}</style></head><body>
${codes.map((c, i) => `<div class="c"><img class="st" src="${stemma}"><img class="qr" src="${qrs[i]}"><div class="k"><small>oppure scrivi il codice nel gioco: Pausa → Codici → Dal vero</small>${pretty(c)}</div>
<div class="f">Scansiona. Gioca.<br><b>Trova tutti i 30 codici di Othieri.</b></div><div class="u">${GAME_URL.replace(/^https?:\/\//, '')}</div><div class="n">${i + 1}/${N}</div></div>`).join('')}
<script>// toglie lo sfondo grigio dello stemma (come keyOut nel gioco)
document.querySelectorAll('img.st').forEach(im=>{const go=()=>{const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const g=cv.getContext('2d');g.drawImage(im,0,0);
  const d=g.getImageData(0,0,cv.width,cv.height),p=d.data,w=cv.width,h=cv.height,r0=p[0],g0=p[1],b0=p[2],df=i=>Math.abs(p[i]-r0)+Math.abs(p[i+1]-g0)+Math.abs(p[i+2]-b0),seen=new Uint8Array(w*h),st=[];
  const push=k=>{if(!seen[k]&&df(k*4)<34){seen[k]=1;st.push(k);}};for(let x=0;x<w;x++){push(x);push((h-1)*w+x);}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1);}
  while(st.length){const k=st.pop(),x=k%w;p[k*4+3]=0;if(x>0)push(k-1);if(x<w-1)push(k+1);if(k>=w)push(k-w);if(k<w*(h-1))push(k+w);}
  g.putImageData(d,0,0);im.dataset.ok=1;im.src=cv.toDataURL();};if(im.complete)go();else im.onload=go;});</script></body></html>`;
const b = await chromium.launch(), pg = await b.newPage();
await pg.setContent(html, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
await pg.waitForFunction(() => [...document.querySelectorAll('img.st')].every(i => i.dataset.ok), null, { timeout: 30000 });
await pg.evaluate(() => document.fonts.ready);
await pg.pdf({ path: join(OUT, 'cartoline-a6.pdf'), width: '105mm', height: '148mm', printBackground: true });
await pg.setViewportSize({ width: 397, height: 560 }); await pg.screenshot({ path: join(OUT, 'anteprima-cartolina.png'), clip: { x: 0, y: 0, width: 397, height: 560 } });
await b.close();
console.log(`FURO codici dal vero: ${N} QR, cartoline-a6.pdf e codici.txt in build/qr/ (indirizzo ${GAME_URL})`);
