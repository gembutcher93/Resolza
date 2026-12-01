// Tavola di prova dello stile grafico: personaggi (src/people.js) e un'auto, salvata in tools/shots/tavola.png
// Uso: node tools/tavola.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = f => readFileSync(join(ROOT, 'src', f), 'utf8');
const pick = (re, s) => s.match(re)[0];
const story = src('story.js'), core = src('core.js'), inter = src('interior.js');
const stubs = [/const SKINS=.*;/, /const HAIRCOLS=.*;/, /const CLOTHES=.*;/, /const PANTS=.*;/, /const HAIRSTYLES=.*;/].map(r => pick(r, story)).join('\n')
  + '\n' + pick(/function shade[\s\S]*?`;\}/, core) + '\nconst MODELS=' + pick(/\{panda:.*?\};/, core)
  + '\nconst STAFF_LOOK=' + pick(/\{\n(?:  \/\/.*\n)?  gem:[\s\S]*?\}\};/, inter) + '\n' + pick(/function paintKnife[\s\S]*?\/\/ fine paintKnife/, story);
const page = `<!doctype html><html><body style="margin:0;background:#111"><canvas id=c width=1400 height=820></canvas><script>
${stubs}
${src('people.js')}
${src('carstyle.js')}
pBudget=1e9;
const cv=document.getElementById('c'),g=cv.getContext('2d');
// fondo: lastricato caldo e pavimento dello studio
g.fillStyle='#cdbf9f';g.fillRect(0,0,1400,820);
for(let y=0;y<820;y+=22)for(let x=(y/22%2)*17;x<1400;x+=34){g.fillStyle='rgba(120,95,60,'+(.05+((x*7+y*3)%5)*.02)+')';g.fillRect(x+1,y+1,32,20);}
g.fillStyle='#c9c6bf';g.fillRect(0,600,1400,220);g.strokeStyle='rgba(0,0,0,.08)';for(let x=0;x<1400;x+=36){g.beginPath();g.moveTo(x,600);g.lineTo(x,820);g.stroke();}for(let y=600;y<820;y+=36){g.beginPath();g.moveTo(0,y);g.lineTo(1400,y);g.stroke();}
const T=(t,x,y,s,c)=>{g.font='600 '+(s||15)+'px system-ui, sans-serif';g.textAlign='center';g.fillStyle=c||'#2b2017';g.fillText(t,x,y);};
const person=(L,x,y,sc,a,o)=>{g.save();g.translate(x,y);g.scale(sc,sc);g.rotate(a);drawPerson(g,L,Object.assign({a},o||{}));g.restore();};
g.font='800 26px system-ui';g.textAlign='left';g.fillStyle='#2b2017';g.fillText('Resolza · tavola 3: proporzioni di Gem, Luca, Vicky e Aldo',24,40);
g.font='500 14px system-ui';g.fillText('Gem pallavolista (il più alto, snello), Luca e Aldo calciatori (più robusti, braccia più grosse), Vicky esile. Gem in jersey 666.',24,62);
const four=[['Gem',STAFF_LOOK.gem],['Luca',STAFF_LOOK.luca],['Vicky',STAFF_LOOK.vicky],['Aldo',STAFF_LOOK.aldo]];
T('1 · rivolti verso il basso (9,5×)',360,100,14,'#6b5a45');T('2 · rivolti verso l’alto, schiena in basso (9,5×)',1050,100,14,'#6b5a45');
four.forEach(([n,L],i)=>{const x=95+i*165;person(L,x,250,9.5,Math.PI/2);T(n,x,395,15);});
four.forEach(([n,L],i)=>{const x=780+i*165;person(L,x,250,9.5,-Math.PI/2);T(n,x,395,15);});
T('3 · alla grandezza del gioco: fermi, in fila, e mentre camminano',700,440,14,'#6b5a45');
four.forEach(([n,L],i)=>{const x=240+i*60;person(L,x,520,2.8,-Math.PI/2);T(n,x,575,11);});
four.forEach(([n,L],i)=>{const x=620+i*60;person(L,x,520,2.8,0,{walk:i*1.4+.5});});
four.forEach(([n,L],i)=>{const x=930+i*90;person(L,x,520,4,Math.PI/2);T(n,x,575,11);});
T('4 · nello studio (scala del gioco)',700,630,14,'#6b5a45');
person(STAFF_LOOK.gem,520,720,3.2,0);person(STAFF_LOOK.luca,700,700,3.2,Math.PI/2);person(STAFF_LOOK.vicky,880,720,3.2,Math.PI);person(STAFF_LOOK.aldo,700,770,3.2,-Math.PI/2);</script></body></html>`;
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1400, height: 820 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.setContent(page); await pg.waitForTimeout(400);
await pg.locator('#c').screenshot({ path: join(ROOT, 'tools', 'shots', 'tavola.png') });

console.log(errs.length ? 'ERRORI:\n' + errs.join('\n') : 'tavola salvata in tools/shots/tavola.png');
await b.close();
