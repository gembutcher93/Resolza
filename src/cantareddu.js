/* =====================================================================
   FURO 0.29 – piazza Carlo Alberto, il "Cantareddu" (non il Parco del Cantaro). Riferimenti: docs/riferimenti/cantareddu-*.jpg.
   Le strade (via Eritrea che finisce contro Canalis, la strada della BNL che finisce alla rampa) sono in cantareddu-strade.js.
   Tre livelli, tutti in metri (poi ×PXM), disegnati una volta sola in un'immagine (CT.img):
   - ALTO: la piazza vera lungo via Roma e via Umberto I, con la mezzaluna in fondo a sud-est, il gazebo di legno coi tavolini,
     la fioriera tonda e la scalinata larga che scende;
   - MEZZO: la piazzetta del Bar Italia lungo via Roma (prima era disegnata come una via), con l'aiuola e la scala che scende al Piz Stop;
   - BASSO: l'uovo con la fontanella e i vialetti alberati, l'ingresso a piedi del parcheggio (scale che scendono). Solo a piedi.
   Il viale in salita si fa in macchina (selciato, ombra del pendio, alberi ai lati). La rampa del parcheggio parte dove finisce
   la strada della BNL e scende sotto la soletta, più giù di prima; la scalinata le gira intorno.
   Muretti e ringhiere dove c'è un salto: a piedi si passa solo dalle scale; le macchine non entrano nella piazza (RAISED),
   tranne sul viale e sulla rampa. Il parcheggio sotto (GARAGE) è un interno: tre corsie, pilastri, posti numerati, neon.
   ===================================================================== */
// ---------- la rampa: sistema locale (t lungo la discesa, v verso est) ----------
const CT_RS=[30389.5,25340],CT_RM=[30398.8,25361.5],CT_RL=Math.hypot(CT_RM[0]-CT_RS[0],CT_RM[1]-CT_RS[1]),CT_U=[(CT_RM[0]-CT_RS[0])/CT_RL,(CT_RM[1]-CT_RS[1])/CT_RL],CT_V=[CT_U[1],-CT_U[0]];
const ctW=(t,v)=>[CT_RS[0]+CT_U[0]*t+CT_V[0]*v,CT_RS[1]+CT_U[1]*t+CT_V[1]*v],ctR=(x,y)=>{const dx=x-CT_RS[0],dy=y-CT_RS[1];return[dx*CT_U[0]+dy*CT_U[1],dx*CT_V[0]+dy*CT_V[1]];};
const ctBox=(t0,t1,v0,v1)=>[ctW(t0,v0),ctW(t1,v0),ctW(t1,v1),ctW(t0,v1)];
// ---------- le zone (metri) ----------
const CT_RAMP=ctBox(0,CT_RL,-3.2,3.2),CT_SLAB=ctBox(CT_RL-5,CT_RL+1.2,-3.9,3.9);
const CT_STE=ctBox(3,CT_RL+1.2,3.4,6.6),CT_STS=ctBox(CT_RL+1.2,CT_RL+4.4,-3.8,6.6);// la scalinata che gira intorno alla rampa
const CT_LOW=[[30381,25354.5],ctW(11,-3.4),ctW(CT_RL+4.4,-3.8),ctW(CT_RL+4.4,6.6),[30410,25364.5],[30412.5,25378.5],[30405,25384.5],[30395,25381],[30386,25377]];
const CT_MID=[[30386,25377],[30395,25381],[30405,25384.5],[30409.5,25389.5],[30406,25395.5],[30393,25387.2],[30385.2,25379.2]];
const CT_WS=[[30405,25384.5],[30412.5,25378.5],[30415.2,25381.8],[30407.7,25387.8]];// scalinata larga: dall'alto (sud-est) al basso
const CT_PIZ=(()=>{const c=[30400,25382.75],e=[.943,.333],n=[.333,-.943];return[[c[0]-e[0]*1.8,c[1]-e[1]*1.8],[c[0]+e[0]*1.8,c[1]+e[1]*1.8],[c[0]+e[0]*1.8+n[0]*2.6,c[1]+e[1]*1.8+n[1]*2.6],[c[0]-e[0]*1.8+n[0]*2.6,c[1]-e[1]*1.8+n[1]*2.6]];})();
const CT_UOVO={x:30395.4,y:25373.4,rx:5.4,ry:4.2,a:.84},CT_KIOSK={x:30404.2,y:25370.2,w:2.6,h:3.2},CT_KDOOR=[30402.3,25370.2];
const CT_GAZ={x:30418.5,y:25395.5,w:7,h:4.6,a:.84},CT_FIOR={x:30411.2,y:25391,r:2.1},CT_FONT={x:CT_UOVO.x,y:CT_UOVO.y,r:1.15};
const CT_AIUOLA={x:30396.2,y:25384.3,w:4.2,h:2,a:.34};
// muretti e ringhiere (segmenti in metri): fermano chi va a piedi; ai lati della rampa, tra i livelli; varchi solo alle scale
const CT_PARA=[[[30386,25377],[30395,25381]],[[30395,25381],[30398.2,25382.1]],[[30401.8,25383.4],[30405,25384.5]],
  [ctW(CT_RL+4.4,6.6),[30410,25364.5]],[[30410,25364.5],[30412.5,25378.5]],
  [ctW(8,-3.3),ctW(CT_RL,-3.3)],[ctW(3,3.3),ctW(CT_RL,3.3)],[ctW(7,6.7),ctW(CT_RL+4.4,6.7)],[ctW(CT_RL+4.5,-.5),ctW(CT_RL+4.5,6.7)]];
const CT={bb:[30366*PXM,25326*PXM,30462*PXM,25422*PXM],K:.8,img:null};
const ctF=a=>a.flatMap(([x,y])=>[x*PXM,y*PXM]);
// ---------- le macchine: niente piazza, scale, uovo e piazzetta; sì sul viale (è una strada) e sulla rampa ----------
const ctOnRamp=(x,y)=>{const [t,v]=ctR(x/PXM,y/PXM);return t>-2&&t<CT_RL+1&&Math.abs(v)<3.4;};
{const sq=grid[gi(Math.floor(30418*PXM/CS),Math.floor(25385*PXM/CS))].find(f=>f.L===0&&f.t===13&&pip(f.p,30418*PXM,25385*PXM));CT.sq=sq;
  if(sq)RAISED.push({p:sq.p,bb:sq.bb,allow:ctOnRamp});
  for(const z of[CT_LOW,CT_MID,CT_WS,CT_STE,CT_STS,CT_PIZ]){const p=ctF(z);RAISED.push({p,bb:bbOf(p),allow:()=>false});}}
// paletti alla fine di via Eritrea (la strettoia di Canalis): da qui solo a piedi
const CT_PALETTI=[[30373.4,25347.4],[30378.2,25342.3]],CT_STRETTA=[[30385.3,25342.8],ctW(1.6,-3.3)];carBlk(CT_PALETTI[0],CT_PALETTI[1],16);carBlk(CT_STRETTA[0],CT_STRETTA[1],16);
// le macchine restano sulla rampa: cordolo alto sul lato ovest (dove passa la gente) e su quello est (le scale)
carBlk(ctW(0,-3.4),ctW(CT_RL,-3.4),12);carBlk(ctW(0,3.4),ctW(CT_RL,3.4),12);
// chi va a piedi: muretti e ringhiere; il chiosco dell'ingresso pedonale e la fontanella sono solidi per tutti
const CT_PARA_PX=CT_PARA.map(([a,b])=>[a[0]*PXM,a[1]*PXM,b[0]*PXM,b[1]*PXM]),ctIn=(x,y)=>x>CT.bb[0]&&x<CT.bb[2]&&y>CT.bb[1]&&y<CT.bb[3];
{const s0=solidAt;solidAt=function(x,y,car){if(!car&&ctIn(x,y))for(const w of CT_PARA_PX)if(segD2(x,y,w[0],w[1],w[2],w[3])<20){SOLID_HARD=1;return true;}return s0(x,y,car);};}
addSolid(boxPoly(CT_KIOSK.x*PXM,CT_KIOSK.y*PXM,0,CT_KIOSK.w*PXM/2,CT_KIOSK.h*PXM/2));addSolid(boxPoly(CT_FONT.x*PXM,CT_FONT.y*PXM,0,CT_FONT.r*PXM*.8,CT_FONT.r*PXM*.8));
addSolid(boxPoly(CT_FIOR.x*PXM,CT_FIOR.y*PXM,0,CT_FIOR.r*PXM*.8,CT_FIOR.r*PXM*.8));
// ---------- alberi: lungo il viale (tutti e due i lati) e i vialetti attorno all'uovo; via quelli che finivano su rampa e scale ----------
{const busy=(x,y)=>[CT_RAMP,CT_STE,CT_STS,CT_WS,CT_PIZ,CT_SLAB].some(z=>pip(ctF(z),x*PXM,y*PXM)),addT=(x,y,r)=>{const X=x*PXM,Y=y*PXM,k=gi(Math.floor(X/CS),Math.floor(Y/CS));if(!REALT.has(k))REALT.set(k,[]);REALT.get(k).push([X,Y,r]);};
  for(const [k,L] of REALT)for(let i=L.length-1;i>=0;i--){const x=L[i][0]/PXM,y=L[i][1]/PXM;if(ctIn(L[i][0],L[i][1])&&(busy(x,y)||pip(ctF(CT_LOW),L[i][0],L[i][1])||pip(ctF(CT_MID),L[i][0],L[i][1])))L.splice(i,1);}
  const VL=[[30380,25308],[30410,25357],[30416,25370],[30418,25381],[30419,25388],[30416,25399]];
  for(let i=1;i<VL.length;i++){const [ax,ay]=VL[i-1],[bx,by]=VL[i],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
    for(let s=4;s<L;s+=10)for(const sd of[-1,1]){const x=ax+ux*s-uy*sd*4.6,y=ay+uy*s+ux*sd*4.6;if(busy(x,y)||solidAt(x*PXM,y*PXM)||onDriveRoadAt(x*PXM,y*PXM)&&!pip(ctF(CT_LOW),x*PXM,y*PXM))continue;
      if(pip(ctF(CT_LOW),x*PXM,y*PXM)||pip(ctF(CT_MID),x*PXM,y*PXM))continue;addT(x,y,24+h2(i*7+s|0,sd+3)*10);}}
  for(let a=.3;a<6.28;a+=1.05){const x=CT_UOVO.x+Math.cos(a)*7.4,y=CT_UOVO.y+Math.sin(a)*6.1;if(pip(ctF(CT_LOW),x*PXM,y*PXM)&&!busy(x,y)&&Math.hypot(x-CT_KIOSK.x,y-CT_KIOSK.y)>3.5)addT(x,y,20+h2(a*10|0,5)*8);}}
// ---------- disegno in un'immagine sola ----------
function ctPaint(){const B=CT.bb,K=CT.K,w=Math.ceil((B[2]-B[0])*K),h=Math.ceil((B[3]-B[1])*K),c=mkCv(w,h),g=c.getContext('2d'),R=rnd(41),M=v=>v*PXM;g.setTransform(K,0,0,K,-B[0]*K,-B[1]*K);
  const P=a=>{const q=new Path2D();a.forEach(([x,y],i)=>i?q.lineTo(M(x),M(y)):q.moveTo(M(x),M(y)));q.closePath();return q;},AX=Math.atan2(.743,.669);
  // lastricato a lastre lungo l'asse della piazza (grigio chiaro sopra, porfido più scuro sotto)
  const pave=(path,base,dark,sz)=>{g.save();g.clip(path);g.fillStyle=base;g.fillRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);g.translate(M(30410),M(25370));g.rotate(AX);
    for(let y=-700;y<700;y+=sz)for(let x=-700+((y/sz)%2)*sz/2;x<700;x+=sz*1.6){g.fillStyle=shade(base,(R()-.5)*.14);g.fillRect(x+.8,y+.8,sz*1.6-1.6,sz-1.6);}
    g.strokeStyle=dark;g.lineWidth=.8;for(let y=-700;y<700;y+=sz){g.beginPath();g.moveTo(-700,y);g.lineTo(700,y);g.stroke();}g.restore();};
  if(CT.sq){const q=new Path2D();const p=CT.sq.p;for(let i=0;i<p.length;i+=2)i?q.lineTo(p[i],p[i+1]):q.moveTo(p[i],p[i+1]);q.closePath();pave(q,'#d6cfc2','rgba(110,100,85,.25)',16);
    // la mezzaluna in fondo a sud-est: archi concentrici di pietra scura
    g.save();g.clip(q);g.strokeStyle='rgba(120,105,90,.45)';for(let r=40;r<330;r+=34){g.lineWidth=r%68?3:6;g.beginPath();g.arc(M(30446),M(25403),r,Math.PI*.9,Math.PI*1.75);g.stroke();}
    g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;for(let r=57;r<330;r+=68){g.beginPath();g.arc(M(30446),M(25403),r,Math.PI*.9,Math.PI*1.75);g.stroke();}g.restore();}
  // ---- il viale in salita: selciato, più scuro in basso (nord-ovest), ombra del pendio sul lato della piazza ----
  {const VL=[[30380,25308],[30410,25357],[30416,25370],[30418,25381],[30419,25388],[30416,25399],[30412,25404]],path=new Path2D();VL.forEach(([x,y],i)=>i?path.lineTo(M(x),M(y)):path.moveTo(M(x),M(y)));
    g.lineCap='round';g.lineJoin='round';g.strokeStyle='#8f877a';g.lineWidth=M(7.2);g.stroke(path);g.save();g.lineWidth=M(6.6);g.strokeStyle='#a39a8b';g.stroke(path);
    const cb=mkCv(24,24),cg=cb.getContext('2d');cg.fillStyle='#a39a8b';cg.fillRect(0,0,24,24);for(let i=0;i<4;i++)for(let j=0;j<4;j++){cg.fillStyle=shade('#a39a8b',(((i*7+j*3)%5)-2)*.05);cg.beginPath();cg.ellipse(3+i*6+(j%2)*3,3+j*6,2.6,2.3,0,0,6.283);cg.fill();cg.strokeStyle='rgba(60,50,40,.35)';cg.lineWidth=.6;cg.stroke();}
    g.strokeStyle=g.createPattern(cb,'repeat');g.lineWidth=M(6.4);g.stroke(path);
    const sl=g.createLinearGradient(M(30380),M(25308),M(30416),M(25399));sl.addColorStop(0,'rgba(20,15,10,.42)');sl.addColorStop(.55,'rgba(20,15,10,.15)');sl.addColorStop(1,'rgba(255,250,235,.12)');g.strokeStyle=sl;g.lineWidth=M(6.6);g.stroke(path);
    // gradini del pendio: righe chiare di traverso, più fitte dove sale di più
    g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=1.2;for(let i=1;i<VL.length;i++){const [ax,ay]=VL[i-1],[bx,by]=VL[i],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
      for(let s=0;s<L;s+=2.4){const x=ax+ux*s,y=ay+uy*s;g.beginPath();g.moveTo(M(x-uy*3.1),M(y+ux*3.1));g.lineTo(M(x+uy*3.1),M(y-ux*3.1));g.stroke();}}
    g.restore();}
  // ---- livello di mezzo: la piazzetta del Bar Italia (cotto a spina), l'aiuola, i tavolini ----
  const PM=P(CT_MID);pave(PM,'#c9a48a','rgba(90,50,30,.3)',9);g.fillStyle='rgba(20,25,40,.07)';g.fill(PM);
  {g.save();g.translate(M(CT_AIUOLA.x),M(CT_AIUOLA.y));g.rotate(CT_AIUOLA.a);g.fillStyle='rgba(0,0,0,.25)';rrcG(g,-M(CT_AIUOLA.w/2)+3,-M(CT_AIUOLA.h/2)+4,M(CT_AIUOLA.w),M(CT_AIUOLA.h),8);
    g.fillStyle='#9a958a';rrcG(g,-M(CT_AIUOLA.w/2),-M(CT_AIUOLA.h/2),M(CT_AIUOLA.w),M(CT_AIUOLA.h),8);g.fillStyle='#5f8f3c';rrcG(g,-M(CT_AIUOLA.w/2)+3,-M(CT_AIUOLA.h/2)+3,M(CT_AIUOLA.w)-6,M(CT_AIUOLA.h)-6,6);
    for(let i=0;i<9;i++){g.fillStyle=i%3?'#3f7a34':'#e8c3e8';g.beginPath();g.arc(-M(1.6)+i*M(.4),(i%2?-1:1)*M(.35),M(.35),0,6.283);g.fill();}g.restore();}
  for(const [x,y] of[[30390,25381.2],[30393.6,25383.3],[30402.2,25389.1],[30405.4,25391.6]]){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(M(x)+3,M(y)+4,M(.75),0,6.283);g.fill();
    for(let k=0;k<3;k++){const a=k*2.1+.3;mChair(g,M(x+Math.cos(a)*1.15),M(y+Math.sin(a)*1.15),a+Math.PI,'#2f5a8a');}mDisc(g,M(x),M(y),M(.7),'#e8e4da');}
  // ---- livello basso: porfido scuro, l'uovo con la fontanella, i vialetti ----
  const PL=P(CT_LOW);pave(PL,'#8c867d','rgba(40,35,30,.35)',7);
  {g.save();g.clip(PL);g.translate(M(CT_UOVO.x),M(CT_UOVO.y));g.rotate(CT_UOVO.a);
    g.strokeStyle='#bfb3a0';g.lineWidth=M(1.6);g.beginPath();g.ellipse(0,0,M(CT_UOVO.rx+1.6),M(CT_UOVO.ry+1.6),0,0,6.283);g.stroke();// i vialetti che girano attorno
    g.fillStyle='#d8cdb8';g.beginPath();g.ellipse(0,0,M(CT_UOVO.rx),M(CT_UOVO.ry),0,0,6.283);g.fill();
    g.strokeStyle='rgba(120,100,80,.5)';g.lineWidth=1.5;for(let a=0;a<6.28;a+=.393){g.beginPath();g.moveTo(Math.cos(a)*M(1.6),Math.sin(a)*M(1.6));g.lineTo(Math.cos(a)*M(CT_UOVO.rx),Math.sin(a)*M(CT_UOVO.ry));g.stroke();}
    for(const k of[.45,.75]){g.beginPath();g.ellipse(0,0,M(CT_UOVO.rx*k),M(CT_UOVO.ry*k),0,0,6.283);g.stroke();}
    g.strokeStyle='#8a7a66';g.lineWidth=3;g.beginPath();g.ellipse(0,0,M(CT_UOVO.rx),M(CT_UOVO.ry),0,0,6.283);g.stroke();g.restore();}
  {const x=M(CT_FONT.x),y=M(CT_FONT.y),r=M(CT_FONT.r);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+3,y+4,r+3,0,6.283);g.fill();g.fillStyle='#b9ad94';g.beginPath();g.arc(x,y,r+3,0,6.283);g.fill();
    g.fillStyle='#3f7fa6';g.beginPath();g.arc(x,y,r,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.arc(x-r*.3,y-r*.3,r*.35,0,6.283);g.fill();g.fillStyle='#8a8f96';g.beginPath();g.arc(x,y,2.5,0,6.283);g.fill();}
  // ---- scale: la scalinata larga, quella del Piz Stop, quella che gira attorno alla rampa (scendono verso "d") ----
  const stairs=(z,dx,dy,step)=>{const pp=P(z);g.save();g.clip(pp);g.fillStyle='#cfc4ad';g.fill(pp);let lo=1e9,hi=-1e9;for(const [x,y] of z){const s=x*dx+y*dy;lo=Math.min(lo,s);hi=Math.max(hi,s);}
    for(let s=lo;s<hi;s+=step){const k=(s-lo)/(hi-lo),cx=dx*s,cy=dy*s;g.strokeStyle='rgba(70,55,40,'+(.25+.35*k)+')';g.lineWidth=2;g.beginPath();g.moveTo(M(cx-dy*80),M(cy+dx*80));g.lineTo(M(cx+dy*80),M(cy-dx*80));g.stroke();
      g.fillStyle='rgba(0,0,0,'+(.18*k)+')';g.beginPath();g.moveTo(M(cx-dy*80),M(cy+dx*80));g.lineTo(M(cx+dy*80),M(cy-dx*80));g.lineTo(M(cx+dy*80+dx*step),M(cy-dx*80+dy*step));g.lineTo(M(cx-dy*80+dx*step),M(cy+dx*80+dy*step));g.fill();}
    g.restore();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.stroke(pp);};
  stairs(CT_WS,-.625,-.78,.55);stairs(CT_PIZ,.333,-.943,.5);stairs(CT_STE,CT_U[0],CT_U[1],.55);stairs(CT_STS,-CT_V[0],-CT_V[1],.55);
  // ---- la rampa: asfalto che scende al buio, cordoli, frecce ----
  {const pr=P(CT_RAMP),[ax,ay]=ctW(0,0),[bx,by]=ctW(CT_RL,0),gr=g.createLinearGradient(M(ax),M(ay),M(bx),M(by));gr.addColorStop(0,'#4a4c51');gr.addColorStop(.6,'#2b2c30');gr.addColorStop(1,'#0e0e10');
    g.fillStyle=gr;g.fill(pr);g.strokeStyle='#b9b3a6';g.lineWidth=M(.35);g.stroke(pr);g.fillStyle='rgba(255,255,255,.55)';
    for(const t of[5,12]){const [x,y]=ctW(t,0);g.save();g.translate(M(x),M(y));g.rotate(Math.atan2(CT_U[1],CT_U[0]));g.beginPath();g.moveTo(M(1.6),0);g.lineTo(-M(.4),-M(.9));g.lineTo(-M(.4),-M(.35));g.lineTo(-M(1.6),-M(.35));g.lineTo(-M(1.6),M(.35));g.lineTo(-M(.4),M(.35));g.lineTo(-M(.4),M(.9));g.closePath();g.fill();g.restore();}
    for(let v=-3.2;v<3.2;v+=.8){const [x,y]=ctW(.2,v);g.fillStyle=((v+3.2)/.8|0)%2?'#1b1b1e':'#e8c13a';g.beginPath();g.arc(M(x),M(y),M(.28),0,6.283);g.fill();}}
  // ---- muretti e ringhiere, con l'ombra verso il basso ----
  for(const [a,b] of CT_PARA){g.lineCap='butt';g.strokeStyle='rgba(0,0,0,.32)';g.lineWidth=M(.7);g.beginPath();g.moveTo(M(a[0])+4,M(a[1])+5);g.lineTo(M(b[0])+4,M(b[1])+5);g.stroke();
    g.strokeStyle='#8d8578';g.lineWidth=M(.45);g.beginPath();g.moveTo(M(a[0]),M(a[1]));g.lineTo(M(b[0]),M(b[1]));g.stroke();g.strokeStyle='#d9d0bd';g.lineWidth=M(.2);g.beginPath();g.moveTo(M(a[0]),M(a[1]));g.lineTo(M(b[0]),M(b[1]));g.stroke();
    g.fillStyle='#5a5f66';const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<=L;s+=1.6){g.fillRect(M(a[0]+(b[0]-a[0])*s/L)-1.5,M(a[1]+(b[1]-a[1])*s/L)-1.5,3,3);}}
  // il basso è più in ombra (sopra il disegno, sotto muretti e scale)
  g.fillStyle='rgba(15,20,35,.2)';g.fill(PL);
  // ---- la fioriera tonda in cima alla scalinata, il pavimento del gazebo coi tavolini ----
  {const x=M(CT_FIOR.x),y=M(CT_FIOR.y),r=M(CT_FIOR.r);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+4,y+5,r,0,6.283);g.fill();g.fillStyle='#c9c0ad';g.beginPath();g.arc(x,y,r,0,6.283);g.fill();
    g.fillStyle='#6b5a3a';g.beginPath();g.arc(x,y,r-5,0,6.283);g.fill();for(let i=0;i<14;i++){const a=i*.45,rr=(i%3)*5;g.fillStyle=i%4?'#4f8f3c':'#d9a441';g.beginPath();g.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr,5,0,6.283);g.fill();}}
  {g.save();g.translate(M(CT_GAZ.x),M(CT_GAZ.y));g.rotate(CT_GAZ.a);const W2=M(CT_GAZ.w/2),H2=M(CT_GAZ.h/2);g.fillStyle='#8a6a48';g.fillRect(-W2,-H2,2*W2,2*H2);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;
    for(let x=-W2;x<W2;x+=5){g.beginPath();g.moveTo(x,-H2);g.lineTo(x,H2);g.stroke();}
    for(const [tx,ty] of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]]){const x=tx*2*W2,y=ty*2*H2;for(let k=0;k<2;k++)mChair(g,x+(k?7:-7),y,k?Math.PI:0,'#6b4a33');mDisc(g,x,y,5,'#cfc6b4');}g.restore();}
  // ---- i paletti di Canalis ----
  for(const [a,b] of[CT_PALETTI,CT_STRETTA])for(let k=0;k<=5;k++){const x=M(a[0]+(b[0]-a[0])*k/5),y=M(a[1]+(b[1]-a[1])*k/5);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+2,y+3,3,0,6.283);g.fill();g.fillStyle='#3a3d42';g.beginPath();g.arc(x,y,3,0,6.283);g.fill();g.fillStyle='#e8e4da';g.beginPath();g.arc(x,y,1.2,0,6.283);g.fill();}
  CT.img=c;}
DECOR.push({x:30410*PXM,y:25372*PXM,r:900,lo(){if(!CT.img)ctPaint();const B=CT.bb,K=CT.K,hw=W/(2*cam.z)+20,hh=H/(2*cam.z)+20,x0=Math.max(B[0],cam.x-hw),y0=Math.max(B[1],cam.y-hh),x1=Math.min(B[2],cam.x+hw),y1=Math.min(B[3],cam.y+hh);
    if(x1<=x0||y1<=y0)return;ctx.imageSmoothingEnabled=true;ctx.drawImage(CT.img,(x0-B[0])*K,(y0-B[1])*K,(x1-x0)*K,(y1-y0)*K,x0,y0,x1-x0,y1-y0);},// solo la parte che si vede
  hi(){const M=v=>v*PXM,o=player.inCar||player;
    // la soletta sopra l'imbocco della rampa: ci si passa sotto
    ctx.save();const sp=new Path2D();CT_SLAB.forEach(([x,y],i)=>i?sp.lineTo(M(x),M(y)):sp.moveTo(M(x),M(y)));sp.closePath();const under=ctOnRamp(o.x,o.y)&&ctR(o.x/PXM,o.y/PXM)[0]>CT_RL-6;
    ctx.globalAlpha=under?.45:1;ctx.fillStyle='rgba(0,0,0,.35)';ctx.translate(4,6);ctx.fill(sp);ctx.translate(-4,-6);ctx.fillStyle='#a8a59d';ctx.fill(sp);ctx.strokeStyle='#6f6c66';ctx.lineWidth=2;ctx.stroke(sp);
    ctx.fillStyle='rgba(255,255,255,.12)';const [sx,sy]=ctW(CT_RL-5,0);ctx.beginPath();ctx.arc(M(sx),M(sy),3,0,6.283);ctx.fill();ctx.restore();
    // la P blu dell'ingresso, sulla soletta e sul palo in cima alla rampa
    for(const [t,v,s] of[[CT_RL-4.4,0,1],[1,4.8,.8]]){const [x,y]=ctW(t,v);ctx.save();ctx.translate(M(x),M(y));ctx.scale(s,s);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-9,-7,24,24);ctx.fillStyle='#1e5bd0';ctx.fillRect(-12,-12,24,24);
      ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(-10.5,-10.5,21,21);ctx.fillStyle='#fff';ctx.font='900 18px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P',0,1);ctx.restore();}
    if(Math.hypot(o.x-M(CT_RS[0]),o.y-M(CT_RS[1]))<500){const [x,y]=ctW(1,4.8);ctx.font='800 8px Rubik, sans-serif';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.textAlign='center';ctx.strokeText('PARCHEGGIO',M(x),M(y)+16);ctx.fillStyle='#fff';ctx.fillText('PARCHEGGIO',M(x),M(y)+16);}
    // il chiosco delle scale pedonali del parcheggio (il trattino verde dello schema)
    {ctx.save();ctx.translate(M(CT_KIOSK.x),M(CT_KIOSK.y));const w=M(CT_KIOSK.w),h=M(CT_KIOSK.h);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-w/2+4,-h/2+5,w,h);ctx.fillStyle='#8f969e';ctx.fillRect(-w/2,-h/2,w,h);
      ctx.fillStyle='#6f757c';ctx.fillRect(-w/2+2,-h/2+2,w-4,h-4);ctx.fillStyle='rgba(170,215,235,.8)';ctx.fillRect(-w/2,-h/2+4,3,h-8);ctx.fillStyle='#1e5bd0';ctx.fillRect(-6,-6,12,12);ctx.fillStyle='#fff';ctx.font='900 10px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P',0,1);ctx.restore();}
    // il tetto del gazebo: trasparente quando ci sei sotto
    {const dx=o.x-M(CT_GAZ.x),dy=o.y-M(CT_GAZ.y),inG=Math.hypot(dx,dy)<M(4);ctx.save();ctx.translate(M(CT_GAZ.x),M(CT_GAZ.y));ctx.rotate(CT_GAZ.a);ctx.globalAlpha=inG?.3:1;const W2=M(CT_GAZ.w/2+.4),H2=M(CT_GAZ.h/2+.4);
      ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-W2+6,-H2+8,2*W2,2*H2);ctx.fillStyle='#6b4a33';ctx.beginPath();ctx.moveTo(-W2,-H2);ctx.lineTo(W2,-H2);ctx.lineTo(W2-H2*.6,0);ctx.lineTo(W2,H2);ctx.lineTo(-W2,H2);ctx.lineTo(-W2+H2*.6,0);ctx.closePath();ctx.fill();
      ctx.fillStyle='#8a5f3e';ctx.beginPath();ctx.moveTo(-W2,-H2);ctx.lineTo(W2,-H2);ctx.lineTo(W2-H2*.6,0);ctx.lineTo(-W2+H2*.6,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#4a3020';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-W2+H2*.6,0);ctx.lineTo(W2-H2*.6,0);ctx.stroke();ctx.restore();}
    // la fontanella dell'uovo: zampillo
    {const x=M(CT_FONT.x),y=M(CT_FONT.y),h=6+2*Math.sin(time*3);ctx.strokeStyle='rgba(225,242,255,.8)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+2,y-h,x+4,y-1);ctx.moveTo(x,y);ctx.quadraticCurveTo(x-2,y-h,x-4,y-1);ctx.stroke();}
    // insegna di Canalis Sport sul palazzo nuovo
    {const a=CANALIS_M[1],b=CANALIS_M[2],x=M((a[0]+b[0])/2),y=M((a[1]+b[1])/2),an=Math.atan2(b[1]-a[1],b[0]-a[0]);ctx.save();ctx.translate(x,y);ctx.rotate(an);ctx.translate(0,-9);
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-27,-3,56,12);ctx.fillStyle='#1d1d1f';ctx.fillRect(-28,-6,56,12);ctx.strokeStyle='#e8473b';ctx.lineWidth=1;ctx.strokeRect(-27,-5,54,10);
      ctx.fillStyle='#fff';ctx.font='800 6.5px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CANALIS SPORT',0,.4);ctx.restore();}}});
// Canalis Sport: la porta del negozio sul palazzo nuovo, verso la fine di via Eritrea
{const p=POIS.find(p=>p.n==='Canalis Sport');if(p){const a=CANALIS_M[1],b=CANALIS_M[2],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/L,ny=-(b[0]-a[0])/L;
  p.door={x:(mx+nx*.4)*PXM,y:(my+ny*.4)*PXM,a:Math.atan2(ny,nx)};p.x=(mx-nx*3)*PXM;p.y=(my-ny*3)*PXM;p.int=null;}}
// ---------- il parcheggio sotterraneo (interno; 10 unità = 1 m) ----------
// Lungo come la piazza e arrotondato in fondo. Tre corsie: quella centrale per girare, le due laterali coi posti, i pilastri in mezzo.
// Si entra in macchina dalla rampa (porta in basso a sinistra) o a piedi dalle scale del chiosco (in alto, posto lasciato libero).
const GARAGE={name:'Parcheggio Cantareddu',garage:true,w:885,h:250,floors:[],walls:[],solids:[],chairs:[],npcs:[],svc:[],cars:[],stalls:[],door:{x:80,w:72},spawn:[80,215],ped:{x:206,y:20},pedSpawn:[206,100]};
{const G=GARAGE;G.poly=[[0,0],[760,0]];for(let a=-80;a<=80;a+=10){const r=a*Math.PI/180;G.poly.push([760+125*Math.cos(r),125+125*Math.sin(r)]);}G.poly.push([760,250],[0,250]);G.polyF=G.poly.flat();
  let n=1;for(let x=40;x<=735;x+=26){if(x>180&&x<232)continue;G.stalls.push({x,y:38,a:-Math.PI/2,n:n++});}
  for(let x=150;x<=735;x+=26)G.stalls.push({x,y:214,a:Math.PI/2,n:n++});
  for(let x=99;x<=740;x+=78)for(const y of[72,178])if(!(y>100&&x<130))G.solids.push({r:[x-5,y-5,10,10],k:'pilastro'});
  const R=rnd(173);for(const s of G.stalls)if(R()<.55){const c=makeCar(s.x,s.y,s.a,null);c.model=pick(['panda','berlina','panda','pickup','berlina']);G.cars.push(c);}}
function paintGarage(G){const S=2,c=mkCv((G.w+2*IPAD)*S,(G.h+2*IPAD)*S),g=c.getContext('2d'),R=rnd(77);g.setTransform(S,0,0,S,IPAD*S,IPAD*S);g.fillStyle='#08080a';g.fillRect(-IPAD,-IPAD,G.w+2*IPAD,G.h+2*IPAD);
  const P=new Path2D();G.poly.forEach(([x,y],i)=>i?P.lineTo(x,y):P.moveTo(x,y));P.closePath();g.save();g.clip(P);
  g.fillStyle='#3a3b40';g.fillRect(0,0,G.w,G.h);for(let i=0;i<900;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.14)':'rgba(255,255,255,.04)';g.beginPath();g.ellipse(R()*G.w,R()*G.h,2+R()*9,1+R()*4,R()*3,0,6.283);g.fill();}
  // corsia centrale più chiara, frecce dei due sensi, fascia gialla attorno al fondo arrotondato
  g.fillStyle='rgba(255,255,255,.04)';g.fillRect(0,78,G.w,94);g.strokeStyle='rgba(240,200,60,.5)';g.lineWidth=2;g.setLineDash([14,10]);g.beginPath();g.moveTo(130,125);g.lineTo(745,125);g.stroke();g.setLineDash([]);
  g.fillStyle='rgba(240,240,235,.45)';for(const [x,y,a] of[[300,100,0],[560,100,0],[300,150,Math.PI],[560,150,Math.PI],[80,150,-Math.PI/2]]){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(12,0);g.lineTo(-2,-7);g.lineTo(-2,-3);g.lineTo(-14,-3);g.lineTo(-14,3);g.lineTo(-2,3);g.lineTo(-2,7);g.closePath();g.fill();g.restore();}
  // posti: righe bianche e numeri
  g.strokeStyle='rgba(240,240,235,.6)';g.lineWidth=1.2;g.font='700 9px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';
  for(const s of G.stalls){const up=s.a<0,y0=up?8:186,y1=up?66:244;g.beginPath();g.moveTo(s.x-13,y0);g.lineTo(s.x-13,y1);g.moveTo(s.x+13,y0);g.lineTo(s.x+13,y1);g.stroke();
    g.fillStyle='rgba(240,240,235,.55)';g.fillText(String(s.n),s.x,up?62:190);}
  // scale pedonali (in alto, verso l'uovo)
  {const x0=184,x1=228;g.fillStyle='#6f6c66';g.fillRect(x0,6,x1-x0,46);for(let y=8;y<50;y+=5){g.fillStyle='rgba(0,0,0,'+(.1+(50-y)/50*.3)+')';g.fillRect(x0,y,x1-x0,2);}
    g.fillStyle='#7be38f';g.fillRect(x0+4,54,x1-x0-8,3);g.fillStyle='rgba(255,255,255,.8)';g.font='700 7px Rubik, sans-serif';g.fillText('↑ SCALE · USCITA A PIEDI',206,64);}
  // pilastri
  for(const o of G.solids){const [x,y,w,h]=o.r;g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x+3,y+4,w,h);g.fillStyle='#8d8a84';g.fillRect(x,y,w,h);g.fillStyle='#e8c13a';g.fillRect(x,y+h-3,w,3);g.fillStyle='#1b1b1e';for(let k=0;k<w;k+=4)g.fillRect(x+k,y+h-3,2,3);}
  // la P grande vicino all'ingresso e la rampa che sale verso la luce
  g.font='900 34px Rubik, sans-serif';g.fillStyle='rgba(60,120,220,.35)';g.fillText('P',80,110);
  {const d=G.door,lg=g.createLinearGradient(0,G.h,0,G.h-70);lg.addColorStop(0,'rgba(255,240,200,.3)');lg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=lg;g.fillRect(d.x-d.w/2,G.h-70,d.w,70);
    g.fillStyle='#e8c13a';for(let x=d.x-d.w/2;x<d.x+d.w/2;x+=12)g.fillRect(x,G.h-6,6,4);}
  g.restore();
  // muri di cemento spessi
  g.save();g.clip(P);g.strokeStyle='#5f5f63';g.lineWidth=16;g.stroke(P);g.strokeStyle='#77777a';g.lineWidth=11;g.stroke(P);g.restore();g.strokeStyle='#1d1d20';g.lineWidth=2;g.stroke(P);
  {const d=G.door;g.fillStyle='#08080a';g.fillRect(d.x-d.w/2,G.h-8,d.w,8+IPAD);}
  G.img=c;}
// ogni tanto un neon sfarfalla: le luci si disegnano a ogni fotogramma sopra l'immagine
function drawGarage(I){if(!I.img)paintGarage(I);ctx.save();ctx.globalCompositeOperation='lighter';
  for(let x=60;x<760;x+=100)for(const y of[38,125,214]){const fl=(x*7+y)%9===0?(Math.sin(time*23+x)>.2?1:.25):1,gr=ctx.createRadialGradient(x,y,2,x,y,70);gr.addColorStop(0,'rgba(200,230,255,'+(.16*fl)+')');gr.addColorStop(1,'rgba(200,230,255,0)');
    ctx.fillStyle=gr;ctx.fillRect(x-70,y-70,140,140);ctx.fillStyle='rgba(230,245,255,'+(.8*fl)+')';ctx.fillRect(x-16,y-1.5,32,3);}
  ctx.restore();ctx.font='700 9px Rubik, sans-serif';ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillText('↓ USCITA',I.door.x,I.h-18);}
const CT_OUT={x:ctW(6,0)[0]*PXM,y:ctW(6,0)[1]*PXM,a:Math.atan2(-CT_U[1],-CT_U[0])},CT_KOUT={x:(CT_KDOOR[0]-1.4)*PXM,y:CT_KDOOR[1]*PXM,a:Math.PI};
function enterGarage(ped){const G=GARAGE,c=player.inCar;if(!G.img)paintGarage(G);intReturn=ped?CT_KOUT:CT_OUT;INT=G;
  if(c){const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);c.x=G.door.x;c.y=G.h-34;c.a=-Math.PI/2;c.vx=0;c.vy=-60;c.lv=-1;c.br=null;player.x=c.x;player.y=c.y;}
  else{const s=ped?G.pedSpawn:G.spawn;player.x=s[0];player.y=s[1];player.a=ped?Math.PI/2:-Math.PI/2;}
  cam.x=player.x;cam.y=player.y;document.body.classList.add('inside','garage');sfx('door');showDistrict(G.name);}
// si entra: in macchina o a piedi arrivando in fondo alla rampa, sotto la soletta; a piedi anche dalla porta del chiosco
function cantUpdate(){if(INT)return;const o=player.inCar||player,[t,v]=ctR(o.x/PXM,o.y/PXM);
  if(t>CT_RL-1.6&&t<CT_RL+1&&Math.abs(v)<3.2)return enterGarage(false);
  if(!player.inCar&&Math.hypot(player.x-CT_KDOOR[0]*PXM,player.y-CT_KDOOR[1]*PXM)<15)enterGarage(true);}
// dal parcheggio: dalla rampa si torna in cima alla rampa, dalle scale pedonali si torna davanti al chiosco
{const t0=ospTick;ospTick=function(dt){t0(dt);const G=GARAGE;if(INT!==G||player.inCar||dlgOpen)return;if(Math.hypot(player.x-G.ped.x,player.y-G.ped.y)<16){intReturn=CT_KOUT;exitInterior();}};}
{const e0=exitInterior;exitInterior=function(){if(INT===GARAGE&&intReturn===CT_KOUT&&player.y>GARAGE.h-20)intReturn=CT_OUT;e0();};}
