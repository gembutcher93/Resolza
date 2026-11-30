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
  + '\nconst STAFF_LOOK=' + pick(/\{\n  gem:[\s\S]*?\}\};/, inter);
const page = `<!doctype html><html><body style="margin:0;background:#111"><canvas id=c width=1400 height=1040></canvas><script>
${stubs}
${src('people.js')}
${src('carstyle.js')}
pBudget=1e9;
const cv=document.getElementById('c'),g=cv.getContext('2d');
// fondo: lastricato caldo della piazza e una striscia d'asfalto
g.fillStyle='#cdbf9f';g.fillRect(0,0,1400,1040);
for(let y=0;y<760;y+=22)for(let x=(y/22%2)*17;x<1400;x+=34){g.fillStyle='rgba(120,95,60,'+(.05+((x*7+y*3)%5)*.02)+')';g.fillRect(x+1,y+1,32,20);}
g.fillStyle='#4b4744';g.fillRect(0,760,1400,280);g.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<900;i++)g.fillRect((i*137)%1400,760+(i*61)%280,2,2);
g.fillStyle='#e8e2d2';for(let x=20;x<1400;x+=90)g.fillRect(x,898,50,4);
g.fillStyle='#b5a88c';g.fillRect(0,748,1400,12);
const T=(t,x,y,s,c)=>{g.font='600 '+(s||15)+'px system-ui, sans-serif';g.textAlign='center';g.fillStyle=c||'#2b2017';g.fillText(t,x,y);};
const person=(L,x,y,sc,a,o)=>{g.save();g.translate(x,y);g.scale(sc,sc);g.rotate(a);drawPerson(g,L,Object.assign({a},o||{}));g.restore();};
g.font='800 26px system-ui';g.textAlign='left';g.fillStyle='#2b2017';g.fillText('Resolza · tavola di prova dello stile',24,40);
g.font='500 14px system-ui';g.fillText('Luce da alto-sinistra, ombra a terra in basso a destra, contorno scuro sottile. Sprite in cache per aspetto + fotogramma.',24,62);
const cast=[['Gem',STAFF_LOOK.gem],['Luca',STAFF_LOOK.luca],['Vicky',STAFF_LOOK.vicky],['Aldo',STAFF_LOOK.aldo],
  ['donna · afro, canotta, gonna',{sex:'f',hs:'afro',skin:4,hair:0,top:'canotta',shirtHex:'#e0a526',bottom:'gonna',pantsHex:'#7a1f1f',width:1}],
  ['uomo · dreadlock, felpa',{sex:'m',hs:'dreadlock',skin:3,hair:1,top:'felpa',shirtHex:'#2f7d4f',pantsHex:'#4a3f33',width:1.05}],
  ['donna · chignon, cappotto',{sex:'f',hs:'chignon',skin:1,hairHex:'#6b4325',top:'cappotto',shirtHex:'#a0784f',pantsHex:'#1d1d1f',width:.95}],
  ['Gem con la maschera',Object.assign({},STAFF_LOOK.gem,{mask:1})]];
cast.forEach(([n,L],i)=>{const x=95+i*172;person(L,x,170,8,Math.PI/2);T(n,x,290,13);});
T('1 · grandi (8×), rivolti verso il basso',700,95,14,'#6b5a45');
// camminata e colpo
T('2 · camminata (8 fotogrammi) e pugno / coltello (Luca)',700,330,14,'#6b5a45');
for(let f=0;f<8;f++)person(cast[5][1],70+f*92,410,5,0,{walk:f/8*6.2832+.01});
for(let k=0;k<4;k++)person(STAFF_LOOK.luca,860+k*128,410,5,0,{atk:[.08,.25,.45,.6][k],weapon:k===3?1:0});
// tagli di capelli
T('3 · tagli di capelli (per la creazione del personaggio)',700,490,14,'#6b5a45');
const HS=HAIRSTYLES2;HS.forEach((h,i)=>{const fem=['lunghiLisci','lunghiMossi','caschetto','chignon','raccolti','coda'].includes(h);
  const L={sex:fem?'f':'m',hs:h,skin:[0,1,2,3,4,1,2,0][i%8],hair:[0,1,2,3,0,1,6,4][i%8],top:['maglietta','felpa','giubbotto','maglietta','canotta','cappotto','maglietta','felpa'][i%8],shirt:i%8,pants:i%5,width:1,beard:h==='corti'?'corta':0,glasses:h==='undercut'?1:0};
  const x=50+i*82;person(L,x,580,4.2,Math.PI/2);T(h,x,668,11);});
// auto e scena in scala di gioco
T('4 · auto (4×) e scena alla scala del gioco',700,735,14,'#6b5a45');
g.save();g.translate(250,860);g.scale(4,4);drawCar2(g,'berlina','#b8312f',0);g.restore();
g.save();g.translate(250,975);g.scale(4,4);drawCar2(g,'panda','#e8e4da',0);g.restore();
g.save();g.translate(720,850);g.scale(2.8,2.8);drawCar2(g,'berlina','#2c5aa0',.15);g.restore();
g.save();g.translate(980,930);g.scale(2.8,2.8);drawCar2(g,'panda','#2f7d4f',-2.9);g.restore();
cast.forEach(([n,L],i)=>person(L,560+i*46+(i%2)*10,985-(i%3)*14,2.8,[0,1,2,3.1,-1,.6,2.4,-.3][i],{walk:i}));
for(let i=0;i<6;i++)person(cast[(i+3)%8][1],1160+(i%3)*60,800+(i/3|0)*120,2.8,1.2*i,{walk:i*.7});
</script></body></html>`;
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1400, height: 1040 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.setContent(page); await pg.waitForTimeout(400);
await pg.locator('#c').screenshot({ path: join(ROOT, 'tools', 'shots', 'tavola.png') });
console.log(errs.length ? 'ERRORI:\n' + errs.join('\n') : 'tavola salvata in tools/shots/tavola.png');
await b.close();
