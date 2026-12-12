/* =====================================================================
   FURO 0.27 – il Parco del Cantaro (docs/riferimenti/cantaro-schema.jpg). Le strade nuove sono in cantaro-strade.js.
   - Il parco vero è il triangolo sotto la strada che taglia: alberi fitti, due viali di traverso, panchine scavate nella roccia.
     Sta più in alto delle strade: muretti con l'ombra su tre lati, scarpata a ovest (ci si scivola giù sulla statale).
   - Sopra la strada che taglia c'è la valle: prato, rocce, macchia e qualche albero, in discesa. Niente macchine.
   - Parcheggi a spina di pesce lungo la via in basso e lungo la strada a est, più il piccolo parcheggio nell'angolo.
   - Si entra a piedi dai varchi nei muretti (con le strisce sulla strada) e dalla gradinata a nord-est.
   Tutto in metri, poi ×PXM. Il disegno è fatto una volta sola in un'immagine (CNT.img) e poi solo copiato.
   ===================================================================== */
const CM=a=>a.flatMap(([x,y])=>[x*PXM,y*PXM]);
const PARK_M=P('cantaro.parco');
const VALLE_M=P('cantaro.valle');
// spostamento di parco e valle rispetto a dove erano disegnati la prima volta: il disegno (alberi, prati, rocce) li segue
const bbM=A=>[Math.min(...A.map(p=>p[0])),Math.min(...A.map(p=>p[1])),Math.max(...A.map(p=>p[0])),Math.max(...A.map(p=>p[1]))],PKB=bbM(PARK_M),VLB=bbM(VALLE_M),PD=[PKB[0]-30103.6,PKB[1]-25268.5],VD=[VLB[0]-30152.5,VLB[1]-25170.1];
const PARKP=CM(PARK_M),VALP=CM(VALLE_M);
// lati del parco: indice del primo vertice → muretto o scarpata; varchi (centro in metri) dove si entra a piedi
const VARCHI_M=P('cantaro.varchi');
const CNT_SIDES=PARK_M.map((p,i)=>({a:p,b:PARK_M[(i+1)%PARK_M.length],scarp:i>=6}));
// segmenti (px) di muretti e scarpata, già tagliati ai varchi (3 m)
const CNT_WALLS=[],CNT_SCARP=[];
for(const s of CNT_SIDES){const ax=s.a[0],ay=s.a[1],dx=s.b[0]-ax,dy=s.b[1]-ay,L=Math.hypot(dx,dy);let cuts=[];
  for(const [vx,vy] of VARCHI_M){const t=((vx-ax)*dx+(vy-ay)*dy)/(L*L),d=Math.abs((vx-ax)*dy-(vy-ay)*dx)/L;if(t>-.05&&t<1.05&&d<2.5)cuts.push(t*L);}
  cuts.sort((a,b)=>a-b);let t0=0;const out=s.scarp?CNT_SCARP:CNT_WALLS;
  for(const c of[...cuts.map(c=>[c-1.5,c+1.5]),[L,L]]){const t1=Math.max(t0,c[0]);if(t1-t0>.3)out.push([(ax+dx*t0/L)*PXM,(ay+dy*t0/L)*PXM,(ax+dx*t1/L)*PXM,(ay+dy*t1/L)*PXM]);t0=Math.max(t0,c[1]);}}
const CNT={cx:(Math.min(PKB[0],VLB[0])+66.4)*PXM,cy:(VLB[1]+91.9)*PXM,bb:[(Math.min(PKB[0],VLB[0])-5.6)*PXM,(Math.min(PKB[1],VLB[1])-5.1)*PXM,(Math.max(PKB[2],VLB[2])+22.5)*PXM,(Math.max(PKB[3],VLB[3])+10.1)*PXM],img:null,K:.6,cars:[],slideT:0};
// 0.32: il parco com'è disegnato nello schema di Gem (docs/riferimenti/cantaro-schema-colori.jpg): vialetti a griglia, aiuole, prati con le siepi, anfiteatro, palco, giochi, tavolini
const VIALI_M=P('cantaro.vialetti').map(v=>v[0]),VIALI_W=P('cantaro.vialetti').map(v=>v[1]);
// parcheggi a spina di pesce: lungo il bordo strada (p0→p1), verso il parco (n), stalli a 45°
function cntStalls(p0,p1,n,from,to,skip){const dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,s2=Math.SQRT1_2,ddx=(n[0]+ux)*s2,ddy=(n[1]+uy)*s2,out=[];
  for(let s=from;s+3.5<=to;s+=3.5){if(skip.some(k=>Math.abs(s+1.75-k)<3))continue;out.push({x:p0[0]+ux*s,y:p0[1]+uy*s,ux,uy,dx:ddx,dy:ddy});}return out;}
const CNT_STALLS=P('cantaro.stalli').flatMap(a=>cntStalls(...a));
const CNT_LOT_M=P('cantaro.parcheggino');
// strisce pedonali davanti ai varchi: centro sulla strada (m) e direzione dell'attraversamento
const CNT_ASF=P('cantaro.asfalto_parcheggi');
const CNT_ZEBRE=P('cantaro.strisce_pedonali');
// alberi fitti nel parco (lontano dai viali, dai muretti e dai varchi), qualcuno nella valle: dentro REALT come quelli veri
{const segD=(x,y,a,b)=>Math.sqrt(segD2(x,y,a[0],a[1],b[0],b[1])),addT=(x,y,r)=>{const X=x*PXM,Y=y*PXM,k=gi(Math.floor(X/CS),Math.floor(Y/CS));if(!REALT.has(k))REALT.set(k,[]);REALT.get(k).push([X,Y,r]);};
  for(const [x,y] of P('cantaro.alberi'))if(pip(PARK_M.flat(),x,y))addT(x,y,20+h2(Math.round(x),Math.round(y))*10);
  for(let y=25172+VD[1];y<25262+VD[1];y+=9)for(let x=30152+VD[0];x<30224+VD[0];x+=9){const i=Math.round(x),j=Math.round(y);if(h2(i*3,j)>.28)continue;const px=x+(h2(i,j*5)-.5)*6,py=y+(h2(j,i*7)-.5)*6;
    if(pip(VALLE_M.flat(),px,py))addT(px,py,26+h2(i,j)*14);}}
// disegno del parco e della valle in un'immagine sola (si fa la prima volta che si vedono)
function cntPaint(){const B=CNT.bb,K=CNT.K,w=Math.ceil((B[2]-B[0])*K),h=Math.ceil((B[3]-B[1])*K),c=mkCv(w,h),g=c.getContext('2d');g.setTransform(K,0,0,K,-B[0]*K,-B[1]*K);
  const P=p=>{const q=new Path2D();for(let i=0;i<p.length;i+=2)i?q.lineTo(p[i],p[i+1]):q.moveTo(p[i],p[i+1]);q.closePath();return q;},R=rnd(27),M=v=>v*PXM;
  const blob=(x,y,r,col,n)=>{g.fillStyle=col;g.beginPath();for(let k=0;k<=n;k++){const a=k/n*6.283,rr=r*(.75+R()*.4);k?g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):g.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();};
  // ---- parcheggi (asfalto e strisce) ----
  const strip=(a0,a1,b1,b0)=>{g.fillStyle='#4a4c51';g.fill(P(CM([a0,a1,b1,b0])));};
  for(const q of CNT_ASF)strip(...q);
  g.fillStyle='#4a4c51';g.fill(P(CM(CNT_LOT_M)));
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.6;g.beginPath();
  for(const s of CNT_STALLS)for(const o of[0,3.5]){const x=M(s.x+s.ux*o),y=M(s.y+s.uy*o);g.moveTo(x,y);g.lineTo(x+M(s.dx*7.4),y+M(s.dy*7.4));}
  for(let k=0;k<4;k++){const t=k/3,L=CNT_LOT_M,x=L[0][0]+(L[3][0]-L[0][0])*t,y=L[0][1]+(L[3][1]-L[0][1])*t,x2=L[1][0]+(L[2][0]-L[1][0])*t,y2=L[1][1]+(L[2][1]-L[1][1])*t;g.moveTo(M(x),M(y));g.lineTo(M(x2),M(y2));}
  g.stroke();
  // ---- valle: prato in discesa verso nord, rocce, macchia ----
  const VP=P(VALP);g.save();g.clip(VP);g.fillStyle='#9ba65f';g.fillRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);
  for(let i=0;i<260;i++)blob(M(30150+VD[0]+R()*76),M(25168+VD[1]+R()*96),12+R()*30,R()<.5?'rgba(120,135,70,.35)':'rgba(190,190,120,.25)',7);
  // il terreno scende: più scuro verso il fondo (nord) e righe di livello
  const gr=g.createLinearGradient(0,M(25262+VD[1]),0,M(25172+VD[1]));gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(20,30,10,.32)');g.fillStyle=gr;g.fillRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);
  g.strokeStyle='rgba(60,50,30,.18)';g.lineWidth=2;for(let y=25252;y>25175;y-=11){g.beginPath();for(let x=30150;x<=30226;x+=4){const yy=y+Math.sin(x*.09+y)*1.6;x===30150?g.moveTo(M(x+VD[0]),M(yy+VD[1])):g.lineTo(M(x+VD[0]),M(yy+VD[1]));}g.stroke();}
  for(let i=0;i<70;i++){const x=M(30155+VD[0]+R()*70),y=M(25172+VD[1]+R()*88);blob(x+4,y+5,14+R()*22,'rgba(0,0,0,.25)',9);blob(x,y,14+R()*22,R()<.5?'#8f8b80':'#a29d90',9);blob(x-4,y-4,6+R()*8,'rgba(255,255,255,.18)',7);}
  for(let i=0;i<120;i++){const x=M(30155+VD[0]+R()*70),y=M(25172+VD[1]+R()*88);blob(x+3,y+4,16+R()*20,'rgba(0,0,0,.22)',8);blob(x,y,16+R()*20,R()<.5?'#4c6a32':'#5b7a3a',8);}
  // sotto la strada che taglia il terreno cade: scarpata scura lungo il bordo sud della valle
  const sg=g.createLinearGradient(0,M(25262+VD[1]),0,M(25254+VD[1]));sg.addColorStop(0,'rgba(40,28,18,.75)');sg.addColorStop(1,'rgba(40,28,18,0)');g.fillStyle=sg;g.fillRect(B[0],M(25250+VD[1]),B[2]-B[0],M(14));
  g.restore();
  // ---- parco: erba fitta, viali, panchine nella roccia ----
  const PP=P(PARKP);g.save();g.clip(PP);g.fillStyle='#5f8f3c';g.fillRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);
  for(let i=0;i<320;i++)blob(M(30100+PD[0]+R()*122),M(25265+PD[1]+R()*85),10+R()*26,R()<.5?'rgba(40,80,30,.3)':'rgba(140,170,80,.22)',7);
  cntPark2(g,M,P,R,blob);
  g.restore();
  // ---- bordi: muretti con l'ombra verso l'esterno (il parco è più in alto), scarpata scura a ovest ----
  const cen=[30165+PD[0],25305+PD[1]];
  for(const s of CNT_SIDES){if(!s.scarp)continue;const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],L=Math.hypot(dx,dy);let nx=dy/L,ny=-dx/L;if((cen[0]-s.a[0])*nx+(cen[1]-s.a[1])*ny>0){nx=-nx;ny=-ny;}
    const x0=M(s.a[0]),y0=M(s.a[1]),x1=M(s.b[0]),y1=M(s.b[1]),gg=g.createLinearGradient(x0,y0,x0+nx*M(3.4),y0+ny*M(3.4));gg.addColorStop(0,'rgba(45,32,20,.95)');gg.addColorStop(1,'rgba(58,42,28,0)');
    g.fillStyle=gg;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineTo(x1+nx*M(3.4),y1+ny*M(3.4));g.lineTo(x0+nx*M(3.4),y0+ny*M(3.4));g.fill();
    g.strokeStyle='rgba(30,20,12,.5)';g.lineWidth=1.5;for(let t=0;t<L;t+=.9){const x=M(s.a[0]+dx*t/L),y=M(s.a[1]+dy*t/L);g.beginPath();g.moveTo(x,y);g.lineTo(x+nx*M(1.2+R()*1.2),y+ny*M(1.2+R()*1.2));g.stroke();}}
  for(const [ax,ay,bx,by] of CNT_WALLS){g.lineCap='butt';g.strokeStyle='rgba(0,0,0,.32)';g.lineWidth=M(1.1);g.beginPath();g.moveTo(ax+9,ay+11);g.lineTo(bx+9,by+11);g.stroke();
    g.strokeStyle='#7c7262';g.lineWidth=M(.75);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();g.strokeStyle='#b9ad94';g.lineWidth=M(.45);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();}
  // varchi: soglia lastricata
  for(const [x,y] of VARCHI_M){g.fillStyle='#cfc4ad';g.beginPath();g.arc(M(x),M(y),M(1.6),0,6.283);g.fill();}
  // ---- strisce pedonali ----
  g.fillStyle='rgba(240,240,236,.92)';for(const [x,y,dx,dy,l] of CNT_ZEBRE){g.save();g.translate(M(x),M(y));g.rotate(Math.atan2(dy,dx));for(let u=-l/2;u<l/2;u+=1)g.fillRect(M(u),-M(1.4),M(.5),M(2.8));g.restore();}
  CNT.img=c;}
DECOR.push({x:CNT.cx,y:CNT.cy,r:1100,lo(){if(!CNT.img)cntPaint();const B=CNT.bb;ctx.imageSmoothingEnabled=true;ctx.drawImage(CNT.img,B[0],B[1],B[2]-B[0],B[3]-B[1]);}});
// collisioni: le macchine non entrano nel parco né nella valle; a piedi i muretti fermano (tranne ai varchi)
const cntIn=(x,y)=>x>CNT.bb[0]&&x<CNT.bb[2]&&y>CNT.bb[1]&&y<CNT.bb[3];
{const s0=solidAt;solidAt=function(x,y,car){if(cntIn(x,y)){if(car){if(pip(PARKP,x,y)||pip(VALP,x,y)){SOLID_HARD=1;return true;}}
    else for(const w of CNT_WALLS)if(segD2(x,y,w[0],w[1],w[2],w[3])<16){SOLID_HARD=1;return true;}}
  return s0(x,y,car);};}
// scarpata: dal parco verso fuori si scivola giù sulla strada con un po' di danno; da sotto non si sale
const segX=(ax,ay,bx,by,cx,cy,dx,dy)=>{const d=(bx-ax)*(dy-cy)-(by-ay)*(dx-cx);if(!d)return false;const t=((cx-ax)*(dy-cy)-(cy-ay)*(dx-cx))/d,u=((cx-ax)*(by-ay)-(cy-ay)*(bx-ax))/d;return t>=0&&t<=1&&u>=0&&u<=1;};
{const f0=stepFoot;stepFoot=function(dt){const x0=player.x,y0=player.y;f0(dt);if(INT||player.inCar||!cntIn(x0,y0))return;
  for(const s of CNT_SCARP){if(!segX(x0,y0,player.x,player.y,s[0],s[1],s[2],s[3]))continue;
    if(!pip(PARKP,x0,y0)){player.x=x0;player.y=y0;return;}
    const dx=s[2]-s[0],dy=s[3]-s[1],L=Math.hypot(dx,dy);let nx=dy/L,ny=-dx/L;if(pip(PARKP,player.x+nx*20,player.y+ny*20)){nx=-nx;ny=-ny;}
    const p=freeSpotNear(player.x+nx*40,player.y+ny*40);player.x=p.x;player.y=p.y;player.hp=Math.max(5,player.hp-8);player.lastHurt=time;flashHurt();sfx('hurt');
    if(time-CNT.slideT>6){CNT.slideT=time;banner('Sei scivolato giù','Dalla scarpata del parco si cade sulla strada',1800);}return;}};}
// macchine parcheggiate negli stalli quando si passa di lì (spariscono come le altre quando si è lontani)
function cntCars(){if(INT)return;const near=Math.hypot(player.x-CNT.cx,player.y-CNT.cy)<2000;CNT.cars=CNT.cars.filter(c=>cars.includes(c));
  if(!near||CNT.cars.length)return;const R=rnd(Math.floor(time)%97+1);
  for(const s of CNT_STALLS){if(R()>.45)continue;const x=(s.x+s.ux*1.75+s.dx*3.6)*PXM,y=(s.y+s.uy*1.75+s.dy*3.6)*PXM;if(Math.hypot(x-player.x,y-player.y)<120)continue;
    const c=makeCar(x,y,Math.atan2(s.dy,s.dx)+(R()<.5?Math.PI:0),null);c.cnt=1;cars.push(c);CNT.cars.push(c);}}
{const t0=ospTick;ospTick=function(dt){t0(dt);cntCars();};}

/* =====================================================================
   0.32 – il parco nuovo (schema di Gem): tutto in src/oggetti.json (cantaro.vialetti, aiuole, prati, anfiteatro, palco, giochi, alberi, tavolini).
   Aiuole e siepi fermano chi va a piedi, i vialetti no. Le gradinate hanno la quota di ogni gradino (alzata): Godot le alza in 3D.
   I tavolini d'estate (cantaro.tavolini.v.estate = 0 per toglierli) sono dei due locali veri: lì vicino niente risse.
   ===================================================================== */
const CNT_AIU=P('cantaro.aiuole'),CNT_PRATI=P('cantaro.prati'),CNT_ANF=P('cantaro.anfiteatro'),CNT_PALCO=P('cantaro.palco'),CNT_GIOCHI=P('cantaro.giochi'),CNT_TAV=P('cantaro.tavolini');
const CNT_BLOCK=CNT_AIU.map(a=>CM(a)),CNT_HEDGE=[],CNT_DOTS=[];
// siepi dei prati: tutto il contorno tranne 2,4 m attorno all'apertura
for(const [poly,op] of CNT_PRATI)for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
  const t=((op[0]-a[0])*dx+(op[1]-a[1])*dy)/(L*L),d=Math.abs((op[0]-a[0])*dy-(op[1]-a[1])*dx)/L,seg=(t0,t1)=>{if(t1-t0>.2)CNT_HEDGE.push([(a[0]+dx*t0/L)*PXM,(a[1]+dy*t0/L)*PXM,(a[0]+dx*t1/L)*PXM,(a[1]+dy*t1/L)*PXM]);};
  if(d<2&&t>-.05&&t<1.05){seg(0,t*L-1.2);seg(t*L+1.2,L);}else seg(0,L);}
// palco a D: lato dritto sul centro, pancia nel verso opposto a dove guarda
const CNT_PALCO_P=(()=>{const [c,dir,hw,dep]=[CNT_PALCO[0],CNT_PALCO[1]*Math.PI/180,CNT_PALCO[2],CNT_PALCO[3]],ux=-Math.cos(dir),uy=-Math.sin(dir),vx=-uy,vy=ux,o=[];
  for(let k=0;k<=24;k++){const a=-Math.PI/2+k*Math.PI/24;o.push([c[0]+ux*Math.cos(a)*dep+vx*Math.sin(a)*hw,c[1]+uy*Math.cos(a)*dep+vy*Math.sin(a)*hw]);}return o;})();
// giochi: ingombro (m) per le collisioni
const GIOCO_R={scivolo:1.3,altalena:1.4,giostrina:1.2,panchina:.7,molla:.5};
for(const [t,x,y] of CNT_GIOCHI)CNT_DOTS.push([x*PXM,y*PXM,(GIOCO_R[t]||.8)*PXM]);
// tavolini e ombrelloni: due file lungo il vialetto, passaggio stretto in mezzo
const CNT_TAVOLI=[],CNT_OMBR=[],CNT_QUIETE=[];
if(CNT_TAV.estate)for(const lo of CNT_TAV.locali){const [ax,ay]=lo.da,[bx,by]=lo.a,L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,nx=-uy,ny=ux,n=Math.ceil(lo.tavoli/2);
  for(let k=0;k<n;k++)for(const s of[-1,1]){if(CNT_TAVOLI.filter(t=>t.lo===lo).length>=lo.tavoli)break;const t=(k+.5)/n*L;CNT_TAVOLI.push({lo,x:(ax+ux*t+nx*s*1.55)*PXM,y:(ay+uy*t+ny*s*1.55)*PXM,a:Math.atan2(uy,ux)});}
  for(let k=0;k<lo.ombrelloni;k++){const t=(k+.5)/lo.ombrelloni*L;CNT_OMBR.push({lo,x:(ax+ux*t)*PXM,y:(ay+uy*t)*PXM,r:2.7*PXM,c:lo.chi==='Marilena'?'#e8e2d0':'#b8312f'});}
  CNT_QUIETE.push({x:(ax+bx)/2*PXM,y:(ay+by)/2*PXM,r:(L/2+8)*PXM});}
for(const t of CNT_TAVOLI)CNT_DOTS.push([t.x,t.y,.5*PXM]);
const cntQuiete=(x,y)=>CNT_QUIETE.some(q=>Math.hypot(x-q.x,y-q.y)<q.r);
// a piedi: aiuole, siepi, giochi e tavolini fermano (le macchine nel parco non entrano comunque)
{const s0=solidAt;solidAt=function(x,y,car){if(!car&&cntIn(x,y)){if(CNT_BLOCK.some(p=>pip(p,x,y))){SOLID_HARD=1;return true;}
    for(const w of CNT_HEDGE)if(segD2(x,y,w[0],w[1],w[2],w[3])<25){SOLID_HARD=1;return true;}
    for(const d of CNT_DOTS)if(Math.hypot(x-d[0],y-d[1])<d[2]){SOLID_HARD=1;return true;}}
  return s0(x,y,car);};}
// niente risse vicino ai tavolini dei locali veri: chi litiga si calma, le provocazioni da sbronzo lì non partono
{const c0=crowdTick;crowdTick=function(dt){if(cntQuiete(player.x,player.y)){NT.provT=Math.max(NT.provT,2);}c0(dt);
  for(const p of peds)if(p.state==='fight'&&cntQuiete(p.x,p.y)){p.state='walk';p.t=0;}};}
// disegno del parco nuovo, dentro cntPaint (g è già ritagliato sul parco)
function cntPark2(g,M,Pp,R,blob){
  const path=pts=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(M(x),M(y)):g.moveTo(M(x),M(y)));},poly=pts=>{path(pts);g.closePath();};
  // prati con la siepe
  for(const [p] of CNT_PRATI){poly(p);g.fillStyle='#78a64c';g.fill();}
  for(let i=0;i<180;i++){const x=M(30100+PD[0]+R()*122),y=M(25265+PD[1]+R()*85);if(CNT_PRATI.some(([p])=>pip(CM(p),x,y)))blob(x,y,8+R()*14,R()<.5?'rgba(60,110,40,.25)':'rgba(170,200,100,.22)',7);}
  // vialetti
  g.lineCap='round';g.lineJoin='round';VIALI_M.forEach((v,i)=>{path(v);g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=M(VIALI_W[i]+.5);g.stroke();});
  VIALI_M.forEach((v,i)=>{path(v);g.strokeStyle='#d3c6a6';g.lineWidth=M(VIALI_W[i]);g.stroke();});
  VIALI_M.forEach((v,i)=>{path(v);g.strokeStyle='rgba(120,100,70,.18)';g.lineWidth=1.2;g.setLineDash([M(.6),M(.6)]);g.stroke();g.setLineDash([]);});
  // anfiteatro: gradoni a semicerchio dietro, che salgono verso fuori (luce in alto, ombra sul gradino sotto)
  {const [c,dir,r0,r1,n]=CNT_ANF,a0=dir*Math.PI/180+Math.PI/2,a1=a0+Math.PI,cx=M(c[0]),cy=M(c[1]);
    g.fillStyle='#cbbd9c';g.beginPath();g.arc(cx,cy,M(r0),0,6.283);g.fill();// platea
    for(let k=n-1;k>=0;k--){const ra=M(r0+(r1-r0)*k/n),rb=M(r0+(r1-r0)*(k+1)/n);g.beginPath();g.arc(cx,cy,rb,a0,a1);g.arc(cx,cy,ra,a1,a0,true);g.closePath();
      const l=150+k*18;g.fillStyle=`rgb(${l+20},${l+10},${l-15})`;g.fill();g.strokeStyle='rgba(40,30,20,.45)';g.lineWidth=M(.25);g.beginPath();g.arc(cx,cy,ra+M(.12),a0,a1);g.stroke();}
    g.strokeStyle='#8f8470';g.lineWidth=M(.35);g.beginPath();g.arc(cx,cy,M(r1),a0,a1);g.stroke();
    // scalette in mezzo ai gradoni
    for(const da of[Math.PI/3,2*Math.PI/3]){const a=a0+da;g.strokeStyle='rgba(70,55,40,.5)';g.lineWidth=M(.9);g.setLineDash([M(.25),M(.35)]);g.beginPath();g.moveTo(cx+Math.cos(a)*M(r0),cy+Math.sin(a)*M(r0));g.lineTo(cx+Math.cos(a)*M(r1),cy+Math.sin(a)*M(r1));g.stroke();g.setLineDash([]);}}
  // palco rialzato: ombra, piano in legno, bordo
  poly(CNT_PALCO_P.map(([x,y])=>[x+.6,y+.9]));g.fillStyle='rgba(0,0,0,.35)';g.fill();
  poly(CNT_PALCO_P);g.fillStyle='#a88458';g.fill();g.strokeStyle='#6d5134';g.lineWidth=M(.3);g.stroke();
  g.save();poly(CNT_PALCO_P);g.clip();g.strokeStyle='rgba(80,55,30,.35)';g.lineWidth=1.5;const pc=CNT_PALCO[0];for(let u=-12;u<=12;u+=.7){g.beginPath();g.moveTo(M(pc[0]-12),M(pc[1]+u));g.lineTo(M(pc[0]+12),M(pc[1]+u));g.stroke();}g.restore();
  // parco giochi: tappeto morbido sotto i giochi, poi i giochi
  for(const [t,x,y,ang] of CNT_GIOCHI){const X=M(x),Y=M(y),a=ang*Math.PI/180;if(t!=='panchina'){g.fillStyle='#c0744f';g.beginPath();g.arc(X,Y,M(GIOCO_R[t]+1),0,6.283);g.fill();}
    g.save();g.translate(X,Y);g.rotate(a);g.fillStyle='rgba(0,0,0,.25)';
    if(t==='scivolo'){g.fillRect(-M(1.2)+4,-M(.4)+5,M(2.6),M(.8));g.fillStyle='#e0b02e';g.fillRect(-M(.4),-M(.5),M(1.8),M(1));g.fillStyle='#d24b3c';g.fillRect(-M(1.3),-M(.55),M(.9),M(1.1));g.strokeStyle='#7a2a20';g.lineWidth=2;for(let k=0;k<4;k++){g.beginPath();g.moveTo(-M(1.3)+k*M(.25),-M(.55));g.lineTo(-M(1.3)+k*M(.25),M(.55));g.stroke();}}
    else if(t==='altalena'){g.strokeStyle='#3b5f8a';g.lineWidth=M(.18);g.beginPath();g.moveTo(-M(1.6),0);g.lineTo(M(1.6),0);g.stroke();for(const s of[-1,1]){g.fillStyle='#3b5f8a';g.fillRect(s*M(1.6)-3,-M(.6),6,M(1.2));g.fillStyle='#e0b02e';g.fillRect(s*M(.7)-M(.25),-M(.15),M(.5),M(.3));}}
    else if(t==='giostrina'){g.fillStyle='#3f8fd0';g.beginPath();g.arc(0,0,M(1.1),0,6.283);g.fill();g.strokeStyle='#e0b02e';g.lineWidth=M(.15);for(let k=0;k<3;k++){const b=k*2.094;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(b)*M(1.05),Math.sin(b)*M(1.05));g.stroke();}g.fillStyle='#d24b3c';g.beginPath();g.arc(0,0,M(.25),0,6.283);g.fill();}
    else if(t==='molla'){g.fillStyle='#4caf50';g.beginPath();g.ellipse(0,0,M(.5),M(.25),0,0,6.283);g.fill();g.fillStyle='#e0b02e';g.beginPath();g.arc(M(.3),0,M(.15),0,6.283);g.fill();}
    else{g.fillRect(-M(.8)+3,-M(.25)+4,M(1.6),M(.5));g.fillStyle='#8a5a32';g.fillRect(-M(.8),-M(.25),M(1.6),M(.5));g.fillStyle='#3a3a3a';g.fillRect(-M(.8),-M(.32),M(1.6),M(.1));}
    g.restore();}
  // aiuole con la siepe: bordo verde scuro squadrato, dentro terra e piante
  for(const a of CNT_AIU){poly(a.map(([x,y])=>[x+.3,y+.5]));g.fillStyle='rgba(0,0,0,.3)';g.fill();poly(a);g.fillStyle='#4d3a26';g.fill();
    const bb=bbM(a),nn=Math.min(160,Math.round((bb[2]-bb[0])*(bb[3]-bb[1])*.6));g.save();poly(a);g.clip();for(let i=0;i<nn;i++){const x=M(bb[0]+R()*(bb[2]-bb[0])),y=M(bb[1]+R()*(bb[3]-bb[1]));if(pip(CM(a),x,y))blob(x,y,5+R()*9,R()<.3?'#c96b8b':R()<.6?'#5f8a3a':'#456d2c',7);}g.restore();
    poly(a);g.strokeStyle='#2f5222';g.lineWidth=M(.9);g.stroke();g.strokeStyle='rgba(140,190,90,.35)';g.lineWidth=M(.3);g.stroke();}
  // siepi dei prati
  g.lineCap='round';for(const [ax,ay,bx,by] of CNT_HEDGE){g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=M(.9);g.beginPath();g.moveTo(ax+4,ay+6);g.lineTo(bx+4,by+6);g.stroke();
    g.strokeStyle='#2f5222';g.lineWidth=M(.8);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();g.strokeStyle='rgba(140,190,90,.35)';g.lineWidth=M(.28);g.stroke();}
  // tavolini con le sedie (gli ombrelloni si disegnano sopra, in cntOmbrelloni)
  for(const t of CNT_TAVOLI){g.save();g.translate(t.x,t.y);g.rotate(t.a);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-M(.4)+3,-M(.4)+4,M(.8),M(.8));
    g.fillStyle=t.lo.chi==='Marilena'?'#6b6b6b':'#f0ede4';for(const s of[-1,1])g.fillRect(s*M(.75)-M(.22),-M(.22),M(.44),M(.44));
    g.fillStyle=t.lo.chi==='Marilena'?'#d9d4c4':'#3d3d3d';g.fillRect(-M(.4),-M(.4),M(.8),M(.8));g.restore();}}
// ombrelloni sopra le persone: trasparenti se ci sei sotto
function cntOmbrelloni(){if(INT||!CNT_OMBR.length||Math.hypot(player.x-CNT.cx,player.y-CNT.cy)>2500)return;
  for(const o of CNT_OMBR){const under=!player.inCar&&Math.hypot(player.x-o.x,player.y-o.y)<o.r;ctx.globalAlpha=under?.3:.95;
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.arc(o.x+8,o.y+12,o.r,0,6.283);ctx.fill();
    for(let k=0;k<8;k++){const a=k*Math.PI/4;ctx.fillStyle=k%2?o.c:'#f5f2ea';ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.arc(o.x,o.y,o.r,a,a+Math.PI/4);ctx.closePath();ctx.fill();}
    ctx.fillStyle='#555';ctx.beginPath();ctx.arc(o.x,o.y,3,0,6.283);ctx.fill();}ctx.globalAlpha=1;}
{const d0=ospDrawTop;ospDrawTop=function(){d0();cntOmbrelloni();};}
