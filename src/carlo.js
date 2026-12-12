/* =====================================================================
   FURO 0.30 – Carlo al bar Taras, sotto i portici. Persona vera, amico di Gem e d'accordo: in chiave affettuosa.
   Sempre un bicchiere di troppo e ci prova con tutti: battute simpatiche e provocatorie, mai volgari (battute.json → carlo).
   La barra dell'alcol sopra la testa sale piano da sola e di colpo quando gli parli (ti ruba il bicchiere).
   Finché non è piena balla e chiacchiera con tutti (nuvolette); quando è piena crolla sul tavolo e non fa più niente,
   dopo qualche minuto si risveglia.
   ===================================================================== */
const BC=BATTUTE.carlo;
Object.assign(SPEAKERS,{carlo:{n:'Carlo',c:'#e8473b'}});
// capelli corti castano chiaro, tuta da allenatore rossa e blu (niente marchi né stemmi)
const CARLO_LOOK={sex:'m',skin:1,hairHex:'#9a7550',hs:'corti',top:'giubbotto',shirtHex:'#d42a2a',trim:'#1f2a7a',pantsHex:'#1f2a7a',width:1.05};
const CARLO={alc:35,sleep:0,bub:null,bubT:0,next:2};
// nel bar Taras: in mezzo alla sala, dove c'è posto per ballare
{const m0=makeShopInterior;makeShopInterior=function(p){const I=m0(p);if(p.n!=='Taras'||!I||I.carlo)return I;
  const F=I.front||{x0:20,x1:I.w-20,y0:20,y1:I.h-40};let bx=(F.x0+F.x1)/2,by=(F.y0+F.y1)/2+10;
  for(let d=0;d<80&&!intFreeOn(I,bx,by,12);d+=4){const a=d*.7;bx=(F.x0+F.x1)/2+Math.cos(a)*d;by=(F.y0+F.y1)/2+Math.sin(a)*d;}
  const n={x:bx,y:by,bx,by,a:Math.PI/2,look:CARLO_LOOK,name:'Carlo',carlo:1,walk:0,path:[0],ph:0};I.npcs.push(n);I.carlo=n;I.act=1;return I;};}
function carloLine(){const a=CARLO.alc;return fill(pick(a<35?BC.sobrio:a<75?BC.brillo:BC.ubriaco));}
function talkCarlo(){const L=[['carlo',carloLine()]];if(Math.random()<.6)L.push(['carlo',fill(pick(BC.ci_prova))]);L.push(['narr',pick(BC.bicchiere)]);
  say(L,()=>{CARLO.alc=Math.min(100,CARLO.alc+14);if(CARLO.alc>=100)carloSleep();});}
function carloSleep(){CARLO.sleep=240;CARLO.bub=null;banner('Carlo è crollato','La barra è piena: ora dorme sul tavolo',2200);}
// vita: beve da solo, balla, parla con chi gli sta vicino; dorme quando la barra è piena
{const t0=ospTick;ospTick=function(dt){t0(dt);
  if(CARLO.sleep>0){CARLO.sleep-=dt;if(CARLO.sleep<=0){CARLO.alc=30;CARLO.bub=BC.risveglio;CARLO.bubT=3;}}
  else{CARLO.alc=Math.min(100,CARLO.alc+dt*.05);if(CARLO.alc>=100)carloSleep();}
  const I=INT,n=I&&I.carlo;if(!n||dlgOpen)return;
  if(CARLO.sleep>0){n.lying=1;n.path.length=0;return;}n.lying=0;
  // balla: piccoli giri attorno al suo posto, più larghi quanto più è brillo
  n.ph+=dt*(2+CARLO.alc/40);const r=4+CARLO.alc/12,x=n.bx+Math.cos(n.ph*.6)*r,y=n.by+Math.sin(n.ph*1.2)*r*.5;
  if(intFree(x,y,9)){n.x=x;n.y=y;}n.walk+=dt*8;n.path.length=1;
  // parla con chi c'è: il giocatore se è vicino, se no un cliente
  CARLO.bubT-=dt;CARLO.next-=dt;
  if(CARLO.next<=0){CARLO.next=3.5+Math.random()*3;CARLO.bub=pick(BC.bolle);CARLO.bubT=2.6;
    let t=null,bd=1e9;for(const o of[player,...I.npcs]){if(o===n)continue;const d=Math.hypot(o.x-n.x,o.y-n.y);if(d<bd){bd=d;t=o;}}n.tgt=t;}
  n.a=n.tgt?Math.atan2(n.tgt.y-n.y,n.tgt.x-n.x)+Math.sin(n.ph*2)*.6:n.a+dt*2;};}
// parlarci: solo se è sveglio
{const a0=ospAct;ospAct=function(){if(a0())return true;if(dlgOpen)return false;const n=INT&&INT.carlo;
  if(n&&CARLO.sleep<=0&&Math.hypot(player.x-n.x,player.y-n.y)<30){setAct('PARLA',talkCarlo);return true;}return false;};}
// sopra la testa: la barra dell'alcol, le nuvolette, gli zZz
{const d0=ospDrawIntTop;ospDrawIntTop=function(I){d0(I);const n=I&&I.carlo;if(!n)return;const a=CARLO.alc/100,w=26,x=n.x-w/2,y=n.y-24;
  ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(x-1,y-1,w+2,5);ctx.fillStyle=a<.5?'#7be38f':a<.8?'#f2b632':'#e8473b';ctx.fillRect(x,y,w*a,3);
  ctx.font='700 5px Rubik, sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText('🍷',x-8,y+2.5);
  if(CARLO.sleep>0){const t=time%2;ctx.font='800 7px Rubik, sans-serif';ctx.fillStyle='rgba(255,255,255,'+(1-t/2)+')';ctx.fillText('z',n.x+6+t*3,n.y-10-t*5);ctx.fillText('Z',n.x+10+t*3,n.y-16-t*5);return;}
  if(CARLO.bub&&CARLO.bubT>0){ctx.font='700 6px Rubik, sans-serif';const tw=ctx.measureText(CARLO.bub).width,bx=n.x-tw/2-4,by=n.y-40;ctx.fillStyle='rgba(255,255,255,.95)';
    ctx.beginPath();if(ctx.roundRect)ctx.roundRect(bx,by,tw+8,11,4);else ctx.rect(bx,by,tw+8,11);ctx.fill();ctx.beginPath();ctx.moveTo(n.x-2,by+11);ctx.lineTo(n.x+2,by+11);ctx.lineTo(n.x,by+14);ctx.fill();
    ctx.fillStyle='#1b1206';ctx.textAlign='center';ctx.fillText(CARLO.bub,n.x,by+7.8);}};}

/* ---------- 0.32: altezze vere dei personaggi fissi (metri, in src/ritratti.json → "altezza"; Gem = 1,80) ----------
   In 2D la misura dello sprite e dell'ombra è altezza / 1,72 (un pedone qualunque, h=1). Godot usa gli stessi metri per i modelli. */
const ALT_BASE=1.72;
{const L={gem:STAFF_LOOK.gem,luca:STAFF_LOOK.luca,vicky:STAFF_LOOK.vicky,aldo:STAFF_LOOK.aldo,rai:RAI_LOOK,manunta:MAN_LOOK,alessia:ALE_LOOK,
  luciennn:LUC_LOOK,carlo:CARLO_LOOK,testarossa:TR_LOOK,bachisia:BACHISIA_LOOK,gavinu:GAVINU_LOOK};
  for(const k in L){const a=(RITRATTI.personaggi[k]||{}).altezza;if(a&&L[k])L[k].h=Math.round(a/ALT_BASE*1000)/1000;}}
