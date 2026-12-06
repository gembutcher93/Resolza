/* =====================================================================
   PERSONAGGI – vettoriali visti dall'alto, rivolti verso +x.
   Ogni combinazione aspetto + fotogramma si disegna una volta su un canvas
   (cache LRU) e poi si riusa come sprite. Luce: volume a cupola su ogni forma,
   ombra a terra morbida spostata in basso a destra nel mondo (luce da alto-sinistra).
   ===================================================================== */
const PS=4,PBOX=28,OUTL='rgba(30,19,12,.92)',SILVER='#dfe4ea';
const pCache=new Map();let pBudget=0;
function lookKey(L){return L._k||(L._k=[L.sex,L.skin,L.skinHex,L.hair,L.hairHex,L.hs,L.style,L.beard,L.glasses,L.septum,L.plugs,L.lip,L.nose,L.rings,L.forehead,L.tattoo,
  L.top,L.shirt,L.shirtHex,L.print,L.jersey,L.trim,L.bottom,L.pants,L.pantsHex,L.gloves,L.width,L.arm,L.mask,L.badge,L.sides,L.cap,L.capHex,L.scrub,L.bag,L.hood].join('|'));}
function lookChanged(L){delete L._k;}
// fotogrammi: 0-7 camminata, 8 fermo, 9-12 colpo, 13 sdraiato, 14 seduto
function pFrame(o){if(o.lying)return 13;if(o.sit)return 14;if(o.atk>0)return 9+Math.min(3,(Math.sin(Math.min(1,o.atk)*Math.PI)*4)|0);
  if(!o.walk)return 8;const t=o.walk/6.2832;return ((t-Math.floor(t))*8)|0;}
function personSprite(L,f,band){const k=lookKey(L)+'#'+f+(band||'');let s=pCache.get(k);
  if(s){pCache.delete(k);pCache.set(k,s);return s;}
  if(pBudget<=0)return null;pBudget--;
  s=document.createElement('canvas');s.width=s.height=PBOX*PS;const g=s.getContext('2d');g.scale(PS,PS);g.translate(PBOX/2,PBOX/2);
  paintPerson(g,L,f,band);pCache.set(k,s);if(pCache.size>360)pCache.delete(pCache.keys().next().value);return s;}
const PSHADOW=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,4,32,32,32);
  gr.addColorStop(0,'rgba(20,10,4,.42)');gr.addColorStop(.6,'rgba(20,10,4,.25)');gr.addColorStop(1,'rgba(20,10,4,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return c;})();
// disegna la persona nel sistema già ruotato del chiamante; o.a = angolo nel mondo (serve per l'ombra)
function drawPerson(c,L,o){o=o||{};const f=pFrame(o),a=o.a||0,w=(L.width||1)*(L.sex==='f'?.86:1),hh=L.h||1;if(hh!==1){c.save();c.scale(hh,hh);}
  const lx=1.6*Math.cos(a)+2.4*Math.sin(a),ly=-1.6*Math.sin(a)+2.4*Math.cos(a),rx=f===13?13:5.5*w+1.5,ry=f===13?7:8.6*w+1;
  c.drawImage(PSHADOW,lx-rx,ly-ry,rx*2,ry*2);
  const s=f===13?null:personSprite(L,f,o.bandana);
  if(s)c.drawImage(s,-PBOX/2,-PBOX/2,PBOX,PBOX);else paintPerson(c,L,f,o.bandana);
  if(o.atk>0&&o.weapon){const e=Math.sin(Math.min(1,o.atk)*Math.PI),sh=(L.sex==='f'?6.3:6.7)*w,hx=2.5+e*7.5,hy=sh*.75-e*2;
    c.save();c.translate(hx,hy);
    if(o.weapon===1||o.weapon===3){c.rotate(-0.9+o.atk*1.6);c.translate(2.8,0);c.scale(.48,.48);paintKnife(c,o.weapon===3?'resolza':'leppa');}
    if(o.weapon===2){c.fillStyle='#c9ccd2';c.fillRect(0,-.8,9,1.6);c.strokeStyle=OUTL;c.lineWidth=.4;c.strokeRect(0,-.8,9,1.6);}
    c.restore();}
  if(hh!==1)c.restore();}

/* ---------- pittura ---------- */
function pVol(g,cx,cy,r,k){const gr=g.createRadialGradient(cx,cy,r*.05,cx,cy,r);k=k||1;
  gr.addColorStop(0,'rgba(255,244,222,'+.3*k+')');gr.addColorStop(.5,'rgba(255,244,222,0)');gr.addColorStop(1,'rgba(38,18,6,'+.4*k+')');g.fillStyle=gr;g.fill();}
function pFill(g,col,cx,cy,r,k,lw){g.fillStyle=col;g.fill();if(r)pVol(g,cx,cy,r,k);g.strokeStyle=OUTL;g.lineWidth=lw||.55;g.stroke();}
function pCaps(g,x1,y1,x2,y2,wd,col,line){g.lineCap='round';g.strokeStyle=OUTL;g.lineWidth=wd+1.1;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.strokeStyle=col;g.lineWidth=wd;g.stroke();if(line){g.strokeStyle='rgba(255,244,222,.22)';g.lineWidth=wd*.35;g.beginPath();g.moveTo(x1-.3,y1-.3);g.lineTo(x2-.3,y2-.3);g.stroke();}}
function pDot(g,x,y,r,col){g.beginPath();g.arc(x,y,r,0,6.2832);g.fillStyle=col;g.fill();}
// spalle a trapezio arrotondato: petto e schiena quasi dritti, deltoidi tondi alle punte, più sottili verso le punte
function pTorso(g,dp,sh){g.beginPath();g.moveTo(dp*.96,-sh*.5);g.quadraticCurveTo(dp*1.08,0,dp*.96,sh*.5);g.bezierCurveTo(dp*.88,sh*.88,dp*.5,sh,-dp*.08,sh);
  g.bezierCurveTo(-dp*.72,sh,-dp,sh*.84,-dp,sh*.5);g.quadraticCurveTo(-dp*1.05,0,-dp,-sh*.5);g.bezierCurveTo(-dp,-sh*.84,-dp*.72,-sh,-dp*.08,-sh);
  g.bezierCurveTo(dp*.5,-sh,dp*.88,-sh*.88,dp*.96,-sh*.5);g.closePath();}
function pBack(g,dp,sh,col){g.strokeStyle=col;g.lineWidth=.35;g.beginPath();g.moveTo(-dp*.95,0);g.lineTo(-dp*.35,0);
  for(const s of[-1,1]){g.moveTo(-dp*.2,s*sh*.18);g.quadraticCurveTo(-dp*.55,s*sh*.45,-dp*.3,s*sh*.78);}g.stroke();}
function paintPerson(g,L,f,band){
  const fem=L.sex==='f',w=(L.width||1)*(fem?.86:1),skin=L.skinHex||SKINS[L.skin]||SKINS[1],hair=L.hairHex||HAIRCOLS[L.hair]||HAIRCOLS[0];
  const top=L.top||'maglietta',shirt=L.shirtHex||CLOTHES[L.shirt]||'#444',pants=L.pantsHex||PANTS[L.pants]||'#333',skirt=L.bottom==='gonna';
  const hs=L.hs||HAIRSTYLES[L.style]||'corti',bulk=top==='giubbotto'?.7:top==='felpa'||top==='cappotto'?.45:0;
  const sh=(fem?6.3:6.7)*w+bulk,dp=(fem?3.5:3.9)*Math.sqrt(w)+bulk*.5,hr=fem?3.3:3.5,hx=.6;
  const shoe='#1c1714',longSl=top==='felpa'||top==='giubbotto'||top==='cappotto',dark=c=>shade(c,-.3);
  g.lineJoin='round';
  if(f===13)return paintLying(g,L,{fem,w,skin,hair,shirt,pants,skirt,sh,hs,hr});
  // pose
  let stride=0,ext=-1,sit=f===14;if(f<8)stride=Math.sin(f/8*6.2832)*4.6;if(f>=9&&f<=12)ext=(f-9)/3;
  // gambe e scarpe
  for(const s of[-1,1]){const fy=s*2.6,fx=sit?6:s*stride,legC=skirt?skin:pants;
    if(sit){pCaps(g,0,s*2.4,5,s*2.6,2.7,legC,1);}else if(Math.abs(fx)>.4)pCaps(g,0,s*2.4,fx,fy,2.6,legC,1);
    g.beginPath();g.ellipse(fx+.9,fy,2.2,1.35,0,0,6.2832);pFill(g,shoe,fx+.9,fy,2.2,.8,.45);}
  // gonna o falde del cappotto
  if(top==='cappotto'){g.beginPath();g.ellipse(-1.3,0,dp+2,sh*.92,0,0,6.2832);pFill(g,dark(shirt),-1.3,0,sh,.9);
    g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.4;g.beginPath();g.moveTo(-dp-2.6,0);g.lineTo(-1,0);g.stroke();}
  else if(skirt){g.beginPath();g.ellipse(-.3,0,dp+.9,sh*.8,0,0,6.2832);pFill(g,pants,-.3,0,sh*.8,1);}
  // braccia: parte alta (manica) sotto il busto, avambraccio e mano sopra, così si vedono tatuaggi e guanti
  const FA=[];
  for(const s of[-1,1]){const shx=-.2,shy=s*(sh-1.9);let hx2,hy2;
    if(sit){hx2=5.4;hy2=s*(sh-2.6);}else if(s===1&&ext>=0){hx2=2.5+ext*7.5;hy2=sh*.75-ext*2;}else{hx2=2.4-s*stride*.8;hy2=s*(sh+.25);}
    const aw=(fem?2.3:2.55)*Math.sqrt(w)*(L.arm||1)+bulk*.4,ex=shx+(hx2-shx)*.45,ey=shy+(hy2-shy)*.45+s*.5;
    pCaps(g,shx,shy,ex,ey,aw,top==='canotta'?skin:shirt,1);if(L.jersey){const tx=shx+(ex-shx)*.85,ty=shy+(ey-shy)*.85;pCaps(g,tx,ty,ex,ey,aw+.1,L.trim||'#6d1a24');}FA.push([s,ex,ey,hx2,hy2,aw]);}  // busto
  if(top==='canotta'){pTorso(g,dp,sh);pFill(g,skin,0,0,sh,.9);pTorso(g,dp*.92,sh*.72);pFill(g,shirt,0,0,sh*.72,1);}
  else{pTorso(g,dp,sh);pFill(g,shirt,0,0,sh,1.1);}
  pBack(g,dp,sh,top==='canotta'?'rgba(0,0,0,.18)':shade(shirt,-.35));
  // divisa da vigilanza (scudetto sulla spalla) e divisa verde sotto il camice
  if(L.bag){g.strokeStyle=L.bag;g.lineWidth=.7;g.beginPath();g.moveTo(-dp*.6,-sh*.75);g.lineTo(dp*.75,sh*.55);g.stroke();g.fillStyle=L.bag;g.fillRect(dp*.45,sh*.35,2.2,2.6);g.strokeStyle=OUTL;g.lineWidth=.3;g.strokeRect(dp*.45,sh*.35,2.2,2.6);}// borsello a tracolla
  if(L.badge){g.fillStyle='#e2c35a';g.fillRect(-1.3,-sh+.9,2.6,1.7);g.strokeStyle=OUTL;g.lineWidth=.3;g.strokeRect(-1.3,-sh+.9,2.6,1.7);g.fillStyle='#1b2a44';g.fillRect(-.6,-sh+1.4,1.2,.7);}
  if(L.scrub){g.fillStyle=L.scrub;g.beginPath();g.moveTo(dp*.98,-2);g.lineTo(dp*.15,0);g.lineTo(dp*.98,2);g.closePath();g.fill();g.strokeStyle=OUTL;g.lineWidth=.3;g.stroke();}
  if(fem){for(const s of[-1,1]){g.beginPath();g.ellipse(dp*.72,s*sh*.32,2.3,2,0,0,6.2832);pFill(g,shirt,dp*.72+.3,s*sh*.32,2.5,1.3,.45);}}
  for(const [s,ex,ey,hx2,hy2,aw] of FA){const blk=L.tattoo==='blackwork'&&s===1;
    pCaps(g,ex,ey,hx2,hy2,aw*.9,longSl?shirt:blk?'#1b191a':skin,1);
    if(!longSl&&blk){const ln=Math.hypot(hx2-ex,hy2-ey)||1,ux=(hx2-ex)/ln,uy=(hy2-ey)/ln;g.strokeStyle=skin;g.globalAlpha=.55;g.lineWidth=.24;
      for(let t=.12;t<.9;t+=.16){const x=ex+(hx2-ex)*t,y=ey+(hy2-ey)*t;g.beginPath();g.moveTo(x-uy*aw*.38,y+ux*aw*.38);g.lineTo(x+ux*.6,y+uy*.6);g.lineTo(x+uy*aw*.38,y-ux*aw*.38);g.stroke();}g.globalAlpha=1;}
    else if(!longSl&&(L.tattoo==='mani'||L.tattoo==='braccia')){g.strokeStyle='rgba(25,25,30,.7)';g.lineWidth=.3;for(let t=.1;t<.95;t+=.2){const x=ex+(hx2-ex)*t,y=ey+(hy2-ey)*t;g.beginPath();g.arc(x,y,aw*.3,t*9,t*9+2.4);g.stroke();}}
    if(longSl){g.beginPath();g.arc(ex+(hx2-ex)*.82,ey+(hy2-ey)*.82,aw*.47,0,6.2832);g.fillStyle=dark(shirt);g.fill();}
    g.beginPath();g.arc(hx2,hy2,1.35,0,6.2832);pFill(g,L.gloves||skin,hx2,hy2,1.35,.8,.45);
    if(L.tattoo==='mani'&&!L.gloves){g.strokeStyle='rgba(25,25,30,.8)';g.lineWidth=.28;g.beginPath();g.arc(hx2,hy2,.75,0,4);g.moveTo(hx2+.9,hy2-.6);g.lineTo(hx2+1.2,hy2+.6);g.stroke();}
    if(L.rings&&!L.gloves){pDot(g,hx2+.9,hy2-.5,.32,SILVER);pDot(g,hx2+.6,hy2+.7,.3,SILVER);}}  // numero sulle spalle, dietro la testa (dall'alto della schiena si vede solo la parte alta)
  if(L.jersey){g.save();g.translate(hx-hr-.5,0);g.rotate(Math.PI/2);g.font='900 1.7px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=L.trim||'#6d1a24';
    const ds=L.jersey.split('');ds.forEach((d,i)=>g.fillText(d,(i-(ds.length-1)/2)*2.5,0));g.restore();}
  if(L.print){g.save();g.translate(-dp*.45,0);g.fillStyle=L.print;g.beginPath();g.arc(0,0,1.7,0,6.2832);g.fill();g.fillStyle=shirt;g.beginPath();g.arc(.3,-.6,.45,0,6.2832);g.arc(.3,.6,.45,0,6.2832);g.fill();
    g.fillStyle=L.print;g.fillRect(-2.6,-.35,1.2,.7);g.restore();}
  const hood=L.hood&&top==='felpa';
  if(top==='felpa'&&!hood){g.beginPath();g.ellipse(-dp-.2,0,2.3,3.7,0,0,6.2832);pFill(g,dark(shirt),-dp-.2,0,3.7,.9,.45);g.beginPath();g.ellipse(-dp+.3,0,1.2,2.6,0,0,6.2832);g.fillStyle='rgba(0,0,0,.35)';g.fill();
    g.strokeStyle=shade(shirt,.5);g.lineWidth=.35;for(const s of[-1,1]){g.beginPath();g.moveTo(dp*.55,s*1.4);g.lineTo(dp+.4,s*1.5);g.stroke();}}
  if(top==='giubbotto'){g.strokeStyle='rgba(220,220,225,.7)';g.lineWidth=.35;g.beginPath();g.moveTo(2,0);g.lineTo(dp+.3,0);g.stroke();
    g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=.6;for(const s of[-1,1]){g.beginPath();g.moveTo(-dp*.4,s*sh*.45);g.lineTo(dp*.2,s*sh*.7);g.stroke();}
    g.beginPath();g.ellipse(hx-.4,0,hr+.9,hr+1.2,0,0,6.2832);pFill(g,dark(shirt),hx,0,hr+1.2,.8,.45);}
  if(top==='cappotto'){g.fillStyle=dark(shirt);for(const s of[-1,1]){g.beginPath();g.moveTo(hx+1,s*1.2);g.lineTo(dp+.4,s*.4);g.lineTo(dp*.3,s*3.6);g.closePath();g.fill();g.strokeStyle=OUTL;g.lineWidth=.4;g.stroke();}}
  // capelli lunghi sulla schiena: dopo busto e vestiti (scendono sopra spalle, colletto e cappuccio abbassato), prima della testa.
  // Ondeggiano con il passo, un po' in ritardo. Con il cappuccio alzato restano dentro il cappuccio
  if(!L.mask&&!hood){const sw=f<8?Math.sin((f/8-.15)*6.2832)*4.6:0,k=sw*.035;g.save();g.transform(1,k,0,1,0,-k*hx);paintHairBack(g,hs,hair,hx,hr,sw);g.restore();}
  // testa
  if(L.mask)return paintMask(g,hx,hr);
  // orecchie: piccoli accenni ai lati (sotto la testa, ne sporge solo la punta)
  for(const s of[-1,1]){g.beginPath();g.ellipse(hx-.3,s*(hr-.05),.95,.8,0,0,6.2832);pFill(g,shade(skin,-.05),hx-.3,s*hr,.95,.5,.35);}
  g.beginPath();g.arc(hx,0,hr,0,6.2832);pFill(g,skin,hx,0,hr,1);
  if(L.beard){const t=L.beard==='curata'?.85:1.1;g.fillStyle=L.beard==='curata'?shade(hair,-.1):hair;g.globalAlpha=.9;
    for(const [a0,a1] of [[.8,1.55],[-1.55,-.8],[-.28,.28]]){g.beginPath();g.arc(hx,0,hr,a0,a1);g.arc(hx+.15,0,hr-t,a1,a0,true);g.closePath();g.fill();}g.globalAlpha=1;}
  paintHair(g,hs,hair,hx,hr,skin);
  // corona di capelli ai lati e dietro (pelato in alto)
  if(L.sides){g.strokeStyle=hair;g.lineCap='round';g.lineWidth=1.25;g.beginPath();g.arc(hx-.1,0,hr-.55,1.15,6.2832-1.15);g.stroke();g.strokeStyle=shade(hair,-.25);g.lineWidth=.3;g.beginPath();g.arc(hx-.1,0,hr+.05,1.2,6.2832-1.2);g.stroke();}
  // cappuccio alzato: copre la nuca e la testa, lascia scoperto il viso; dei capelli lunghi si vede solo una ciocca ai lati del viso
  if(hood){const hc=shirt;g.beginPath();g.ellipse(hx-.9,0,hr+1.35,hr+1.15,0,0,6.2832);pFill(g,hc,hx-1.4,0,hr+1.4,1.1,.45);
    g.strokeStyle=shade(hc,-.3);g.lineWidth=.3;g.beginPath();g.moveTo(hx-hr-1.8,0);g.lineTo(hx+.2,0);g.stroke();
    if(LONG_HS.has(hs)){g.fillStyle=hair;for(const s of[-1,1]){g.beginPath();g.ellipse(hx+hr*.35,s*(hr*.78),1.1,.55,s*.3,0,6.2832);g.fill();}}
    g.beginPath();g.ellipse(hx+.75,0,hr*.72,hr*.78,0,0,6.2832);g.fillStyle=skin;g.fill();g.strokeStyle=shade(hc,-.45);g.lineWidth=.45;g.beginPath();g.ellipse(hx+.75,0,hr*.78,hr*.84,0,-1.9,1.9);g.stroke();}
  // berretto di lana: calotta che copre dietro e in alto, risvolto sulla fronte, capelli che escono ai lati
  if(L.cap){const cc=L.capHex||'#2a2a30';g.beginPath();g.ellipse(hx-.75,0,hr+.25,hr+.55,0,0,6.2832);pFill(g,cc,hx-1,0,hr+.6,1,.45);
    g.strokeStyle=shade(cc,-.35);g.lineWidth=.25;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(hx-hr-.3,k*1.1);g.lineTo(hx+.9,k*1.25);g.stroke();}
    g.strokeStyle=shade(cc,.18);g.lineWidth=1.1;g.beginPath();g.arc(hx-.75,0,hr-.2,-.95,.95);g.stroke();}
  if(band){g.fillStyle=band;g.fillRect(hx-1.4,-hr-.2,2.6,hr*2+.4);g.fillRect(hx-hr-1.8,-.5,1.8,.5);g.fillRect(hx-hr-1.6,.3,1.6,.5);}
  // dilatatori neri nei lobi, visibili anche sopra i capelli
  if(L.plugs)for(const s of[-1,1]){pDot(g,hx-.35,s*(hr+.35),.5,'#08080a');g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.14;g.beginPath();g.arc(hx-.35,s*(hr+.35),.5,0,6.2832);g.stroke();}
  // viso sul bordo davanti (+x): sopracciglia, occhi, naso che esce dalla faccia
  const fx=hx+hr,bald=hs==='pelato'||hs==='rasato',brow=bald?'#4a3426':shade(hair,-.15);
  for(const s of[-1,1]){const ex=hx+hr*.8*Math.cos(.55),ey=s*hr*.8*Math.sin(.55);
    g.strokeStyle=brow;g.lineWidth=.42;g.beginPath();g.arc(hx,0,hr*.58,Math.min(s*.28,s*.82),Math.max(s*.28,s*.82));g.stroke();
    g.fillStyle='#1a120d';g.beginPath();g.ellipse(ex,ey,.42,.52,0,0,6.2832);g.fill();g.fillStyle='rgba(255,255,255,.75)';g.fillRect(ex+.08,ey-.28,.2,.2);}
  if(L.forehead){const x=hx+hr*.47;for(const [col,lw] of [['rgba(40,28,22,.55)',.55],['#fbfaf6',.3]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();
    g.moveTo(x-.35,-.55);g.lineTo(x+.25,0);g.lineTo(x-.35,.55);g.moveTo(x+.2,0);g.lineTo(x-.7,0);g.stroke();}}
  g.fillStyle='rgba(70,35,15,.25)';g.beginPath();g.ellipse(fx+.1,.4,.95,.7,0,-1.7,1.7);g.fill();
  g.beginPath();g.ellipse(fx-.35,0,1.15,.78,0,-Math.PI/2,Math.PI/2);g.closePath();g.fillStyle=skin;g.fill();
  g.beginPath();g.ellipse(fx-.35,0,1.15,.78,0,-1.25,1.25);g.strokeStyle=OUTL;g.lineWidth=.38;g.stroke();
  g.fillStyle='rgba(255,246,228,.4)';g.beginPath();g.ellipse(fx+.1,-.18,.38,.22,0,0,6.2832);g.fill();
  const stud=(x,y,r)=>{pDot(g,x,y,r+.14,'rgba(20,20,24,.8)');pDot(g,x,y,r,SILVER);};
  if(L.septum){g.lineCap='round';for(const [col,lw] of [['rgba(20,20,24,.8)',.55],[SILVER,.32]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.arc(fx+.72,0,.45,-1.9,1.9);g.stroke();}}
  if(L.nose)stud(fx+.25,-.6,.27);
  if(L.lip){stud(fx-.25,-1.1,.27);stud(fx-.25,1.1,.27);}
  if(L.glasses==='fronte'){for(const sg of[-1,1]){const ex=hx+.2,ey=sg*1.05;g.beginPath();g.ellipse(ex,ey,.85,.7,0,0,6.2832);g.fillStyle='rgba(200,225,240,.55)';g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.18;g.stroke();}
    g.strokeStyle='#c9ccd2';g.lineWidth=.2;g.beginPath();g.moveTo(hx+.2,-.35);g.lineTo(hx+.2,.35);g.stroke();}
  else if(L.glasses==='oro'||L.glasses==='tondi'){const oro=L.glasses==='oro';g.strokeStyle=oro?'#d4ad45':'#141414';g.lineWidth=oro?.38:.7;
    for(const sg of[-1,1]){const ex=hx+hr*.8*Math.cos(.55)+.1,ey=sg*hr*.8*Math.sin(.55)*1.05;g.beginPath();if(oro)g.ellipse(ex-.1,ey+sg*.12,.95,1.3,sg*.25,0,6.2832);else g.arc(ex,ey,1.15,0,6.2832);
      g.fillStyle=oro?'rgba(215,190,120,.28)':'rgba(120,140,160,.3)';g.fill();g.stroke();g.beginPath();g.moveTo(ex-.4,ey+sg*1.1);g.lineTo(hx-.3,sg*(hr-.05));g.stroke();
      g.fillStyle='rgba(255,255,255,.85)';g.fillRect(ex+.15,ey-.55,.35,.3);}
    g.beginPath();g.moveTo(hx+hr*.8*Math.cos(.55)+.35,-.5);g.lineTo(hx+hr*.8*Math.cos(.55)+.35,.5);g.stroke();}
  else if(L.glasses){g.strokeStyle='#08080a';g.lineWidth=.62;for(const s of[-1,1]){const ex=hx+hr*.8*Math.cos(.55)+.15,ey=s*hr*.8*Math.sin(.55);
      g.beginPath();g.ellipse(ex,ey,.8,1.05,0,0,6.2832);g.fillStyle='rgba(160,200,225,.3)';g.fill();g.stroke();
      g.beginPath();g.moveTo(ex-.2,ey+s*1.05);g.lineTo(hx-.3,s*(hr-.05));g.stroke();}
    g.beginPath();g.moveTo(hx+hr*.8*Math.cos(.55)+.3,-.45);g.lineTo(hx+hr*.8*Math.cos(.55)+.3,.45);g.stroke();}}
function hairCap(g,hx,hr,a0,grow){g.beginPath();g.arc(hx-.25,0,hr+(grow||.25),a0,6.2832-a0);g.quadraticCurveTo(hx+hr*.35,0,(hx-.25)+Math.cos(a0)*(hr+(grow||.25)),Math.sin(a0)*(hr+(grow||.25)));g.closePath();}
function strands(g,hair,x0,x1,yw,n,wave){g.strokeStyle=shade(hair,.22);g.globalAlpha=.55;g.lineWidth=.28;
  for(let i=0;i<n;i++){const y=-yw+2*yw*(i+.5)/n;g.beginPath();g.moveTo(x0,y*.7);if(wave)g.bezierCurveTo((x0*2+x1)/3,y+.8,(x0+x1*2)/3,y-.8,x1,y);else g.lineTo(x1,y);g.stroke();}g.globalAlpha=1;}
const LONG_HS=new Set(['lunghiLisci','lunghiMossi','coda','chignon','raccolti','afro','dreadlock']);
function paintHairBack(g,hs,hair,hx,hr,sw){
  if(hs==='lunghiLisci'||hs==='lunghiMossi'){const e=hs==='lunghiMossi',x1=hx-hr-5.6,yw=hr+1.7;g.beginPath();g.moveTo(hx+.6,-hr-.3);
    g.bezierCurveTo(hx-2,-yw-.4,x1+2,-yw+.3,x1+.4,-yw+1.4);if(e){for(let i=0;i<5;i++){const y=-yw+.6+(2*yw-1.2)*(i+1)/5;g.quadraticCurveTo(x1-1.2,y-(2*yw)/10,x1,y);}}else g.quadraticCurveTo(x1-1.2,0,x1+.4,yw-1.4);
    g.bezierCurveTo(x1+2,yw-.3,hx-2,yw+.4,hx+.6,hr+.3);g.closePath();pFill(g,hair,hx-2.5,0,yw+2,.8);strands(g,hair,hx-1,x1+.5,yw-.6,7,e);}
  else if(hs==='coda'){pCaps(g,hx-hr+.4,0,hx-hr-4.4,sw*.35,2.1,hair,1);pDot(g,hx-hr-.2,0,.7,'#c0392b');}
  else if(hs==='dreadlock'){for(let i=0;i<11;i++){const an=Math.PI*(.45+1.1*i/10),l=4.4+(i%3)*1.1,x0=hx-.6+Math.cos(an)*2,y0=Math.sin(an)*2;
    pCaps(g,x0,y0,x0+Math.cos(an)*l,y0+Math.sin(an)*l,1.15,hair,0);pDot(g,x0+Math.cos(an)*l*.6,y0+Math.sin(an)*l*.6,.42,'#c8a24a');}}
  else if(hs==='chignon'){g.beginPath();g.arc(hx-hr-.7,0,1.9,0,6.2832);pFill(g,hair,hx-hr-.7,0,1.9,1.1);g.strokeStyle=shade(hair,.25);g.lineWidth=.3;g.beginPath();g.arc(hx-hr-.7,0,1.1,0,4.5);g.stroke();}}
function paintHair(g,hs,hair,hx,hr,skin){
  if(hs==='pelato'){g.save();g.beginPath();g.ellipse(hx-.7,-.6,1.5,1,-.5,0,6.2832);g.fillStyle='rgba(255,250,235,.45)';g.fill();g.restore();return;}
  if(hs==='rasato'||hs==='cresta'||hs==='undercut'){hairCap(g,hx,hr,1.05,.05);g.globalAlpha=.38;g.fillStyle=hair;g.fill();g.globalAlpha=1;}
  if(hs==='rasato')return;
  if(hs==='tirati'){hairCap(g,hx,hr,1.1,.15);g.fillStyle=hair;g.globalAlpha=.42;g.fill();g.globalAlpha=1;
    g.beginPath();g.moveTo(hx+hr*.62,-1.3);g.bezierCurveTo(hx+.2,-hr*.78,hx-hr*.7,-hr*.72,hx-hr*.95,-.5);g.quadraticCurveTo(hx-hr*1.05,0,hx-hr*.95,.5);
    g.bezierCurveTo(hx-hr*.7,hr*.72,hx+.2,hr*.78,hx+hr*.62,1.3);g.quadraticCurveTo(hx+hr*.8,0,hx+hr*.62,-1.3);g.closePath();pFill(g,hair,hx-.4,0,hr,1.2,.4);
    strands(g,hair,hx+hr*.55,hx-hr*.9,hr*.55,6);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=.35;g.beginPath();g.moveTo(hx+hr*.3,-.5);g.quadraticCurveTo(hx-.5,-.9,hx-hr*.7,-.6);g.stroke();return;}
  if(hs==='undercut'){g.beginPath();g.ellipse(hx-.3,.8,hr*.88,hr*.7,.25,0,6.2832);pFill(g,hair,hx-.3,.8,hr,1.2);g.strokeStyle=shade(hair,.22);g.lineWidth=.28;
    for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(hx+1.5,i*.7);g.quadraticCurveTo(hx,i*.7+1.2,hx-1.8,i*.6+2.2);g.stroke();}return;}
  if(hs==='cresta'){g.beginPath();g.moveTo(hx+hr*.7,0);for(let i=0;i<=8;i++){const x=hx+hr*.7-(2*hr+1.6)*i/8;g.lineTo(x,(i%2?-1.5:-.8));}
    for(let i=8;i>=0;i--){const x=hx+hr*.7-(2*hr+1.6)*i/8;g.lineTo(x,(i%2?1.5:.8));}g.closePath();pFill(g,hair,hx-1,0,hr,1.2);return;}
  if(hs==='ricci'||hs==='afro'){const R=hs==='afro'?hr+1.5:hr+.5,cx=hx-(hs==='afro'?1:.5),n=hs==='afro'?15:11,br=hs==='afro'?1.5:1.15;
    g.beginPath();g.arc(cx,0,R-br*.4,hs==='afro'?0:1.1,hs==='afro'?6.2832:5.18);g.closePath();g.fillStyle=hair;g.fill();
    for(let i=0;i<n;i++){const an=(hs==='afro'?0:1.15)+(hs==='afro'?6.2832:4.05)*i/(n-(hs==='afro'?0:1));const x=cx+Math.cos(an)*(R-br*.5),y=Math.sin(an)*(R-br*.5);
      g.beginPath();g.arc(x,y,br,0,6.2832);pFill(g,hair,x-.3,y-.3,br,1,.35);}
    for(let i=0;i<6;i++){const an=i*1.05,x=cx+Math.cos(an)*R*.4,y=Math.sin(an)*R*.4;g.beginPath();g.arc(x,y,br*.9,0,6.2832);pFill(g,hair,x,y,br,1,.3);}return;}
  if(hs==='caschetto'){g.beginPath();g.arc(hx-.3,0,hr+.85,1.2,5.08);g.lineTo(hx+hr*.55,-hr*.75);g.lineTo(hx+hr*.55,hr*.75);g.closePath();pFill(g,hair,hx-.5,0,hr+1,1.1);
    strands(g,hair,hx+hr*.5,hx-hr,hr*.75,6);return;}
  if(hs==='sfumati'){hairCap(g,hx,hr,1.1,.15);g.fillStyle=hair;g.globalAlpha=.45;g.fill();g.globalAlpha=1;
    g.beginPath();g.ellipse(hx-.6,0,hr*.85,hr*.66,0,0,6.2832);pFill(g,hair,hx-.6,0,hr*.85,1,.35);strands(g,hair,hx+hr*.5,hx-hr*.9,hr*.5,4);return;}
  // corti, lunghi, coda, chignon, raccolti, dreadlock: calotta piena
  hairCap(g,hx,hr,1.05,.4);pFill(g,hair,hx-.5,0,hr+.4,1.2);
  if(hs==='lunghiLisci'||hs==='lunghiMossi'){g.strokeStyle=shade(hair,.3);g.lineWidth=.35;g.beginPath();g.moveTo(hx+hr*.45,0);g.lineTo(hx-hr,0);g.stroke();strands(g,hair,hx+hr*.3,hx-hr,hr*.8,6,hs==='lunghiMossi');}
  else if(hs==='raccolti'){g.beginPath();g.arc(hx-1,0,1.9,0,6.2832);pFill(g,hair,hx-1.3,-.3,1.9,1.3);g.strokeStyle=shade(hair,.25);g.lineWidth=.3;g.beginPath();g.arc(hx-1,0,1,0,4.5);g.stroke();}
  else strands(g,hair,hx+hr*.4,hx-hr,hr*.7,5);}
function paintMask(g,hx,hr){const r=hr+.9;g.beginPath();g.arc(hx-.2,0,r,0,6.2832);g.fillStyle='#17161d';g.fill();pVol(g,hx-.2,0,r,1.2);g.strokeStyle=OUTL;g.lineWidth=.55;g.stroke();
  g.beginPath();g.arc(hx-.2,0,r,-1.15,1.15);g.arc(hx+.6,0,r-1.6,1.05,-1.05,true);g.closePath();const gr=g.createLinearGradient(hx,-r,hx,r);
  gr.addColorStop(0,'#ff3fb4');gr.addColorStop(.45,'#3a1a5a');gr.addColorStop(.55,'#123a3a');gr.addColorStop(1,'#39ff9a');g.fillStyle=gr;g.fill();g.strokeStyle='#0a0a0e';g.lineWidth=.4;g.stroke();
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.3;g.beginPath();g.arc(hx+.2,0,r-.6,-.8,-.3);g.stroke();
  g.strokeStyle='#39ff9a';g.lineWidth=.35;g.beginPath();g.moveTo(hx+r-2.4,0);g.lineTo(hx-r+.4,0);g.stroke();
  g.strokeStyle='#ff3fb4';g.beginPath();g.arc(hx-.2,0,r-.5,1.9,2.6);g.stroke();g.beginPath();g.arc(hx-.2,0,r-.5,-2.6,-1.9);g.stroke();}
function paintLying(g,L,P){const {fem,skin,hair,shirt,pants,skirt,sh,hs,hr}=P,sw=sh*.8;
  for(const s of[-1,1]){pCaps(g,-2,s*2.1,-10.5,s*2.3,2.6,skirt?skin:pants,1);g.beginPath();g.ellipse(-11.4,s*2.3,1.2,1.4,0,0,6.2832);pFill(g,'#1c1714',-11.4,s*2.3,1.4,.8,.4);}
  if(skirt){g.beginPath();g.ellipse(-3.2,0,3.6,sw*.85,0,0,6.2832);pFill(g,pants,-3.2,0,sw,1);}
  for(const s of[-1,1])pCaps(g,4,s*(sw+.6),-3.4,s*(sw+.9),2.4,skin,1);
  g.beginPath();g.roundRect?g.roundRect(-2.2,-sw,8,sw*2,3):g.rect(-2.2,-sw,8,sw*2);pFill(g,shirt,1.8,0,sw,1);
  if(fem)for(const s of[-1,1]){g.beginPath();g.arc(3,s*sw*.42,1.8,0,6.2832);pFill(g,shirt,3,s*sw*.42,1.8,1.2,.4);}
  if(hs!=='pelato'&&hs!=='rasato'){g.beginPath();g.ellipse(9,0,hr+(hs.startsWith('lunghi')?2.6:.8),hr+(hs.startsWith('lunghi')?2.2:.6),0,0,6.2832);pFill(g,hair,9,0,hr+2,1);}
  g.beginPath();g.arc(8.3,0,hr*.92,0,6.2832);pFill(g,skin,8.3,0,hr,1);
  g.beginPath();g.ellipse(8.3,0,.7,.9,0,0,6.2832);g.fillStyle=shade(skin,-.15);g.fill();}
