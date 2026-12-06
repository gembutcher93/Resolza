/* =====================================================================
   FURO 0.25 – le strade dell'ospedale come sono davvero (docs/riferimenti/ospedale-strade.jpg).
   Via Roma sotto; la salitina (via San Michele) sale fino al bivio in cima; da lì si gira nella
   strada interna (via Colle Cappuccini) passando dalla sbarra di Rai, che è l'unico passaggio da
   quella parte: a sinistra il muraglione, a destra il gabbiotto, il passaggio pedonale e il palazzo.
   Dopo la sbarra 10 posti auto lungo il muraglione; in fondo la piazzetta di Santi Cosma e Damiano
   con il secondo ingresso. In basso a destra il parcheggio grande con la sbarra a pagamento.
   Coordinate in metri (stessa proiezione dei dati); la geometria viene dalle strade OSM, non dalle foto.
   ===================================================================== */
const CADUTA_MURAGLIONE=false;// true: chi sfonda la ringhiera a tutta velocità cade sulla strada di sotto
const P_PARK=2;// euro della sbarra del parcheggio grande

/* ---------- muri: solidi per tutti, poligoni sottili lungo una spezzata ---------- */
function wallLine(pts,th){const out=[];for(let i=1;i<pts.length;i++){const a=M(...pts[i-1]),b=M(...pts[i]),L=Math.hypot(b.x-a.x,b.y-a.y);
  addSolid(boxPoly((a.x+b.x)/2,(a.y+b.y)/2,Math.atan2(b.y-a.y,b.x-a.x),L/2+th,th));out.push(a);}out.push(M(...pts[pts.length-1]));return out;}
// sbarramenti solo per la macchina del giocatore (bollardi, sbarre abbassate, recinzione del parcheggio): a piedi si passa.
// Sono spessi apposta (r in px): a pochi fps la macchina fa passi lunghi e una linea sottile la salterebbe
const CARBLK=[];
function carBlk(p1,p2,r,on){const a=M(...p1),b=M(...p2);CARBLK.push({x1:a.x,y1:a.y,x2:b.x,y2:b.y,r,on:on||(()=>true),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,R:Math.hypot(b.x-a.x,b.y-a.y)/2+r+40});}
const blkHit=(L,x,y,r)=>{for(const s of L){if(Math.abs(x-s.cx)>s.R||Math.abs(y-s.cy)>s.R)continue;if(s.on()&&segD2(x,y,s.x1,s.y1,s.x2,s.y2)<(s.r+r)**2)return true;}return false;};
{const cb=carBlocked;carBlocked=function(x,y){if(cb(x,y))return true;return !INT&&curO&&curO===player.inCar&&blkHit(CARBLK,x,y,0);};}
// la sbarra abbassata ferma anche chi va a piedi (si passa dal pedonale accanto al gabbiotto)
const FOOTBLK=[];
{const fc=freeCircle;freeCircle=function(x,y,r){if(!fc(x,y,r))return false;return !(!INT&&curO&&curO===player&&blkHit(FOOTBLK,x,y,r));};}

/* ---------- il muraglione (tra la salitina e la strada interna) ---------- */
const MUR_PTS=[[30386,25716.6],[30395,25715.6],[30410,25717.6],[30425,25722.3],[30440,25729.2],[30455,25734.1],[30467,25737.1],[30473.2,25738.4]];
const MUR=wallLine(MUR_PTS,8);
// sbarra di Rai: braccio dal perno verso sud, poi un pezzo di muro fino al palazzo. Il passaggio pedonale sta tra la fine del muraglione
// e il gabbiotto (bollardi: le auto non passano); tra gabbiotto e perno è chiuso per le auto
const SB_TIP={x:SB.x,y:SB.y+SB.len};
wallLine([[30481,(SB_TIP.y+8)/PXM],[30481,25757]],8);
carBlk([30474,25738.5],[30476.4,25739.3],8);carBlk([30479.2,25741.4],[30481,25743.2],8);
const sbClosed=()=>SB.open<.7;
carBlk([30481,25743.2],[30481,SB_TIP.y/PXM],12,sbClosed);FOOTBLK.push(CARBLK[CARBLK.length-1]);
// la sbarra si alza per le auto del traffico che arrivano; per la tua solo se ti fermi un attimo davanti (Rai deve vederti)
SB.wait=0;
function sbTick(dt){let up=false;for(const k of cars){if(k===player.inCar||!k.ai)continue;if(Math.abs(k.x-SB.x)<200&&Math.abs(k.y-SB.y)<200&&Math.hypot(k.x-SB.x,k.y-SB.y)<170){up=true;break;}}
  const c=player.inCar&&!player.inCar.heli?player.inCar:null;
  if(c&&Math.hypot(c.x-SB.x,c.y-SB.y)<150){if(Math.hypot(c.vx,c.vy)<70)SB.wait+=dt;if(SB.wait>.5||SB.open>.5)up=true;}else SB.wait=0;
  SB.open+=((up?1:0)-SB.open)*Math.min(1,dt*(up?3:1.2));}

/* ---------- dopo la sbarra: 10 posti auto lungo il muraglione ---------- */
const SLOTS=[];{const a0=Math.atan2(25745-25741,30469-30453);for(let i=0;i<10;i++){const x=30447.5+i*2.6,yw=25731.4+(x-30447)*.27;// dal muro verso la strada
  SLOTS.push({x:x*PXM,y:(yw+2.6)*PXM,a:a0+Math.PI/2});}
  [1,2,4,5,7,9].forEach((i,k)=>{const s=SLOTS[i],c=makeCar(s.x,s.y,s.a+(k%2?Math.PI:0),null,pick(CARCOLS));c.model=pick(['panda','berlina','berlina','pickup']);c.keep=1;cars.push(c);});}

/* ---------- piazzetta di Santi Cosma e Damiano e secondo ingresso dell'ospedale ---------- */
const OSP_DOOR2=wallDoor(30390,25743,0,1);
const pOsp2={i:9003+POIS.length,c:4,n:'Ospedale · ingresso della piazzetta',t:'hospital',custom:'ospedale2',x:OSP_DOOR2.x,y:OSP_DOOR2.y-30,door:OSP_DOOR2,int:H0};POIS.push(pOsp2);
const PIAZZETTA=[[30371,25739],[30378,25735.5],[30386,25737],[30397,25743],[30398,25748],[30372,25748.5]].map(p=>M(...p));

/* ---------- parcheggio grande: sbarra automatica a pagamento all'ingresso (punto b), recinto per le auto ---------- */
const PB={x:30508*PXM,y:25790*PXM,a:Math.PI/2,len:62,open:0,wait:0,paid:0};
wallLine([[30508,25789],[30508,25786]],8);
carBlk([30508,25790],[30508,25796.2],12,()=>PB.open<.7);
carBlk([30507,25797],[30507,25845],10);carBlk([30507,25845.5],[30576,25845.5],10);carBlk([30576.5,25845],[30576.5,25771],10);carBlk([30576,25770.5],[30514,25770.5],10);
function pbTick(dt){const c=player.inCar&&!player.inCar.heli?player.inCar:null;let up=false;
  for(const k of cars){if(k===player.inCar||!k.ai)continue;if(Math.abs(k.x-PB.x)<160&&Math.abs(k.y-PB.y)<160){up=true;break;}}
  if(c&&Math.hypot(c.x-PB.x,c.y-(PB.y+30))<120){const inside=c.x>PB.x+8;
    if(Math.hypot(c.vx,c.vy)<80)PB.wait+=dt;
    if(PB.wait>.4&&!PB.paid){if(inside)PB.paid=1;// si esce gratis
      else if((player.money||0)>=P_PARK){giveMoney(-P_PARK,'Parcheggio');PB.paid=1;sfx('pick');tone(1500,.08,'square',.06);}
      else if(!PB.warn){PB.warn=1;banner('Parcheggio a pagamento','Servono '+P_PARK+' €: la sbarra resta giù',2000);sfx('hurt');}}
    if(PB.paid)up=true;}
  else{PB.wait=0;PB.paid=0;PB.warn=0;}
  PB.open+=((up?1:0)-PB.open)*Math.min(1,dt*(up?2.6:1.2));}

/* ---------- caduta dal muraglione (spenta: CADUTA_MURAGLIONE) e danni dell'auto ---------- */
// danni solo dell'auto del giocatore: colpi forti contro i muri; una caduta ne fa tanti; oltre 100 esplode
function carExplode(c){noise(1.4,.7,260);sfx('big');flashHurt();banner('BOOM','La macchina è andata',2200);const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);
  player.inCar=null;document.body.classList.remove('incar');player.hp-=55;player.lastHurt=time;}
function murTick(dt){const c=player.inCar;if(!c||c.heli){return;}const s=Math.hypot(c.vx,c.vy);
  if(c.lastS!==undefined&&c.lastS-s>160)c.dmg=(c.dmg||0)+(c.lastS-s)/14;
  if(CADUTA_MURAGLIONE&&c.lastS>230&&c.lastS-s>150){let best=null,bd=26*26;for(let i=1;i<MUR.length;i++){const d=segD2(c.x,c.y,MUR[i-1].x,MUR[i-1].y,MUR[i].x,MUR[i].y);if(d<bd){bd=d;best=i;}}
    if(best){const a=MUR[best-1],b=MUR[best],L=Math.hypot(b.x-a.x,b.y-a.y),nx=(b.y-a.y)/L,ny=-(b.x-a.x)/L;// normale verso nord (la strada di sotto)
      const tx=c.x+nx*90,ty=c.y+ny*90;if(!carHits(tx,ty,c.a)){c.x=tx;c.y=ty;c.vx*=.2;c.vy*=.2;c.dmg=(c.dmg||0)+65;player.hp-=20;player.lastHurt=time;noise(.6,.5,400);sfx('big');banner('Giù dal muraglione!','Che volo',1800);}}}
  c.lastS=s;if((c.dmg||0)>=100)carExplode(c);}

{const t0=ospTick;ospTick=function(dt){t0(dt);if(!INT){sbTick(dt);pbTick(dt);murTick(dt);}};}

/* ---------- disegno: dislivelli leggibili dall'alto ---------- */
const SALITA=[[30444,25719],[30458,25732],[30467,25734],[30498,25736]].map(p=>M(...p));
function drawBarArm(s){const ang=s.a-s.open*1.35;ctx.save();ctx.translate(s.x,s.y);
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-2,1,7,7);ctx.fillStyle='#d9d6cf';ctx.fillRect(-3.5,-3.5,7,7);ctx.strokeStyle='#555';ctx.lineWidth=.8;ctx.strokeRect(-3.5,-3.5,7,7);
  ctx.rotate(ang);const L=s.len*(1-.45*s.open);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(4,3,L,3);
  for(let u=0;u<L;u+=6){ctx.fillStyle=((u/6)|0)%2?'#d23c2c':'#f6f4ee';ctx.fillRect(u+2,-1.4,Math.min(6,L-u),2.8);}ctx.restore();}
DECOR.push({x:M(30430,25726).x,y:M(30430,25726).y,r:700,lo(){
  // salitina: asfalto più chiaro e righe del pendio
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='rgba(255,255,255,.06)';ctx.lineWidth=46;ctx.beginPath();for(const p of SALITA)ctx.lineTo(p.x,p.y);ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.10)';ctx.lineWidth=1.2;for(let i=1;i<SALITA.length;i++){const a=SALITA[i-1],b=SALITA[i],L=Math.hypot(b.x-a.x,b.y-a.y),ux=(b.x-a.x)/L,uy=(b.y-a.y)/L;
    for(let u=10;u<L;u+=26){const x=a.x+ux*u,y=a.y+uy*u;ctx.beginPath();ctx.moveTo(x-uy*20,y+ux*20);ctx.lineTo(x+uy*20,y-ux*20);ctx.stroke();}}
  // muraglione: faccia del muro (verso la strada di sotto) e ombra sulla salitina
  for(let i=1;i<MUR.length;i++){const a=MUR[i-1],b=MUR[i],L=Math.hypot(b.x-a.x,b.y-a.y),nx=(b.y-a.y)/L,ny=-(b.x-a.x)/L,h=Math.min(1,Math.min(i,MUR.length-i)/2.2);
    const g=ctx.createLinearGradient((a.x+b.x)/2,(a.y+b.y)/2,(a.x+b.x)/2+nx*40*h,(a.y+b.y)/2+ny*40*h);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(b.x+nx*40*h,b.y+ny*40*h);ctx.lineTo(a.x+nx*40*h,a.y+ny*40*h);ctx.fill();
    ctx.fillStyle='#8d877b';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(b.x+nx*9*h,b.y+ny*9*h);ctx.lineTo(a.x+nx*9*h,a.y+ny*9*h);ctx.fill();}
  // posti auto
  ctx.strokeStyle='rgba(245,245,240,.75)';ctx.lineWidth=1.4;for(const s of SLOTS){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);ctx.strokeRect(-23,-13,46,26);ctx.restore();}
  // piazzetta in pietra
  ctx.fillStyle='#b9ad98';ctx.beginPath();for(const p of PIAZZETTA)ctx.lineTo(p.x,p.y);ctx.closePath();ctx.fill();ctx.save();ctx.clip();ctx.strokeStyle='rgba(90,75,60,.25)';ctx.lineWidth=.8;
  const b0=PIAZZETTA[0];for(let i=-260;i<300;i+=9){ctx.beginPath();ctx.moveTo(b0.x+i,b0.y-60);ctx.lineTo(b0.x+i+60,b0.y+160);ctx.stroke();}ctx.restore();
  ctx.restore();}});
DECOR.push({x:M(30430,25726).x,y:M(30430,25726).y,r:700,hi(){
  // cima del muraglione e ringhiera arrugginita sul bordo del piano dell'ospedale
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#c9c2b2';ctx.lineWidth=6;ctx.beginPath();for(const p of MUR)ctx.lineTo(p.x,p.y);ctx.stroke();
  ctx.strokeStyle='#7a4a2c';ctx.lineWidth=1.3;ctx.beginPath();for(const p of MUR)ctx.lineTo(p.x,p.y-1.5);ctx.stroke();
  ctx.fillStyle='#5b3622';for(let i=1;i<MUR.length;i++){const a=MUR[i-1],b=MUR[i],L=Math.hypot(b.x-a.x,b.y-a.y);for(let u=0;u<L;u+=12)ctx.fillRect(a.x+(b.x-a.x)*u/L-1,a.y+(b.y-a.y)*u/L-2.5,2,2);}
  // bollardi del passaggio pedonale e muretto dopo la sbarra
  ctx.fillStyle='#e8e4da';for(const [x,y] of [[30474.8,25738.8],[30475.6,25739.05],[30479.4,25741.6],[30480.4,25742.6]]){const p=M(x,y);ctx.beginPath();ctx.arc(p.x,p.y,1.6,0,6.283);ctx.fill();}
  const t=M(30481,25748.4),u=M(30481,25755.5);ctx.strokeStyle='#bdb5a4';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(t.x,t.y);ctx.lineTo(u.x,u.y);ctx.stroke();ctx.restore();}});
DECOR.push({x:PB.x,y:PB.y+300,r:520,lo(){ctx.save();ctx.strokeStyle='rgba(60,60,60,.85)';ctx.lineWidth=2;ctx.setLineDash([3,3]);
  for(const s of CARBLK.slice(-4)){ctx.beginPath();ctx.moveTo(s.x1,s.y1);ctx.lineTo(s.x2,s.y2);ctx.stroke();}ctx.setLineDash([]);ctx.restore();},
  hi(){drawBarArm(PB);const m=M(30506.5,25788.2);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(m.x-3,m.y-2,8,8);ctx.fillStyle='#2c5aa0';ctx.fillRect(m.x-4,m.y-4,8,8);
    ctx.fillStyle='#fff';ctx.font='800 5px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P',m.x,m.y);ctx.fillStyle='#f2b632';ctx.font='700 3px Rubik, sans-serif';ctx.fillText(P_PARK+' €',m.x,m.y+5.5);}});

/* ---------- 0.26: lato ovest a senso unico, solo in uscita ----------
   In macchina nel piano dell'ospedale si entra solo dalla sbarra di Rai. Dal raccordo con la salitina (vicino alla piazzetta) e dalla
   discesa a sud della piazzetta verso via Cappuccini si esce ma non si entra: paletti che si abbassano solo per chi esce,
   con il cartello del senso vietato verso fuori. A piedi si passa nei due sensi. Il traffico non entra (il raccordo è a senso unico
   anche in OSM, le stradine di servizio non le usa). Porte: [centro in metri, direzione verso dentro, mezza larghezza in metri] */
// la discesa a sud della piazzetta (stradina di servizio verso via Cappuccini): in OSM passa dentro un edificio per 16 m, qui si apre un corridoio
const DISCESA=[[30374,25737],[30370,25742],[30370,25746],[30368,25767],[30366,25772],[30363,25776],[30369,25793]].map(p=>M(...p));
const nearDiscesa=(x,y)=>{if(Math.abs(x-DISCESA[3].x)>400||Math.abs(y-DISCESA[3].y)>400)return false;for(let i=1;i<DISCESA.length;i++)if(segD2(x,y,DISCESA[i-1].x,DISCESA[i-1].y,DISCESA[i].x,DISCESA[i].y)<289)return true;return false;};
{const s0=solidAt;solidAt=function(x,y,car){const r=s0(x,y,car);return r&&!SOLID_HARD&&nearDiscesa(x,y)?false:r;};}
const OW_GATES=[[[30366.5,25733],[.63,.77],2.8],[[30370,25744.5],[0,-1],2.8]].map(([c,d,hw])=>{const m=M(...c),ux=d[0],uy=d[1],px=-uy,py=ux;
  const g={x:m.x,y:m.y,ux,uy,px,py,hw:hw*PXM,open:0};
  // aperta solo se la macchina del giocatore sta uscendo (si muove verso fuori)
  g.out=()=>{const c=player.inCar;if(!c||c.heli||c.plane)return false;const v=c.vx*ux+c.vy*uy;return v<-15&&Math.hypot(c.x-g.x,c.y-g.y)<160;};
  carBlk([(g.x-px*g.hw)/PXM,(g.y-py*g.hw)/PXM],[(g.x+px*g.hw)/PXM,(g.y+py*g.hw)/PXM],10,()=>!g.out()&&!(g.open>.6&&player.inCar&&player.inCar.vx*ux+player.inCar.vy*uy<0));return g;});
{const t0=ospTick;ospTick=function(dt){t0(dt);for(const g of OW_GATES){const want=g.out()?1:0;g.open+=(want-g.open)*Math.min(1,dt*(want?6:2));
  const c=player.inCar;if(!want&&c&&!c.heli&&!c.plane&&Math.hypot(c.x-g.x,c.y-g.y)<70&&c.vx*g.ux+c.vy*g.uy>20&&time-(g.warn||0)>3){g.warn=time;banner('Senso vietato','Qui si esce soltanto: si entra dalla sbarra di Rai',2000);}}};}
DECOR.push({x:30385*PXM,y:25755*PXM,r:520,hi(){for(const g of OW_GATES){
  // paletti a scomparsa
  for(let k=-1;k<=1;k++){const x=g.x+g.px*k*g.hw*.8,y=g.y+g.py*k*g.hw*.8,h=1-g.open;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(x+1.5,y+2,3,0,6.283);ctx.fill();
    ctx.fillStyle=h>.3?'#e9e6df':'#7d7a72';ctx.beginPath();ctx.arc(x,y,2.6,0,6.283);ctx.fill();if(h>.3){ctx.fillStyle='#c0392b';ctx.beginPath();ctx.arc(x,y,1.3,0,6.283);ctx.fill();}}
  // cartello del senso vietato, lato fuori
  const sx=g.x-g.ux*30+g.px*(g.hw+10),sy=g.y-g.uy*30+g.py*(g.hw+10);ctx.fillStyle='#555';ctx.fillRect(sx-.8,sy-.8,1.6,1.6);
  ctx.fillStyle='#c0392b';ctx.beginPath();ctx.arc(sx,sy-6,5.5,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(sx-3.6,sy-7,7.2,2);}}});
