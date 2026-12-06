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
