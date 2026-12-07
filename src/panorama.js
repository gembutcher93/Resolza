/* =====================================================================
   FURO 0.27 – il panorama di Ozieri come sfondo del menu e come scena finale dell'intro, "Othieri, oggi".
   Non sono le foto: è un'illustrazione a livelli. Due scene dalle foto di Gem (docs/riferimenti/), ricavate da
   tools/panorama.py → src/panorama.json (costante PANO):
   - "centrale" (telefono in verticale): la collina al centro, il paese in alto preso dalla luce e quello in basso in ombra;
   - "larga" (in orizzontale): la panoramica all'alba con il pino e la casa gialla (disegnati a mano con le misure della foto).
   Il segno di Tanit sorge dietro la collina: è lui che accende la parte alta del paese. Quali case sono al sole e quali
   in ombra lo dice la luminosità vera della foto (gruppi di colore delle case).
   Livelli preparati una volta, poi solo spostati in parallasse (inclinando il telefono, o da soli); finestre che si
   spengono, uccelli, e nella larga il sole e il fumo del comignolo. Coordinate: u, v sulla foto (0..1).
   ===================================================================== */
const PNV={L:null,lit:[],smoke:[],birds:[],tilt:null,tiltT:-1,base:null};
let PSC=PANO.centrale;// la scena in uso: si sceglie quando si preparano i livelli
const pvScene=()=>{PSC=IV.W<IV.SH?PANO.centrale:PANO.larga;PSC.k=PSC===PANO.centrale?'c':'l';return PSC;};
// cima della collina (u, v) dove sorge Tanit, e altri dati che non vengono dalla foto
const PV_CFG={c:{peak:[.516,.514],uc:.5,zoom:1.15,vc:.587,split:.625,bosco:.07,depth:[0,.06,.2,.4,.95]},l:{peak:[.556,.43],uc:.6,zoom:1,vc:.5,split:.585,bosco:.022,depth:[0,.06,.22,.42,.75,1]}};
// dalla foto allo schermo della scena (IV.W × IV.SH)
function pvMap(){const W=IV.W,S=IV.SH,A=PSC.aspetto,C=PV_CFG[PSC.k],s=Math.max(S*C.zoom,(W+2*IV.mx)/(A*.98)),half=(W/2+IV.mx)/(A*s),uc=clamp(W<S?PV_CFG[PSC.k].uc:.5,half,1-half);
  return{s,A,X:u=>W/2+(u-uc)*A*s,Y:v=>S/2+(v-C.vc)*s,u0:uc-half,u1:uc+half};}
const pvHex=(h,k,mix,to)=>{let r=parseInt(h.slice(1,3),16)*k,g=parseInt(h.slice(3,5),16)*k,b=parseInt(h.slice(5,7),16)*k;if(mix){const t=[parseInt(to.slice(1,3),16),parseInt(to.slice(3,5),16),parseInt(to.slice(5,7),16)];r+=(t[0]-r)*mix;g+=(t[1]-g)*mix;b+=(t[2]-b)*mix;}
  return`rgb(${clamp(r,0,255)|0},${clamp(g,0,255)|0},${clamp(b,0,255)|0})`;};
const pvLum=h=>.3*parseInt(h.slice(1,3),16)+.59*parseInt(h.slice(3,5),16)+.11*parseInt(h.slice(5,7),16);
function pvPoly(g,M,pts,col){g.fillStyle=col;g.beginPath();pts.forEach(([u,v],i)=>i?g.lineTo(M.X(u),M.Y(v)):g.moveTo(M.X(u),M.Y(v)));g.closePath();g.fill();}
const pvRidge=u=>{const R=PSC.monti,f=clamp(u*R.length-.5,0,R.length-1),i=f|0,t=f-i;return(R[i]*(1-t)+R[Math.min(R.length-1,i+1)]*t)/1000;};
// 1. cielo: colori della foto; vicino alla cima si scalda (la luce di Tanit), nella larga l'arancio dell'alba
function pvSky(){return layer((g,W,S)=>{const M=pvMap(),C=PSC.cielo,hz=PSC.k==='c'?.56:.52,gr=g.createLinearGradient(0,M.Y(0),0,M.Y(hz));
  for(const [v,c] of C.slice(0,PSC.k==='c'?C.length:5))gr.addColorStop(Math.min(1,v/1000/hz),pvHex(c,1.06));
  if(PSC.k==='c'){gr.addColorStop(.9,'#c9b9b4');gr.addColorStop(1,'#e9c49a');}else{gr.addColorStop(.86,'#ffe7b0');gr.addColorStop(.93,'#ffb868');gr.addColorStop(1,'#f08a46');}
  g.fillStyle=gr;g.fillRect(-IV.mx,-IV.my,W+2*IV.mx,S+2*IV.my);const pk=PV_CFG[PSC.k].peak;glow(g,M.X(pk[0]),M.Y(pk[1]),M.s*.4,'255,175,105',PSC.k==='c'?.5:.4);
  if(PSC.sole)glow(g,M.X(PSC.sole[0]/1000),M.Y(.5),M.s*.32,'255,170,90',.45);
  // nuvole leggere a strisce
  const R=srnd(41);for(let i=0;i<14;i++){const u=M.u0-.1+R()*(M.u1-M.u0+.2),v=.08+R()*.38;g.fillStyle=`rgba(255,250,245,${.06+R()*.08})`;g.beginPath();g.ellipse(M.X(u),M.Y(v),M.s*(.12+R()*.2),M.s*(.008+R()*.012),-.06,0,TAU);g.fill();}});}
// 2. monti e collina (sagoma dalla foto), con il bordo acceso dalla luce dietro la cima
function pvFar(){return layer((g,W,S)=>{const M=pvMap(),R=srnd(5),[cL,cH,cP]=PSC.monti_col,u0=M.u0-.02,u1=M.u1+.02,pk=PV_CFG[PSC.k].peak;
  if(PSC.k==='l'){pvPoly(g,M,[[.74,.505],[.9,.5],[1.05,.505],[1.05,.56],[.74,.56]],pvHex(cP,1.05,.25,'#c7c9d6'));pvPoly(g,M,[[.8,.505],[.86,.493],[.95,.497],[1.05,.5],[1.05,.51],[.8,.51]],'#9aa4b4');}
  else pvPoly(g,M,[[.6,.6],[.75,.575],[.9,.57],[1.1,.575],[1.1,.65],[.6,.65]],'#9097ad');// colline lontane a destra
  g.beginPath();g.moveTo(M.X(u0),M.Y(1.1));for(let u=u0;u<=u1;u+=.002)g.lineTo(M.X(u),M.Y(pvRidge(u)));g.lineTo(M.X(u1),M.Y(1.1));g.closePath();
  const gr=g.createLinearGradient(M.X(.2),0,M.X(.8),0);
  if(PSC.k==='c'){gr.addColorStop(0,'#55603a');gr.addColorStop(.5,'#6a6a3e');gr.addColorStop(1,'#4c5634');}else{gr.addColorStop(0,pvHex(cL,1.15));gr.addColorStop(.45,pvHex(cL,1.2,.2,'#6a5a6a'));gr.addColorStop(1,pvHex(cL,1,.15,'#3e4a38'));}
  g.fillStyle=gr;g.fill();
  g.save();g.clip();// bosco: tante chiome, più calde in alto dove arriva la luce
  for(let i=0;i<1600;i++){const u=u0+R()*(u1-u0),v=pvRidge(u)+R()*.14;g.fillStyle=R()<.5?'rgba(25,38,22,.18)':(v<pk[1]+.06?'rgba(200,170,90,.13)':'rgba(80,100,70,.12)');g.beginPath();g.arc(M.X(u),M.Y(v),M.s*(.004+R()*.006),0,TAU);g.fill();}
  const hz=g.createLinearGradient(0,M.Y(pk[1]-.05),0,M.Y(pk[1]+.12));hz.addColorStop(0,'rgba(255,190,140,0)');hz.addColorStop(1,'rgba(190,175,175,.22)');g.fillStyle=hz;g.fillRect(-IV.mx,-IV.my,W+2*IV.mx,S+2*IV.my);g.restore();
  // il crinale preso dalla luce di Tanit (e del sole nella larga)
  g.lineWidth=Math.max(1,M.s*.003);for(let u=u0;u<u1;u+=.004){const d=Math.abs(u-pk[0]);if(d>.3)continue;g.strokeStyle=`rgba(255,185,105,${.85*(1-d/.3)})`;g.beginPath();g.moveTo(M.X(u),M.Y(pvRidge(u)));g.lineTo(M.X(u+.004),M.Y(pvRidge(u+.004)));g.stroke();}
  // la chiesa di Monserrato in cima alla collina: facciata col timpano, campanile a fianco, bordo acceso dalla luce di dietro
  {let cu=pk[0],cv=pvRidge(cu);for(let u=pk[0]-.02;u<=pk[0]+.02;u+=.002){const v=pvRidge(u);if(v<cv){cv=v;cu=u;}}
    const x=M.X(cu),y=M.Y(cv)+M.s*.004,w=M.s*(PSC.k==='c'?.028:.02),h=w*.62,tw=w*.3,th=w*1.15,tx=x+w*.42;
    g.fillStyle='rgba(30,25,20,.35)';g.fillRect(x-w/2-w*.1,y-h*.15,w*1.3,h*.3);
    g.fillStyle='#cdbfa6';g.fillRect(tx,y-th,tw,th);g.beginPath();g.moveTo(tx-tw*.08,y-th);g.lineTo(tx+tw/2,y-th-tw*.9);g.lineTo(tx+tw*1.08,y-th);g.closePath();g.fillStyle='#9a5a3e';g.fill();
    g.fillStyle='#3a2e28';g.fillRect(tx+tw*.32,y-th*.86,tw*.36,th*.16);
    g.fillStyle='#e6d9bf';g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h);g.lineTo(x,y-h-w*.28);g.lineTo(x+w/2,y-h);g.lineTo(x+w/2,y);g.closePath();g.fill();
    g.fillStyle='rgba(120,100,90,.35)';g.fillRect(x,y-h,w/2,h);
    g.fillStyle='#4a3a30';g.beginPath();g.arc(x,y-h*.62,w*.07,0,TAU);g.fill();g.fillRect(x-w*.08,y-h*.32,w*.16,h*.32);
    g.strokeStyle='rgba(255,190,110,.9)';g.lineWidth=Math.max(1,M.s*.0025);g.beginPath();g.moveTo(x-w/2,y-h);g.lineTo(x,y-h-w*.28);g.lineTo(x+w/2,y-h);g.moveTo(tx,y-th);g.lineTo(tx+tw/2,y-th-tw*.9);g.lineTo(tx+tw,y-th);g.stroke();
    // qualche albero attorno, davanti alla base
    const R2=srnd(9);for(let i=0;i<7;i++){const ax=x+(R2()-.5)*w*2.2;g.fillStyle=R2()<.5?'#4f5932':'#5c6238';g.beginPath();g.arc(ax,y+M.s*(.002+R2()*.004),M.s*(.006+R2()*.005),0,TAU);g.fill();}}
  if(PSC.k==='l'){g.strokeStyle='#2a2a30';g.lineWidth=1;for(const u of[.552,.715,.171]){const v=pvRidge(u);g.beginPath();g.moveTo(M.X(u),M.Y(v));g.lineTo(M.X(u),M.Y(v-.012));g.stroke();}}});}
// 3–4. il paese: le celle della foto diventano case, tetti e alberi. La luce viene dalla foto: i gruppi di colore più chiari
// sono le case prese dalla luce (calde, dorate), gli altri in ombra (fresche, ma non cupe)
const PV_CASE=['#e9dcc6','#d9c2a6','#e6cdb4','#d2b48f','#c9bfb2','#efe5d3','#dfc0a8'];
function pvTown(lo){return layer((g,W,S)=>{const M=pvMap(),P=PSC.paese,C=PV_CFG[PSC.k],R=srnd(lo?31:17),du=P.du/1000,dv=P.dv/1000,cw=du*M.A*M.s,ch=dv*M.s,split=C.split;
  const lums=P.case.map(pvLum),l0=Math.min(...lums),l1=Math.max(...lums),lt=lums.map(l=>(l-l0)/(l1-l0||1));
  const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  // dall'alto in basso: le case più in basso coprono quelle dietro, come sulla collina vera. Case di misure diverse, un po' fuori griglia
  P.celle.forEach((row,j)=>{const v=P.v0/1000+j*dv;if(lo?v<split:v>=split)return;for(let i=0;i<row.length;i++){let k=row[i];const u=P.u0/1000+i*du;if(k==='.'||u<M.u0-.01||u>M.u1+.01)continue;
    if(v<pvRidge(u)+C.bosco&&k!=='t'&&!(k>='0'&&k<='9'&&lt[+k]>.6))k='v';// la cima della collina è bosco (le case al sole restano)
    const x=M.X(u)+(R()-.5)*cw*.5,y=M.Y(v)+(R()-.5)*ch*.3;
    if(k==='v'){const warm=PSC.k==='c'&&v<C.peak[1]+.12;for(let n=0;n<2;n++){g.fillStyle=pick(warm?['#5c6238','#6d6c3e','#4f5932','#7a7444']:['#34432f','#3d4f36','#46583a','#30402c']);g.beginPath();g.arc(x+R()*cw,y+R()*ch,cw*(.45+R()*.35),0,TAU);g.fill();}continue;}
    const L=k>='0'&&k<='9'?lt[+k]:k==='t'?.4:.15,lit=PSC.k==='c'?sm(.55,.85,L):sm(.6,.95,L)*.6;
    const base=k==='d'||k==='t'?'#7a726c':P.case[+k],col=PV_CASE[(i*7+j*3+(R()*3|0))%PV_CASE.length];
    const hw=cw*(1+R()*.9),hh=ch*(.9+R()*.7),x0=x-(hw-cw)/2,yb=y+ch;
    g.fillStyle=lit>.05?pvHex(col,1+.1*lit,.38*lit,'#ffc27a'):pvHex(col,.84+.12*L,.22,'#8790a8');g.fillRect(x0,yb-hh,hw,hh);
    g.fillStyle=lit>.05?'rgba(150,80,30,.2)':'rgba(30,35,60,.16)';g.fillRect(x0+hw*.62,yb-hh,hw*.38,hh);// lato in ombra
    if(k==='t'||R()<.7){const rc=pick(['#a34e36','#8e4632','#b25a3c','#9a5540']);g.fillStyle=lit>.05?pvHex(rc.replace('#','#'),1.1,.2*lit,'#ffb070'):pvHex(rc,.9,.15,'#6a6f88');g.beginPath();g.moveTo(x0-cw*.08,yb-hh+1);g.lineTo(x0+hw*.3,yb-hh-ch*.32);g.lineTo(x0+hw*.7,yb-hh-ch*.32);g.lineTo(x0+hw+cw*.08,yb-hh+1);g.fill();
      if(lit>.05){g.fillStyle=`rgba(255,200,130,${.45*lit})`;g.fillRect(x0+hw*.3,yb-hh-ch*.33,hw*.4,Math.max(.6,ch*.05));}}
    g.fillStyle=lit>.05?'rgba(90,55,35,.5)':'rgba(45,45,60,.5)';for(let wy=yb-hh*.72;wy<yb-ch*.25;wy+=ch*.42)for(let wx=x0+hw*.15;wx<x0+hw*.85;wx+=Math.max(2,cw*.38))g.fillRect(wx,wy,Math.max(1,cw*.14),Math.max(1,ch*.18));
    if(PNV.lit.length<90&&k!=='d'&&lit<.3&&R()<.12)PNV.lit.push({x:x0+hw*.2,y:yb-hh*.72,w:Math.max(1.2,cw*.16),h:Math.max(1.4,ch*.2),p:lo?1:0,off:4+R()*70});}});
  if(lo&&PSC.k==='l'){// il campanile in mezzo al centro
    const x=M.X(.693),yb=M.Y(.655),w=M.s*.018;belltower(g,x,yb,w,w*4.2,'#cdb79a','#4a3a30','rgba(255,190,120,.5)');}});}
// 5c. primo piano della centrale: l'albero scuro in basso a sinistra e il salice chiaro a destra, che lascia vedere le case
function pvFgC(){return layer((g,W,S)=>{const M=pvMap(),R=srnd(13),p=(x,y)=>[x/1220,y/1722];
  const leaves=(pts,n,cols,r,a)=>{const flat=pts.flat(),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),u0=Math.min(...xs),u1=Math.max(...xs),v0=Math.min(...ys),v1=Math.max(...ys);
    for(let i=0;i<n;i++){const u=u0+R()*(u1-u0),v=v0+R()*(v1-v0);if(!pip(flat,u,v))continue;g.globalAlpha=a;g.fillStyle=cols[(R()*cols.length)|0];g.beginPath();g.ellipse(M.X(u),M.Y(v),M.s*r*(.5+R()),M.s*r*(.25+R()*.4),R()*3,0,TAU);g.fill();}g.globalAlpha=1;};
  const right=[p(690,1800),p(715,1520),p(770,1340),p(860,1215),p(980,1160),p(1100,1135),p(1300,1100),p(1300,1800)];
  leaves(right,1700,['#5d6a4c','#6f7c57','#4c5a3e','#83906a','#3e4a33'],.012,.55);
  g.strokeStyle='rgba(60,50,40,.55)';g.lineWidth=Math.max(1,M.s*.002);for(let k=0;k<7;k++){let u=1.02,v=.7+R()*.25;g.beginPath();g.moveTo(M.X(u),M.Y(v));for(let s=0;s<5;s++){u-=.04+R()*.03;v+=(R()-.6)*.05;g.lineTo(M.X(u),M.Y(v));}g.stroke();}
  const left=[p(-80,1540),p(60,1532),p(150,1540),p(220,1562),p(280,1605),p(330,1660),p(360,1800),p(-80,1800)];
  pvPoly(g,M,left,'#26301f');leaves(left,500,['#2f3b27','#384731','#435437','#26301f'],.014,.9);
  // una fascia scura in fondo, sotto i pulsanti
  pvPoly(g,M,[[-.1,1.02],[1.1,1.02],[1.1,1.2],[-.1,1.2]],'#2a2f26');});}
// 5. primo piano: il cedro, il grande pino a ombrello e la macchia (misure prese dalla foto)
function pvFg(){return layer((g,W,S)=>{const M=pvMap(),R=srnd(9),G=['#28331f','#313f27','#3c4d2e','#475a35','#53683b'];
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
  pvPoly(g,M,[[.895,-.1],[1.05,-.1],[1.05,1.05],[.9,1.05],[.892,.6],[.9,.35]],pvHex(PSC.muro,1.4));
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(let v=-.1;v<1.05;v+=.035){g.beginPath();g.moveTo(M.X(.895),M.Y(v));g.lineTo(M.X(1.05),M.Y(v+.01));g.stroke();for(let u=.9+(R()*.02);u<1.05;u+=.018+R()*.01){g.beginPath();g.moveTo(M.X(u),M.Y(v));g.lineTo(M.X(u),M.Y(v+.035));g.stroke();}}
  g.lineCap='round';for(let k=0;k<11;k++){let u=.9-R()*.02,v=.15+R()*.75;const pts=[[u,v]];for(let s=0;s<6;s++){u-=.012+R()*.02;v+=(R()-.62)*.07;pts.push([u,v]);}
    g.strokeStyle='#3b2c22';g.lineWidth=Math.max(1,M.s*(.0035-k*.0002));g.beginPath();pts.forEach(([u,v],i)=>i?g.lineTo(M.X(u),M.Y(v)):g.moveTo(M.X(u),M.Y(v)));g.stroke();
    for(const [u,v] of pts.slice(1))for(let l=0;l<2;l++){g.fillStyle=pick(['#c99a3a','#a8752c','#6f8a3a','#d8b04a','#8a5a2a']);g.beginPath();g.ellipse(M.X(u+(R()-.5)*.01),M.Y(v+(R()-.5)*.02),M.s*.008,M.s*.004,R()*3,0,TAU);g.fill();}}});}
const pvJobs=()=>(pvScene().k==='c'?[pvSky,pvFar,()=>pvTown(0),()=>pvTown(1),pvFgC]:[pvSky,pvFar,()=>pvTown(0),()=>pvTown(1),pvFg,pvHouse]);
// inclinazione del telefono, se c'è il sensore
// 0.29: conta quanto lo inclini rispetto a come lo tieni (la posizione di riposo si aggiorna piano), così l'effetto non arriva subito in fondo corsa
addEventListener('deviceorientation',e=>{if(e.gamma==null)return;const g=e.gamma,b=e.beta||0,now=performance.now();
  if(!PNV.base||now-PNV.tiltT>3000)PNV.base=[g,b];const k=Math.min(1,(now-PNV.tiltT)/4000);PNV.base[0]+=(g-PNV.base[0])*k;PNV.base[1]+=(b-PNV.base[1])*k;
  PNV.tilt=[clamp((g-PNV.base[0])/14,-1,1),clamp((b-PNV.base[1])/14,-1,1)];PNV.tiltT=now;});
// iPhone: il sensore va chiesto con un tocco
addEventListener('pointerdown',function ask(){removeEventListener('pointerdown',ask);try{const D=window.DeviceOrientationEvent;if(D&&D.requestPermission)D.requestPermission().catch(()=>{});}catch(e){}});
// disegno di un fotogramma: t = secondi da quando si vede, L = i livelli della scena
function pvDraw(t,L,dt){const W=IV.W,S=IV.SH,M=pvMap(),C=PV_CFG[PSC.k],D=C.depth,pk=C.peak,pu=.5+.5*Math.sin(t*1.2);
  const tl=PNV.tilt&&performance.now()-PNV.tiltT<1500?PNV.tilt:[Math.sin(t*.11),Math.sin(t*.07)*.5];IV.cx+=(tl[0]*W*.09-IV.cx)*Math.min(1,dt*5);IV.cy+=(tl[1]*S*.045-IV.cy)*Math.min(1,dt*5);
  blit(L[0],0);
  if(PSC.sole){const su=PSC.sole[0]/1000,sv=.512-.07*Math.min(1,t/150);icam(.06);ix.globalCompositeOperation='lighter';ix.globalAlpha=.45;const gr=M.s*.22;ix.drawImage(soft('255,180,100'),M.X(su)-gr,M.Y(sv)-gr,2*gr,2*gr);
    ix.globalAlpha=1;ix.globalCompositeOperation='source-over';ix.fillStyle='#fff3cf';ix.beginPath();ix.arc(M.X(su),M.Y(sv),M.s*.013,0,TAU);ix.fill();}
  // il segno di Tanit che sorge dietro la cima: la sua luce accende il crinale e la parte alta del paese
  const T=S*(PSC.k==='c'?.17:.24),rise=iease(Math.min(1,t/4)),tx=M.X(pk[0]),ty=M.Y(pk[1])+T*(-.08+.55*(1-rise));
  icam(.07);ix.globalCompositeOperation='lighter';const lr=T*(1.5+.15*pu);ix.globalAlpha=.42+.15*pu;ix.drawImage(soft('255,150,60'),tx-lr,ty-lr*.75,2*lr,1.5*lr);
  ix.globalCompositeOperation='source-over';if(!PNV.tan||PNV.tan.T!==IV.SH*.36)PNV.tan=s7Tanit();ix.globalAlpha=(.88+.12*pu)*Math.min(1,t/1.2+.2);ix.drawImage(PNV.tan,tx-T/2,ty-T*.62,T,T);ix.globalAlpha=1;
  // uccelli lontani
  if(PNV.birds.length<5&&Math.random()<dt*.15)PNV.birds.push({u:M.u0-.02,v:.18+Math.random()*.15,sp:.004+Math.random()*.004,ph:Math.random()*6});
  icam(.05);ix.strokeStyle='rgba(40,40,50,.6)';ix.lineWidth=1;for(let i=PNV.birds.length-1;i>=0;i--){const b=PNV.birds[i];b.u+=b.sp*dt;b.ph+=dt*8;if(b.u>M.u1+.02){PNV.birds.splice(i,1);continue;}
    const x=M.X(b.u),y=M.Y(b.v+Math.sin(b.u*40)*.006),f=M.s*.006,w=Math.sin(b.ph)*f*.6;ix.beginPath();ix.moveTo(x-f,y-w);ix.lineTo(x,y);ix.lineTo(x+f,y-w);ix.stroke();}
  blit(L[1],D[1]);blit(L[2],D[2]);
  // la luce calda che scende sul paese alto
  icam(D[2]);ix.globalCompositeOperation='lighter';ix.globalAlpha=.16+.06*pu;const r2=W*1.1;ix.drawImage(soft('255,150,70'),tx-r2,ty-r2*.35,2*r2,r2*1.1);ix.globalAlpha=1;ix.globalCompositeOperation='source-over';
  // finestre accese che a poco a poco si spengono (nella parte ancora in ombra)
  for(const lo of[0,1]){if(lo)blit(L[3],D[3]);icam(D[2+lo]);ix.fillStyle='#ffd27a';for(const w of PNV.lit)if(w.p===lo&&t<w.off)ix.fillRect(w.x,w.y,w.w,w.h);}
  for(let i=4;i<L.length;i++)blit(L[i],D[i]);
  // il fumo del comignolo della casa gialla
  if(PSC.k==='l'){icam(1);if(Math.random()<dt*2.5)PNV.smoke.push({u:756/2576,v:492/1034,a:0,r:.006});
    for(let i=PNV.smoke.length-1;i>=0;i--){const s=PNV.smoke[i];s.a+=dt;s.v-=dt*.006;s.u-=dt*.0016;s.r+=dt*.0035;if(s.a>7){PNV.smoke.splice(i,1);continue;}
      ix.globalAlpha=.22*(1-s.a/7);ix.fillStyle='#e8e4e0';ix.beginPath();ix.arc(M.X(s.u),M.Y(s.v),M.s*s.r,0,TAU);ix.fill();}ix.globalAlpha=1;}}
// menu: questo panorama al posto della vecchia scena 7; sotto appena più scuro, così i pulsanti si leggono
menuBgStart=function(){introResize(1);PNV.lit=[];PNV.smoke=[];MB.L=pvJobs().map(f=>f());MB.t=0;MB.acc=1;IV.cx=IV.cy=0;ic.style.display='block';};
menuFrame=function(dt){if(!MB.L)menuBgStart();MB.t+=dt;MB.acc+=dt;if(MB.acc<(MB.t>20?.05:.033))return;dt=Math.min(MB.acc,.1);MB.acc=0;
  const W=IV.W,H=IV.H,tr=iease(MB.t/2.5);IV.z=1;IV.sx=IV.sy=0;ix.setTransform(1,0,0,1,0,0);ix.fillStyle='#140c10';ix.fillRect(0,0,ic.width,ic.height);
  pvDraw(MB.t+(MB.bar0>0?11:0),MB.L,dt);
  ix.setTransform(IV.d,0,0,IV.d,0,0);const sh=ix.createLinearGradient(0,H*.6,0,H);sh.addColorStop(0,'rgba(10,6,8,0)');sh.addColorStop(1,'rgba(10,6,8,.3)');ix.fillStyle=sh;ix.fillRect(0,H*.6,W,H*.4);
  if(MB.bar0>0&&tr<1){const b=MB.bar0*(1-tr);ix.fillStyle='#000';ix.fillRect(0,0,W,b);ix.fillRect(0,H-b,W,b);}};
// intro: la scena 7 "Othieri, oggi" diventa questo panorama, poi compare lo stemma e si apre il menu
SC[6].jobs=[0,1,2,3,4,5].map(i=>()=>{if(i===0){PNV.lit=[];PNV.J=pvJobs();}const f=PNV.J&&PNV.J[i];return f?f():null;});
SC[6].draw=function(lt,dt,L){const S=IV.SH,W=IV.W;IV.z=1.05-.05*iease(lt/9);if(!S7.rect)S7.rect=stemmaRect();
  pvDraw(lt,L.filter(Boolean),dt);itext('Othieri, oggi.',lt,3,7.6,S*.1,1);itext('Qualcuno sta per rialzare la testa.',lt,3.8,7.6,S*.1+Math.min(W*.07,36)*1.5,0);
  IV.stemA=iease((lt-7.8)/1.6);if(lt>=9.6&&!IV.menuT){IV.menuT=1;showMenu();}};
