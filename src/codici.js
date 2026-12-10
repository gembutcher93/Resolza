/* =====================================================================
   FURO 0.23 – i 10 codici dal vero: QR stampati e attaccati per Ozieri (tools/qr.mjs).
   Nel gioco ci sono solo le impronte (SHA-256 con il sale) da src/codici-vero.json: i codici in chiaro non stanno qui.
   Si sbloccano aprendo il gioco con ?c=CODICE o scrivendolo in Pausa → Codici → Dal vero.
   Ricompense cosmetiche (Panda, furgone di Bachisia, Gem, coppola, graffito); tutti e 10 = Panda con la livrea FURO.
   ===================================================================== */
const SALE_VERO='furo·othieri·dal-vero·2026',CV=CODVERO.codici,LS_CV='furo_codici_vero',LS_CVLOCK='furo_codici_vero_blocco',LS_CVPANDA='furo_panda_colore';
let cvTrovati=lsGet(LS_CV,[]);if(!Array.isArray(cvTrovati))cvTrovati=[];
let cvErr=lsGet(LS_CVLOCK,{n:0,t:0});
const cvNorm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const cvHas=t=>cvTrovati.some(i=>CV[i]&&CV[i].r.tipo===t),cvAll=()=>cvTrovati.length>=CV.length;
async function cvHash(c){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(SALE_VERO+c));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
// controlla un codice: dopo 5 errori di fila si aspetta 30 secondi (anche ricaricando la pagina)
async function cvTry(raw){const now=Date.now();
  if(cvErr.t>now)return{msg:'Troppi tentativi sbagliati: riprova tra '+Math.ceil((cvErr.t-now)/1000)+' secondi.'};
  const c=cvNorm(raw);let i=-1;if(c.length===8&&window.crypto&&crypto.subtle){const h=await cvHash(c);i=CV.findIndex(x=>x.h===h);}
  if(i<0){cvErr.n=(cvErr.n||0)+1;const lock=cvErr.n>=5;if(lock)cvErr={n:0,t:now+30000};lsSet(LS_CVLOCK,cvErr);
    return{msg:lock?'Codice non valido. Hai sbagliato 5 volte: aspetta 30 secondi e riprova.':'Codice non valido. Controlla le lettere e riprova.'};}
  cvErr={n:0,t:0};lsSet(LS_CVLOCK,cvErr);
  if(cvTrovati.includes(i))return{ok:1,i,old:1};
  cvTrovati.push(i);lsSet(LS_CV,cvTrovati);if(CV[i].r.tipo==='panda'||cvAll())lsSet(LS_CVPANDA,cvAll()?'furo':i);cvApply();return{ok:1,i};}

/* ---------- ricompense ---------- */
const PANDA=cars.find(c=>c.model==='panda'&&c.color==='#e8c13a');if(PANDA){PANDA.keep=1;PANDA.mine=1;}
const GEM_MAGLIA0={shirtHex:STAFF_LOOK.gem.shirtHex,print:STAFF_LOOK.gem.print,jersey:STAFF_LOOK.gem.jersey,trim:STAFF_LOOK.gem.trim};
function cvApply(){
  if(PANDA){const s=lsGet(LS_CVPANDA,null);PANDA.livery=s==='furo'&&cvAll();PANDA.color=PANDA.livery?'#17181b':(s!==null&&cvTrovati.includes(s)&&CV[s].r.colore)||'#e8c13a';
    PANDA.scacchi=cvHas('scacchi')&&!PANDA.livery;PANDA.neon=cvHas('neon');}
  Object.assign(STAFF_LOOK.gem,cvHas('maglia')?{shirtHex:'#17181b',print:'#e8762c',jersey:'',trim:'#e8762c'}:GEM_MAGLIA0);
  if(cvHas('coppola')&&player.look&&player.look.cap===undefined){player.look.cap=1;player.look.capHex='#2e2620';lookChanged(player.look);}}
cvApply();
// sprite fatti una volta: neon sotto, tetto a scacchi, livrea FURO, adesivo del furgone
const CVSPR=(()=>{const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w*3;c.height=h*3;const g=c.getContext('2d');g.scale(3,3);f(g);return c;};
  return{neon:mk(60,36,g=>{const gr=g.createRadialGradient(30,18,2,30,18,26);gr.addColorStop(0,'rgba(255,140,40,.75)');gr.addColorStop(.6,'rgba(255,110,30,.28)');gr.addColorStop(1,'rgba(255,110,30,0)');g.fillStyle=gr;g.save();g.translate(30,18);g.scale(1,.62);g.translate(-30,-18);g.beginPath();g.arc(30,18,26,0,6.283);g.fill();g.restore();}),
    scacchi:mk(16,13,g=>{for(let i=0;i<6;i++)for(let j=0;j<5;j++){g.fillStyle=(i+j)%2?'#f4f2ec':'#111';g.fillRect(i*2.66,j*2.66,2.66,2.66);}}),
    livrea:mk(38,19,g=>{g.fillStyle='#e8762c';g.fillRect(0,7.3,38,1.4);g.fillRect(0,10.3,38,1.4);g.fillStyle='#f2b632';g.font='900 4.2px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('FURO',15,9.5);}),
    adesivo:mk(14,8,g=>{g.fillStyle='#111';g.fillRect(0,0,14,8);g.fillStyle='#e8762c';g.font='900 4px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('FURO',7,4.3);})};})();
{const d0=drawCar;drawCar=function(c){
  if(c.neon&&!INT){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);ctx.globalCompositeOperation='lighter';ctx.drawImage(CVSPR.neon,-30,-18,60,36);ctx.restore();}
  d0(c);if(!(c.scacchi||c.livery||(c.bach&&cvHas('adesivo'))))return;
  ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);
  if(c.livery)ctx.drawImage(CVSPR.livrea,-19,-9.5,38,19);
  if(c.scacchi)ctx.drawImage(CVSPR.scacchi,-11.5,-6.5,16,13);
  if(c.bach&&cvHas('adesivo'))ctx.drawImage(CVSPR.adesivo,-12,-4,14,8);
  ctx.restore();};}
// graffito FURO su un muro vicino allo studio
const GRAFF={...PXY('studio.graffito')};GRAFF.x*=PXM;GRAFF.y*=PXM;
{const d0=ospDraw;ospDraw=function(vis){d0(vis);if(!cvHas('graffito')||INT)return;if(!GRAFF.s)GRAFF.s=wallSpot(GRAFF.x,GRAFF.y);const s=GRAFF.s;if(!vis(s))return;
  ctx.save();ctx.translate(s.x+Math.cos(s.wa)*5,s.y+Math.sin(s.wa)*5);ctx.rotate(s.wa+Math.PI/2);ctx.font='900 11px Bungee, Impact, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=3;ctx.strokeStyle='#111';ctx.strokeText('FURO',0,0);ctx.fillStyle='#e8762c';ctx.fillText('FURO',0,0);ctx.fillStyle='#f2b632';circ(ctx,22,-3,2.4,1);ctx.fillRect(19,0,6,1.5);ctx.restore();};}

/* ---------- menu: due schede, In gioco e Dal vero ---------- */
function cvTab(v){$('ctgioco').classList.toggle('on',!v);$('ctvero').classList.toggle('on',!!v);$('cpgioco').hidden=!!v;$('cpvero').hidden=!v;}
function cvRender(){$('codetotv').textContent=cvTrovati.length+'/'+CV.length;const sel=lsGet(LS_CVPANDA,null);
  $('codegridv').innerHTML=CV.map((c,i)=>{if(!cvTrovati.includes(i))return`<div class="cd"><b>#${i+1}</b><span>Dal vero</span><i>???</i></div>`;
    const use=c.r.tipo==='panda'?`<button class="use${sel===i?' attiva':''}" data-p="${i}">${sel===i?'Sulla Panda':'Usa'}</button>`:c.r.tipo==='coppola'?`<button class="use${player.look.cap?' attiva':''}" data-cop="1">${player.look.cap?'Indossata':'Indossa'}</button>`:'';
    return`<div class="cd on"><b>#${i+1} · ${c.n}</b><i>«${c.f}»</i><span class="rw">🎁 ${c.r.nome}</span>${use}</div>`;}).join('')+
    (cvAll()?`<div class="cd on premio"><b>🏆 ${CODVERO.premio.nome}</b><i>«${CODVERO.premio.f}»</i><button class="use${sel==='furo'?' attiva':''}" data-p="furo">${sel==='furo'?'Sulla Panda':'Usa'}</button></div>`:
      `<div class="cd premio"><b>🏆 Tutti e 10</b><span>Premio speciale: ???</span></div>`);}
$('codegridv').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sfx('tick');
  if(b.dataset.p!==undefined){lsSet(LS_CVPANDA,b.dataset.p==='furo'?'furo':+b.dataset.p);}
  if(b.dataset.cop){player.look.cap=player.look.cap?0:1;player.look.capHex='#2e2620';lookChanged(player.look);writeSave();}cvApply();cvRender();});
{const o0=openCodes;openCodes=function(){o0();$('codetot').textContent=codeCount()+'/20';cvRender();cvTab(0);$('cvmsg').textContent='';};}
$('ctgioco').addEventListener('click',()=>{sfx('tick');cvTab(0);});
$('ctvero').addEventListener('click',()=>{sfx('tick');cvRender();cvTab(1);});
$('cvform').addEventListener('submit',async e=>{e.preventDefault();const inp=$('cvin'),m=$('cvmsg'),r=await cvTry(inp.value);
  m.className=r.ok?'ok':'no';m.textContent=r.ok?(r.old?'Questo codice lo avevi già trovato.':'Codice sbloccato!'):r.msg;if(r.ok){inp.value='';cvRender();if(!r.old)cvShow(r);}else sfx('hurt');});

/* ---------- schermata "Hai trovato un codice dal vero!" ---------- */
let cvPaused=false;
function cvShow(r){const el=$('cvfound'),t=$('cvftxt');
  if(r.ok){const c=CV[r.i];$('cvfh').textContent=r.old?'Codice già trovato':'Hai trovato un codice dal vero!';
    t.innerHTML=`<p class="fr">«${c.f}»</p><p class="rw">🎁 ${c.r.nome}</p><p class="cnt">Codici dal vero: ${cvTrovati.length} / ${CV.length}</p>`+(cvAll()&&!r.old?`<p class="rw">🏆 Li hai trovati tutti: ${CODVERO.premio.nome}!</p>`:'');sfx('win');}
  else{$('cvfh').textContent='Codice non valido';t.innerHTML=`<p class="cnt">${r.msg}</p>`;}
  el.style.display='flex';if(started&&!paused){paused=true;cvPaused=true;}}
$('cvfok').addEventListener('click',()=>{$('cvfound').style.display='none';if(cvPaused){paused=false;cvPaused=false;}});
// apertura con ?c=CODICE (dal QR): controlla, sblocca, mostra e toglie il parametro dall'indirizzo. Funziona anche alla prima apertura.
(async()=>{let u;try{u=new URL(location.href);}catch(e){return;}const c=u.searchParams.get('c');if(c===null)return;
  let r;try{r=await cvTry(c);}catch(e){r={msg:'Non sono riuscito a controllare il codice. Riprova da Pausa → Codici → Dal vero.'};}
  u.searchParams.delete('c');try{history.replaceState(history.state,'',u.pathname+u.search+u.hash);}catch(e){}
  cvShow(r);})();
// la coppola e la Panda seguono anche le partite caricate dopo
{const b0=beginGame;beginGame=function(...a){const r=b0(...a);cvApply();return r;};}
