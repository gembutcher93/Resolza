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
const PARK_M=[[30157,25270.5],[30195,25268.7],[30215,25268.5],[30210.7,25288.5],[30204.2,25316.1],[30201,25330.8],[30103.6,25345.9],[30121.7,25327.9],[30147.3,25296.9]];
const VALLE_M=[[30152.5,25170.1],[30170,25176],[30176.5,25190],[30177,25209],[30181,25224],[30222.5,25226],[30222,25245.4],[30216.5,25258.5],[30163.8,25261.5],[30161,25247.9],[30160.5,25204],[30157,25183]];
const PARKP=CM(PARK_M),VALP=CM(VALLE_M);
// lati del parco: indice del primo vertice → muretto o scarpata; varchi (centro in metri) dove si entra a piedi
const VARCHI_M=[[30141.8,25303.5],[30145,25339.5],[30174.7,25335],[30200.2,25331],[30213.5,25268.6]];
const CNT_SIDES=PARK_M.map((p,i)=>({a:p,b:PARK_M[(i+1)%PARK_M.length],scarp:i>=6}));
// segmenti (px) di muretti e scarpata, già tagliati ai varchi (3 m)
const CNT_WALLS=[],CNT_SCARP=[];
for(const s of CNT_SIDES){const ax=s.a[0],ay=s.a[1],dx=s.b[0]-ax,dy=s.b[1]-ay,L=Math.hypot(dx,dy);let cuts=[];
  for(const [vx,vy] of VARCHI_M){const t=((vx-ax)*dx+(vy-ay)*dy)/(L*L),d=Math.abs((vx-ax)*dy-(vy-ay)*dx)/L;if(t>-.05&&t<1.05&&d<2.5)cuts.push(t*L);}
  cuts.sort((a,b)=>a-b);let t0=0;const out=s.scarp?CNT_SCARP:CNT_WALLS;
  for(const c of[...cuts.map(c=>[c-1.5,c+1.5]),[L,L]]){const t1=Math.max(t0,c[0]);if(t1-t0>.3)out.push([(ax+dx*t0/L)*PXM,(ay+dy*t0/L)*PXM,(ax+dx*t1/L)*PXM,(ay+dy*t1/L)*PXM]);t0=Math.max(t0,c[1]);}}
const CNT={cx:30170*PXM,cy:25262*PXM,bb:[30098*PXM,25165*PXM,30245*PXM,25356*PXM],img:null,K:.6,cars:[],slideT:0};
const VIALI_M=[[[30116,25336],[30208,25275]],[[30160,25276],[30197,25326]]];
// parcheggi a spina di pesce: lungo il bordo strada (p0→p1), verso il parco (n), stalli a 45°
function cntStalls(p0,p1,n,from,to,skip){const dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,s2=Math.SQRT1_2,ddx=(n[0]+ux)*s2,ddy=(n[1]+uy)*s2,out=[];
  for(let s=from;s+3.5<=to;s+=3.5){if(skip.some(k=>Math.abs(s+1.75-k)<3))continue;out.push({x:p0[0]+ux*s,y:p0[1]+uy*s,ux,uy,dx:ddx,dy:ddy});}return out;}
const CNT_STALLS=[...cntStalls([30104.5,25351.3],[30207.5,25335.3],[-.153,-.988],8,88,[41,71,95]),...cntStalls([30220.6,25269.3],[30209.6,25317.3],[-.975,-.2236],3,46,[])];
const CNT_LOT_M=[[30216.3,25318.5],[30223.6,25319.5],[30219.5,25331.5],[30213.3,25331]];
// strisce pedonali davanti ai varchi: centro sulla strada (m) e direzione dell'attraversamento
const CNT_ZEBRE=[[30138,25300.3,.768,.64,7],[30145,25348.3,-.153,-.988,6.5],[30174.7,25343.7,-.153,-.988,6.5],[30200.5,25339.3,-.153,-.988,6.5]];
// alberi fitti nel parco (lontano dai viali, dai muretti e dai varchi), qualcuno nella valle: dentro REALT come quelli veri
{const segD=(x,y,a,b)=>Math.sqrt(segD2(x,y,a[0],a[1],b[0],b[1])),addT=(x,y,r)=>{const X=x*PXM,Y=y*PXM,k=gi(Math.floor(X/CS),Math.floor(Y/CS));if(!REALT.has(k))REALT.set(k,[]);REALT.get(k).push([X,Y,r]);};
  for(let y=25262;y<25350;y+=5.2)for(let x=30100;x<30222;x+=5.2){const i=Math.round(x),j=Math.round(y),px=x+(h2(i,j)-.5)*3.6,py=y+(h2(j,i)-.5)*3.6;
    if(!pip(PARK_M.flat(),px,py))continue;if(VIALI_M.some(v=>segD(px,py,v[0],v[1])<3.4))continue;if(CNT_SIDES.some(s=>segD(px,py,s.a,s.b)<2.6))continue;
    addT(px,py,30+h2(i+3,j)*18);}
  for(let y=25172;y<25262;y+=9)for(let x=30152;x<30224;x+=9){const i=Math.round(x),j=Math.round(y);if(h2(i*3,j)>.28)continue;const px=x+(h2(i,j*5)-.5)*6,py=y+(h2(j,i*7)-.5)*6;
    if(pip(VALLE_M.flat(),px,py))addT(px,py,26+h2(i,j)*14);}}
// disegno del parco e della valle in un'immagine sola (si fa la prima volta che si vedono)
function cntPaint(){const B=CNT.bb,K=CNT.K,w=Math.ceil((B[2]-B[0])*K),h=Math.ceil((B[3]-B[1])*K),c=mkCv(w,h),g=c.getContext('2d');g.setTransform(K,0,0,K,-B[0]*K,-B[1]*K);
  const P=p=>{const q=new Path2D();for(let i=0;i<p.length;i+=2)i?q.lineTo(p[i],p[i+1]):q.moveTo(p[i],p[i+1]);q.closePath();return q;},R=rnd(27),M=v=>v*PXM;
  const blob=(x,y,r,col,n)=>{g.fillStyle=col;g.beginPath();for(let k=0;k<=n;k++){const a=k/n*6.283,rr=r*(.75+R()*.4);k?g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):g.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();};
  // ---- parcheggi (asfalto e strisce) ----
  const strip=(a0,a1,b1,b0)=>{g.fillStyle='#4a4c51';g.fill(P(CM([a0,a1,b1,b0])));};
  strip([30104.5,25351.6],[30207.5,25335.6],[30206.7,25329.9],[30103.7,25345.9]);strip([30220.9,25269.4],[30209.9,25317.5],[30204.2,25316.1],[30215,25268.5]);
  g.fillStyle='#4a4c51';g.fill(P(CM(CNT_LOT_M)));
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.6;g.beginPath();
  for(const s of CNT_STALLS)for(const o of[0,3.5]){const x=M(s.x+s.ux*o),y=M(s.y+s.uy*o);g.moveTo(x,y);g.lineTo(x+M(s.dx*7.4),y+M(s.dy*7.4));}
  for(let k=0;k<4;k++){const t=k/3,x=30216.3+(30213.3-30216.3)*t,y=25318.5+(25331-25318.5)*t,x2=30223.6+(30219.5-30223.6)*t,y2=25319.5+(25331.5-25319.5)*t;g.moveTo(M(x),M(y));g.lineTo(M(x2),M(y2));}
  g.stroke();
  // ---- valle: prato in discesa verso nord, rocce, macchia ----
  const VP=P(VALP);g.save();g.clip(VP);g.fillStyle='#9ba65f';g.fillRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);
  for(let i=0;i<260;i++)blob(M(30150+R()*76),M(25168+R()*96),12+R()*30,R()<.5?'rgba(120,135,70,.35)':'rgba(190,190,120,.25)',7);
  // il terreno scende: più scuro verso il fondo (nord) e righe di livello
  const gr=g.createLinearGradient(0,M(25262),0,M(25172));gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(20,30,10,.32)');g.fillStyle=gr;g.fillRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);
  g.strokeStyle='rgba(60,50,30,.18)';g.lineWidth=2;for(let y=25252;y>25175;y-=11){g.beginPath();for(let x=30150;x<=30226;x+=4){const yy=y+Math.sin(x*.09+y)*1.6;x===30150?g.moveTo(M(x),M(yy)):g.lineTo(M(x),M(yy));}g.stroke();}
  for(let i=0;i<70;i++){const x=M(30155+R()*70),y=M(25172+R()*88);blob(x+4,y+5,14+R()*22,'rgba(0,0,0,.25)',9);blob(x,y,14+R()*22,R()<.5?'#8f8b80':'#a29d90',9);blob(x-4,y-4,6+R()*8,'rgba(255,255,255,.18)',7);}
  for(let i=0;i<120;i++){const x=M(30155+R()*70),y=M(25172+R()*88);blob(x+3,y+4,16+R()*20,'rgba(0,0,0,.22)',8);blob(x,y,16+R()*20,R()<.5?'#4c6a32':'#5b7a3a',8);}
  // sotto la strada che taglia il terreno cade: scarpata scura lungo il bordo sud della valle
  const sg=g.createLinearGradient(0,M(25262),0,M(25254));sg.addColorStop(0,'rgba(40,28,18,.75)');sg.addColorStop(1,'rgba(40,28,18,0)');g.fillStyle=sg;g.fillRect(B[0],M(25250),B[2]-B[0],M(14));
  g.restore();
  // ---- parco: erba fitta, viali, panchine nella roccia ----
  const PP=P(PARKP);g.save();g.clip(PP);g.fillStyle='#5f8f3c';g.fillRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);
  for(let i=0;i<320;i++)blob(M(30100+R()*122),M(25265+R()*85),10+R()*26,R()<.5?'rgba(40,80,30,.3)':'rgba(140,170,80,.22)',7);
  for(const [a,b] of VIALI_M){const ax=M(a[0]),ay=M(a[1]),bx=M(b[0]),by=M(b[1]),ln=g.createLinearGradient(ax,ay,bx,by);
    // viali lunghi, che sfumano alle estremità (senza una fine precisa)
    ln.addColorStop(0,'rgba(205,190,155,0)');ln.addColorStop(.12,'rgba(205,190,155,1)');ln.addColorStop(.88,'rgba(205,190,155,1)');ln.addColorStop(1,'rgba(205,190,155,0)');
    g.lineCap='round';g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=M(3.6);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();
    g.strokeStyle=ln;g.lineWidth=M(3);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;
    for(let s=10,k=0;s<L-8;s+=11,k++){const sd=k%2?1:-1,x=M(a[0]+ux*s-uy*sd*2.6),y=M(a[1]+uy*s+ux*sd*2.6);g.save();g.translate(x,y);g.rotate(Math.atan2(uy,ux));
      // panchina scavata nella roccia: blocco irregolare, seduta incavata verso il viale
      blob(3,4,16,'rgba(0,0,0,.3)',9);g.fillStyle='#8a857a';g.beginPath();g.ellipse(0,0,17,9,0,0,6.283);g.fill();g.fillStyle='#a8a296';g.beginPath();g.ellipse(-2,-sd*2,15,6,0,0,6.283);g.fill();
      g.fillStyle='#6f6a60';g.fillRect(-11,sd>0?-6:2,22,4);g.restore();}}
  g.restore();
  // ---- bordi: muretti con l'ombra verso l'esterno (il parco è più in alto), scarpata scura a ovest ----
  const cen=[30165,25305];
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
