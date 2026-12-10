D.rw=D.cls.map((k,i)=>({primary:7.5,primary_link:5.5,secondary:7,secondary_link:5.5,tertiary:6.5,unclassified:5.5,residential:5,living_street:4.5,service:3.5,pedestrian:5}[k]??D.rw[i]));
const U=5,PXM=10,WX=D.W*PXM,WY=D.H*PXM;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[(Math.random()*a.length)|0];
function angDiff(a,b){let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;}
function h2(x,y){let n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return(n>>>0)/4294967296;}
function dec(a,s){const n=((a.length-s)/2)|0,o=new Float32Array(n*2);let x=0,y=0;for(let i=0;i<n;i++){x+=a[s+2*i];y+=a[s+2*i+1];o[2*i]=x*U;o[2*i+1]=y*U;}return o;}
function bbOf(p){let x0=1e12,y0=1e12,x1=-1e12,y1=-1e12;for(let i=0;i<p.length;i+=2){const x=p[i],y=p[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return[x0,y0,x1,y1];}
function mkPath(p,close){const P=new Path2D();P.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)P.lineTo(p[i],p[i+1]);if(close)P.closePath();return P;}
function segD2(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1;let t=((px-ax)*dx+(py-ay)*dy)/L;t=clamp(t,0,1);const qx=ax+t*dx-px,qy=ay+t*dy-py;return qx*qx+qy*qy;}
function pip(p,x,y){let c=false;const n=p.length/2;for(let i=0,j=n-1;i<n;j=i++){const xi=p[2*i],yi=p[2*i+1],xj=p[2*j],yj=p[2*j+1];
  if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c;}return c;}

/* ---------- rilievi ---------- */
const HG=D.HG,HGB=Uint8Array.from(atob(HG.b),c=>c.charCodeAt(0)),HGV=Uint8Array.from(atob(HG.v),c=>c.charCodeAt(0)),HCELL=HG.c*PXM;
// 0.31: le pendenze, regolabili da qui. piedi = quanto rallenta al massimo in salita a piedi (0,15 = −15%), giu = quanto si va più svelti in discesa,
// camera = quanto la camera si inclina e guarda verso la salita (0 = niente), vie = quanto si scuriscono le vie in salita e le frecce (0 = niente)
const PENDENZA={piedi:.15,giu:.08,camera:1,vie:1};
const CAMT={k:0,a:0,ox:0,oy:0};
const hValid=i=>(HGV[i>>3]>>(7-(i&7)))&1;
// 0.31: il terreno ritoccato con l'editor (pennelli e aree a quota, vedi correzioni.js) si somma all'altimetria
function hAt(x,y){return hAt0(x,y)+(TERR_ON?terrD(x,y):0);}
function terrD(x,y){const c=TERR_CELL,gx=x/c-.5,gy=y/c-.5,i=Math.floor(gx),j=Math.floor(gy),fx=gx-i,fy=gy-j,g=(a,b)=>TERR.get(a+','+b)||0;
  let d=(g(i,j)*(1-fx)+g(i+1,j)*fx)*(1-fy)+(g(i,j+1)*(1-fx)+g(i+1,j+1)*fx)*fy;
  for(const q of TERR_Q){const b=q.bb,m=q.sc?30:0;if(x<b[0]-m||x>b[2]+m||y<b[1]-m||y>b[3]+m)continue;if(pip(q.p,x,y)){d+=q.h;continue;}
    if(q.sc){let e=1e18;for(let k=0;k<q.p.length;k+=2){const k2=(k+2)%q.p.length;e=Math.min(e,segD2(x,y,q.p[k],q.p[k+1],q.p[k2],q.p[k2+1]));}e=Math.sqrt(e);if(e<30)d+=q.h*(1-e/30);}}
  return d;}
function hAt0(x,y){let gx=clamp(x/HCELL,0,HG.w-1.001),gy=clamp(y/HCELL,0,HG.h-1.001);const ix=gx|0,iy=gy|0,fx=gx-ix,fy=gy-iy,i=iy*HG.w+ix;
  return HG.mn+HG.st*((HGB[i]*(1-fx)+HGB[i+1]*fx)*(1-fy)+(HGB[i+HG.w]*(1-fx)+HGB[i+HG.w+1]*fx)*fy);}
const shadeCv=document.createElement('canvas');shadeCv.width=HG.w;shadeCv.height=HG.h;
(()=>{const x=shadeCv.getContext('2d'),id=x.createImageData(HG.w,HG.h),hv=(a,b)=>HG.mn+HG.st*HGB[clamp(b,0,HG.h-1)*HG.w+clamp(a,0,HG.w-1)];
  const Lx=-0.5,Ly=-0.5,Lz=0.7071,E=3.4;
  for(let j=0;j<HG.h;j++)for(let i=0;i<HG.w;i++){const dx=(hv(i+1,j)-hv(i-1,j))/(2*HG.c)*E,dy=(hv(i,j+1)-hv(i,j-1))/(2*HG.c)*E,n=Math.hypot(dx,dy,1);
    const v=((-dx*Lx-dy*Ly+Lz)/n-Lz)*(hValid(j*HG.w+i)?1:0.35),k=(j*HG.w+i)*4;
    if(v<0){id.data[k+3]=Math.min(95,-v*300);}else{id.data[k]=id.data[k+1]=id.data[k+2]=255;id.data[k+3]=Math.min(70,v*240);}}
  x.putImageData(id,0,0);})();

/* ---------- griglia spaziale ---------- */
const CS=1000,GW=Math.ceil(WX/CS)+3,GH=Math.ceil(WY/CS)+3;
const grid=Array.from({length:GW*GH},()=>[]);
const gi=(cx,cy)=>(cx===cx&&cy===cy)?(clamp(cy,-1,GH-2)+1)*GW+clamp(cx,-1,GW-2)+1:0;
function eachCell(b,fn){const x0=Math.floor(b[0]/CS),x1=Math.floor(b[2]/CS),y0=Math.floor(b[1]/CS),y1=Math.floor(b[3]/CS);
  for(let y=Math.max(y0,-1);y<=Math.min(y1,GH-2);y++)for(let x=Math.max(x0,-1);x<=Math.min(x1,GW-2);x++)fn(gi(x,y));}
let fid=0;function addF(f){f.id=fid++;f.stamp=0;eachCell(f.bb,i=>grid[i].push(f));return f;}
const AREA_ORDER={9:0,13:0.5,12:1,3:1,10:2,11:2,1:3,2:4,7:5,4:6,6:7,5:8,0:9,8:10};
const AREA_COL={10:'#6f7a3c',11:'#a39e92',12:'#9fae5c',0:'#3f7fa6',1:'#86aa55',2:'#3d6a33',3:'#b8a660',4:'#a39d92',5:'#5f9e48',6:'#7d7d7a',7:'#8d9c6e',8:'#55b9da',9:'#b3ad9a',13:'#c4b9a4'};
// rettangolo orientato di un poligono (asse lungo = u): serve a disegnare edifici e aree "dritti"
function obbOf(p){let bl=0,ang=0;const n=p.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,dx=p[2*j]-p[2*i],dy=p[2*j+1]-p[2*i+1],l=dx*dx+dy*dy;if(l>bl){bl=l;ang=Math.atan2(dy,dx);}}
  let ux=Math.cos(ang),uy=Math.sin(ang),a0=1e12,a1=-1e12,b0=1e12,b1=-1e12;
  for(let i=0;i<n;i++){const a=p[2*i]*ux+p[2*i+1]*uy,bb=-p[2*i]*uy+p[2*i+1]*ux;if(a<a0)a0=a;if(a>a1)a1=a;if(bb<b0)b0=bb;if(bb>b1)b1=bb;}
  const ca=(a0+a1)/2,cb=(b0+b1)/2;let hl=(a1-a0)/2,hw=(b1-b0)/2,ar=0;for(let i=0;i<n;i++){const j=(i+1)%n;ar+=p[2*i]*p[2*j+1]-p[2*j]*p[2*i+1];}
  const o={ang,cx:ca*ux-cb*uy,cy:ca*uy+cb*ux,hl,hw,area:Math.abs(ar/2)};o.rect=o.area/(4*hl*hw+1)>0.82;
  if(hw>hl){o.ang=ang+Math.PI/2;o.hl=hw;o.hw=hl;}return o;}
const PRIO={motorway:7,trunk:7,footway:0,path:0,cycleway:0,steps:0,track:1,service:2,pedestrian:3,living_street:4,residential:4,unclassified:4,tertiary_link:5,tertiary:5,secondary_link:6,secondary:6,primary_link:7,primary:7};
const ROADCOL={0:'#d4c6a4',1:'#ad8f60',2:'#4a4c51',3:'#c9b795',4:'#3f4146',5:'#3c3e43',6:'#393b40',7:'#36383d'};
D.A.forEach((a,i)=>{const p=dec(a,1);addF({L:0,t:a[0],o:AREA_ORDER[a[0]],p,bb:bbOf(p),sp:D.AS&&D.AS[i]});});
(D.SQ||[]).forEach((s,si)=>{const p=dec(s,0);if(p.length<6)return;addF({L:0,t:13,o:AREA_ORDER[13],p,bb:bbOf(p),si,pav:D.SQP&&D.SQP[si]});});// si: indice nei dati (editor), pav: pavimento scelto nell'editor
for(const w of D.WW){const p=dec(w,1);const r=w[0]===1?80:w[0]===2?40:24;const b=bbOf(p);b[0]-=r;b[1]-=r;b[2]+=r;b[3]+=r;addF({L:1,t:w[0],p,bb:b});}
const ROADS=[];
// D.RWX: larghezze cambiate a mano (data/correzioni.json); le strade cancellate restano senza punti, così gli indici non cambiano
D.R.forEach((r,rdi)=>{const p=dec(r,4);if(p.length<4)return;const cls=D.cls[r[0]],w=(D.RWX&&D.RWX[rdi]!=null?D.RWX[rdi]:D.rw[r[0]])*PXM,b=bbOf(p);b[0]-=w;b[1]-=w;b[2]+=w;b[3]+=w;
  ROADS.push(addF({L:2,cls,pr:PRIO[cls],w,ow:r[1],name:r[2]>=0?D.names[r[2]]:'',urb:r[3],p,bb:b,rdi}));});
for(const r of D.RL){const p=dec(r,1),b=bbOf(p);b[0]-=30;b[1]-=30;b[2]+=30;b[3]+=30;addF({L:3,t:r[0],p,bb:b});}
const ROOFS=['#b5583a','#a24c33','#c06a43','#9c5a3e','#b8714e','#a8452f','#b9633f','#97503a'];
const BLDS=[],TETTOIE=[];
// tettoie (pensiline, gazebo): non bloccano, si disegnano sopra auto e persone e diventano trasparenti quando ci passi sotto
function addTettoia(p,fuel,col){const t=addF(Object.assign({L:5,fuel,col,p,bb:bbOf(p)},obbOf(p)));TETTOIE.push(t);return t;}
D.B.forEach((b,bi)=>{const p=dec(b,1);if(p.length<6)return;if(D.RF&&bi in D.RF){addTettoia(p,D.RF[bi]===1);return;}
  const f=addF(Object.assign({L:4,k:b[0],p,bb:bbOf(p),bi},obbOf(p)));f.ri=b[0]===1?ROOFS.length:((h2(BLDS.length,7)*ROOFS.length)|0);BLDS.push(f);});
// griglia collisioni edifici
const BCS=500,BGW=Math.ceil(WX/BCS)+1,BGH=Math.ceil(WY/BCS)+1,bgrid=Array.from({length:BGW*BGH},()=>[]);
function bgAdd(f){const b=f.bb;for(let y=Math.max(0,Math.floor(b[1]/BCS));y<=Math.min(BGH-1,Math.floor(b[3]/BCS));y++)
  for(let x=Math.max(0,Math.floor(b[0]/BCS));x<=Math.min(BGW-1,Math.floor(b[2]/BCS));x++)bgrid[y*BGW+x].push(f);return f;}
for(const f of BLDS)bgAdd(f);
// ostacoli invisibili (ringhiere, sedute, pilastri, panchine): poligoni nella griglia delle collisioni, non disegnati da qui
function addSolid(p){return bgAdd({p,bb:bbOf(p),hard:1});}
function boxPoly(cx,cy,a,hl,hw){const c=Math.cos(a),s=Math.sin(a),p=new Float32Array(8);[[-hl,-hw],[hl,-hw],[hl,hw],[-hl,hw]].forEach(([u,v],k)=>{p[2*k]=cx+u*c-v*s;p[2*k+1]=cy+u*s+v*c;});return p;}
/* ---------- portici (generici): striscia dentro un palazzo dove si cammina sotto il piano di sopra ----------
   PORTICO(x1,y1,x2,y2,profondità,passo) in metri: facciata da (x1,y1) a (x2,y2). Le auto non entrano, i pilastri stanno sul bordo strada,
   il palazzo diventa trasparente quando il giocatore è sotto o vicino. */
const PORTICI=[];let PU=0,PV=0;
function porticoAt(x,y){for(const P of PORTICI){if(Math.abs(x-P.cx)>P.r||Math.abs(y-P.cy)>P.r)continue;const dx=x-P.cx,dy=y-P.cy;PU=dx*P.c+dy*P.s;PV=dx*P.ox+dy*P.oy;
  if(Math.abs(PU)<P.hl&&Math.abs(PV)<P.hw)return P;}return null;}
const pillarHit=P=>PV>P.hw-7&&Math.abs(((PU+P.hl)%P.sp)-P.sp/2)<3.5;
// car=1: per le auto i corridoi pedonali non valgono (tra le case e sulle scale non passano)
let SOLID_HARD=0;// l'ultimo solidAt ha toccato un ostacolo duro (muro, ringhiera, portico) e non solo un edificio
function solidAt(x,y,car){SOLID_HARD=1;if(!(x>20&&y>20&&x<WX-20&&y<WY-20))return true;{const P=PORTICI.length?porticoAt(x,y):null;if(P)return car?true:pillarHit(P);}SOLID_HARD=0;
  const c=bgrid[Math.floor(y/BCS)*BGW+Math.floor(x/BCS)];let hit=0;
  for(const f of c){const b=f.bb;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(pip(f.p,x,y)){if(f.hard){SOLID_HARD=1;return true;}hit=1;}}
  return hit?(car||!pedAt(x,y)):false;}
/* ---------- passaggi pedonali: scalinate, vicoli e sentieri ----------
   OSM li disegna sottili o rasenti alle case: lungo ognuno si scava un corridoio percorribile (pw = mezza larghezza in px).
   Scalinate almeno 3 m, vicoli e sentieri almeno 2,4 m. Le auto non passano né nei corridoi tra le case né sulle scale. */
const PEDW={steps:15,footway:12,path:12,pedestrian:12,cycleway:12};
const PEDFIX=P('scala.vicolo_studio');// scalinata del vicolo sotto lo studio: dal vivo larga 4-5 m (primo punto in metri, mezza larghezza in px)
const pgrid=Array.from({length:BGW*BGH},()=>[]);
for(const f of ROADS){const w0=PEDW[f.cls];if(!w0)continue;f.pw=Math.max(w0,f.cls==='pedestrian'?f.w/2:0);
  for(const [x,y,w] of PEDFIX)if(Math.hypot(f.p[0]-x*PXM,f.p[1]-y*PXM)<15)f.pw=w;
  const b=f.bb;for(let y=Math.max(0,Math.floor((b[1]-f.pw)/BCS));y<=Math.min(BGH-1,Math.floor((b[3]+f.pw)/BCS));y++)
    for(let x=Math.max(0,Math.floor((b[0]-f.pw)/BCS));x<=Math.min(BGW-1,Math.floor((b[2]+f.pw)/BCS));x++)pgrid[y*BGW+x].push(f);}
function pedAt(x,y){for(const f of pgrid[Math.floor(y/BCS)*BGW+Math.floor(x/BCS)]){const p=f.p,lim=f.pw*f.pw;for(let i=2;i<p.length;i+=2)if(segD2(x,y,p[i-2],p[i-1],p[i],p[i+1])<lim)return f;}return null;}
// i passaggi che tagliano le case si ridisegnano sopra i tetti, così si vede dove si passa
for(const f of ROADS){if(!f.pw)continue;const p=f.p;f.cut=false;
  for(let i=2;i<p.length&&!f.cut;i+=2){const l=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])||1,nx=-(p[i+1]-p[i-1])/l,ny=(p[i]-p[i-2])/l;
    for(let d=0;d<=l&&!f.cut;d+=8)for(const s of[-1,0,1]){const x=p[i-2]+(p[i]-p[i-2])*d/l+nx*s*f.pw*.8,y=p[i-1]+(p[i+1]-p[i-1])*d/l+ny*s*f.pw*.8;
      for(const q of bgrid[Math.floor(y/BCS)*BGW+Math.floor(x/BCS)]){const b=q.bb;if(!q.hard&&x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]&&pip(q.p,x,y)){f.cut=true;break;}}}}}
const agrid=Array.from({length:BGW*BGH},()=>[]);
{const seen=new Set();for(const c of grid)for(const f of c){if(f.L!==0||!(f.t===0||f.t===8||f.t===2)||seen.has(f.id))continue;seen.add(f.id);const b=f.bb;
  for(let y=Math.max(0,Math.floor(b[1]/BCS));y<=Math.min(BGH-1,Math.floor(b[3]/BCS));y++)for(let x=Math.max(0,Math.floor(b[0]/BCS));x<=Math.min(BGW-1,Math.floor(b[2]/BCS));x++)agrid[y*BGW+x].push(f);}}
function onRoadAt(x,y){const c=grid[gi(Math.floor(x/CS),Math.floor(y/CS))];for(const f of c){if(f.L!==2)continue;const lim=(f.w/2+12)**2,p=f.p;
  for(let i=2;i<p.length;i+=2)if(segD2(x,y,p[i-2],p[i-1],p[i],p[i+1])<lim)return true;}return false;}
function areaAt(x,y){if(!(x>0&&y>0&&x<WX&&y<WY))return -1;const c=agrid[Math.floor(y/BCS)*BGW+Math.floor(x/BCS)];let r=-1;
  for(const f of c){const b=f.bb;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(pip(f.p,x,y)){if(f.t!==2)return 0;r=2;}}
  if(r<0){const g=grid[gi(Math.floor(x/CS),Math.floor(y/CS))];for(const f of g)if(f.L===1&&f.t===1){const p=f.p;for(let i=2;i<p.length;i+=2)if(segD2(x,y,p[i-2],p[i-1],p[i],p[i+1])<1600)return 0;}}
  return r;}
function waterAt(x,y){return areaAt(x,y)===0&&!onRoadAt(x,y);}
function onDriveRoadAt(x,y){const c=grid[gi(Math.floor(x/CS),Math.floor(y/CS))];for(const f of c){if(f.L!==2||f.pr===0)continue;const lim=(f.w/2+12)**2,p=f.p;
  for(let i=2;i<p.length;i+=2)if(segD2(x,y,p[i-2],p[i-1],p[i],p[i+1])<lim)return true;}return false;}
const SLP=new Float32Array(HG.w*HG.h);for(let j=0;j<HG.h;j++)for(let i=0;i<HG.w;i++){const g=(a,b)=>HGB[clamp(b,0,HG.h-1)*HG.w+clamp(a,0,HG.w-1)]*HG.st;
  SLP[j*HG.w+i]=Math.hypot(g(i+1,j)-g(i-1,j),g(i,j+1)-g(i,j-1))/(2*HG.c);}
function slopeAt(x,y){const i=clamp(Math.round(x/HCELL),0,HG.w-1),j=clamp(Math.round(y/HCELL),0,HG.h-1);return SLP[j*HG.w+i];}
/* ---------- ponti e sottopassi: due livelli ----------
   Ogni ponte è un rettangolo lungo la strada di sopra (u = lungo il ponte, v = di traverso).
   Chi entra nella zona dalle testate sta sopra (lv 1), chi entra dai fianchi sta sotto (lv 0); fuori dalla zona lv = -1.
   Sopra: la ringhiera blocca i fianchi. Sotto: le spalle del ponte bloccano le testate.
   Per aggiungere un ponte a mano: BRIDGE([x1,y1,x2,y2] in metri, classe della strada di sopra). */
const BRIDGES=[],bridgeGrid=new Map();
function BRIDGE(x1,y1,x2,y2,cls,wm){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,w=(wm||D.rw[D.cls.indexOf(cls)])*PXM;
  const B={cx:(x1+x2)/2,cy:(y1+y2)/2,ux:dx/L,uy:dy/L,ang:Math.atan2(dy,dx),lh:L/2+10,w,wh:w/2+11,pr:PRIO[cls],st:0};B.zh=B.wh+30;
  const r=Math.hypot(B.lh+60,B.zh+40);for(let cy=Math.floor((B.cy-r)/CS);cy<=Math.floor((B.cy+r)/CS);cy++)for(let cx=Math.floor((B.cx-r)/CS);cx<=Math.floor((B.cx+r)/CS);cx++){
    const k=gi(cx,cy);if(!bridgeGrid.has(k))bridgeGrid.set(k,[]);bridgeGrid.get(k).push(B);}
  BRIDGES.push(B);return B;}
// D.BR: [x1,y1,x2,y2,classe,(larghezza m)] in mezzi metri; quelli tolti dall'editor restano vuoti (gli indici non cambiano)
(D.BR||[]).forEach((b,bri)=>{if(b.length<5)return;const B=BRIDGE(b[0]*U,b[1]*U,b[2]*U,b[3]*U,D.cls[b[4]],b[5]);B.bri=bri;B.m=[b[0]/2,b[1]/2,b[2]/2,b[3]/2];});
let BU=0,BV=0;
function bridgeAt(x,y){const c=bridgeGrid.get(gi(Math.floor(x/CS),Math.floor(y/CS)));if(!c)return null;
  for(const B of c){const rx=x-B.cx,ry=y-B.cy,u=rx*B.ux+ry*B.uy,v=ry*B.ux-rx*B.uy;if(Math.abs(u)<B.lh&&Math.abs(v)<B.zh){BU=u;BV=v;return B;}}return null;}
// aggiorna il livello di un'entità (giocatore, auto, pedone) dopo che si è mossa
function updLv(o){const B=bridgeAt(o.x,o.y);if(!B){o.lv=-1;o.br=null;return;}
  if(o.br!==B){o.lv=o.br===undefined?(Math.abs(BV)<B.wh?1:0):(Math.abs(BU)/B.lh>Math.abs(BV)/B.zh?1:0);o.br=B;}}
// il punto (x,y) è vietato a chi sta sul ponte o sotto? r = raggio di chi si muove
function brBlk(o,x,y,r){const B=o.br;if(!B||o.lv<0)return false;const rx=x-B.cx,ry=y-B.cy,u=Math.abs(rx*B.ux+ry*B.uy),v=Math.abs(ry*B.ux-rx*B.uy);
  // sopra: la ringhiera è un rettangolo dritto, ma i ponti lunghi curvano: lungo la mezzeria della strada del ponte non blocca
  return o.lv===1?(u<B.lh&&v>B.wh-r&&v<B.zh+40&&!driveCore(x,y,B.pr)):(v<B.wh+r&&u>B.lh-4-r&&u<B.lh+60);}
const lvClash=(a,b)=>a.br&&a.br===b.br&&a.lv>=0&&b.lv>=0&&a.lv!==b.lv;
let curO=null;// chi si sta muovendo adesso (lo usano carBlocked e freeCircle)
// le auto vanno ovunque (marciapiedi, piazze, erba) come nei vecchi GTA: le fermano solo muri, acqua, bosco fitto, pilastri, fioriere, scale e ponti
const RAISED=[];// zone rialzate (piazza Cantareddu): le auto non ci salgono, salvo strade e rampe (allow)
// corridoio delle strade carrabili: nelle vie strette del centro le case di OSM sporgono sulla carreggiata (OSM dà 6 m a tutte le residenziali,
// dal vivo sono 3–4 m). Lungo la mezzeria, per 1,7 m a destra e a sinistra (2,8 m intorno ai vertici delle curve e agli incroci), gli edifici non fermano le auto (muri, ringhiere e portici sì). Controllo: node tools/strade.mjs
const DRIVE_CORE=17;
function driveCore(x,y,pr){const c=grid[gi(Math.floor(x/CS),Math.floor(y/CS))];for(const f of c){if(f.L!==2||f.pr<4||(pr!==undefined&&f.pr!==pr))continue;const r=pr!==undefined?f.w/2:Math.min(f.w/2,DRIVE_CORE),lim=r*r,p=f.p;
  for(let i=2;i<p.length;i+=2)if(segD2(x,y,p[i-2],p[i-1],p[i],p[i+1])<lim)return true;
  // nelle curve strette e agli incroci un po' di spazio in più: la macchina (4,2 m) deve poter girare
  if(pr===undefined){const vr=f.vr||(f.vr=vertexR(p));for(let i=0;i<p.length;i+=2){const dx=x-p[i],dy=y-p[i+1];if(dx*dx+dy*dy<vr[i>>1])return true;}}}return false;}
// raggio libero (al quadrato) su ogni vertice: 2,8 m, 3,6 m dove la strada gira più di 60 gradi
function vertexR(p){const n=p.length/2,r=new Float32Array(n).fill(784);for(let k=1;k<n-1;k++){const a1=Math.atan2(p[2*k+1]-p[2*k-1],p[2*k]-p[2*k-2]),a2=Math.atan2(p[2*k+3]-p[2*k+1],p[2*k+2]-p[2*k]);
  if(Math.abs(angDiff(a2,a1))>1.05)r[k]=1296;}return r;}
function carBlocked(x,y){if(INT)return !intFree(x,y,1,1);if(solidAt(x,y,1)&&(SOLID_HARD||!driveCore(x,y)))return true;
  for(const z of RAISED){const b=z.bb;if(x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&pip(z.p,x,y)&&!z.allow(x,y)&&!onDriveRoadAt(x,y))return true;}if(curO&&curO.br&&brBlk(curO,x,y,0))return true;{const s=pedAt(x,y);if(s&&s.cls==='steps'&&!onDriveRoadAt(x,y)&&!RAISED.some(z=>z.allow(x,y)))return true;}
  const a=areaAt(x,y);if(a===0)return !onDriveRoadAt(x,y);
  if(vegC(x,y)!==3&&forestAt(x,y))return !onDriveRoadAt(x,y);
  return false;}
function freeCircle(x,y,r){if(INT)return intFree(x,y,r);if(curO&&curO.br&&brBlk(curO,x,y,r))return false;return!solidAt(x-r,y-r)&&!solidAt(x+r,y-r)&&!solidAt(x-r,y+r)&&!solidAt(x+r,y+r)&&!solidAt(x,y)&&!waterAt(x,y);}
/* ---------- vegetazione: boschi, macchia, campi, pascoli ---------- */
// griglia 50 m: 4 bit alti = densità bosco (0-15), 4 bit bassi = classe
// classi: 0 erba/pascolo, 1 campo, 2 macchia, 3 paese, 4 acqua, 5 giardini/orti, 6 bosco (per i confini vale come la macchia)
const VG=D.VG,VEG=Uint8Array.from(atob(VG.b),c=>c.charCodeAt(0)),VCELL=HG.c*PXM;
function vnoise(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  const a=h2(ix,iy),b=h2(ix+1,iy),c=h2(ix,iy+1),d=h2(ix+1,iy+1);return (a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy;}
function vegF(x,y){let gx=clamp(x/VCELL,0,VG.w-1.001),gy=clamp(y/VCELL,0,VG.h-1.001);const ix=gx|0,iy=gy|0,fx=gx-ix,fy=gy-iy,i=iy*VG.w+ix,w=VG.w;
  return(((VEG[i]>>4)*(1-fx)+(VEG[i+1]>>4)*fx)*(1-fy)+((VEG[i+w]>>4)*(1-fx)+(VEG[i+w+1]>>4)*fx)*fy)/15;}
// confini morbidi: ogni classe ha un peso = interpolazione bilineare delle 4 celle vicine (1 dove la cella è di quella classe)
// più un rumore suo a due scale (24 m e 5,5 m). Vince il peso più alto: i bordi vengono curvi e irregolari, mai a scacchi.
let VN=0;const VC=new Int8Array(4),VS=new Float32Array(4);
function vAdd(c,w){if(c===6)c=2;for(let k=0;k<VN;k++)if(VC[k]===c){VS[k]+=w;return;}VC[VN]=c;VS[VN]=w;VN++;}
function vegScores(x,y){const wx=x+(vnoise(x/900,y/900)-.5)*360,wy=y+(vnoise(x/900+31,y/900+17)-.5)*360;
  const gx=clamp(wx/VCELL,0,VG.w-1.001),gy=clamp(wy/VCELL,0,VG.h-1.001),ix=gx|0,iy=gy|0,fx=gx-ix,fy=gy-iy,i=iy*VG.w+ix,w=VG.w;
  VN=0;vAdd(VEG[i]&15,(1-fx)*(1-fy));vAdd(VEG[i+1]&15,fx*(1-fy));vAdd(VEG[i+w]&15,(1-fx)*fy);vAdd(VEG[i+w+1]&15,fx*fy);
  if(VN>1)for(let k=0;k<VN;k++){const c=VC[k];VS[k]+=(vnoise(x/240+c*13.1,y/240+c*7.7)-.5)*.62+(vnoise(x/55+c*5.3,y/55+c*3.1)-.5)*.26;}
  return VN;}
function vegC(x,y){const n=vegScores(x,y);let b=0;for(let k=1;k<n;k++)if(VS[k]>VS[b])b=k;return VC[b];}
function forestV(x,y){return vegF(x,y)+(vnoise(x/260+7,y/260)-.5)*0.5+(vnoise(x/70,y/70+3)-.5)*0.2;}
function forestAt(x,y){return forestV(x,y)>0.5;}

/* ---------- terreno ----------
   Pezzi da 64 m disegnati a 8 pixel per metro, preparati poco alla volta (pumpGround, al massimo 6 ms per fotogramma) e tenuti in cache.
   Per ogni pezzo: 33×33 campioni ogni 2 m con il peso di ogni materiale, il tono e la mescola tra due texture.
   Poi le texture dei materiali (tele ripetibili disegnate una volta, allineate al mondo) passano dalle maschere dei pesi
   ingrandite con lo smoothing: bordi morbidi, niente celle. Dettagli e numeri in docs/terreno-e-alberi.md. */
const GCH=640,GRES=512,GS=32,GN=GS+1,GST=GCH/GS,GTX=GRES/GS;// GTX = pixel del pezzo tra due campioni
const groundCache=new Map(),groundQueue=new Map(),groundPool=[];let groundJob=null,gFrame=0,gMax=30;
// materiali: 0 pascolo, 1 campo (stoppie), 2 macchia, 3 paese, 4 acqua, 5 orti, 6 bosco, 7 riva (bordo dell'acqua)
const MAT_TILE=[[384,320],[384,320],[384,320],[256,192],[256,192],[384,320],[384,320],[256,192]],MAT_PAT=[];
const GWT=new Float32Array(GN*GN*8),GTONE=new Float32Array(GN*GN*3),GMIX=new Float32Array(GN*GN),GSUM=new Float32Array(8);
const mkCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const gTmp=mkCv(GRES,GRES),gTg=gTmp.getContext('2d'),gMk=mkCv(GN,GN),gMg=gMk.getContext('2d'),gMd=gMg.createImageData(GN,GN);
const gMx=mkCv(GN,GN),gMxg=gMx.getContext('2d'),gMxd=gMxg.createImageData(GN,GN),gTn=mkCv(GN,GN),gTng=gTn.getContext('2d'),gTnd=gTng.createImageData(GN,GN);
const gKey=(cx,cy)=>cy*2048+cx+1;
/* le tele dei materiali: disegnate a 8 px per metro, luce sempre da in alto a sinistra (ombre in basso a destra) */
function tileWrap(T,x,y,r,f){for(let ox=-1;ox<=1;ox++){const X=x+ox*T;if(X+r<0||X-r>T)continue;for(let oy=-1;oy<=1;oy++){const Y=y+oy*T;if(Y+r<0||Y-r>T)continue;f(X,Y);}}}
function blots(g,T,R,n,cols,a,r0,r1){for(let i=0;i<n;i++){const x=R()*T,y=R()*T,r=r0+R()*(r1-r0);g.globalAlpha=a*(0.5+R()*.5);g.fillStyle=cols[i%cols.length];
  tileWrap(T,x,y,r,(X,Y)=>{g.beginPath();g.arc(X,Y,r,0,6.283);g.fill();});}g.globalAlpha=1;}
function strokesT(g,T,R,n,cols,l0,l1,an,spread,lw){for(let c=0;c<cols.length;c++){g.strokeStyle=cols[c];g.lineWidth=lw;g.beginPath();
  for(let i=0;i<n/cols.length;i++){const x=R()*T,y=R()*T,l=l0+R()*(l1-l0),a=an+(R()-.5)*spread,dx=Math.cos(a)*l,dy=Math.sin(a)*l;
    tileWrap(T,x,y,l,(X,Y)=>{g.moveTo(X,Y);g.lineTo(X+dx,Y+dy);});}g.stroke();}}
function dotsT(g,T,R,n,col,r0,r1){g.fillStyle=col;g.beginPath();for(let i=0;i<n;i++){const x=R()*T,y=R()*T,r=r0+R()*(r1-r0);tileWrap(T,x,y,r,(X,Y)=>{g.moveTo(X+r,Y);g.arc(X,Y,r,0,6.283);});}g.fill();}
function stonesT(g,T,R,n,r0,r1){for(let i=0;i<n;i++){const x=R()*T,y=R()*T,r=r0+R()*(r1-r0),e=.6+R()*.4,a=R()*3;
  tileWrap(T,x,y,r*2,(X,Y)=>{g.fillStyle='rgba(40,32,20,.35)';g.beginPath();g.ellipse(X+r*.35,Y+r*.45,r,r*e,a,0,6.283);g.fill();
    g.fillStyle='#a49d90';g.beginPath();g.ellipse(X,Y,r,r*e,a,0,6.283);g.fill();g.fillStyle='#d6d0c2';g.beginPath();g.ellipse(X-r*.3,Y-r*.3,r*.45,r*.35*e,a,0,6.283);g.fill();});}}
// cespugli a ciuffi (lentisco, cisto, mirto): prima tutte le ombre, poi i cespugli con il lato in luce
const BUSH_COLS=[['#344a1f','#4c6a2c','#6f8c3e'],['#5a663c','#7c8b55','#a0ab73'],['#2b4220','#3f5f2e','#5f7f40'],['#4a5226','#66703a','#8c9658']];
function bushesT(g,T,R,n,r0,r1,cols,dark){const B=[];for(let i=0;i<n;i++){const x=R()*T,y=R()*T,r=r0+R()*(r1-r0),c=cols[(R()*cols.length)|0],L=[];
    const k=3+((R()*3)|0);for(let j=0;j<k;j++){const a=R()*6.283,d=r*(j?.35+R()*.3:0);L.push([Math.cos(a)*d,Math.sin(a)*d,r*(j?.5+R()*.25:.7)]);}B.push([x,y,r,c,L]);}
  g.fillStyle=dark?'rgba(10,12,4,.5)':'rgba(30,26,12,.42)';for(const [x,y,r,,L] of B)tileWrap(T,x,y,r*2,(X,Y)=>{g.beginPath();for(const l of L){g.moveTo(X+l[0]+r*.38+l[2],Y+l[1]+r*.48);g.arc(X+l[0]+r*.38,Y+l[1]+r*.48,l[2],0,6.283);}g.fill();});
  B.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,r,c,L] of B)tileWrap(T,x,y,r*2,(X,Y)=>{for(const l of L){g.fillStyle=c[0];g.beginPath();g.arc(X+l[0]+l[2]*.12,Y+l[1]+l[2]*.16,l[2],0,6.283);g.fill();}
    for(const l of L){g.fillStyle=c[1];g.beginPath();g.arc(X+l[0],Y+l[1],l[2]*.86,0,6.283);g.fill();}
    g.fillStyle=c[2];for(const l of L){g.beginPath();g.arc(X+l[0]-l[2]*.3,Y+l[1]-l[2]*.32,l[2]*.42,0,6.283);g.fill();}});}
function paintMat(m,g,T,R){
  const fill=c=>{g.fillStyle=c;g.fillRect(0,0,T,T);};
  if(m===1){// campo: stoppie e fieno secco a pennellate corte, pietrisco chiaro e qualche sasso
    fill('#c4aa66');blots(g,T,R,140,['#d6be78','#b0954f','#cbb070'],.22,10,40);
    const an=-0.35+R()*.2;g.globalAlpha=.08;g.fillStyle='#8a7238';for(let y=0;y<T;y+=16)g.fillRect(0,y,T,5);g.globalAlpha=1;
    g.globalAlpha=.6;strokesT(g,T,R,4600,['#e2cf90','#a68c4c','#bda15c','#d8c07a'],3,8,an+1.57,.7,1.2);g.globalAlpha=1;
    dotsT(g,T,R,700,'#e0dacb',.5,1.2);dotsT(g,T,R,240,'#8f8676',.5,1);stonesT(g,T,R,14,2,4.5);}
  else if(m===0||m===5){// pascolo (e orti, più verdi): erba bassa uniforme
    const v=m===5;fill(v?'#7d9b4f':'#8e9d57');blots(g,T,R,120,v?['#8daa5c','#6c8a43']:['#a3ad66','#7b8a48','#9aa25e'],.25,12,44);
    strokesT(g,T,R,6400,v?['#9ab865','#64813d','#86a453']:['#a8b46c','#728244','#98a45e','#b4b878'],2,5,-1.57,2.4,1);
    dotsT(g,T,R,90,'#e9e4c6',.6,1.1);if(!v){dotsT(g,T,R,40,'#9a8f74',.8,1.6);stonesT(g,T,R,4,2,3.5);}}
  else if(m===2){// macchia mediterranea: terra tra i cespugli bassi di verdi diversi
    fill('#97865e');blots(g,T,R,90,['#a8966b','#857452'],.3,8,30);dotsT(g,T,R,500,'#b3a37c',.5,1.1);stonesT(g,T,R,6,1.5,3);
    bushesT(g,T,R,Math.round(T*T/430),6,15,BUSH_COLS,false);}
  else if(m===6){// bosco di sughere e lecci: lettiera scura e sottobosco fitto
    fill('#4b4a2f');blots(g,T,R,120,['#5a5536','#3c3d26','#5e4f33'],.35,6,26);dotsT(g,T,R,900,'#6e5f3c',.5,1.3);dotsT(g,T,R,500,'#2f3220',.5,1.2);
    bushesT(g,T,R,Math.round(T*T/600),6,16,[['#1f3019','#2e4424','#4a6334'],['#26381c','#38502a','#55703c'],['#33401f','#47562c','#66764a']],true);}
  else if(m===3){fill('#9d9a84');blots(g,T,R,60,['#aaa690','#8d8a74'],.3,8,30);dotsT(g,T,R,600,'#b8b4a0',.5,1.2);dotsT(g,T,R,300,'#7e7b68',.5,1);}
  else if(m===4){// acqua: increspature chiare
    fill('#3f7fa6');blots(g,T,R,40,['#4a8ab0','#37739a'],.12,10,40);strokesT(g,T,R,260,['rgba(170,210,235,.45)','rgba(30,70,100,.35)'],4,10,0,.25,1.2);}
  else if(m===7){// riva: sabbia bagnata e ciottoli
    fill('#a89870');blots(g,T,R,60,['#b8a87e','#8e7f5c'],.35,6,22);dotsT(g,T,R,500,'#cfc4a4',.5,1.2);stonesT(g,T,R,10,1.5,3);}}
function matPat(m,v){const k=m*2+v;if(!MAT_PAT[k]){const T=MAT_TILE[m][v],c=mkCv(T,T),g=c.getContext('2d');paintMat(m,g,T,rnd(7919+k*104729));MAT_PAT[k]={p:gTg.createPattern(c,'repeat'),T};}return MAT_PAT[k];}
// ombreggiatura delle colline: valore per ogni nodo della griglia 50 m (luce da in alto a sinistra), poi interpolazione bicubica
const SHN=new Float32Array(HG.w*HG.h);
{const hv=(a,b)=>HG.mn+HG.st*HGB[clamp(b,0,HG.h-1)*HG.w+clamp(a,0,HG.w-1)],Lx=-0.5,Ly=-0.5,Lz=0.7071,E=3.4;
  for(let j=0;j<HG.h;j++)for(let i=0;i<HG.w;i++){const dx=(hv(i+1,j)-hv(i-1,j))/(2*HG.c)*E,dy=(hv(i,j+1)-hv(i,j-1))/(2*HG.c)*E,n=Math.hypot(dx,dy,1);
    SHN[j*HG.w+i]=((-dx*Lx-dy*Ly+Lz)/n-Lz)*(hValid(j*HG.w+i)?1:0.35);}}
const crom=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
function shadeAt(x,y){const gx=x/HCELL,gy=y/HCELL,ix=Math.floor(gx),iy=Math.floor(gy),fx=gx-ix,fy=gy-iy,W=HG.w;let r0=0,r1=0,r2=0,r3=0;
  const c0=clamp(ix-1,0,W-1),c1=clamp(ix,0,W-1),c2=clamp(ix+1,0,W-1),c3=clamp(ix+2,0,W-1);
  for(let k=0;k<4;k++){const j=clamp(iy-1+k,0,HG.h-1)*W,v=crom(SHN[j+c0],SHN[j+c1],SHN[j+c2],SHN[j+c3],fx);if(k===0)r0=v;else if(k===1)r1=v;else if(k===2)r2=v;else r3=v;}
  const v=crom(r0,r1,r2,r3,fy);if(!TERR_ON)return v;
  // i ritocchi del terreno fanno la loro ombra (luce da nord-ovest, come le colline)
  const dx=(terrD(x+10,y)-terrD(x-10,y))/2*3.4,dy=(terrD(x,y+10)-terrD(x,y-10))/2*3.4;if(!dx&&!dy)return v;return v+((dx*.5+dy*.5+.7071)/Math.hypot(dx,dy,1)-.7071);}
const shadeCache=new Map();
function shadeChunk(cx,cy){const key=gKey(cx,cy);let c=shadeCache.get(key);if(c){shadeCache.delete(key);shadeCache.set(key,c);return c;}
  c=shadeCache.size>=90?shadeCache.get(shadeCache.keys().next().value):null;if(c)shadeCache.delete(shadeCache.keys().next().value);else c=mkCv(GN,GN);
  const g=c.getContext('2d'),id=g.createImageData(GN,GN),d=id.data;
  for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const v=shadeAt(cx*GCH+i*GST,cy*GCH+j*GST),k=(j*GN+i)*4;
    if(v<0)d[k+3]=Math.min(95,-v*300);else{d[k]=d[k+1]=d[k+2]=255;d[k+3]=Math.min(70,v*240);}}
  g.putImageData(id,0,0);shadeCache.set(key,c);return c;}
function drawHillShade(vx0,vy0,vx1,vy1){ctx.imageSmoothingEnabled=true;
  for(let cy=Math.floor(vy0/GCH);cy<=Math.floor(vy1/GCH);cy++)for(let cx=Math.floor(vx0/GCH);cx<=Math.floor(vx1/GCH);cx++)ctx.drawImage(shadeChunk(cx,cy),.5,.5,GS,GS,cx*GCH,cy*GCH,GCH,GCH);}
// appezzamenti (Voronoi da 170 m): toni diversi tra un campo e l'altro e muretti a secco su alcuni confini
const PARC=1700;
function parcelSeed(gx,gy){return[(gx+.15+h2(gx,gy)*.7)*PARC,(gy+.15+h2(gy+9,gx)*.7)*PARC];}
function parcelAt(x,y){const gx=Math.floor(x/PARC),gy=Math.floor(y/PARC);let b1=1e18,bx=0,by=0;
  for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const s=parcelSeed(gx+ox,gy+oy),d=(s[0]-x)**2+(s[1]-y)**2;if(d<b1){b1=d;bx=gx+ox;by=gy+oy;}}return h2(bx*3,by*5);}
const PTINT=[[22,12,-18],[30,26,14],[-16,-24,-30],[10,4,-10],[-24,-8,0],[0,0,0],[-34,-38,-34]];
function groundSamples(J,rows){const jEnd=Math.min(GN,J.row+rows);
  for(let j=J.row;j<jEnd;j++)for(let i=0;i<GN;i++){const x=J.x0+i*GST,y=J.y0+j*GST,n=vegScores(x,y),o=(j*GN+i)*8;let mx=-9,s=0;
    for(let k=0;k<n;k++)if(VS[k]>mx)mx=VS[k];for(let k=0;k<n;k++){VS[k]=Math.exp((VS[k]-mx)*22);s+=VS[k];}
    for(let k=0;k<8;k++)GWT[o+k]=0;const f=clamp((forestV(x,y)-.5)*7+.5,0,1);
    for(let k=0;k<n;k++){const c=VC[k],w=VS[k]/s;if(c===3||c===4)GWT[o+c]+=w;else{GWT[o+6]+=w*f;GWT[o+c]+=w*(1-f);}}
    for(let k=0;k<7;k++)if(GWT[o+k]>GSUM[k])GSUM[k]=GWT[o+k];
    let t=(vnoise(x/420+5,y/420+9)-.5)*26+(vnoise(x/130,y/130+4)-.5)*12,r=t,g=t,b=t;const wf=GWT[o+1]+GWT[o]*.5;
    if(wf>.05){const p=PTINT[(parcelAt(x,y)*PTINT.length)|0];r+=p[0]*wf;g+=p[1]*wf;b+=p[2]*wf;}
    const q=(j*GN+i)*3;GTONE[q]=128+r;GTONE[q+1]=128+g;GTONE[q+2]=128+b;GMIX[j*GN+i]=clamp((vnoise(x/330+11,y/330+2)-.5)*3+.5,0,1);}
  J.row=jEnd;return J.row>=GN;}
// un materiale: tela B mascherata dalla mescola sopra la tela A, poi tutto mascherato dal peso del materiale
function gPat(J,m,v){const P=matPat(m,v),T=P.T;P.p.setTransform(new DOMMatrix([1,0,0,1,-(((J.cx*GRES)%T)+T)%T,-(((J.cy*GRES)%T)+T)%T]));return P.p;}
function gLayer(g,J,m,maskFn){const t=gTg;t.imageSmoothingEnabled=true;
  t.globalCompositeOperation='source-over';t.clearRect(0,0,GRES,GRES);t.fillStyle=gPat(J,m,1);t.fillRect(0,0,GRES,GRES);
  t.globalCompositeOperation='destination-in';t.drawImage(gMx,0,0,GN,GN,-GTX/2,-GTX/2,GN*GTX,GN*GTX);
  t.globalCompositeOperation='destination-over';t.fillStyle=gPat(J,m,0);t.fillRect(0,0,GRES,GRES);
  if(maskFn){const d=gMd.data;for(let k=0;k<GN*GN;k++)d[k*4+3]=clamp(maskFn(k),0,1)*255;gMg.putImageData(gMd,0,0);
    t.globalCompositeOperation='destination-in';t.drawImage(gMk,0,0,GN,GN,-GTX/2,-GTX/2,GN*GTX,GN*GTX);}
  t.globalCompositeOperation='source-over';g.drawImage(gTmp,0,0);}
// muretti a secco: sui confini tra appezzamenti di pascolo o campo, uno su due
function groundWalls(g,J){const gx0=Math.floor(J.x0/PARC)-1,gy0=Math.floor(J.y0/PARC)-1,S=[];
  for(let gy=gy0-1;gy<=gy0+3;gy++)for(let gx=gx0-1;gx<=gx0+3;gx++)S.push([gx,gy,...parcelSeed(gx,gy)]);
  const k=GRES/GCH;g.lineCap='round';g.lineJoin='round';
  for(let a=0;a<S.length;a++)for(let b=a+1;b<S.length;b++){const A=S[a],B=S[b];if(Math.abs(A[0]-B[0])>1||Math.abs(A[1]-B[1])>1)continue;
    if(h2(A[0]*31+B[0]*7,A[1]*17+B[1]*5)>.55)continue;
    // bisettrice di A e B tagliata dai semipiani degli altri semi
    const mx=(A[2]+B[2])/2,my=(A[3]+B[3])/2,dx=-(B[3]-A[3]),dy=B[2]-A[2],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;let t0=-PARC*2,t1=PARC*2;
    for(const C of S){if(C===A||C===B)continue;const nx=C[2]-A[2],ny=C[3]-A[3],c=(C[2]*C[2]+C[3]*C[3]-A[2]*A[2]-A[3]*A[3])/2,den=nx*ux+ny*uy,num=c-(nx*mx+ny*my);
      if(Math.abs(den)<1e-9){if(num<0){t0=1;t1=0;}continue;}const t=num/den;if(den>0)t1=Math.min(t1,t);else t0=Math.max(t0,t);}
    if(t1<=t0)continue;
    // a pezzi da 2 m, solo dove c'è pascolo o campo e fuori dai boschi
    let open=false;g.beginPath();
    for(let t=t0;t<=t1;t+=20){const x=mx+ux*t,y=my+uy*t,i=Math.round((x-J.x0)/GST),j=Math.round((y-J.y0)/GST);
      const o=(clamp(j,0,GS)*GN+clamp(i,0,GS))*8,ok=GWT[o]+GWT[o+1]+GWT[o+5]>.8;
      const px=(x-J.x0)*k,py=(y-J.y0)*k;if(ok){if(!open){g.moveTo(px,py);open=true;}else g.lineTo(px,py);}else open=false;}
    g.strokeStyle='rgba(30,25,15,.35)';g.lineWidth=6;g.save();g.translate(1.4,1.8);g.stroke();g.restore();
    g.strokeStyle='#857e70';g.lineWidth=5;g.stroke();g.setLineDash([2.6,1.4]);g.strokeStyle='#c2bba9';g.lineWidth=3;g.save();g.translate(-.6,-.6);g.stroke();g.restore();g.setLineDash([]);}}
// ordine fisso dei materiali e alfa "a coda" (peso / somma dei pesi che restano): il risultato è la media pesata esatta
// ed è identico ai due lati del confine tra due pezzi, quindi niente righe tra un pezzo e l'altro
const GORD=[3,0,5,1,2,6];
function groundStep(J){
  if(J.ph===0){if(J.row===0)GSUM.fill(0);if(groundSamples(J,11))J.ph=1;return false;}
  if(J.ph===1){J.mats=GORD.filter(m=>GSUM[m]>.002);if(!J.mats.length)J.mats.push(0);J.water=GSUM[4]>.002;
    J.need=[];for(const m of J.mats)J.need.push(m*2,m*2+1);if(J.water)J.need.push(8,9,14,15);J.ph=2;return false;}
  if(J.ph===2){const k=J.need.find(k=>!MAT_PAT[k]);if(k!==undefined){matPat(k>>1,k&1);return false;}J.ph=3;return false;}
  const g=J.c.getContext('2d'),M=J.mats;g.globalCompositeOperation='source-over';g.setTransform(1,0,0,1,0,0);
  {const d=gMxd.data;for(let k=0;k<GN*GN;k++)d[k*4+3]=GMIX[k]*255;gMxg.putImageData(gMxd,0,0);}
  M.forEach((m,li)=>gLayer(g,J,m,li?k=>{let t=0;for(let q=li;q<M.length;q++)t+=GWT[k*8+M[q]];return t>1e-6?GWT[k*8+m]/t:0;}:null));
  if(J.water){gLayer(g,J,7,k=>GWT[k*8+4]*2.6);gLayer(g,J,4,k=>(GWT[k*8+4]-.42)*2.4);}
  // tono: variazioni larghe e appezzamenti (soft-light: 128 = neutro)
  const d=gTnd.data;for(let k=0;k<GN*GN;k++){d[k*4]=GTONE[k*3];d[k*4+1]=GTONE[k*3+1];d[k*4+2]=GTONE[k*3+2];d[k*4+3]=255;}gTng.putImageData(gTnd,0,0);
  g.globalCompositeOperation='soft-light';g.imageSmoothingEnabled=true;g.drawImage(gTn,0,0,GN,GN,-GTX/2,-GTX/2,GN*GTX,GN*GTX);g.globalCompositeOperation='source-over';
  groundWalls(g,J);return true;}
function groundChunk(cx,cy){const key=gKey(cx,cy);let c=groundCache.get(key);if(c){groundCache.delete(key);groundCache.set(key,c);return c;}
  if(!(groundJob&&groundJob.key===key))groundQueue.set(key,gFrame);return null;}
function pumpGround(){const t0=performance.now();
  while(performance.now()-t0<6){
    if(!groundJob){let best=-1,bd=1e18;for(const [k,f] of groundQueue){if(gFrame-f>20){groundQueue.delete(k);continue;}
        const cx=k%2048-1,cy=Math.floor(k/2048),d=(cx*GCH+GCH/2-cam.x)**2+(cy*GCH+GCH/2-cam.y)**2;if(d<bd){bd=d;best=k;}}
      if(best<0)return;groundQueue.delete(best);const c=groundPool.pop()||mkCv(GRES,GRES);
      groundJob={key:best,cx:best%2048-1,cy:Math.floor(best/2048),c,ph:0,row:0};groundJob.x0=groundJob.cx*GCH;groundJob.y0=groundJob.cy*GCH;}
    if(groundStep(groundJob)){groundCache.set(groundJob.key,groundJob.c);groundJob=null;
      // libera i pezzi più vecchi (lontani): la tela torna nella riserva
      while(groundCache.size>gMax){const k=groundCache.keys().next().value;groundPool.push(groundCache.get(k));groundCache.delete(k);}}}}
function drawGround(vx0,vy0,vx1,vy1){gFrame++;ctx.imageSmoothingEnabled=true;
  const cx0=Math.floor(vx0/GCH),cx1=Math.floor(vx1/GCH),cy0=Math.floor(vy0/GCH),cy1=Math.floor(vy1/GCH);let miss=false;
  gMax=Math.max(30,(cx1-cx0+3)*(cy1-cy0+3));
  for(let cy=cy0;cy<=cy1&&!miss;cy++)for(let cx=cx0;cx<=cx1;cx++)if(!groundCache.has(gKey(cx,cy))){miss=true;break;}
  // mentre i pezzi si preparano, sotto c'è la mappa (stessi colori, più sfocata)
  if(miss){ctx.fillStyle=PAT.ground;ctx.fillRect(vx0-10,vy0-10,vx1-vx0+20,vy1-vy0+20);
    ctx.drawImage(mapImg,vx0*MS,vy0*MS,(vx1-vx0)*MS,(vy1-vy0)*MS,vx0,vy0,vx1-vx0,vy1-vy0);}
  for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){const c=groundChunk(cx,cy);if(c)ctx.drawImage(c,cx*GCH-.5,cy*GCH-.5,GCH+1,GCH+1);}
  pumpGround();}

/* ---------- alberi e cespugli: un'immagine per ogni cella da 100 m ----------
   Le chiome sono ciuffi sovrapposti con il lato in luce in alto a sinistra, buchi che lasciano vedere i rami e ombra a terra
   in basso a destra. Ogni specie ha 3 varianti di colore × 8 rotazioni, disegnate una volta (treeSprite) e riusate.
   Specie, variante, rotazione e grandezza dipendono dalla posizione: il paesaggio è sempre uguale.
   Se esiste assets/alberi/<specie>_<n>.png (1 m = 40 px, centro tela = tronco) si usa quello (docs/alberi.md). */
const TM=90,TS=0.5,treeImgs=new Map();
const TSPEC={
  sughera:{n:[9,12],r:[.3,.42],d:[.18,.68],holes:3,trunk:'#8a4b2c',br:5,cols:[['#33432a','#4f6039','#7b8a5c'],['#3a4a2e','#56693f','#83936a'],['#2f3f27','#4a5a35','#748457']]},
  leccio:{n:[15,19],r:[.24,.33],d:[0,.64],holes:1,trunk:'#4a3a2c',br:3,cols:[['#1d321b','#2c4625','#4a6836'],['#21361d','#30492a','#52703c'],['#1a2e1a','#294226','#456336']]},
  olivo:{n:[8,11],r:[.17,.27],d:[.22,.74],holes:5,trunk:'#6b5a48',br:6,cols:[['#4f5b45','#76846a','#a9b597'],['#566249','#7f8b70','#b3bda2'],['#4b5743','#6f7d64','#9eab8c']]},
  pino:{n:[12,14],r:[.27,.31],d:[.62,.62],ring:1,holes:0,trunk:'#5a4030',br:0,cols:[['#253f22','#3a5a2e','#5f8744'],['#22391f','#35532b','#58803f'],['#29431f','#40602f','#66904a']]},
  cespuglio:{n:[4,6],r:[.4,.52],d:[.1,.45],holes:0,trunk:'#4a3a2c',br:0,cols:BUSH_COLS}};
const TREE_SP=Object.keys(TSPEC),TSPR=new Map(),TPNG={};
// i disegni di Gem: prova <specie>_1.png, poi _2 se c'è il primo, e così via
for(const sp of TREE_SP){TPNG[sp]=[];const tryN=n=>{const im=new Image();im.onload=()=>{const s=mkCv(im.width,im.height),g=s.getContext('2d');g.drawImage(im,0,0);
    g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,s.width,s.height);TPNG[sp].push({im,sh:s});treeImgs.clear();tryN(n+1);};im.src='assets/alberi/'+sp+'_'+n+'.png';};tryN(1);}
function treeSprite(sp,v,rb){const key=sp+v+rb;let s=TSPR.get(key);if(s)return s;
  const P=TSPEC[sp],R=40,S=Math.ceil(R*2.7),h=S/2,c=mkCv(S,S),g=c.getContext('2d'),sh=mkCv(S,S),gs=sh.getContext('2d');
  const r=rnd(1000+TREE_SP.indexOf(sp)*97+v*13+rb*7),rot=rb/8*6.283,col=P.cols[v%P.cols.length],T=[];const n=P.n[0]+Math.floor(r()*(P.n[1]-P.n[0]+1));
  for(let k=0;k<n;k++){let a,d,tr;
    if(P.ring){if(k<n-3){a=rot+k/(n-3)*6.283;d=R*P.d[0];tr=R*P.r[0]*(0.92+r()*.16);}else{a=r()*6.283;d=R*.22*r();tr=R*.36;}}// pino: ombrello ordinato
    else{a=rot+k/n*6.283+(r()-.5)*1.2;d=R*(P.d[0]+r()*(P.d[1]-P.d[0]));tr=R*(P.r[0]+r()*(P.r[1]-P.r[0]));}
    T.push([h+Math.cos(a)*d,h+Math.sin(a)*d,tr,d]);}
  T.sort((a,b)=>b[3]-a[3]);
  gs.fillStyle='#000';for(const t of T){gs.beginPath();gs.arc(t[0],t[1],t[2]*1.05,0,6.283);gs.fill();}
  if(P.ring){g.fillStyle=col[0];g.beginPath();g.arc(h+R*.06,h+R*.08,R*.7,0,6.283);g.fill();g.fillStyle=col[1];g.beginPath();g.arc(h,h,R*.64,0,6.283);g.fill();}
  for(const t of T){g.fillStyle=col[0];g.beginPath();g.arc(t[0]+t[2]*.14,t[1]+t[2]*.18,t[2],0,6.283);g.fill();
    g.fillStyle=col[1];g.beginPath();g.arc(t[0],t[1],t[2]*.88,0,6.283);g.fill();
    g.globalAlpha=.85;g.fillStyle=col[2];g.beginPath();g.arc(t[0]-t[2]*.3,t[1]-t[2]*.33,t[2]*.46,0,6.283);g.fill();g.globalAlpha=1;}
  g.globalCompositeOperation='source-atop';
  for(let k=0;k<70;k++){g.fillStyle=k&1?col[0]:col[2];g.globalAlpha=.45;const a=r()*6.283,d=r()*R;g.beginPath();g.arc(h+Math.cos(a)*d,h+Math.sin(a)*d,.8+r()*1.4,0,6.283);g.fill();}g.globalAlpha=1;
  const gr=g.createRadialGradient(h-R*.4,h-R*.4,0,h-R*.4,h-R*.4,R*1.7);gr.addColorStop(0,'rgba(255,250,210,.16)');gr.addColorStop(.45,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.34)');g.fillStyle=gr;g.fillRect(0,0,S,S);
  // buchi nella chioma e, sotto, rami e tronco
  g.globalCompositeOperation='destination-out';for(let k=0;k<P.holes;k++){const a=r()*6.283,d=R*(.15+r()*.4);g.beginPath();g.arc(h+Math.cos(a)*d,h+Math.sin(a)*d,R*(.06+r()*.06),0,6.283);g.fill();}
  g.globalCompositeOperation='destination-over';g.strokeStyle=P.trunk;g.lineCap='round';
  for(let k=0;k<P.br;k++){const a=rot+k/P.br*6.283+r()*.6,a2=a+(r()-.5)*.9;g.lineWidth=2.6-k*.2;g.beginPath();g.moveTo(h,h);
    g.lineTo(h+Math.cos(a)*R*.28,h+Math.sin(a)*R*.28);g.lineTo(h+Math.cos(a2)*R*.55,h+Math.sin(a2)*R*.55);g.stroke();}
  if(P.br){g.fillStyle=P.trunk;g.beginPath();g.arc(h,h,R*.09,0,6.283);g.fill();}
  g.globalCompositeOperation='source-over';s={c,sh,S,R};TSPR.set(key,s);return s;}
function treeSpecies(x,y,type,cl){const q=h2((x|0)+11,(y|0)+3);
  if(type===1)return'cespuglio';
  if(type===0)return vnoise(x/1600+3,y/1600)+(vegF(x,y)-.5)*.7>.56?'leccio':'sughera';
  if(type===3||cl===3)return q<.38?'pino':q<.75?'olivo':'leccio';// alberi del paese
  if(cl===1||cl===5)return q<.72?'olivo':'sughera';
  return q<.76?'sughera':'leccio';}// pascoli arborati
function makeTrees(ci,cx,cy){const sz=Math.ceil((CS+2*TM)*TS),c=mkCv(sz,sz),g=c.getContext('2d');
  g.setTransform(TS,0,0,TS,(TM-cx*CS)*TS,(TM-cy*CS)*TS);const list=[];
  const ok=(x,y)=>!onRoadAt(x,y)&&!solidAt(x,y)&&areaAt(x,y)!==0&&!pavedAt(x,y);
  for(let gy=0;gy<CS;gy+=52)for(let gx=0;gx<CS;gx+=52){const x=cx*CS+gx+h2(cx*977+gx,cy*131+gy)*48,y=cy*CS+gy+h2(cy*577+gy,cx*313+gx)*48,r0=h2(x|0,(y|0)+5);
    const cl=vegC(x,y);
    if(forestV(x,y)>0.5){if(ok(x,y))list.push([x,y,30+r0*22,0,cl]);continue;}
    if(cl===2&&r0<0.55){if(ok(x,y))list.push([x,y,13+r0*16,1,cl]);continue;}
    if((cl===5&&r0<0.3)||(cl===3&&r0<0.2)||(cl===0&&r0<0.035)||(cl===1&&r0<0.006)){if(ok(x,y))list.push([x,y,24+r0*70,2,cl]);}}
  if(REALT.has(ci))for(const t of REALT.get(ci))list.push([t[0],t[1],t[2],3,3]);
  if(!list.length){return null;}
  const trunks=list.filter(t=>t[3]!==1).map(t=>[t[0],t[1],Math.max(3.5,t[2]*0.11)]);
  const DR=list.map(t=>{const sp=treeSpecies(t[0],t[1],t[3],t[4]),q=h2((t[0]|0)*7,(t[1]|0)*3),pn=TPNG[sp];
    if(pn.length&&t[3]!==1){const P=pn[(q*pn.length)|0],k=(0.85+h2(t[1]|0,t[0]|0)*.3)/4;return{png:P,x:t[0],y:t[1],w:P.im.width*k,h:P.im.height*k,r:P.im.width*k/2};}
    const s=treeSprite(sp,(q*3)|0,(h2((t[0]|0)+5,(t[1]|0)*11)*8)|0),k=t[2]/s.R;return{s,x:t[0],y:t[1],k,r:t[2]};});
  // ombre a terra, spostate in basso a destra, poi le chiome
  g.globalAlpha=.3;for(const d of DR){if(d.png)g.drawImage(d.png.sh,d.x-d.w/2+d.r*.3,d.y-d.h/2+d.r*.4,d.w,d.h);else{const S=d.s.S*d.k;g.drawImage(d.s.sh,d.x-S/2+d.r*.32,d.y-S/2+d.r*.42,S,S);}}g.globalAlpha=1;
  for(const d of DR){if(d.png)g.drawImage(d.png.im,d.x-d.w/2,d.y-d.h/2,d.w,d.h);else{const S=d.s.S*d.k;g.drawImage(d.s.c,d.x-S/2,d.y-S/2,S,S);}}
  return{img:c,trunks};}
// campi, parcheggi, piscine, cimiteri, piazze e distributori: niente alberi finti sopra
function pavedAt(x,y){for(const f of grid[gi(Math.floor(x/CS),Math.floor(y/CS))]){const b=f.bb;
    if(f.L===5&&f.fuel){if(Math.abs(x-f.cx)<f.hl+f.hw+60&&Math.abs(y-f.cy)<f.hl+f.hw+60)return true;continue;}
    if(f.L!==0||!(f.t>=5&&f.t<=8||f.t===13)||x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(pip(f.p,x,y))return true;}return false;}
function drawTrees(cells,g){let made=0;const cap=Math.max(30,cells.length+8);
  for(const [ci,cx,cy] of cells){if(cx<0||cy<0)continue;let img=treeImgs.get(ci);
    if(img===undefined){if(made>=2)continue;img=makeTrees(ci,cx,cy);treeImgs.set(ci,img);made++;while(treeImgs.size>cap)treeImgs.delete(treeImgs.keys().next().value);}
    else{treeImgs.delete(ci);treeImgs.set(ci,img);}
    if(img)g.drawImage(img.img,cx*CS-TM,cy*CS-TM,CS+2*TM,CS+2*TM);}}
const canopyCv=document.createElement('canvas'),cctx=canopyCv.getContext('2d');
function trunksNear(x,y,R,fn){const cx=Math.floor(x/CS),cy=Math.floor(y/CS);for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const t=treeImgs.get(gi(cx+ox,cy+oy));if(!t)continue;
    for(const k of t.trunks)if(Math.abs(k[0]-x)<R&&Math.abs(k[1]-y)<R)fn(k);}}
function trunkHit(x,y,r){let hit=false;trunksNear(x,y,60,k=>{if(!hit&&Math.hypot(k[0]-x,k[1]-y)<k[2]+r)hit=true;});return hit;}
function drawCanopy(cells,vis){const foot=!player.inCar&&!INT;if(!foot){drawTrees(cells,ctx);return;}
  if(canopyCv.width!==cv.width||canopyCv.height!==cv.height){canopyCv.width=cv.width;canopyCv.height=cv.height;}
  cctx.setTransform(1,0,0,1,0,0);cctx.clearRect(0,0,canopyCv.width,canopyCv.height);cctx.setTransform(ctx.getTransform());
  drawTrees(cells,cctx);
  const R=230,g=cctx.createRadialGradient(player.x,player.y,0,player.x,player.y,R);g.addColorStop(0,'rgba(0,0,0,.82)');g.addColorStop(.55,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');
  cctx.globalCompositeOperation='destination-out';cctx.fillStyle=g;cctx.beginPath();cctx.arc(player.x,player.y,R,0,6.283);cctx.fill();cctx.globalCompositeOperation='source-over';
  const m=ctx.getTransform();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(canopyCv,0,0);ctx.setTransform(m);
  trunksNear(player.x,player.y,R,k=>{const d=Math.hypot(k[0]-player.x,k[1]-player.y);if(d>R)return;ctx.globalAlpha=1-d/R*0.7;
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(k[0]+2,k[1]+3,k[2]+1,0,6.283);ctx.fill();ctx.fillStyle='#4a3524';ctx.beginPath();ctx.arc(k[0],k[1],k[2],0,6.283);ctx.fill();
    ctx.fillStyle='#6b4e36';ctx.beginPath();ctx.arc(k[0]-k[2]*.3,k[1]-k[2]*.3,k[2]*.45,0,6.283);ctx.fill();});ctx.globalAlpha=1;}

/* colori per minimappa e mappa grande: stessa classificazione morbida, più semplice (25 m per pixel, rumore da tabella) */
const MAPCOL=[[146,160,92],[200,176,106],[112,120,70],[170,168,150],[63,127,166],[124,152,78],[52,84,40]];
function vegMiniCanvas(){const S=2,cw=VG.w*S,ch=VG.h*S,c=mkCv(cw,ch),g=c.getContext('2d'),id=g.createImageData(cw,ch),dd=id.data,W=VG.w;
  const NT=new Float32Array(256*256);for(let j=0;j<256;j++)for(let i=0;i<256;i++)NT[j*256+i]=(vnoise(i/9,j/9)-.5)*.62+(vnoise(i/3+50,j/3)-.5)*.3;
  const cc=new Int8Array(4),ww=new Float32Array(4);
  for(let j=0;j<ch;j++){const gy=clamp((j+.5)/S-.5,0,VG.h-1.001),iy=gy|0,fy=gy-iy;
    for(let i=0;i<cw;i++){const gx=clamp((i+.5)/S-.5,0,W-1.001),ix=gx|0,fx=gx-ix,b=iy*W+ix;
      const v0=VEG[b],v1=VEG[b+1],v2=VEG[b+W],v3=VEG[b+W+1];let a0=v0&15,a1=v1&15,a2=v2&15,a3=v3&15;if(a0===6)a0=2;if(a1===6)a1=2;if(a2===6)a2=2;if(a3===6)a3=2;
      const den=(((v0>>4)*(1-fx)+(v1>>4)*fx)*(1-fy)+((v2>>4)*(1-fx)+(v3>>4)*fx)*fy)/15+NT[((j+128)&255)<<8|((i+64)&255)]*.6,fo=clamp((den-.5)*5+.5,0,1),k=(j*cw+i)*4;
      let r=0,g2=0,b2=0;
      if(a0===a1&&a0===a2&&a0===a3){const c0=MAPCOL[a0],f=a0===3||a0===4?0:fo,c6=MAPCOL[6];r=c0[0]+(c6[0]-c0[0])*f;g2=c0[1]+(c6[1]-c0[1])*f;b2=c0[2]+(c6[2]-c0[2])*f;}
      else{let n=0;const W4=[(1-fx)*(1-fy),fx*(1-fy),(1-fx)*fy,fx*fy],A=[a0,a1,a2,a3];
        for(let q=0;q<4;q++){let f=-1;for(let z=0;z<n;z++)if(cc[z]===A[q])f=z;if(f<0){cc[n]=A[q];ww[n]=0;f=n++;}ww[f]+=W4[q];}
        // pesi morbidi (softmax): i bordi sfumano su un pixel o due invece di fare scalini
        let mx=-9,sum=0;for(let z=0;z<n;z++){ww[z]+=NT[(((j+cc[z]*37)&255)<<8)|((i+cc[z]*91)&255)];if(ww[z]>mx)mx=ww[z];}
        for(let z=0;z<n;z++){ww[z]=Math.exp((ww[z]-mx)*5);sum+=ww[z];}
        for(let z=0;z<n;z++){const c=cc[z],f=c===3||c===4?0:fo,c0=MAPCOL[c],c6=MAPCOL[6],w=ww[z]/sum;r+=w*(c0[0]+(c6[0]-c0[0])*f);g2+=w*(c0[1]+(c6[1]-c0[1])*f);b2+=w*(c0[2]+(c6[2]-c0[2])*f);}}
      dd[k]=r;dd[k+1]=g2;dd[k+2]=b2;dd[k+3]=255;}}
  g.putImageData(id,0,0);c.S=S;return c;}


/* ---------- animali: cinghiali nei boschi, pecore e mucche nei pascoli ---------- */
const animals=[];
// in volo (elicottero, aereo) non si tocca niente a terra: niente pedoni, animali, macchine o edifici
const aloft=()=>{const v=player.inCar;return !!v&&!!(v.heli||v.plane)&&v.alt>.06;};
function makeAnimal(type,x,y){const A={boar:[55,70],sheep:[14,32],cow:[80,22]}[type];
  return{type,x,y,a:Math.random()*6.28,hp:A[0],max:A[0],sp:A[1],state:'wander',t:Math.random()*3,walk:0,cd:0,hurt:0,seed:Math.random()*999,col:type==='cow'?pick(['#f1ede4','#7a4a2a','#2a2422']):null};}
function spawnAnimals(){if(INT)return;
  for(let i=animals.length-1;i>=0;i--){const a=animals[i];if(Math.hypot(a.x-player.x,a.y-player.y)>1700||(a.state==='dead'&&a.t<=0))animals.splice(i,1);}
  if(animals.filter(a=>a.state!=='dead').length>=14)return;
  for(let k=0;k<3;k++){const an=Math.random()*6.283,r=450+Math.random()*700,x=player.x+Math.cos(an)*r,y=player.y+Math.sin(an)*r;
    if(onRoadAt(x,y)||solidAt(x,y)||areaAt(x,y)===0)continue;
    if(forestAt(x,y)){if(Math.random()<0.35)animals.push(makeAnimal('boar',x,y));return;}
    const cl=vegC(x,y);
    if(cl===0&&Math.random()<0.25){const n=3+(Math.random()*5|0);for(let j=0;j<n;j++){const px=x+(Math.random()-.5)*90,py=y+(Math.random()-.5)*90;if(!solidAt(px,py))animals.push(makeAnimal('sheep',px,py));}return;}
    if((cl===0||cl===5)&&Math.random()<0.12){const n=1+(Math.random()*3|0);for(let j=0;j<n;j++)animals.push(makeAnimal('cow',x+(Math.random()-.5)*120,y+(Math.random()-.5)*120));return;}}}
function animalFree(a,x,y){if(solidAt(x,y)||waterAt(x,y))return false;if(a.type==='boar'&&a.state==='wander'&&!forestAt(x,y))return false;
  if(a.type!=='boar'&&a.state==='wander'&&onRoadAt(x,y))return false;return true;}
function updateAnimals(dt){
  for(const a of animals){if(a.state==='dead'){a.t-=dt;continue;}
    a.hurt=Math.max(0,a.hurt-dt);a.cd-=dt;const dx=player.x-a.x,dy=player.y-a.y,d=Math.hypot(dx,dy)||1;let sp=0;
    if(player.inCar&&!aloft()){const s=Math.hypot(player.inCar.vx,player.inCar.vy);if(d<(a.type==='cow'?30:22)&&s>60){killAnimal(a,true);if(a.type==='cow'){player.inCar.vx*=.55;player.inCar.vy*=.55;}continue;}}
    if(a.type==='boar'){
      if(a.state==='wander'&&!player.inCar&&d<150&&a.hp>a.max*.35)a.state='charge';
      if(a.state==='charge'){if(player.inCar||d>420)a.state='wander';else{a.a=Math.atan2(dy,dx);sp=140;
        if(d<20&&a.cd<=0){a.cd=1.1;player.hp-=9+Math.random()*5;player.lastHurt=time;sfx('hurt');flashHurt();sfx('grunt');
          const nx=player.x+dx/d*16,ny=player.y+dy/d*16;if(freeCircle(nx,ny,7)){player.x=nx;player.y=ny;}a.state='back';a.t=0.55;}}}
      else if(a.state==='back'){a.t-=dt;a.a=Math.atan2(-dy,-dx);sp=90;if(a.t<=0)a.state='charge';}
      else if(a.state==='flee'){a.t-=dt;a.a=Math.atan2(-dy,-dx);sp=150;if(a.t<=0)a.state='wander';}}
    else if(a.state==='flee'){a.t-=dt;a.a=Math.atan2(-dy,-dx);sp=a.type==='cow'?60:95;if(a.t<=0)a.state='wander';}
    else if(d<(player.inCar?220:110)){a.state='flee';a.t=2.5;}
    if(a.state==='wander'){a.t-=dt;if(a.t<=0){a.t=2+Math.random()*4;a.moving=Math.random()<.6;a.a+= (Math.random()-.5)*2.4;}sp=a.moving?a.sp*.5:0;}
    if(sp>0){const nx=a.x+Math.cos(a.a)*sp*dt,ny=a.y+Math.sin(a.a)*sp*dt;if(animalFree(a,nx,ny)){a.x=nx;a.y=ny;a.walk+=dt*sp*.25;}else{a.a+=1.8+Math.random();a.t=Math.min(a.t,.6);}}}
}
function killAnimal(a,byCar){a.state='dead';a.t=40;sfx('down');
  if(a.type==='boar'){giveMoney(12,'Cinghiale');}else if(!byCar||Math.random()<.5)crime(1);}
function hitAnimals(hit,dmg){let any=false;for(const a of animals){if(a.state==='dead'||!hit(a))continue;any=true;a.hp-=dmg;a.hurt=.2;
    if(a.hp<=0)killAnimal(a,false);else if(a.type==='boar'){if(a.hp<a.max*.35){a.state='flee';a.t=4;}else a.state='charge';}else{a.state='flee';a.t=3;}}return any;}
function drawAnimals(vis){for(const a of animals){if(!vis(a))continue;ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.a);if(a.hurt>0)ctx.globalAlpha=.6;
    const lg=Math.sin(a.walk)*2.5;
    if(a.state==='dead'){ctx.fillStyle='rgba(120,10,10,.6)';ctx.beginPath();ctx.arc(2,3,a.type==='cow'?16:9,0,6.283);ctx.fill();ctx.rotate(1.3);}
    ctx.fillStyle='rgba(0,0,0,.3)';
    if(a.type==='boar'){ctx.beginPath();ctx.ellipse(2,3,13,7,0,0,6.283);ctx.fill();ctx.fillStyle='#2a1f18';ctx.fillRect(-6+lg,-8,3,3);ctx.fillRect(-6-lg,5,3,3);ctx.fillRect(5-lg,-8,3,3);ctx.fillRect(5+lg,5,3,3);
      ctx.fillStyle='#4a3626';ctx.beginPath();ctx.ellipse(0,0,12,6.5,0,0,6.283);ctx.fill();ctx.fillStyle='#3a2a1e';ctx.fillRect(-10,-1,20,2);
      ctx.fillStyle='#3e2c20';ctx.beginPath();ctx.ellipse(12,0,5,4,0,0,6.283);ctx.fill();ctx.fillStyle='#8a6a58';ctx.fillRect(16,-1.5,2.5,3);
      ctx.fillStyle='#efe6d2';ctx.fillRect(14,-3.5,3,1);ctx.fillRect(14,2.5,3,1);}
    else if(a.type==='sheep'){ctx.beginPath();ctx.ellipse(1.5,2,8,6,0,0,6.283);ctx.fill();ctx.fillStyle='#e9e4d6';
      for(const [ox,oy] of [[-4,-2],[-4,2],[0,-3],[0,3],[4,0],[0,0]]){ctx.beginPath();ctx.arc(ox,oy,3.6,0,6.283);ctx.fill();}ctx.fillStyle='#2a2522';ctx.beginPath();ctx.ellipse(8,0,3,2.4,0,0,6.283);ctx.fill();}
    else{ctx.beginPath();ctx.ellipse(2,3,19,9,0,0,6.283);ctx.fill();ctx.fillStyle='#2a2422';ctx.fillRect(-12+lg,-10,3,3);ctx.fillRect(-12-lg,7,3,3);ctx.fillRect(10-lg,-10,3,3);ctx.fillRect(10+lg,7,3,3);
      ctx.fillStyle=a.col;ctx.beginPath();ctx.ellipse(0,0,17,8.5,0,0,6.283);ctx.fill();if(a.col==='#f1ede4'){ctx.fillStyle='#2a2422';ctx.beginPath();ctx.ellipse(-5,-2,5,3.5,.5,0,6.283);ctx.fill();ctx.beginPath();ctx.ellipse(6,3,4,3,-.4,0,6.283);ctx.fill();}
      ctx.fillStyle=a.col==='#f1ede4'?'#d8cfc0':shade(a.col,-0.15);ctx.beginPath();ctx.ellipse(19,0,5,4.5,0,0,6.283);ctx.fill();ctx.fillStyle='#d9c7a0';ctx.fillRect(18,-6,2,2.5);ctx.fillRect(18,3.5,2,2.5);}
    ctx.restore();
    if(a.type==='boar'&&a.state!=='dead'&&a.hp<a.max){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(a.x-12,a.y-15,24,4);ctx.fillStyle='#ff4a3d';ctx.fillRect(a.x-11,a.y-14,22*a.hp/a.max,2);}}}

/* ---------- soldi ---------- */
function giveMoney(n,why){player.money=Math.max(0,(player.money||0)+n);if(n){moneyPop={t:2.2,txt:(n>0?'+':'')+n+' €'+(why?' · '+why:'')};}}
let moneyPop=null;


/* ---------- grafo stradale ---------- */
const NODES=Float32Array.from(D.N,v=>v*U),NN=NODES.length/2;
const EDGES=D.E.map(e=>{const p=dec(e,6);let len=0;for(let i=2;i<p.length;i+=2)len+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);
  return{a:e[0],b:e[1],cls:D.cls[e[2]],ow:e[3],drive:e[4],ped:e[5],p,n:p.length/2,w:D.rw[e[2]]*PXM,len};});
const ADJ=Array.from({length:NN},()=>[]);
EDGES.forEach((E,i)=>{ADJ[E.a].push({e:i,dir:1});ADJ[E.b].push({e:i,dir:-1});});
const egrid=Array.from({length:GW*GH},()=>[]);
EDGES.forEach((E,i)=>{let last=-1;for(let k=0;k<E.n;k++){const c=gi(Math.floor(E.p[2*k]/CS),Math.floor(E.p[2*k+1]/CS));if(c!==last&&egrid[c][egrid[c].length-1]!==i)egrid[c].push(i);last=c;}});
const ngrid=Array.from({length:GW*GH},()=>[]);
for(let i=0;i<NN;i++)ngrid[gi(Math.floor(NODES[2*i]/CS),Math.floor(NODES[2*i+1]/CS))].push(i);
function ep(E,dir,k){const i=dir>0?k:E.n-1-k;return[E.p[2*i],E.p[2*i+1]];}
function nearestDriveNode(x,y){let best=-1,bd=1e18;const cx=Math.floor(x/CS),cy=Math.floor(y/CS);
  for(let r=0;r<40&&best<0;r++){for(let yy=cy-r;yy<=cy+r;yy++)for(let xx=cx-r;xx<=cx+r;xx++){
    for(const n of ngrid[gi(xx,yy)]){if(!ADJ[n].some(o=>EDGES[o.e].drive))continue;const d=(NODES[2*n]-x)**2+(NODES[2*n+1]-y)**2;if(d<bd){bd=d;best=n;}}}}
  return best;}
// A* per le volanti
const gS=new Float64Array(NN),came=new Int32Array(NN),cameE=new Int32Array(NN),closed=new Uint8Array(NN);
function astar(s,t){if(s<0||t<0)return null;gS.fill(Infinity);came.fill(-1);closed.fill(0);gS[s]=0;
  const tx=NODES[2*t],ty=NODES[2*t+1],H=[[0,s]];let it=0;
  const push=x=>{H.push(x);let i=H.length-1;while(i>0){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p;}};
  const pop=()=>{const top=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let a=2*i+1,b=a+1,m=i;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m;}}return top;};
  while(H.length&&it++<6000){const[,u]=pop();if(u===t)break;if(closed[u])continue;closed[u]=1;
    for(const o of ADJ[u]){const E=EDGES[o.e];if(!E.drive)continue;const v=o.dir>0?E.b:E.a,g=gS[u]+E.len;
      if(g<gS[v]){gS[v]=g;came[v]=u;cameE[v]=o.e;push([g+Math.hypot(NODES[2*v]-tx,NODES[2*v+1]-ty),v]);}}}
  if(came[t]<0&&s!==t)return null;
  const chain=[];let v=t;while(v!==s){chain.push(v);v=came[v];}chain.reverse();
  const way=[];let u=s;for(const v of chain){const E=EDGES[cameE[v]],dir=E.a===u?1:-1;for(let k=1;k<E.n;k++){const q=ep(E,dir,k);way.push(q[0],q[1]);}u=v;}
  return way;}

/* ---------- stato ---------- */
const SPAWN=(()=>{const n=nearestDriveNode(D.spawn[0]*U,D.spawn[1]*U);return{x:NODES[2*n],y:NODES[2*n+1],n};})();
const player={x:SPAWN.x,y:SPAWN.y,a:-Math.PI/2,hp:100,inCar:null,walk:0,hitCd:0,lastHurt:-99};
const cars=[],peds=[];
let wanted=0,lastCrime=-99,lastDecay=0,time=0,bustT=0,paused=true,started=false,spawnT=0;
const CARCOLS=['#d23c3c','#2f6fd6','#e8c13a','#3fae5a','#e9e6df','#2a2a2e','#8e44ad','#e67e22','#5fb7c9','#9a9a9a'];
const SHIRTS=['#c0392b','#2980b9','#27ae60','#8e44ad','#f39c12','#ecf0f1','#34495e','#d35400','#16a085','#7f8c8d'];
const HAIR=['#2b1d14','#4a3020','#111','#b08a4a','#888'];
function pickModel(){const r=Math.random();return r<.34?'panda':r<.64?'berlina':r<.76?'pickup':r<.87?'furgone':'ape';}
function makeCar(x,y,a,ai,color){return{x,y,a,vx:0,vy:0,sp:0,ai,police:ai==='police',model:ai==='police'?'carabinieri':(color?'panda':pickModel()),color:ai==='police'?'#16233f':(color||pick(CARCOLS)),
  acc:ai==='police'?520:(ai==='traffic'?300:440),max:ai==='police'?390:(ai==='traffic'?260:370),e:0,dir:1,k:1,stuck:0,rev:0,revSteer:1,path:null,pi:0,pathT:0};}
const CARPTS=[[21,9],[21,-9],[-21,9],[-21,-9],[21,0],[-21,0],[0,10],[0,-10]];
function carHits(x,y,a){const ca=Math.cos(a),sa=Math.sin(a);for(const p of CARPTS){if(carBlocked(x+p[0]*ca-p[1]*sa,y+p[0]*sa+p[1]*ca))return true;}return false;}
// auto di partenza
(()=>{const o=ADJ[SPAWN.n].find(o=>EDGES[o.e].drive);let x=SPAWN.x+40,y=SPAWN.y,a=0;
  if(o){const E=EDGES[o.e],q=ep(E,o.dir,1),dx=q[0]-SPAWN.x,dy=q[1]-SPAWN.y,l=Math.hypot(dx,dy)||1,t=Math.min(1,90/l);
    a=Math.atan2(dy,dx);x=SPAWN.x+dx*t-dy/l*E.w*0.25;y=SPAWN.y+dy*t+dx/l*E.w*0.25;}
  const c=makeCar(x,y,a,null,'#e8c13a');cars.push(c);
  for(const [ox,oy] of [[-Math.sin(a)*-34,Math.cos(a)*-34],[Math.sin(a)*-34,-Math.cos(a)*-34],[0,40],[0,-40]]){if(freeCircle(x+ox,y+oy,7)){player.x=SPAWN.x=x+ox;player.y=SPAWN.y=y+oy;break;}}
  player.x=SPAWN.x;player.y=SPAWN.y;})();

/* ---------- fisica auto ---------- */
function stepCar(c,inp,dt){curO=INT?null:c;stepCar2(c,inp,dt);curO=null;if(!INT)updLv(c);}
function stepCar2(c,inp,dt){
  let fx=Math.cos(c.a),fy=Math.sin(c.a),fs=c.vx*fx+c.vy*fy,lx=c.vx-fx*fs,ly=c.vy-fy*fs;const th=inp.throttle;
  if(th>0)fs+=(fs<-5?900:c.acc)*th*dt;else if(th<0)fs+=(fs>5?-900:-260)*(-th)*dt;else fs-=fs*1.2*dt;
  fs-=fs*0.25*dt;if(inp.hand)fs-=fs*1.5*dt;
  const parked=c!==player.inCar&&!c.ai;// auto lasciata o parcheggiata: freno a mano tirato
  const sl=INT?0:(hAt(c.x+fx*30,c.y+fy*30)-hAt(c.x-fx*30,c.y-fy*30))/6;if(parked){fs*=Math.exp(-8*dt);lx*=Math.exp(-8*dt);ly*=Math.exp(-8*dt);}else fs-=98*sl*3.4*dt;
  if(sl>0.02&&fs>0)fs=Math.min(fs,c.max*(1-clamp((sl-0.02)*2.6,0,0.55)));
  if(!INT&&(c===player.inCar||c.ai==='police')&&!onRoadAt(c.x,c.y)){const k=vegC(c.x,c.y);fs-=fs*(k===2?2.6:k===1?1.0:k===3?0:0.6)*dt;if(k===2)fs=Math.min(fs,150);}
  fs=clamp(fs,-130,c.max+90);
  const sf=Math.min(1,Math.abs(fs)/110)*Math.sign(fs),na=c.a+inp.steer*(inp.hand?3.6:2.7)*sf*dt;
  if(!carHits(c.x,c.y,na))c.a=na;
  fx=Math.cos(c.a);fy=Math.sin(c.a);const g=Math.exp(-(inp.hand?1.6:9)*dt);lx*=g;ly*=g;
  c.vx=fx*fs+lx;c.vy=fy*fs+ly;const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;
  if(!carHits(nx,ny,c.a)){c.x=nx;c.y=ny;}
  else if(!carHits(nx,c.y,c.a)){c.x=nx;c.vy*=-0.25;c.vx*=0.85;}
  else if(!carHits(c.x,ny,c.a)){c.y=ny;c.vx*=-0.25;c.vy*=0.85;}
  else{c.vx*=-0.3;c.vy*=-0.3;}
  c.sp=fs;}

/* ---------- IA traffico ---------- */
const CRUISE={motorway:180,trunk:170,primary:150,primary_link:110,secondary:145,secondary_link:110,tertiary:125,tertiary_link:100,unclassified:115,residential:95,living_street:70};
function canEnter(o){const E=EDGES[o.e];return E.drive&&(!E.ow||o.dir===1);}
function nextEdge(c){const E=EDGES[c.e],end=c.dir>0?E.b:E.a;const opts=ADJ[end].filter(o=>o.e!==c.e&&canEnter(o));
  if(!opts.length){c.dir=-c.dir;c.k=1;return;}const o=pick(opts);c.e=o.e;c.dir=o.dir;c.k=1;}
function trafficTarget(c){const E=EDGES[c.e],q=ep(E,c.dir,c.k),r=ep(E,c.dir,c.k-1);let dx=q[0]-r[0],dy=q[1]-r[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  const o=laneOff(E);return{tx:q[0]-dy*o,ty:q[1]+dx*o,dx,dy};}
// corsia del traffico: a destra sulle strade larghe; nelle vie strette (case vicine alla corsia) si va al centro, come dal vivo
function laneOff(E){if(E.ow)return 0;if(E.lane===undefined){const o=E.w*.25;E.lane=o;
  for(let k=1;k<E.n&&E.lane;k++){const x0=E.p[2*k-2],y0=E.p[2*k-1],x1=E.p[2*k],y1=E.p[2*k+1],l=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l,ny=(x1-x0)/l;
    for(let d=0;d<=l;d+=12)for(const s of[-1,1]){const x=x0+(x1-x0)*d/l+nx*s*(o+11),y=y0+(y1-y0)*d/l+ny*s*(o+11);if(solidAt(x,y,1)){E.lane=0;break;}}}}return E.lane;}
function aiTraffic(c){
  let t=trafficTarget(c);
  for(let g=0;g<4&&(Math.hypot(t.tx-c.x,t.ty-c.y)<34||(c.x-t.tx)*t.dx+(c.y-t.ty)*t.dy>0);g++){c.k++;if(c.k>=EDGES[c.e].n)nextEdge(c);t=trafficTarget(c);}
  const d=angDiff(Math.atan2(t.ty-c.y,t.tx-c.x),c.a);
  let target=CRUISE[EDGES[c.e].cls]||90;if(Math.abs(d)>0.45)target=Math.min(target,60);
  const fx=Math.cos(c.a),fy=Math.sin(c.a);
  const chk=o=>{if(lvClash(o,c))return;const rx=o.x-c.x,ry=o.y-c.y;if(Math.abs(rx)>100||Math.abs(ry)>100)return;const ah=rx*fx+ry*fy,side=Math.abs(-rx*fy+ry*fx);
    if(ah>0&&ah<90&&side<22)target=Math.min(target,ah<46?0:35);};
  for(const o of cars)if(o!==c)chk(o);if(!player.inCar)chk(player);for(const p of peds)if(p.state!=='dead')chk(p);
  const fs=c.vx*fx+c.vy*fy;
  return{throttle:fs<target?0.75:(fs>target+20?-0.7:0),steer:clamp(d*2.5,-1,1),hand:false};}
function aiPolice(c,dt){
  const tg=player.inCar||player,dx=tg.x-c.x,dy=tg.y-c.y,dist=Math.hypot(dx,dy),fs=c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a);
  if(wanted===0)return{throttle:0,steer:0,hand:true};
  if(c.rev>0){c.rev-=dt;return{throttle:-1,steer:c.revSteer,hand:false};}
  if(Math.abs(fs)<18&&dist>70){c.stuck+=dt;if(c.stuck>1){c.rev=0.8;c.stuck=0;c.revSteer=Math.random()<.5?-1:1;c.pathT=0;}}else c.stuck=0;
  let tx=tg.x,ty=tg.y;
  if(dist>320){c.pathT-=dt;
    if(c.pathT<=0||!c.path){c.pathT=1.5+Math.random()*0.5;c.path=astar(nearestDriveNode(c.x,c.y),nearestDriveNode(tg.x,tg.y));c.pi=0;
      if(c.path){let bi=0,bd=1e18;for(let i=0;i<Math.min(c.path.length,40);i+=2){const d=(c.path[i]-c.x)**2+(c.path[i+1]-c.y)**2;if(d<bd){bd=d;bi=i;}}c.pi=bi;}}
    if(c.path){while(c.pi<c.path.length-2&&Math.hypot(c.path[c.pi]-c.x,c.path[c.pi+1]-c.y)<55)c.pi+=2;
      if(c.pi<c.path.length){tx=c.path[c.pi];ty=c.path[c.pi+1];}}}
  const d=angDiff(Math.atan2(ty-c.y,tx-c.x),c.a);
  const slow=Math.abs(d)>0.9&&Math.abs(fs)>200;
  return{throttle:dist>70?(slow?-0.4:1):(fs>30?-1:0),steer:clamp(d*2.5,-1,1),hand:false};}

/* ---------- pedoni ---------- */
function makePed(x,y){const r=Math.random(),sh=pick(SHIRTS),hr=pick(HAIR);return{x,y,a:0,sp:20+Math.random()*14,state:'walk',walk:Math.random()*6,shirt:sh,hair:hr,fx:0,fy:0,t:0,seed:Math.random()*1000,e:-1,dir:1,k:1,side:Math.random()<.5?-1:1,
  hp:30,max:30,temper:r<.22?'rissoso':r<.6?'pauroso':'normale',cd:0,atk:0,hurt:0,wind:0,look:randomLook(hr,sh)};}
// aspetto a caso per la gente in giro: uomini e donne, tagli, vestiti, barba e occhiali
function randomLook(hr,sh){const r=Math.random,fem=r()<.5,MH=['rasato','corti','cresta','pelato','undercut','tirati','sfumati','ricci','afro','dreadlock','corti','sfumati'],FH=['lunghiLisci','lunghiMossi','coda','chignon','raccolti','caschetto','ricci','afro','lunghiLisci','coda'];
  return{sex:fem?'f':'m',skin:(r()*6)|0,hairHex:hr,hs:pick(fem?FH:MH),shirtHex:sh,top:pick(['maglietta','maglietta','maglietta','felpa','giubbotto','canotta',fem?'cappotto':'felpa']),
    pants:(r()*5)|0,bottom:fem&&r()<.35?'gonna':0,width:.92+r()*.16,h:.95+r()*.08,beard:!fem&&r()<.3?pick(['corta','curata']):0,glasses:r()<.12?1:0};}
function pedOff(E){return(E.cls==='footway'||E.cls==='pedestrian'||E.cls==='path')?E.w*0.3:E.w/2+9;}
// meta sul bordo della strada; se lì c'è una casa (OSM le fa sporgere nelle vie strette) si stringe verso il centro della carreggiata.
// La meta si ricalcola solo quando cambia il tratto (p.tk)
function pedTarget(p){const key=p.e*4096+p.k*2+(p.dir>0)+(p.side>0)*2048;if(p.tk===key)return p.tg;
  const E=EDGES[p.e],q=ep(E,p.dir,p.k),r=ep(E,p.dir,p.k-1);let dx=q[0]-r[0],dy=q[1]-r[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  const o=pedOff(E)*p.side;let t=null;for(const f of[1,.7,.45,.2]){const x=q[0]-dy*o*f,y=q[1]+dx*o*f;if(!solidAt(x,y)){t=[x,y];break;}}
  p.tk=key;return p.tg=t||[q[0],q[1]];}
// un pedone è dentro una casa (fuori dalla carreggiata, dai portici e dai passaggi): per il disegno e per lo smoke test
// sopra i tetti solo dove si vede il passaggio (scale e vicoli che tagliano le case, ridisegnati sopra); dentro il contorno di una casa, sotto
function pedOnTop(p){const c=bgrid[Math.floor(p.y/BCS)*BGW+Math.floor(p.x/BCS)];let roof=0;
  for(const f of c){const b=f.bb;if(!f.hard&&p.x>=b[0]&&p.x<=b[2]&&p.y>=b[1]&&p.y<=b[3]&&pip(f.p,p.x,p.y)){roof=1;break;}}
  if(!roof)return true;const w=pedAt(p.x,p.y);return !!(w&&w.cut);}
const pedHouseAt=(x,y)=>solidAt(x,y)&&!SOLID_HARD&&!driveCore(x,y),pedInHouse=p=>pedHouseAt(p.x,p.y);
function pedNext(p){const E=EDGES[p.e],end=p.dir>0?E.b:E.a;const opts=ADJ[end].filter(o=>o.e!==p.e&&EDGES[o.e].ped);
  if(!opts.length||Math.random()<0.08){p.dir=-p.dir;p.k=1;p.side=-p.side;return;}const o=pick(opts);p.e=o.e;p.dir=o.dir;p.k=1;}
function scare(p,sx,sy){const dx=p.x-sx,dy=p.y-sy,l=Math.hypot(dx,dy)||1;p.state='flee';p.t=2.5;p.fx=dx/l;p.fy=dy/l;}
function updatePed(p,dt){
  if(p.state==='dead'){p.t-=dt;return;}
  p.hurt=Math.max(0,(p.hurt||0)-dt);if(pedSpecial(p,dt))return;
  if(p.state==='hang'){p.a=p.ha+Math.sin(time*1.3+p.seed)*.35;return;}// fermi a chiacchierare in gruppo
  if(p.state==='flee'||p.e<0){p.t-=dt;if(p.t<=0&&p.e>=0)p.state='walk';
    const nx=p.x+p.fx*95*dt,ny=p.y+p.fy*95*dt;if(!solidAt(nx,ny)&&!brBlk(p,nx,ny,5)){p.x=nx;p.y=ny;}else{const t=p.fx;p.fx=-p.fy;p.fy=t;}
    p.a=Math.atan2(p.fy,p.fx);p.walk+=dt*14;return;}
  let [tx,ty]=pedTarget(p);
  if(Math.hypot(tx-p.x,ty-p.y)<6){p.k++;if(p.k>=EDGES[p.e].n)pedNext(p);[tx,ty]=pedTarget(p);}
  let dx=tx-p.x,dy=ty-p.y,l=Math.hypot(dx,dy)||1;
  // il passo entrerebbe in una casa (angolo di una via storta): punta alla mezzeria un po' più avanti, che resta libera
  if(pedHouseAt(p.x+dx/l*p.sp*dt*3,p.y+dy/l*p.sp*dt*3)){const E=EDGES[p.e],q=ep(E,p.dir,p.k),r=ep(E,p.dir,p.k-1),sx=q[0]-r[0],sy=q[1]-r[1],L2=sx*sx+sy*sy||1,
    u=clamp(((p.x-r[0])*sx+(p.y-r[1])*sy)/L2+12/Math.sqrt(L2),0,1);dx=r[0]+sx*u-p.x;dy=r[1]+sy*u-p.y;l=Math.hypot(dx,dy)||1;}
  let nx=p.x+dx/l*p.sp*dt,ny=p.y+dy/l*p.sp*dt;
  if(pedHouseAt(nx,ny)&&!pedHouseAt(p.x,p.y)){// ancora dentro: dritto verso la mezzeria, o fermo
    const E=EDGES[p.e],q=ep(E,p.dir,p.k),r=ep(E,p.dir,p.k-1),sx=q[0]-r[0],sy=q[1]-r[1],u=clamp(((p.x-r[0])*sx+(p.y-r[1])*sy)/(sx*sx+sy*sy||1),0,1);
    dx=r[0]+sx*u-p.x;dy=r[1]+sy*u-p.y;l=Math.hypot(dx,dy)||1;nx=p.x+dx/l*p.sp*dt;ny=p.y+dy/l*p.sp*dt;if(pedHouseAt(nx,ny)){nx=p.x;ny=p.y;p.dir=-p.dir;p.k=E.n-p.k;p.side=-p.side;}}// chiuso: torna indietro
  p.x=nx;p.y=ny;p.a=Math.atan2(dy,dx);p.walk+=dt*p.sp*0.3;}

/* ---------- spawn ---------- */
function edgePointsNear(x,y,minD,maxD,filter){
  const cx=Math.floor(x/CS),cy=Math.floor(y/CS),R=Math.ceil(maxD/CS),seen=new Set(),out=[];
  for(let yy=cy-R;yy<=cy+R;yy++)for(let xx=cx-R;xx<=cx+R;xx++)for(const ei of egrid[gi(xx,yy)]){if(seen.has(ei))continue;seen.add(ei);
    const E=EDGES[ei];if(!filter(E))continue;for(let k=1;k<E.n;k++){const d=Math.hypot(E.p[2*k]-x,E.p[2*k+1]-y);if(d>=minD&&d<=maxD)out.push([ei,k]);}}
  return out;}
function spawnCar(ai,minD,maxD){const pts=edgePointsNear(player.x,player.y,minD,maxD,E=>E.drive&&E.cls!=='living_street');
  for(let t=0;t<12&&pts.length;t++){const [ei,k]=pick(pts),E=EDGES[ei];let dir=E.ow?1:(Math.random()<.5?1:-1);
    const kk=dir>0?k:E.n-k;if(kk<1||kk>=E.n)continue;const c=makeCar(0,0,0,ai,ai==='police'?'#f2f2f2':null);c.e=ei;c.dir=dir;c.k=kk;
    const r=ep(E,dir,kk-1),q=ep(E,dir,kk),dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1,o=E.ow?0:E.w*0.25;
    c.x=r[0]+dx*0.5-dy/l*o;c.y=r[1]+dy*0.5+dx/l*o;c.a=Math.atan2(dy,dx);
    if(carHits(c.x,c.y,c.a)||cars.some(o=>Math.hypot(o.x-c.x,o.y-c.y)<80))continue;cars.push(c);return;}}
function spawnPed(){const pts=edgePointsNear(player.x,player.y,450,1100,E=>E.ped);
  for(let t=0;t<8&&pts.length;t++){const [ei,k]=pick(pts),p=makePed(0,0);p.e=ei;p.dir=Math.random()<.5?1:-1;p.k=p.dir>0?k:EDGES[ei].n-k;
    if(p.k<1||p.k>=EDGES[ei].n)continue;const E=EDGES[ei],r=ep(E,p.dir,p.k-1);const q=ep(E,p.dir,p.k);const dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1,o=pedOff(E)*p.side;
    p.x=r[0]-dy/l*o;p.y=r[1]+dx/l*o;if(solidAt(p.x,p.y)){p.x=r[0];p.y=r[1];if(pedInHouse(p))continue;}peds.push(p);return;}}
function manageSpawns(){
  for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(c===player.inCar||c.keep)continue;const d=Math.hypot(c.x-player.x,c.y-player.y);
    if(d>2600||(c.ai==='police'&&wanted===0&&d>700))cars.splice(i,1);}
  for(let i=peds.length-1;i>=0;i--){const p=peds[i];if(Math.hypot(p.x-player.x,p.y-player.y)>1500||(p.state==='dead'&&p.t<=0))peds.splice(i,1);}
  if(cars.filter(c=>c.ai==='traffic').length<12)spawnCar('traffic',900,1900);
  if(wanted>0&&cars.filter(c=>c.ai==='police').length<Math.min(4,wanted))spawnCar('police',700,1500);
  for(let k=0;k<3&&peds.filter(p=>p.state!=='dead').length<34;k++)spawnPed();
  spawnAnimals();}

/* ---------- input ---------- */
const keys=new Set();
addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='KeyE'||e.code==='Enter'){toggleCar();e.preventDefault();}if(e.code==='KeyM')toggleBig();
  if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();});
addEventListener('keyup',e=>keys.delete(e.code));
const kd=(...c)=>c.some(k=>keys.has(k));
const joy={id:null,bx:0,by:0,x:0,y:0,mag:0};let handBtn=false;
const jz=document.getElementById('joyzone'),jb=document.getElementById('joybase'),jk=document.getElementById('joyknob');
jz.addEventListener('pointerdown',e=>{if(joy.id!==null)return;joy.id=e.pointerId;jz.setPointerCapture(e.pointerId);joy.bx=e.clientX;joy.by=e.clientY;joy.x=joy.y=joy.mag=0;
  jb.style.left=joy.bx+'px';jb.style.top=joy.by+'px';jb.style.display='block';jk.style.transform='translate(0,0)';});
jz.addEventListener('pointermove',e=>{if(e.pointerId!==joy.id)return;let dx=e.clientX-joy.bx,dy=e.clientY-joy.by;const l=Math.hypot(dx,dy),m=55;
  if(l>m){dx*=m/l;dy*=m/l;}joy.x=dx/m;joy.y=dy/m;joy.mag=Math.min(1,l/m);jk.style.transform=`translate(${dx}px,${dy}px)`;});
const joyEnd=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=joy.mag=0;jb.style.display='none';};
jz.addEventListener('pointerup',joyEnd);jz.addEventListener('pointercancel',joyEnd);
const bCar=document.getElementById('btnCar'),bHand=document.getElementById('btnHand');
bCar.addEventListener('pointerdown',e=>{e.preventDefault();toggleCar();});
bHand.addEventListener('pointerdown',e=>{e.preventDefault();handBtn=true;bHand.setPointerCapture(e.pointerId);});
['pointerup','pointercancel'].forEach(t=>bHand.addEventListener(t,()=>handBtn=false));
if(matchMedia('(pointer:coarse)').matches||'ontouchstart' in window)document.body.classList.add('touch');
function playerCarInput(c){const hand=kd('Space')||handBtn;
  const ku=kd('KeyW','ArrowUp'),kdn=kd('KeyS','ArrowDown'),kl=kd('KeyA','ArrowLeft'),kr=kd('KeyD','ArrowRight');
  if(ku||kdn||kl||kr)return{throttle:(ku?1:0)-(kdn?1:0),steer:(kr?1:0)-(kl?1:0),hand};
  if(joy.mag>0.25){const ta=Math.atan2(joy.y,joy.x),d=angDiff(ta,c.a);
    if(Math.abs(d)<2.2)return{throttle:joy.mag,steer:clamp(d*2.2,-1,1),hand};
    const d2=angDiff(ta,c.a+Math.PI);return{throttle:-joy.mag,steer:-clamp(d2*2.2,-1,1),hand};}
  return{throttle:0,steer:0,hand};}

/* ---------- azioni ---------- */
function nearestCar(){let best=null,bd=60;for(const c of cars){const d=Math.hypot(c.x-player.x,c.y-player.y);if(d<bd){bd=d;best=c;}}return best;}
function toggleCar(){if(paused||dlgOpen)return;
  if(INT&&INT.garage){if(player.inCar){const c=player.inCar,ca=Math.cos(c.a),sa=Math.sin(c.a);INT.cars.push(c);
      for(const [ox,oy] of [[sa*30,-ca*30],[-sa*30,ca*30],[-ca*36,-sa*36],[ca*36,sa*36]])if(intFree(c.x+ox,c.y+oy,7)){player.x=c.x+ox;player.y=c.y+oy;break;}
      player.inCar=null;document.body.classList.remove('incar');return;}
    let best=null,bd=60;for(const c of INT.cars){const d=Math.hypot(c.x-player.x,c.y-player.y);if(d<bd){bd=d;best=c;}}
    if(best){INT.cars.splice(INT.cars.indexOf(best),1);best.ai=null;player.inCar=best;document.body.classList.add('incar');}return;}
  if(INT){const s=nearService();if(s)useService(s);return;}
  {const d=nearDoor();if(d){enterDoor(d);return;}}
  if(player.inCar){const c=player.inCar,ca=Math.cos(c.a),sa=Math.sin(c.a);
    for(const [ox,oy] of [[sa*30,-ca*30],[-sa*30,ca*30],[-ca*36,-sa*36],[ca*36,sa*36]]){if(freeCircle(c.x+ox,c.y+oy,7)){player.x=c.x+ox;player.y=c.y+oy;break;}}
    player.inCar=null;document.body.classList.remove('incar');return;}
  const c=nearestCar();if(!c)return;
  if(c.ai){const p=makePed(c.x,c.y);scare(p,player.x,player.y);p.t=4;peds.push(p);
    if(c.ai==='police')crime(2);else if(cars.some(o=>o.ai==='police'&&Math.hypot(o.x-player.x,o.y-player.y)<600))crime(1);}
  c.ai=null;c.acc=440;c.max=c.police?400:370;player.inCar=c;document.body.classList.add('incar');}
function crime(n){wanted=Math.min(5,wanted+n);lastCrime=time;lastDecay=time;}
function stepFoot(dt){curO=INT?null:player;stepFoot2(dt);curO=null;if(!INT)updLv(player);}
function stepFoot2(dt){
  let jx=(kd('KeyD','ArrowRight')?1:0)-(kd('KeyA','ArrowLeft')?1:0),jy=(kd('KeyS','ArrowDown')?1:0)-(kd('KeyW','ArrowUp')?1:0);
  let m=Math.hypot(jx,jy);if(m>0){jx/=m;jy/=m;m=1;}if(joy.mag>0.15){jx=joy.x/(joy.mag||1);jy=joy.y/(joy.mag||1);m=joy.mag;}
  if(m>0){const slp=INT?0:(hAt(player.x+jx*20,player.y+jy*20)-hAt(player.x-jx*20,player.y-jy*20))/4,_s=(player.slp=slp,player.run=m),sp=95*m*clamp(1-slp*2.6,1-PENDENZA.piedi,1+PENDENZA.giu)*(INT?1:forestAt(player.x,player.y)?0.78:vegC(player.x,player.y)===2?0.85:1),nx=player.x+jx*sp*dt,ny=player.y+jy*sp*dt;if(freeCircle(nx,player.y,7)&&(INT||!trunkHit(nx,player.y,6)))player.x=nx;if(freeCircle(player.x,ny,7)&&(INT||!trunkHit(player.x,ny,6)))player.y=ny;
    player.a=Math.atan2(jy,jx);player.walk+=dt*sp*0.25;}
  for(const c of cars){const dx=player.x-c.x,dy=player.y-c.y,d=Math.hypot(dx,dy);if(d<22&&d>0.1&&!lvClash(player,c)){const nx=c.x+dx/d*22,ny=c.y+dy/d*22;if(freeCircle(nx,ny,7)){player.x=nx;player.y=ny;}}}}
function collisions(){
  for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,R=30;
    if(d2<R*R&&d2>0.01&&!lvClash(a,b)){const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=(R-d)/2;
      if(!carHits(a.x-nx*ov,a.y-ny*ov,a.a)){a.x-=nx*ov;a.y-=ny*ov;}if(!carHits(b.x+nx*ov,b.y+ny*ov,b.a)){b.x+=nx*ov;b.y+=ny*ov;}
      const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const jj=-1.3*rv/2;a.vx-=jj*nx;a.vy-=jj*ny;b.vx+=jj*nx;b.vy+=jj*ny;
        if(-rv>140&&((a===player.inCar&&b.ai==='police')||(b===player.inCar&&a.ai==='police')))crime(1);}}}
  for(const c of cars){const s=Math.hypot(c.vx,c.vy);if(s<65)continue;
    for(const p of peds){if(p.state==='dead'||lvClash(p,c))continue;const d=Math.hypot(p.x-c.x,p.y-c.y);
      if(d<22&&p.state!=='ko'){p.hp-=s*0.22;p.hurt=.3;if(p.hp<=0||s>260){p.state='dead';p.t=30;p.a=Math.random()*6.28;sfx('down');}else{p.state='ko';p.t=6+Math.random()*4;p.a=Math.random()*6.28;sfx('hit');}if(c===player.inCar)crime(1);}
      else if(d<130&&(p.state==='walk'||p.state==='flee')){const hx=Math.cos(c.a),hy=Math.sin(c.a),rx=p.x-c.x,ry=p.y-c.y,ah=rx*hx+ry*hy,lat=-rx*hy+ry*hx;
        if(ah>0&&Math.abs(lat)<34){const sg=lat>=0?1:-1;p.state='flee';p.t=.7;p.fx=-hy*sg;p.fy=hx*sg;if(s>200&&Math.random()<.02)sfx('grunt');}}}
    if(!player.inCar&&player.hitCd<=0&&Math.hypot(player.x-c.x,player.y-c.y)<25&&!lvClash(player,c)){player.hp-=s*0.09;player.hitCd=0.6;player.lastHurt=time;
      const dx=player.x-c.x,dy=player.y-c.y,d=Math.hypot(dx,dy)||1;if(freeCircle(player.x+dx/d*26,player.y+dy/d*26,7)){player.x+=dx/d*26;player.y+=dy/d*26;}}}}

/* ---------- game over ---------- */
const msgEl=document.getElementById('msg'),msgText=document.getElementById('msgtext');
function gameOver(text){paused=true;msgText.textContent=text;msgEl.style.display='flex';
  setTimeout(()=>{msgEl.style.display='none';if(player.inCar){player.inCar=null;document.body.classList.remove('incar');}
    giveMoney(-Math.round((player.money||0)*(text==='ARRESTATO'?0.15:0.1)),text==='ARRESTATO'?'Cauzione':'Spese mediche');const sp=storyRespawn();player.x=sp.x;player.y=sp.y;player.hp=100;wanted=0;bustT=0;for(let i=cars.length-1;i>=0;i--)if(cars[i].ai==='police')cars.splice(i,1);
    afterRespawn(text);cam.x=player.x;cam.y=player.y;paused=false;},2300);}

/* ---------- zone e vie ---------- */
const DIST=D.D.map(d=>({t:d[0],x:d[1]*U,y:d[2]*U,r:d[3]*PXM}));
const DRAD={'OZIERI':14000,'SAN NICOLA':6500,'CHILIVANI':8000};
const NICE={'OZIERI':'Ozieri','SAN NICOLA':'San Nicola','CHILIVANI':'Chilivani'};
function districtAt(x,y){let b=null,bd=1e18;for(const d of DIST){const q=Math.hypot(x-d.x,y-d.y);if(q<d.r&&q<bd){bd=q;b=d;}}return b?b.t.charAt(0)+b.t.slice(1).toLowerCase().replace('s.n.','San Nicolò').replace('nughedu','Nughedu'):'Campagna';}
function streetAt(x,y){let best='',bd=160*160;const c=grid[gi(Math.floor(x/CS),Math.floor(y/CS))];
  for(const f of c){if(f.L!==2||!f.name)continue;const p=f.p;for(let i=2;i<p.length;i+=2){const d=segD2(x,y,p[i-2],p[i-1],p[i],p[i+1]);if(d<bd){bd=d;best=f.name;}}}return best;}

/* ---------- update ---------- */
const cam={x:SPAWN.x,y:SPAWN.y,z:1};let curAlt=0,W=0,H=0,DPR=1,baseZ=1,curDistrict='',curStreet='',infoT=0;
function update(dt){
  demoTick(dt);
  if(INT){updateInterior(dt);return;}
  time+=dt;player.hitCd-=dt;
  if(player.inCar&&player.inCar.heli)heliStep(dt);
  else if(player.inCar&&player.inCar.plane)planeStep(dt);
  else if(player.inCar){const c=player.inCar;stepCar(c,playerCarInput(c),dt);player.x=c.x;player.y=c.y;player.a=c.a;player.lv=c.lv;player.br=c.br;}else stepFoot(dt);
  for(const c of cars){if(c===player.inCar)continue;const inp=c.ai==='traffic'?aiTraffic(c):c.ai==='police'?aiPolice(c,dt):c.ai==='goon'?aiGoon(c,dt):{throttle:0,steer:0,hand:true};stepCar(c,inp,dt);}
  collisions();for(const p of peds){updatePed(p,dt);updLv(p);}updateAnimals(dt);
  if(wanted>0&&time-lastCrime>16&&time-lastDecay>7){wanted--;lastDecay=time;}
  if(time-player.lastHurt>5)player.hp=Math.min(100,player.hp+3*dt);
  spawnT-=dt;if(spawnT<=0){spawnT=0.4;manageSpawns();}
  let near=false;for(const c of cars){if(c.ai!=='police'||lvClash(c,player))continue;const d=Math.hypot(c.x-player.x,c.y-player.y);
    if(!player.inCar&&d<46)near=true;if(player.inCar&&d<62&&Math.hypot(player.inCar.vx,player.inCar.vy)<30)near=true;}
  if(near&&wanted>0&&!(player.inCar&&(player.inCar.heli||player.inCar.plane))){bustT+=dt;if(bustT>(player.inCar?1.3:0.5))return gameOver('ARRESTATO');}else bustT=Math.max(0,bustT-dt);
  storyUpdate(dt);
  if(player.hp<=0)return gameOver('FATTO FUORI');
  const tg=player.inCar||player,sp=player.inCar?Math.hypot(tg.vx,tg.vy):0,lx=player.inCar?tg.vx*0.4:0,ly=player.inCar?tg.vy*0.4:0,k=Math.min(1,dt*4.5);
  // in salita: la camera guarda un po' verso l'alto e si inclina appena; il personaggio si china e, se corre a lungo, ha il fiatone
  {const air=player.inCar&&(player.inCar.heli||player.inCar.plane)&&player.inCar.alt>.05,gx=air?0:(hAt(tg.x+60,tg.y)-hAt(tg.x-60,tg.y))/12,gy=air?0:(hAt(tg.x,tg.y+60)-hAt(tg.x,tg.y-60))/12,gs=Math.hypot(gx,gy),q=Math.min(1,dt*1.5);
    CAMT.k+=(Math.min(.05,gs*.35)*PENDENZA.camera-CAMT.k)*q;if(gs>.01)CAMT.a=Math.atan2(gy,gx);const off=Math.min(45,gs*380)*PENDENZA.camera;CAMT.ox+=((gs>.01?gx/gs*off:0)-CAMT.ox)*q;CAMT.oy+=((gs>.01?gy/gs*off:0)-CAMT.oy)*q;
    const up=!player.inCar&&(player.run||0)>.05?Math.max(0,player.slp||0):0;player.lean=(player.lean||0)+(clamp(up*7,0,1)-(player.lean||0))*Math.min(1,dt*4);
    player.fiato=(player.run||0)>.8&&up>.06?Math.min(12,(player.fiato||0)+dt):Math.max(0,(player.fiato||0)-dt*.6);player.run=0;}
  cam.x+=(tg.x+lx+CAMT.ox-cam.x)*k;cam.y+=(tg.y+ly+CAMT.oy-cam.y)*k;
  const zt=baseZ*userZoom*(player.inCar?(player.inCar.plane?1.05-0.62*player.inCar.alt:player.inCar.heli?1.05-0.42*player.inCar.alt:1.05-0.4*Math.min(1,sp/370)):1.75);cam.z+=(zt-cam.z)*Math.min(1,dt*1.8);
  infoT-=dt;if(infoT<=0){infoT=0.4;const dn=districtAt(player.x,player.y);if(dn!==curDistrict){curDistrict=dn;showDistrict(dn);}curStreet=streetAt(player.x,player.y);curAlt=Math.round(hAt(player.x,player.y));}}

/* ---------- render ---------- */
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
function noiseCanvas(cols,size,dots,big){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.fillStyle=cols[0];x.fillRect(0,0,size,size);
  for(let i=0;i<dots;i++){x.fillStyle=cols[1+(i%(cols.length-1))];x.globalAlpha=0.3+Math.random()*0.4;const r=(big||2)*(0.5+Math.random());x.beginPath();x.arc(Math.random()*size,Math.random()*size,r,0,6.283);x.fill();}return c;}
const PAT={ground:ctx.createPattern(noiseCanvas(['#a39f5e','#8f8e50','#b6ab67','#7e8a48','#c2b274'],256,1400,3),'repeat'),
  urban:ctx.createPattern(noiseCanvas(['#b3ad9a','#a7a18e','#bdb7a5'],128,300,2),'repeat'),
  wood:ctx.createPattern((()=>{const c=noiseCanvas(['#3d6a33','#335c2b'],160,20,4),x=c.getContext('2d');for(let i=0;i<9;i++){const px=(i%3)*55+h2(i,1)*20,py=((i/3)|0)*55+h2(i,2)*20;
    x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(px+5,py+6,24,0,6.283);x.fill();x.fillStyle='#2f5e2a';x.beginPath();x.arc(px,py,24,0,6.283);x.fill();
    x.fillStyle='#467f3a';x.beginPath();x.arc(px-7,py-7,11,0,6.283);x.fill();}return c;})(),'repeat'),
  scrub:ctx.createPattern((()=>{const c=noiseCanvas(['#76803f','#6a7437'],128,30,3),x=c.getContext('2d');for(let i=0;i<14;i++){const px=h2(i,9)*128,py=h2(9,i)*128,r=7+h2(i,i)*8;
    x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.arc(px+3,py+4,r,0,6.283);x.fill();x.fillStyle='#4f6a2c';x.beginPath();x.arc(px,py,r,0,6.283);x.fill();}return c;})(),'repeat'),
  water:ctx.createPattern((()=>{const c=document.createElement('canvas');c.width=c.height=192;const x=c.getContext('2d');x.lineCap='round';
    for(let i=0;i<70;i++){const px=h2(i,41)*192,py=h2(41,i)*192,l=8+h2(i,7)*22;x.strokeStyle=i%3?'rgba(190,225,245,.22)':'rgba(20,60,90,.18)';x.lineWidth=1.6;
      for(const o of [-192,0,192]){x.beginPath();x.moveTo(px+o,py);x.quadraticCurveTo(px+o+l/2,py-2,px+o+l,py);x.stroke();}}return c;})(),'repeat'),
  farm:ctx.createPattern((()=>{const c=noiseCanvas(['#b8a660','#a99854'],64,60,2),x=c.getContext('2d');x.globalAlpha=.25;x.fillStyle='#7e7038';for(let i=0;i<64;i+=16)x.fillRect(0,i,64,5);return c;})(),'repeat')};
function shade(hex,a){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const f=a<0?0:255,k=Math.abs(a);
  r=Math.round(r+(f-r)*k);g=Math.round(g+(f-g)*k);b=Math.round(b+(f-b)*k);return`rgb(${r},${g},${b})`;}
function tilePat(base){const c=document.createElement('canvas');c.width=36;c.height=16;const x=c.getContext('2d');
  x.fillStyle=shade(base,-0.32);x.fillRect(0,0,36,16);
  for(let r=0;r<2;r++){const oy=r*8,ox=r?6:0;for(let i=-1;i<4;i++){const tx=ox+i*12;
    const g=x.createLinearGradient(tx+1,0,tx+11,0);g.addColorStop(0,shade(base,-0.18));g.addColorStop(.45,shade(base,0.14));g.addColorStop(1,shade(base,-0.22));
    x.fillStyle=g;x.fillRect(tx+1,oy,10,7);x.fillStyle=shade(base,-0.4);x.fillRect(tx+1,oy+6,10,1.2);
    x.fillStyle='rgba(0,0,0,'+(0.05+((i*7+r*3)%5)*0.03)+')';x.fillRect(tx+1,oy,10,7);}}
  return ctx.createPattern(c,'repeat');}
const ROOFPAT=[...ROOFS,'#c79a72'].map(tilePat);
function areaFill(t){return t===10?PAT.scrub:t===2?PAT.wood:t===3?PAT.farm:t===9?PAT.urban:AREA_COL[t];}
const treeCache=new Map();const REALT=new Map();for(let i=0;i<D.T.length;i+=2){const x=D.T[i]*U,y=D.T[i+1]*U,k=gi(Math.floor(x/CS),Math.floor(y/CS));if(!REALT.has(k))REALT.set(k,[]);REALT.get(k).push([x,y,30+h2(i,3)*16]);}
function cellTrees(ci,cx,cy){if(treeCache.has(ci))return treeCache.get(ci);const out=[];const fs=grid[ci];
  if(cx>=0&&cy>=0&&!fs.some(f=>f.L===4||(f.L===0&&f.t!==3&&f.t!==2))){const n=(h2(cx,cy)*7)|0;
    for(let i=0;i<n;i++){const x=cx*CS+h2(cx*7+i,cy)*CS,y=cy*CS+h2(cx,cy*7+i)*CS;
      let ok=true;for(const f of fs){if(f.L!==2&&f.L!==3&&f.L!==1)continue;const p=f.p,lim=((f.w||40)/2+60)**2;for(let k=2;k<p.length;k+=2)if(segD2(x,y,p[k-2],p[k-1],p[k],p[k+1])<lim){ok=false;break;}if(!ok)break;}
      if(ok)out.push([x,y,26+h2(i,cx+cy)*22]);}}
  if(REALT.has(ci))out.push(...REALT.get(ci));treeCache.set(ci,out);return out;}
/* ---------- aree disegnate come sono: campi, parcheggi, piscine, cimiteri, piazze, giardini ----------
   Ogni area ha una sua immagine (in cache, ritagliata sul poligono) disegnata nel sistema dell'area: u lungo, v largo, origine al centro. */
const AREA_SPR=new Map(),SPR_M=24;
// pavimenti delle piazze (si sceglie nell'editor): colore e lato della lastra
const PAVIMENTI={lastre:['#c4b9a4',15],cotto:['#b8714e',8],porfido:['#7d766d',5],asfalto:['#4a4c51',40],ghiaia:['#b3ad9a',4],granito:['#a9a8a3',22],erba:['#86aa55',30]};
function areaKind(f){if(f.t===5)return f.sp||'campo';if(f.t===6)return'parcheggio';if(f.t===8)return'piscina';if(f.t===7)return'cimitero';if(f.t===13)return'piazza';
  if(f.t===1&&f.area>12000&&f.hw>70)return'giardino';return null;}
function areaSprite(f){let s=AREA_SPR.get(f.id);if(s!==undefined){AREA_SPR.delete(f.id);AREA_SPR.set(f.id,s);return s;}
  const kind=areaKind(f),L=2*f.hl,Wd=2*f.hw,K=Math.min(1,1100/(L+2*SPR_M)),c=document.createElement('canvas');
  c.width=Math.ceil((L+2*SPR_M)*K);c.height=Math.ceil((Wd+2*SPR_M)*K);const g=c.getContext('2d');
  g.setTransform(K,0,0,K,(f.hl+SPR_M)*K,(f.hw+SPR_M)*K);g.rotate(-f.ang);g.translate(-f.cx,-f.cy);g.clip(f.P);g.translate(f.cx,f.cy);g.rotate(f.ang);
  const R=rnd(f.id*13+7);PAINT[kind](g,L,Wd,R,f);s={c,kind};AREA_SPR.set(f.id,s);while(AREA_SPR.size>14)AREA_SPR.delete(AREA_SPR.keys().next().value);return s;}
let sprMade=0;// al massimo due immagini nuove per frame, per non scattare
function drawArea(f){if(f.kind===undefined){Object.assign(f,obbOf(f.p));f.kind=areaKind(f);}if(!f.kind)return false;
  if(!AREA_SPR.has(f.id)){if(sprMade>=2){ctx.fillStyle=areaFill(f.t);ctx.fill(f.P);return true;}sprMade++;}
  const s=areaSprite(f);ctx.save();ctx.translate(f.cx,f.cy);ctx.rotate(f.ang);ctx.imageSmoothingEnabled=true;
  ctx.drawImage(s.c,-f.hl-SPR_M,-f.hw-SPR_M,2*(f.hl+SPR_M),2*(f.hw+SPR_M));ctx.restore();return true;}
const LW='rgba(255,255,255,.88)';
function lineRect(g,x,y,w,h,lw){g.strokeStyle=LW;g.lineWidth=lw||2.5;g.strokeRect(x,y,w,h);}
function circ(g,x,y,r,fill){g.beginPath();g.arc(x,y,r,0,6.283);if(fill)g.fill();else g.stroke();}
function net(g,x0,y0,x1,y1){// rete vista dall'alto: fascia scura con trama e paletti
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=5;g.beginPath();g.moveTo(x0+3,y0+4);g.lineTo(x1+3,y1+4);g.stroke();
  g.strokeStyle='#e9e9e9';g.lineWidth=2.2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.fillStyle='#555';circ(g,x0,y0,2.6,1);circ(g,x1,y1,2.6,1);}
function goal(g,x,y,dir,gw,depth){// porta con rete: dir = verso l'esterno del campo (+1/-1 su u)
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(dir>0?x+3:x-depth+3,y-gw/2+4,depth,gw);
  g.fillStyle='rgba(235,235,235,.35)';g.fillRect(dir>0?x:x-depth,y-gw/2,depth,gw);
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.8;for(let k=-gw/2;k<=gw/2;k+=4){g.beginPath();g.moveTo(x,y+k);g.lineTo(x+dir*depth,y+k);g.stroke();}
  for(let k=0;k<=depth;k+=4){g.beginPath();g.moveTo(x+dir*k,y-gw/2);g.lineTo(x+dir*k,y+gw/2);g.stroke();}
  g.strokeStyle='#fff';g.lineWidth=2.6;g.beginPath();g.moveTo(x,y-gw/2);g.lineTo(x+dir*depth,y-gw/2);g.lineTo(x+dir*depth,y+gw/2);g.lineTo(x,y+gw/2);g.stroke();}
function grassStripes(g,L,W,n,c1,c2){g.fillStyle=c1;g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);g.fillStyle=c2;const st=L/n;for(let i=0;i<n;i+=2)g.fillRect(-L/2+i*st,-W/2-SPR_M,st,W+2*SPR_M);}
function soccer(g,L,W){const ins=L>300?15:6,fl=L-2*ins,fw=W-2*ins,sx=fl/1050,sy=fw/680,sr=Math.min(sx,sy),x0=-fl/2,x1=fl/2;
  grassStripes(g,L,W,Math.max(6,Math.round(fl/90)),'#4e9a3d','#5aa748');
  lineRect(g,x0,-fw/2,fl,fw);g.beginPath();g.moveTo(0,-fw/2);g.lineTo(0,fw/2);g.stroke();circ(g,0,0,91.5*sr);g.fillStyle=LW;circ(g,0,0,3,1);
  const pd=165*sx,pw=Math.min(403*sy,fw*.72),gd=55*sx,gw2=Math.min(183*sy,pw*.55),ps=110*sx,ar=91.5*sr,gw=Math.max(30,73.2*sy);
  for(const s of[-1,1]){const xe=s*fl/2;g.strokeRect(s>0?xe-pd:xe,-pw/2,pd,pw);g.strokeRect(s>0?xe-gd:xe,-gw2/2,gd,gw2);circ(g,xe-s*ps,0,3,1);
    const k=(pd-ps)/ar;if(k<1){const a=Math.acos(k);g.beginPath();if(s>0)g.arc(xe-ps,0,ar,Math.PI-a,Math.PI+a);else g.arc(xe+ps,0,ar,-a,a);g.stroke();}
    for(const t of[-1,1]){g.beginPath();g.arc(xe,t*fw/2,10*sr,s>0?(t>0?Math.PI:Math.PI/2):(t>0?-Math.PI/2:0),s>0?(t>0?Math.PI*1.5:Math.PI):(t>0?0:Math.PI/2));g.stroke();}
    goal(g,xe,0,s,gw,Math.max(10,20*sr));}}
function court(g,L,W,cw,ch,surf,out,draw){// campi piccoli: uno o più affiancati
  g.fillStyle=out;g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);
  const s=Math.min(1,L/(cw*1.25),W/(ch*1.35)),nx=clamp(Math.floor(L/(cw*1.25*s)),1,4),ny=clamp(Math.floor(W/(ch*1.35*s)),1,4);
  const sw=cw*s,sh=ch*s,gx=L/nx,gy=W/ny;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){g.save();g.translate(-L/2+gx*(i+.5),-W/2+gy*(j+.5));g.fillStyle=surf;g.fillRect(-sw/2-12*s,-sh/2-12*s,sw+24*s,sh+24*s);draw(g,sw,sh,s);g.restore();}}
const PAINT={
  calcio:(g,L,W)=>soccer(g,L,W),
  stadio:(g,L,W)=>{g.fillStyle='#8c8a84';g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);// gradinate lungo il bordo
    g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=2;for(let k=0;k<90;k+=9){g.strokeRect(-L/2+k,-W/2+k,L-2*k,W-2*k);}
    g.fillStyle='#b5523b';g.fillRect(-L/2+95,-W/2+95,L-190,W-190);g.save();g.beginPath();g.rect(-L/2+125,-W/2+125,L-250,W-250);g.clip();soccer(g,L-250,W-250);g.restore();},
  tennis:(g,L,W,R)=>{const cl=R()<.6;court(g,L,W,237.7,109.7,cl?'#c2643a':'#3f7f5a',cl?'#b25a34':'#356c4c',(g,w,h,s)=>{
    g.fillStyle=cl?'#c96d42':'#4a8fc4';g.fillRect(-w/2,-h/2,w,h);lineRect(g,-w/2,-h/2,w,h,2);const si=13.7*s;g.beginPath();g.moveTo(-w/2,-h/2+si);g.lineTo(w/2,-h/2+si);g.moveTo(-w/2,h/2-si);g.lineTo(w/2,h/2-si);
    const sv=64*s;g.moveTo(-sv,-h/2+si);g.lineTo(-sv,h/2-si);g.moveTo(sv,-h/2+si);g.lineTo(sv,h/2-si);g.moveTo(-sv,0);g.lineTo(sv,0);g.moveTo(-w/2,0);g.lineTo(-w/2+4,0);g.moveTo(w/2,0);g.lineTo(w/2-4,0);g.stroke();
    net(g,0,-h/2-9*s,0,h/2+9*s);});},
  basket:(g,L,W)=>court(g,L,W,280,150,'#6d6f73','#5d5f63',(g,w,h,s)=>{g.fillStyle='#b0633e';g.fillRect(-w/2,-h/2,w,h);hoops(g,w,h,s);}),
  volley:(g,L,W)=>court(g,L,W,180,90,'#c9a26a','#b8915c',(g,w,h,s)=>{g.fillStyle='#d7b27a';g.fillRect(-w/2,-h/2,w,h);lineRect(g,-w/2,-h/2,w,h,2);g.beginPath();g.moveTo(-30*s,-h/2);g.lineTo(-30*s,h/2);g.moveTo(30*s,-h/2);g.lineTo(30*s,h/2);g.stroke();net(g,0,-h/2-10*s,0,h/2+10*s);}),
  multi:(g,L,W)=>court(g,L,W,280,150,'#3d6b8a','#355d78',(g,w,h,s)=>{g.fillStyle='#4a7fa3';g.fillRect(-w/2,-h/2,w,h);hoops(g,w,h,s);goal(g,-w/2,0,-1,30*s,10*s);goal(g,w/2,0,1,30*s,10*s);}),
  atletica:(g,L,W)=>{g.fillStyle='#4e9a3d';g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);const r=W/2-4;g.fillStyle='#b5523b';g.beginPath();g.roundRect(-L/2+4,-W/2+4,L-8,W-8,r);g.fill();
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.2;for(let k=0;k<6;k++){const i=4+k*12;g.beginPath();g.roundRect(-L/2+i,-W/2+i,L-2*i,W-2*i,Math.max(1,r-i+4));g.stroke();}
    g.save();g.beginPath();g.roundRect(-L/2+76,-W/2+76,L-152,W-152,Math.max(1,r-72));g.clip();soccer(g,L-152,W-152);g.restore();},
  bocce:(g,L,W)=>{g.fillStyle='#8a6a48';g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);const n=Math.max(1,Math.round(W/45));
    for(let i=0;i<n;i++){const y=-W/2+W*i/n;g.fillStyle='#d8c39a';g.fillRect(-L/2+5,y+4,L-10,W/n-8);g.fillStyle='rgba(0,0,0,.08)';for(let k=0;k<30;k++)circ(g,-L/2+((k*37)%L),y+8+((k*13)%(W/n-16)),1.5,1);}},
  campo:(g,L,W)=>{grassStripes(g,L,W,8,'#5f9e48','#67a750');lineRect(g,-L/2+8,-W/2+8,L-16,W-16,2);},
  parcheggio:(g,L,W,R)=>{g.fillStyle='#55575b';g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);
    g.fillStyle='rgba(0,0,0,.18)';for(let k=0;k<L*W/9000;k++){g.beginPath();g.ellipse(-L/2+R()*L,-W/2+R()*W,4+R()*6,3+R()*4,R()*3,0,6.283);g.fill();}
    // file di stalli da 2,5 × 5 m con corsie da 6 m: stallo, corsia, stallo, stallo, corsia...
    const rows=[];let v=-W/2+4;while(v+50<=W/2-2){rows.push(v);v+=50;if(v+110>W/2-2)break;v+=60;rows.push(v);v+=50;}
    g.strokeStyle='rgba(240,240,230,.8)';g.lineWidth=1.6;g.beginPath();
    for(const r of rows){g.moveTo(-L/2+8,r);g.lineTo(L/2-8,r);g.moveTo(-L/2+8,r+50);g.lineTo(L/2-8,r+50);for(let u=-L/2+8;u<=L/2-8;u+=25){g.moveTo(u,r);g.lineTo(u,r+50);}}g.stroke();},
  piscina:(g,L,W,R)=>{g.fillStyle='#e5e9e8';g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);g.strokeStyle='rgba(0,0,0,.08)';g.lineWidth=1;
    for(let u=-L/2;u<L/2;u+=10){g.beginPath();g.moveTo(u,-W/2-SPR_M);g.lineTo(u,W/2+SPR_M);g.stroke();}for(let v=-W/2;v<W/2;v+=10){g.beginPath();g.moveTo(-L/2-SPR_M,v);g.lineTo(L/2+SPR_M,v);g.stroke();}
    const b=Math.min(12,W*.12),gr=g.createLinearGradient(0,-W/2,0,W/2);gr.addColorStop(0,'#5fcbe8');gr.addColorStop(1,'#2b93c4');g.fillStyle=gr;g.fillRect(-L/2+b,-W/2+b,L-2*b,W-2*b);
    g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1.2;for(let k=0;k<L*W/1500;k++){const x=-L/2+b+R()*(L-2*b),y=-W/2+b+R()*(W-2*b);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+6,y-4,x+12,y);g.stroke();}
    if(L>200&&W>60){const n=Math.floor((W-2*b)/25);for(let i=1;i<n;i++){const y=-W/2+b+i*(W-2*b)/n;g.setLineDash([6,6]);g.strokeStyle='#e8473b';g.lineWidth=1.5;g.beginPath();g.moveTo(-L/2+b,y);g.lineTo(L/2-b,y);g.stroke();
      g.lineDashOffset=6;g.strokeStyle='#fff';g.stroke();g.setLineDash([]);g.lineDashOffset=0;}}
    g.strokeStyle='#c9cdd2';g.lineWidth=1.5;for(const d of[0,5]){g.beginPath();g.moveTo(L/2-b-14+d,-W/2+b-3);g.lineTo(L/2-b-14+d,-W/2+b+8);g.stroke();}},
  cimitero:(g,L,W,R)=>{g.fillStyle='#bfb7a2';g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);
    g.fillStyle='rgba(0,0,0,.05)';for(let k=0;k<L*W/600;k++)circ(g,-L/2+R()*L,-W/2+R()*W,1.2,1);
    const av=36,cr=26,inside=(u,v)=>Math.abs(v)>av/2+6&&Math.abs(u)>cr/2+6;
    g.fillStyle='#d9d1bd';g.fillRect(-L/2,-av/2,L,av);g.fillRect(-cr/2,-W/2,cr,W);
    for(let u=-L/2+12;u<L/2-6;u+=18)for(let v=-W/2+10;v<W/2-24;v+=34){if(!inside(u,v)||!inside(u,v+22)||!inside(u+10,v))continue;const m=R();
      g.fillStyle='rgba(0,0,0,.25)';g.fillRect(u+2,v+3,10,22);g.fillStyle=m<.5?'#e9e5db':m<.8?'#d3cfc5':'#a9a59c';g.fillRect(u,v,10,22);
      g.fillStyle='#6d6a63';g.fillRect(u+4,v+3,2,7);g.fillRect(u+2,v+5,6,2);if(m<.35){g.fillStyle=['#e8473b','#f2b632','#e9e2f0'][(m*9|0)%3];circ(g,u+5,v+17,2.5,1);}}
    g.fillStyle='#22402a';for(let u=-L/2+20;u<L/2-10;u+=48){circ(g,u,-av/2-7,7,1);circ(g,u,av/2+7,7,1);}},
  piazza:(g,L,W,R,f)=>{const pv=PAVIMENTI[f&&f.pav]||PAVIMENTI.lastre;g.fillStyle=pv[0];g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);const T=pv[1];
    for(let u=-L/2-SPR_M;u<L/2+SPR_M;u+=T)for(let v=-W/2-SPR_M;v<W/2+SPR_M;v+=T){const m=R();g.fillStyle=m<.5?'rgba(255,255,255,.07)':'rgba(70,50,30,.07)';g.fillRect(u,v,T,T);}
    g.strokeStyle='rgba(90,75,55,.28)';g.lineWidth=1;g.beginPath();for(let u=-L/2-SPR_M;u<L/2+SPR_M;u+=T){g.moveTo(u,-W/2-SPR_M);g.lineTo(u,W/2+SPR_M);}
    for(let v=-W/2-SPR_M;v<W/2+SPR_M;v+=T){g.moveTo(-L/2-SPR_M,v);g.lineTo(L/2+SPR_M,v);}g.stroke();},
  giardino:(g,L,W,R,f)=>{g.fillStyle='#86aa55';g.fillRect(-L/2-SPR_M,-W/2-SPR_M,L+2*SPR_M,W+2*SPR_M);
    g.fillStyle='rgba(60,90,30,.12)';for(let k=0;k<L*W/500;k++)circ(g,-L/2+R()*L,-W/2+R()*W,2+R()*3,1);
    const pw=22;g.fillStyle='#d6c7a1';g.fillRect(-L/2,-pw/2,L,pw);if(W>260){g.fillRect(-pw/2,-W/2,pw,W);}
    g.fillStyle='rgba(0,0,0,.08)';g.fillRect(-L/2,pw/2-2,L,2);
    for(const[su,sv]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const cu=su*L/4,cv=sv*W/4,rr=Math.min(L/8,W/8,60);if(rr<16)continue;
      g.fillStyle='#6b4a2f';g.beginPath();g.ellipse(cu,cv,rr,rr*.7,0,0,6.283);g.fill();g.fillStyle='#4f7d2f';g.beginPath();g.ellipse(cu,cv,rr-3,rr*.7-3,0,0,6.283);g.fill();
      for(let k=0;k<rr*1.5;k++){const a=R()*6.283,d=R()*(rr-6);g.fillStyle=['#e8473b','#f2b632','#f4f1ea','#c084fc','#ff7ab8'][k%5];circ(g,cu+Math.cos(a)*d,cv+Math.sin(a)*d*.7,2,1);}}
    for(let u=-L/2+40;u<L/2-30;u+=110)for(const s of[-1,1]){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(u+2,s*(pw/2+5)-3+3,18,6);g.fillStyle='#7a5434';g.fillRect(u,s*(pw/2+5)-3,18,6);
      g.fillStyle='#3a3a3a';g.fillRect(u+1,s*(pw/2+5)+(s>0?3:-4),16,1.5);}}};
function hoops(g,w,h,s){lineRect(g,-w/2,-h/2,w,h,2);g.beginPath();g.moveTo(0,-h/2);g.lineTo(0,h/2);g.stroke();circ(g,0,0,18*s);
  for(const d of[-1,1]){const xe=d*w/2;g.strokeRect(d>0?xe-58*s:xe,-24.5*s,58*s,49*s);circ(g,xe-d*58*s,0,18*s);
    const a=Math.atan2(66,14.25);g.beginPath();g.moveTo(xe,-66*s);g.lineTo(xe-d*30*s,-66*s);g.moveTo(xe,66*s);g.lineTo(xe-d*30*s,66*s);g.stroke();
    g.beginPath();g.arc(xe-d*15.75*s,0,67.5*s,d>0?Math.PI-a:-a,d>0?Math.PI+a:a);g.stroke();
    g.fillStyle='#eee';g.fillRect(xe-d*12*s-(d>0?2:0),-9*s,2,18*s);g.strokeStyle='#e8622a';g.lineWidth=2;circ(g,xe-d*15.75*s,0,4.5*s);g.strokeStyle=LW;g.lineWidth=2;}}
// pavimento sotto le pensiline dei distributori: cemento e isole con le pompe
function drawFuelFloor(t){ctx.save();ctx.translate(t.cx,t.cy);ctx.rotate(t.ang);ctx.fillStyle='#b4b2ab';ctx.fillRect(-t.hl-40,-t.hw-40,2*t.hl+80,2*t.hw+80);
  ctx.strokeStyle='rgba(0,0,0,.12)';ctx.lineWidth=1;ctx.strokeRect(-t.hl-40,-t.hw-40,2*t.hl+80,2*t.hw+80);
  const n=Math.max(1,Math.round(t.hl/45));for(let i=0;i<n;i++){const u=-t.hl+(2*t.hl)*(i+.5)/n;ctx.fillStyle='#d9d6cc';ctx.fillRect(u-8,-t.hw*.6,16,t.hw*1.2);
    for(const v of[-t.hw*.35,t.hw*.35]){ctx.fillStyle='#e9e6df';ctx.fillRect(u-5,v-7,10,14);ctx.fillStyle='#c0392b';ctx.fillRect(u-5,v-7,10,4);ctx.fillStyle='#2a2a2e';ctx.fillRect(u-3,v-1,6,4);}}
  ctx.restore();}
// pedone sotto una tettoia (passaggio coperto): si disegna sotto la tettoia, che diventa trasparente quando ci passa sotto il giocatore
function underTettoia(p,TE){for(const t of TE)if(Math.abs(p.x-t.cx)<t.hl+t.hw&&Math.abs(p.y-t.cy)<t.hl+t.hw&&pip(t.p,p.x,p.y))return true;return false;}
function drawTettoia(t){const o=player.inCar||player,under=!INT&&Math.abs(o.x-t.cx)<t.hl+t.hw+30&&Math.abs(o.y-t.cy)<t.hl+t.hw+30&&pip(t.p,o.x,o.y);
  ctx.globalAlpha=under?.22:.94;ctx.fillStyle='rgba(0,0,0,.22)';ctx.save();ctx.translate(8,11);ctx.fill(t.P);ctx.restore();
  ctx.fillStyle=t.col||'#ecebe6';ctx.fill(t.P);ctx.lineWidth=3;ctx.strokeStyle=t.fuel?'#c0392b':'rgba(80,80,80,.6)';ctx.stroke(t.P);
  if(t.fuel||t.col){ctx.save();ctx.clip(t.P);ctx.translate(t.cx,t.cy);ctx.rotate(t.ang);ctx.fillStyle=t.fuel?'rgba(192,57,43,.85)':'rgba(255,255,255,.35)';
    if(t.fuel)ctx.fillRect(-t.hl,-t.hw,2*t.hl,8);else for(let u=-t.hl;u<t.hl;u+=14)ctx.fillRect(u,-t.hw,7,2*t.hw);ctx.restore();}
  ctx.globalAlpha=1;}
// PORTICO(x1,y1,x2,y2,dentro,fuori,passo) in metri: facciata OSM da (x1,y1) a (x2,y2); il camminamento va da "dentro" m sotto il palazzo
// a "fuori" m oltre la facciata, dove stanno i pilastri. Il piano di sopra copre tutto (soletta disegnata sopra la parte esterna).
function PORTICO(x1,y1,x2,y2,din,dout,step){x1*=PXM;y1*=PXM;x2*=PXM;y2*=PXM;din*=PXM;dout*=PXM;
  const L=Math.hypot(x2-x1,y2-y1),c=(x2-x1)/L,s=(y2-y1)/L,mx=(x1+x2)/2,my=(y1+y2)/2;let ox=s,oy=-c;// normale verso la strada
  if(solidAt(mx+ox*din/2,my+oy*din/2)){ox=-ox;oy=-oy;}
  const P={cx:mx+ox*(dout-din)/2,cy:my+oy*(dout-din)/2,x:mx,y:my,c,s,ox,oy,hl:L/2,hw:(din+dout)/2,dout,r:L/2+din+dout,sp:(step||4)*PXM,open:0,ang:Math.atan2(s,c),k:ox*-s+oy*c>0?1:-1,blds:[]};
  for(let k=0;k<=8;k++){const t=-P.hl+2*P.hl*k/8,x=mx-ox*din/2+t*c,y=my-oy*din/2+t*s;
    for(const f of bgrid[Math.floor(y/BCS)*BGW+Math.floor(x/BCS)])if(f.L===4&&!P.blds.includes(f)&&pip(f.p,x,y)){P.blds.push(f);f.por=P;}}
  // soletta: la parte del piano di sopra che sporge sulla strada fino ai pilastri
  P.slab=new Float32Array([x1,y1,x2,y2,x2+ox*dout,y2+oy*dout,x1+ox*dout,y1+oy*dout]);P.slabP=mkPath(P.slab,true);
  PORTICI.push(P);return P;}
function drawPorticoSlab(P){const f=P.blds[0];if(!f)return;const a=1-.86*P.open;
  ctx.globalAlpha=a*.9;ctx.fillStyle='rgba(0,0,0,.28)';ctx.save();ctx.translate(12,16);ctx.fill(P.slabP);ctx.restore();
  ctx.globalAlpha=a;const pat=ROOFPAT[f.ri];if(pat.setTransform)pat.setTransform(new DOMMatrix().translateSelf(f.cx,f.cy).rotateSelf(f.ang*57.2958));ctx.fillStyle=pat;ctx.fill(P.slabP);
  ctx.fillStyle='rgba(0,0,0,.12)';ctx.fill(P.slabP);ctx.lineWidth=3;ctx.strokeStyle='rgba(50,22,12,.6)';ctx.stroke(P.slabP);ctx.globalAlpha=1;}// pavimento del camminamento (sotto il palazzo: si vede solo quando il palazzo diventa trasparente)
function drawPorticoFloor(P){const hl=P.hl,hw=P.hw,k=P.k;ctx.save();ctx.translate(P.cx,P.cy);ctx.rotate(P.ang);
  ctx.fillStyle='#d8ccb0';ctx.fillRect(-hl,-hw,2*hl,2*hw);ctx.strokeStyle='rgba(90,70,45,.18)';ctx.lineWidth=1;ctx.beginPath();
  for(let u=-hl;u<hl;u+=9){ctx.moveTo(u,-hw);ctx.lineTo(u,hw);}for(let v=-hw;v<hw;v+=9){ctx.moveTo(-hl,v);ctx.lineTo(hl,v);}ctx.stroke();
  ctx.fillStyle='rgba(40,25,10,.22)';ctx.fillRect(-hl,k>0?-hw:hw-hw*.7,2*hl,hw*.7);
  ctx.fillStyle='#4a3424';for(let u=-hl+P.sp;u<hl-P.sp/2;u+=P.sp*2)ctx.fillRect(u-6,k>0?-hw:hw-3,12,3);
  ctx.restore();}
// pilastri e archi sopra tutto, con la trasparenza del palazzo
function drawPorticoTop(P){const hl=P.hl,hw=P.hw,k=P.k,vo=k*(hw-3.5),vb=k*hw;ctx.save();ctx.translate(P.cx,P.cy);ctx.rotate(P.ang);ctx.globalAlpha=P.open;
  ctx.strokeStyle='rgba(120,100,75,.55)';ctx.lineWidth=2;ctx.beginPath();
  for(let u=-hl+P.sp/2;u+P.sp<=hl+1;u+=P.sp){ctx.moveTo(u,vo);ctx.quadraticCurveTo(u+P.sp/2,vo-k*hw*1.1,u+P.sp,vo);}ctx.stroke();
  ctx.strokeStyle='rgba(120,100,75,.25)';ctx.lineWidth=1;ctx.beginPath();for(let u=-hl+P.sp/2;u<=hl;u+=P.sp){ctx.moveTo(u,vo);ctx.lineTo(u,-vb);}ctx.stroke();
  ctx.fillStyle='#efe5cf';ctx.fillRect(-hl,vb-(k>0?2.5:0),2*hl,2.5);
  for(let u=-hl+P.sp/2;u<=hl;u+=P.sp){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(u-2.5,vo-1.5,7,7);ctx.fillStyle='#ece1c8';ctx.fillRect(u-3.5,vo-3.5,7,7);
    ctx.strokeStyle='rgba(70,50,30,.7)';ctx.lineWidth=.8;ctx.strokeRect(u-3.5,vo-3.5,7,7);}
  ctx.restore();ctx.globalAlpha=1;}
function drawSteps(f){const w=2*f.pw;ctx.lineCap='butt';ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=w+4;ctx.stroke(f.P);ctx.strokeStyle='#cfc4ad';ctx.lineWidth=w;ctx.stroke(f.P);
  // 0.31: ogni gradino fa ombra sul gradino sotto (verso la discesa), così si capisce da che parte si sale
  ctx.strokeStyle='rgba(30,22,14,.45)';ctx.lineWidth=w;ctx.setLineDash([4,5]);for(const q of stepDir(f)){ctx.beginPath();ctx.moveTo(q[0]+q[4],q[1]+q[5]);ctx.lineTo(q[2]+q[4],q[3]+q[5]);ctx.stroke();}
  ctx.strokeStyle='rgba(70,55,40,.55)';ctx.setLineDash([3,6]);ctx.stroke(f.P);ctx.setLineDash([]);ctx.lineCap='round';}
// per ogni tratto della scala: da dove a dove e lo spostamento dell'ombra verso il basso (calcolato una volta)
function stepDir(f){if(f.sd)return f.sd;f.sd=[];const P=f.p;for(let i=2;i<P.length;i+=2){const ax=P[i-2],ay=P[i-1],bx=P[i],by=P[i+1],L=Math.hypot(bx-ax,by-ay)||1,s=hAt(bx,by)<hAt(ax,ay)?2:-2;f.sd.push([ax,ay,bx,by,(bx-ax)/L*s,(by-ay)/L*s]);}return f.sd;}
// arredi a terra (lo) e sopra le persone (hi): fontane, statue, verande, aiuole, panchine, stalli
const DECOR=[];
// impalcato del ponte: si disegna dopo chi sta sotto e prima di chi sta sopra; trasparente se il giocatore è sotto
function drawBridge(B){const o=player.inCar||player,under=o.br===B&&o.lv===0;
  ctx.save();ctx.translate(B.cx,B.cy);ctx.rotate(B.ang);ctx.globalAlpha=under?.5:1;
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-B.lh,-B.wh+9,2*B.lh,2*B.wh+6);
  ctx.fillStyle='#aaa69c';ctx.fillRect(-B.lh,-B.wh,2*B.lh,2*B.wh);ctx.fillStyle='#8d897f';ctx.fillRect(-B.lh,-B.w/2-3,2*B.lh,B.w+6);
  ctx.fillStyle=ROADCOL[B.pr]||'#3f4146';ctx.fillRect(-B.lh,-B.w/2,2*B.lh,B.w);
  for(const s of[-1,1]){ctx.fillStyle='#2e3034';ctx.fillRect(-B.lh,s*B.wh-(s>0?3:0),2*B.lh,3);ctx.fillStyle='#6d7077';for(let u=-B.lh;u<=B.lh;u+=7)ctx.fillRect(u-1,s*B.wh-(s>0?4:-1)-1,2,3);}
  ctx.restore();ctx.globalAlpha=1;}
let stamp=1;
// livelli che l'editor può spegnere (nel gioco restano tutti accesi)
const EDL={strade:1,marciapiedi:1,scale:1,edifici:1,ponti:1,verde:1,attivita:1,any:0};
const EDL_FOOT=new Set(['footway','path','cycleway','pedestrian']),EDL_GREEN=new Set([1,2,3,5,10,12]);
function render(){
  if(INT){renderInterior();if(started)storyDrawScreen();return;}
  ctx.setTransform(1,0,0,1,0,0);
  const z=cam.z,s=DPR*z;ctx.setTransform(s,0,0,s,cv.width/2-s*cam.x,cv.height/2-s*cam.y);
  // la camera inclinata in salita: il mondo si accorcia appena nel verso della pendenza (come guardare un pendio un po' di sbieco)
  const tk=CAMT.k>.003?CAMT.k:0;if(tk){ctx.translate(cam.x,cam.y);ctx.rotate(CAMT.a);ctx.scale(1-tk,1);ctx.rotate(-CAMT.a);ctx.translate(-cam.x,-cam.y);}
  const hw=W/(2*z)/(1-tk),hh=H/(2*z)/(1-tk),vx0=cam.x-hw,vy0=cam.y-hh,vx1=cam.x+hw,vy1=cam.y+hh;
  drawGround(vx0,vy0,vx1,vy1);
  stamp++;sprMade=0;pBudget=5;const AR=[],WA=[],RO=[],RA=[],BL=[],TE=[],cells=[];
  const cx0=Math.floor(vx0/CS),cx1=Math.floor(vx1/CS),cy0=Math.floor(vy0/CS),cy1=Math.floor(vy1/CS);
  for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){const ci=gi(cx,cy);cells.push([ci,cx,cy]);for(const f of grid[ci]){if(f.stamp===stamp)continue;f.stamp=stamp;
    const b=f.bb;if(b[2]<vx0||b[0]>vx1||b[3]<vy0||b[1]>vy1)continue;
    if(!f.P)f.P=mkPath(f.p,f.L===0||f.L>=4);(f.L===0?AR:f.L===1?WA:f.L===2?RO:f.L===3?RA:f.L===5?TE:BL).push(f);}}
  if(EDL.any){const keep=(arr,f)=>{for(let i=arr.length-1;i>=0;i--)if(!f(arr[i]))arr.splice(i,1);};
    keep(RO,f=>f.cls==='steps'?EDL.scale:EDL_FOOT.has(f.cls)?EDL.marciapiedi:EDL.strade);if(!EDL.edifici){BL.length=0;TE.length=0;}if(!EDL.verde)keep(AR,f=>!EDL_GREEN.has(f.t));}
  AR.sort((a,b)=>a.o-b.o||(b.bb[2]-b.bb[0])*(b.bb[3]-b.bb[1])-(a.bb[2]-a.bb[0])*(a.bb[3]-a.bb[1]));
  for(const f of AR){if(f.t===2||f.t===3||f.t===10||f.t===12||f.t===9)continue;if(drawArea(f))continue;
    // acqua: riva di sabbia bagnata, poi l'acqua con un riflesso chiaro lungo il bordo e increspature leggere
    if(f.t===0){ctx.strokeStyle='rgba(168,152,112,.9)';ctx.lineWidth=30;ctx.stroke(f.P);}
    ctx.fillStyle=areaFill(f.t);ctx.fill(f.P);
    if(f.t===0){ctx.fillStyle=PAT.water;ctx.fill(f.P);ctx.strokeStyle='rgba(180,220,240,.3)';ctx.lineWidth=12;ctx.stroke(f.P);ctx.strokeStyle='rgba(20,50,80,.5)';ctx.lineWidth=4;ctx.stroke(f.P);}}
  for(const t of TE){if(t.fuel)drawFuelFloor(t);else if(t.tables)for(const [x,y] of t.tables){ctx.fillStyle='rgba(0,0,0,.25)';circ(ctx,x+2,y+3,6,1);
    ctx.fillStyle='#d6d1c4';for(const [ox,oy] of [[-8,0],[8,0],[0,-8],[0,8]])circ(ctx,x+ox,y+oy,2.6,1);ctx.fillStyle='#f4f1ea';circ(ctx,x,y,5.5,1);}}
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const f of WA){if(f.t===2){ctx.fillStyle='#2f5e2a';const p=f.p;for(let i=2;i<p.length;i+=2){const L=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);for(let d=0;d<L;d+=70){const x=p[i-2]+(p[i]-p[i-2])*d/L,y=p[i-1]+(p[i+1]-p[i-1])*d/L;ctx.beginPath();ctx.arc(x,y,24,0,6.283);ctx.fill();}}continue;}
    const lw=f.t===1?80:24;ctx.strokeStyle='rgba(168,152,112,.9)';ctx.lineWidth=lw+20;ctx.stroke(f.P);ctx.strokeStyle='#4a86ad';ctx.lineWidth=lw;ctx.stroke(f.P);ctx.strokeStyle='rgba(180,220,240,.28)';ctx.lineWidth=lw*.3;ctx.stroke(f.P);}
  RO.sort((a,b)=>a.pr-b.pr);
  if(EDL.marciapiedi){ctx.strokeStyle='#aaa69c';for(const f of RO){if(f.urb&&f.pr>=2&&f.cls!=='pedestrian'){ctx.lineWidth=f.w+22;ctx.stroke(f.P);}}
  ctx.strokeStyle='#8d897f';for(const f of RO){if(f.urb&&f.pr>=2&&f.cls!=='pedestrian'){ctx.lineWidth=f.w+6;ctx.stroke(f.P);}}}
  for(const f of RO){if(f.cls==='steps'){drawSteps(f);continue;}
    ctx.strokeStyle=ROADCOL[f.pr];ctx.lineWidth=f.w;ctx.stroke(f.P);}
  // le vie in salita: più scure in basso e più chiare in alto, con le frecce leggere verso l'alto
  if(PENDENZA.vie)for(const f of RO){if(f.cls==='steps')continue;const S=roadSteep(f);if(!S.length)continue;ctx.lineCap='butt';ctx.lineWidth=f.w;
    for(const q of S){ctx.strokeStyle='rgba(10,8,6,'+q[4]+')';ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo((q[0]+q[2])/2,(q[1]+q[3])/2);ctx.stroke();ctx.strokeStyle='rgba(255,250,235,'+q[4]*.5+')';ctx.beginPath();ctx.moveTo((q[0]+q[2])/2,(q[1]+q[3])/2);ctx.lineTo(q[2],q[3]);ctx.stroke();
      ctx.strokeStyle='rgba(240,236,220,'+Math.min(.45,q[4]*2)+')';ctx.lineWidth=2;const L=Math.hypot(q[2]-q[0],q[3]-q[1]),ux=(q[2]-q[0])/L,uy=(q[3]-q[1])/L,a=Math.min(f.w*.25,9);
      for(let t=70;t<L-30;t+=140){const x=q[0]+ux*t,y=q[1]+uy*t;ctx.beginPath();ctx.moveTo(x-ux*a-uy*a,y-uy*a+ux*a);ctx.lineTo(x,y);ctx.lineTo(x-ux*a+uy*a,y-uy*a-ux*a);ctx.stroke();}ctx.lineWidth=f.w;}ctx.lineCap='round';}
  ctx.strokeStyle='rgba(240,232,200,.75)';ctx.lineWidth=2.5;ctx.setLineDash([28,36]);ctx.lineCap='butt';
  for(const f of RO)if(f.pr>=4&&!f.ow&&f.w>=60)ctx.stroke(f.P);
  ctx.setLineDash([]);ctx.lineCap='round';
  for(const f of RA){ctx.lineCap='butt';ctx.strokeStyle=f.t?'#8a8270':'#6c6158';ctx.lineWidth=34;ctx.stroke(f.P);
    if(!f.t){ctx.strokeStyle='#5a3d28';ctx.lineWidth=26;ctx.setLineDash([5,9]);ctx.stroke(f.P);ctx.setLineDash([]);
      ctx.strokeStyle='#c3c6cc';ctx.lineWidth=18;ctx.stroke(f.P);ctx.strokeStyle='#6c6158';ctx.lineWidth=13;ctx.stroke(f.P);
      ctx.strokeStyle='#5a3d28';ctx.setLineDash([5,9]);ctx.stroke(f.P);ctx.setLineDash([]);}
    else{ctx.strokeStyle='#8f8a80';ctx.lineWidth=16;ctx.stroke(f.P);ctx.strokeStyle='#8a8270';ctx.lineWidth=11;ctx.stroke(f.P);}
    ctx.lineCap='round';}
  const vis=o=>o.x>vx0-60&&o.x<vx1+60&&o.y>vy0-60&&o.y<vy1+60,visR=(o,r)=>o.x>vx0-r&&o.x<vx1+r&&o.y>vy0-r&&o.y<vy1+r;
  {const o=player.inCar||player;for(const P of PORTICI){const dx=o.x-P.cx,dy=o.y-P.cy,u=dx*P.c+dy*P.s,v=dx*P.ox+dy*P.oy;
    P.open+=((Math.abs(u)<P.hl+40&&v>-P.hw&&v<P.hw+70?1:0)-P.open)*.12;if(visR(P,P.r))drawPorticoFloor(P);}}
  for(const d of DECOR)if(d.lo&&visR(d,d.r))d.lo(d);
  // prima chi passa sotto i ponti, poi gli impalcati, poi tutti gli altri
  for(const p of peds)if(p.lv===0&&vis(p))drawPed(p);
  for(const c of cars)if(c.lv===0&&vis(c))drawCar(c);
  const pUnder=!player.inCar&&player.lv===0;if(pUnder)drawPed(player,true);
  if(EDL.ponti)for(const [ci] of cells){const bl=bridgeGrid.get(ci);if(bl)for(const B of bl)if(B.st!==stamp){B.st=stamp;drawBridge(B);}}
  for(const p of peds)if((p.state==='dead'||p.state==='ko')&&p.lv!==0&&vis(p))drawPed(p);
  // i pedoni in piedi si disegnano come il giocatore: sopra tetti, scale e passaggi che tagliano le case (dopo i tetti, più giù);
  // restano sotto solo dentro un portico chiuso (il giocatore lontano) e sotto le tettoie
  for(const p of peds){if(p.state==='dead'||p.state==='ko'||p.lv===0||!vis(p)){p.top=0;continue;}const P=PORTICI.length?porticoAt(p.x,p.y):null;p.top=P?P.open>.5:pedOnTop(p);if(!p.top)drawPed(p);}
  storyDraw(vis);
  if(EDL.attivita)drawDoors(vis);
  if(!player.inCar){const c=nearestCar();if(c){ctx.strokeStyle='rgba(242,182,50,'+(0.5+0.4*Math.sin(time*6))+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(c.x,c.y,30,0,6.283);ctx.stroke();}}
  for(const c of cars)if(c.lv!==0&&vis(c))drawCar(c);
  for(const d of DECOR)if(d.hi&&visR(d,d.r))d.hi(d);
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.save();ctx.translate(12,16);for(const f of BL)ctx.fill(f.P);ctx.restore();
  for(const f of BL){if(f.flat){f.flat(f);continue;}// tetto piatto disegnato a parte (ospedale)
    ctx.globalAlpha=f.por?1-.86*f.por.open:1;const pat=ROOFPAT[f.ri];if(pat.setTransform)pat.setTransform(new DOMMatrix().translateSelf(f.cx,f.cy).rotateSelf(f.ang*57.2958));
    ctx.fillStyle=pat;ctx.fill(f.P);
    if(f.hw>12){ctx.save();ctx.clip(f.P);ctx.translate(f.cx,f.cy);ctx.rotate(f.ang);ctx.fillStyle='rgba(0,0,0,.17)';ctx.fillRect(-f.hl-8,0,2*f.hl+16,f.hw+8);if(!f.rect){ctx.restore();ctx.lineWidth=3;ctx.strokeStyle='rgba(50,22,12,.6)';ctx.stroke(f.P);continue;}ctx.restore();ctx.save();ctx.clip(f.P);ctx.translate(f.cx,f.cy);ctx.rotate(f.ang);ctx.fillStyle='rgba(0,0,0,.17)';ctx.fillRect(-f.hl-8,0,2*f.hl+16,f.hw+8);
      const rl=Math.max(0,f.hl-f.hw);ctx.strokeStyle='rgba(70,30,18,.75)';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(-rl,0);ctx.lineTo(rl,0);
      ctx.moveTo(-rl,0);ctx.lineTo(-f.hl,-f.hw);ctx.moveTo(-rl,0);ctx.lineTo(-f.hl,f.hw);ctx.moveTo(rl,0);ctx.lineTo(f.hl,-f.hw);ctx.moveTo(rl,0);ctx.lineTo(f.hl,f.hw);ctx.stroke();ctx.restore();}
    ctx.lineWidth=3;ctx.strokeStyle='rgba(50,22,12,.6)';ctx.stroke(f.P);}
  ctx.globalAlpha=1;for(const P of PORTICI){if(visR(P,P.r))drawPorticoSlab(P);if(P.open>.02&&visR(P,P.r))drawPorticoTop(P);}
  // passaggi pedonali che tagliano le case: sopra i tetti
  for(const f of RO)if(f.cut){if(f.cls==='steps')drawSteps(f);else{ctx.lineCap='round';ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=2*f.pw+4;ctx.stroke(f.P);ctx.strokeStyle='#cdbf9f';ctx.lineWidth=2*f.pw;ctx.stroke(f.P);}}
  for(const p of peds)if(p.top){p.tet=underTettoia(p,TE);if(!p.tet)drawPed(p);}

  for(const p of peds)if(p.top&&p.tet)drawPed(p);
  for(const t of TE)drawTettoia(t);
  drawAnimals(vis);
  if(EDL.verde)drawCanopy(cells,vis);
  drawHillShade(vx0,vy0,vx1,vy1);
  if(!player.inCar&&!pUnder)drawPed(player,true);
  storyDrawTop();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.font='600 26px Rubik, sans-serif';
  for(const l of LBL){if(l.x<vx0-300||l.x>vx1+300||l.y<vy0-40||l.y>vy1+40)continue;ctx.lineWidth=6;ctx.strokeStyle='rgba(0,0,0,.7)';ctx.strokeText(l.t,l.x,l.y);ctx.fillStyle='#fff6dc';ctx.fillText(l.t,l.x,l.y);}
  ctx.font='160px Bungee, Impact, sans-serif';
  for(const d of DIST){if(d.x<vx0-1500||d.x>vx1+1500||d.y<vy0-200||d.y>vy1+200)continue;ctx.globalAlpha=.7;ctx.lineWidth=16;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(d.t,d.x,d.y);ctx.fillStyle='rgba(242,182,50,.85)';ctx.fillText(d.t,d.x,d.y);ctx.globalAlpha=1;}
  ctx.setTransform(DPR,0,0,DPR,0,0);if(started)storyDrawScreen();}
const LBL=D.L.map(l=>({t:l[0],x:l[1]*U,y:l[2]*U}));
function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);}
const MODELS={panda:[38,19],berlina:[46,21],pickup:[48,22],furgone:[52,23],ape:[30,16],carabinieri:[46,21]};
const carCache=new Map();
function carSprite(model,color){const key=model+color;if(carCache.has(key))return carCache.get(key);
  const [L,Wd]=MODELS[model],S=3,cv2=document.createElement('canvas');cv2.width=(L+8)*S;cv2.height=(Wd+8)*S;const g=cv2.getContext('2d');
  g.scale(S,S);g.translate(L/2+4,Wd/2+4);
  const R=(x,y,w,h,r,f)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fillStyle=f;g.fill();};
  const body=f=>{const gr=g.createLinearGradient(0,-Wd/2,0,Wd/2);gr.addColorStop(0,shade(color,-0.35));gr.addColorStop(.18,color);gr.addColorStop(.5,shade(color,0.12));gr.addColorStop(.82,color);gr.addColorStop(1,shade(color,-0.35));return gr;};
  // ruote
  g.fillStyle='#111';const wx=L*0.3,wy=Wd/2-1.5;
  if(model==='ape'){g.fillRect(L/2-9,-1.8,6,3.6);g.fillRect(-L/2+3,-wy-1,7,3);g.fillRect(-L/2+3,wy-2,7,3);}
  else{for(const sx of[-1,1])for(const sy of[-1,1])g.fillRect(sx*wx-3.5,sy*wy-1.5,7,3);}
  if(model==='ape'){R(L/2-14,-Wd/2+2,14,Wd-4,4,body());R(L/2-7,-Wd/2+3.5,5,Wd-7,1.5,'#1b2430');
    R(-L/2,-Wd/2,L-14,Wd,1.5,'#5b4a38');g.strokeStyle='#3d3125';g.lineWidth=.8;for(let i=-L/2+3;i<L/2-15;i+=3.5){g.beginPath();g.moveTo(i,-Wd/2+1);g.lineTo(i,Wd/2-1);g.stroke();}}
  else if(model==='pickup'){R(-L/2,-Wd/2,L,Wd,4,body());R(-L/2+2,-Wd/2+2.5,L*0.45,Wd-5,1.5,shade(color,-0.45));g.strokeStyle=shade(color,-0.25);g.lineWidth=.8;
    for(let i=-L/2+5;i<-L/2+L*.45;i+=4){g.beginPath();g.moveTo(i,-Wd/2+3);g.lineTo(i,Wd/2-3);g.stroke();}
    R(L*0.08,-Wd/2+2,L*0.24,Wd-4,3,shade(color,0.05));R(L*0.25,-Wd/2+2.5,6,Wd-5,1.5,'#1b2430');R(L*0.04,-Wd/2+3,3.5,Wd-6,1,'#1b2430');}
  else if(model==='furgone'){R(-L/2,-Wd/2,L,Wd,3,body());R(L/2-9,-Wd/2+2,6,Wd-4,1.5,'#1b2430');g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.8;
    for(let i=-L/2+5;i<L/2-12;i+=5){g.beginPath();g.moveTo(i,-Wd/2+2);g.lineTo(i,Wd/2-2);g.stroke();}}
  else{const r=model==='panda'?3:6;R(-L/2,-Wd/2,L,Wd,r,body());
    const fw=model==='panda'?L*0.2:L*0.24,cab=model==='panda'?L*0.42:L*0.38;
    R(L/2-fw-7,-Wd/2+2.2,6.5,Wd-4.4,2,'#1b2430');R(L/2-fw-5.5,-Wd/2+3.5,2,Wd/2-4,1,'rgba(255,255,255,.25)');
    R(L/2-fw-7-cab,-Wd/2+2.8,cab,Wd-5.6,2,shade(color,0.08));
    R(L/2-fw-12-cab,-Wd/2+2.8,5,Wd-5.6,1.5,'#1b2430');
    if(model==='carabinieri'){g.fillStyle='#c0262d';g.fillRect(-L/2+2,-Wd/2,L-6,1.4);g.fillRect(-L/2+2,Wd/2-1.4,L-6,1.4);R(L/2-fw-7-cab*0.65,-Wd/2+3,4,Wd-6,1,'#cfd6e6');}}
  // specchietti e luci
  if(model!=='ape'){g.fillStyle=shade(color,-0.3);g.fillRect(L*0.12,-Wd/2-1.6,2.4,1.8);g.fillRect(L*0.12,Wd/2-0.2,2.4,1.8);}
  g.fillStyle='#fff6c0';g.fillRect(L/2-1.6,-Wd/2+1.5,1.6,3);g.fillRect(L/2-1.6,Wd/2-4.5,1.6,3);
  g.fillStyle='#d42a22';g.fillRect(-L/2,-Wd/2+1.5,1.4,3);g.fillRect(-L/2,Wd/2-4.5,1.4,3);
  const out={cv:cv2,L,Wd,S};carCache.set(key,out);return out;}
function drawCar(c){const sp=carSprite(c.model||'panda',c.color);ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);
  ctx.fillStyle='rgba(0,0,0,.35)';rr(-sp.L/2+2,-sp.Wd/2+3,sp.L,sp.Wd,5);ctx.fill();
  ctx.drawImage(sp.cv,-sp.L/2-4,-sp.Wd/2-4,sp.L+8,sp.Wd+8);
  if(c===player.inCar||c.ai==='traffic'){const fx=Math.cos(c.a),fy=Math.sin(c.a),fs=c.vx*fx+c.vy*fy;if(c.lastFs!==undefined&&fs<c.lastFs-1.5){ctx.fillStyle='rgba(255,40,30,.85)';ctx.fillRect(-sp.L/2-1,-sp.Wd/2+1,2,4);ctx.fillRect(-sp.L/2-1,sp.Wd/2-5,2,4);}c.lastFs=fs;}
  if(c.police){const on=(time*6|0)%2===0;ctx.fillStyle=on?'#2d7bff':'#cfe2ff';ctx.fillRect(-3,-7,5,6);ctx.fillStyle=on?'#cfe2ff':'#2d7bff';ctx.fillRect(-3,1,5,6);
    if(c.ai==='police'&&wanted>0){ctx.fillStyle=on?'rgba(45,123,255,.22)':'rgba(200,220,255,.12)';ctx.beginPath();ctx.arc(-1,0,36,0,6.283);ctx.fill();}}
  ctx.restore();}
// i tratti in salita di una via (calcolati una volta): [da x,y (in basso), a x,y (in alto), quanto scurire]
function roadSteep(f){if(f.steep)return f.steep;f.steep=[];const P=f.p;for(let i=2;i<P.length;i+=2){const ax=P[i-2],ay=P[i-1],bx=P[i],by=P[i+1],L=Math.hypot(bx-ax,by-ay);if(L<60)continue;
  const ha=hAt(ax,ay),hb=hAt(bx,by),sl=Math.abs(hb-ha)/(L/PXM);if(sl<.05)continue;const al=Math.min(.22,(sl-.04)*1.4)*PENDENZA.vie;f.steep.push(ha<hb?[ax,ay,bx,by,al]:[bx,by,ax,ay,al]);}return f.steep;}
function drawPed(p,isPlayer){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);
  if(isPlayer){const ln=player.lean||0;if(ln>.05&&!player.inCar){ctx.translate(ln*2.5,0);ctx.scale(1+ln*.06,1-ln*.04);}
    drawPerson(ctx,player.look,{walk:player.walk,atk:player.atk,weapon:player.weapon,a:player.a});
    // il fiatone: nuvolette di fiato davanti alla faccia
    if((player.fiato||0)>4){const ph=(time*1.6)%1;ctx.fillStyle='rgba(255,255,255,'+(.55*(1-ph))+')';for(let k=0;k<2;k++){ctx.beginPath();ctx.arc(9+ph*9+k*3,(k?-2:2)*(1+ph),1.6+ph*2.2,0,6.283);ctx.fill();}}
    ctx.restore();return;}
  if(p.state==='ko'){ctx.fillStyle=p.shirt;ctx.fillRect(-8,-5,14,10);ctx.fillStyle=p.hair;ctx.beginPath();ctx.arc(9,0,4,0,6.283);ctx.fill();
    ctx.restore();ctx.save();ctx.translate(p.x,p.y-14);ctx.rotate(time*3);ctx.fillStyle='#ffe27a';for(let k=0;k<3;k++){const a=k*2.09;ctx.beginPath();ctx.arc(Math.cos(a)*6,Math.sin(a)*3,1.6,0,6.283);ctx.fill();}ctx.restore();return;}
  if(p.state==='dead'){ctx.fillStyle='rgba(120,10,10,.75)';for(let k=0;k<5;k++){const s=h2(p.seed|0,k);ctx.beginPath();ctx.arc((s-.5)*16,(h2(k,p.seed|0)-.5)*16,4+s*6,0,6.283);ctx.fill();}
    ctx.fillStyle=p.shirt;ctx.fillRect(-8,-5,14,10);ctx.fillStyle=p.hair;ctx.beginPath();ctx.arc(9,0,4,0,6.283);ctx.fill();ctx.restore();return;}
  if(p.look){if(p.hurt>0)ctx.globalAlpha=.6;drawPerson(ctx,p.look,{walk:p.state==='hang'?0:p.walk,atk:p.wind>0?.15:p.atk,a:p.a});ctx.globalAlpha=1;ctx.restore();return;}
  const sw=Math.sin(p.walk)*3.5;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(2,3,6,9,0,0,6.283);ctx.fill();
  ctx.fillStyle='#222';ctx.fillRect(-2+sw,-5,5,3);ctx.fillRect(-2-sw,2,5,3);
  ctx.fillStyle=isPlayer?'#f2b632':p.shirt;ctx.beginPath();ctx.ellipse(0,0,5,8.5,0,0,6.283);ctx.fill();if(isPlayer){ctx.strokeStyle='#111';ctx.lineWidth=1.5;ctx.stroke();}
  ctx.fillStyle=isPlayer?'#3b2414':p.hair;ctx.beginPath();ctx.arc(0,0,4.3,0,6.283);ctx.fill();ctx.restore();}

/* ---------- minimappa ---------- */
const MS=1/160;// px minimappa per px mondo (8 m per pixel)
const mapImg=document.createElement('canvas');mapImg.width=Math.ceil(WX*MS);mapImg.height=Math.ceil(WY*MS);
(()=>{const m=mapImg.getContext('2d');m.fillStyle='#8f8c55';m.fillRect(0,0,mapImg.width,mapImg.height);m.scale(MS,MS);m.lineCap='round';m.lineJoin='round';
  const fs=[];const seen=new Set();for(const c of grid)for(const f of c)if(!seen.has(f.id)){seen.add(f.id);fs.push(f);}
  m.save();m.setTransform(1,0,0,1,0,0);m.imageSmoothingEnabled=true;{const vc=vegMiniCanvas();m.drawImage(vc,0,0,vc.width,vc.height,-HCELL*MS/2,-HCELL*MS/2,VG.w*HCELL*MS,VG.h*HCELL*MS);}m.restore();
  for(const f of fs.filter(f=>f.L===0&&f.t!==2&&f.t!==3&&f.t!==10&&f.t!==12&&f.t!==9).sort((a,b)=>a.o-b.o)){m.fillStyle=f.t===2?'#3d6a33':f.t===3?'#b0a05c':AREA_COL[f.t];m.fill(mkPath(f.p,true));}
  m.drawImage(shadeCv,0,0,HG.w,HG.h,-HCELL/2,-HCELL/2,HG.w*HCELL,HG.h*HCELL);
  for(const f of fs.filter(f=>f.L===1&&f.t!==2)){m.strokeStyle='#4a86ad';m.lineWidth=Math.max(f.t===1?80:24,90);m.stroke(mkPath(f.p));}
  for(const f of fs.filter(f=>f.L===2).sort((a,b)=>a.pr-b.pr)){m.strokeStyle=f.pr>=5?'#f4e2a6':f.pr===1?'#c3a574':f.pr===0?'#cbbf9f':'#e4e0d4';m.lineWidth=Math.max(f.w*1.4,f.pr>=5?200:f.pr>=2?120:70);m.stroke(mkPath(f.p));}
  for(const f of fs.filter(f=>f.L===3)){m.strokeStyle=f.t?'#6f675a':'#3b332c';m.lineWidth=110;m.stroke(mkPath(f.p));}
  m.fillStyle='#8e5a45';for(const f of BLDS)m.fill(mkPath(f.p,true));})();
const mini=document.getElementById('mini'),mctx=mini.getContext('2d'),big=document.getElementById('big'),bctx=big.getContext('2d'),bigWrap=document.getElementById('bigwrap'),bigInfo=document.getElementById('biginfo');
const PCOL=['#f2b632','#ff7a45','#5fb7c9','#b8b8b8','#4ade80','#3a8bff','#e9e6df','#c084fc','#d9c9a3'];
const PLBL=['Bar e caffè','Ristoranti','Negozi','Benzina','Salute','Carabinieri','Uffici','Scuole','Chiese'];
const POIS=D.P.map((p,i)=>({i,c:p[0],x:p[1]*U,y:p[2]*U,n:D.PN[p[3]],t:D.PT?D.PT[p[4]]:""}));
const MISS=D.MS.map(m=>({t:m[0],d:m[1],x:m[2]*U,y:m[3]*U}));
const bv={cx:0,cy:0,s:0.02};let bigOpen=false,bW=0,bH=0,bD=1;const pHide=new Set();
function bigMinS(){return Math.min(bW/WX,bH/WY)*0.95;}
function bigClamp(){bv.s=clamp(bv.s,bigMinS(),bW/1200);bv.cx=clamp(bv.cx,0,WX);bv.cy=clamp(bv.cy,0,WY);}
function resizeBig(){bW=innerWidth;bH=innerHeight;bD=Math.min(2,devicePixelRatio||1);big.width=Math.round(bW*bD);big.height=Math.round(bH*bD);}
function toggleBig(){if(!started||INT)return;bigOpen=!bigOpen;bigWrap.style.display=bigOpen?'block':'none';bigInfo.style.display='none';
  if(bigOpen){resizeBig();bv.cx=player.x;bv.cy=player.y;bv.s=bW/30000;bigClamp();}}
mini.addEventListener('pointerdown',e=>{e.preventDefault();toggleBig();});
document.getElementById('bigclose').addEventListener('click',()=>toggleBig());
document.getElementById('bigme').addEventListener('click',()=>{bv.cx=player.x;bv.cy=player.y;bv.s=Math.max(bv.s,bW/30000);bigClamp();});
document.getElementById('bigmis').addEventListener('click',()=>{const m=MISS[0];if(!m){if(M1.step>=6){bigInfo.innerHTML='<b>Missione 2</b><br>Disponibile nel gioco completo';bigInfo.style.display='block';}return;}bv.cx=m.x;bv.cy=m.y;bv.s=bW/3000;bigClamp();bigInfo.innerHTML=`<b>${m.t}</b><br>${m.d}`;bigInfo.style.display='block';});
{const lg=document.getElementById('biglegend');PLBL.forEach((l,i)=>{const b=document.createElement('button');b.innerHTML=`<i style="background:${PCOL[i]}"></i>${l}`;
  b.addEventListener('click',()=>{if(pHide.has(i))pHide.delete(i);else pHide.add(i);b.classList.toggle('off',pHide.has(i));});lg.appendChild(b);});}
const bp=new Map();let bpLast=null,bMoved=0;
const toW=(sx,sy)=>[bv.cx+(sx-bW/2)/bv.s,bv.cy+(sy-bH/2)/bv.s];
function zoomAt(sx,sy,f){const [wx,wy]=toW(sx,sy);bv.s*=f;bigClamp();const [nx,ny]=toW(sx,sy);bv.cx+=wx-nx;bv.cy+=wy-ny;bigClamp();}
big.addEventListener('pointerdown',e=>{big.setPointerCapture(e.pointerId);bp.set(e.pointerId,[e.clientX,e.clientY]);bMoved=0;bpLast=null;});
big.addEventListener('pointermove',e=>{if(!bp.has(e.pointerId))return;const old=bp.get(e.pointerId);bp.set(e.pointerId,[e.clientX,e.clientY]);
  if(bp.size===1){bv.cx-=(e.clientX-old[0])/bv.s;bv.cy-=(e.clientY-old[1])/bv.s;bMoved+=Math.abs(e.clientX-old[0])+Math.abs(e.clientY-old[1]);bigClamp();}
  else if(bp.size===2){const [a,b]=[...bp.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
    if(bpLast){zoomAt(mx,my,d/bpLast.d);bv.cx-=(mx-bpLast.mx)/bv.s;bv.cy-=(my-bpLast.my)/bv.s;bigClamp();}bpLast={d,mx,my};bMoved+=99;}});
const bEnd=e=>{if(!bp.has(e.pointerId))return;bp.delete(e.pointerId);bpLast=null;if(bp.size===0&&bMoved<8)bigTap(e.clientX,e.clientY);};
big.addEventListener('pointerup',bEnd);big.addEventListener('pointercancel',e=>{bp.delete(e.pointerId);bpLast=null;});
big.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*0.0015));},{passive:false});
big.addEventListener('dblclick',e=>zoomAt(e.clientX,e.clientY,2));
function bigTap(sx,sy){let best=null,bd=26*26;
  const test=(o,html)=>{const x=(o.x-bv.cx)*bv.s+bW/2,y=(o.y-bv.cy)*bv.s+bH/2,d=(x-sx)**2+(y-sy)**2;if(d<bd){bd=d;best=html;}};
  for(const m of MISS)test(m,`<b>${m.t}</b><br>${m.d}`);
  if(bv.s>bW/60000)for(const p of POIS)if(!pHide.has(p.c))test(p,`<b>${p.n}</b><br>${PLBL[p.c]}`);
  test(player,'<b>Sei qui</b>');
  if(best){bigInfo.innerHTML=best;bigInfo.style.display='block';}else bigInfo.style.display='none';}
function drawBig(){const c=bctx,s=bv.s,ox=bW/2-s*bv.cx,oy=bH/2-s*bv.cy;
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#8f8c55';c.fillRect(0,0,big.width,big.height);
  c.setTransform(bD*s,0,0,bD*s,bD*ox,bD*oy);c.imageSmoothingEnabled=true;c.drawImage(mapImg,0,0,mapImg.width,mapImg.height,0,0,mapImg.width/MS,mapImg.height/MS);
  const vx0=bv.cx-bW/2/s,vx1=bv.cx+bW/2/s,vy0=bv.cy-bH/2/s,vy1=bv.cy+bH/2/s;
  if(vx1-vx0<45000){stamp++;const RO=[],BL=[];
    for(let cy=Math.floor(vy0/CS);cy<=Math.floor(vy1/CS);cy++)for(let cx=Math.floor(vx0/CS);cx<=Math.floor(vx1/CS);cx++)for(const f of grid[gi(cx,cy)]){
      if(f.stamp===stamp||(f.L!==2&&f.L!==4))continue;f.stamp=stamp;const b=f.bb;if(b[2]<vx0||b[0]>vx1||b[3]<vy0||b[1]>vy1)continue;if(!f.P)f.P=mkPath(f.p,f.L===4);(f.L===2?RO:BL).push(f);}
    RO.sort((a,b)=>a.pr-b.pr);c.lineCap='round';c.lineJoin='round';
    for(const f of RO){if(f.pr===0)continue;c.strokeStyle=f.pr>=5?'#f4e2a6':f.pr===1?'#c3a574':'#ece8dc';c.lineWidth=Math.max(f.w,2.2/s);c.stroke(f.P);}
    c.fillStyle='#a05a42';for(const f of BL)c.fill(f.P);}
  c.setTransform(bD,0,0,bD,0,0);const X=x=>x*s+ox,Y=y=>y*s+oy;
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.font=`${clamp(Math.round(s*2600),13,34)}px Bungee, Impact, sans-serif`;
  for(const d of DIST){const x=X(d.x),y=Y(d.y)-(s>bW/20000?60:0);if(x<-200||x>bW+200||y<-50||y>bH+50)continue;c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.75)';c.strokeText(d.t,x,y);c.fillStyle='#ffe9a8';c.fillText(d.t,x,y);}
  if(s>bW/60000){const big_=s>bW/8000,boxes=[];c.font='600 12px Rubik, sans-serif';
    for(const p of POIS){if(pHide.has(p.c))continue;const x=X(p.x),y=Y(p.y);if(x<-20||x>bW+20||y<-20||y>bH+20)continue;
      c.fillStyle=PCOL[p.c];c.strokeStyle='#111';c.lineWidth=1.5;c.beginPath();c.arc(x,y,big_?6:4,0,6.283);c.fill();c.stroke();}
    if(big_)for(const p of POIS){if(pHide.has(p.c))continue;const x=X(p.x),y=Y(p.y)-14;if(x<-80||x>bW+80||y<-20||y>bH+20)continue;
      const w=c.measureText(p.n).width/2+3,bx=[x-w,y-8,x+w,y+8];if(boxes.some(q=>bx[0]<q[2]&&bx[2]>q[0]&&bx[1]<q[3]&&bx[3]>q[1]))continue;boxes.push(bx);
      c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.75)';c.strokeText(p.n,x,y);c.fillStyle='#fff';c.fillText(p.n,x,y);}}
  for(const m of MISS){const x=X(m.x),y=Y(m.y),r=11+2*Math.sin(time*4);c.fillStyle='rgba(255,74,61,.25)';c.beginPath();c.arc(x,y,r+10,0,6.283);c.fill();
    c.fillStyle='#ff4a3d';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*0.45:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.closePath();c.fill();c.stroke();}
  demoBig(c,X,Y,s);dots(c,-ox/s,-oy/s,s);}
function dots(c2,ox,oy,sc){for(const c of cars){if(c.ai!=='police')continue;c2.fillStyle=(time*6|0)%2?'#ff3030':'#3a8bff';c2.beginPath();c2.arc((c.x-ox)*sc,(c.y-oy)*sc,5,0,6.283);c2.fill();}
  c2.save();c2.translate((player.x-ox)*sc,(player.y-oy)*sc);c2.rotate(player.a);c2.fillStyle='#fff';c2.strokeStyle='#000';c2.lineWidth=2;
  c2.beginPath();c2.moveTo(10,0);c2.lineTo(-7,-7);c2.lineTo(-3,0);c2.lineTo(-7,7);c2.closePath();c2.fill();c2.stroke();c2.restore();}
function drawMini(){const R=6000,sc=mini.width/(R*2),ox=player.x-R,oy=player.y-R;mctx.fillStyle='#8f8c55';mctx.fillRect(0,0,mini.width,mini.height);
  mctx.drawImage(mapImg,ox*MS,oy*MS,R*2*MS,R*2*MS,0,0,mini.width,mini.height);
  for(const m of MISS){let x=(m.x-ox)*sc,y=(m.y-oy)*sc;const out=x<10||y<10||x>mini.width-10||y>mini.height-10;
    if(out){const a=Math.atan2(y-mini.height/2,x-mini.width/2),r=mini.width/2-12;x=mini.width/2+Math.cos(a)*r;y=mini.height/2+Math.sin(a)*r;}
    mctx.fillStyle='#ff4a3d';mctx.strokeStyle='#fff';mctx.lineWidth=2;mctx.beginPath();mctx.arc(x,y,out?7:9,0,6.283);mctx.fill();mctx.stroke();}
  demoMini(mctx,ox,oy,sc);dots(mctx,ox,oy,sc);
  if(bigOpen)drawBig();}

/* ---------- HUD ---------- */
const starEls=[...document.querySelectorAll('#stars span')],starsBox=document.getElementById('stars'),hpEl=document.getElementById('hp'),spEl=document.getElementById('speed'),
  stEl=document.getElementById('street'),distEl=document.getElementById('district');
let distTimer=null,lastHud='';const monEl=document.getElementById('money');
function showDistrict(n){distEl.textContent=n;distEl.classList.add('show');clearTimeout(distTimer);distTimer=setTimeout(()=>distEl.classList.remove('show'),2400);}
function hud(){const kmh=player.inCar?Math.round(Math.abs(player.inCar.sp)*0.36):-1,nc=!player.inCar&&!!nearestCar();
  const svc=INT?nearService():null;const key=(svc?svc.label:'')+(player.money||0)+'|'+(started&&!!nearDoor())+'|'+wanted+'|'+Math.round(player.hp)+'|'+kmh+'|'+nc+'|'+(!!player.inCar)+'|'+(time-lastCrime<16)+'|'+curStreet+'|'+curDistrict+'|'+curAlt;if(key===lastHud)return;lastHud=key;
  starEls.forEach((s,i)=>s.classList.toggle('on',i<wanted));starsBox.classList.toggle('flash',wanted>0&&time-lastCrime<16);
  hpEl.style.width=clamp(player.hp,0,100)+'%';spEl.innerHTML=player.inCar?`<b>${kmh}</b> km/h`:'a piedi';
  stEl.textContent=(curStreet||curDistrict)+' · '+curAlt+' m';monEl.textContent=(player.money||0).toLocaleString('it-IT')+' €';const nd=started&&nearDoor();bCar.textContent=svc?svc.label:nd?'ENTRA':player.inCar?'SCENDI':'SALI';bCar.classList.toggle('dim',!player.inCar&&!nc&&!nd);}

/* ---------- loop ---------- */
let userZoom=(()=>{try{return +localStorage.getItem('resolza_zoom')||1}catch(e){return 1}})();
function setZoom(z){userZoom=clamp(z,0.5,2.4);try{localStorage.setItem('resolza_zoom',userZoom)}catch(e){}}
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  baseZ=clamp(Math.min(W,H)/650,0.45,1.4);if(!started)cam.z=baseZ*1.3;}
addEventListener('resize',()=>{resize();if(bigOpen){resizeBig();bigClamp();}if(introOn)introResize();else if(menuOn){MB.L=null;MB.tyS=-1;MB.bar0=0;}});resize();
let last=performance.now();
function frame(now){const dt=Math.min(0.05,(now-last)/1000);last=now;if(!paused&&!bigOpen&&!dlgOpen&&!callOpen&&!pauseOpen)update(dt);if(!introOn&&!menuOn)render();if(started)drawMini();hud();
  if(introOn)introFrame(dt);else if(menuOn)menuFrame(dt);drawPreview(dt);requestAnimationFrame(frame);}
for(let k=0;k<25;k++)manageSpawns();
curDistrict=districtAt(player.x,player.y);curStreet=streetAt(player.x,player.y);
setTimeout(()=>requestAnimationFrame(frame),0);

