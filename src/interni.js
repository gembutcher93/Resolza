/* =====================================================================
   FURO 0.28 – interni generati dal contorno vero dell'edificio.
   - Pianta: il poligono OSM dell'edificio del locale, girato in modo che la parete della porta (quella sulla via) stia in basso;
     i blocchi grandi si ritagliano attorno alla porta (un locale non è tutto l'isolato). Angoli non a 90°, muri spessi in pietra,
     finestre sui lati che danno sulla strada con la luce sul pavimento, nei locali grandi il retro (magazzino, cucina, bagno, ufficio).
   - Pavimenti veri (graniglia, cementine, piastrelle, parquet, cotto, linoleum) e una libreria di mobili disegnati in codice (MOB)
     con volume, ombra e luce da in alto a sinistra. Regole per tipo di locale (bar, ristorante, negozi, armeria, agenzia funebre,
     uffici). Seme legato all'edificio: ogni locale ha la sua disposizione e resta sempre uguale.
   - Tutto disegnato una volta in un'immagine (I.img), come il terreno: a ogni fotogramma solo la copia e le persone.
   - Piante scritte a mano: src/interni.json (costante PIANTE, vedi docs/interni.md) vince sul generatore.
   Unità: 17 per metro (le persone del gioco sono grandi, così i mobili tornano in proporzione).
   ===================================================================== */
const IHALF=88,IDEEP=235,IKM=1.7,IWALL=7,IDOOR=28,IPAD=14,ISC=3;// unità per px del mondo, mezzo muro, larghezza porta, bordo immagine, px per unità dell'immagine
// ---------- che tipo di interno ----------
function genKind(p){const t=(p.t||'')+' '+p.n.toLowerCase(),k=shopKind(p);
  if(/funeral|funebr|onoranz/.test(t))return'funebre';
  if(p.c===5||p.c===6||/bank|banca|banco di|post_office|poste|townhall|comune|carabinier|police|finanza|insurance|assicura|travel_agency|agenzia viaggi|office|notai|commercialist/.test(t))return'ufficio';
  if(/shoes|calzat/.test(t))return'scarpe';
  if(k==='abiti')return'abiti';if(k==='bar'||k==='ristorante'||k==='armeria'||k==='market'||k==='forno'||k==='farmacia'||k==='tabacchi'||k==='ferramenta'||k==='fioraio'||k==='parrucchiere')return k;
  return'negozio';}
// le stanze che restano come sono (disegnate a mano): Supio, Cardinale, Nazionale, Centrale, studio, ospedale, Hangar...
const GEN_SKIP=new Set(['pizzeria','cardinale','gelateria','centrale']);
// ---------- geometria ----------
function polyClip(P,inside,cut){const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=inside(a),ib=inside(b);if(ia)out.push(a);if(ia!==ib)out.push(cut(a,b));}return out;}
function clipRect(P,x0,y0,x1,y1){const lx=(a,b,x)=>{const t=(x-a[0])/(b[0]-a[0]);return[x,a[1]+(b[1]-a[1])*t];},ly=(a,b,y)=>{const t=(y-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,y];};
  P=polyClip(P,p=>p[0]>=x0,(a,b)=>lx(a,b,x0));P=polyClip(P,p=>p[0]<=x1,(a,b)=>lx(a,b,x1));P=polyClip(P,p=>p[1]>=y0,(a,b)=>ly(a,b,y0));return polyClip(P,p=>p[1]<=y1,(a,b)=>ly(a,b,y1));}
// toglie i punti che fanno schegge e scalini minuscoli dei dati (triangolo con i vicini sotto la soglia, in unità²)
function polySimp(Q,amin){Q=Q.slice();let k=true;while(k&&Q.length>3){k=false;let bi=-1,ba=amin;for(let i=0;i<Q.length;i++){const a=Q[(i+Q.length-1)%Q.length],b=Q[i],c=Q[(i+1)%Q.length],ar=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2;if(ar<ba){ba=ar;bi=i;}}
  if(bi>=0){Q.splice(bi,1);k=true;}}return Q;}
// distanza dal bordo del contorno (in unità dell'interno)
function polyDist(F,x,y){let m=1e18;const n=F.length;for(let k=0;k<n;k+=2){const k2=(k+2)%n;m=Math.min(m,segD2(x,y,F[k],F[k+1],F[k2],F[k2+1]));}return Math.sqrt(m);}
// 0.29: celle dove si può arredare (dentro il contorno, lontane dal muro) e il rettangolo più grande fatto solo di quelle.
// Prima si usava un rettangolo per righe: con le forme storte (bar Impero, a triangolo) falliva e si prendeva il riquadro intero, fuori dalla stanza.
function genMask(I){const g=3,nx=Math.ceil(I.w/g),ny=Math.ceil(I.h/g),m=new Uint8Array(nx*ny),d=IWALL+3;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=i*g+g/2,y=j*g+g/2;m[j*nx+i]=pip(I.polyF,x,y)&&polyDist(I.polyF,x,y)>=d?1:0;}return{g,nx,ny,m};}
function maxRectM(M,ya,yb,needX){const {g,nx,ny,m}=M,j0=Math.max(0,Math.ceil(ya/g)),j1=Math.min(ny-1,Math.floor(yb/g)-1),h=new Int16Array(nx);let best=null,ba=0;
  for(let j=j0;j<=j1;j++){for(let i=0;i<nx;i++)h[i]=m[j*nx+i]?h[i]+1:0;
    for(let i=0;i<nx;i++){let mh=1e9;for(let k=i;k<nx;k++){if(!h[k])break;mh=Math.min(mh,h[k]);const x0=i*g,x1=(k+1)*g;if(needX!=null&&!(x0<=needX&&x1>=needX))continue;
      const a=(x1-x0)*Math.min(mh*g,x1-x0+120)*g;if(a>ba){ba=a;best={x0,x1,y0:(j-mh+1)*g,y1:(j+1)*g};}}}}
  return best&&best.x1-best.x0>=24&&best.y1-best.y0>=18?best:null;}
// un mobile sta dentro la stanza se i suoi angoli sono dentro il contorno e non entrano nel muro
function genInside(I,x,y,w,h){return[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].every(([u,v])=>pip(I.polyF,u,v)&&polyDist(I.polyF,u,v)>=IWALL-2.5);}
// l'edificio del locale: quello che contiene il punto, o il più vicino alla porta
function genFootprint(p){const d=doorOf(p)||{x:p.x,y:p.y};let best=null,bd=1e18;const cx=Math.floor(d.x/BCS),cy=Math.floor(d.y/BCS);
  for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){const c=bgrid[j*BGW+i];if(!c)continue;for(const f of c){if(f.L!==4||f.hard)continue;const P=f.p;
    let m=pip(P,p.x,p.y)?-1:1e18;if(m>0)for(let k=0;k<P.length;k+=2){const k2=(k+2)%P.length;m=Math.min(m,segD2(d.x,d.y,P[k],P[k+1],P[k2],P[k2+1]));}if(m<bd){bd=m;best=f;}}}
  return bd<60*60?{f:best,d}:{f:null,d};}
// pianta in coordinate dell'interno: porta in basso (y = I.h), x da 0 a I.w; toWorld per tornare indietro (finestre)
function genPlan(p,R){const {f,d}=genFootprint(p);let P,ax,ay,nx,ny;
  if(f){const W=f.p,n=W.length/2;let bi=0,bm=1e18;for(let k=0;k<n;k++){const k2=(k+1)%n,m=segD2(d.x,d.y,W[2*k],W[2*k+1],W[2*k2],W[2*k2+1]);if(m<bm){bm=m;bi=k;}}
    const k2=(bi+1)%n,Ax=W[2*bi],Ay=W[2*bi+1],Bx=W[2*k2],By=W[2*k2+1],L=Math.hypot(Bx-Ax,By-Ay)||1;nx=-(By-Ay)/L;ny=(Bx-Ax)/L;
    const t=clamp(((d.x-Ax)*(Bx-Ax)+(d.y-Ay)*(By-Ay))/(L*L),.05,.95);ax=Ax+(Bx-Ax)*t;ay=Ay+(By-Ay)*t;if(pip(W,ax+nx*6,ay+ny*6)){nx=-nx;ny=-ny;}
    P=[];for(let k=0;k<n;k++)P.push([W[2*k],W[2*k+1]]);}
  else{// senza edificio nei dati: una stanza un po' storta inventata, sempre uguale
    ax=d.x;ay=d.y;const a=d.a!==undefined?d.a:0;nx=Math.cos(a);ny=Math.sin(a);const tx=-ny,ty=nx,w=55+R()*30,dp=90+R()*40,sk=(R()-.5)*20;
    P=[[ax-tx*w,ay-ty*w],[ax+tx*w,ay+ty*w],[ax+tx*(w+sk)-nx*dp,ay+ty*(w+sk)-ny*dp],[ax-tx*(w-sk*.5)-nx*(dp+sk),ay-ty*(w-sk*.5)-ny*(dp+sk)]];}
  // girata: la normale verso la strada diventa +y
  const th=Math.PI/2-Math.atan2(ny,nx),c=Math.cos(th),s=Math.sin(th),rot=([x,y])=>{x=(x-ax)*IKM;y=(y-ay)*IKM;return[c*x-s*y,s*x+c*y];};
  let Q=P.map(rot);Q=polySimp(clipRect(Q,-IHALF,-IDEEP,IHALF,0),40);
  let x0=1e9,x1=-1e9,y0=1e9;for(const q of Q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);}
  // locali troppo stretti o poco profondi: si allargano un poco (le persone del gioco sono grandi)
  const sx=Math.max(1,100/Math.max(1,x1-x0)),sy=Math.max(1,120/Math.max(1,-y0));Q=Q.map(([x,y])=>[x*sx,y*sy]);x0*=sx;x1*=sx;y0*=sy;
  const w=Math.ceil(x1-x0),h=Math.ceil(-y0);Q=Q.map(([x,y])=>[x-x0,y+h]);
  const toWorld=(X,Y)=>{const x=(X+x0)/sx,y=(Y-h)/sy,wx=(c*x+s*y)/IKM,wy=(-s*x+c*y)/IKM;return[ax+wx,ay+wy];};
  // i lati nati dal ritaglio (confini con i locali accanto) non hanno finestre
  const cut=(a,b)=>{const ox=x0,isX=v=>Math.abs(v-(-IHALF*sx-ox))<1.5||Math.abs(v-(IHALF*sx-ox))<1.5;return(isX(a[0])&&isX(b[0])&&Math.abs(a[0]-b[0])<1.5)||(Math.abs(a[1]-(h-IDEEP*sy))<1.5&&Math.abs(b[1]-(h-IDEEP*sy))<1.5);};
  return{Q,w,h,doorX:clamp(-x0,IDOOR/2+IWALL+2,w-IDOOR/2-IWALL-2),toWorld,bld:f,cut};}
// ---------- libreria di mobili (luce da in alto a sinistra) ----------
const shadeC=(c,k)=>shade(c,k);
function mBox(g,x,y,w,h,col,r,lift){g.save();g.translate(x,y);g.fillStyle='rgba(0,0,0,.28)';rrcG(g,2,3,w,h,r);g.fillStyle=col;rrcG(g,0,0,w,h,r);
  const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'rgba(255,250,235,'+(lift||.22)+')');gr.addColorStop(.5,'rgba(255,250,235,0)');gr.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=gr;rrcG(g,0,0,w,h,r);
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=.6;g.beginPath();if(g.roundRect)g.roundRect(0,0,w,h,r||0);else g.rect(0,0,w,h);g.stroke();g.restore();}
function rrcG(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r||0);else g.rect(x,y,w,h);g.fill();}
function mDisc(g,x,y,r,col){g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.arc(x+1.5,y+2,r,0,6.283);g.fill();const gr=g.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);gr.addColorStop(0,shade(col,.25));gr.addColorStop(1,shade(col,-.18));
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=.5;g.stroke();}
function mChair(g,x,y,a,col){g.save();g.translate(x,y);g.rotate(a);mBox(g,-3.6+0,-3.6,7.2,7.2,col,1.5);g.restore();}
const MOB={
  // bancone del bar: corpo in legno, piano in marmo, macchina del caffè, spillatori, cassa, tazzine
  bancone(g,w,h,o){mBox(g,0,0,w,h,o.legno,2);g.fillStyle=o.piano||'#e9e4da';rrcG(g,1.5,1.5,w-3,h-3,1.5);g.fillStyle='rgba(120,110,100,.18)';for(let i=0;i<6;i++){g.fillRect(2+((i*13)%(w-4)),2+((i*7)%(h-4)),3,.5);}
    const long=h>w,L=long?h:w;const at=f=>long?[w/2,f*h]:[f*w,h/2];
    {const [x,y]=at(.12);g.save();g.translate(x,y);mBox(g,-6,-4.5,12,9,'#5a5d63',1);g.fillStyle='#c9ccd2';g.fillRect(-4,-3,8,2);g.fillStyle='#222';g.beginPath();g.arc(-2.2,1.6,1.1,0,6.283);g.arc(2.2,1.6,1.1,0,6.283);g.fill();g.restore();}
    if(o.spina){const [x,y]=at(.42);for(let k=-1;k<=1;k++){const px=long?x:x+k*3,py=long?y+k*3:y;mDisc(g,px,py,1.2,'#c9ccd2');}}
    {const [x,y]=at(.78);g.save();g.translate(x,y);mBox(g,-4,-3,8,6,'#2b2b2e',1);g.fillStyle='#7be38f';g.fillRect(-2.5,-2,5,1.4);g.restore();}
    for(let i=0;i<4;i++){const [x,y]=at(.25+i*.1);mDisc(g,x+(long?2.5:0),y+(long?0:2.5),1,'#f4f1ea');}},
  // mensole con le bottiglie, contro il muro
  bottiglie(g,w,h,o){mBox(g,0,0,w,h,shade(o.legno,-.15),1);const long=h>w,n=Math.floor((long?h:w)/2.6),C=['#2f7d4f','#7a1f1f','#e0a526','#c9ccd2','#3a2a1e','#8fbf6a','#b8312f'],R=rnd(o.seed||3);
    for(let i=0;i<n;i++){const c=C[(R()*C.length)|0],x=long?w*.5:2+i*2.6,y=long?2+i*2.6:h*.5;mDisc(g,x,y,1.05,c);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x-.4,y-.6,.4,.4);}},
  sgabello(g,w,h,o){mDisc(g,w/2,h/2,w/2,'#3a3d42');mDisc(g,w/2,h/2,w/2-1.2,o.pelle||'#8a2a24');},
  tavolo(g,w,h,o){const r=Math.min(w,h)/2;if(o.tondo){mDisc(g,w/2,h/2,r,o.col||'#cfc6b4');g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.arc(w/2-r*.3,h/2-r*.3,r*.35,0,6.283);g.fill();}else mBox(g,0,0,w,h,o.col||'#cfc6b4',1.5);
    if(o.apparecchiato){g.fillStyle=o.tovaglia||'#f4f1ea';if(o.tondo){g.beginPath();g.arc(w/2,h/2,r-1.5,0,6.283);g.fill();}else rrcG(g,1.2,1.2,w-2.4,h-2.4,1);
      if(o.quadri){g.fillStyle='rgba(176,58,46,.55)';for(let i=0;i<w-2;i+=4)for(let j=0;j<h-2;j+=4)if(((i+j)/4)%2<1)g.fillRect(1.2+i,1.2+j,2,2);}
      for(const [px,py] of [[w*.5,3.4],[w*.5,h-3.4],[3.4,h*.5],[w-3.4,h*.5]].slice(0,o.posti||4)){mDisc(g,px,py,2.1,'#fbfaf6');g.strokeStyle='rgba(0,0,0,.15)';g.beginPath();g.arc(px,py,1.3,0,6.283);g.stroke();}
      mDisc(g,w/2+2,h/2-1.5,1,'rgba(200,225,235,.9)');}
    else if(o.tazze){mDisc(g,w/2-2,h/2,1.2,'#f4f1ea');mDisc(g,w/2+2.4,h/2+1,1.1,'#d9a441');}},
  frigoGelati(g,w,h){mBox(g,0,0,w,h,'#e8ecef',2);g.fillStyle='rgba(160,210,235,.6)';rrcG(g,1.5,1.5,w-3,h-3,1.5);const C=['#f2d1dc','#fbe3a1','#c99a6b','#b8e0b0','#f4f1ea','#6b4a33'];for(let i=0;i<6;i++){g.fillStyle=C[i];g.fillRect(2.5+(i%3)*(w-5)/3,2.5+((i/3)|0)*(h-5)/2,(w-5)/3-1,(h-5)/2-1);}},
  slot(g,w,h){mBox(g,0,0,w,h,'#2a2340',1.5);g.fillStyle='#ffcf3a';g.fillRect(2,2,w-4,3);g.fillStyle='#ff5fd2';g.fillRect(2,h-4,w-4,2);g.fillStyle='rgba(120,220,255,.8)';g.fillRect(3,6,w-6,h-11);},
  balilla(g,w,h){mBox(g,0,0,w,h,'#5b3a24',2);g.fillStyle='#2f8a3c';rrcG(g,2,2,w-4,h-4,1);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.5;g.strokeRect(3,3,w-6,h-6);g.beginPath();g.moveTo(w/2,3);g.lineTo(w/2,h-3);g.stroke();
    g.strokeStyle='#c9ccd2';g.lineWidth=.7;for(let i=1;i<8;i++){const x=i*w/8;g.beginPath();g.moveTo(x,-2);g.lineTo(x,h+2);g.stroke();for(let j=0;j<3;j++){g.fillStyle=i%2?'#c0392b':'#2c5aa0';g.fillRect(x-1,h*(.25+j*.25)-1,2,2);}}},
  fornoLegna(g,w,h){mBox(g,0,0,w,h,'#8a7a6a',4);g.fillStyle='#a8452f';g.beginPath();g.ellipse(w/2,h/2,w/2-3,h/2-3,0,0,6.283);g.fill();g.fillStyle='#3a2018';g.beginPath();g.ellipse(w/2,h-6,w*.22,4,0,0,6.283);g.fill();
    const gr=g.createRadialGradient(w/2,h-6,0,w/2,h-6,w*.3);gr.addColorStop(0,'rgba(255,170,60,.9)');gr.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=gr;g.fillRect(0,h*.4,w,h*.6);},
  cucina(g,w,h){mBox(g,0,0,w,h,'#b9bec6',1.5);for(let i=0;i<Math.max(2,Math.floor(w/12));i++){g.fillStyle='#2b2b2e';g.beginPath();g.arc(6+i*11,h/2,3.6,0,6.283);g.fill();g.strokeStyle='#5a5d63';g.lineWidth=.6;g.beginPath();g.arc(6+i*11,h/2,2,0,6.283);g.stroke();}},
  lavello(g,w,h){mBox(g,0,0,w,h,'#c9ccd2',1.5);g.fillStyle='#8f969e';rrcG(g,2,2,w-4,h-4,2);g.fillStyle='#e8ecef';g.fillRect(w/2-.6,1,1.2,3);},
  frigo(g,w,h){mBox(g,0,0,w,h,'#eef0f2',1.5,.35);g.fillStyle='#b9bec6';g.fillRect(w-3,2,1.2,h-4);},
  // scaffale pieno di merce del tipo giusto
  scaffale(g,w,h,o){mBox(g,0,0,w,h,o.legno||'#8a6a48',1);const long=h>w,L=long?h:w,D=long?w:h,R=rnd(o.seed||5),T=o.merce||'scatole';
    const C={scatole:['#c9a574','#a8845a','#d9c09a'],abiti:['#2c5aa0','#b8312f','#f2f0ea','#1d1d1f','#7a8a4a','#d98a3a','#8e44ad'],scarpe:['#f2f0ea','#1d1d1f','#c0392b','#2c5aa0','#d9a441','#6b4a33'],
      alimentari:['#e8473b','#f2b632','#2f9e57','#2c5aa0','#f4f1ea','#d98a3a'],farmaci:['#f4f6f7','#d9eef2','#2f9e57','#e8ecef'],metallo:['#8f969e','#b9bec6','#5a5d63','#c0392b'],
      pane:['#d9a441','#c98a3a','#e8c17a'],fiori:['#e8473b','#f2b632','#f2d1dc','#ffffff','#8e44ad'],riviste:['#e8473b','#2c5aa0','#f2b632','#f4f1ea','#2f9e57'],libri:['#b8312f','#2c5aa0','#e0a526','#2f7d4f','#ddd']}[T]||['#888'];
    for(let i=0;i<L-2;i+=T==='abiti'?1.6:T==='scarpe'?4:2.6){const c=C[(R()*C.length)|0],x=long?1.2:1+i,y=long?1+i:1.2,ww=long?D-2.4:(T==='abiti'?1.3:T==='scarpe'?3.4:2.2),hh=long?(T==='abiti'?1.3:T==='scarpe'?3.4:2.2):D-2.4;
      g.fillStyle=c;if(T==='scarpe'){g.beginPath();g.ellipse(x+ww/2,y+hh/2,ww*.45,hh*.35,0,0,6.283);g.fill();}else g.fillRect(x,y,ww,hh);}
    g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,0,long?1:w,long?h:1);},
  stender(g,w,h,o){g.strokeStyle='#8f969e';g.lineWidth=1;g.beginPath();g.arc(w/2,h/2,w/2-1,0,6.283);g.stroke();const R=rnd(o.seed||7),C=['#2c5aa0','#b8312f','#f2f0ea','#1d1d1f','#7a8a4a','#d98a3a'];
    for(let a=0;a<6.28;a+=.35){g.fillStyle=C[(R()*C.length)|0];g.save();g.translate(w/2+Math.cos(a)*(w/2-1),h/2+Math.sin(a)*(w/2-1));g.rotate(a);g.fillRect(-1.6,-.6,3.2,1.2);g.restore();}},
  manichino(g,w,h,o){mDisc(g,w/2,h/2,w/2,o.col||'#b8312f');mDisc(g,w/2,h/2,w*.2,'#e8dcc8');},
  camerino(g,w,h){mBox(g,0,0,w,h,'#d9d2c3',1);g.fillStyle='#7a1f3a';g.fillRect(0,h-3,w,3);for(let i=1;i<w;i+=2.5){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(i,h-3,.8,3);}g.fillStyle='rgba(255,255,255,.4)';g.fillRect(2,2,w-4,1.5);},
  tavoloScarpe(g,w,h,o){mBox(g,0,0,w,h,'#e8e4da',1.5);const R=rnd(o.seed||9),C=['#f2f0ea','#1d1d1f','#c0392b','#2c5aa0','#d9a441'];for(let i=0;i<Math.floor(w/7);i++){g.fillStyle=C[(R()*C.length)|0];for(const dy of[-1.7,1.7]){g.beginPath();g.ellipse(4+i*7,h/2+dy,2.8,1.4,0,0,6.283);g.fill();}}},
  pouf(g,w,h){mDisc(g,w/2,h/2,w/2,'#6b4a33');},
  specchio(g,w,h){mBox(g,0,0,w,h,'#c9b98e',1);g.fillStyle='rgba(190,215,230,.85)';g.fillRect(1.2,1.2,w-2.4,h-2.4);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(2,2,Math.min(w,h)*.3,1);},
  cassa(g,w,h,o){mBox(g,0,0,w,h,o.legno||'#6b4a33',1.5);g.fillStyle=o.piano||'#d9d2c3';rrcG(g,1.2,1.2,w-2.4,h-2.4,1);g.save();g.translate(w*.7,h/2);mBox(g,-3.5,-2.5,7,5,'#2b2b2e',1);g.fillStyle='#7be38f';g.fillRect(-2.5,-1.6,5,1.2);g.restore();},
  vetrinaBanco(g,w,h,o){mBox(g,0,0,w,h,o.legno||'#4a3020',1.5);g.fillStyle='rgba(170,215,235,.55)';rrcG(g,1.5,1.5,w-3,h-3,1);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(2.5,2.5,w-5,.7);
    const R=rnd(o.seed||11);if(o.merce==='pane')for(let i=0;i<w/5;i++){g.fillStyle=['#d9a441','#c98a3a','#e8c17a'][(R()*3)|0];g.beginPath();g.ellipse(4+i*5,h/2,2,1.3,R(),0,6.283);g.fill();}
    else if(o.merce==='armeria')for(let i=0;i<w/9;i++){g.fillStyle='#3a3d42';g.fillRect(4+i*9,h/2-1.5,6,3);g.fillStyle='#c9a574';g.fillRect(4+i*9,h/2-.5,2,1);}// scatole e accessori, niente armi in vista
    else for(let i=0;i<w/6;i++){g.fillStyle=['#f2f0ea','#d9a441','#2c5aa0','#c0392b'][(R()*4)|0];g.fillRect(3+i*6,h/2-1.2,3.5,2.4);}},
  rastrelliera(g,w,h){mBox(g,0,0,w,h,'#3a3d42',1);g.fillStyle='#24262a';rrcG(g,1.2,1.2,w-2.4,h-2.4,.8);g.strokeStyle='#8f969e';g.lineWidth=.6;const long=h>w;
    for(let i=2;i<(long?h:w)-1;i+=2.5){g.beginPath();if(long){g.moveTo(1.5,i);g.lineTo(w-1.5,i);}else{g.moveTo(i,1.5);g.lineTo(i,h-1.5);}g.stroke();}
    g.fillStyle='#d9a441';const [lx,ly]=long?[w/2,h/2]:[w/2,h/2];g.fillRect(lx-1.2,ly-1,2.4,2);},// chiusa a chiave
  scrivania(g,w,h,o){mBox(g,0,0,w,h,o.legno||'#6b4a33',1.5);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(1,1,w-2,h-2);
    if(o.pc){g.save();g.translate(w*.35,h*.35);mBox(g,-4,-1.2,8,2.4,'#2b2b2e',.5);g.fillStyle='#3a3d42';g.fillRect(-4.5,2.2,9,3);g.restore();}
    if(o.catalogo){g.fillStyle='#4a2a3a';g.fillRect(w*.55,h*.3,6,4.5);g.fillStyle='#d9c9a8';g.fillRect(w*.55+.6,h*.3+.6,4.8,3.3);}
    if(o.lampada){mDisc(g,w-4,4,2.2,'#d9a441');}
    g.fillStyle='#f4f1ea';g.fillRect(w*.15,h*.55,5,3.5);},
  poltrona(g,w,h,o){mBox(g,0,0,w,h,o.col||'#6b2a2a',3);g.fillStyle=shade(o.col||'#6b2a2a',.15);rrcG(g,2.2,2.2,w-4.4,h-4.4,2);g.fillStyle=shade(o.col||'#6b2a2a',-.25);g.fillRect(0,0,w,2.2);},
  divano(g,w,h,o){mBox(g,0,0,w,h,o.col||'#4a3a5a',3);g.fillStyle=shade(o.col||'#4a3a5a',.12);for(let i=0;i<3;i++)rrcG(g,2+i*(w-4)/3,3,(w-4)/3-1,h-5,1.5);g.fillStyle=shade(o.col||'#4a3a5a',-.25);g.fillRect(0,0,w,2.6);},
  tavolino(g,w,h,o){mBox(g,0,0,w,h,o.col||'#5a4030',1.5);if(o.fiori){mDisc(g,w/2,h/2,2.4,'#f4f1ea');for(let a=0;a<6.28;a+=1.05)mDisc(g,w/2+Math.cos(a)*1.6,h/2+Math.sin(a)*1.6,1,['#f2d1dc','#ffffff','#e8c3e8'][(a*2|0)%3]);}},
  vasoFiori(g,w,h,o){mDisc(g,w/2,h/2,w/2,'#c9b98e');const C=o.colori||['#f4f1ea','#f2d1dc','#e8c3e8','#fbe3a1'];for(let a=0;a<6.28;a+=.7)mDisc(g,w/2+Math.cos(a)*w*.25,h/2+Math.sin(a)*w*.25,w*.16,C[(a*3|0)%C.length]);mDisc(g,w/2,h/2,w*.15,'#6f8a3a');},
  pianta(g,w,h){mDisc(g,w/2,h/2,w*.3,'#8a5a3a');const C=['#2f5a2a','#3f7a34','#4f8f3c','#2a4a24'];for(let a=0;a<6.28;a+=.6){g.save();g.translate(w/2,h/2);g.rotate(a);g.fillStyle=C[(a*5|0)%4];g.beginPath();g.ellipse(w*.28,0,w*.26,w*.1,0,0,6.283);g.fill();g.restore();}},
  tappeto(g,w,h,o){g.fillStyle=o.col||'#7a2a2a';rrcG(g,0,0,w,h,1);g.strokeStyle=o.bordo||'#d9b46a';g.lineWidth=1.2;g.strokeRect(2.5,2.5,w-5,h-5);g.strokeStyle='rgba(255,255,255,.15)';g.lineWidth=.6;g.strokeRect(5,5,w-10,h-10);},
  sportello(g,w,h){mBox(g,0,0,w,h,'#c9c2b4',1);g.fillStyle='#e8e4da';rrcG(g,1,1,w-2,h-2,1);const n=Math.max(2,Math.floor(w/26));for(let i=0;i<=n;i++){g.fillStyle='rgba(160,200,220,.7)';g.fillRect(i*(w/n)-.8,-2.5,1.6,h*.45);}
    for(let i=0;i<n;i++){g.fillStyle='rgba(170,215,235,.45)';g.fillRect(i*(w/n)+1.5,-2.5,w/n-3,2);}},
  eliminacode(g,w,h){mBox(g,0,0,w,h,'#c0392b',1);g.fillStyle='#f4f1ea';g.fillRect(1.5,1.5,w-3,2);},
  schedario(g,w,h){mBox(g,0,0,w,h,'#8f969e',1);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=.5;const long=h>w;for(let i=4;i<(long?h:w);i+=5){g.beginPath();if(long){g.moveTo(1,i);g.lineTo(w-1,i);}else{g.moveTo(i,1);g.lineTo(i,h-1);}g.stroke();}},
  scatole(g,w,h,o){const R=rnd(o.seed||13);for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8)if(R()<.8)mBox(g,i+.5,j+.5,7,7,['#c9a574','#a8845a','#d9c09a'][(R()*3)|0],.5);},
  wc(g,w,h){mBox(g,0,0,w,h*.35,'#eef0f2',1);g.fillStyle='#f4f6f7';g.beginPath();g.ellipse(w/2,h*.62,w*.4,h*.36,0,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.5;g.stroke();},
  gondola(g,w,h,o){MOB.scaffale(g,w,h,{merce:o.merce||'alimentari',seed:o.seed,legno:'#c9ccd2'});},
  lavatesta(g,w,h){mBox(g,0,0,w,h,'#2b2b2e',2);g.fillStyle='#eef0f2';g.beginPath();g.ellipse(w/2,h*.35,w*.32,h*.22,0,0,6.283);g.fill();},
  quadro(g,w,h,o){mBox(g,0,0,w,h,'#7a5a3a',.5);const R=rnd(o.seed||17);g.fillStyle=['#6f8aa8','#8aa86f','#c9a574','#a86f6f'][(R()*4)|0];g.fillRect(1.2,1.2,w-2.4,h-2.4);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(1.2,1.2,w-2.4,(h-2.4)*.4);},
  insegna(g,w,h,o){mBox(g,0,0,w,h,o.col||'#2b2b2e',1);g.fillStyle=o.testo||'#f2b632';g.font='800 '+(Math.min(h*.7,6))+'px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.l||'',w/2,h/2+.3);},
  // croce verde della farmacia, accesa
  croce(g,w,h){const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.8);gr.addColorStop(0,'rgba(80,230,120,.45)');gr.addColorStop(1,'rgba(80,230,120,0)');g.fillStyle=gr;g.fillRect(-w*.3,-h*.3,w*1.6,h*1.6);
    const t=w*.32;g.fillStyle='#1f7a3a';g.fillRect(w/2-t/2-.6,-.6,t+1.2,h+1.2);g.fillRect(-.6,h/2-t/2-.6,w+1.2,t+1.2);g.fillStyle='#4ee07a';g.fillRect(w/2-t/2,0,t,h);g.fillRect(0,h/2-t/2,w,t);
    g.fillStyle='rgba(255,255,255,.55)';g.fillRect(w/2-t/2+.6,.6,t*.35,h-1.2);},
  // espositore girevole con le scatole (creme, cerotti, caramelle)
  espositore(g,w,h,o){mDisc(g,w/2,h/2,w/2,'#e8ecef');const R=rnd(o.seed||21),C=['#f4f6f7','#2f9e57','#d9eef2','#e8473b','#f2b632','#6fa8dc'];
    for(let a=0;a<6.28;a+=.52){g.fillStyle=C[(R()*C.length)|0];g.save();g.translate(w/2+Math.cos(a)*w*.33,h/2+Math.sin(a)*w*.33);g.rotate(a);g.fillRect(-1.6,-1.2,3.2,2.4);g.restore();}
    mDisc(g,w/2,h/2,w*.14,'#8f969e');},
  bersaglio(g,w,h){mBox(g,0,0,w,h,'#e8e4da',.5);for(let r=w*.42,i=0;r>.5;r-=w*.1,i++){g.fillStyle=i%2?'#f4f1ea':'#1d1d1f';g.beginPath();g.arc(w/2,h/2,r,0,6.283);g.fill();}},
};
// ---------- pavimenti ----------
function paintFloor(g,type,w,h,R,P){g.save();
  const base={graniglia:'#d8cfbf',cementine:'#e5ddcc',piastrelle:'#e8e6e1',parquet:'#a87a4f',cotto:'#b8664a',linoleum:'#c9cfc6'}[type]||'#ddd';g.fillStyle=base;g.fillRect(-IPAD,-IPAD,w+2*IPAD,h+2*IPAD);
  if(type==='graniglia'){for(let i=0;i<(w*h)/5;i++){g.fillStyle=['rgba(80,70,60,.35)','rgba(255,255,255,.5)','rgba(160,110,80,.35)','rgba(60,80,90,.3)'][(R()*4)|0];g.fillRect(R()*w,R()*h,.6+R()*.9,.6+R()*.9);}
    g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=.4;for(let x=0;x<w;x+=20){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}for(let y=0;y<h;y+=20){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    g.strokeStyle='rgba(120,60,40,.35)';g.lineWidth=2.5;g.strokeRect(10,10,w-20,h-20);}
  else if(type==='cementine'){const T=12,C1=['#6a8aa0','#a0523a','#5a7a5a','#3a4a6a'],C2=['#e0c070','#d9d2c3','#c08060'],c1=C1[(R()*4)|0],c2=C2[(R()*3)|0];
    for(let x=0;x<w;x+=T)for(let y=0;y<h;y+=T){g.fillStyle=((x+y)/T)%2?'#ece5d4':'#e2d9c6';g.fillRect(x,y,T,T);g.globalAlpha=.55;g.fillStyle=c1;g.beginPath();g.moveTo(x+T/2,y+1.5);g.lineTo(x+T-1.5,y+T/2);g.lineTo(x+T/2,y+T-1.5);g.lineTo(x+1.5,y+T/2);g.closePath();g.fill();
      g.fillStyle=c2;g.beginPath();g.arc(x+T/2,y+T/2,1.8,0,6.283);g.fill();g.fillStyle=c1;for(const [cx,cy] of[[x,y],[x+T,y],[x,y+T],[x+T,y+T]]){g.beginPath();g.arc(cx,cy,1.6,0,6.283);g.fill();}g.globalAlpha=1;}
    g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=.3;for(let x=0;x<w;x+=T){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}for(let y=0;y<h;y+=T){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}}
  else if(type==='piastrelle'){const T=10;for(let x=0;x<w;x+=T)for(let y=0;y<h;y+=T){g.fillStyle=`rgba(0,0,0,${.02+R()*.04})`;g.fillRect(x,y,T,T);}g.strokeStyle='rgba(120,115,105,.45)';g.lineWidth=.5;
    for(let x=0;x<w;x+=T){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}for(let y=0;y<h;y+=T){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}}
  else if(type==='parquet'){const pw=4.2;for(let y=0,i=0;y<h;y+=pw,i++){let x=-(i*13)%30;while(x<w){const L=18+R()*22;g.fillStyle=shade(base,(R()-.5)*.22);g.fillRect(x,y,L,pw);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y,.4,pw);
      g.fillStyle='rgba(60,30,10,.12)';g.fillRect(x+3,y+pw*.4,L-6,.35);x+=L;}g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,y,w,.35);}}
  else if(type==='cotto'){const T=12;for(let y=0,j=0;y<h;y+=T/2,j++)for(let x=-(j%2)*T/2;x<w;x+=T){g.fillStyle=shade(base,(R()-.5)*.25);g.fillRect(x+.4,y+.4,T-.8,T/2-.8);}}
  else if(type==='linoleum'){for(let i=0;i<(w*h)/30;i++){g.fillStyle=R()<.5?'rgba(255,255,255,.18)':'rgba(0,0,0,.06)';g.fillRect(R()*w,R()*h,1.2,1.2);}g.strokeStyle='rgba(0,0,0,.08)';g.lineWidth=.6;for(let x=0;x<w;x+=36){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}}
  g.restore();}
// ---------- generatore ----------
function genInterior1(p,old,salt){const seed=Math.abs(((p.x|0)*73856093)^((p.y|0)*19349663))%100000+1+salt*7919,R=rnd(seed),pk=a=>a[(R()*a.length)|0],K=genKind(p),pl=genPlan(p,R);
  const I={name:old.name||p.n,kind:K,gen:1,w:pl.w,h:pl.h,poly:pl.Q,polyF:pl.Q.flat(),floors:[],walls:[],solids:[],chairs:[],npcs:[],svc:[],stairs:[],items:[],rooms:[],lights:[],talk:old.talk,party:old.party,sign:K==='farmacia'?null:old.sign};
  I.door={x:pl.doorX,w:IDOOR};I.spawn=[pl.doorX,I.h-20];
  const legni=['#6b4a33','#8a6a48','#4a3020','#7a5236','#5a3d2a','#9a7552'],legno=pk(legni),pareti=['#ece4d2','#e8dcc6','#efe9dc','#e2d6c0','#e9e0cf'];I.pareti=pareti[(R()*pareti.length)|0];
  // finestre: lati che danno sulla strada (provato 3 m fuori dal lato), più la vetrina accanto alla porta
  const Q=pl.Q,n=Q.length;I.win=[];for(let i=0;i<n;i++){const a=Q[i],b=Q[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<26||pl.cut(a,b))continue;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
    let nx=(b[1]-a[1])/L,ny=-(a[0]-b[0])/L;if(pip(I.polyF,mx+nx*4,my+ny*4)){nx=-nx;ny=-ny;}const door=Math.abs(my-I.h)<1&&Math.abs(ny-1)<.05;
    const [wx,wy]=pl.toWorld(mx+nx*50,my+ny*50);if(door||onRoadAt(wx,wy))I.win.push({a,b,nx,ny,L,door});}
  // ---- zone: davanti (il locale) e, se è profondo, il retro con una o due stanze ----
  let ymin=1e9;for(const q of Q)ymin=Math.min(ymin,q[1]);const M=genMask(I);
  const rect=(ya,yb,nx)=>maxRectM(M,ya,yb,nx);
  const depth=I.h-ymin,PL=PIANTE[p.n];let wy=null;
  if(!PL&&depth>=175&&K!=='ufficio'||depth>=230){wy=Math.round(ymin+clamp(depth*.3,58,95));const fr=rect(wy+IWALL+3,I.h,pl.doorX);
    if(fr&&rect(ymin,wy-IWALL)){const gapX=clamp(R()<.5?fr.x0+16:fr.x1-16,fr.x0+12,fr.x1-12);I.walls.push([0,wy-3,gapX-13,6],[gapX+13,wy-3,I.w-gapX-13,6]);
      const br=rect(ymin,wy-IWALL);const backs={bar:['Magazzino','Bagno'],ristorante:['Cucina','Bagno'],funebre:['Ufficio','Bagno'],armeria:['Retro','Bagno']}[K]||['Magazzino','Bagno'];
      if(br&&br.x1-br.x0>110){const vx=Math.round((gapX<(br.x0+br.x1)/2?br.x1-38:br.x0+38));const vxW=gapX<(br.x0+br.x1)/2?vx:vx;I.walls.push([vxW-3,ymin-4,6,wy-ymin-20]);
        const big=gapX<(br.x0+br.x1)/2?{x0:br.x0,x1:vxW-6,y0:br.y0,y1:br.y1}:{x0:vxW+6,x1:br.x1,y0:br.y0,y1:br.y1},small=gapX<(br.x0+br.x1)/2?{x0:vxW+6,x1:br.x1,y0:br.y0,y1:br.y1}:{x0:br.x0,x1:vxW-6,y0:br.y0,y1:br.y1};
        I.rooms.push({n:backs[0],r:big},{n:backs[1],r:small});}else if(br)I.rooms.push({n:backs[0],r:br});}else wy=null;}
  const F=rect(wy?wy+IWALL+3:ymin,I.h,pl.doorX)||rect(wy?wy+IWALL+3:ymin,I.h)||{x0:IWALL+4,x1:I.w-IWALL-4,y0:(wy||ymin)+12,y1:I.h-12};I.front=F;
  // ---- arredo ----
  const items=I.items,dx=pl.doorX,corr=(x,y,w,h)=>x<dx+IDOOR/2+10&&x+w>dx-IDOOR/2-10&&y+h>I.h-46;
  const hit=(x,y,w,h)=>items.some(o=>!o.nob&&x<o.x+o.w+3&&x+w+3>o.x&&y<o.y+o.h+3&&y+h+3>o.y);
  const inPoly=(x,y,w,h)=>genInside(I,x,y,w,h);
  const add=(k,x,y,w,h,o)=>{o=o||{};if(!inPoly(x,y,w,h)||!o.force&&(corr(x,y,w,h)||(!o.nob&&hit(x,y,w,h))))return null;const it=Object.assign({k,x,y,w,h,seed:(R()*1e4)|0,legno},o);items.push(it);
    if(!o.nob)I.solids.push({r:[x,y,w,h],k:'gen'});return it;};
  const staff=(x,y,a,o)=>{const nn=Object.assign({x,y,a,look:BARTENDER()},o||{});I.npcs.push(nn);return nn;};
  const seat=(x,y,a,act)=>{if(R()<.3)I.npcs.push({x,y,a,look:BARTENDER(),seated:true,act:act||'beve',ph:R()*6});};
  const usedS=new Set(),svcAt=(x,y,i)=>{const s=old.svc&&old.svc[i];if(s){usedS.add(i);I.svc.push(Object.assign({},s,{x,y}));}};
  const tables=(x0,y0,x1,y1,o)=>{const sp=o.sp||34;let nT=0;for(let y=y0+sp/2;y<y1-10;y+=sp)for(let x=x0+sp/2;x<x1-8;x+=sp){if(nT>=(o.max||7))return;const s=o.s||(o.tondo?16:20),tx=x-s/2,ty=y-s/2;
    if(!add('tavolo',tx,ty,s,s,{tondo:o.tondo,apparecchiato:o.app,quadri:o.quadri,col:o.col,tazze:!o.app&&R()<.6,tovaglia:o.tovaglia}))continue;
    for(const [cx,cy,a] of[[tx-6,y,0],[tx+s+6,y,Math.PI],[x,ty-6,Math.PI/2],[x,ty+s+6,-Math.PI/2]].slice(0,o.posti||2)){add('sedia',cx-3.6,cy-3.6,7.2,7.2,{a,col:o.sedia||shade(legno,.1),nob:true});seat(cx,cy,a);}
    nT++;I.lights.push([x,y,26]);}};
  const wallShelves=(merce,d,sides)=>{for(const s of sides){if(s==='L')add('scaffale',F.x0-2,F.y0+4,d,Math.max(20,F.y1-F.y0-52),{merce});if(s==='R')add('scaffale',F.x1-d+2,F.y0+4,d,Math.max(20,F.y1-F.y0-52),{merce});
    if(s==='T')add('scaffale',F.x0+d+4,F.y0-2,F.x1-F.x0-2*d-8,d,{merce});}};
  const fw=F.x1-F.x0,fh=F.y1-F.y0,left=R()<.5;let floor='piastrelle';
  if(K==='bar'){floor=R()<.45?'graniglia':R()<.5?'piastrelle':'cementine';const cx=left?F.x0:F.x1-8,bl=Math.min(fh*.62,110);
    add('bottiglie',cx,F.y0+4,8,bl,{force:true});const kx=left?F.x0+26:F.x1-38;const b=add('bancone',kx,F.y0+8,12,bl-8,{force:true,spina:true,piano:pk(['#e9e4da','#d9d2c3','#2b2b2e'])});
    staff(left?F.x0+16:F.x1-16,F.y0+bl*.45,left?0:Math.PI,{act:'asciuga',ph:R()*6});svcAt(left?kx+22:kx-10,F.y0+bl*.45,0);
    for(let y=F.y0+16;y<F.y0+bl-8;y+=15)add('sgabello',left?kx+15:kx-9,y-3,6,6,{nob:true});
    add('frigoGelati',left?kx-6:kx-6,F.y0+bl+4,24,13);
    const tx0=left?kx+36:0,tx1=left?I.w:kx-26;tables(tx0,wy?wy+IWALL+3:ymin,tx1,I.h-10,{tondo:R()<.6,posti:2});
    if(R()<.5)add('slot',left?F.x1-14:F.x0+2,F.y1-60,12,16);else add('balilla',(tx0+tx1)/2-16,F.y1-62,32,18);
    svcAt(left?kx+22:kx-10,F.y0+bl-4,1);I.lights.push([kx+6,F.y0+bl*.3,34],[kx+6,F.y0+bl*.7,34]);}
  else if(K==='ristorante'){floor=R()<.5?'cotto':'graniglia';const q=R()<.5;tables(F.x0,F.y0,F.x1,F.y1-12,{app:true,quadri:q,posti:R()<.5?4:2,sp:36,s:20,tovaglia:q?'#f4f1ea':pk(['#f4f1ea','#efe0c8'])});
    add('cassa',left?F.x0:F.x1-30,F.y1-34,30,12,{force:true});staff(left?F.x0+15:F.x1-15,F.y1-44,Math.PI/2);svcAt(left?F.x0+15:F.x1-15,F.y1-16,0);svcAt(left?F.x0+40:F.x1-40,F.y1-16,1);
    I.npcs.push(walkerG([[F.x0+20,F.y0+20],[F.x1-20,F.y0+20],[F.x1-20,F.y1-50],[F.x0+20,F.y1-50]]));}
  else if(K==='funebre'){floor='parquet';// sobrio e rispettoso: scrivania, sala d'attesa, fiori e piante, luci calde. Niente bare in vista
    const dl=dx<(F.x0+F.x1)/2,dy=F.y0+20,ddx=dl?F.x1-52:F.x0+6;// scrivania dalla parte opposta alla porta, sala d'attesa dalla parte della porta
    add('tappeto',ddx-6,dy-6,58,46,{nob:true,col:'#5a3a3a',bordo:'#c9a574'});add('scrivania',ddx,dy,44,18,{catalogo:true,lampada:true,legno:'#4a3020'});
    staff(ddx+22,dy-7,Math.PI/2,{look:{...BARTENDER(),shirtHex:'#2b2b30',top:'giubbotto'}});for(const sx of[10,30])add('sedia',ddx+sx-4,dy+24,8,8,{a:-Math.PI/2,col:'#5a3d2a'});
    const wx=dl?F.x0+2:F.x1-18;for(let k=0;k<3;k++)add('poltrona',wx,dy-8+k*20,16,16,{col:'#7a5040'});add('tavolino',dl?wx+19:wx-15,dy+14,12,12,{fiori:true});
    add('vasoFiori',dl?F.x1-14:F.x0,F.y1-48,13,13,{colori:['#f4f1ea','#ffffff','#e8e0f0']});add('pianta',dl?F.x0:F.x1-14,F.y1-30,13,13);add('quadro',ddx+12,F.y0-6,20,4,{nob:true});
    add('vasoFiori',ddx+46,dy+2,12,12,{colori:['#f4f1ea','#fbe3a1']});
    I.lights.push([ddx+22,dy+8,40],[wx+8,dy+30,30]);I.calm=1;I.talk=[['narr','Un ambiente silenzioso e ordinato: luci calde, fiori freschi, poltrone per chi aspetta. Qui si parla piano.']];}
  else if(K==='ufficio'){floor='linoleum';const sy=F.y0+Math.max(30,fh*.42),sw=Math.min(fw-30,150),sx=(F.x0+F.x1)/2-sw/2;add('sportello',sx,sy,sw,12,{force:true});
    const nS=Math.max(2,Math.floor(sw/26));for(let i=0;i<nS;i++)staff(sx+(i+.5)*sw/nS,sy-9,Math.PI/2,{look:{...BARTENDER(),shirtHex:pk(['#f2f0ea','#c9d3e6','#2c3e66'])}});
    for(let i=0;i<nS;i++)add('scrivania',sx+(i+.5)*sw/nS-11,F.y0+2,22,12,{pc:true});add('schedario',F.x0,F.y0,10,Math.min(60,sy-F.y0-14));
    for(let r=0;r<2;r++)for(let c=0;c<Math.floor((fw-60)/12);c++)add('sedia',F.x0+30+c*12,F.y1-70+r*16,8,8,{a:-Math.PI/2,col:'#3a4a6a',nob:false});
    add('eliminacode',dx+IDOOR/2+14,F.y1-48,8,10,{force:true});add('pianta',F.x1-16,F.y1-50,14,14);I.lights.push([sx+sw/2,sy,60]);
    for(let i=0;i<2;i++)if(R()<.7)I.npcs.push({x:F.x0+34+i*24,y:F.y1-66,a:-Math.PI/2,look:BARTENDER(),seated:true});I.talk=[['narr',"Si prende il numero all'ingresso e si aspetta il proprio turno."]];}
  else if(K==='armeria'){floor=R()<.5?'cementine':'graniglia';const vy=F.y0+Math.max(26,fh*.4),vw=Math.min(fw-36,120);add('vetrinaBanco',(F.x0+F.x1)/2-vw/2,vy,vw,14,{merce:'armeria',force:true});
    staff((F.x0+F.x1)/2,vy-10,Math.PI/2);add('rastrelliera',F.x0+10,F.y0-2,fw-20,10,{force:true});add('rastrelliera',F.x0-2,F.y0+14,10,fh*.5);add('rastrelliera',F.x1-8,F.y0+14,10,fh*.5);
    add('scaffale',F.x0-2,F.y1-70,10,40,{merce:'scatole'});add('bersaglio',F.x1-16,F.y1-60,12,12,{nob:true});add('insegna',(F.x0+F.x1)/2-24,F.y0+16,48,8,{l:'ARMERIA',nob:true});
    I.talk=old.talk;I.lights.push([(F.x0+F.x1)/2,vy,40]);}
  else{// negozi: merce del tipo giusto sugli scaffali lungo i muri, al centro esposizione, cassa vicino alla porta
    const T={abiti:'abiti',scarpe:'scarpe',market:'alimentari',forno:'pane',farmacia:'farmaci',tabacchi:'riviste',ferramenta:'metallo',fioraio:'fiori',parrucchiere:'scatole',negozio:/libr|book/i.test(p.n)?'libri':'scatole'}[K]||'scatole';
    floor={abiti:R()<.5?'parquet':'graniglia',scarpe:'parquet',market:'linoleum',forno:'cementine',farmacia:'piastrelle',tabacchi:'graniglia',ferramenta:'linoleum',fioraio:'cotto',parrucchiere:'piastrelle'}[K]||(R()<.5?'graniglia':'cementine');
    if(K==='parrucchiere'){for(let y=F.y0+6;y<F.y1-60;y+=26){add('specchio',left?F.x0-2:F.x1-4,y,6,20,{force:true});add('poltrona',left?F.x0+8:F.x1-24,y+2,16,16,{col:'#2b2b2e'});if(R()<.6)I.npcs.push({x:left?F.x0+16:F.x1-16,y:y+10,a:left?Math.PI:0,look:BARTENDER(),seated:true});}
      add('lavatesta',left?F.x1-22:F.x0+2,F.y0+2,20,24);staff(left?F.x0+34:F.x1-34,F.y0+20,left?Math.PI:0);}
    else wallShelves(T,K==='market'?12:10,fh>90?['L','R','T']:['L','R']);
    const cX0=F.x0+20,cX1=F.x1-20,cY0=F.y0+22,cY1=F.y1-56;
    if(K==='abiti'){for(let y=cY0+12;y<cY1;y+=30)for(let x=cX0+12;x<cX1-8;x+=30)add('stender',x-9,y-9,18,18,{nob:false});add('camerino',left?F.x1-28:F.x0,F.y0+2,28,24,{force:true});
      for(const mx of[dx-IDOOR/2-24,dx+IDOOR/2+12])add('manichino',mx,I.h-IWALL-16,12,12,{col:pk(['#b8312f','#2c5aa0','#1d1d1f']),force:true});}
    else if(K==='scarpe'){for(let y=cY0+6;y<cY1;y+=28)add('tavoloScarpe',(cX0+cX1)/2-20,y,40,14);add('pouf',cX0+2,cY1-12,10,10);add('pouf',cX1-12,cY1-12,10,10);add('specchio',left?F.x1-4:F.x0-2,F.y0+30,6,22,{force:true});}
    else if(K==='market'){for(let x=cX0+6;x<cX1-10;x+=30)add('gondola',x,cY0,12,Math.max(30,cY1-cY0-10),{merce:'alimentari'});add('frigo',F.x0+14,F.y0-2,F.x1-F.x0-28,10,{force:true});}
    else if(K==='forno'||K==='farmacia'||K==='tabacchi'){const vw=Math.min(fw-30,110);add('vetrinaBanco',(F.x0+F.x1)/2-vw/2,F.y0+24,vw,14,{merce:K==='forno'?'pane':'',force:true});staff((F.x0+F.x1)/2,F.y0+15,Math.PI/2);
      if(K==='tabacchi')add('scaffale',F.x1-12,F.y1-80,10,40,{merce:'riviste'});if(K==='farmacia'){// la croce verde accesa sopra il banco, l'espositore in mezzo, la bilancia vicino alla porta
        add('croce',(F.x0+F.x1)/2-7,F.y0+1,14,14,{nob:true});const ex=dx<(F.x0+F.x1)/2?F.x1-34:F.x0+16;add('espositore',ex,F.y1-82,18,18)||add('espositore',ex,F.y0+48,18,18)||add('espositore',(F.x0+F.x1)/2-9,F.y0+48,18,18);
        I.lights.push([(F.x0+F.x1)/2,F.y0+8,30]);}}
    else if(K==='fioraio'){for(let x=cX0;x<cX1;x+=18)add('vasoFiori',x,cY0+10,14,14);add('tavolino',(F.x0+F.x1)/2-16,cY0+40,32,16,{fiori:true});}
    else if(K==='ferramenta'){for(let x=cX0+6;x<cX1-10;x+=30)add('scaffale',x,cY0,12,Math.max(30,cY1-cY0-10),{merce:'metallo',legno:'#8f969e'});}
    else if(K==='negozio'){for(let y=cY0+8;y<cY1;y+=30)add('tavolino',(cX0+cX1)/2-16,y,32,16,{col:'#d9d2c3'});}
    const cassaX=left?F.x0+2:F.x1-34;if(!(K==='forno'||K==='farmacia'||K==='tabacchi'))add('cassa',cassaX,F.y1-42,32,12,{force:true});
    if(!(K==='forno'||K==='farmacia'||K==='tabacchi'||K==='parrucchiere'))staff(cassaX+16,F.y1-50,Math.PI/2);
    svcAt(K==='forno'||K==='farmacia'||K==='tabacchi'?(F.x0+F.x1)/2:cassaX+16,K==='forno'||K==='farmacia'||K==='tabacchi'?F.y0+50:F.y1-20,0);
    if(K!=='parrucchiere'&&fw>70)I.npcs.push(walkerG([[F.x0+18,F.y0+30],[F.x0+18,F.y1-70],[F.x1-18,F.y1-70],[F.x1-18,F.y0+30]],'scaffali'));
    if(old.mann)I.mann=null;I.lights.push([(F.x0+F.x1)/2,(F.y0+F.y1)/2,Math.max(fw,fh)*.45]);}
  // piante e quadri un po' dappertutto, se c'è posto
  for(let i=0;i<3;i++){const c=[[F.x0,F.y1-30],[F.x1-14,F.y1-30],[F.x1-14,F.y0]][i];add('pianta',c[0],c[1],13,13);}
  for(const w of I.win)if(!w.door&&R()<.5)continue;
  // il retro: arredo per stanza
  for(const rm of I.rooms){const r=rm.r,rw=r.x1-r.x0,rh=r.y1-r.y0;
    if(rm.n==='Bagno'){add('wc',r.x0+2,r.y0+2,10,14,{force:true});add('lavello',r.x1-14,r.y0+2,12,9,{force:true});}
    else if(rm.n==='Cucina'){add('cucina',r.x0+2,r.y0+2,Math.min(rw-4,46),12,{force:true});add('lavello',r.x1-18,r.y0+2,16,10,{force:true});if(rw>70)add('fornoLegna',r.x0+4,r.y1-30,30,26,{force:true});add('frigo',r.x1-14,r.y1-26,12,22,{force:true});
      staff(r.x0+20,r.y0+20,-Math.PI/2);}
    else if(rm.n==='Ufficio'||rm.n==='Archivio'){add('scrivania',r.x0+6,r.y0+6,32,14,{pc:true});add('schedario',r.x1-12,r.y0+2,10,Math.min(40,rh-6),{force:true});}
    else{add('scatole',r.x0+2,r.y0+2,Math.min(rw-4,40),Math.min(rh-4,24),{force:true});add('scaffale',r.x1-12,r.y0+2,10,Math.max(16,rh-8),{merce:'scatole',force:true});}}
  // i mobili che non possono mancare: se la disposizione non li ha messi, si cerca un posto libero nella stanza
  {const SZ={stender:[18,18],gondola:[12,30,{merce:'alimentari'}],scaffale:[10,30,{merce:'scatole'}],cassa:[32,12],tavoloScarpe:[40,14],vasoFiori:[14,14],espositore:[18,18],poltrona:[16,16],specchio:[6,20],scrivania:[30,14],tavolo:[20,20]};
    for(const k of GEN_REQ[K]||[]){if(items.some(o=>o.k===k)||!SZ[k])continue;const [w,h,o]=SZ[k];let ok=null;
      for(const f of[1,.7])for(let y=ymin;y<I.h-h*f&&!ok;y+=5)for(let x=0;x<I.w-w*f&&!ok;x+=5)ok=add(k,x,y,w*f,h*f,o);
      if(ok&&k==='cassa'&&!I.npcs.some(n=>!n.seated))staff(ok.x+w/2,ok.y-8,-Math.PI/2);}}
  // gli altri servizi del locale (BEVI, lavoretti...) accanto al primo, se il tipo di locale li prevede
  if(K!=='ufficio'&&K!=='funebre'){const s0=I.svc[0]||{x:(F.x0+F.x1)/2,y:F.y1-30};(old.svc||[]).forEach((s,i)=>{if(!usedS.has(i))I.svc.push(Object.assign({},s,{x:s0.x,y:s0.y+22*(I.svc.length)}));});}
  I.floor=floor;I.legno=legno;
  // le persone in mezzo ai mobili si spostano dove c'è posto
  for(const q of I.npcs)if(!q.seated&&!q.route){if(!intFreeOn(I,q.x,q.y,6)){for(let d=4;d<60;d+=4){let ok=0;for(let a=0;a<6.28&&!ok;a+=.5){const x=q.x+Math.cos(a)*d,y=q.y+Math.sin(a)*d;if(intFreeOn(I,x,y,6)){q.x=x;q.y=y;ok=1;}}if(ok)break;}}}
  // i servizi (ORDINA, COMPRA...) devono stare dove si arriva a piedi dalla porta: se no, sul punto raggiungibile più vicino
  {const {g,nx,q}=genReach(I);for(const s of I.svc){let bd=1e9,bx=s.x,by=s.y;for(const c of q){const x=(c%nx)*g+g/2,y=((c/nx)|0)*g+g/2,d=(x-s.x)**2+(y-s.y)**2;if(d<bd){bd=d;bx=x;by=y;}}if(bd>16*16){s.x=bx;s.y=by;}}}
  // 0.29: luce su tutta la forma della stanza (anche negli angoli storti): dove non arriva una lampada, una luce diffusa più tenue
  for(let y=6;y<I.h;y+=12)for(let x=6;x<I.w;x+=12)if(pip(I.polyF,x,y)&&polyDist(I.polyF,x,y)>=IWALL+3&&!genLit(I,x,y))I.lights.push([x,y,40,1]);
  return I;}
// prova più disposizioni (seme diverso) finché il controllo non trova niente da ridire; se nessuna è perfetta, la migliore
function genInterior(p,old){let best=null;for(let s=0;s<8;s++){const I=genInterior1(p,old,s);I.probs=genCheck(I);if(!I.probs.length)return I;if(!best||I.probs.length<best.probs.length)best=I;}return best;}
// ---------- controllo automatico di un interno (lo usano il generatore, tools/interni-tutti.mjs e lo smoke test) ----------
// mobili che non possono mancare, per tipo di locale
const GEN_REQ={bar:['bancone','bottiglie'],farmacia:['vetrinaBanco','scaffale','croce','espositore'],forno:['vetrinaBanco'],tabacchi:['vetrinaBanco','scaffale'],ristorante:['tavolo','cassa'],
  ufficio:['sportello','scrivania'],funebre:['scrivania','poltrona'],armeria:['vetrinaBanco','rastrelliera'],abiti:['scaffale','cassa','stender'],scarpe:['scaffale','cassa','tavoloScarpe'],
  market:['gondola','cassa'],ferramenta:['scaffale','cassa'],fioraio:['vasoFiori','cassa'],parrucchiere:['poltrona','specchio','cassa'],negozio:['scaffale','cassa']};
const GEN_BANCO=new Set(['bancone','vetrinaBanco','cassa','sportello']);
// da dove si arriva a piedi partendo dalla porta (celle da 4 unità); out = si torna fuori dalla porta
function genReach(I){const S=INT;INT=I;const g=4,nx=Math.ceil(I.w/g),ny=Math.ceil(I.h/g)+3,seen=new Uint8Array(nx*ny),q=[];let out=false;
  try{const sp=intSafeSpot(I.spawn[0],I.spawn[1]),c0=((sp.y/g)|0)*nx+((sp.x/g)|0);q.push(c0);seen[c0]=1;
    for(let h=0;h<q.length;h++){const c=q[h],i=c%nx,j=(c/nx)|0;if(j*g+g/2>I.h-IWALL-4&&Math.abs(i*g+g/2-I.door.x)<I.door.w/2)out=true;
      for(const [di,dj] of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj,k=b*nx+a;if(a<0||b<0||a>=nx||b>=ny||seen[k])continue;if(b*g+g/2<=I.h&&intFree(a*g+g/2,b*g+g/2,7)){seen[k]=1;q.push(k);}}}}
  finally{INT=S;}
  const near=(x,y,d)=>q.some(c=>((c%nx)*g+g/2-x)**2+(((c/nx)|0)*g+g/2-y)**2<=d*d);return{g,nx,q,out,near};}
// un punto è illuminato se sta sotto una lampada o nella luce di una finestra
function genLit(I,x,y){for(const L of I.lights)if((x-L[0])**2+(y-L[1])**2<(L[2]*.95)**2)return true;
  for(const w of I.win){const mx=(w.a[0]+w.b[0])/2,my=(w.a[1]+w.b[1])/2;if(segD2(x,y,w.a[0],w.a[1],w.b[0],w.b[1])<40*40&&(x-mx)*w.nx+(y-my)*w.ny<=0)return true;}return false;}
function genCheck(I){const P=[],it=I.items||[],has=k=>it.some(o=>o.k===k);if(!I.polyF)return['senza contorno'];
  for(const k of GEN_REQ[I.kind]||[])if(!has(k))P.push('manca '+k);
  for(const o of it)if(!genInside(I,o.x,o.y,o.w,o.h)){P.push('mobile fuori forma ('+o.k+')');break;}
  const Rh=genReach(I);if(!Rh.out)P.push('uscita irraggiungibile');
  {const S=INT;INT=I;let b=0;for(let y=I.h-30;y<I.h-4;y+=3)if(!intFree(I.door.x,y,7))b++;INT=S;if(b)P.push('mobili davanti alla porta');}
  const staff=I.npcs.filter(n=>!n.seated);if(GEN_REQ[I.kind]&&!staff.length)P.push('senza personale');
  for(const n of I.npcs)if(!pip(I.polyF,n.x,n.y)||polyDist(I.polyF,n.x,n.y)<4){P.push('persona fuori forma');break;}
  for(const n of staff)if(!n.route&&!genLit(I,n.x,n.y)){P.push('personale al buio');break;}
  for(const n of staff)if(!n.route&&!Rh.near(n.x,n.y,42)){P.push('personale irraggiungibile');break;}
  for(const s of I.svc)if(!Rh.near(s.x,s.y,8)){P.push('servizio irraggiungibile');break;}
  const bc=it.filter(o=>GEN_BANCO.has(o.k));if(bc.length&&I.kind!=='funebre')for(const s of I.svc){const d=Math.min(...bc.map(o=>Math.hypot(Math.max(o.x-s.x,0,s.x-o.x-o.w),Math.max(o.y-s.y,0,s.y-o.y-o.h))));if(d>46){P.push('servizio lontano dal banco ('+s.label+')');break;}}
  for(const L of I.lights)if(!pip(I.polyF,L[0],L[1])){P.push('luce fuori forma');break;}
  let dark=0;for(let y=6;y<I.h;y+=12)for(let x=6;x<I.w;x+=12)if(pip(I.polyF,x,y)&&polyDist(I.polyF,x,y)>=IWALL+3&&!genLit(I,x,y))dark++;if(dark)P.push('zone buie ('+dark+')');
  return P;}
// commesso o cameriere che gira (il commesso si ferma davanti agli scaffali)
function walkerG(route,act){return{x:route[0][0],y:route[0][1],a:0,look:BARTENDER(),route,ri:1,walk:0,wait:0,path:[],act:act||''};}
function intFreeOn(I,x,y,r){const s=INT;INT=I;const ok=intFree(x,y,r);INT=s;return ok;}
// ---------- piante scritte a mano (src/interni.json) ----------
function plannedInterior(p,old,PL){const R=rnd(7),I={name:PL.nome||old.name||p.n,kind:PL.tipo||genKind(p),gen:1,w:PL.w,h:PL.h,floors:[],walls:(PL.muri||[]).map(m=>m.slice()),solids:[],chairs:[],npcs:[],svc:[],stairs:[],items:[],rooms:[],lights:[],
  talk:old.talk,party:old.party,sign:old.sign,pareti:PL.pareti||'#ece4d2',floor:PL.pavimento||'graniglia',legno:PL.legno||'#6b4a33',win:[]};
  I.poly=PL.contorno||[[0,0],[PL.w,0],[PL.w,PL.h],[0,PL.h]];I.polyF=I.poly.flat();I.door={x:PL.porta,w:IDOOR};I.spawn=[PL.porta,PL.h-20];I.front={x0:0,x1:PL.w,y0:0,y1:PL.h};
  for(const m of PL.mobili||[]){const [k,x,y,w,h,o]=m;I.items.push(Object.assign({k,x,y,w,h,seed:(R()*1e4)|0,legno:I.legno},o||{}));if(!(o&&o.nob))I.solids.push({r:[x,y,w,h],k:'gen'});}
  for(const s of PL.persone||[])I.npcs.push({x:s[0],y:s[1],a:s[2]||0,look:BARTENDER(),seated:!!s[3]});
  (PL.servizi||[]).forEach((s,i)=>{const o=old.svc&&old.svc[i];if(o)I.svc.push(Object.assign({},o,{x:s[0],y:s[1]}));});
  for(const r of PL.stanze||[])I.rooms.push({n:r[0],r:{x0:r[1],y0:r[2],x1:r[3],y1:r[4]}});
  for(const l of PL.luci||[])I.lights.push(l);return I;}
// ---------- disegno una volta sola ----------
function paintInterior(I){const W=I.w+2*IPAD,H=I.h+2*IPAD,c=mkCv(Math.ceil(W*ISC),Math.ceil(H*ISC)),g=c.getContext('2d'),R=rnd((I.w*31+I.h*17)|0);g.setTransform(ISC,0,0,ISC,IPAD*ISC,IPAD*ISC);
  g.fillStyle='#0d0e10';g.fillRect(-IPAD,-IPAD,W,H);const P=new Path2D();I.poly.forEach((q,i)=>i?P.lineTo(q[0],q[1]):P.moveTo(q[0],q[1]));P.closePath();
  g.save();g.clip(P);paintFloor(g,I.floor,I.w,I.h,R,I.poly);
  // retro: pavimento diverso (piastrelle in cucina e bagno, cemento in magazzino)
  for(const rm of I.rooms){const r=rm.r;g.save();g.beginPath();g.rect(r.x0-6,r.y0-10,r.x1-r.x0+12,r.y1-r.y0+12);g.clip();paintFloor(g,rm.n==='Bagno'||rm.n==='Cucina'?'piastrelle':rm.n==='Ufficio'?'parquet':'linoleum',I.w,I.h,R);g.restore();}
  // luce dalle finestre sul pavimento e dalla porta
  for(const w of I.win){const mx=(w.a[0]+w.b[0])/2,my=(w.a[1]+w.b[1])/2,gr=g.createLinearGradient(mx,my,mx-w.nx*50,my-w.ny*50);gr.addColorStop(0,'rgba(255,244,210,.32)');gr.addColorStop(1,'rgba(255,244,210,0)');
    g.fillStyle=gr;g.beginPath();const k=w.door?.9:.6,ax=mx+(w.a[0]-mx)*k,ay=my+(w.a[1]-my)*k,bx=mx+(w.b[0]-mx)*k,by=my+(w.b[1]-my)*k;g.moveTo(ax,ay);g.lineTo(bx,by);g.lineTo(bx-w.nx*45+(bx-ax)*.15,by-w.ny*45+(by-ay)*.15);g.lineTo(ax-w.nx*45-(bx-ax)*.15,ay-w.ny*45-(by-ay)*.15);g.closePath();g.fill();}
  // mobili: prima quelli a terra (tappeti), poi gli altri
  const draw=o=>{const f=MOB[o.k];if(o.k==='sedia'){mChair(g,o.x+o.w/2,o.y+o.h/2,o.a||0,o.col||'#6b4a33');return;}if(!f)return;g.save();g.translate(o.x,o.y);f(g,o.w,o.h,o);g.restore();};
  for(const o of I.items)if(o.k==='tappeto')draw(o);for(const o of I.items)if(o.k!=='tappeto')draw(o);
  // aloni delle lampade
  g.globalCompositeOperation='lighter';for(const [x,y,r,amb] of I.lights){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,amb?'rgba(255,230,180,.07)':I.calm?'rgba(255,190,110,.2)':'rgba(255,225,160,.16)');gr.addColorStop(1,'rgba(255,225,160,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}
  g.globalCompositeOperation='source-over';
  // ombra dei muri sul pavimento (luce da in alto a sinistra)
  g.lineJoin='round';g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=IWALL*2+8;g.save();g.translate(2.5,3.5);g.stroke(P);g.restore();g.restore();
  // muri spessi: fuori il bordo scuro, dentro l'intonaco; muri interni; porte del retro
  g.save();g.clip(P);g.strokeStyle=shade(I.pareti,-.25);g.lineWidth=IWALL*2+2;g.stroke(P);g.strokeStyle=I.pareti;g.lineWidth=IWALL*2-1.5;g.stroke(P);g.restore();
  g.strokeStyle='rgba(30,22,16,.9)';g.lineWidth=1.6;g.stroke(P);
  g.save();g.clip(P);for(const w of I.walls){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(w[0]+2,w[1]+3,w[2],w[3]);}for(const w of I.walls){g.fillStyle=I.pareti;g.fillRect(w[0],w[1],w[2],w[3]);g.strokeStyle=shade(I.pareti,-.3);g.lineWidth=.6;g.strokeRect(w[0],w[1],w[2],w[3]);}g.restore();
  // finestre nel muro (vetro azzurro), la porta d'ingresso con lo zerbino
  for(const w of I.win){const L=w.L,ux=(w.b[0]-w.a[0])/L,uy=(w.b[1]-w.a[1])/L;g.strokeStyle='rgba(170,215,235,.95)';g.lineWidth=3;
    for(let t=10;t<L-10;t+=34){const s=Math.min(22,L-10-t);if(w.door&&Math.abs((w.a[0]+ux*(t+s/2))-I.door.x)<IDOOR/2+8)continue;g.beginPath();g.moveTo(w.a[0]+ux*t,w.a[1]+uy*t);g.lineTo(w.a[0]+ux*(t+s),w.a[1]+uy*(t+s));g.stroke();}}
  const d=I.door;g.fillStyle='#0d0e10';g.fillRect(d.x-d.w/2,I.h-IWALL-1,d.w,IWALL+IPAD);g.fillStyle='#3a2a20';g.fillRect(d.x-d.w/2+3,I.h-16,d.w-6,8);
  g.fillStyle='rgba(255,244,210,.25)';g.fillRect(d.x-d.w/2,I.h-IWALL-1,d.w,IWALL+1);
  // nomi delle stanze, scritti piano sul pavimento
  g.font='700 6px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';for(const rm of I.rooms){g.fillStyle='rgba(0,0,0,.28)';g.fillText(rm.n,(rm.r.x0+rm.r.x1)/2,rm.r.y1-6);}
  I.img=c;}
// ---------- agganci ----------
{const m0=makeShopInterior;makeShopInterior=function(p){const old=m0(p),k=shopKind(p);if(GEN_SKIP.has(k)||p.custom==='polizia'||p.custom==='hangar'||/^(ospedale|ospedale2|ps)$/.test(p.custom||'')||old.kind==='hangar'||old.gen)return old;
  try{const PL=PIANTE[p.n],I=PL?plannedInterior(p,old,PL):genInterior(p,old);paintInterior(I);return I;}catch(e){console.warn('interno generato',p.n,e);return old;}};}
// collisioni: dentro il contorno (meno il muro), muri interni e mobili come prima; la porta resta aperta
{const f0=intFree;intFree=function(x,y,r,forCar){if(!f0(x,y,r,forCar))return false;const I=INT;if(!I||!I.polyF)return true;
  const R=r+IWALL;for(let k=0;k<9;k++){const a=k*.785,px=x+(k?Math.cos(a)*R:0),py=y+(k?Math.sin(a)*R:0);if(py>I.h-IWALL-2&&Math.abs(px-I.door.x)<I.door.w/2+2)continue;if(!pip(I.polyF,px,py))return false;}return true;};}
// gli uffici, la banca, il Comune e le caserme ora si aprono anche loro
{const e0=enterable;enterable=function(p){return e0(p)||((p.c===5||p.c===6)&&!/commissariato/i.test(p.n));};}
// vita: commessi e camerieri che girano, il barista che asciuga i bicchieri, i clienti che bevono
{const t0=ospTick;ospTick=function(dt){t0(dt);const I=INT;if(!I||!I.gen||dlgOpen)return;for(const n of I.npcs){if(!n.route)continue;if(n.wait>0){n.wait-=dt;n.path.length=0;if(n.act==='scaffali')n.a=Math.atan2(n.route[n.ri][1]-n.y,n.route[n.ri][0]-n.x)+Math.PI/2;continue;}
  const p=n.route[n.ri],dx=p[0]-n.x,dy=p[1]-n.y,L=Math.hypot(dx,dy),v=22*dt;n.a=Math.atan2(dy,dx);n.walk+=dt*10;n.path.length=1;
  if(L<=v){n.x=p[0];n.y=p[1];n.ri=(n.ri+1)%n.route.length;if(Math.random()<.6)n.wait=1.5+Math.random()*3;}else{n.x+=dx/L*v;n.y+=dy/L*v;}}};}
{const d0=ospDrawIntTop;ospDrawIntTop=function(I){d0(I);if(!I||!I.gen)return;for(const n of I.npcs){if(n.act==='asciuga'){const t=time*2+n.ph,ca=Math.cos(n.a),sa=Math.sin(n.a),x=n.x+ca*7,y=n.y+sa*7+Math.sin(t*3)*1.2;
      ctx.fillStyle='rgba(200,225,235,.9)';ctx.beginPath();ctx.arc(x,y,1.6,0,6.283);ctx.fill();ctx.fillStyle='#f4f1ea';ctx.fillRect(x-2.5+Math.sin(t*5),y-.6,3,1.4);}
    else if(n.act==='beve'&&n.seated){const t=(time+n.ph)%7;if(t<1.4){const ca=Math.cos(n.a),sa=Math.sin(n.a),k=Math.sin(t/1.4*Math.PI);ctx.fillStyle='#f4f1ea';ctx.beginPath();ctx.arc(n.x+ca*(6-3*k),n.y+sa*(6-3*k),1.4,0,6.283);ctx.fill();}}}};}
