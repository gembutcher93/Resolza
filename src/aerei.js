/* =====================================================================
   FURO 0.26 – l'aviosuperficie di Chilivani (eliporto vecchio poco a ovest dell'ippodromo, indicato da Gem; nei dati OSM non c'è):
   pista corta, hangarino, un elicottero parcheggiato e due aerei leggeri con l'elica davanti (tipo ultraleggero), che si pilotano.
   L'aereo: più veloce dell'elicottero, decolla prendendo velocità sulla pista, non sta fermo in aria, atterra solo su piste o strade
   dritte e lunghe; ombra che si allontana con la quota, camera più alta. In volo non tocca niente a terra (aloft() in core.js).
   Ai bordi della mappa: "Il resto della Sardegna arriverà nei prossimi capitoli" e l'aereo vira indietro da solo.
   Per spostare tutto basta cambiare AVIO_M (metri).
   ===================================================================== */
const AVIO_V=P('avio.pista'),AVIO_M=[AVIO_V[0],AVIO_V[1]],AVIO_LEN=AVIO_V[2],AVIO_W=AVIO_V[3];// centro della pista, lunghezza e larghezza in metri
const PLV={rot:260,min:230,max:720,taxi:120};// velocità in px/s: rotazione (decollo), minima in volo, massima, rullaggio
// la pista: tra qualche orientamento, quello che non tocca case, strade, acqua e bosco
const AVIO=(()=>{const cx=AVIO_M[0]*PXM,cy=AVIO_M[1]*PXM,L=AVIO_LEN*PXM,Wd=AVIO_W*PXM;let best=null;
  for(let k=0;k<12;k++){const a=-.15+k*Math.PI/12,ux=Math.cos(a),uy=Math.sin(a);let bad=0;
    for(let u=-L/2-60;u<=L/2+60;u+=40)for(const v of[-Wd,0,Wd]){const x=cx+ux*u-uy*v,y=cy+uy*u+ux*v;if(solidAt(x,y,1)||onRoadAt(x,y)||areaAt(x,y)===0||forestAt(x,y))bad++;}
    if(!best||bad<best.bad)best={a,bad};}
  const a=best.a,ux=Math.cos(a),uy=Math.sin(a),nx=-uy,ny=ux;
  return{cx,cy,a,ux,uy,nx,ny,L,Wd,hx:cx+nx*(Wd+160)+ux*(L/2-260),hy:cy+ny*(Wd+160)+uy*(L/2-260)};})();
const onRunway=(x,y,m)=>{const dx=x-AVIO.cx,dy=y-AVIO.cy,u=dx*AVIO.ux+dy*AVIO.uy,v=-dx*AVIO.uy+dy*AVIO.ux;return Math.abs(u)<AVIO.L/2+(m||0)&&Math.abs(v)<AVIO.Wd/2+(m||0);};
// l'hangarino: solido, con il tetto in lamiera
const HGRA={x:AVIO.hx,y:AVIO.hy,a:AVIO.a,hl:140,hw:95};addSolid(boxPoly(HGRA.x,HGRA.y,HGRA.a,HGRA.hl,HGRA.hw));
LBL.push({t:'Aviosuperficie di Chilivani',x:AVIO.cx,y:AVIO.cy-AVIO.Wd-90});
// i mezzi parcheggiati: due aerei (si pilotano) e un elicottero come quello del dottore (fermo)
const pPark=(u,v)=>({x:AVIO.cx+AVIO.ux*u+AVIO.nx*v,y:AVIO.cy+AVIO.uy*u+AVIO.ny*v});
const PLANES=[['#e8e4da','#c4161c',-1],['#f2c230','#1d4fa8',1]].map(([c1,c2,s],i)=>{const p=pPark(AVIO.L/2-700+i*190,-(AVIO.Wd+110));
  return{plane:1,i,x:p.x,y:p.y,a:AVIO.a+Math.PI,vx:0,vy:0,sp:0,alt:0,fly:0,land:0,thr:0,rot:0,c1,c2,hx:p.x,hy:p.y,ha:AVIO.a+Math.PI,edgeT:0};});
// l'elicottero di Chilivani (0.27): si pilota come il moscone del dottore, con le chiavi appese nell'hangarino
const HELI2_P=pPark(AVIO.L/2-1000,-(AVIO.Wd+150));// lato opposto all'hangarino
const HELI2={heli:1,x:HELI2_P.x,y:HELI2_P.y,a:AVIO.a,vx:0,vy:0,alt:0,tAlt:0,rpm:0,rot:0,where:'world',fly:0,land:0,hp:100,lv:-1,br:null,base:HELI.base,park:()=>({x:HELI2_P.x,y:HELI2_P.y,a:AVIO.a})};
HELIS.push(HELI2);
const AVIO_KEY={x:HGRA.x-AVIO.nx*(HGRA.hw+16)+AVIO.ux*60,y:HGRA.y-AVIO.ny*(HGRA.hw+16)+AVIO.uy*60};// il gancio sulla parete dell'hangarino verso la pista
Object.assign(ITEMS,{chiavi_avio:{n:"Chiavi dell'elicottero di Chilivani",ic:'🗝️',d:"Erano appese nell'hangarino dell'aviosuperficie. Vai all'elicottero e PILOTA."}});

/* ---------- pilotare ---------- */
let PLA=null;// l'aereo in uso
function planeBoard(P){PLA=P;player.inCar=P;P.fly=0;P.land=0;P.thr=0;player.x=P.x;player.y=P.y;document.body.classList.add('incar');sfx('door');
  banner(P.i?'Aereo giallo':'Aereo bianco','DECOLLA per prendere velocità sulla pista',2400);}
function planeTakeoff(){const P=PLA;if(!P||P.fly)return;
  // fuori dalla pista e dalle strade: decolla se davanti al muso c'è un campo libero per la corsa
  P.runOk=onRunway(P.x,P.y,LAND.pista)||onDriveRoadAt(P.x,P.y)||fieldOk(P.x,P.y,P.a,500);if(!P.runOk){sfx('hurt');banner("Davanti non c'è spazio","Gira l'aereo verso un tratto libero (niente case, alberi o acqua)",2200);return;}
  P.thr=1;P.run=1;sfx('drum');banner('Motore al massimo','Tieni dritto sulla pista',1600);}
// 0.31.1: atterra su pista (larga), su strada abbastanza dritta (150 m, si perdona qualche metro di lato) o su un campo libero:
// niente case, acqua o bosco per 180 m davanti e 12 m per lato, pendenza sotto il 22% (le colline dolci vanno bene, in paese no)
const LAND={pista:250,angolo:.6,strada:1500,campo:1800,lato:120,pend:.22};
function fieldOk(x,y,a,L){const ca=Math.cos(a),sa=Math.sin(a);for(let d=0;d<=L;d+=100)for(const v of[-LAND.lato,0,LAND.lato]){const px=x+ca*d-sa*v,py=y+sa*d+ca*v;
    if(px<200||py<200||px>WX-200||py>WY-200||solidAt(px,py,1)||waterAt(px,py)||forestAt(px,py)||trunkHit(px,py,45))return false;}
  return Math.abs(hAt(x+ca*L,y+sa*L)-hAt(x,y))/(L/PXM)<LAND.pend;}
function roadOk(x,y,a,L){const ca=Math.cos(a),sa=Math.sin(a);for(let d=0;d<=L;d+=125){const px=x+ca*d,py=y+sa*d;if(!onDriveRoadAt(px,py)&&!onDriveRoadAt(px-sa*60,py+ca*60)&&!onDriveRoadAt(px+sa*60,py-ca*60))return false;}return true;}
function landOk(P){const da=Math.abs(angDiff(P.a,AVIO.a));if(onRunway(P.x,P.y,LAND.pista)&&(da<LAND.angolo||da>Math.PI-LAND.angolo))return'pista';
  if(roadOk(P.x,P.y,P.a,LAND.strada))return'strada';if(fieldOk(P.x,P.y,P.a,LAND.campo))return'campo';return null;}
function planeLand(){const P=PLA;if(!P||!P.fly)return;const k=landOk(P);if(!k){banner('Qui non puoi atterrare','Serve la pista, una strada dritta o un campo libero davanti al muso (niente case, alberi o acqua)',2400);sfx('hurt');return;}
  P.land=1;banner(k==='pista'?'Atterraggio':k==='campo'?'Atterraggio nel campo':'Atterraggio su strada','Scendi piano, motore al minimo',1600);}
function planeExit(){const P=PLA;if(!P)return;if(P.fly||P.sp>40){banner('Prima fermati','Atterra e frena',1400);return;}
  player.inCar=null;PLA=null;document.body.classList.remove('incar');const s=freeSpotNear(P.x+Math.cos(P.a+1.57)*60,P.y+Math.sin(P.a+1.57)*60);player.x=s.x;player.y=s.y;sfx('door');}
function planeCrash(P){noise(1.2,.6,300);sfx('big');P.fly=0;P.land=0;P.alt=0;P.sp=0;P.vx=P.vy=0;P.thr=0;P.x=P.hx;P.y=P.hy;P.a=P.ha;player.inCar=null;PLA=null;document.body.classList.remove('incar');gameOver('FATTO FUORI');}
function planeStep(dt){const P=PLA;if(!P)return;
  let jx=(kd('KeyD','ArrowRight')?1:0)-(kd('KeyA','ArrowLeft')?1:0),jy=(kd('KeyS','ArrowDown')?1:0)-(kd('KeyW','ArrowUp')?1:0),m=Math.hypot(jx,jy);
  if(m>0){jx/=m;jy/=m;m=1;}if(joy.mag>.15){jx=joy.x/(joy.mag||1);jy=joy.y/(joy.mag||1);m=joy.mag;}
  const brake=kd('Space')||handBtn;P.rot+=dt*(8+P.sp*.12);
  if(!P.fly){// a terra: rullaggio come una macchina lenta, oppure la corsa di decollo
    if(P.run){P.sp=Math.min(PLV.max,P.sp+150*dt);if(m>0)P.a+=clamp(angDiff(Math.atan2(jy,jx),P.a),-1,1)*dt*.6;
      if(P.sp>=PLV.rot){if(P.runOk||onRunway(P.x,P.y,LAND.pista)||onDriveRoadAt(P.x,P.y)){P.fly=1;P.run=0;P.land=0;sfx('pick');banner('In volo!','Il joystick dà la direzione, più lo spingi più vai veloce',2200);}
        else{P.run=0;P.thr=0;banner('Niente spazio','Per decollare serve la pista, una strada o un campo libero davanti',1800);}}}
    else{const tgt=m>0?PLV.taxi*m:0;P.sp+=((brake?0:tgt)-P.sp)*Math.min(1,dt*(brake?3:1.2));if(m>0&&P.sp>8)P.a+=clamp(angDiff(Math.atan2(jy,jx),P.a),-1,1)*dt*1.6;}
    const nx=P.x+Math.cos(P.a)*P.sp*dt,ny=P.y+Math.sin(P.a)*P.sp*dt;
    if(solidAt(nx+Math.cos(P.a)*30,ny+Math.sin(P.a)*30,1)||waterAt(nx,ny)){if(P.sp>150){P.sp=0;return planeCrash(P);}P.sp=0;P.run=0;}else{P.x=nx;P.y=ny;}
    P.alt=Math.max(0,P.alt-dt*.5);}
  else{// in volo: mai sotto la velocità minima; il joystick dà la direzione e la manetta
    const tgt=P.land?PLV.min:PLV.min+(PLV.max-PLV.min)*(m>0?m:.5);P.sp+=(tgt-P.sp)*Math.min(1,dt*.7);
    if(m>0&&!P.land)P.a+=clamp(angDiff(Math.atan2(jy,jx),P.a),-1,1)*dt*1.3;
    // bordo della mappa: il resto della Sardegna arriverà; l'aereo vira verso il centro
    const mg=1500;if(P.x<mg||P.y<mg||P.x>WX-mg||P.y>WY-mg){P.edgeT-=dt;if(P.edgeT<=0){P.edgeT=6;banner('FINE DELLA MAPPA','Il resto della Sardegna arriverà nei prossimi capitoli',3000);}
      P.a+=clamp(angDiff(Math.atan2(WY/2-P.y,WX/2-P.x),P.a),-1,1)*dt*1.6;}
    P.x=clamp(P.x+Math.cos(P.a)*P.sp*dt,200,WX-200);P.y=clamp(P.y+Math.sin(P.a)*P.sp*dt,200,WY-200);
    if(P.land){P.alt-=dt*.16;if(P.alt<=0){P.alt=0;P.fly=0;P.land=0;P.thr=0;P.sp=Math.min(P.sp,180);
        if(solidAt(P.x,P.y,1)||waterAt(P.x,P.y)||forestAt(P.x,P.y)){return planeCrash(P);}sfx('door');banner('Atterrato','Frena e scendi',1600);}}
    else P.alt=Math.min(1,P.alt+dt*.3);}
  if(!P.fly&&!P.run&&P.sp>0)P.sp=Math.max(0,P.sp-(brake?260:110)*dt);
  P.vx=Math.cos(P.a)*P.sp;P.vy=Math.sin(P.a)*P.sp;player.x=P.x;player.y=P.y;player.a=P.a;}
{const tc=toggleCar;toggleCar=function(){if(paused||dlgOpen)return;if(player.inCar&&player.inCar.plane)return planeExit();return tc();};}
{const a0=ospAct;ospAct=function(){if(player.inCar&&player.inCar.plane){const P=player.inCar;if(dlgOpen)return true;
    if(!P.fly&&!P.run){setAct('DECOLLA',planeTakeoff);return true;}if(P.fly&&!P.land){setAct('ATTERRA',planeLand);return true;}setAct(null);return true;}
  if(a0())return true;if(INT||player.inCar||dlgOpen)return false;
  for(const P of PLANES)if(Math.hypot(P.x-player.x,P.y-player.y)<60){setAct('PILOTA',()=>planeBoard(P));return true;}return false;};}
// dopo un KO o un arresto l'aereo torna al suo posto
{const r0=afterRespawn;afterRespawn=function(t){for(const P of PLANES)if(P!==PLA&&(P.fly||P.run)){P.fly=0;P.run=0;P.alt=0;P.sp=0;P.x=P.hx;P.y=P.hy;P.a=P.ha;}return r0(t);};}

/* ---------- disegno ---------- */
// aereo leggero visto dall'alto: ala alta, elica davanti, coda a T
function drawPlane(g,x,y,a,s,P,shadow){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
  if(shadow){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(-24,-3.5,44,7);g.fillRect(-4,-30,12,60);g.fillRect(-24,-11,6,22);g.restore();return;}
  g.fillStyle=P.c1;g.strokeStyle='#2a2a2a';g.lineWidth=.8;
  g.beginPath();g.moveTo(22,0);g.quadraticCurveTo(18,-4.5,6,-4.5);g.lineTo(-20,-1.6);g.lineTo(-24,-1.2);g.lineTo(-24,1.2);g.lineTo(-20,1.6);g.lineTo(6,4.5);g.quadraticCurveTo(18,4.5,22,0);g.closePath();g.fill();g.stroke();// fusoliera
  g.fillRect(-25,-11,6,22);g.strokeRect(-25,-11,6,22);// piano di coda
  g.fillStyle=P.c2;g.fillRect(-25,-11,6,3);g.fillRect(-25,8,6,3);
  g.fillStyle=P.c1;g.beginPath();g.moveTo(9,-31);g.lineTo(-3,-31);g.lineTo(-4,31);g.lineTo(9,31);g.closePath();g.fill();g.stroke();// ala alta
  g.fillStyle=P.c2;g.fillRect(-4,-31,13,4);g.fillRect(-4,27,13,4);g.fillRect(-18,-.8,30,1.6);// strisce
  g.fillStyle='rgba(150,200,230,.85)';g.beginPath();g.ellipse(12,0,4,3.4,0,0,6.283);g.fill();// cabina
  g.fillStyle='#333';g.beginPath();g.arc(23,0,1.8,0,6.283);g.fill();
  const r=P.rot;g.fillStyle=`rgba(30,30,30,${P.sp>20||P.fly||P.run?.22:0})`;g.beginPath();g.ellipse(24,0,1.2,10,0,0,6.283);g.fill();// disco dell'elica
  g.strokeStyle='#1d1d1d';g.lineWidth=1.6;g.lineCap='round';const e=Math.sin(r)*9;g.beginPath();g.moveTo(24,-e);g.lineTo(24,e);g.stroke();
  g.restore();}
{const d0=ospDraw;ospDraw=function(vis){d0(vis);if(INT||Math.abs(AVIO.cx-cam.x)>3500||Math.abs(AVIO.cy-cam.y)>3500)return;
  // pista: asfalto, bordi bianchi, mezzeria tratteggiata, numeri di testata
  ctx.save();ctx.translate(AVIO.cx,AVIO.cy);ctx.rotate(AVIO.a);const L=AVIO.L,Wd=AVIO.Wd;
  ctx.fillStyle='#6b6a66';ctx.fillRect(-L/2,-Wd/2,L,Wd);ctx.fillStyle='rgba(0,0,0,.08)';for(let u=-L/2;u<L/2;u+=90)ctx.fillRect(u,-Wd/2,40,Wd);
  ctx.fillStyle='#efeee8';ctx.fillRect(-L/2,-Wd/2,L,3);ctx.fillRect(-L/2,Wd/2-3,L,3);for(let u=-L/2+200;u<L/2-200;u+=120)ctx.fillRect(u,-1.5,60,3);
  for(const s of[-1,1]){for(let k=-3;k<=3;k++)if(k)ctx.fillRect(s*(L/2-40)-6,k*20-4,12,8);ctx.save();ctx.translate(s*(L/2-110),0);ctx.rotate(s>0?-Math.PI/2:Math.PI/2);
    ctx.font='900 46px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s>0?'27':'09',0,0);ctx.restore();}
  ctx.restore();
  // hangarino in lamiera
  ctx.save();ctx.translate(HGRA.x,HGRA.y);ctx.rotate(HGRA.a);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-HGRA.hl+14,-HGRA.hw+14,HGRA.hl*2,HGRA.hw*2);
  ctx.fillStyle='#9aa1a6';ctx.fillRect(-HGRA.hl,-HGRA.hw,HGRA.hl*2,HGRA.hw*2);ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=2;for(let u=-HGRA.hl+12;u<HGRA.hl;u+=14){ctx.beginPath();ctx.moveTo(u,-HGRA.hw);ctx.lineTo(u,HGRA.hw);ctx.stroke();}
  ctx.fillStyle='#c4cacf';ctx.fillRect(-HGRA.hl,-4,HGRA.hl*2,8);ctx.fillStyle='#2b2b2b';ctx.font='800 22px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('AVIO CHILIVANI',0,-HGRA.hw/2);ctx.restore();
  // la H dell'elicottero e l'elicottero fermo
  const hp=HELI2_P;ctx.fillStyle='#7b7d7a';ctx.beginPath();ctx.arc(hp.x,hp.y,70,0,6.283);ctx.fill();ctx.strokeStyle='#f2f2ee';ctx.lineWidth=4;ctx.beginPath();ctx.arc(hp.x,hp.y,62,0,6.283);ctx.stroke();
  // le chiavi appese al gancio, finché non le prendi
  {const k=AVIO_KEY;ctx.fillStyle='#8a8f96';ctx.fillRect(k.x-6,k.y-2,12,3);if(!hasItem('chiavi_avio')){ctx.fillStyle='#f2c230';ctx.beginPath();ctx.arc(k.x,k.y+5,3.2,0,6.283);ctx.fill();ctx.strokeStyle='rgba(242,194,48,'+(.4+.4*Math.sin(time*3))+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(k.x,k.y+5,9,0,6.283);ctx.stroke();}}
  };}
// gli aerei si disegnano sopra a case e alberi, ovunque siano (0.31.1: prima quelli a terra si vedevano solo vicino alla pista e finivano sotto le chiome)
{const d0=ospDrawTop;ospDrawTop=function(){d0();if(INT)return;for(const P of PLANES){if(Math.abs(P.x-cam.x)>3000||Math.abs(P.y-cam.y)>3000)continue;if(!(P.alt>0)){drawPlane(ctx,P.x+4,P.y+6,P.a,1.55,P,1);drawPlane(ctx,P.x,P.y,P.a,1.55,P);continue;}const al=P.alt;drawPlane(ctx,P.x+al*160,P.y+al*220,P.a,1.55-al*.45,P,1);drawPlane(ctx,P.x,P.y,P.a,1.55+al*.7,P);}};}

// a piedi: PRENDI le chiavi al gancio dell'hangarino, PILOTA vicino all'elicottero
{const a0=ospAct;ospAct=function(){if(a0())return true;if(INT||player.inCar||dlgOpen)return false;
  if(!hasItem('chiavi_avio')&&Math.hypot(player.x-AVIO_KEY.x,player.y-AVIO_KEY.y)<40){setAct('PRENDI',()=>{addItem('chiavi_avio');sfx('pick');banner("Chiavi dell'elicottero","Ora vai all'elicottero sulla H e PILOTA",2200);});return true;}
  const h=HELI2;if(h.where==='world'&&Math.hypot(player.x-h.x,player.y-h.y)<70){setAct('PILOTA',()=>{if(hasItem('chiavi_avio'))heliBoardWorld(h);else{sfx('hurt');banner('Senza chiavi non parte',"Sono appese nell'hangarino lì accanto",2200);}});return true;}
  return false;};}
