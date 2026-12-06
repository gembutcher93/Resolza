/* =====================================================================
   FURO 0.26 – audio. Tre canali separati (BUS in story.js): Musica, Effetti, Voci e dialoghi.
   - Menu: tema sardo leggero (dalla melodia dell'intro), frasi con pause, niente note tenute all'infinito.
   - A piedi in città nessuna musica: solo l'ambiente (voci lontane, macchine, uccelli, grilli, campane, vento).
   - Nei locali la musica del locale: ovattata da fuori, piena da dentro.
   - In macchina la radio (stazioni, DJ e pubblicità finte in src/radio.json → RADIO_DATI).
     Se in assets/radio/<stazione>/ ci sono mp3/ogg, il build li elenca in RADIO_FILES e la stazione suona quelli.
   Tutta la musica è generata qui (originale, senza diritti): stili in STY.
   ===================================================================== */
const NF=n=>440*Math.pow(2,(n-69)/12);
let NB=null;const nbuf=()=>{if(!NB){NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}return NB;};
function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
// nota: o = {a: attacco, sl: scivolata alla frequenza, st: durata scivolata, det, lp, lpTo, q}
function osc(out,t,f,d,type,v,o){o=o||{};const x=AC.createOscillator(),g=AC.createGain(),a=o.a||.005;x.type=type||'sine';x.frequency.setValueAtTime(f,t);
  if(o.sl)x.frequency.exponentialRampToValueAtTime(o.sl,t+(o.st||d));if(o.det)x.detune.value=o.det;let n=x;
  if(o.lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(o.lp,t);if(o.lpTo)fl.frequency.exponentialRampToValueAtTime(o.lpTo,t+a+d);fl.Q.value=o.q||1;x.connect(fl);n=fl;}
  n.connect(g);g.connect(out);env(g,t,a,v,d);x.start(t);x.stop(t+a+d+.05);}
function nz(out,t,d,v,f,type,q){const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf();fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q||1;
  s.connect(fl);fl.connect(g);g.connect(out);env(g,t,.002,v,d);s.start(t,Math.random()*1.5,d+.05);}
const kick=(o,t,v,hard)=>{osc(o,t,hard?180:140,hard?.3:.32,'sine',v,{sl:hard?45:42,st:.11});if(hard)osc(o,t,110,.22,'square',v*.3,{sl:40,st:.1,lp:1400});};
const snare=(o,t,v)=>{nz(o,t,.15,v*.7,1900,'bandpass',.7);osc(o,t,200,.07,'triangle',v*.35);};
const clap=(o,t,v)=>{for(let i=0;i<3;i++)nz(o,t+i*.012,.09,v*.5,1300,'bandpass',1.4);};
const hat=(o,t,v,op)=>nz(o,t,op?.2:.035,v*.32,8500,'highpass',.7);
const chord=(o,t,ns,d,v,type,lp)=>{for(const n of ns)osc(o,t,NF(n),d,type||'triangle',v,{lp:lp||2400,det:(Math.random()-.5)*10});};
const hrr=(b,s,k)=>{const x=Math.sin(b*12.9898+s*78.233+k*37.719)*43758.5453;return x-Math.floor(x);};// caso ripetibile per battuta e passo

/* ---------- stili: bpm(battuta) e step(uscita, tempo, passo 0–15, battuta, durata del sedicesimo) ---------- */
const LAUN=[0,2,4,2,0,4,5,4,2,4,7,5,4,2,0,-1,0,2,4,4,5,7,5,4];// la melodia delle launeddas dell'intro
const STY={
  // menu: launeddas morbide, frasi di 3 battute e una di pausa, il tumbu entra e sfuma
  menu:{bpm:()=>84,step(o,t,s,b,dt){const ph=b%4;if(ph===3){if(s===8&&b%8===3)osc(o,t,NF(45),2.2,'triangle',.05,{a:.6,lp:500});return;}
    if(s===0&&ph===0)osc(o,t,NF(45),3.2,'square',.022,{a:.8,lp:380});if(s===0&&ph===0&&b%8===0)kick(o,t,.12);
    if(s%2===0){const i=(ph*8+s/2+((b>>2)%3)*5)%LAUN.length;if(hrr(b,s,1)<.12)return;const n=69+LAUN[i]+(b%16>=8?-5:0);
      osc(o,t,NF(n),dt*(hrr(b,s,2)<.3?3.5:1.7),'triangle',.05,{a:.03,lp:1700});if(s%8===0)osc(o,t,NF(n+7),dt*1.5,'sine',.015,{a:.04});}}},
  // Radio Nuraghe: ballu con launeddas, organetto, tamburo; ogni tanto entrano i tenores
  nuraghe:{bpm:()=>118,step(o,t,s,b,dt){const C=[[57,61,64],[62,66,69],[64,68,71],[57,61,64]][(b>>1)%4],ten=b%16>=10;
    if(s%4===0)kick(o,t,.28);if(s===4||s===12)nz(o,t,.08,.07,2600);
    if(s%4===2)chord(o,t,C,dt*1.2,.035,'sawtooth',1800);if(s===0||s===8)osc(o,t,NF(C[0]-24),dt*3,'triangle',.18);
    if(!ten&&s%2===0){const n=69+LAUN[(b*8+s/2)%LAUN.length];osc(o,t,NF(n),dt*1.8,'square',.04,{a:.01,lp:2200});if(s%4===0)osc(o,t,NF(45),dt*3.8,'square',.018,{lp:600});}
    if(ten&&[0,3,6,8,11,14].includes(s)){const r=C[0]-24;osc(o,t,NF(r),dt*2.4,'sawtooth',.09,{a:.02,lp:650,q:4});osc(o,t,NF(r+7),dt*2.4,'sawtooth',.05,{a:.02,lp:900,q:3});if(s===0||s===8)osc(o,t,NF(r+19),dt*5,'triangle',.03,{a:.05});}}},
  // Bassa Frequenza: drum and bass, poi una parte dubstep a metà tempo col basso che oscilla
  bassa:{bpm:()=>172,step(o,t,s,b,dt){const r=[38,38,34,36][(b>>1)%4];
    if(b%16<11){if(s===0||s===10)kick(o,t,.42);if(s===4||s===12)snare(o,t,.38);if(s===7&&hrr(b,s,3)<.5)snare(o,t,.12);if(s%2===0)hat(o,t,.18);
      if(s===0){osc(o,t,NF(r),dt*15,'sawtooth',.07,{lp:280,lpTo:900,det:-14});osc(o,t,NF(r),dt*15,'sawtooth',.07,{lp:280,lpTo:900,det:14});osc(o,t,NF(r-12),dt*15,'sine',.16);}
      if(s===0&&b%4===0)chord(o,t,[62,65,69],dt*30,.018,'triangle',1400);}
    else{if(s===0)kick(o,t,.45);if(s===8)snare(o,t,.45);if(s%4===2)hat(o,t,.14);
      if(s%2===0)osc(o,t,NF(r),dt*2,'sawtooth',.11,{lp:s%4?1600:220,lpTo:s%4?200:1400,q:6});}}},
  // Strada 07014: hip hop e trap, 808 lunghi, charleston a raffica, campanelle in minore
  strada:{bpm:()=>140,step(o,t,s,b,dt){const r=[36,36,32,34][(b>>1)%4];
    if([0,7,10].includes(s)||(s===14&&b%2)){kick(o,t,.25);osc(o,t,NF(r),dt*(s===10?4:6),'sine',.3,{sl:NF(r)*.97});}
    if(s===8)clap(o,t,.42);hat(o,t,s%4===0?.16:.1);if(b%2&&s>=12){hat(o,t+dt/2,.08);if(b%4===3)hat(o,t+dt/4,.06);}
    if([0,3,6,10].includes(s)){const P=[0,3,5,7,10,12];osc(o,t,NF(72+P[(b*3+s)%6]-(b%8>=4?2:0)),dt*3,'triangle',.045,{lp:3200});}}},
  // Reggaeton Logudoro: dembow, basso rotondo, accordi pizzicati
  reggaeton:{bpm:()=>95,step(o,t,s,b,dt){const R=[45,41,48,43][b%4],C=[[57,60,64],[53,57,60],[52,55,60],[55,59,62]][b%4];
    if(s%4===0)kick(o,t,.38);if([3,6,11,14].includes(s))snare(o,t,.3);if(s%4===2)hat(o,t,.14);
    if([0,3,8,11].includes(s))osc(o,t,NF(R-12),dt*2.5,'sine',.24);if([2,5,10,13].includes(s))chord(o,t,C,dt*1.2,.04,'triangle',2600);
    if(b%8>=4&&s%4===1)osc(o,t,NF(C[(s>>2)%3]+12),dt*1.5,'square',.02,{lp:2000});}},
  // Martello: techno con la linea acida, poi hardcore a 180 con la cassa distorta
  martello:{bpm:b=>b%16<8?136:180,step(o,t,s,b,dt){if(b%16<8){if(s%4===0)kick(o,t,.45);if(s%4===2)hat(o,t,.16,1);if(s===4||s===12)clap(o,t,.25);
      const A=[45,45,57,45,48,45,55,57,45,52,45,57,43,45,60,45],lp=300+((b%8)*16+s)*14;osc(o,t,NF(A[s]),dt*.9,'sawtooth',.06,{lp,lpTo:lp*.35,q:14});}
    else{if(s%4===0)kick(o,t,.5,1);if(s%2===1)hat(o,t,.12);if(s===0&&b%2===0)for(const d of[-10,0,10])osc(o,t,NF(57)*1.06,dt*14,'sawtooth',.03,{sl:NF(57),st:dt*6,det:d,lp:2200});
      if(s%4===2)osc(o,t,NF([69,72,74,72][(b>>1)%4]),dt*.8,'square',.03,{lp:3000});}}},
  // Radio Hangar e la pista dell'Hangar: elettronica da club a 124
  hangar:{bpm:()=>124,step(o,t,s,b,dt){const C=[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,65]][(b>>1)%4];
    if(s%4===0)kick(o,t,.42);if(s===4||s===12)clap(o,t,.3);if(s%4===2)hat(o,t,.16,1);else hat(o,t,.06);
    if(s%4===2)osc(o,t,NF(C[0]-24),dt*1.6,'sine',.26);if(s===3||s===10)chord(o,t,C,dt*2.5,.035,'sawtooth',2200);
    if(s===0&&b%8===0)chord(o,t,C.map(n=>n+12),dt*60,.012,'triangle',1800);if(b%16>=12&&s%2===0)osc(o,t,NF(C[(s>>1)%4]+12),dt*1.2,'triangle',.03,{lp:3000});}},
  // musica dei bar: chitarrina e spazzole, tranquilla
  locale:{bpm:()=>96,step(o,t,s,b,dt){const C=[[55,59,62],[52,55,59],[48,52,55],[50,54,57]][b%4];
    if(s===0||s===8)kick(o,t,.16);if(s===4||s===12)nz(o,t,.12,.06,3200);if(s%2===0)osc(o,t,NF(C[(s>>1)%3]+(s>=8?12:0)),dt*4,'triangle',.05,{lp:2400});
    if(s===0)osc(o,t,NF(C[0]-12),dt*7,'sine',.14);}}};

/* ---------- sequencer: uno solo alla volta (radio, locale o menu) ---------- */
const SEQ={st:null,t:0,s:0,b:0,g:null,lp:null,file:null};
function seqOut(){if(!SEQ.g){SEQ.g=AC.createGain();SEQ.g.gain.value=0;SEQ.lp=AC.createBiquadFilter();SEQ.lp.type='lowpass';SEQ.lp.frequency.value=18000;SEQ.g.connect(SEQ.lp);SEQ.lp.connect(BUS.m);}return SEQ.g;}
function seqPlay(id){if(SEQ.st===id)return;SEQ.st=id;if(id){SEQ.t=AC.currentTime+.08;SEQ.s=0;SEQ.b=id==='menu'?0:(Math.random()*8|0)*2;}}
function seqTick(){if(!AC||!SEQ.st||muted||!BUS.m)return;const S=STY[SEQ.st];if(!S)return;const o=seqOut(),now=AC.currentTime;if(SEQ.t<now-.25)SEQ.t=now+.05;
  while(SEQ.t<now+.3){const dt=60/S.bpm(SEQ.b)/4;try{S.step(o,SEQ.t,SEQ.s,SEQ.b,dt);}catch(e){}SEQ.t+=dt;if(++SEQ.s>=16){SEQ.s=0;SEQ.b++;}}}
// i file veri (assets/radio/<stazione>/) passano dallo stesso volume Musica
function filePlay(st){const L=(typeof RADIO_FILES!=='undefined'&&RADIO_FILES[st])||[];if(!L.length)return false;
  if(!SEQ.file){const el=new Audio();el.preload='none';const src=AC.createMediaElementSource(el);src.connect(seqOut());SEQ.file={el,st:null};el.addEventListener('ended',()=>{if(SEQ.file.st)fileNext();});}
  if(SEQ.file.st!==st){SEQ.file.st=st;fileNext();}return true;}
function fileNext(){const L=RADIO_FILES[SEQ.file.st]||[];if(!L.length)return;const el=SEQ.file.el;let f=L[Math.random()*L.length|0];if(L.length>1&&el.src.endsWith(encodeURI(f)))f=L[(L.indexOf(f)+1)%L.length];el.src=f;el.play().catch(()=>{});}
function fileStop(){if(SEQ.file&&SEQ.file.st){SEQ.file.st=null;SEQ.file.el.pause();}}

/* ---------- chi suona adesso: menu, radio, locale (dentro o fuori), oppure niente ---------- */
let menuT=false;function menuTheme(on){menuT=on;}
const VENUE_STY={bar:'locale',cardinale:'locale',gelateria:'locale',pizzeria:'locale',soppalco:'locale',centrale:'hangar',hangar:'hangar'};
let VENUES=null;
function venueList(){if(!VENUES){VENUES=[];for(const p of POIS){const k=p.custom==='hangar'?'hangar':shopKind(p),st=VENUE_STY[k];if(!st||!p.door)continue;VENUES.push({x:p.door.x,y:p.door.y,st,r:k==='hangar'?900:k==='centrale'?500:300});}}return VENUES;}
const MIX={want:null,vol:0,lp:18000};
function musDecide(){let want=null,vol=0,lp=18000;
  if(menuT&&menuOn){want='menu';vol=.75;}
  else if(started&&!introOn){const v=player.inCar;
    if(v&&RADIO.on&&!INT){want='radio:'+RADIO.st;vol=RADIO.duck?.35:.8;}
    else if(INT){const st=VENUE_STY[INT.kind];if(st&&!(typeof DN!=='undefined'&&DN.on)){want=st;vol=.7;}}
    else for(const V of venueList()){const d=Math.hypot(player.x-V.x,player.y-V.y);if(d<V.r){const f=1-d/V.r;if(f*.45>vol){want=V.st;vol=f*.45;lp=380+f*500;}}}}
  return{want,vol,lp};}
function musTick(){if(!AC||!BUS.m)return;seqOut();const m=musDecide(),now=AC.currentTime;let sty=m.want;
  if(sty&&sty.startsWith('radio:')){const st=sty.slice(6);if(filePlay(st))sty=null;else{fileStop();sty=(STAZ_R.find(s=>s.id===st)||{}).stile||'nuraghe';}}else fileStop();
  if(sty!==SEQ.st){if(SEQ.g)SEQ.g.gain.setValueAtTime(0,now);seqPlay(sty);}
  if(SEQ.g){SEQ.g.gain.setTargetAtTime(m.want?m.vol:0,now+.05,.3);SEQ.lp.frequency.setTargetAtTime(m.lp,now,.2);}
  MIX.want=m.want;MIX.vol=m.vol;MIX.lp=m.lp;}
setInterval(()=>{try{musTick();seqTick();}catch(e){}},100);

/* ---------- ambiente in città e in campagna (canale Effetti) ---------- */
const AMB={on:0,wind:null,hum:null,eng:null,ev:2,bell:40};
function ambInit(){if(AMB.wind||!AC||!BUS.s)return;const mk=(f,type,q)=>{const s=AC.createBufferSource();s.buffer=nbuf();s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||.7;const g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(BUS.s);s.start();return{g,fl};};
  AMB.wind=mk(380,'lowpass');AMB.hum=mk(220,'bandpass',.6);
  const o=AC.createOscillator(),o2=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o2.type='square';fl.type='lowpass';fl.frequency.value=320;g.gain.value=0;
  o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(BUS.s);o.start();o2.start();AMB.eng={o,o2,g,fl};}
const isNight=()=>(typeof NIGHT!=='undefined'&&NIGHT.v>.5)||(INT&&INT.kind==='hangar');
function townF(){if(curDistrict==='Campagna')return 0;let n=0;for(const c of cars)if(c.ai&&Math.hypot(c.x-player.x,c.y-player.y)<900)n++;return Math.min(1,.35+n*.15);}
function ambTick(dt){if(!AC||!BUS.s||muted)return;ambInit();const now=AC.currentTime,out=started&&!paused&&!INT&&!menuOn,tf=out?townF():0,v=player.inCar;
  AMB.wind.g.gain.setTargetAtTime(out?(tf?.012:.05+.02*Math.sin(now*.23)):0,now,.8);AMB.wind.fl.frequency.setTargetAtTime(300+120*Math.sin(now*.17),now,.5);
  AMB.hum.g.gain.setTargetAtTime(out?tf*.03:0,now,1);
  // motore: sale di giri con la velocità; l'elicottero e l'aereo hanno un suono loro
  const sp=v?Math.hypot(v.vx,v.vy):0,air=v&&(v.heli||v.plane);AMB.eng.g.gain.setTargetAtTime(out&&v?(air?.05:.035+.035*Math.min(1,sp/300)):0,now,.15);
  AMB.eng.o.frequency.setTargetAtTime(air?(v.plane?70+sp*.06:24+(v.rpm||0)*8):38+sp*.2,now,.1);AMB.eng.o2.frequency.setTargetAtTime(air?(v.plane?140+sp*.12:12):19+sp*.1,now,.1);
  AMB.eng.fl.frequency.setTargetAtTime(air?(v.plane?900:260):260+sp*1.3,now,.1);
  if(!out)return;AMB.ev-=dt;AMB.bell-=dt;const o=BUS.s;
  if(AMB.bell<=0){AMB.bell=70+Math.random()*90;if(tf){const n=3+(Math.random()*3|0);for(let i=0;i<n;i++)for(const [r,vv] of[[1,.05],[2.4,.025],[3,.02],[4.2,.012]])osc(o,now+i*1.6,392*r,3.2,'sine',vv*.8,{a:.004});}}
  if(AMB.ev>0)return;AMB.ev=2+Math.random()*5;const night=isNight(),r=Math.random();
  if(night){for(let i=0;i<6;i++)osc(o,now+i*.07,4600+Math.random()*200,.03,'sine',.012);if(r<.2)AMB.ev=.5;}
  else if(r<(tf?.45:.75)){const n=2+(Math.random()*4|0),f=2600+Math.random()*1800;for(let i=0;i<n;i++)osc(o,now+i*.12,f*(1+Math.random()*.2),.08,'sine',.02,{sl:f*(Math.random()<.5?1.4:.7)});}
  else if(tf){if(r<.8){const n=3+(Math.random()*5|0);for(let i=0;i<n;i++)nz(o,now+i*.13+Math.random()*.05,.09,.035,300+Math.random()*600,'bandpass',4);}// voci lontane
    else{const t=now;nz(o,t,1.6,.04,500,'lowpass',.5);osc(o,t,55+Math.random()*20,1.4,'sawtooth',.012,{lp:240,sl:40});}}// una macchina che passa
  else if(r<.85)for(let i=0;i<2;i++)nz(o,now+i*.22,.12,.03,900,'bandpass',3);// un cane lontano
}
// passi: un tocco leggero ogni passo, più cupo nell'erba
let stepPh=0;
{const s0=stepFoot;stepFoot=function(dt){s0(dt);if(!AC||!BUS.s||muted)return;const ph=Math.floor(player.walk/3.2);if(ph!==stepPh){stepPh=ph;const g=!INT&&!onRoadAt(player.x,player.y);nz(BUS.s,AC.currentTime,.05,g?.05:.07,g?500:1500,'bandpass',1.2);}};}
{const t0=ospTick;ospTick=function(dt){t0(dt);ambTick(dt);};}
setInterval(()=>{if(!started||menuOn||paused)try{ambTick(.1);}catch(e){}},100);// in pausa e nei menu l'ambiente sfuma

/* ---------- voci: un mormorio sul canale Voci per ogni battuta dei dialoghi, con un timbro per chi parla ---------- */
const VPITCH={rai:120,manunta:105,gem:110,luca:115,aldo:125,vicky:220,alessia:230,luciennn:118,testarossa:100,narr:0};
function voice(who,len){if(!AC||!BUS.v||muted||!who||VPITCH[who]===0)return;let h=0;for(const c of who)h=h*31+c.charCodeAt(0)|0;const f0=VPITCH[who]||(140+(Math.abs(h)%120)),t=AC.currentTime,n=Math.min(10,3+(len/12|0));
  for(let i=0;i<n;i++){const ti=t+i*.085,f=f0*(1+(hrr(h,i,4)-.5)*.25);osc(BUS.v,ti,f,.07,'sawtooth',.05,{a:.01,lp:700+hrr(h,i,5)*900,q:3});}}
{const n0=nextLine;nextLine=function(){const l=dlgQueue[0],typing=dlgTyping<dlgFull.length&&dlgFull;n0();if(!typing&&l&&dlgOpen)voice(l[0],String(l[1]||'').length);};}

/* ---------- radio in macchina (stazioni e testi in src/radio.json) ---------- */
const LS_RADIO='furo_radio',RD=RADIO_DATI;
const RADIO=Object.assign({on:true,st:RD.stazioni[0].id,duck:0,talkT:25,n:0},lsGet(LS_RADIO,{}));RADIO.duck=0;
const STAZ_R=RD.stazioni;
const radioUnlocked=s=>!s.sblocca||lsGet(s.sblocca,0);
function stazioni(){return STAZ_R.filter(radioUnlocked);}
function radioSave(){lsSet(LS_RADIO,{on:RADIO.on,st:RADIO.st});}
function radioShow(){const s=STAZ_R.find(s=>s.id===RADIO.st),el=$('stereo');el.innerHTML=RADIO.on&&s?'<b>📻 '+s.nome+'</b> '+s.freq+' FM':'<b>📻 Radio spenta</b>';el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2200);}
function radioNext(){if(!player.inCar)return;const L=stazioni();if(!RADIO.on){RADIO.on=true;}else{const i=L.findIndex(s=>s.id===RADIO.st);RADIO.st=L[(i+1)%L.length].id;}RADIO.talkT=4+Math.random()*4;radioSave();radioShow();sfx('tick');}
function radioOff(){if(!player.inCar)return;RADIO.on=!RADIO.on;radioSave();radioShow();sfx('tick');}
function radioSet(id){if(STAZ_R.some(s=>s.id===id)){RADIO.st=id;RADIO.on=true;radioSave();}}
// il DJ parla ogni tanto (testo in basso), e ogni tanto una pubblicità finta
function radioTalk(){const s=STAZ_R.find(s=>s.id===RADIO.st);if(!s)return;RADIO.n++;const ad=RADIO.n%3===0,el=$('stereodj');
  const t=ad?pick(RD.pubblicita):pick(s.frasi);el.innerHTML=(ad?'<b>PUBBLICITÀ</b> ':'<b>'+s.dj+'</b> ')+t.replace(/[<>]/g,'');el.classList.add('show');RADIO.duck=1;
  if(ad)[880,1175,1568].forEach((f,i)=>osc(BUS.m,AC.currentTime+i*.12,f,.18,'triangle',.05));else voice(s.id,t.length);
  clearTimeout(el._t);el._t=setTimeout(()=>{el.classList.remove('show');RADIO.duck=0;},Math.min(7000,2500+t.length*45));}
setInterval(()=>{if(!started||!player.inCar||!RADIO.on||INT||paused){if(!player.inCar){$('stereodj').classList.remove('show');RADIO.duck=0;}return;}
  if((RADIO.talkT-=.5)<=0){RADIO.talkT=35+Math.random()*30;if(AC)radioTalk();}},500);
// quando sali su un veicolo parte lo stereo (e compare il nome della stazione)
let radioWas=null;setInterval(()=>{const v=player.inCar;if(v&&v!==radioWas&&started){RADIO.talkT=8+Math.random()*6;radioShow();}radioWas=v;},250);
$('btnRadio').addEventListener('pointerdown',e=>{e.preventDefault();radioNext();});
$('btnRadioOff').addEventListener('pointerdown',e=>{e.preventDefault();radioOff();});
addEventListener('keydown',e=>{if(!started||e.repeat)return;if(e.code==='KeyN')radioNext();if(e.code==='KeyM')radioOff();});

/* ---------- Impostazioni → Audio: tre barre e tre interruttori ---------- */
function audUI(){for(const k of['m','s','v']){$('a_'+k).textContent=['Musica','Effetti','Voci e dialoghi'][['m','s','v'].indexOf(k)]+': '+(AUD[k+'On']?'sì':'no');$('a_'+k).classList.toggle('off',!AUD[k+'On']);$('v_'+k).value=Math.round(AUD[k]*100);}}
for(const k of['m','s','v']){$('a_'+k).addEventListener('click',()=>{AUD[k+'On']=!AUD[k+'On'];audApply();audUI();sfx('tick');});
  $('v_'+k).addEventListener('input',e=>{AUD[k]=e.target.value/100;AUD[k+'On']=true;audApply();audUI();});
  $('v_'+k).addEventListener('change',()=>{if(k==='s')sfx('pick');if(k==='v')voice('rai',20);});}
audUI();
