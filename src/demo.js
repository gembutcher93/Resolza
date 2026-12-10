/* =====================================================================
   FURO – versione di prova (web): schermata di fine prova, i 20 codici a
   barre nascosti, il bus ARST (viaggio rapido), le 4 missioni secondarie.
   La web app è congelata: qui solo correzioni, le novità vanno nel gioco Godot.
   ===================================================================== */
const DEMO_FINE='furo_demo_fine',DEMO_COD='furo_codici',DEMO_SEC='furo_secondarie',DEMO_URL='https://furo.gembutcher.com/';
function lsGet(k,def){try{const v=localStorage.getItem(k);return v?JSON.parse(v):def;}catch(e){return def;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}

/* ---------- i 20 codici: posizione in metri, zona vaga per la griglia, frammento ----------
   Il 20 non sta per strada: è il premio di "Sos manifestos". Il 5 sta nel parcheggio sotterraneo (coordinate dell'interno). */
const CODES=[
  {...PXY('codice.01'),z:'Centro, in alto',f:'Sotto ogni nuraghe dorme un pugno.'},
  {...PXY('codice.02'),z:'Centro, sotto qualcosa',f:'Sotto Pont\'Ezzu l\'acqua parla piano. Ascoltala.'},
  {...PXY('codice.03'),z:'Centro, tra le scale',f:'Ogni tatuaggio è una promessa. Alcune si mantengono con i pugni.'},
  {...PXY('codice.04'),z:'Piazza Garibaldi',f:'Il Commendatore stringe tante mani. Dopo, contati le dita.'},
  {int:'garage',x:508,y:140,z:'Centro, sottoterra',f:'I corvi volano bassi quando sentono odore di paura.'},
  {...PXY('codice.06'),z:'Vicino allo studio',f:'Sa Cumpanzia non ha bandiere. Ha solo nomi.'},
  {...PXY('codice.07'),z:'Campagna verso ovest',f:'La Panda non si ferma a Ozieri. Arriva fino al mare.'},
  {...PXY('codice.08'),z:'Campagna verso Tula',f:'Tula guarda il lago. Il lago guarda chi se lo vuole prendere.'},
  {int:'tetto',x:246,y:30,z:'In alto, sopra i malati',f:'Chi si arrende torna a casa. Chi non si arrende torna in piazza.'},// sul tetto dell'ospedale, accanto all'eliporto (prima era allo stadio)
  {...PXY('codice.10'),z:'Un parco',f:'Le launeddas suonano anche quando nessuno balla.'},
  {...PXY('codice.11'),z:'San Nicola',f:'Amsicora ha perso una battaglia. Non ha perso il Logudoro.'},
  {...PXY('codice.12'),z:'Chilivani',f:'A Chilivani i treni passano. Uno, un giorno, si fermerà.'},
  {...PXY('codice.13'),z:'Chilivani, fuori',f:'Un\'Ape carica vale più di una berlina vuota.'},
  {...PXY('codice.14'),z:'Campagna di Buttule',f:'Dove finisce l\'asfalto comincia la parte vera della storia.'},
  {...PXY('codice.15'),z:'Nughedu San Nicolò',f:'Il revolver di Broccu aspetta ancora la mano giusta.'},
  {...PXY('codice.16'),z:'Ittireddu',f:'L\'acqua del Coghinas ha un padrone. Per adesso.'},
  {...PXY('codice.17'),z:'Centro, una piazza',f:'Una resolza non si presta. Si eredita.'},
  {...PXY('codice.18'),z:'Campagna verso Pattada',f:'Nel Logudoro le strade si ricordano chi le ha percorse di notte.'},
  {...PXY('codice.19'),z:'Centro, dove partono i bus',f:'Othieri è solo il primo capitolo.'},
  {reward:1,z:'Premio di "Sos manifestos"',f:'Ventidue secoli dopo, qualcuno rialza la testa. Ajò.'}];
let codTrovati=lsGet(DEMO_COD,[]);if(!Array.isArray(codTrovati))codTrovati=[];
const codeCount=()=>codTrovati.length;

// punto libero attaccato a un muro (se c'è) vicino a x,y: per adesivi e manifesti
function wallSpot(x,y){const s=freeSpotNear(x,y);for(let r=0;r<=160;r+=8)for(let k=0;k<(r?16:1);k++){const a=k*Math.PI/8,px=s.x+Math.cos(a)*r,py=s.y+Math.sin(a)*r;if(!freeCircle(px,py,7))continue;
  for(let j=0;j<8;j++){const b=j*Math.PI/4;if(solidAt(px+Math.cos(b)*11,py+Math.sin(b)*11))return{x:px,y:py,wa:b,wall:1};}}return{x:s.x,y:s.y,wa:0,wall:0};}
function codeSpot(c){if(!c.s)c.s=c.int?{x:c.x,y:c.y,wa:0,wall:1}:wallSpot(c.x*PXM,c.y*PXM);return c.s;}

// adesivo: rettangolo bianco, righe del codice a barre, mini Tanit arancione
const STK=(()=>{const c=document.createElement('canvas');c.width=40;c.height=26;const g=c.getContext('2d'),R=srnd(5);
  g.fillStyle='#f4f2ec';g.fillRect(1,1,38,24);g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1;g.strokeRect(1.5,1.5,37,23);
  g.fillStyle='#111';let x=4;while(x<26){const w=R()<.5?1:2;g.fillRect(x,4,w,14);x+=w+1+(R()*2|0);}g.font='bold 5px monospace';g.fillText('FURO',5,23);
  g.fillStyle='#e8762c';g.beginPath();g.arc(32,7,2.3,0,TAU);g.fill();g.fillRect(28,10.5,8,1.6);g.beginPath();g.moveTo(32,11);g.lineTo(35.5,21);g.lineTo(28.5,21);g.closePath();g.fill();return c;})();
let SCAN=null;// {c, t}: animazione del raggio rosso

function scanCode(i){const c=CODES[i];if(codTrovati.includes(i))return;SCAN={c,t:0,i};sfx('tick');tone(1750,.09,'square',.12);setTimeout(()=>tone(2350,.12,'square',.1),110);}
function codeFound(i){if(codTrovati.includes(i))return;codTrovati.push(i);lsSet(DEMO_COD,codTrovati);sfx('pick');
  const h=$('codehud');h.textContent='Codici '+codeCount()+'/20';h.classList.add('show');clearTimeout(h._t);h._t=setTimeout(()=>h.classList.remove('show'),3500);
  const f=$('frag');f.innerHTML='<small>Codice #'+(i+1)+'</small>«'+CODES[i].f+'»';f.classList.add('show');clearTimeout(f._t);f._t=setTimeout(()=>f.classList.remove('show'),5200);
  if(codeCount()>=20)setTimeout(()=>openEnd('balente'),3000);}

/* ---------- schermate: fine della prova, "Sei un vero balente", griglia dei codici ---------- */
function openEnd(mode){if(mode==='fine')lsSet(DEMO_FINE,1);const el=$('demoend'),cv=$('dstemma');
  if(LOGO.stemma){cv.width=LOGO.stemma.width;cv.height=LOGO.stemma.height;cv.getContext('2d').drawImage(LOGO.stemma,0,0);}
  const L=mode==='balente'?[`<h2>SEI UN VERO BALENTE</h2>`,`<p class="fr">«${CODES[19].f}»</p>`,`<p>Hai trovato tutti e 20 i codici nascosti di Othieri.</p>`,`<p><b>Ci vediamo nel gioco completo.</b></p>`]
   :[`<h2>FINE DELLA PROVA</h2>`,`<p>Hai chiuso la prima missione. Othieri è ancora tua: girala, esplorala, cerca quello che è nascosto.</p>`,
    `<p>Questa è la <b>versione di prova</b> di FURO. La grafica che vedi è quella dei primi test, fatta per mettere in piedi la città e la storia.</p>`,
    `<p>Il gioco vero lo stiamo ridisegnando da zero: personaggi disegnati a mano, animazioni vere, macchine, scontri, nuraghi. Sarà <b>molto più esplosivo</b>.</p>`,
    `<p class="cap"><b>Capitolo I · Othieri — in arrivo.</b></p>`,`<p class="cnt">Codici trovati: <b>${codeCount()} / 20</b></p>`,`<p class="cnt">Gioca e fai giocare: <b>furo.gembutcher.com</b></p>`];
  $('detext').innerHTML=L.map((s,k)=>s.replace(/^<(\w+)/,`<$1 style="animation-delay:${.55+k*.18}s"`)).join('');$('deshared').textContent='';
  el.style.display='flex';el.classList.remove('in');void el.offsetWidth;el.classList.add('in');paused=true;sfx('win');}
function closeEnd(){$('demoend').style.display='none';paused=false;}
$('deplay').addEventListener('click',()=>{sfx('tick');closeEnd();});
$('demenu').addEventListener('click',()=>{writeSave();location.reload();});
$('deshare').addEventListener('click',async()=>{const url=DEMO_URL,d={title:'FURO – Othieri',text:'FURO, la versione di prova: Othieri è tua. Provala!',url},o=$('deshared');
  if(navigator.share){try{await navigator.share(d);return;}catch(e){if(e&&e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(url);o.textContent='Link copiato: '+url;}catch(e){o.textContent='Copia questo link: '+url;}});
function openCodes(){const g=$('codegrid');g.innerHTML=CODES.map((c,i)=>codTrovati.includes(i)?`<div class="cd on"><b>#${i+1}</b><span>${c.z}</span><i>«${c.f}»</i></div>`:`<div class="cd"><b>#${i+1}</b><span>${c.z}</span><i>???</i></div>`).join('');
  $('codetot').textContent=codeCount()+' / 20';$('codes').style.display='flex';paused=true;}
$('codesclose').addEventListener('click',()=>{$('codes').style.display='none';paused=false;});
$('pdemo').addEventListener('click',()=>{setPause(false);openEnd(codeCount()>=20?'balente':'fine');});
$('pcodes').addEventListener('click',()=>{setPause(false);openCodes();});

/* ---------- bus ARST: viaggio rapido tra le fermate della stessa linea ---------- */
const STOPS=FERMATE.map(f=>({n:f[0].toLowerCase().replace(/(^|[\s.'(-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/ Fs$/,' FS').replace(/`/g,'\''),x:f[1]*PXM,y:f[2]*PXM,l:f[3]}));
function stopSpot(s){if(!s.s)s.s=freeSpotNear(s.x,s.y);return s.s;}
function openBus(s){const seen=new Set([s.n]),out=[];for(const o of STOPS){if(seen.has(o.n)||!o.l.some(l=>s.l.includes(l))||Math.hypot(o.x-s.x,o.y-s.y)<3000)continue;seen.add(o.n);out.push(o);}
  out.sort((a,b)=>a.n.localeCompare(b.n,'it'));$('bustitle').textContent='Fermata '+s.n;$('bussub').textContent='Bus ARST: scegli dove scendere.';
  const L=$('buslist');L.innerHTML='';for(const o of out){const b=document.createElement('button');b.innerHTML=`${o.n}<small>${fmtD(Math.hypot(o.x-s.x,o.y-s.y)/PXM)}</small>`;b.onclick=()=>busGo(o,o.l.find(l=>s.l.includes(l)));L.appendChild(b);}
  if(!out.length)L.innerHTML='<p>Da qui non parte nessuna linea.</p>';$('busov').style.display='flex';paused=true;sfx('tick');}
$('busclose').addEventListener('click',()=>{$('busov').style.display='none';paused=false;});
function busGo(o,line,treno){$('busov').style.display='none';const f=$('fade');
  $('fadetxt').innerHTML=`<div class="veh">${treno?'🚆':'🚌'}</div>${line?line+' · ':''}In viaggio verso ${o.n}…`;f.style.display='flex';paused=true;
  noise(1.4,.12,260);tone(82,1.4,'sawtooth',.05,70);
  setTimeout(()=>{const p=stopSpot(o);player.x=p.x;player.y=p.y;player.lv=-1;player.br=null;cam.x=p.x;cam.y=p.y;curDistrict=districtAt(p.x,p.y);showDistrict(curDistrict);
    for(let k=0;k<25;k++)manageSpawns();setTimeout(()=>{f.style.display='none';paused=false;banner(o.n,treno?'Arrivato in treno':'Arrivato in bus',2000);},500);},1300);}

// treno Chilivani ↔ Oschiri (linea Chilivani – Olbia): stesso viaggio rapido del bus
const STAZ=[['chilivani','Stazione di Chilivani',24660,22608],['oschiri','Stazione di Oschiri',39468,11078]].map(([k,n,x,y])=>{const v=PXY('treno.'+k,x,y,'Treno: fermata '+n);return{n,x:v.x*PXM,y:v.y*PXM};});
function openTrain(s){$('bustitle').textContent=s.n;$('bussub').textContent='Treno della linea Chilivani – Olbia: scegli dove scendere.';const L=$('buslist');L.innerHTML='';
  for(const o of STAZ){if(o===s)continue;const b=document.createElement('button');b.innerHTML=`${o.n}<small>${fmtD(Math.hypot(o.x-s.x,o.y-s.y)/PXM)}</small>`;b.onclick=()=>busGo(o,'Chilivani – Olbia',1);L.appendChild(b);}
  $('busov').style.display='flex';paused=true;sfx('tick');}

/* ---------- missioni secondarie (personaggi inventati) ---------- */
Object.assign(SPEAKERS,{bonaria:{n:'Tzia Bonaria',c:'#e8b86a'},annetta:{n:'Tzia Annetta',c:'#e8b86a'},bachis:{n:'Tziu Bachis',c:'#9fd38a'},larentu:{n:'Tziu Larentu',c:'#7bc7e3'},
  peppina:{n:'Tzia Peppina',c:'#e07ac0'},antoni:{n:'Antoni',c:'#f2b632'}});
Object.assign(ITEMS,{cesta:{n:'Cesta di pane e dolci',ic:'🧺',d:'Per Tzia Annetta. Calda: non sbatterla.'},manifesti:{n:'Manifesti',ic:'📜',d:'Da attaccare sui muri, senza farti vedere.'}});
const VECCHIO=(o)=>Object.assign({pants:0,width:1,h:.95},o);
const NPCS=[
  {id:'pane',who:'bonaria',...PXY('npc.bonaria'),look:VECCHIO({sex:'f',skin:1,hairHex:'#9a9a9a',hs:'chignon',shirtHex:'#2a2230',top:'cappotto',bottom:'gonna',width:1.06,h:.93})},
  {id:'ape',who:'bachis',...PXY('npc.bachis'),look:VECCHIO({sex:'m',skin:2,hairHex:'#a0a0a0',hs:'pelato',shirtHex:'#5a5048',top:'giubbotto',pants:2,width:1.1,beard:'corta'})},
  {id:'postale',who:'larentu',...PXY('npc.larentu'),look:VECCHIO({sex:'m',skin:1,hairHex:'#d0d0d0',hs:'corti',shirtHex:'#2c5aa0',top:'felpa',pants:1,glasses:1,h:.97})},
  {id:'manifesti',who:'antoni',...PXY('npc.antoni'),look:VECCHIO({sex:'m',skin:3,hairHex:'#1a1410',hs:'sfumati',shirtHex:'#1d1d1f',top:'felpa',width:1.05,beard:'curata',h:1})}];
const QDEST={annetta:{...PXY('npc.annetta'),look:VECCHIO({sex:'f',skin:1,hairHex:'#bdbdbd',hs:'raccolti',shirtHex:'#3a2a40',top:'cappotto',bottom:'gonna',h:.92})},
  peppina:{...PXY('npc.peppina'),look:VECCHIO({sex:'f',skin:2,hairHex:'#7a5a3a',hs:'caschetto',shirtHex:'#6e4aa8',top:'maglietta',bottom:'gonna'})}};
let sqFatte=lsGet(DEMO_SEC,{});
const sqOpen=()=>M1.step>=6;
let QST=null;// missione secondaria in corso: {id, ...}
function npcSpot(n){if(!n.s)n.s=freeSpotNear(n.x*PXM,n.y*PXM);return n.s;}
function sqDone(id,money,txt){sqFatte[id]=1;lsSet(DEMO_SEC,sqFatte);giveMoney(money,txt);banner('MISSIONE COMPIUTA',txt+' · +'+money+' €',3600);sfx('win');QST=null;SIDE=null;}
function sqFail(t,sub){banner(t,sub,3000);sfx('hurt');sqAbort();}
function sqAbort(){if(!QST)return;if(QST.id==='pane')removeItem('cesta');if(QST.id==='postale')removeItem('pacco');if(QST.id==='manifesti'){removeItem('manifesti',99);NIGHT.on=0;GUARDS.length=0;}
  QST=null;if(SIDE&&SIDE.demo)SIDE=null;}
{const go=gameOver;gameOver=function(t){sqAbort();return go(t);};}
function talk(n){if(sqFatte[n.id]){say([[n.who,pick(['Grazie ancora, {nome}.','Bona fortuna, fizu meu.','Se ripassi di qui, il caffè è pronto.'])]]);return;}
  if(SIDE){banner('Hai già un lavoretto','Finisci prima quello',1800);return;}startSQ(n.id);}
function startSQ(id){const n=NPCS.find(q=>q.id===id),sp=npcSpot(n);
  if(id==='pane')say([['bonaria','Oh, {nome}! Mi fai un favore? Mia sorella Annetta sta giù vicino alla chiesa del Loreto.'],['bonaria','Le ho fatto il pane e i dolci, sono appena usciti dal forno. Portaglieli finché sono caldi.'],
      ['bonaria','E piano, eh! Se sbatti la cesta mi rovini tutto.'],['tu','Corro, tzia. Piano, ma corro.']],()=>{const d=QDEST.annetta,t=freeSpotNear(d.x*PXM,d.y*PXM),dist=Math.hypot(t.x-player.x,t.y-player.y)/PXM,T=Math.round(dist/6.5+30);
      addItem('cesta');QST={id,cesta:100,lastSp:0,lastHp:player.hp};SIDE={demo:1,t:'Su pane de s\'ora',text:'',target:t,timer:T,max:T};paneText();});
  else if(id==='ape')say([['bachis','Tue ses {nome}? Mi hanno detto che guidi bene. Vediamo.'],['bachis','Questa è la mia Ape. Fai il giro del paese tra i punti verdi e torna intero.'],
      ['bachis','Sotto il tempo d\'oro ti offro da bere per un mese. Ajò!']],()=>{const c=makeCar(0,0,0,null);const p=freeSpotNear(sp.x+40,sp.y+20);c.x=p.x;c.y=p.y;c.model='ape';c.color='#8fb6d6';cars.push(c);
      QST={id,ape:c,cp:null,k:0,t:0,out:0};SIDE={demo:1,t:'S\'Ape de tziu Bachis',text:'Sali sull\'Ape di tziu Bachis',target:c};});
  else if(id==='postale')say([['larentu','Ehi, {nome}. Ho un pacco per Tzia Peppina, a Tula, e le gambe non mi portano più.'],['larentu','Il bus parte da qui, dalla fermata di piazza San Sebastiano. Ti avvicini al palo blu e tocchi BUS.'],
      ['larentu','Scegli Tula Municipio e in un attimo sei là. Più comodo della Panda, e non paghi benzina.']],()=>{const d=QDEST.peppina,t=freeSpotNear(d.x*PXM,d.y*PXM);addItem('pacco');
      QST={id};SIDE={demo:1,t:'Su postale',text:'Porta il pacco a Tzia Peppina, a Tula. Prendi il bus qui in piazza.',target:t};});
  else if(id==='manifesti')say([['antoni','Ssst. Sei tu {nome}? Gem mi ha parlato di te.'],['antoni','Stanotte la gente deve svegliarsi e trovare i nostri manifesti sui muri. Cinque, nei punti segnati.'],
      ['antoni','Occhio: i Corvos girano di ronda con le torce. Se ti vedono, scappa e riprova. Niente risse, stanotte.']],()=>{addItem('manifesti',5);manifestiStart();});
  sfx('pick');}
function paneText(){SIDE.text='Porta la cesta a Tzia Annetta, vicino alla chiesa del Loreto · cesta '+Math.max(0,Math.round(QST.cesta))+'%';}

// "Sos manifestos": notte, cinque muri, ronde dei Corvos (inventati) con le torce
const NIGHT={on:0,v:0};const GUARDS=[];let POSTERS=[];
const PPOS=P('mis.manifesti_muri');
const CORVO_LOOK={sex:'m',skin:2,hairHex:'#111',hs:'rasato',shirtHex:'#3a3d42',top:'giubbotto',pants:0,width:1.12,h:1.02};
function manifestiStart(){NIGHT.on=1;POSTERS=PPOS.map(([x,y])=>Object.assign(wallSpot(x*PXM,y*PXM),{ok:0}));GUARDS.length=0;
  for(let i=0;i<4;i++){const h=POSTERS[(i+1)%5],pts=edgePointsNear(h.x,h.y,0,420,E=>E.ped);if(!pts.length)continue;
    pts.sort((a,b)=>Math.hypot(EDGES[a[0]].p[2*a[1]]-h.x,EDGES[a[0]].p[2*a[1]+1]-h.y)-Math.hypot(EDGES[b[0]].p[2*b[1]]-h.x,EDGES[b[0]].p[2*b[1]+1]-h.y));
    const [e,k]=pts[0],E=EDGES[e],g={x:E.p[2*k],y:E.p[2*k+1],a:0,e,dir:1,k:Math.max(1,k),side:1,walk:0,home:{x:h.x,y:h.y},st:'ronda',lost:0,look:CORVO_LOOK};if(g.k>=E.n)g.k=E.n-1;GUARDS.push(g);}
  QST={id:'manifesti',start:{x:player.x,y:player.y},n:0};SIDE={demo:1,t:'Sos manifestos',text:'',target:POSTERS[0]};manText();banner('Si fa notte','Attacca 5 manifesti senza farti vedere',2600);}
function manText(){SIDE.text='Attacca i manifesti sui muri segnati: '+QST.n+'/5';let b=null,bd=1e18;for(const p of POSTERS)if(!p.ok){const d=Math.hypot(p.x-player.x,p.y-player.y);if(d<bd){bd=d;b=p;}}if(b)SIDE.target=b;}
function seen(g){const dx=player.x-g.x,dy=player.y-g.y,d=Math.hypot(dx,dy);if(d>150||INT)return false;if(d>30&&Math.abs(angDiff(Math.atan2(dy,dx),g.a))>.62)return false;
  for(let s=12;s<d;s+=12)if(solidAt(g.x+dx/d*s,g.y+dy/d*s))return false;return true;}
function guardsUpdate(dt){let chase=false;
  for(const g of GUARDS){const dx=player.x-g.x,dy=player.y-g.y,d=Math.hypot(dx,dy);
    if(g.st!=='caccia'&&seen(g)){g.st='caccia';g.lost=0;sfx('grunt');banner('TI HANNO VISTO!','Scappa e riprova',1800);}
    if(g.st==='caccia'){chase=true;g.a=Math.atan2(dy,dx);const sp=88,nx=g.x+dx/d*sp*dt,ny=g.y+dy/d*sp*dt;if(freeCircle(nx,g.y,7))g.x=nx;if(freeCircle(g.x,ny,7))g.y=ny;g.walk+=dt*16;
      if(d<16&&!player.inCar){caught();return true;}
      g.lost=(d>300||!seen(g))?g.lost+dt:0;if(g.lost>3.5){g.st='ronda';const pts=edgePointsNear(g.x,g.y,0,300,E=>E.ped);if(pts.length){const [e,k]=pick(pts);g.e=e;g.k=Math.max(1,Math.min(EDGES[e].n-1,k));}}continue;}
    let [tx,ty]=pedTarget(g);if(Math.hypot(tx-g.x,ty-g.y)<6){g.k++;if(g.k>=EDGES[g.e].n){if(Math.hypot(g.x-g.home.x,g.y-g.home.y)>420){g.dir=-g.dir;g.k=1;}else pedNext(g);}[tx,ty]=pedTarget(g);}
    const ex=tx-g.x,ey=ty-g.y,l=Math.hypot(ex,ey)||1,ta=Math.atan2(ey,ex);g.x+=ex/l*30*dt;g.y+=ey/l*30*dt;g.a+=angDiff(ta,g.a)*Math.min(1,dt*4);g.walk+=dt*9;}
  return chase;}
function caught(){sfx('hurt');flashHurt();banner('BECCATO','Ti hanno preso: ricomincia da dove sei partito',2600);const s=freeSpotNear(QST.start.x,QST.start.y);player.x=s.x;player.y=s.y;cam.x=s.x;cam.y=s.y;
  for(const g of GUARDS){g.st='ronda';g.lost=0;}const keep=QST;manifestiReset(keep);}
function manifestiReset(q){for(const g of GUARDS){const pts=edgePointsNear(g.home.x,g.home.y,0,260,E=>E.ped);if(pts.length){const [e,k]=pick(pts);g.e=e;g.k=Math.max(1,Math.min(EDGES[e].n-1,k));g.x=EDGES[e].p[2*g.k];g.y=EDGES[e].p[2*g.k+1];}}}
function postPoster(p){p.ok=1;QST.n++;removeItem('manifesti');sfx('pick');noise(.15,.15,3000);manText();
  if(QST.n>=5){NIGHT.on=0;GUARDS.length=0;sqDone('manifesti',50,'Sos manifestos');setTimeout(()=>{if(!codTrovati.includes(19))codeFound(19);},1800);}}

// "S'Ape de tziu Bachis": checkpoint per il centro, tre tempi
const CPM=P('mis.ape_checkpoint');
function apeStart(){const q=QST,pts=CPM.map(([x,y])=>{const n=nearestDriveNode(x*PXM,y*PXM);return{n,x:NODES[2*n],y:NODES[2*n+1]};});
  let L=0,prev=nearestDriveNode(q.ape.x,q.ape.y);for(const p of pts){const w=astar(prev,p.n);let l=0,px=NODES[2*prev],py=NODES[2*prev+1];if(w)for(let i=0;i<w.length;i+=2){l+=Math.hypot(w[i]-px,w[i+1]-py);px=w[i];py=w[i+1];}else l=Math.hypot(p.x-px,p.y-py)*1.4;L+=l;prev=p.n;}
  q.cp=pts;q.k=0;q.t=0;q.oro=Math.round(L/150);q.arg=Math.round(L/118);q.bro=Math.round(L/92);SIDE.timer=SIDE.max=q.bro;SIDE.target=pts[0];apeText();banner('VIA!','Oro '+q.oro+' s · Argento '+q.arg+' s · Bronzo '+q.bro+' s',2600);sfx('drum');}
function apeText(){const q=QST;SIDE.text='Checkpoint '+(q.k+1)+'/'+q.cp.length+' · oro sotto '+q.oro+' s';}

function sqUpdate(dt){const q=QST;if(!q)return;
  if(SIDE&&SIDE.timer!==undefined&&(q.id!=='ape'||q.cp)){SIDE.timer-=dt;if(SIDE.timer<=0){if(q.id==='pane')sqFail('Troppo tardi','Il pane si è freddato');else sqFail('FUORI TEMPO',q.late||'Tziu Bachis scuote la testa: riprova');return;}}
  if(INT)return;const tg=SIDE&&SIDE.target,d=tg?Math.hypot(player.x-tg.x,player.y-tg.y):1e9,slow=!player.inCar||Math.hypot(player.inCar.vx,player.inCar.vy)<60;
  if(q.id==='pane'){const c=player.inCar;let hit=0;if(c){const s=Math.hypot(c.vx,c.vy);if(q.lastSp-s>110)hit=(q.lastSp-s)/5;q.lastSp=s;}else q.lastSp=0;
    if(player.hp<q.lastHp-1)hit+=15;q.lastHp=player.hp;
    if(hit>0){q.cesta-=hit;paneText();if(q.cesta<=0){sqFail('La cesta si è rovinata','Pane e dolci per terra: riprova');return;}banner('Attento alla cesta!',Math.round(q.cesta)+'%',1300);sfx('hit');}
    if(d<45&&slow){removeItem('cesta');say([['annetta','Ma che bello! E ancora caldo. Bonaria pensa sempre a tutto.'],['annetta','Tieni, fizu meu, per il disturbo.']]);sqDone('pane',30+Math.round(q.cesta/5),'Su pane de s\'ora');}}
  else if(q.id==='ape'){const inApe=player.inCar===q.ape;
    if(!q.cp){SIDE.target=q.ape;if(inApe){q.ape.max=230;q.ape.acc=330;apeStart();}return;}
    if(inApe){q.ape.max=230;q.out=0;}else{q.out+=dt;if(q.out>10){sqFail('Hai lasciato l\'Ape','La gara è finita: riprova');return;}if(q.out<dt*1.5)banner('Torna sull\'Ape!','Hai 10 secondi',1500);}
    if(inApe&&d<55){q.k++;sfx('pick');if(q.k>=q.cp.length){const t=SIDE.max-SIDE.timer,m=t<=q.oro?['ORO',60]:t<=q.arg?['ARGENTO',40]:['BRONZO',25];
        sqDone('ape',m[1],'Medaglia d\''+m[0].toLowerCase()+' · '+t.toFixed(1)+' s');return;}SIDE.target=q.cp[q.k];apeText();}}
  else if(q.id==='postale'){if(d<40&&!player.inCar){removeItem('pacco');say([['peppina','Il pacco di Larentu! Allora il bus funziona ancora.'],['peppina','Grazie, {nome}. Torna quando vuoi: da qui il bus riparte per Ozieri.']]);sqDone('postale',35,'Su postale');}}
  else if(q.id==='manifesti'){const ch=guardsUpdate(dt);q.chase=ch;if(QST)manText();}}

/* ---------- azione contestuale (un solo pulsante) ---------- */
let ACT=null,actKey='';const bAct=$('btnAct');
function setAct(label,fn){ACT=label?{label,fn}:null;const k=label||'';if(k!==actKey){actKey=k;bAct.textContent=k;document.body.classList.toggle('act',!!k);}}
bAct.addEventListener('pointerdown',e=>{e.preventDefault();if(ACT&&!paused&&!dlgOpen)ACT.fn();});
addEventListener('keydown',e=>{if(e.code==='KeyR'&&ACT&&!paused&&!dlgOpen&&started)ACT.fn();});
function demoTick(dt){if(SCAN){SCAN.t+=dt;if(SCAN.t>.8){const i=SCAN.i;SCAN=null;codeFound(i);}}
  sqUpdate(dt);ospTick(dt);NIGHT.v+=(NIGHT.on-NIGHT.v)*Math.min(1,dt*1.5);
  if(dlgOpen||SCAN||(INT&&INT!==GARAGE&&!INT.act)){setAct(null);return;}
  const foot=!player.inCar;let best=null,bd=1e9;
  for(let i=0;i<19;i++){const c=CODES[i];if(codTrovati.includes(i)||(c.int?(c.int==='garage'?INT!==GARAGE:!INT||INT.id!==c.int):!!INT))continue;if(!c.int&&(Math.abs(c.x*PXM-player.x)>900||Math.abs(c.y*PXM-player.y)>900))continue;
    const s=codeSpot(c),d=Math.hypot(s.x-player.x,s.y-player.y);if(d<50&&d<bd){bd=d;best=i;}}
  if(best!==null){const i=best;setAct('SCANSIONA',()=>scanCode(i));return;}
  if(INT){if(!ospAct())setAct(null);return;}
  if(ospAct())return;
  if(QST&&QST.id==='manifesti'&&foot&&!QST.chase){for(const p of POSTERS)if(!p.ok&&Math.hypot(p.x-player.x,p.y-player.y)<30){setAct('ATTACCA',()=>postPoster(p));return;}}
  if(sqOpen()&&foot)for(const n of NPCS){if(Math.abs(n.x*PXM-player.x)>200||Math.abs(n.y*PXM-player.y)>200)continue;const s=npcSpot(n);if(Math.hypot(s.x-player.x,s.y-player.y)<34){setAct('PARLA',()=>talk(n));return;}}
  if(foot)for(const s of STOPS){if(Math.abs(s.x-player.x)>300||Math.abs(s.y-player.y)>300)continue;const p=stopSpot(s);if(Math.hypot(p.x-player.x,p.y-player.y)<36){setAct('BUS',()=>openBus(s));return;}}
  if(foot)for(const s of STAZ){if(Math.abs(s.x-player.x)>300||Math.abs(s.y-player.y)>300)continue;const p=stopSpot(s);if(Math.hypot(p.x-player.x,p.y-player.y)<40){setAct('TRENO',()=>openTrain(s));return;}}
  setAct(null);}

/* ---------- disegno ---------- */
function drawSticker(s,i){const p=.5+.5*Math.sin(time*4+i),d=Math.hypot(s.x-player.x,s.y-player.y);if(d>320)return;ctx.save();ctx.globalAlpha=Math.min(1,(320-d)/100);
  const ox=s.wall?Math.cos(s.wa)*7:6,oy=s.wall?Math.sin(s.wa)*7:-4;ctx.translate(s.x+ox,s.y+oy);
  if(!s.wall){ctx.fillStyle='#6a6e74';ctx.fillRect(-7.5,1,2,9);ctx.fillStyle='rgba(0,0,0,.3)';circ(ctx,-6.5,10,2,1);}
  if(d<50){ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,226,140,${.1+.14*p})`;circ(ctx,0,0,7+2*p,1);ctx.globalCompositeOperation='source-over';}
  ctx.drawImage(STK,-5,-3.25,10,6.5);
  if(SCAN&&SCAN.c===CODES[i]){const u=SCAN.t/.8,x=-5+10*(u<.5?u*2:2-u*2);ctx.fillStyle='rgba(255,40,30,.35)';ctx.fillRect(-7,-5,14,10);ctx.strokeStyle='#ff2a1e';ctx.lineWidth=.8;ctx.shadowColor='#ff2a1e';ctx.shadowBlur=6;
    ctx.beginPath();ctx.moveTo(x,-5);ctx.lineTo(x,5);ctx.stroke();ctx.shadowBlur=0;}
  ctx.restore();}
function demoDraw(vis){
  for(let i=0;i<19;i++){const c=CODES[i];if(c.int||codTrovati.includes(i)||!c.s)continue;if(vis(c.s))drawSticker(c.s,i);}
  for(const s of STOPS){if(!s.s||!vis(s.s))continue;const p=s.s;ctx.fillStyle='rgba(0,0,0,.3)';circ(ctx,p.x+9,p.y+2,2.5,1);ctx.fillStyle='#7a7f86';ctx.fillRect(p.x+7,p.y-10,2,12);
    ctx.fillStyle='#1d4fa8';rr(p.x+2,p.y-17,12,8,1.5);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 4px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ARST',p.x+8,p.y-13);}
  for(const s of STAZ){if(!s.s||!vis(s.s))continue;const p=s.s;ctx.fillStyle='rgba(0,0,0,.3)';circ(ctx,p.x+9,p.y+2,2.5,1);ctx.fillStyle='#7a7f86';ctx.fillRect(p.x+7,p.y-12,2,14);
    ctx.fillStyle='#2a2d33';rr(p.x-1,p.y-20,18,9,1.5);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 4px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('STAZIONE',p.x+8,p.y-15.5);}
  if(QST&&QST.id==='manifesti')for(const p of POSTERS){if(!vis(p))continue;ctx.save();ctx.translate(p.x+Math.cos(p.wa)*7,p.y+Math.sin(p.wa)*7);ctx.rotate(p.wa+Math.PI/2);
    if(p.ok){ctx.fillStyle='#efe6cf';ctx.fillRect(-6,-4,12,8);ctx.fillStyle='#c0392b';ctx.fillRect(-5,-3,10,2);ctx.fillStyle='#e8762c';circ(ctx,0,1.5,1.6,1);}
    else{ctx.strokeStyle='rgba(255,255,255,.7)';ctx.setLineDash([2,2]);ctx.lineWidth=.8;ctx.strokeRect(-6,-4,12,8);ctx.setLineDash([]);}ctx.restore();}
  if(sqOpen())for(const n of NPCS){if(!n.s){if(Math.abs(n.x*PXM-player.x)>1500||Math.abs(n.y*PXM-player.y)>1500)continue;npcSpot(n);}if(!vis(n.s))continue;
    const a=Math.atan2(player.y-n.s.y,player.x-n.s.x);ctx.save();ctx.translate(n.s.x,n.s.y);ctx.rotate(a);drawPerson(ctx,n.look,{walk:0,a});ctx.restore();}
  ospDraw(vis);
  {const k=QST&&(QST.id==='pane'?'annetta':QST.id==='postale'?'peppina':null),t=k&&SIDE&&SIDE.target;
    if(t&&vis(t)){ctx.save();ctx.translate(t.x,t.y);ctx.rotate(Math.PI/2);drawPerson(ctx,QDEST[k].look,{walk:0,a:Math.PI/2});ctx.restore();}}
  for(const g of GUARDS){if(!vis(g))continue;ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.a);drawPerson(ctx,g.look,{walk:g.walk,a:g.a});ctx.fillStyle='#111';ctx.fillRect(3,4,2,3);ctx.restore();}}
function demoDrawTop(){ospDrawTop();if(!sqOpen()||SIDE)return;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const n of NPCS){if(sqFatte[n.id]||!n.s)continue;const b=Math.sin(time*4)*2,x=n.s.x,y=n.s.y-24+b;ctx.fillStyle='rgba(0,0,0,.35)';circ(ctx,x+1,y+1,7,1);ctx.fillStyle='#f2b632';circ(ctx,x,y,7,1);
    ctx.strokeStyle='#111';ctx.lineWidth=1.2;circ(ctx,x,y,7,0);ctx.fillStyle='#111';ctx.font='900 10px Rubik, sans-serif';ctx.fillText('!',x,y+.5);}}
function demoDrawInt(){for(let i=0;i<19;i++){const c=CODES[i];if(c.int&&!codTrovati.includes(i)&&(c.int==='garage'?INT===GARAGE:INT&&INT.id===c.int))drawSticker(codeSpot(c),i);}}
// notte: velo blu scuro con la luce attorno al giocatore e le torce delle ronde (coordinate dello schermo)
const NIGHTCV=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(128,128,0,128,128,128);
  gr.addColorStop(0,'rgba(4,8,24,0)');gr.addColorStop(.35,'rgba(4,8,24,.25)');gr.addColorStop(1,'rgba(4,8,24,.86)');g.fillStyle=gr;g.fillRect(0,0,256,256);return c;})();
function demoDrawScreen(){ospDrawScreen();if(NIGHT.v<.02||INT)return;const z=cam.z,px=(player.x-cam.x)*z+W/2,py=(player.y-cam.y)*z+H/2,R=Math.min(W,H)*.5;ctx.globalAlpha=NIGHT.v;
  ctx.drawImage(NIGHTCV,px-R,py-R,2*R,2*R);ctx.fillStyle='rgba(4,8,24,.86)';ctx.fillRect(0,0,W,Math.max(0,py-R));ctx.fillRect(0,py+R,W,H);ctx.fillRect(0,py-R,Math.max(0,px-R),2*R);ctx.fillRect(px+R,py-R,W,2*R);
  ctx.globalCompositeOperation='lighter';for(const g of GUARDS){const x=(g.x-cam.x)*z+W/2,y=(g.y-cam.y)*z+H/2;if(x<-200||y<-200||x>W+200||y>H+200)continue;const r=150*z;
    ctx.fillStyle=g.st==='caccia'?'rgba(255,90,60,.2)':'rgba(255,214,140,.16)';ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,r,g.a-.62,g.a+.62);ctx.closePath();ctx.fill();}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;}
function demoMini(c,ox,oy,sc){if(!sqOpen())return;for(const n of [...NPCS.filter(n=>!sqFatte[n.id]).map(n=>({x:n.x*PXM,y:n.y*PXM})),...ospMarks()]){const x=(n.x-ox)*sc,y=(n.y-oy)*sc;if(x<0||y<0||x>c.canvas.width||y>c.canvas.height)continue;
  c.fillStyle='#f2b632';c.strokeStyle='#111';c.lineWidth=1.5;c.beginPath();c.arc(x,y,6,0,6.283);c.fill();c.stroke();c.fillStyle='#111';c.font='900 9px Rubik';c.textAlign='center';c.textBaseline='middle';c.fillText('!',x,y+.5);}}
function demoBig(c,X,Y,s){if(s>(bW/30000))for(const st of STOPS){const x=X(st.x),y=Y(st.y);if(x<-10||y<-10||x>bW+10||y>bH+10)continue;c.fillStyle='#1d4fa8';c.strokeStyle='#fff';c.lineWidth=1.5;c.fillRect(x-4,y-4,8,8);c.strokeRect(x-4,y-4,8,8);}
  for(const st of STAZ){const x=X(st.x),y=Y(st.y);if(x<-12||y<-12||x>bW+12||y>bH+12)continue;c.fillStyle='#2a2d33';c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(x,y,8,0,6.283);c.fill();c.stroke();
    c.font='10px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🚆',x,y+.5);}
  if(sqOpen())for(const n of [...NPCS.filter(n=>!sqFatte[n.id]).map(n=>({x:n.x*PXM,y:n.y*PXM})),...ospMarks()]){const x=X(n.x),y=Y(n.y);c.fillStyle='#f2b632';c.strokeStyle='#111';c.lineWidth=2;c.beginPath();c.arc(x,y,8,0,6.283);c.fill();c.stroke();
    c.fillStyle='#111';c.font='900 11px Rubik';c.textAlign='center';c.textBaseline='middle';c.fillText('!',x,y+.5);}}
