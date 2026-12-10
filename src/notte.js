/* =====================================================================
   FURO 0.25 – vita notturna, in cinque blocchi (uno per parte, ognuno con i suoi agganci):
   4. soldi per strada (rissa → KO → soldi per terra); 5. bere in tutti i bar (4 livelli di sbronza,
   stesso effetto di "Origas longas"); 6. il fumo dagli spacciatori (inventati, in vicoli lontani da
   locali veri, scuole, chiese e ospedale) con le allucinazioni; 7. l'Hangar (discoteca vera nella zona
   artigianale di Pontezzi: solo in positivo); 8. il 46 e Pattada sulla mappa grande.
   Battute in src/battute.json → BATTUTE.notte. Prezzi: birra e mirto 3 €, filu 'e ferru 4 €, fumo 10 €.
   ===================================================================== */
const BN=BT.notte,P_FUMO=10;
const NT={alc:0,fumo:0,fumoMax:150,fun:0,provT:5,talkT:6,altT:0,patT:20,hallT:2,hk:0,seen:0,faint:0};
Object.assign(SPEAKERS,{spaccio:{n:'Tipo col cappuccio',c:'#9aa0a6'},gente:{n:'Gente',c:'#d8d2c4'}});
const alcLvl=()=>NT.alc<.15?0:NT.alc<.4?1:NT.alc<.65?2:NT.alc<.9?3:4;
// intensità del fumo: sale in 5 s, cala negli ultimi 20
const fumoI=()=>NT.fumo>0?Math.max(0,Math.min(1,NT.fumo/20,(NT.fumoMax-NT.fumo)/6+.2)):0;
const nowS=()=>performance.now()/1000;
// fumetti della gente per strada
const PBUB=[];
function pedSay(p,t,d){if(!p)return;const b=PBUB.find(b=>b.p===p);if(b){b.t=t;b.d=d||3.5;return;}PBUB.push({p,t,d:d||3.5});}
function nearPed(r,f){let best=null,bd=r;for(const p of peds){if(p.state==='dead'||p.state==='ko'||p.imb)continue;if(f&&!f(p))continue;const d=Math.hypot(p.x-player.x,p.y-player.y);if(d<bd){bd=d;best=p;}}return best;}
const bubble=(x,y,t)=>{ctx.font='700 7px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(t).width+8;ctx.fillStyle='rgba(250,247,240,.95)';rrc(x-w/2,y-6,w,12,4);ctx.fillStyle='#1b1b1e';ctx.fillText(t,x,y+.5);};

/* ==[4]== soldi per strada: chi va KO lascia qualche euro; qualcuno grida, qualcuno chiama i carabinieri ========== */
const DROPS=[];
{const h0=hitPed;hitPed=function(p,W_){const was=p.state,l=alcLvl();
  if(l>=1&&p.temper==='pauroso'&&Math.random()<.15*l)p.temper='normale';// da sbronzo la gente ti risponde e la rissa parte prima
  h0(p,W_);
  if(fumoI()>.3&&p.state==='fight'){p.state='walk';pedSay(p,pick(BN.calmi),2.5);}// col fumo nessuno ha voglia di litigare
  if(!INT&&(p.state==='ko'||p.state==='dead')&&was!=='ko'&&was!=='dead'&&!p.cash){p.cash=1;
    if(!p.imb)DROPS.push({x:p.x+(Math.random()-.5)*12,y:p.y+(Math.random()-.5)*12,v:5+((Math.random()*21)|0),t:90});gridaAiuto(p);}};}
function gridaAiuto(v){const w=nearPed(320,p=>p!==v&&p.state!=='fight');if(w){pedSay(w,pick(BN.aiuto),3);scare(w,v.x,v.y);w.t=4;}
  if(!policeNear()&&Math.random()<.45)setTimeout(()=>{if(!started||INT||wanted>0)return;crime(1);banner(BN.chiamati,'Arrivano: sparisci',2000);sfx('drum');},4000);}
// da sbronzo picchi un po' più forte, col fumo più piano
{const a0=attack;attack=function(){const w=WEAPONS[player.weapon],d0=w.dmg;w.dmg=d0*(1+.18*alcLvl())*(1-.45*fumoI());try{a0();}finally{w.dmg=d0;}};}
{const t0=ospTick;ospTick=function(dt){t0(dt);
  for(let i=PBUB.length-1;i>=0;i--){const b=PBUB[i];b.d-=dt;if(b.d<=0||!peds.includes(b.p))PBUB.splice(i,1);}
  for(let i=DROPS.length-1;i>=0;i--){const d=DROPS[i];d.t-=dt;if(d.t<=0){DROPS.splice(i,1);continue;}
    if(!INT&&Math.hypot(player.x-d.x,player.y-d.y)<(player.inCar?24:16)){giveMoney(d.v,'Raccolti da terra');sfx('pick');tone(1900,.06,'square',.05);DROPS.splice(i,1);}}};}
{const d0=ospDraw;ospDraw=function(vis){d0(vis);
  for(const d of DROPS){if(!vis(d))continue;const b=Math.sin(time*5+d.x)*.6;ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(d.x-4,d.y-1,9,5);ctx.fillStyle='#5fae6a';ctx.fillRect(d.x-5,d.y-3+b,9,5);
    ctx.fillStyle='#e8f5e0';ctx.font='800 4px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('€',d.x-.5,d.y-.5+b);ctx.fillStyle='#f2c230';ctx.beginPath();ctx.arc(d.x+5,d.y+2,1.8,0,6.283);ctx.fill();}};}
{const d0=ospDrawTop;ospDrawTop=function(){d0();if(!INT)for(const b of PBUB)bubble(b.p.x,b.p.y-20,b.t);};}

/* ==[5]== bere al bar: in tutti i bar si beve; sbronza a livelli, effetti, gente aggressiva, carabinieri ========== */
const DRINKS=[{n:'Birra',p:3,alc:.16},{n:'Mirto',p:3,alc:.2},{n:'Filu \'e ferru',p:4,alc:.28}];
const BEVI_POS={bar:[72,121],centrale:[68,121],cardinale:[84,62],gelateria:[104,86]};
{const m0=makeShopInterior;makeShopInterior=function(p){const I=m0(p),q=BEVI_POS[I.kind];if(q)I.svc.push({x:q[0],y:q[1],label:'BEVI',drink:1,items:DRINKS});return I;};}
{const u0=useService;useService=function(s){if(!s.drink)return u0(s);const it=s.items[s.k=(s.k===undefined?0:(s.k+1)%s.items.length)];
  if((player.money||0)<it.p){banner('Non bastano i soldi',it.n+' costa '+it.p+' €',1600);sfx('hurt');return;}giveMoney(-it.p,it.n);drink(it.alc,it.n);};}
function drink(a,label){NT.alc=Math.min(1.25,NT.alc+a);const l=alcLvl();sfx('pick');tone(2200,.12,'sine',.06);
  banner(label,l>=4?'Stai per crollare…':BN.bar_livelli[l],1500);
  if(l>=4&&!NT.faint){NT.faint=1;setTimeout(()=>{NT.faint=0;if(alcLvl()>=4&&started)svieni();},1800);}}
// se esageri svieni: ti risvegli al pronto soccorso e Rai alla sbarra ti prende in giro
function svieni(){NT.alc=.3;RAI.fromDrink=1;if(player.inCar){player.inCar.vx*=.2;player.inCar.vy*=.2;}gameOver('SVENUTO');}
// effetti: sbronza (come "Origas longas") e fumo, sommati
let fxOn=false;
function fxApply(){const d=Math.max(ORG.on?ORG.drunk:0,Math.min(1,NT.alc)*.9),f=fumoI(),T=nowS();
  if(d<.05&&f<.02){if(fxOn){fxOn=false;cv.style.filter='';cv.style.transform='';}return;}fxOn=true;
  cv.style.filter=`blur(${(d*1.3).toFixed(2)}px) saturate(${(1+d*.7+f*.55).toFixed(2)}) hue-rotate(${(Math.sin(T*.7)*d*25+Math.sin(T*.23)*f*50).toFixed(1)}deg) brightness(${(1+f*.08*Math.sin(T*.9)).toFixed(3)})`;
  cv.style.transform=`translate(${(f*Math.sin(T*.41)*9).toFixed(1)}px,${(f*Math.cos(T*.33)*7).toFixed(1)}px) rotate(${(Math.sin(T*1.3)*d*2.2+Math.sin(T*.5)*f*1.3).toFixed(2)}deg) scale(${(1+d*.05+f*.04).toFixed(3)})`;}
// comandi in ritardo da sbronzo: si usa l'input di qualche decimo di secondo fa
const INQ=[];
function lagged(fn){const l=alcLvl(),L=l>=2?.12+.1*(l-2):0,T=nowS();INQ.push({t:T,x:joy.x,y:joy.y,m:joy.mag,k:[...keys]});while(INQ.length>1&&INQ[1].t<=T-L)INQ.shift();if(INQ.length>90)INQ.shift();
  if(L<=0)return fn();const o=INQ[0],sv={x:joy.x,y:joy.y,m:joy.mag,k:[...keys]};joy.x=o.x;joy.y=o.y;joy.mag=o.m;keys.clear();for(const k of o.k)keys.add(k);
  try{return fn();}finally{joy.x=sv.x;joy.y=sv.y;joy.mag=sv.m;keys.clear();for(const k of sv.k)keys.add(k);}}
{const s0=stepFoot;stepFoot=function(dt){const f=fumoI();lagged(()=>s0(dt*(1-.3*f)));const l=alcLvl();
  if(l>=3&&!INT){const s=Math.sin(nowS()*1.9)*dt*(l-2)*26,nx=player.x-Math.sin(player.a)*s,ny=player.y+Math.cos(player.a)*s;if(freeCircle(nx,ny,7)){player.x=nx;player.y=ny;}}};}// a livello alto si sbanda
{const c0=playerCarInput;playerCarInput=function(c){const inp=lagged(()=>c0(c)),l=alcLvl();if(l>=2)inp.steer=clamp(inp.steer+Math.sin(nowS()*1.7)*.22*(l-1),-1,1);return inp;};}
// la gente: da sbronzo cercano rissa, col fumo sono tranquilli; i carabinieri fermano chi guida sbronzo
function crowdTick(dt){const l=alcLvl(),f=fumoI();if(INT)return;
  NT.provT-=dt;if(l>=2&&f<.3&&!player.inCar&&NT.provT<=0){NT.provT=7+Math.random()*5-l;const p=nearPed(140,p=>p.temper!=='pauroso'&&p.state!=='flee');
    if(p){if(Math.random()<.5){pedSay(p,pick(BN.provoca),3);p.state='fight';p.t=10;p.cd=.7;}
      else{pedSay(p,pick(BN.spinta),2.5);const d=Math.hypot(player.x-p.x,player.y-p.y)||1,nx=player.x+(player.x-p.x)/d*14,ny=player.y+(player.y-p.y)/d*14;if(freeCircle(nx,ny,7)){player.x=nx;player.y=ny;}sfx('hit');}}}
  if(f>.3)for(const p of peds)if(p.state==='fight'&&!p.imb&&Math.hypot(p.x-player.x,p.y-player.y)<300){p.state='walk';pedSay(p,pick(BN.calmi),2.5);}
  NT.talkT-=dt;if((l>=2||f>.3)&&NT.talkT<=0){NT.talkT=6+Math.random()*5;const p=nearPed(160,p=>p.state==='walk');
    if(p)pedSay(p,pick(l>=2&&f>.3?BN.vede_tutti:f>.3?BN.vede_fumo:BN.vede_sbronzo),3.2);}
  const c=player.inCar;if(c&&!c.heli&&l>=2){NT.patT-=dt;if(NT.patT<=0){NT.patT=30+Math.random()*20;if(Math.random()<.6)spawnCar('police',450,900);}// pattuglia ferma più avanti
    NT.altT-=dt;if(NT.altT<=0&&wanted===0&&cars.some(k=>k.ai==='police'&&Math.hypot(k.x-c.x,k.y-c.y)<420)){NT.altT=30;crime(1);banner('Alt! Carabinieri',pick(BN.alt_guida),2600);sfx('drum');}}}
{const t0=ospTick;ospTick=function(dt){t0(dt);NT.alc=Math.max(0,NT.alc-dt*.0055);crowdTick(dt);fxApply();};}

/* ==[6]== il fumo: 5 spacciatori inventati, sempre negli stessi vicoli; allucinazioni, scia, musica ovattata ========== */
const DEALERS=P('npc.spacciatori').map(([x,y],i)=>({x:x*PXM,y:y*PXM,i,
  look:{sex:'m',skin:(i*2+1)%6,hairHex:'#111',hs:pick(['rasato','sfumati','corti']),shirtHex:['#2a2c30','#3a3d42','#1d1d1f','#2c3a2a','#3a2a2a'][i],top:'felpa',cap:1,capHex:'#151515',pants:0,width:1.05}}));
const dealerSpot=d=>d.s||(d.s=wallSpot(d.x,d.y));
function talkDealer(d){if((player.money||0)<P_FUMO){say([['spaccio',pick(BN.spaccio_saluto)],['spaccio',pick(BN.spaccio_soldi)]]);return;}
  say([['spaccio',pick(BN.spaccio_saluto)]],()=>{giveMoney(-P_FUMO,'Fumo');
    // se c'è una pattuglia che guarda (a volte passa proprio in quel momento) parte l'inseguimento
    if(Math.random()<.25)spawnCar('police',300,550);
    if(cars.some(k=>k.ai==='police'&&Math.hypot(k.x-player.x,k.y-player.y)<600)){crime(2);say([['spaccio',pick(BN.spaccio_sbirri)]]);banner('Ti hanno visto comprare','Scappa!',2200);sfx('drum');fumoStart();return;}
    say([['spaccio',pick(BN.spaccio_vendi)]],fumoStart);});}
let LP=null;// musica ovattata: filtro passa-basso sull'uscita dell'audio
function muffle(on){if(!AC||!master)return;try{if(on&&!LP){LP=AC.createBiquadFilter();LP.type='lowpass';LP.frequency.value=650;master.disconnect();master.connect(LP);LP.connect(AC.destination);}
  else if(!on&&LP){master.disconnect();LP.disconnect();master.connect(AC.destination);LP=null;}}catch(e){}}
function fumoStart(){NT.fumoMax=NT.fumo=150;NT.hallT=2.5;banner('Fumo',BN.fumo_inizio,2200);muffle(true);}
function fumoTick(dt){if(NT.fumo<=0)return;NT.fumo-=dt;if(NT.fumo<=0){NT.fumo=0;muffle(false);banner('',BN.fumo_fine,2200);}}
// allucinazioni: compaiono a caso, svaniscono quando ti avvicini. Divertenti, mai horror
const HALL=[],HK=['pecora','nuraghe','lampioni','pesce','lune','medusa','ape','seadas','note','farfalla'];
function spawnHall(k){const a=Math.random()*6.283,d=150+Math.random()*110,h={k,x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:0,vy:0,t:0,life:11+Math.random()*4,r:60,sd:Math.random()*9};
  if(k==='pecora'){h.vx=-Math.sin(a)*32;h.vy=Math.cos(a)*32;h.x-=h.vx*3;h.y-=h.vy*3;}// attraversa la strada davanti a te
  if(k==='pesce'||k==='medusa'||k==='ape'||k==='farfalla'){h.vx=(Math.random()-.5)*50;h.vy=(Math.random()-.5)*34;}
  if(k==='seadas')h.vx=(Math.random()<.5?-1:1)*45;
  if(k==='lune'){h.scr=1;h.life=10;}
  HALL.push(h);NT.seen++;return h;}
function hallTick(dt){const f=fumoI();for(let i=HALL.length-1;i>=0;i--){const h=HALL[i];h.t+=dt;h.x+=h.vx*dt;h.y+=h.vy*dt;
    if(!h.scr&&!h.fade&&Math.hypot(h.x-player.x,h.y-player.y)<h.r)h.fade=h.t;if(h.t>h.life||(h.fade&&h.t-h.fade>.6)||f<.05)HALL.splice(i,1);}
  if(INT||f<.25)return;NT.hallT-=dt;if(NT.hallT<=0&&HALL.length<3){NT.hallT=3+Math.random()*4;NT.hk=(NT.hk+1+((Math.random()*3)|0))%HK.length;spawnHall(HK[NT.hk]);}}
function hallAlpha(h){return Math.max(0,Math.min(1,h.t/1.2,(h.life-h.t)/1.5,h.fade?1-(h.t-h.fade)/.6:1));}
function drawHall(h){const T=nowS(),g=ctx;g.save();g.globalAlpha=hallAlpha(h)*.92;g.translate(h.x,h.y);
  switch(h.k){
  case'pecora':{g.rotate(Math.atan2(h.vy,h.vx));const l=Math.sin(T*10)*2;g.fillStyle='#222';for(const [x,y] of [[-6,-4],[-6,4],[6,-4],[6,4]])g.fillRect(x+(y>0?l:-l),y,2,3);
    g.fillStyle='#f4f1ea';for(let i=0;i<7;i++){g.beginPath();g.arc(-6+(i%4)*4,-3+((i/4)|0)*6,4.2,0,6.283);g.fill();}g.fillStyle='#2a2522';g.beginPath();g.ellipse(11,0,4,3,0,0,6.283);g.fill();break;}
  case'nuraghe':{const s=Math.min(1,h.t/1.5);g.scale(s,s);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(8,10,44,0,6.283);g.fill();
    for(let r=44,k=0;r>14;r-=7,k++){g.fillStyle=k%2?'#a89a82':'#b9ab92';g.beginPath();g.arc(0,0,r,0,6.283);g.fill();g.strokeStyle='rgba(60,45,30,.35)';g.lineWidth=1;for(let a=0;a<6.28;a+=.5){g.beginPath();g.moveTo(Math.cos(a+k)*r,Math.sin(a+k)*r);g.lineTo(Math.cos(a+k)*(r-7),Math.sin(a+k)*(r-7));g.stroke();}}
    g.fillStyle='#2a221c';g.beginPath();g.arc(0,0,12,0,6.283);g.fill();break;}
  case'lampioni':for(let i=-1;i<=1;i++){g.save();g.translate(i*26,0);const w=Math.sin(T*1.6+i)*10;g.strokeStyle='#4a6a5a';g.lineWidth=2.5;g.beginPath();g.moveTo(0,20);
    g.bezierCurveTo(w,6,-w,-8,w*1.4,-24);g.stroke();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,220,120,.55)';g.beginPath();g.arc(w*1.4,-26,7+Math.sin(T*3+i)*1.5,0,6.283);g.fill();g.restore();}break;
  case'pesce':{g.rotate(Math.atan2(h.vy,h.vx));const w=Math.sin(T*9)*.5;g.fillStyle='#ff8a2a';g.beginPath();g.ellipse(0,0,13,7,0,0,6.283);g.fill();g.beginPath();g.moveTo(-11,0);g.lineTo(-21,-7+w*6);g.lineTo(-21,7+w*6);g.closePath();g.fill();
    g.fillStyle='#fff';g.fillRect(-4,-6,2,12);g.fillRect(3,-6.5,2,13);g.fillStyle='#111';g.beginPath();g.arc(8,-2,1.6,0,6.283);g.fill();g.strokeStyle='rgba(200,235,255,.7)';g.lineWidth=.8;
    for(let i=0;i<3;i++){g.beginPath();g.arc(16+i*6,-6-i*5-((T*8)%6),1.5+i*.5,0,6.283);g.stroke();}break;}
  case'medusa':{g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,120,200,.45)';g.beginPath();g.arc(0,0,16,Math.PI,0);g.fill();g.strokeStyle='rgba(255,170,230,.6)';g.lineWidth=1.4;
    for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*4,0);g.quadraticCurveTo(i*4+Math.sin(T*3+i)*5,12,i*4+Math.sin(T*2.4+i)*7,24);g.stroke();}break;}
  case'ape':{const b=Math.sin(T*3)*4;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(14,22,14,7,0,0,6.283);g.fill();g.translate(0,b);g.rotate(Math.atan2(h.vy,h.vx));
    const fl=Math.abs(Math.sin(T*18));g.fillStyle='rgba(230,245,255,.75)';g.beginPath();g.ellipse(-2,-9-fl*4,9,4+fl*3,-.3,0,6.283);g.fill();g.beginPath();g.ellipse(-2,9+fl*4,9,4+fl*3,.3,0,6.283);g.fill();
    g.fillStyle='#8fb6d6';g.fillRect(-14,-7,28,14);g.fillStyle='#e9e6df';g.fillRect(4,-6,9,12);g.fillStyle='rgba(150,200,230,.8)';g.fillRect(10,-5,3,10);break;}
  case'seadas':{g.rotate(h.t*h.vx/30);g.fillStyle='#e8b04a';g.beginPath();g.arc(0,0,22,0,6.283);g.fill();g.strokeStyle='#c98a2a';g.lineWidth=3;g.stroke();g.strokeStyle='rgba(160,90,20,.8)';g.lineWidth=2.5;g.beginPath();
    for(let a=0;a<12;a+=.3)g.lineTo(Math.cos(a)*a*1.5,Math.sin(a)*a*1.5);g.stroke();for(let i=0;i<8;i++){g.fillStyle='#d79b3a';g.beginPath();g.arc(Math.cos(i*.785)*20,Math.sin(i*.785)*20,3,0,6.283);g.fill();}break;}
  case'note':{g.font='900 16px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';const cs=['#ff5fd2','#f2b632','#7be3ff','#7be38f'];
    for(let i=0;i<5;i++){const y=-((T*18+i*14)%60);g.fillStyle=cs[i%4];g.fillText(i%2?'♫':'♪',Math.sin(T*2+i)*14+(i-2)*8,y);}
    g.fillStyle='#8a6a3a';g.fillRect(-10,8,3,22);g.fillRect(-4,8,3,18);g.fillRect(2,8,3,14);break;}
  case'farfalla':{const fl=.35+.65*Math.abs(Math.sin(T*7));g.rotate(Math.atan2(h.vy,h.vx)+Math.PI/2);for(const s of[-1,1]){g.save();g.scale(s*fl,1);g.fillStyle='#7b5cff';g.beginPath();g.ellipse(9,-6,10,8,.4,0,6.283);g.fill();
    g.fillStyle='#f2b632';g.beginPath();g.ellipse(7,7,6,5,-.4,0,6.283);g.fill();g.restore();}g.fillStyle='#222';g.fillRect(-1,-10,2,20);break;}}
  g.restore();}
// troppe lune: in alto sullo schermo
function drawMoons(){for(const h of HALL){if(h.k!=='lune')continue;const a=hallAlpha(h),T=nowS();ctx.save();ctx.globalAlpha=a*.9;
  for(let i=0;i<7;i++){const x=W*(.12+i*.13)+Math.sin(T*.6+i)*10,y=96+Math.sin(T*.8+i*1.7)*18+(i%2)*26,r=10+(i%3)*5;ctx.fillStyle='rgba(255,245,200,.18)';ctx.beginPath();ctx.arc(x,y,r*2,0,6.283);ctx.fill();
    ctx.fillStyle='#fff4c8';ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.fillStyle='rgba(20,10,30,.85)';ctx.beginPath();ctx.arc(x+r*.45,y-r*.2,r*.85,0,6.283);ctx.fill();}ctx.restore();}}
// scia: si ridisegna il fotogramma di prima sopra quello nuovo, un po' trasparente
const TRAIL=document.createElement('canvas');let trailOk=false;
{const d0=demoDrawScreen;demoDrawScreen=function(){d0();const f=fumoI();if(f<.05||INT){trailOk=false;return;}
  ctx.save();ctx.setTransform(1,0,0,1,0,0);if(TRAIL.width!==cv.width||TRAIL.height!==cv.height){TRAIL.width=cv.width;TRAIL.height=cv.height;trailOk=false;}
  if(trailOk){ctx.globalAlpha=.42*f;ctx.drawImage(TRAIL,0,0);ctx.globalAlpha=1;}const g=TRAIL.getContext('2d');g.clearRect(0,0,TRAIL.width,TRAIL.height);g.drawImage(cv,0,0);trailOk=true;
  ctx.setTransform(DPR,0,0,DPR,0,0);drawMoons();ctx.restore();};}
{const t0=ospTick;ospTick=function(dt){t0(dt);fumoTick(dt);hallTick(dt);};}
{const a0=ospAct;ospAct=function(){if(a0())return true;if(INT||player.inCar)return false;
  for(const d of DEALERS){if(Math.abs(d.x-player.x)>250||Math.abs(d.y-player.y)>250)continue;const s=dealerSpot(d);if(Math.hypot(s.x-player.x,s.y-player.y)<30){setAct('PARLA',()=>talkDealer(d));return true;}}
  return false;};}
{const d0=ospDraw;ospDraw=function(vis){d0(vis);
  for(const d of DEALERS){if(Math.abs(d.x-cam.x)>1500||Math.abs(d.y-cam.y)>1500)continue;const s=dealerSpot(d);if(!vis(s))continue;const a=Math.hypot(player.x-s.x,player.y-s.y)<160?Math.atan2(player.y-s.y,player.x-s.x):(s.wa||0)+Math.PI;
    ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);drawPerson(ctx,d.look,{walk:0,a});ctx.restore();}};}
// spacciatori sulla minimappa e sulla mappa grande, con un'icona discreta (interruttore MOSTRA_SPACCIATORI in tools/build.mjs)
function dealerIcon(c,x,y,r){c.fillStyle='rgba(40,46,38,.9)';c.strokeStyle='rgba(190,220,170,.9)';c.lineWidth=1.2;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();c.stroke();
  c.fillStyle='#9fd38a';c.beginPath();c.ellipse(x,y,r*.32,r*.62,0,0,6.283);c.fill();}
if(MOSTRA_SPACCIATORI){{const m0=demoMini;demoMini=function(c,ox,oy,sc){m0(c,ox,oy,sc);for(const d of DEALERS){const x=(d.x-ox)*sc,y=(d.y-oy)*sc;if(x>0&&y>0&&x<c.canvas.width&&y<c.canvas.height)dealerIcon(c,x,y,4);}};}
  {const b0=demoBig;demoBig=function(c,X,Y,s){b0(c,X,Y,s);if(s<bW/30000)return;for(const d of DEALERS){const x=X(d.x),y=Y(d.y);if(x>-10&&y>-10&&x<bW+10&&y<bH+10)dealerIcon(c,x,y,6);}};}}
{const d0=ospDrawTop;ospDrawTop=function(){d0();if(INT)return;for(const h of HALL)if(!h.scr&&Math.abs(h.x-cam.x)<1400&&Math.abs(h.y-cam.y)<1400)drawHall(h);};}

/* ==[7]== l'Hangar: discoteca nella zona artigianale di Pontezzi (San Nicola). Sempre aperto: dentro è sempre notte ========== */
const HANG_M=P('loc.hangar');
const HANG_B=(()=>{const x=HANG_M[0]*PXM,y=HANG_M[1]*PXM;for(const f of bgrid[Math.floor(y/BCS)*BGW+Math.floor(x/BCS)])if(f.L===4&&pip(f.p,x,y))return f;return null;})();
// 0.31: la porta va sul lato del capannone più vicino a una strada (uno dei quattro); u = lungo quel muro, n = fuori dalla porta
const HANG=(()=>{const f=HANG_B,cx=f?f.cx:HANG_M[0]*PXM,cy=f?f.cy:HANG_M[1]*PXM,ang=f?f.ang:HANG_M[2],ax=Math.cos(ang),ay=Math.sin(ang),hw=f?f.hw:100,hl=f?f.hl:150;
  let best=null;for(const [nx,ny,off] of[[ay,-ax,hw],[-ay,ax,hw],[ax,ay,hl],[-ax,-ay,hl]]){const px=cx+nx*(off+150),py=cy+ny*(off+150),r=nearestRoadPoint(px,py),d=r?Math.hypot(r[0]-px,r[1]-py):1e9;
    if(!best||d<best.d)best={nx,ny,off,d};}
  const {nx,ny,off}=best,ux=-ny,uy=nx,door=wallDoor((cx+nx*(off+40))/PXM,(cy+ny*(off+40))/PXM,-nx,-ny);return{cx,cy,ang,ux,uy,nx,ny,door};})();
const pHangar={i:9000+POIS.length,c:0,n:'Hangar 07014',t:'nightclub',custom:'hangar',x:HANG.cx,y:HANG.cy,door:HANG.door};POIS.push(pHangar);
// fuori: la fila davanti alla porta e le macchine parcheggiate nel piazzale
const QUEUE=[];for(let k=0;k<9;k++){const s=k*13+18;QUEUE.push({x:HANG.door.x+HANG.nx*18+HANG.ux*s,y:HANG.door.y+HANG.ny*18+HANG.uy*s,a:Math.atan2(-HANG.uy,-HANG.ux)+(Math.random()-.5)*.6,look:randomLook(pick(HAIR),pick(SHIRTS)),bub:null,bt:0});}
for(let k=0;k<6;k++){const p=freeSpotNear(HANG.door.x+HANG.nx*(95+(k%2)*55)+HANG.ux*((k>>1)*55-55),HANG.door.y+HANG.ny*(95+(k%2)*55)+HANG.uy*((k>>1)*55-55));const c=makeCar(p.x,p.y,HANG.ang+(k%2?Math.PI:0)+Math.PI/2,null,pick(CARCOLS));c.model=pick(['panda','berlina','berlina','pickup']);c.keep=1;cars.push(c);}
// insegna HANGAR al neon sul tetto (pannelli solari come nella foto)
if(HANG_B)HANG_B.flat=function(f){ctx.fillStyle='#4f545b';ctx.fill(f.P);ctx.save();ctx.clip(f.P);ctx.translate(f.cx,f.cy);ctx.rotate(f.ang);
  ctx.fillStyle='#2f4058';for(let u=-f.hl+8;u<f.hl-8;u+=22)for(let v=-f.hw+8;v<f.hw-14;v+=34)ctx.fillRect(u,v,19,30);ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;
  for(let u=-f.hl+8;u<f.hl-8;u+=22)for(let v=-f.hw+8;v<f.hw-14;v+=34)ctx.strokeRect(u,v,19,30);ctx.restore();
  ctx.save();ctx.translate(f.cx,f.cy);ctx.rotate(f.ang);ctx.font='900 46px Bungee, Impact, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const p=.75+.25*Math.sin(time*3);
  for(const [t,y,fs] of[['HANGAR',f.hw-48,46],['07014',f.hw-14,26]]){ctx.font='900 '+fs+'px Bungee, Impact, sans-serif';ctx.lineWidth=9;ctx.strokeStyle=`rgba(255,60,210,${.35*p})`;ctx.strokeText(t,0,y);ctx.lineWidth=3;ctx.strokeStyle='#ff5fd2';ctx.strokeText(t,0,y);ctx.fillStyle=`rgba(255,235,250,${p})`;ctx.fillText(t,0,y);}ctx.restore();};// HANGAR 07014: 07014 è il CAP di Ozieri
// dentro: pista con le luci, DJ, bancone (si beve come negli altri bar), divanetti, gente che balla
const DF=[78,46,144,112];// pista da ballo
function makeHangar(p){const I={name:'Hangar 07014',kind:'hangar',w:300,h:250,act:1,floors:[{r:[0,0,300,250],c:'#141219',tile:20}],walls:[],solids:[],chairs:[],npcs:[],svc:[],stairs:[],door:{x:150,w:44},spawn:[150,232]};
  const S=(r,k,l,o)=>I.solids.push(Object.assign({r,k,l},o||{}));
  S([118,20,64,20],'dj','DJ');S([88,6,24,26],'cassa');S([188,6,24,26],'cassa');S([0,40,10,150],'bottiglie');S([22,40,20,150],'banco','Bancone');
  for(const y of[52,112,172])S([264,y,32,34],'divano',null,{c:'#5a2346'});for(const y of[69,129,189])S([244,y-8,14,16],'tavolo');
  I.npcs.push({x:150,y:10,a:Math.PI/2,look:Object.assign(randomLook('#111','#1d1d1f'),{glasses:1,cap:1,capHex:'#ff5fd2'}),name:'DJ'},{x:16,y:110,a:0,look:BARTENDER()},{x:16,y:160,a:0,look:BARTENDER()});
  for(let i=0;i<14;i++){const c=i%5,r=(i/5)|0,x=DF[0]+16+c*28+(r%2)*12,y=DF[1]+16+r*30;if(Math.abs(x-150)<16&&y>DF[1]+70)continue;
    I.npcs.push({x,y,bx:x,by:y,a:Math.random()*6.28,ph:Math.random()*6.28,dance:1,walk:0,path:[0],look:randomLook(pick(HAIR),pick(['#ff5fd2','#7be3ff','#f2b632','#e9e6df','#1d1d1f','#8e44ad']))});}
  for(const y of[60,92,120,152,180,212])I.npcs.push({x:282,y,a:Math.PI,seated:true,look:randomLook(pick(HAIR),pick(SHIRTS))});
  I.svc.push({x:56,y:118,label:'BEVI',drink:1,items:DRINKS},{x:150,y:DF[1]+DF[3]+12,label:'BALLA',dance:1,items:[{n:'Balla',p:0,hp:0}]});
  I.talk=[['narr',BN.hangar_entra]];return I;}
{const m0=makeShopInterior;makeShopInterior=function(p){return p.custom==='hangar'?makeHangar(p):m0(p);};}
{const u0=useService;useService=function(s){return s.dance?danceStart():u0(s);};}
{const f0=drawFurniture;drawFurniture=function(o){if(o.k==='dj'){const [x,y,w,h]=o.r;ctx.fillStyle='#1b1b20';rrc(x,y,w,h,3);for(const cx of[x+14,x+w-14]){ctx.fillStyle='#333';ctx.beginPath();ctx.arc(cx,y+h/2,7,0,6.283);ctx.fill();
  ctx.save();ctx.translate(cx,y+h/2);ctx.rotate(time*4);ctx.fillStyle='#ff5fd2';ctx.fillRect(-1,-6,2,4);ctx.restore();}ctx.fillStyle='#7be3ff';for(let i=0;i<6;i++)ctx.fillRect(x+26+i*2,y+4,1.2,4+((Math.sin(time*9+i)*.5+.5)*8));return true;}return f0(o);};}
{const d0=ospDrawInt;ospDrawInt=function(I){d0(I);if(I.kind!=='hangar')return;const [x,y,w,h]=DF;
  for(let i=0;i*16<w;i++)for(let j=0;j*16<h;j++){const k=(i*37+j*53+((time*6)|0)*17)%360;ctx.fillStyle=`hsla(${k},85%,55%,${.32+.22*Math.sin(time*5+i+j)})`;ctx.fillRect(x+i*16+1,y+j*16+1,14,14);}
  ctx.font='900 12px Bungee, Impact, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ff5fd2';ctx.fillText('HANGAR 07014',150,I.h-26);};}
{const d0=ospDrawIntTop;ospDrawIntTop=function(I){d0(I);if(I.kind!=='hangar')return;ctx.save();ctx.globalCompositeOperation='lighter';
  for(let k=0;k<4;k++){const a=Math.PI/2+Math.sin(time*(.7+k*.23)+k*1.7)*.9,c=['255,80,210','80,200,255','255,210,80','120,255,140'][k],ox=110+k*27,g=ctx.createRadialGradient(ox,30,4,ox,30,190);
    g.addColorStop(0,`rgba(${c},.35)`);g.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(ox,30);ctx.lineTo(ox+Math.cos(a-.13)*200,30+Math.sin(a-.13)*200);ctx.lineTo(ox+Math.cos(a+.13)*200,30+Math.sin(a+.13)*200);ctx.closePath();ctx.fill();}
  ctx.restore();
  if(!DN.on&&Math.hypot(player.x-150,player.y-(DF[1]+DF[3]+12))<60){ctx.font='800 7px Rubik, sans-serif';ctx.textAlign='center';ctx.fillStyle='#f2b632';ctx.fillText('♪ BALLA ♪',150,DF[1]+DF[3]+26);}};}
// il ballo: tocca a tempo quando il cerchio si chiude; se balli bene qualcuno ti offre da bere
const DN={on:0,t0:0,B:.6,n:16,hits:0,sc:0,last:-1,done:{}};
const DANCE=document.createElement('div');DANCE.style.cssText='display:none;position:fixed;inset:0;z-index:30;background:rgba(8,4,16,.74);align-items:center;justify-content:center;flex-direction:column;font-family:Rubik,sans-serif;color:#fff;text-align:center;padding:16px';
DANCE.innerHTML='<h3 style="margin:0 0 6px;font:400 24px Bungee,Impact,sans-serif;color:#ff5fd2;letter-spacing:1px">IN PISTA</h3><p id="dnmsg" style="margin:0 0 14px;opacity:.85;font-size:14px;min-height:18px">Tocca quando il cerchio giallo si chiude</p>'+
  '<div style="position:relative;width:170px;height:170px"><div id="dnring" style="position:absolute;left:50%;top:50%;width:60px;height:60px;margin:-30px 0 0 -30px;border:5px solid #f2b632;border-radius:50%;box-sizing:border-box"></div><div id="dncore" style="position:absolute;left:50%;top:50%;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;background:#ff5fd2;opacity:.85"></div></div>'+
  '<button id="dntap" style="margin-top:18px;width:210px;height:76px;border:0;border-radius:18px;background:#f2b632;color:#1b1206;font:900 22px Rubik,sans-serif;touch-action:manipulation">TOCCA</button>'+
  '<div style="margin-top:14px;width:220px;height:10px;background:#333;border-radius:5px;overflow:hidden"><div id="dnbar" style="height:100%;width:0;background:#7be38f"></div></div><p id="dnsc" style="margin:8px 0 0;font-size:13px">Divertimento: 0</p>';
document.body.appendChild(DANCE);
function danceStart(){if(DN.on)return;Object.assign(DN,{on:1,t0:nowS()+1.2,hits:0,sc:0,last:-1,done:{}});DANCE.style.display='flex';$('dnmsg').textContent='Tocca quando il cerchio giallo si chiude';$('dnmsg').style.color='';$('dnbar').style.width='0';$('dnsc').textContent='Divertimento: 0';paused=true;sfx('tick');requestAnimationFrame(danceFrame);}
function danceFrame(){if(!DN.on)return;const t=nowS()-DN.t0,b=Math.floor(t/DN.B),ph=t/DN.B-b;
  if(t>=0&&b!==DN.last&&b<DN.n){DN.last=b;tone(70,.12,'sine',.25,40);if(b%2)noise(.05,.08,6000);}
  const s=t<0?2.6:1+1.6*(1-ph);$('dnring').style.transform=`scale(${s.toFixed(3)})`;$('dncore').style.transform=`scale(${(1+.15*Math.max(0,1-ph*4)).toFixed(3)})`;
  if(t>DN.n*DN.B+.4)return danceEnd();requestAnimationFrame(danceFrame);}
// t = secondi dall'inizio (per lo smoke test): conta l'errore dal colpo più vicino
function danceTap(t){if(!DN.on)return;if(t===undefined)t=nowS()-DN.t0;const b=Math.round(t/DN.B);if(b<0||b>=DN.n||DN.done[b])return;const e=Math.abs(t-b*DN.B);
  const g=e<.1?2:e<.2?1:0;if(g)DN.done[b]=1;DN.sc+=g;DN.hits++;$('dnmsg').textContent=g===2?'PERFETTO!':g===1?'Bene':'Fuori tempo';$('dnmsg').style.color=g===2?'#7be38f':g?'#f2b632':'#ff6a5d';
  $('dnbar').style.width=Math.min(100,DN.sc/(DN.n*2)*100)+'%';$('dnsc').textContent='Divertimento: '+DN.sc;if(g)tone(g===2?1320:990,.06,'triangle',.06);}
$('dntap').addEventListener('pointerdown',e=>{e.preventDefault();danceTap();});
function danceEnd(){if(!DN.on)return;DN.on=0;DANCE.style.display='none';paused=false;NT.fun+=DN.sc;
  if(DN.sc>=DN.n){banner('Che serata!','Divertimento +'+DN.sc,1600);setTimeout(()=>{say([['gente',pick(BN.ballo_offre)]],()=>drink(.16,'Offerto da un ballerino'));},700);sfx('win');}
  else banner('Fine del pezzo',pick(BN.ballo_male),2000);}
{const t0=ospTick;ospTick=function(dt){t0(dt);
  if(INT&&INT.kind==='hangar'){const T=nowS();for(const n of INT.npcs)if(n.dance){n.x=n.bx+Math.sin(T*2+n.ph)*3;n.y=n.by+Math.cos(T*1.7+n.ph)*2;n.a=n.ph+Math.sin(T*1.5+n.ph)*1.3;n.walk+=dt*9;}}
  for(const q of QUEUE)if(q.bt>0&&(q.bt-=dt)<=0)q.bub=null;
  if(!INT&&Math.hypot(player.x-HANG.door.x,player.y-HANG.door.y)<200&&Math.random()<dt*.25){const q=pick(QUEUE);q.bub=pick(BN.hangar_fila);q.bt=3.5;}};}
{const d0=ospDraw;ospDraw=function(vis){d0(vis);if(!INT)for(const q of QUEUE){if(!vis(q))continue;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);drawPerson(ctx,q.look,{walk:0,a:q.a});ctx.restore();}};}
{const d0=ospDrawTop;ospDrawTop=function(){d0();if(INT)return;for(const q of QUEUE)if(q.bub)bubble(q.x,q.y-20,q.bub);
  if(Math.hypot(HANG.door.x-cam.x,HANG.door.y-cam.y)<900){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 9px Rubik, sans-serif';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';
    ctx.strokeText('Hangar 07014',HANG.door.x,HANG.door.y-HANG.ny*14);ctx.fillStyle='#ff8fe0';ctx.fillText('Hangar 07014',HANG.door.x,HANG.door.y-HANG.ny*14);}};}

/* ==[8]== il 46 e Pattada sulla mappa grande ========== */
{const i=POIS.findIndex(p=>p.n==='bar 46');if(i>=0)POIS.splice(i,1);}// in OSM il Bar 46 c'è due volte: ne resta uno
{const m=P('etichetta.pattada');DIST.push({t:'PATTADA',x:m[0]*PXM,y:m[1]*PXM,r:900*PXM});}
// 0.26: "Il 46" è la strada lunga della Finanza (SS128bis, in OSM "Via Roma"): dalla fermata della Guardia di Finanza fino al Bar 46
// e oltre, dove la statale gira verso nord (docs/riferimenti/il-46.jpg). Sulla mappa grande il nome corre lungo la strada; in gioco è il nome di zona.
const IL46=P('zona.il46').map(([x,y])=>({x:x*PXM,y:y*PXM}));
const near46=(x,y,r)=>{for(let i=1;i<IL46.length;i++)if(segD2(x,y,IL46[i-1].x,IL46[i-1].y,IL46[i].x,IL46[i].y)<r*r)return true;return false;};
{const d0=districtAt;districtAt=function(x,y){return near46(x,y,450)?'Il 46':d0(x,y);};}
// Tabacchi 46: nei dati non c'è. Accanto al Bar 46, dalla stessa parte della statale, porta sulla strada. Dentro: gratta e vinci e acqua, niente sigarette
const TAB46=placePOI({n:'Tabacchi 46',c:2,t:'tobacco',x:30792.6+.58*8,y:25613.1+.81*8,dx:30792.6,dy:25613.1,a:-2.19});
const BIGLBL=[];if(typeof HANG!=='undefined')BIGLBL.push({t:'Hangar 07014',x:HANG.cx,y:HANG.cy-180,a:0});
{const b0=demoBig;demoBig=function(c,X,Y,s){b0(c,X,Y,s);if(s<bW/40000)return;c.save();c.font='400 15px Bungee, Impact, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  // il 46: fascia chiara lungo la statale e il nome ripetuto lungo la strada
  c.save();c.strokeStyle='rgba(255,233,168,.28)';c.lineWidth=Math.max(8,s*380);c.lineCap='round';c.lineJoin='round';c.beginPath();IL46.forEach((p,i)=>i?c.lineTo(X(p.x),Y(p.y)):c.moveTo(X(p.x),Y(p.y)));c.stroke();c.restore();
  for(const i of[1,3,6]){const a=IL46[i],b=IL46[i+1],x=X((a.x+b.x)/2),y=Y((a.y+b.y)/2);let an=Math.atan2(Y(b.y)-Y(a.y),X(b.x)-X(a.x));if(an>Math.PI/2)an-=Math.PI;if(an<-Math.PI/2)an+=Math.PI;
    if(x<-80||y<-30||x>bW+80||y>bH+30)continue;c.save();c.translate(x,y);c.rotate(an);c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.75)';c.strokeText('Il 46',0,0);c.fillStyle='#ffe9a8';c.fillText('Il 46',0,0);c.restore();}
  for(const l of BIGLBL){const x=X(l.x),y=Y(l.y);if(x<-80||y<-30||x>bW+80||y>bH+30)continue;c.save();c.translate(x,y);c.rotate(l.a);c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.75)';c.strokeText(l.t,0,0);
    c.fillStyle=l.t.startsWith('Hangar')?'#ff8fe0':'#ffe9a8';c.fillText(l.t,0,0);c.restore();}c.restore();};}
