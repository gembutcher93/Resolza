/* =====================================================================
   FURO 0.26 – gente e attività del paese.
   - Testarossa: un signore vero e conosciuto di Ozieri, anziano, appassionato di macchine sportive. Corre su e giù sotto i
     portici di piazza Garibaldi e commenta le macchine che passano. Con affetto e rispetto: fa sorridere, mai ridere di lui.
     Niente marchi né modelli veri: ama "le rosse veloci". Battute in battute.json → testarossa.
   ===================================================================== */
const BTR=BATTUTE.testarossa;
Object.assign(SPEAKERS,{testarossa:{n:'Testarossa',c:'#ff6a5d'}});
const TR_LOOK=VECCHIO({sex:'m',skin:1,hairHex:'#d8d6d0',hs:'corti',shirtHex:'#b3261e',top:'giubbotto',pantsHex:'#3a3d44',beard:0});
// percorso: sotto i portici, vicino ai pilastri (vede passare le macchine) (s = metri lungo la facciata, come porDoor in shops.js)
const trPt=s=>({x:(PORT_V[0][0]+POR_U[0]*s+POR_O[0]*2.5)*PXM,y:(PORT_V[0][1]+POR_U[1]*s+POR_O[1]*2.5)*PXM});
const TR={s:20,dir:1,st:'corri',t:0,x:0,y:0,a:0,walk:0,bub:null,bt:0,seen:new Set(),talked:0};
{const p=trPt(TR.s);TR.x=p.x;TR.y=p.y;}
const isRed=c=>{const h=(c.color||'').replace('#','');if(h.length<6)return false;const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return r>150&&g<100&&b<100;};
function trTick(dt){if(INT||Math.abs(TR.x-player.x)>2500||Math.abs(TR.y-player.y)>2500)return;
  if(TR.bt>0&&(TR.bt-=dt)<=0)TR.bub=null;
  if(TR.st==='corri'){TR.s+=TR.dir*dt*3.2;TR.walk+=dt*12;if(TR.s>82||TR.s<6){TR.dir=-TR.dir;TR.s=clamp(TR.s,6,82);}
    const p=trPt(TR.s);TR.a=Math.atan2(p.y-TR.y,p.x-TR.x)||TR.a;TR.x=p.x;TR.y=p.y;
    // una macchina che passa veloce lì davanti: si ferma, si gira e la commenta
    for(const c of cars){if(TR.seen.has(c)||c.ai==='police')continue;const d=Math.hypot(c.x-TR.x,c.y-TR.y),sp=Math.hypot(c.vx,c.vy);
      if(d<260&&sp>60){TR.seen.add(c);TR.st='guarda';TR.t=2.5+Math.random()*1.5;TR.car=c;TR.bub=pick(isRed(c)?BTR.rossa:BTR.urla);TR.bt=3.2;break;}}
    if(TR.seen.size>40)TR.seen.clear();}
  else{TR.t-=dt;const c=TR.car;if(c)TR.a=Math.atan2(c.y-TR.y,c.x-TR.x);if(TR.t<=0){TR.st='corri';TR.car=null;}}}
function talkTestarossa(){TR.st='guarda';TR.t=3;TR.car=null;TR.a=Math.atan2(player.y-TR.y,player.x-TR.x);
  if(!TR.talked){TR.talked=1;say(BTR.parla.map(l=>[l[0],fill(l[1])]));}else say([['testarossa',pick(BTR.dopo)]]);}
{const t0=ospTick;ospTick=function(dt){t0(dt);trTick(dt);};}
{const a0=ospAct;ospAct=function(){if(a0())return true;if(INT||player.inCar||dlgOpen)return false;if(Math.hypot(TR.x-player.x,TR.y-player.y)<30){setAct('PARLA',talkTestarossa);return true;}return false;};}
{const d0=ospDraw;ospDraw=function(vis){d0(vis);if(INT||!vis(TR))return;ctx.save();ctx.translate(TR.x,TR.y);ctx.rotate(TR.a);drawPerson(ctx,TR_LOOK,{walk:TR.st==='corri'?TR.walk:0,a:TR.a});ctx.restore();};}
{const d0=ospDrawTop;ospDrawTop=function(){d0();if(INT||Math.abs(TR.x-cam.x)>1200||Math.abs(TR.y-cam.y)>1200)return;if(TR.bub)trBubble(TR.x,TR.y-22,TR.bub);
  if(Math.hypot(TR.x-player.x,TR.y-player.y)<220){ctx.font='800 7px Rubik, sans-serif';ctx.textAlign='center';ctx.lineWidth=2.5;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText('Testarossa',TR.x,TR.y+15);ctx.fillStyle='#ff8a7a';ctx.fillText('Testarossa',TR.x,TR.y+15);}};}
// fumetto su più righe (le frasi di Testarossa sono lunghe)
function trBubble(x,y,t){ctx.font='700 7px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const L=wrapT(t,96),w=Math.max(...L.map(l=>ctx.measureText(l).width))+10,h=L.length*9+5;
  ctx.fillStyle='rgba(250,247,240,.96)';rrc(x-w/2,y-h,w,h,4);ctx.beginPath();ctx.moveTo(x-4,y-.5);ctx.lineTo(x+4,y-.5);ctx.lineTo(x,y+4);ctx.fill();ctx.fillStyle='#1b1b1e';L.forEach((l,i)=>ctx.fillText(l,x,y-h+7+i*9));}
