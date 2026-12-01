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
const stubs = [/const SKINS=.*;/, /const HAIRCOLS=.*;/, /const CLOTHES=.*;/, /const PANTS=.*;/].map(r => pick(r, story)).join('\n')
  + '\n' + pick(/function shade[\s\S]*?`;\}/, core) + '\nconst MODELS=' + pick(/\{panda:.*?\};/, core)
  + '\nconst STAFF_LOOK=' + pick(/\{\n  gem:[\s\S]*?\}\};/, inter) + '\n' + pick(/function paintKnife[\s\S]*?\/\/ fine paintKnife/, story);
const page = `<!doctype html><html><body style="margin:0;background:#111"><canvas id=c width=1400 height=900></canvas><script>
${stubs}
${src('people.js')}
${src('carstyle.js')}
pBudget=1e9;
const cv=document.getElementById('c'),g=cv.getContext('2d');
// fondo: lastricato caldo della piazza e una striscia d'asfalto
g.fillStyle='#cdbf9f';g.fillRect(0,0,1400,900);
for(let y=0;y<620;y+=22)for(let x=(y/22%2)*17;x<1400;x+=34){g.fillStyle='rgba(120,95,60,'+(.05+((x*7+y*3)%5)*.02)+')';g.fillRect(x+1,y+1,32,20);}
g.fillStyle='#4b4744';g.fillRect(0,620,1400,280);g.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<900;i++)g.fillRect((i*137)%1400,620+(i*61)%280,2,2);
g.fillStyle='#e8e2d2';for(let x=20;x<1400;x+=90)g.fillRect(x,758,50,4);
g.fillStyle='#b5a88c';g.fillRect(0,608,1400,12);
const T=(t,x,y,s,c)=>{g.font='600 '+(s||15)+'px system-ui, sans-serif';g.textAlign='center';g.fillStyle=c||'#2b2017';g.fillText(t,x,y);};
const person=(L,x,y,sc,a,o)=>{g.save();g.translate(x,y);g.scale(sc,sc);g.rotate(a);drawPerson(g,L,Object.assign({a},o||{}));g.restore();};
g.font='800 26px system-ui';g.textAlign='left';g.fillStyle='#2b2017';g.fillText('Resolza · tavola di prova 2 (volti, leppa e resolza)',24,40);
g.font='500 14px system-ui';g.fillText('Naso che esce dalla faccia con l’ombra sotto, occhi e sopracciglia sul bordo davanti, orecchie ai lati.',24,62);
const cast=[['Gem',STAFF_LOOK.gem],['Luca',STAFF_LOOK.luca],['Vicky',STAFF_LOOK.vicky],['Aldo',STAFF_LOOK.aldo],
  ['donna · afro, canotta, gonna',{sex:'f',hs:'afro',skin:4,hair:0,top:'canotta',shirtHex:'#e0a526',bottom:'gonna',pantsHex:'#7a1f1f',width:1}],
  ['uomo · dreadlock, felpa',{sex:'m',hs:'dreadlock',skin:3,hair:1,top:'felpa',shirtHex:'#2f7d4f',pantsHex:'#4a3f33',width:1.05}],
  ['donna · chignon, cappotto',{sex:'f',hs:'chignon',skin:1,hairHex:'#6b4325',top:'cappotto',shirtHex:'#a0784f',pantsHex:'#1d1d1f',width:.95}],
  ['Gem con la maschera',Object.assign({},STAFF_LOOK.gem,{mask:1})]];
cast.forEach(([n,L],i)=>{const x=90+i*174;person(L,x,205,10,Math.PI/2-.35);T(n,x,345,13);});
T('1 · personaggi grandi (10×)',700,95,14,'#6b5a45');
// leppa e resolza ingrandite
T('2 · leppa (lama fissa) e resolza (pattadese a serramanico), ingrandite 16×',520,395,14,'#6b5a45');
for(const [k,x,y,n] of [['leppa',300,470,'Leppa'],['resolza',740,470,'Resolza']]){g.save();g.translate(x,y);g.scale(16,16);g.fillStyle='rgba(30,18,8,.25)';g.save();g.translate(.4,.6);paintKnife(g,k);g.restore();paintKnife(g,k);g.restore();T(n,x+10,560,14);}
T('in mano',1140,395,14,'#6b5a45');
person(STAFF_LOOK.gem,1070,480,5,0,{atk:.55,weapon:1});person(STAFF_LOOK.luca,1240,480,5,0,{atk:.55,weapon:3});
// scena alla grandezza del gioco
T('3 · scena alla grandezza del gioco',700,600,14,'#6b5a45');
g.save();g.translate(220,710);g.scale(2.8,2.8);drawCar2(g,'berlina','#b8312f',0);g.restore();
g.save();g.translate(480,820);g.scale(2.8,2.8);drawCar2(g,'panda','#e8e4da',.1);g.restore();
g.save();g.translate(900,700);g.scale(2.8,2.8);drawCar2(g,'berlina','#2c5aa0',3.1);g.restore();
cast.forEach(([n,L],i)=>person(L,640+i*58+(i%2)*12,840-(i%3)*18,2.8,[0,1,2,3.1,-1,.6,2.4,-.3][i],{walk:i}));
for(let i=0;i<6;i++)person(cast[(i+3)%8][1],1140+(i%3)*70,680+(i/3|0)*120,2.8,1.2*i,{walk:i*.7});</script></body></html>`;
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1400, height: 900 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.setContent(page); await pg.waitForTimeout(400);
await pg.locator('#c').screenshot({ path: join(ROOT, 'tools', 'shots', 'tavola.png') });
for (const [n, x] of [['a', 0], ['b', 700]]) await pg.screenshot({ path: join(ROOT, 'tools', 'shots', 'tavola-volti-' + n + '.png'), clip: { x, y: 110, width: 700, height: 250 } });
console.log(errs.length ? 'ERRORI:\n' + errs.join('\n') : 'tavola salvata in tools/shots/tavola.png');
await b.close();
