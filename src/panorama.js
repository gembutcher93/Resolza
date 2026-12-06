/* =====================================================================
   FURO 0.27 – il panorama di Ozieri all'alba (foto di Gem: docs/riferimenti/panorama-ozieri.jpg) come sfondo del menu
   e come scena finale dell'intro, "Othieri, oggi". Non è la foto: è un'illustrazione a livelli. Profilo dei monti e
   case del paese (posizione e colore) li ricava dalla foto tools/panorama.py → src/panorama.json (costante PANO);
   il pino, il cedro e la casa gialla sono disegnati a mano con le misure prese dalla foto.
   Livelli (preparati una volta, poi solo spostati): cielo, monti, collina col paese, centro, pino e alberi, casa gialla.
   Si muovono piano in parallasse (inclinando il telefono, o da soli); il sole sale, le finestre si spengono,
   fuma un comignolo, passano gli uccelli. Coordinate: u = orizzontale sulla foto, v = verticale (0..1).
   ===================================================================== */
const PNV={L:null,lit:[],smoke:[],birds:[],tilt:null,tiltT:-1};
// dalla foto allo schermo della scena (IV.W × IV.SH): in verticale si inquadra il paese con la collina, in orizzontale quasi tutta
function pvMap(){const W=IV.W,S=IV.SH,A=PANO.aspetto,s=Math.max(S,(W+2*IV.mx)/(A*.98)),half=(W/2+IV.mx)/(A*s),uc=clamp(W<S?.6:.5,half,1-half);
  return{s,A,X:u=>W/2+(u-uc)*A*s,Y:v=>S/2+(v-.5)*s,u0:uc-half,u1:uc+half};}
const pvHex=(h,k,mix,to)=>{let r=parseInt(h.slice(1,3),16)*k,g=parseInt(h.slice(3,5),16)*k,b=parseInt(h.slice(5,7),16)*k;if(mix){const t=[parseInt(to.slice(1,3),16),parseInt(to.slice(3,5),16),parseInt(to.slice(5,7),16)];r+=(t[0]-r)*mix;g+=(t[1]-g)*mix;b+=(t[2]-b)*mix;}
  return`rgb(${clamp(r,0,255)|0},${clamp(g,0,255)|0},${clamp(b,0,255)|0})`;};
function pvPoly(g,M,pts,col){g.fillStyle=col;g.beginPath();pts.forEach(([u,v],i)=>i?g.lineTo(M.X(u),M.Y(v)):g.moveTo(M.X(u),M.Y(v)));g.closePath();g.fill();}
const pvRidge=u=>{const R=PANO.monti,f=clamp(u*R.length-.5,0,R.length-1),i=f|0,t=f-i;return(R[i]*(1-t)+R[Math.min(R.length-1,i+1)]*t)/1000;};
// 1. cielo: dall'azzurro in alto all'arancio sull'orizzonte (colori della foto, un po' più caldi vicino al sole)
function pvSky(){return layer((g,W,S)=>{const M=pvMap(),gr=g.createLinearGradient(0,M.Y(0),0,M.Y(.52));
  for(const [v,c] of PANO.cielo.slice(0,5))gr.addColorStop(v/1000/.52,c);gr.addColorStop(.86,'#ffe7b0');gr.addColorStop(.93,'#ffb868');gr.addColorStop(1,'#f08a46');
  g.fillStyle=gr;g.fillRect(-IV.mx,-IV.my,W+2*IV.mx,S+2*IV.my);const su=PANO.sole;glow(g,M.X(su[0]/1000),M.Y(.5),M.s*.32,'255,170,90',.55);});}
// 2. monti lontani e la collina (sagoma dalla foto), con la luce dell'alba sul crinale
function pvFar(){return layer((g,W,S)=>{const M=pvMap(),R=srnd(5),[cL,cH,cP]=PANO.monti_col,u0=M.u0-.02,u1=M.u1+.02;
  // pianura lontana a destra, chiara
  pvPoly(g,M,[[.74,.505],[.9,.5],[1.05,.505],[1.05,.56],[.74,.56]],pvHex(cP,1.05,.25,'#c7c9d6'));pvPoly(g,M,[[.8,.505],[.86,.493],[.95,.497],[1.05,.5],[1.05,.51],[.8,.51]],'#9aa4b4');
  g.beginPath();g.moveTo(M.X(u0),M.Y(1.05));for(let u=u0;u<=u1;u+=.002)g.lineTo(M.X(u),M.Y(pvRidge(u)));g.lineTo(M.X(u1),M.Y(1.05));g.closePath();
  const gr=g.createLinearGradient(M.X(.2),0,M.X(.7),0);gr.addColorStop(0,pvHex(cL,1.15));gr.addColorStop(.45,pvHex(cL,1.2,.2,'#6a5a6a'));gr.addColorStop(1,pvHex(cL,1,.15,'#3e4a38'));g.fillStyle=gr;g.fill();
  g.save();g.clip();// bosco sui monti: tante chiome scure, più fitte in alto
  for(let i=0;i<1400;i++){const u=u0+R()*(u1-u0),v=pvRidge(u)+R()*.12;g.fillStyle=R()<.5?'rgba(20,34,30,.16)':'rgba(70,90,70,.1)';g.beginPath();g.arc(M.X(u),M.Y(v),M.s*(.004+R()*.006),0,TAU);g.fill();}
  const hz=g.createLinearGradient(0,M.Y(.4),0,M.Y(.56));hz.addColorStop(0,'rgba(255,190,140,0)');hz.addColorStop(1,'rgba(200,170,160,.28)');g.fillStyle=hz;g.fillRect(-IV.mx,-IV.my,W+2*IV.mx,S+2*IV.my);g.restore();
  g.lineWidth=Math.max(1,M.s*.0025);for(let u=u0;u<u1;u+=.004){const d=Math.abs(u-PANO.sole[0]/1000);if(d>.25)continue;g.strokeStyle=`rgba(255,170,90,${.75*(1-d/.25)})`;g.beginPath();g.moveTo(M.X(u),M.Y(pvRidge(u)));g.lineTo(M.X(u+.004),M.Y(pvRidge(u+.004)));g.stroke();}
  // le antenne sulla cima della collina e sul monte a sinistra
  g.strokeStyle='#2a2a30';g.lineWidth=1;for(const u of[.552,.715,.171]){const v=pvRidge(u);g.beginPath();g.moveTo(M.X(u),M.Y(v));g.lineTo(M.X(u),M.Y(v-.012));g.stroke();}});}
// 3–4. il paese: le celle della foto diventano case, tetti e alberi. Colori della foto portati alla luce dell'alba
const PV_CASE=['#e9dcc6','#d9c2a6','#e6cdb4','#d2b48f','#c9bfb2','#efe5d3','#dfc0a8'];
function pvTown(lo){return layer((g,W,S)=>{const M=pvMap(),P=PANO.paese,R=srnd(lo?31:17),du=P.du/1000,dv=P.dv/1000,cw=du*M.A*M.s,ch=dv*M.s,split=.585;
  // dall'alto in basso: le case più in basso coprono quelle dietro, come sulla collina vera. Case di misure diverse, un po' fuori griglia
  P.celle.forEach((row,j)=>{const v=P.v0/1000+j*dv;if(lo?v<split:v>=split)return;for(let i=0;i<row.length;i++){let k=row[i];const u=P.u0/1000+i*du;if(k==='.'||u<M.u0-.01||u>M.u1+.01)continue;
    if(v<pvRidge(u)+.022&&k!=='t')k='v';// la cima della collina è bosco
    const x=M.X(u)+(R()-.5)*cw*.5,y=M.Y(v)+(R()-.5)*ch*.3;
    if(k==='v'){for(let n=0;n<2;n++){g.fillStyle=pick(['#2c3a29','#354631','#3f5136','#2a3526']);g.beginPath();g.arc(x+R()*cw,y+R()*ch,cw*(.45+R()*.35),0,TAU);g.fill();}continue;}
    const base=k==='d'||k==='t'?'#6a6460':PANO.paese.case[+k],col=PV_CASE[(i*7+j*3+(R()*3|0))%PV_CASE.length],dk=k==='d'?.62:(lo?.92:.82)+R()*.08;
    const hw=cw*(1+R()*.9),hh=ch*(.9+R()*.7),x0=x-(hw-cw)/2,yb=y+ch;
    g.fillStyle=pvHex(col,dk,.2,base);g.fillRect(x0,yb-hh,hw,hh);
    g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x0+hw*.62,yb-hh,hw*.38,hh);// lato in ombra (il sole è dietro)
    if(k==='t'||R()<.7){const rc=pick(['#a34e36','#8e4632','#b25a3c','#9a5540']);g.fillStyle=rc;g.beginPath();g.moveTo(x0-cw*.08,yb-hh+1);g.lineTo(x0+hw*.3,yb-hh-ch*.32);g.lineTo(x0+hw*.7,yb-hh-ch*.32);g.lineTo(x0+hw+cw*.08,yb-hh+1);g.fill();
      g.fillStyle='rgba(255,180,120,.35)';g.fillRect(x0+hw*.3,yb-hh-ch*.33,hw*.4,Math.max(.6,ch*.05));}
    g.fillStyle='rgba(45,38,38,.6)';for(let wy=yb-hh*.72;wy<yb-ch*.25;wy+=ch*.42)for(let wx=x0+hw*.15;wx<x0+hw*.85;wx+=Math.max(2,cw*.38))g.fillRect(wx,wy,Math.max(1,cw*.14),Math.max(1,ch*.18));
    if(PNV.lit.length<90&&k!=='d'&&R()<.12)PNV.lit.push({x:x0+hw*.2,y:yb-hh*.72,w:Math.max(1.2,cw*.16),h:Math.max(1.4,ch*.2),p:lo?.4:.22,off:4+R()*70});}});
  if(lo){// il campanile in mezzo al centro
    const x=M.X(.693),yb=M.Y(.655),w=M.s*.018;belltower(g,x,yb,w,w*4.2,'#cdb79a','#4a3a30','rgba(255,190,120,.5)');}});}
// 5. primo piano: il cedro, il grande pino a ombrello e la macchia (misure prese dalla foto)
function pvFg(){return layer((g,W,S)=>{const M=pvMap(),R=srnd(9),G=['#1c2619','#24311f','#2d3d26','#36482c','#41542f'];
  // ciuffi di aghi: tanti archi scuri con la parte alta più chiara (controluce dell'alba)
  const tuft=(u,v,r)=>{const x=M.X(u),y=M.Y(v),rr=M.s*r;g.fillStyle=G[(R()*2)|0];g.beginPath();g.ellipse(x,y,rr*1.3,rr*.8,0,0,TAU);g.fill();
    g.fillStyle=G[2+((R()*2)|0)];g.beginPath();g.ellipse(x-rr*.2,y-rr*.3,rr*.9,rr*.45,0,0,TAU);g.fill();if(R()<.35){g.fillStyle='rgba(255,190,120,.22)';g.beginPath();g.ellipse(x-rr*.3,y-rr*.55,rr*.5,rr*.18,0,0,TAU);g.fill();}};
  const fillTufts=(pts,n,r)=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),u0=Math.min(...xs),u1=Math.max(...xs),v0=Math.min(...ys),v1=Math.max(...ys),flat=pts.flat();
    for(let i=0;i<n;i++){const u=u0+R()*(u1-u0),v=v0+Math.pow(R(),1.4)*(v1-v0);if(pip(flat,u,v))tuft(u,v,r*(.6+R()*.7));}};
  // macchia bassa fino in fondo
  const low=[[.34,.88],[.37,.84],[.41,.8],[.45,.745],[.5,.738],[.56,.742],[.62,.745],[.68,.738],[.72,.74],[.76,.765],[.8,.77],[.85,.775],[.9,.79],[.93,.8],[.93,1.05],[.34,1.05]];
  pvPoly(g,M,low,G[0]);fillTufts(low,900,.011);
  // il pino a ombrello: chioma larga e piatta, sopra la macchia
  const pine=[[.44,.71],[.46,.66],[.49,.62],[.53,.597],[.58,.588],[.63,.592],[.67,.607],[.7,.63],[.715,.67],[.712,.72],[.66,.745],[.56,.752],[.47,.745]];
  pvPoly(g,M,pine,G[0]);fillTufts(pine,700,.013);
  // il cedro: a strati che pendono
  const cx=.428,top=.572;for(let k=0;k<9;k++){const v=top+k*.03,hw=.006+k*.0055;g.fillStyle=G[k%2];g.beginPath();g.moveTo(M.X(cx-hw),M.Y(v+.03));g.quadraticCurveTo(M.X(cx-hw*.4),M.Y(v-.004),M.X(cx),M.Y(v));g.quadraticCurveTo(M.X(cx+hw*.5),M.Y(v-.002),M.X(cx+hw*1.1),M.Y(v+.028));g.closePath();g.fill();
    g.strokeStyle='rgba(255,190,120,.25)';g.lineWidth=1;g.stroke();}
  // il lampione
  g.fillStyle='#c9ccd0';g.fillRect(M.X(.736),M.Y(.77),M.s*.003,M.s*.3);g.fillRect(M.X(.736)-M.s*.006,M.Y(.77),M.s*.012,M.s*.004);});}
// 6. la casa gialla con il tetto di coppi, le case rosa a sinistra, il muro di pietra e il rampicante a destra
function pvHouse(){return layer((g,W,S)=>{const M=pvMap(),R=srnd(3),H=1034,Wp=2576,p=(x,y)=>[x/Wp,(y+380)/H],P=(pts,col)=>pvPoly(g,M,pts.map(q=>p(...q)),col);
  const tiles=(pts,col,dark)=>{P(pts,col);g.save();g.beginPath();pts.forEach((q,i)=>{const [u,v]=p(...q);i?g.lineTo(M.X(u),M.Y(v)):g.moveTo(M.X(u),M.Y(v));});g.closePath();g.clip();
    // file di coppi parallele alla gronda
    const [a,b,c,d]=pts.map(q=>p(...q));g.strokeStyle=dark;g.lineWidth=Math.max(.8,M.s*.0018);for(let t=.08;t<1;t+=.09){g.beginPath();g.moveTo(M.X(a[0]+(b[0]-a[0])*t),M.Y(a[1]+(b[1]-a[1])*t));g.lineTo(M.X(d[0]+(c[0]-d[0])*t),M.Y(d[1]+(c[1]-d[1])*t));g.stroke();}
    g.globalAlpha=.25;for(let t=.03;t<1;t+=.035){g.beginPath();g.moveTo(M.X(a[0]+(d[0]-a[0])*t),M.Y(a[1]+(d[1]-a[1])*t));g.lineTo(M.X(b[0]+(c[0]-b[0])*t),M.Y(b[1]+(c[1]-b[1])*t));g.stroke();}g.restore();};
  // case rosa a sinistra
  P([[0,100],[125,95],[245,140],[245,430],[0,430]],'#d9a48c');P([[0,330],[110,300],[110,430],[0,430]],'#c58f78');tiles([[0,95],[120,93],[245,135],[10,140]],'#a5583f','rgba(60,20,10,.5)');
  tiles([[0,235],[45,175],[255,175],[205,272]],'#7d4a3c','rgba(40,15,10,.5)');P([[150,215],[240,215],[240,240],[150,240]],'#e2b8a0');
  // la strada in basso a sinistra
  P([[0,560],[130,560],[220,654],[0,654]],'#3c3d42');
  // la casa gialla: facciate (quella a destra presa dalla luce), tetti, persiane rosse, balcone, comignolo
  P([[200,220],[330,252],[330,654],[200,654]],'#d9b866');P([[330,252],[712,300],[712,654],[330,654]],'#e2c272');P([[700,300],[815,165],[905,205],[892,654],[700,654]],'#f0d68e');
  tiles([[180,213],[335,130],[568,138],[330,255]],'#b45a3c','rgba(70,25,12,.55)');tiles([[385,240],[572,150],[812,160],[712,292]],'#ad5438','rgba(70,25,12,.55)');
  P([[740,120],[772,120],[772,190],[740,190]],'#d8ccb4');P([[736,112],[776,112],[776,122],[736,122]],'#b5a88f');
  for(const [x0,y0,x1,y1] of[[250,268,280,350],[428,290,477,388],[246,423,276,515],[796,276,820,395],[797,430,820,520]]){P([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],'#b8322a');P([[x0,y0],[x1,y0],[x1,y0+4],[x0,y0+4]],'#7a1e18');}
  P([[738,295],[756,295],[756,575],[738,575]],'#9c2c24');
  tiles([[318,438],[410,400],[690,512],[625,612]],'#b45a3c','rgba(70,25,12,.55)');
  g.fillStyle='rgba(70,40,20,.55)';g.beginPath();const [au,av]=p(388,555);g.ellipse(M.X(au),M.Y(av),M.s*.016,M.s*.06,0,Math.PI,0);g.fill();
  // balcone con la ringhiera
  P([[790,378],[935,305],[935,318],[790,392]],'#7a3a2a');g.strokeStyle='#7a3a2a';g.lineWidth=Math.max(1,M.s*.002);for(let t=0;t<=1;t+=.08){const a=p(790+145*t,392-74*t),b=p(790+145*t,412-72*t);g.beginPath();g.moveTo(M.X(a[0]),M.Y(a[1]));g.lineTo(M.X(b[0]),M.Y(b[1]));g.stroke();}
  P([[790,412],[935,340],[935,352],[790,425]],'#e9d7a8');
  // tettoia piccola a destra
  tiles([[790,575],[830,538],[870,560],[840,600]],'#b45a3c','rgba(70,25,12,.55)');
  // muro di pietra a destra e il rampicante coi rami e le foglie d'autunno
  pvPoly(g,M,[[.895,-.1],[1.05,-.1],[1.05,1.05],[.9,1.05],[.892,.6],[.9,.35]],pvHex(PANO.muro,1.4));
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(let v=-.1;v<1.05;v+=.035){g.beginPath();g.moveTo(M.X(.895),M.Y(v));g.lineTo(M.X(1.05),M.Y(v+.01));g.stroke();for(let u=.9+(R()*.02);u<1.05;u+=.018+R()*.01){g.beginPath();g.moveTo(M.X(u),M.Y(v));g.lineTo(M.X(u),M.Y(v+.035));g.stroke();}}
  g.lineCap='round';for(let k=0;k<11;k++){let u=.9-R()*.02,v=.15+R()*.75;const pts=[[u,v]];for(let s=0;s<6;s++){u-=.012+R()*.02;v+=(R()-.62)*.07;pts.push([u,v]);}
    g.strokeStyle='#3b2c22';g.lineWidth=Math.max(1,M.s*(.0035-k*.0002));g.beginPath();pts.forEach(([u,v],i)=>i?g.lineTo(M.X(u),M.Y(v)):g.moveTo(M.X(u),M.Y(v)));g.stroke();
    for(const [u,v] of pts.slice(1))for(let l=0;l<2;l++){g.fillStyle=pick(['#c99a3a','#a8752c','#6f8a3a','#d8b04a','#8a5a2a']);g.beginPath();g.ellipse(M.X(u+(R()-.5)*.01),M.Y(v+(R()-.5)*.02),M.s*.008,M.s*.004,R()*3,0,TAU);g.fill();}}});}
const PV_JOBS=[pvSky,pvFar,()=>pvTown(0),()=>pvTown(1),pvFg,pvHouse],PV_DEPTH=[0,.08,.2,.35,.65,1];
// inclinazione del telefono, se c'è il sensore
addEventListener('deviceorientation',e=>{if(e.gamma==null)return;PNV.tilt=[clamp(e.gamma/25,-1,1),clamp(((e.beta||0)-45)/30,-1,1)];PNV.tiltT=performance.now();});
// disegno di un fotogramma: t = secondi da quando si vede (il sole sale), L = i sei livelli
function pvDraw(t,L,dt){const W=IV.W,S=IV.SH,M=pvMap();
  const tl=PNV.tilt&&performance.now()-PNV.tiltT<1500?PNV.tilt:[Math.sin(t*.11),Math.sin(t*.07)*.5];IV.cx+=(tl[0]*W*.045-IV.cx)*Math.min(1,dt*3);IV.cy+=(tl[1]*S*.012-IV.cy)*Math.min(1,dt*3);
  blit(L[0],0);
  // il sole che sorge nella sella tra i monti, piano
  const su=PANO.sole[0]/1000,sv=.512-.07*Math.min(1,t/150);icam(.06);ix.globalCompositeOperation='lighter';ix.globalAlpha=.55;const gr=M.s*.22;ix.drawImage(soft('255,180,100'),M.X(su)-gr,M.Y(sv)-gr,2*gr,2*gr);
  ix.globalAlpha=1;ix.globalCompositeOperation='source-over';ix.fillStyle='#fff3cf';ix.beginPath();ix.arc(M.X(su),M.Y(sv),M.s*.013,0,TAU);ix.fill();
  // uccelli lontani
  if(PNV.birds.length<5&&Math.random()<dt*.15)PNV.birds.push({u:M.u0-.02,v:.18+Math.random()*.15,sp:.004+Math.random()*.004,ph:Math.random()*6});
  icam(.05);ix.strokeStyle='rgba(40,40,50,.6)';ix.lineWidth=1;for(let i=PNV.birds.length-1;i>=0;i--){const b=PNV.birds[i];b.u+=b.sp*dt;b.ph+=dt*8;if(b.u>M.u1+.02){PNV.birds.splice(i,1);continue;}
    const x=M.X(b.u),y=M.Y(b.v+Math.sin(b.u*40)*.006),f=M.s*.006,w=Math.sin(b.ph)*f*.6;ix.beginPath();ix.moveTo(x-f,y-w);ix.lineTo(x,y);ix.lineTo(x+f,y-w);ix.stroke();}
  blit(L[1],PV_DEPTH[1]);blit(L[2],PV_DEPTH[2]);
  // finestre accese che a poco a poco si spengono (è mattina)
  for(const lo of[0,1]){if(lo)blit(L[3],PV_DEPTH[3]);icam(lo?PV_DEPTH[3]:PV_DEPTH[2]);ix.fillStyle='#ffd27a';for(const w of PNV.lit)if(w.p===(lo?.4:.22)&&t<w.off)ix.fillRect(w.x,w.y,w.w,w.h);}
  blit(L[4],PV_DEPTH[4]);blit(L[5],PV_DEPTH[5]);
  // il fumo del comignolo della casa gialla
  icam(1);if(Math.random()<dt*2.5)PNV.smoke.push({u:756/2576,v:492/1034,a:0,r:.006});
  for(let i=PNV.smoke.length-1;i>=0;i--){const s=PNV.smoke[i];s.a+=dt;s.v-=dt*.006;s.u-=dt*.0016;s.r+=dt*.0035;if(s.a>7){PNV.smoke.splice(i,1);continue;}
    ix.globalAlpha=.22*(1-s.a/7);ix.fillStyle='#e8e4e0';ix.beginPath();ix.arc(M.X(s.u),M.Y(s.v),M.s*s.r,0,TAU);ix.fill();}ix.globalAlpha=1;}
// menu: questo panorama al posto della scena 7; sotto un po' più scuro, così i pulsanti si leggono
menuBgStart=function(){introResize(1);PNV.lit=[];MB.L=PV_JOBS.map(f=>f());MB.t=0;MB.acc=1;IV.cx=IV.cy=0;ic.style.display='block';};
menuFrame=function(dt){if(!MB.L)menuBgStart();MB.t+=dt;MB.acc+=dt;if(MB.acc<(MB.t>20?.05:.033))return;dt=Math.min(MB.acc,.1);MB.acc=0;
  const W=IV.W,H=IV.H,tr=iease(MB.t/2.5);IV.z=1;IV.sx=IV.sy=0;ix.setTransform(1,0,0,1,0,0);ix.fillStyle='#140c10';ix.fillRect(0,0,ic.width,ic.height);
  pvDraw(MB.t+(MB.bar0>0?11:0),MB.L,dt);
  ix.setTransform(IV.d,0,0,IV.d,0,0);const sh=ix.createLinearGradient(0,H*.55,0,H);sh.addColorStop(0,'rgba(10,6,8,0)');sh.addColorStop(1,'rgba(10,6,8,.55)');ix.fillStyle=sh;ix.fillRect(0,H*.55,W,H*.45);
  if(MB.bar0>0&&tr<1){const b=MB.bar0*(1-tr);ix.fillStyle='#000';ix.fillRect(0,0,W,b);ix.fillRect(0,H-b,W,b);}};
// intro: la scena 7 "Othieri, oggi" diventa questo panorama, poi compare lo stemma e si apre il menu
SC[6].jobs=PV_JOBS.map(f=>()=>{if(f===PV_JOBS[2])PNV.lit=[];return f();});
SC[6].draw=function(lt,dt,L){const S=IV.SH,W=IV.W;IV.z=1.05-.05*iease(lt/9);if(!S7.rect)S7.rect=stemmaRect();
  pvDraw(lt,L,dt);itext('Othieri, oggi.',lt,3,7.6,S*.1,1);itext('Qualcuno sta per rialzare la testa.',lt,3.8,7.6,S*.1+Math.min(W*.07,36)*1.5,0);
  IV.stemA=iease((lt-7.8)/1.6);if(lt>=9.6&&!IV.menuT){IV.menuT=1;showMenu();}};
