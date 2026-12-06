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
