// Build di FURO: unisce i sorgenti in src/ e scrive la PWA nella radice del repo.
// Uso:  node tools/build.mjs        (nessuna dipendenza, serve solo Node 18+)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = f => readFileSync(join(ROOT, 'src', f), 'utf8');
const VERSION = src('version.txt').trim();
// nome del gioco e capitolo tenuti separati: i capitoli futuri cambiano solo CAPITOLO
const GIOCO = 'FURO', CAPITOLO = 'Othieri';
// interruttori del gioco (finiscono nel gioco come costanti globali):
// MOSTRA_SPACCIATORI: gli spacciatori sulla minimappa e sulla mappa grande (per i test; false per toglierli)
const CONFIG = { MOSTRA_SPACCIATORI: true };
// nome del locale di Alessia (la Pizzeria Sanna del Cantaro) come compare nel gioco: Gem lo scrive "Suppio", per ora resta "Supio".
// Per cambiarlo basta questa riga: il build lo mette al posto di {{SUPIO}} in tutti i sorgenti (testi, battute, ritratti)
const SUPIO = 'Supio';
// ordine di caricamento: conta, perché i moduli usano const/let globali dei precedenti
const MODULES = ['oggetti.js', 'cantaro-strade.js', 'cantareddu-strade.js', 'correzioni.js', 'core.js', 'interior.js', 'shops.js', 'story.js', 'intro.js', 'panorama.js', 'people.js', 'life.js', 'demo.js', 'ospedale.js', 'ospstrade.js', 'notte.js', 'ritratti.js', 'oschiri.js', 'luciennn.js', 'aerei.js', 'paese.js', 'cantaro.js', 'interni.js', 'stazione.js', 'cantareddu.js', 'sansebastiano.js', 'carlo.js', 'correzioni-dopo.js', 'codici.js', 'impostazioni.js', 'audio.js'];

// musica vera della radio: assets/radio/<stazione>/*.mp3|ogg (vedi docs/radio.md). Il gioco non può elencare le cartelle, quindi lo fa il build
const RADIO_FILES = {}, RDIR = join(ROOT, 'assets', 'radio');
if (existsSync(RDIR)) for (const st of readdirSync(RDIR, { withFileTypes: true })) if (st.isDirectory())
  RADIO_FILES[st.name] = readdirSync(join(RDIR, st.name)).filter(f => /\.(mp3|ogg|m4a|opus)$/i.test(f)).sort().map(f => 'assets/radio/' + st.name + '/' + f);
let js = "'use strict';\nlet INT=null,intReturn=null;\nconst D=" + src('data.json').trim() + ";\nconst FERMATE=" + readFileSync(join(ROOT, 'data', 'fermate.json'), 'utf8').trim() + ";\nconst BATTUTE=" + src('battute.json').trim() + ";\nconst RITRATTI=" + src('ritratti.json').trim() + ";\nconst CODVERO=" + src('codici-vero.json').trim() + ";\nconst CREDITI=" + src('crediti.json').trim() + ";\nconst RADIO_DATI=" + src('radio.json').trim() + ";\nconst PANO=" + src('panorama.json').trim() + ";\nconst PIANTE=" + src('interni.json').trim() + ";\nconst OGGETTI=" + (existsSync(join(ROOT, 'src', 'oggetti.json')) ? src('oggetti.json').trim() : '{"versione":1,"oggetti":{}}') + ";\nconst CORREZIONI=" +(existsSync(join(ROOT, 'data', 'correzioni.json')) ? readFileSync(join(ROOT, 'data', 'correzioni.json'), 'utf8').trim() : '{"versione":1,"correzioni":[]}') + ";\nconst RADIO_FILES=" + JSON.stringify(RADIO_FILES) + ";\n" + Object.entries(CONFIG).map(([k, v]) => 'const ' + k + '=' + JSON.stringify(v) + ';').join('') + "\nconst VERSIONE=" + JSON.stringify(VERSION) + ";\n" +
  MODULES.map(m => `/* ===== ${m} ===== */\n` + src(m)).join('\n');
js = js.replaceAll('{{SUPIO}}', SUPIO);

// controllo sintassi prima di scrivere
const tmp = join(tmpdir(), 'resolza-check.js');
writeFileSync(tmp, js);
try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); }
catch (e) { console.error('ERRORE DI SINTASSI:\n' + e.stderr.toString()); process.exit(1); }

const NL = String.fromCharCode(10);
const jsEd = 'const EDITOR=1;' + NL + js + NL + '/* ===== editor.js ===== */' + NL + src('editor.js');
writeFileSync(tmp, jsEd);
try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); }
catch (e) { console.error('ERRORE DI SINTASSI (editor):' + NL + e.stderr.toString()); process.exit(1); }
const page = (j, pre) => src('head.html').replaceAll('{{SUPIO}}', SUPIO).replace(/bozza [\d.]+/, 'bozza ' + VERSION).replaceAll('__VER__', VERSION).replace('<h3>Pausa</h3>', '<h3>Pausa</h3><p style="margin:-6px 0 8px;opacity:.6;font-size:12px">' + GIOCO + ' · ' + CAPITOLO + ' · ' + VERSION + '</p>') + (pre || '') + '<script>' + NL + j + NL + '</script>' + src('tail.html');
// l'editor della mappa: stessa pagina e stesso codice del gioco, più editor.js e i suoi pannelli (non collegato dal gioco, niente service worker)
writeFileSync(join(ROOT, 'editor-app.html'), page(jsEd, src('editor.html')).replace('<title>', '<title>Editor · '));
// editor.html è il guscio: tiene la mappa (editor-app.html) in un riquadro e la rifà dopo ogni modifica
writeFileSync(join(ROOT, 'editor.html'), src('editor-shell.html').replaceAll('__VER__', VERSION));
let html = src('head.html').replaceAll('{{SUPIO}}', SUPIO).replace(/bozza [\d.]+/, 'bozza ' + VERSION).replaceAll('__VER__', VERSION).replace('<h3>Pausa</h3>', '<h3>Pausa</h3><p style="margin:-6px 0 8px;opacity:.6;font-size:12px">' + GIOCO + ' · ' + CAPITOLO + ' · ' + VERSION + '</p>') + '<script>\n' + js + '\n</script>' + src('tail.html');
html = html.replace('<meta name="theme-color" content="#14181d">',
  '<meta name="theme-color" content="#14181d">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icons/icon-192.png">\n<meta name="apple-mobile-web-app-capable" content="yes">');
// service worker + avviso "nuova versione": controlla gli aggiornamenti all'avvio, ogni 5 minuti e quando si torna sul gioco
html = html.replace('</body>', `<div id="upd" style="display:none;position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99;background:#f2b632;color:#1b1206;font:700 14px Rubik,sans-serif;padding:10px 16px;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.5)">Nuova versione disponibile – tocca per aggiornare</div>
<script>if("serviceWorker" in navigator&&location.protocol==="https:")addEventListener("load",()=>navigator.serviceWorker.register("sw.js").then(r=>{
  const u=document.getElementById("upd"),show=()=>{u.style.display="block";};u.onclick=()=>{try{writeSave();}catch(e){}location.reload();};
  r.addEventListener("updatefound",()=>{if(navigator.serviceWorker.controller)show();});
  const chk=()=>r.update().catch(()=>{});setInterval(chk,300000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)chk();});
}).catch(()=>{}));</script>
</body>`);
writeFileSync(join(ROOT, 'index.html'), html);

const man = { name: GIOCO + ' – ' + CAPITOLO, short_name: GIOCO, start_url: './', scope: './', display: 'fullscreen', orientation: 'portrait',
  background_color: '#0b0606', theme_color: '#14181d', description: 'Frades Unidos pro sa Rinàschida de Othieri', lang: 'it', icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
writeFileSync(join(ROOT, 'manifest.webmanifest'), JSON.stringify(man, null, 1));

// la cache del service worker cambia nome a ogni versione: i telefoni scaricano quella nuova
writeFileSync(join(ROOT, 'sw.js'), `const C='resolza-v${VERSION}';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','assets/logo/furo-stemma.webp','assets/logo/furo-simbolo.png'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const keep=res=>{if(res.ok&&(e.request.url.startsWith(self.location.origin)||e.request.url.includes('fonts.g'))){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));}return res;};
  // la pagina sempre prima dalla rete (cache solo offline); icone e font prima dalla cache
  const p=new URL(e.request.url).pathname;
  if(e.request.mode==='navigate'||p.endsWith('/')||p.endsWith('index.html')){e.respondWith(fetch(e.request,{cache:'no-store'}).then(keep).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return;}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(keep)));});
`);
writeFileSync(join(ROOT, '_headers'), '/sw.js\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/editor.html\n  Cache-Control: no-cache\n/editor-app.html\n  Cache-Control: no-cache\n');
console.log(`FURO ${VERSION}: index.html ${(html.length / 1e6).toFixed(2)} MB, cache resolza-v${VERSION}`);
