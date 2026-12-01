/* =====================================================================
   RESOLZA – storia, personaggio, combattimento, intro e menu
   ===================================================================== */

/* ---------- salvataggio ---------- */
const SAVE_KEY='resolza_save_v1';
function loadSave(){try{const s=localStorage.getItem(SAVE_KEY);return s?JSON.parse(s):null;}catch(e){return null;}}
function writeSave(){try{const pos=INT?intReturn:(player.inCar?{x:player.inCar.x,y:player.inCar.y}:{x:player.x,y:player.y});
  localStorage.setItem(SAVE_KEY,JSON.stringify({look:player.look,name:player.name,m1:M1.step,weapon:player.weapon,money:player.money||0,inv:player.inv,pos,at:Date.now()}));return true;}catch(e){return false;}}

/* ---------- aspetto del personaggio ---------- */
const SKINS=['#f3d2b3','#e6b893','#cf9a6c','#b07a4f','#8a5a36','#5e3b22'];
const HAIRCOLS=['#121010','#3b2414','#6b4325','#a8753e','#d8c08a','#8c8c8c','#7a1f1f'];
const CLOTHES=['#1d1d1f','#f2f0ea','#b8312f','#2c5aa0','#2f7d4f','#e0a526','#6e4aa8','#5a5048'];
const PANTS=['#24262b','#2f3d5c','#4a3f33','#6b6b6b','#1f3a2c'];
// i primi cinque restano in quest'ordine per i salvataggi vecchi
const HAIRSTYLES=['rasato','corti','lunghiLisci','cresta','coda','pelato','undercut','tirati','sfumati','ricci','afro','chignon','raccolti','lunghiMossi','caschetto','dreadlock'];
const HS_NOME={rasato:'rasato',corti:'corti',lunghiLisci:'lunghi lisci',cresta:'cresta',coda:'coda',pelato:'pelato',undercut:'undercut',tirati:'tirati indietro',sfumati:'sfumati',ricci:'ricci',afro:'afro',chignon:'chignon',raccolti:'raccolti',lunghiMossi:'lunghi mossi',caschetto:'caschetto',dreadlock:'dreadlock'};
const DEFAULT_LOOK={sex:'m',skin:1,hair:1,style:1,shirt:0,pants:0,top:'maglietta',width:1};
player.look={...DEFAULT_LOOK};player.name='Amsicora';player.weapon=0;player.money=0;player.atk=0;player.atkCd=0;

// drawPerson è in people.js (sprite in cache)

/* ---------- UI di gioco ---------- */
const $=id=>document.getElementById(id);
const objEl=$('obj'),dlgEl=$('dlg'),dlgName=$('dlgname'),dlgText=$('dlgtext'),callEl=$('call'),bannerEl=$('banner'),bAtk=$('btnAtk'),wpnEl=$('weapon');
let dlgOpen=false,dlgQueue=[],dlgDone=null,dlgTyping=0,dlgFull='',callOpen=false;
const SPEAKERS={suppio:{n:'Suppio',c:'#ff9d3d'},marilena:{n:'Marilena',c:'#e07ac0'},timpanari:{n:'Timpanari',c:'#7bc7e3'},gem:{n:'Gem Butcher',c:'#f2b632'},luca:{n:'Luca',c:'#e8473b'},vicky:{n:'Vicky',c:'#c9a7ff'},aldo:{n:'Aldo',c:'#9fd3e6'},tu:{n:()=>player.name,c:'#5fb7c9'},corvo:{n:'Scagnozzo',c:'#ff4a3d'},narr:{n:'',c:'#b9b2a2'}};
function say(lines,done){dlgQueue=lines.slice();dlgDone=done||null;dlgOpen=true;dlgEl.style.display='block';nextLine();}
function nextLine(){
  if(dlgTyping<dlgFull.length&&dlgFull){dlgTyping=dlgFull.length;dlgText.textContent=dlgFull;return;}
  const l=dlgQueue.shift();
  if(!l){dlgOpen=false;dlgEl.style.display='none';dlgFull='';const d=dlgDone;dlgDone=null;if(d)d();return;}
  const sp=SPEAKERS[l[0]];const nm=typeof sp.n==='function'?sp.n():sp.n;
  dlgName.textContent=nm;dlgName.style.color=sp.c;dlgName.style.display=nm?'block':'none';
  dlgFull=l[1].replace(/\{nome\}/g,player.name);dlgTyping=0;dlgText.textContent='';}
dlgEl.addEventListener('pointerdown',e=>{e.preventDefault();sfx('tick');nextLine();});
setInterval(()=>{if(dlgOpen&&dlgTyping<dlgFull.length){dlgTyping=Math.min(dlgFull.length,dlgTyping+2);dlgText.textContent=dlgFull.slice(0,dlgTyping);}},30);
function setObjective(text,target){mainObj=text||'';objRender(true);
  MISS.length=0;if(target)MISS.push({t:target.t,d:text,x:target.x,y:target.y});}
function banner(t,sub,ms){bannerEl.innerHTML=`<b>${t}</b>${sub?`<span>${sub}</span>`:''}`;bannerEl.classList.add('show');setTimeout(()=>bannerEl.classList.remove('show'),ms||3200);}
function phoneCall(who,onAnswer){callOpen=true;callEl.style.display='flex';$('callwho').textContent=who;sfx('ring');
  try{navigator.vibrate&&navigator.vibrate([300,200,300,200,300]);}catch(e){}
  const ring=setInterval(()=>{if(callOpen)sfx('ring');},1600);
  $('callok').onclick=()=>{clearInterval(ring);callOpen=false;callEl.style.display='none';onAnswer();};}

/* ---------- luoghi della missione ---------- */
function freeSpotNear(x,y,r0){if(freeCircle(x,y,10))return{x,y};
  for(let r=20;r<600;r+=15)for(let a=0;a<6.283;a+=0.35){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(freeCircle(px,py,10))return{x:px,y:py};}return{x,y};}
const STUDIO_DOOR={x:30483*PXM,y:25373*PXM,a:0.217};// portone doppio sulla parete del palazzo dove finisce il vicolo (a = normale verso il vicolo)
const STUDIO=freeSpotNear(STUDIO_DOOR.x+14,STUDIO_DOOR.y+3);
const STATION={x:49289*U,y:45237*U};
const STATION_YARD=freeSpotNear(49340*U,45300*U);
LBL.push({t:'Stazione di Ozieri-Chilivani',x:STATION.x,y:STATION.y-40});

/* ---------- personaggi nel mondo ---------- */
const foes=[];let crate=null,carrying=false;
function makeFoe(x,y){return{x,y,a:0,walk:0,hp:60,max:60,state:'idle',cd:1+Math.random(),wind:0,atk:0,hurt:0,seed:Math.random()*1000,
  look:{skin:(Math.random()*4)|0,hair:0,style:Math.random()<.5?0:1,width:1.1+Math.random()*.15,shirtHex:pick(['#2a2a2a','#3a2f2a','#20283a']),pants:0},bandana:'#9b1c1c'};}

/* ---------- combattimento ---------- */
/* ---------- coltelli sardi: leppa (lama fissa) e resolza (pattadese a serramanico) ----------
   Lama a foglia lungo +x dalla ghiera (origine): dorso quasi dritto che scende dolce alla punta, filo con la pancia curva.
   Ghiera di metallo lucido, manico in corno chiaro e scuro, un po' curvo, che si allarga in fondo con un ricciolo. */
function paintKnife(c,kind){const L=kind==='resolza'?7.4:11,H=kind==='resolza'?6.8:7,O='rgba(25,18,12,.9)';c.lineJoin='round';
  // manico in corno
  c.beginPath();c.moveTo(-1.6,-1.3);c.quadraticCurveTo(-H*.6,-1.55,-H-1,-.75);c.quadraticCurveTo(-H-2.5,.1,-H-1.9,1.5);c.quadraticCurveTo(-H-1.1,2.1,-H-.4,1.35);
  c.quadraticCurveTo(-H*.55,1.7,-1.6,1.3);c.closePath();
  const hg=c.createLinearGradient(-H-2,0,-1.6,0);hg.addColorStop(0,'#3a2d22');hg.addColorStop(.25,'#cdb88c');hg.addColorStop(.45,'#5b4634');hg.addColorStop(.7,'#dcc89c');hg.addColorStop(1,'#6e5640');
  c.fillStyle=hg;c.fill();c.strokeStyle=O;c.lineWidth=.35;c.stroke();
  c.strokeStyle='rgba(40,28,18,.35)';c.lineWidth=.22;c.beginPath();c.moveTo(-2.4,-.5);c.quadraticCurveTo(-H*.6,-.2,-H,.4);c.moveTo(-3,.6);c.quadraticCurveTo(-H*.6,.9,-H-.6,1);c.stroke();
  if(kind==='resolza'){c.fillStyle='#e9edf0';for(const x of[-3.4,-H+.2]){c.beginPath();c.arc(x,0,.38,0,6.283);c.fill();}}
  // ghiera
  const gg=c.createLinearGradient(0,-1.6,0,1.6);gg.addColorStop(0,'#f7f9fb');gg.addColorStop(.5,'#9aa3ad');gg.addColorStop(1,'#e2e7ec');
  c.fillStyle=gg;c.beginPath();c.moveTo(-1.8,-1.45);c.lineTo(0,-1.3);c.lineTo(0,1.3);c.lineTo(-1.8,1.45);c.closePath();c.fill();c.strokeStyle=O;c.lineWidth=.3;c.stroke();
  c.strokeStyle='rgba(60,60,70,.45)';c.lineWidth=.15;c.beginPath();c.moveTo(-1.2,-1.2);c.lineTo(-1.2,1.2);c.moveTo(-.6,-1.2);c.lineTo(-.6,1.2);c.stroke();
  if(kind==='resolza'){c.fillStyle='#5d646c';c.beginPath();c.arc(-.9,.15,.4,0,6.283);c.fill();}
  // lama a foglia
  c.beginPath();c.moveTo(0,-1.05);c.lineTo(L*.55,-1.12);c.quadraticCurveTo(L*.9,-1,L,-.05);c.quadraticCurveTo(L*.78,1.95,L*.35,1.55);c.quadraticCurveTo(L*.12,1.3,0,1.05);c.closePath();
  const bg=c.createLinearGradient(0,-1.2,0,1.7);bg.addColorStop(0,'#f4f6f8');bg.addColorStop(.55,'#c4cad1');bg.addColorStop(1,'#8f98a2');c.fillStyle=bg;c.fill();c.strokeStyle=O;c.lineWidth=.3;c.stroke();
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.22;c.beginPath();c.moveTo(.4,.75);c.quadraticCurveTo(L*.35,1.2,L*.8,.45);c.stroke();}
// fine paintKnife
const KNIFE_IC={};for(const k of['leppa','resolza']){const cv=document.createElement('canvas');cv.width=cv.height=96;const g=cv.getContext('2d');
  g.translate(48,50);g.rotate(-Math.PI/4);g.scale(4.2,4.2);g.translate(k==='leppa'?-1.6:-.4,0);paintKnife(g,k);KNIFE_IC[k]='<img class="kn" alt="" src="'+cv.toDataURL()+'">';}const WEAPONS=[{n:'Pugni',ic:'✊',dmg:12,range:24,cd:0.38},{n:'Leppa',ic:KNIFE_IC.leppa,dmg:30,range:30,cd:0.5},{n:'Revolver Broccu',ic:'🔫',dmg:60,range:260,cd:0.7},{n:'Resolza',ic:KNIFE_IC.resolza,dmg:26,range:28,cd:0.42}];
function attack(){
  if(paused||dlgOpen||callOpen||player.inCar||player.atkCd>0||!started)return;
  const W_=WEAPONS[player.weapon];player.atkCd=W_.cd;player.atk=0.001;sfx(player.weapon?'slash':'swing');
  const fx=Math.cos(player.a),fy=Math.sin(player.a),hit=o=>{if(lvClash(o,player))return false;const dx=o.x-player.x,dy=o.y-player.y,d=Math.hypot(dx,dy);return d<W_.range+8&&(dx*fx+dy*fy)/(d||1)>0.2;};
  let any=false;
  for(const f of foes){if(f.state==='dead'||!hit(f))continue;any=true;f.hp-=W_.dmg*(0.85+Math.random()*.3);f.hurt=0.2;f.wind=0;
    const d=Math.hypot(f.x-player.x,f.y-player.y)||1;const kx=f.x+(f.x-player.x)/d*14,ky=f.y+(f.y-player.y)/d*14;if(freeCircle(kx,ky,7)){f.x=kx;f.y=ky;}
    if(f.hp<=0){f.state='dead';f.t=999;f.a=Math.random()*6.28;sfx('down');}}
  for(const p of peds){if(p.state==='dead'||p.state==='ko'||!hit(p))continue;any=true;hitPed(p,W_);}
  if(hitAnimals(hit,W_.dmg))any=true;
  if(any)sfx('hit');}
bAtk.addEventListener('pointerdown',e=>{e.preventDefault();attack();});
addEventListener('keydown',e=>{if(e.code==='KeyF'||e.code==='KeyJ')attack();if((e.code==='Space'||e.code==='Enter')&&dlgOpen){e.preventDefault();nextLine();}});

function updateFoes(dt){
  for(const f of foes){
    if(f.state==='dead'){continue;}
    f.hurt=Math.max(0,f.hurt-dt);f.atk=f.atk>0?f.atk+dt*4:0;if(f.atk>1)f.atk=0;
    const dx=player.x-f.x,dy=player.y-f.y,d=Math.hypot(dx,dy);
    if(player.inCar){const s=Math.hypot(player.inCar.vx,player.inCar.vy);if(d<26&&s>65){f.state='dead';f.t=999;sfx('down');continue;}
      if(d<160){const nx=f.x-dx/d*80*dt,ny=f.y-dy/d*80*dt;if(freeCircle(nx,ny,7)){f.x=nx;f.y=ny;}f.a=Math.atan2(-dy,-dx);f.walk+=dt*14;}continue;}
    if(f.state==='idle'&&d<260)f.state='chase';
    if(f.state!=='chase')continue;
    f.a=Math.atan2(dy,dx);
    if(d>22&&f.wind<=0){const sp=78,nx=f.x+dx/d*sp*dt,ny=f.y+dy/d*sp*dt;if(freeCircle(nx,f.y,7))f.x=nx;if(freeCircle(f.x,ny,7))f.y=ny;f.walk+=dt*16;}
    f.cd-=dt;
    if(d<28&&f.cd<=0&&f.wind<=0){f.wind=0.32;}
    if(f.wind>0){f.wind-=dt;if(f.wind<=0){f.atk=0.001;f.cd=1.0+Math.random()*.5;sfx('swing');
      if(Math.hypot(player.x-f.x,player.y-f.y)<32){player.hp-=8+Math.random()*4;player.lastHurt=time;sfx('hurt');flashHurt();
        const k=Math.hypot(dx,dy)||1;if(freeCircle(player.x+dx/k*10,player.y+dy/k*10,7)){player.x+=dx/k*10;player.y+=dy/k*10;}}}}
  }
  // separazione
  for(let i=0;i<foes.length;i++)for(let j=i+1;j<foes.length;j++){const a=foes[i],b=foes[j];if(a.state==='dead'||b.state==='dead')continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<16&&d>0.1){const o=(16-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o;}}
}
let hurtT=0;function flashHurt(){hurtT=0.25;}

/* ---------- missione 1: Il pacco ---------- */
const M1={step:0};
const M1_STEPS={
  0:()=>{setObjective('');setTimeout(()=>{if(M1.step===0)phoneCall('Gem Butcher',()=>say([
      ['gem','Ehi {nome}! Sono Gem. Disturbo?'],
      ['tu','Dimmi, che succede?'],
      ['gem','Ho un problema e mi serve una mano. Passa un attimo in studio, piazzetta Mannu. Ti spiego lì.'],
      ['tu','Arrivo.']],()=>goStep(1)));},2500);},
  1:()=>setObjective('Entra nello studio di Gem in piazzetta Mannu',{t:'Studio Podere 173',...STUDIO}),
  2:()=>setObjective('Vai alla stazione di Ozieri-Chilivani a prendere il pacco',{t:'Stazione di Chilivani',...STATION_YARD}),
  3:()=>setObjective('Fai fuori gli scagnozzi',{t:'Stazione di Chilivani',...STATION_YARD}),
  4:()=>setObjective('Prendi il pacco',{t:'Il pacco',x:crate.x,y:crate.y}),
  5:()=>setObjective('Riporta il pacco a Gem, dentro lo studio',{t:'Studio Podere 173',...STUDIO}),
  6:()=>{setObjective('Missione 2 in arrivo… intanto il Logudoro è tuo.');setTimeout(()=>{if(M1.step===6)setObjective('');},9000);}
};
function goStep(n){M1.step=n;M1_STEPS[n]&&M1_STEPS[n]();if(n!==3&&n!==4)writeSave();}
function spawnFight(){foes.length=0;const c=freeSpotNear(STATION_YARD.x+25,STATION_YARD.y+10);crate={x:c.x,y:c.y};
  for(let i=0;i<3;i++){const p=freeSpotNear(crate.x+Math.cos(i*2.1)*45,crate.y+Math.sin(i*2.1)*45);foes.push(makeFoe(p.x,p.y));}}
function storyUpdate(dt){
  player.atkCd=Math.max(0,player.atkCd-dt);if(player.atk>0){player.atk+=dt*5;if(player.atk>1)player.atk=0;}
  hurtT=Math.max(0,hurtT-dt);
  updateFoes(dt);sideUpdate(dt);localsUpdate(dt);
  const near=(t,r)=>Math.hypot(player.x-t.x,player.y-t.y)<r;
  if(M1.step===1&&INT===STUDIO_INT&&near(GEM,30)){say([
      ['gem','Eccoti, grazie di essere venuto.'],
      ['gem','Non posso muovermi, ho un cliente sul lettino e stasera ho un lavoro grosso.'],
      ['gem','Il corriere ha lasciato il pacco con la mia attrezzatura nuova alla stazione di Chilivani. Mi serve per stasera.'],
      ['tu','Tutto qui? Vado e torno.'],
      ['gem','Aspetta. Prendi questa. Non si sa mai, di questi tempi.'],
      ['narr','Hai ricevuto la LEPPA. Tocca COLPISCI per usarla.'],
      ['gem','Prendi una macchina, a piedi non arrivi più. Esci dalla porta in basso.']],()=>{player.weapon=1;addItem('leppa');goStep(2);});}
  if(M1.step===2&&near(STATION_YARD,420)){spawnFight();goStep(3);say([
      ['corvo','Ehi tu! Quel pacco non è roba tua.'],
      ['tu','È di un amico. Me lo prendo e me ne vado.'],
      ['corvo','Il tuo amico tatuatore ha già fatto abbastanza casino. Su Corvu manda i saluti.']]);}
  if(M1.step===3&&foes.length&&foes.every(f=>f.state==='dead')){goStep(4);banner('Scagnozzi a terra','Ora prendi il pacco');}
  if(M1.step===4&&crate&&!player.inCar&&near(crate,24)){carrying=true;crate=null;sfx('pick');goStep(5);}
  if(M1.step===5&&INT===STUDIO_INT&&near(GEM,30)){carrying=false;say([
      ['tu','Eccolo il tuo pacco. Mi spieghi chi erano quelli alla stazione?'],
      ['tu','Cazzo, Gem, perché non mi hai avvisato che hai gente contro?'],
      ['gem','Siediti. Non è solo un pacco, e io non faccio solo tatuaggi.'],
      ['gem','Guardati intorno. Il paese si sta svuotando, il lavoro non c\'è, e chi comanda ci mangia vivi.'],
      ['gem','Il Commendatore e i suoi hanno in mano tutto. E quando qualcuno alza la testa, mandano Su Corvu e le sue squadracce.'],
      ['gem','Nessuno ha mai avuto il coraggio di dire basta. Noi sì. Stiamo mettendo su una confraternita.'],
      ['tu','Una rivolta? Da uno studio di tatuaggi?'],
      ['gem','Né rossi né neri, {nome}. Solo gente del Logudoro stanca di abbassare la testa. Come Amsicora contro Roma.'],
      ['gem','Oggi ti sei guadagnato la mia fiducia. Se vuoi, c\'è posto per te.']],()=>{giveMoney(150,'Il pacco');banner('MISSIONE COMPIUTA','Il pacco · +150 € · +Rispetto',4200);sfx('win');goStep(6);});}
}
function storyRespawn(){
  if(M1.step===3||M1.step===4){foes.length=0;crate=null;goStep(2);const p=freeSpotNear(STATION_YARD.x-500,STATION_YARD.y-200);return p;}
  if(M1.step>=2)return freeSpotNear(STUDIO.x+40,STUDIO.y+40);
  return{x:SPAWN.x,y:SPAWN.y};}

/* ---------- disegno nel mondo ---------- */
function storyDraw(vis){
  if(crate&&vis(crate)){ctx.save();ctx.translate(crate.x,crate.y);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-7,-5,16,14);ctx.fillStyle='#b98a52';ctx.fillRect(-9,-7,16,14);
    ctx.fillStyle='#d8c39a';ctx.fillRect(-9,-1.5,16,3);ctx.strokeStyle='#6d4b25';ctx.lineWidth=1;ctx.strokeRect(-9,-7,16,14);ctx.restore();}
  for(const f of foes){if(!vis(f))continue;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);
    if(f.state==='dead'){ctx.fillStyle='rgba(120,10,10,.7)';for(let k=0;k<4;k++){const s=h2(f.seed|0,k);ctx.beginPath();ctx.arc((s-.5)*14,(h2(k,f.seed|0)-.5)*14,4+s*5,0,6.283);ctx.fill();}
      ctx.fillStyle=f.look.shirtHex;ctx.fillRect(-8,-5,14,10);ctx.fillStyle='#9b1c1c';ctx.beginPath();ctx.arc(9,0,4,0,6.283);ctx.fill();ctx.restore();continue;}
    if(f.hurt>0)ctx.globalAlpha=.6;
    drawPerson(ctx,f.look,{walk:f.walk,atk:f.wind>0?0.15:f.atk,weapon:2,bandana:f.bandana,a:f.a});ctx.globalAlpha=1;ctx.restore();}
}
function storyDrawTop(){
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 11px Rubik, sans-serif';
  if(Math.hypot(STUDIO.x-player.x,STUDIO.y-player.y)<1400){// portone doppio a due ante, attaccato alla parete in fondo al vicolo
    const p=0.6+0.4*Math.sin(time*3);ctx.save();ctx.translate(STUDIO_DOOR.x,STUDIO_DOOR.y);ctx.rotate(STUDIO_DOOR.a);
    ctx.fillStyle=`rgba(242,182,50,${0.16*p})`;ctx.beginPath();ctx.arc(8,0,22,-1.4,1.4);ctx.fill();
    ctx.fillStyle='#d8cdb8';ctx.fillRect(-1,-15,4,30);ctx.fillStyle='#2e1f16';ctx.fillRect(-1,-13,4,26);
    for(const s of[-1,1]){ctx.fillStyle='#5a3a24';ctx.fillRect(0,s>0?.5:-12.5,3,12);ctx.fillStyle='rgba(255,230,190,.18)';ctx.fillRect(0,s>0?.5:-12.5,1,12);ctx.fillStyle='#e8c46a';ctx.fillRect(2.6,s*2-.6,1.4,1.2);}
    ctx.strokeStyle=`rgba(242,182,50,${0.5+0.5*p})`;ctx.lineWidth=1.2;ctx.strokeRect(-1,-13,4,26);ctx.restore();}
  if(Math.hypot(STUDIO.x-player.x,STUDIO.y-player.y)<700){ctx.font='800 9px Rubik, sans-serif';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText('PODERE 173 TATTOO',STUDIO.x,STUDIO.y-14);
    ctx.fillStyle='#ff5ea8';ctx.fillText('PODERE 173 TATTOO',STUDIO.x,STUDIO.y-14);ctx.font='700 11px Rubik, sans-serif';}
  for(const f of foes){if(f.state==='dead')continue;const w=22;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(f.x-w/2-1,f.y-19,w+2,5);ctx.fillStyle='#ff4a3d';ctx.fillRect(f.x-w/2,f.y-18,w*Math.max(0,f.hp/f.max),3);}
  if(SIDE&&!INT){const m=SIDE.target,r=24+4*Math.sin(time*4);ctx.strokeStyle='rgba(123,227,143,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,r,0,6.283);ctx.stroke();ctx.fillStyle='rgba(123,227,143,.15)';ctx.fill();}
  for(const m of MISS){const r=26+4*Math.sin(time*4);ctx.strokeStyle='rgba(255,74,61,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,r,0,6.283);ctx.stroke();
    ctx.fillStyle='rgba(255,74,61,.15)';ctx.fill();}
}
function storyDrawScreen(){
  // freccia verso l'obiettivo sul bordo dello schermo
  const m=MISS[0];if(m&&!dlgOpen&&!INT){const sx=(m.x-cam.x)*cam.z+W/2,sy=(m.y-cam.y)*cam.z+H/2;
    if(sx<20||sy<20||sx>W-20||sy>H-20){const a=Math.atan2(sy-H/2,sx-W/2),r=Math.min(W,H)/2-46,x=W/2+Math.cos(a)*r,y=H/2+Math.sin(a)*r;
      ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='#ff4a3d';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-10);ctx.lineTo(-3,0);ctx.lineTo(-8,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
    const d=Math.hypot(m.x-player.x,m.y-player.y)/PXM,el=document.getElementById('objd');if(el)el.textContent=' · '+(d>=1000?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d)+' m');}
  if(hurtT>0){ctx.fillStyle=`rgba(200,0,0,${hurtT*1.2})`;ctx.fillRect(0,0,W,H);}
  if(moneyPop){moneyPop.t-=1/60;if(moneyPop.t<=0)moneyPop=null;else{ctx.globalAlpha=Math.min(1,moneyPop.t);ctx.font='800 18px Rubik, sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.8)';
    const y=H*0.3-(2.2-moneyPop.t)*14;ctx.strokeText(moneyPop.txt,W/2,y);ctx.fillStyle=moneyPop.txt[0]==='-'?'#ff6a5d':'#7be38f';ctx.fillText(moneyPop.txt,W/2,y);ctx.globalAlpha=1;}}
  if(SIDE&&!INT&&!dlgOpen)edgeArrow(SIDE.target,'#7be38f');
  objTick();
}

/* ---------- audio sintetizzato ---------- */
let AC=null,master=null,muted=false;
function audioInit(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.55;master.connect(AC.destination);}catch(e){AC=null;}}
function tone(f,d,type,vol,slide){if(!AC||muted)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(vol||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02);}
function noise(d,vol,freq){if(!AC||muted)return;const t=AC.currentTime,b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||1200;const g=AC.createGain();g.gain.setValueAtTime(vol||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  s.connect(f);f.connect(g);g.connect(master);s.start(t);}
function sfx(k){switch(k){
  case'drum':tone(70,.6,'sine',.9,38);noise(.25,.25,300);break;
  case'big':tone(55,1.4,'sine',1,30);noise(.6,.4,200);tone(110,1.2,'sawtooth',.12,55);break;
  case'slashbig':noise(.5,.5,4200);tone(900,.35,'sawtooth',.08,120);break;
  case'swing':noise(.12,.18,2500);break;case'slash':noise(.18,.3,5200);break;
  case'hit':tone(140,.12,'square',.2,60);noise(.08,.3,900);break;case'down':tone(90,.4,'sine',.5,40);break;
  case'hurt':tone(220,.15,'square',.12,110);break;case'tick':tone(1400,.03,'square',.03);break;
  case'ring':[0,.18].forEach(dl=>setTimeout(()=>{tone(880,.12,'sine',.18);tone(1320,.12,'sine',.08);},dl*1000));break;
  case'grunt':tone(110,.25,'sawtooth',.18,70);noise(.2,.2,500);break;case'door':noise(.18,.25,700);tone(180,.15,'triangle',.15,140);break;case'pick':tone(660,.1,'triangle',.2,990);break;case'win':[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.4,'triangle',.25),i*130));break;}}
let drone=null;
function droneStart(){if(!AC||muted||drone)return;const t=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+3);
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.connect(g);g.connect(master);
  const os=[55,82.4,110.1].map((f,i)=>{const o=AC.createOscillator();o.type=i===2?'triangle':'sawtooth';o.frequency.value=f;o.connect(lp);o.start();return o;});drone={g,os};}
function droneStop(){if(!drone)return;const t=AC.currentTime;drone.g.gain.cancelScheduledValues(t);drone.g.gain.setValueAtTime(drone.g.gain.value,t);drone.g.gain.linearRampToValueAtTime(0,t+1.5);
  const d=drone;drone=null;setTimeout(()=>d.os.forEach(o=>o.stop()),1700);}

/* ---------- intro ---------- */
const ic=$('introcv'),ix=ic.getContext('2d');let introT=-1,introOn=false,introDur=13.5,hits={};
const RIDGE=Array.from({length:80},(_,i)=>0.6+0.07*Math.sin(i*.16)+0.035*Math.sin(i*.47+1)+0.012*Math.sin(i*1.3));
function introResize(){ic.width=Math.round(innerWidth*DPR);ic.height=Math.round(innerHeight*DPR);}
function startIntro(){introResize();introOn=true;introT=0;hits={};ic.style.display='block';$('skip').style.display='block';document.body.classList.add('intro');droneStart();}
function endIntro(toMenu){introOn=false;ic.style.display='none';$('skip').style.display='none';document.body.classList.remove('intro');if(toMenu)showMenu();}
$('skip').addEventListener('click',()=>{introT=Math.max(introT,10.2);hits={a:1,b:1,c:1};});
function hit(k,t,fn){if(introT>=t&&!hits[k]){hits[k]=1;fn();}}
function introText(t1,t2,txt,y,size,col,font){const a=clamp(Math.min(introT-t1,t2-introT)/0.6,0,1);if(a<=0)return;ix.globalAlpha=a;
  ix.font=`${font||'600'} ${size}px ${font==='b'?'Bungee, Impact':'Rubik'}, sans-serif`;ix.fillStyle=col||'#f6f1e4';ix.textAlign='center';ix.textBaseline='middle';
  ix.fillText(txt,ic.width/DPR/2,y);ix.globalAlpha=1;}
function introFrame(dt){
  introT+=dt;const w=ic.width/DPR,h=ic.height/DPR,t=introT;ix.setTransform(DPR,0,0,DPR,0,0);
  hit('a',0.05,()=>sfx('drum'));hit('b',3.6,()=>sfx('drum'));hit('c',7.1,()=>sfx('drum'));hit('d',10.4,()=>{sfx('slashbig');setTimeout(()=>sfx('big'),180);});
  if(t<7){// scena antica
    ix.clearRect(0,0,w,h);const g=ix.createLinearGradient(0,0,0,h);g.addColorStop(0,'#14080a');g.addColorStop(.6,'#5a1610');g.addColorStop(1,'#1a0805');ix.fillStyle=g;ix.fillRect(0,0,w,h);
    const sunY=h*.62-Math.min(1,t/6)*h*.12;ix.fillStyle='#ffb347';ix.globalAlpha=.9;ix.beginPath();ix.arc(w/2,sunY,Math.min(w,h)*.16,0,6.283);ix.fill();ix.globalAlpha=1;
    ix.fillStyle='#0b0506';ix.beginPath();ix.moveTo(0,h);for(let i=0;i<RIDGE.length;i++)ix.lineTo(i/(RIDGE.length-1)*w,h*RIDGE[i]+(t*2));ix.lineTo(w,h);ix.closePath();ix.fill();
    // nuraghe
    if(t>3){const a=clamp((t-3)/1.2,0,1),nx=w*.5,base=h*.62,s=Math.min(w,h)*.0032;ix.globalAlpha=a;
      ix.fillStyle='#070304';ix.beginPath();ix.moveTo(nx-44*s,base+6*s);ix.quadraticCurveTo(nx-40*s,base-50*s,nx-26*s,base-92*s);ix.lineTo(nx+26*s,base-92*s);
      ix.quadraticCurveTo(nx+40*s,base-50*s,nx+44*s,base+6*s);ix.closePath();ix.fill();
      ix.strokeStyle='rgba(120,40,25,.45)';ix.lineWidth=1;for(let r=1;r<9;r++){const yy=base-r*10.5*s,hw=44*s-(r*10.5*s)*0.19;ix.beginPath();ix.moveTo(nx-hw,yy);ix.lineTo(nx+hw,yy);ix.stroke();}
      ix.fillStyle='#2a0d0a';ix.beginPath();ix.moveTo(nx-6*s,base+6*s);ix.lineTo(nx-6*s,base-14*s);ix.lineTo(nx,base-20*s);ix.lineTo(nx+6*s,base-14*s);ix.lineTo(nx+6*s,base+6*s);ix.fill();
      ix.globalAlpha=1;}
    introText(.4,3.3,'Sardegna, 215 a.C.',h*.25,22);
    introText(3.7,6.8,'Amsicora guida i sardi contro Roma.',h*.25,18);
    introText(4.3,6.8,'Perde la guerra. Non la dignità.',h*.25+28,15,'#d7b48a');
  }else{// sorvolo del Logudoro vero
    const u=clamp((t-7)/6,0,1),ease=u*u*(3-2*u);
    cam.x=STUDIO.x-2600+2600*ease;cam.y=STUDIO.y-1800+1800*ease;cam.z=baseZ*(0.28+0.22*ease);
    ix.clearRect(0,0,w,h);ix.fillStyle=`rgba(25,6,4,${t<7.6?1-(t-7)/0.6*0.55:0.45})`;ix.fillRect(0,0,w,h);
    const vg=ix.createRadialGradient(w/2,h/2,Math.min(w,h)*.2,w/2,h/2,Math.max(w,h)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.85)');ix.fillStyle=vg;ix.fillRect(0,0,w,h);
    introText(7.4,10.3,'Ventidue secoli dopo.',h*.2,18);
    introText(8.2,10.3,'Logudoro. Il popolo è stanco.',h*.2+28,15,'#d7b48a');
    if(t>=10.4){// titolo
      const k=clamp((t-10.4)/.35,0,1);ix.fillStyle='rgba(8,4,4,.55)';ix.fillRect(0,0,w,h);
      ix.save();ix.translate(w/2,h*.36);ix.rotate(-0.06);const sc=1+(1-k)*0.6;ix.scale(sc,sc);ix.globalAlpha=k;
      ix.font=`${Math.min(w*.16,96)}px Bungee, Impact, sans-serif`;ix.textAlign='center';ix.textBaseline='middle';
      ix.fillStyle='#000';ix.fillText('RESOLZA',5,5);ix.fillStyle='#f2b632';ix.fillText('RESOLZA',0,0);ix.restore();
      const sl=clamp((t-10.3)/.25,0,1);ix.strokeStyle='#fff';ix.lineWidth=3;ix.globalAlpha=1-clamp((t-10.7)/.5,0,1);ix.beginPath();ix.moveTo(w*.05,h*.42);ix.lineTo(w*.05+w*.9*sl,h*.3);ix.stroke();ix.globalAlpha=1;
      introText(10.9,99,'LA RINASCITA DI AMSICORA',h*.36+Math.min(w*.16,96)*.75,Math.min(w*.045,20),'#f6f1e4','700');
      if(t>=11.6&&!$('menu').classList.contains('show')){showMenu();}
    }
  }
}

/* ---------- menu e creazione personaggio ---------- */
function showMenu(){const m=$('menu');m.classList.add('show');$('btnContinue').style.display=loadSave()?'block':'none';$('skip').style.display='none';}
function hideMenu(){$('menu').classList.remove('show');}
$('boot').addEventListener('click',()=>{audioInit();$('boot').style.display='none';startIntro();});
$('btnNew').addEventListener('click',()=>{sfx('tick');hideMenu();endIntro(false);openCreator();});
$('btnContinue').addEventListener('click',()=>{sfx('tick');const s=loadSave();if(!s)return;player.look={...DEFAULT_LOOK,...s.look};player.name=s.name||'Amsicora';player.weapon=s.weapon||0;player.money=s.money||0;player.inv=s.inv||(s.m1>=2?{leppa:1}:{});
  hideMenu();endIntro(false);beginGame(s.m1||0,s.pos);});
$('btnHelp').addEventListener('click',()=>{$('help').style.display='flex';});
$('helpclose').addEventListener('click',()=>{$('help').style.display='none';});
$('btnMute').addEventListener('click',()=>{muted=!muted;$('btnMute').textContent=muted?'Audio: no':'Audio: sì';if(muted)droneStop();else droneStart();});
const pv=$('preview'),pvx=pv.getContext('2d');let pvA=0;
function swatches(id,cols,key){const el=$(id);el.innerHTML='';cols.forEach((c,i)=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label',key+' '+(i+1));
  b.className=player.look[key]===i?'on':'';b.onclick=()=>{player.look[key]=i;lookChanged(player.look);sfx('tick');[...el.children].forEach((x,j)=>x.className=j===i?'on':'');};el.appendChild(b);});}
// gruppo di scelte: opts = [[etichetta, valore]], get/set leggono e scrivono l'aspetto
function chips(id,opts,get,set){const el=$(id);el.innerHTML='';const mark=()=>[...el.children].forEach((x,j)=>x.className=opts[j][1]===get()?'on':'');
  for(const [lab,v] of opts){const b=document.createElement('button');b.textContent=lab;b.onclick=()=>{set(v);lookChanged(player.look);sfx('tick');mark();};el.appendChild(b);}mark();}
function openCreator(keepName){$('creator').style.display='flex';if(!keepName)$('cname').value=player.name==='Amsicora'?'':player.name;const L=player.look;
  chips('csex',[['Uomo','m'],['Donna','f']],()=>L.sex||'m',v=>{L.sex=v;if(v==='f')L.beard=0;openCreator(true);});
  swatches('cskin',SKINS,'skin');swatches('chair',HAIRCOLS,'hair');swatches('cshirt',CLOTHES,'shirt');swatches('cpants',PANTS,'pants');
  chips('cstyle',HAIRSTYLES.map((s,i)=>[HS_NOME[s],i]),()=>L.hs?HAIRSTYLES.indexOf(L.hs):L.style,v=>{L.style=v;delete L.hs;});
  chips('cbeard',[['No',0],['Corta','corta'],['Curata','curata']],()=>L.beard||0,v=>L.beard=v);
  chips('cglass',[['No',0],['Sì',1]],()=>L.glasses||0,v=>L.glasses=v);
  chips('cpierc',[['No',0],['Naso','naso'],['Setto','setto'],['Labbro','labbro']],()=>L.septum?'setto':L.lip?'labbro':L.nose?'naso':0,v=>{L.nose=v==='naso'?1:0;L.septum=v==='setto'?1:0;L.lip=v==='labbro'?1:0;});
  chips('ctop',[['Maglietta','maglietta'],['Canotta','canotta'],['Felpa','felpa'],['Giubbotto','giubbotto'],['Cappotto','cappotto']],()=>L.top||'maglietta',v=>L.top=v);
  chips('cbottom',[['Pantaloni',0],['Gonna','gonna']],()=>L.bottom||0,v=>L.bottom=v);
  $('cwidth').value=Math.round((L.width||1)*100);}
$('cwidth').addEventListener('input',e=>{player.look.width=e.target.value/100;lookChanged(player.look);});
$('crandom').addEventListener('click',()=>{const L=player.look,r=Math.random,fem=r()<.5,ri=n=>(r()*n)|0;L.sex=fem?'f':'m';L.skin=ri(SKINS.length);L.hair=ri(HAIRCOLS.length);delete L.hs;
  L.style=HAIRSTYLES.indexOf(pick(fem?['lunghiLisci','lunghiMossi','coda','chignon','raccolti','caschetto','ricci','afro','undercut']:['rasato','corti','cresta','pelato','undercut','tirati','sfumati','ricci','afro','dreadlock']));
  L.beard=!fem&&r()<.4?pick(['corta','curata']):0;L.glasses=r()<.25?1:0;const pc=r();L.nose=pc<.15?1:0;L.septum=pc>.85?1:0;L.lip=0;
  L.top=pick(['maglietta','canotta','felpa','giubbotto','cappotto']);L.bottom=fem&&r()<.4?'gonna':0;L.shirt=ri(CLOTHES.length);L.pants=ri(PANTS.length);L.width=(90+r()*22)/100;lookChanged(L);openCreator(true);});$('cstart').addEventListener('click',()=>{const n=$('cname').value.trim();player.name=n||'Amsicora';$('creator').style.display='none';droneStop();
  player.weapon=0;player.inv={};beginGame(0);});
function drawPreview(dt){if($('creator').style.display!=='flex')return;pvA+=dt*0.8;const w=pv.width,h=pv.height;pvx.setTransform(1,0,0,1,0,0);
  const g=pvx.createRadialGradient(w/2,h/2,10,w/2,h/2,w*.6);g.addColorStop(0,'#3a3d33');g.addColorStop(1,'#1b1d17');pvx.fillStyle=g;pvx.fillRect(0,0,w,h);
  const pa=-Math.PI/2+Math.sin(pvA)*0.5;pvx.setTransform(w/34,0,0,w/34,w/2,h/2);pvx.rotate(pa);drawPerson(pvx,player.look,{walk:pvA*5,a:pa});}

/* ---------- avvio partita ---------- */
function beginGame(step,pos){
  started=true;paused=false;document.body.classList.add('ingame');
  if(pos&&pos.x>0&&step!==3&&step!==4){const p=freeSpotNear(pos.x,pos.y);player.x=p.x;player.y=p.y;}
  else if(step>=2){const p=freeSpotNear(STUDIO.x+40,STUDIO.y+40);player.x=p.x;player.y=p.y;}else{player.x=SPAWN.x;player.y=SPAWN.y;}
  cam.x=player.x;cam.y=player.y;cam.z=baseZ*1.3;player.hp=100;
  if(step===3||step===4)step=2;
  goStep(step);
  showDistrict(curDistrict=districtAt(player.x,player.y));
  if(step===0)banner(player.name,'Ozieri, Logudoro',2600);
}

/* ---------- pausa ---------- */
let pauseOpen=false;
function setPause(v){if(!started)return;pauseOpen=v;$('pause').style.display=v?'flex':'none';$('psaved').textContent='';}
$('btnPause').addEventListener('click',()=>setPause(true));
$('presume').addEventListener('click',()=>setPause(false));
$('psave').addEventListener('click',()=>{$('psaved').textContent=writeSave()?'Partita salvata.':'Salvataggio non riuscito su questo browser.';});
$('phelp').addEventListener('click',()=>{$('help').style.display='flex';});
$('paudio').addEventListener('click',()=>{muted=!muted;$('paudio').textContent=muted?'Audio: no':'Audio: sì';});
$('pquit').addEventListener('click',()=>{writeSave();location.reload();});
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP')setPause(!pauseOpen);});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!pauseOpen){setPause(true);writeSave();}});

$('zin').addEventListener('click',()=>setZoom(userZoom*1.2));
$('zout').addEventListener('click',()=>setZoom(userZoom/1.2));
cv.addEventListener('wheel',e=>{e.preventDefault();setZoom(userZoom*Math.exp(-e.deltaY*0.0012));},{passive:false});
