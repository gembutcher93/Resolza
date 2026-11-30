// Build di Resolza: unisce i sorgenti in src/ e scrive la PWA nella radice del repo.
// Uso:  node tools/build.mjs        (nessuna dipendenza, serve solo Node 18+)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = f => readFileSync(join(ROOT, 'src', f), 'utf8');
const VERSION = src('version.txt').trim();
// ordine di caricamento: conta, perché i moduli usano const/let globali dei precedenti
const MODULES = ['core.js', 'interior.js', 'shops.js', 'story.js', 'life.js'];

const js = "'use strict';\nlet INT=null,intReturn=null;\nconst D=" + src('data.json').trim() + ";\n" +
  MODULES.map(m => `/* ===== ${m} ===== */\n` + src(m)).join('\n');

// controllo sintassi prima di scrivere
const tmp = join(tmpdir(), 'resolza-check.js');
writeFileSync(tmp, js);
try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); }
catch (e) { console.error('ERRORE DI SINTASSI:\n' + e.stderr.toString()); process.exit(1); }

let html = src('head.html').replace(/bozza [\d.]+/, 'bozza ' + VERSION) + '<script>\n' + js + '\n</script>' + src('tail.html');
html = html.replace('<meta name="theme-color" content="#14181d">',
  '<meta name="theme-color" content="#14181d">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icons/icon-192.png">\n<meta name="apple-mobile-web-app-capable" content="yes">');
html = html.replace('</body>', '<script>if("serviceWorker" in navigator&&location.protocol==="https:")addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));</script>\n</body>');
writeFileSync(join(ROOT, 'index.html'), html);

const man = { name: 'Resolza – La rinascita di Amsicora', short_name: 'Resolza', start_url: './', scope: './', display: 'fullscreen', orientation: 'portrait',
  background_color: '#0b0606', theme_color: '#14181d', lang: 'it', icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
writeFileSync(join(ROOT, 'manifest.webmanifest'), JSON.stringify(man, null, 1));

// la cache del service worker cambia nome a ogni versione: i telefoni scaricano quella nuova
writeFileSync(join(ROOT, 'sw.js'), `const C='resolza-v${VERSION}';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&(e.request.url.startsWith(self.location.origin)||e.request.url.includes('fonts.g'))){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));}return res;}).catch(()=>caches.match('index.html'))));});
`);
writeFileSync(join(ROOT, '_headers'), '/sw.js\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n');
console.log(`Resolza ${VERSION}: index.html ${(html.length / 1e6).toFixed(2)} MB, cache resolza-v${VERSION}`);
