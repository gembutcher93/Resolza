/* =====================================================================
   FURO – ritratti dei dialoghi. Un solo pittore vettoriale per tutti: i personaggi
   sono descritti in src/ritratti.json (costante RITRATTI). Quattro espressioni:
   normale, ride, arrabbiato, sorpreso. Se c'è assets/ritratti/<id>_<espressione>.png
   (512x512, sfondo trasparente) si usa quello al posto del disegno.
   Luce da in alto a sinistra, niente contorni: volumi con sfumature.
   ===================================================================== */
const RIT=RITRATTI,ESPR=['normale','ride','arrabbiato','sorpreso'],RSZ=256;
const RCACHE=new Map(),RPNG=new Map();
const hex6=c=>c&&c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:(c||'#888888');
const sh=(c,k)=>shade(hex6(c),k);
function ritDesc(id){if(id==='tu')return playerDesc();const d=RIT.personaggi[id];if(!d)return null;if(!d.base)return d;
  const b=ritDesc(d.base),o=Object.assign({},b);for(const k in d)if(k!=='base')o[k]=(d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k])&&b[k])?Object.assign({},b[k],d[k]):d[k];return o;}
// il protagonista: ritratto costruito dall'aspetto scelto nel creatore
function playerDesc(){const L=player.look||{},hs=L.hs||HAIRSTYLES[L.style]||'corti',hair=L.hairHex||HAIRCOLS[L.hair]||'#1a1410',top=L.top||'maglietta';
  const seg=[];if(L.septum)seg.push('setto');if(L.nose)seg.push('naso');if(L.lip)seg.push('labbro');if(L.plugs)seg.push('dilatatori');if(L.forehead)seg.push('fronteTattoo');
  return{nome:player.name||'Tu',sfondo:['#1f3a44','#0b161a'],sesso:L.sex||'m',viso:'ovale',pelle:L.skinHex||SKINS[L.skin]||SKINS[1],capelli:{stile:hs,colore:hair},
    barba:L.beard?{tipo:L.beard,colore:hair}:null,occhiali:L.glasses?{tipo:'sottili',colore:'#111'}:null,segni:seg,maschera:!!L.mask,
    vestiti:{tipo:{felpa:'felpa',giubbotto:'giubbotto',cappotto:'giubbotto',canotta:'canotta'}[top]||'maglietta',colore:L.shirtHex||CLOTHES[L.shirt]||'#444'},spalle:L.width||1};}
function ritId(k){return RIT.parlanti[k]||null;}
function ritName(k,sp){const id=ritId(k),d=id&&ritDesc(id),nm=typeof sp.n==='function'?sp.n():sp.n;return d&&d.soprannome?nm+' · '+d.soprannome:nm;}

/* ---------- disegno ---------- */
function ritCanvas(id,ex){const d=ritDesc(id);if(!d)return null;const key=id+'|'+ex+(id==='tu'?'|'+lookKey(player.look):'');let c=RCACHE.get(key);if(c)return c;
  c=document.createElement('canvas');c.width=c.height=RSZ;const g=c.getContext('2d');g.scale(RSZ/128,RSZ/128);paintRit(g,d,ex);RCACHE.set(key,c);return c;}
function paintRit(g,d,ex){
  const E=(x,y,rx,ry,col,r)=>{g.beginPath();g.ellipse(x,y,rx,ry,r||0,0,6.2832);g.fillStyle=col;g.fill();};
  const S=d.spalle||1,fem=d.sesso==='f',sk=hex6(d.pelle||'#e2b48f'),skD=sh(sk,-.2),skL=sh(sk,.14),seg=new Set(d.segni||[]);
  const hair=d.capelli||{stile:'corti',colore:'#222'},hc=hex6(hair.colore),hs=hair.stile,browC=hex6((d.sopracciglia&&d.sopracciglia.colore)||(hs==='pelato'||hs==='rasato'?'#5a3a26':sh(hc,-.1)));
  const fw={ovale:[25,31],tondo:[27,29],squadrato:[27,30],lungo:[23,33],magro:[22,31]}[d.viso]||[25,31];
  const cx=64,cy=58,rx=fw[0]*(fem?.93:1),ry=fw[1]*(fem?.95:1),ey=cy-1,exo=rx*.44,my=cy+ry*.6;
  // sfondo
  const bg=d.sfondo||['#333','#111'],gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,bg[0]);gr.addColorStop(1,bg[1]);g.fillStyle=gr;g.fillRect(0,0,128,128);
  const rg=g.createRadialGradient(30,20,4,30,20,90);rg.addColorStop(0,'rgba(255,240,215,.16)');rg.addColorStop(1,'rgba(255,240,215,0)');g.fillStyle=rg;g.fillRect(0,0,128,128);
  // capelli dietro (lunghi, ricci, caschetto)
  if(!d.maschera){if(hs==='lunghiLisci'||hs==='lunghiMossi'){g.fillStyle=sh(hc,-.08);g.beginPath();g.moveTo(cx-rx-5,cy-8);g.quadraticCurveTo(cx-rx-10,cy+40,cx-rx-2,cy+64);g.lineTo(cx+rx+2,cy+64);g.quadraticCurveTo(cx+rx+10,cy+40,cx+rx+5,cy-8);g.fill();}
    if(hs==='ricci'||hs==='afro'){g.fillStyle=hc;const R=hs==='afro'?rx+10:rx+4;for(let k=0;k<18;k++){const a=Math.PI*.92+k/17*Math.PI*1.16;E(cx+Math.cos(a)*R,cy-4+Math.sin(a)*(ry*.9)+8,6.5,6.5,k%2?hc:sh(hc,.08));}}
    if(hs==='caschetto'){E(cx,cy-2,rx+7,ry+3,sh(hc,-.06));}}
  // busto e vestiti
  const v=d.vestiti||{tipo:'maglietta',colore:'#444'},vc=hex6(v.colore),va=hex6(v.accento||sh(vc,.25)),L0=cx-56*S,R0=cx+56*S;
  E(cx,cy+ry+2,9,10,skD);g.fillStyle=skD;g.fillRect(cx-9,cy+ry-8,18,18);// collo
  const bust=(col)=>{g.beginPath();g.moveTo(L0,128);g.quadraticCurveTo(cx-50*S,cy+ry+4,cx,cy+ry+1);g.quadraticCurveTo(cx+50*S,cy+ry+4,R0,128);g.closePath();g.fillStyle=col;g.fill();};
  const t=v.tipo,nY=cy+ry+2;
  if(t==='canotta'){bust(sk);g.fillStyle=vc;g.beginPath();g.moveTo(cx-24*S,128);g.lineTo(cx-18*S,nY+4);g.lineTo(cx-12,nY+6);g.quadraticCurveTo(cx,nY+16,cx+12,nY+6);g.lineTo(cx+18*S,nY+4);g.lineTo(cx+24*S,128);g.fill();}
  else if(t==='scialle'){bust(va);g.fillStyle=vc;g.beginPath();g.moveTo(L0-4,128);g.quadraticCurveTo(cx-52*S,nY,cx,nY-2);g.quadraticCurveTo(cx+52*S,nY,R0+4,128);g.lineTo(cx+20,128);g.lineTo(cx,nY+20);g.lineTo(cx-20,128);g.fill();
    g.strokeStyle=sh(vc,.2);g.lineWidth=1;for(let x=cx-18;x<cx+20;x+=4){g.beginPath();g.moveTo(x,nY+20+Math.abs(x-cx)*.9);g.lineTo(x,nY+26+Math.abs(x-cx)*.9);g.stroke();}}
  else{bust(vc);
    if(t==='maglietta'||t==='jersey'||t==='maglione'||t==='felpa'){E(cx,nY+1,12,5,skD);if(t==='jersey'){g.strokeStyle=va;g.lineWidth=3;g.beginPath();g.ellipse(cx,nY+1,13,6,0,0,Math.PI);g.stroke();
        g.lineWidth=4;for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*44*S,108);g.lineTo(cx+s*50*S,124);g.stroke();}}
      if(t==='maglione'){g.strokeStyle=sh(vc,.12);g.lineWidth=2;for(let k=0;k<5;k++){g.beginPath();g.moveTo(cx-34+k*17,nY+12);g.lineTo(cx-36+k*17,128);g.stroke();}g.strokeStyle=sh(vc,.18);g.lineWidth=3;g.beginPath();g.ellipse(cx,nY+1,13,6,0,0,Math.PI);g.stroke();}
      if(t==='felpa'){g.strokeStyle=sh(vc,.15);g.lineWidth=4;g.beginPath();g.ellipse(cx,nY+3,20*S,9,0,Math.PI*.05,Math.PI*.95);g.stroke();g.strokeStyle='#ddd';g.lineWidth=1.2;for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*6,nY+8);g.lineTo(cx+s*7,nY+24);g.stroke();}}
      if(t==='maglietta'&&v.accento){g.fillStyle=va;g.fillRect(cx-9,nY+18,18,12);g.fillStyle=sh(va,-.3);g.fillRect(cx-5,nY+21,10,3);}}
    else if(t==='divisa'){g.fillStyle=sh(vc,.1);g.beginPath();g.moveTo(cx-12,nY);g.lineTo(cx,nY+22);g.lineTo(cx+12,nY);g.fill();E(cx,nY+1,10,5,skD);
      g.fillStyle=va;g.fillRect(cx+20*S,nY+12,24,14);g.fillStyle=vc;g.font='800 4.6px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(v.scritta||'',cx+20*S+12,nY+19.5);}
    else if(t==='camice'){g.fillStyle=va;g.beginPath();g.moveTo(cx-20,nY);g.lineTo(cx,nY+36);g.lineTo(cx+20,nY);g.fill();g.fillStyle=sh(va,-.15);g.beginPath();g.moveTo(cx-10,nY);g.lineTo(cx,nY+14);g.lineTo(cx+10,nY);g.fill();
      g.strokeStyle=sh(vc,-.18);g.lineWidth=1.2;g.beginPath();g.moveTo(cx-20,nY);g.lineTo(cx-6,128);g.moveTo(cx+20,nY);g.lineTo(cx+6,128);g.stroke();g.fillStyle='#2c5aa0';g.fillRect(cx+22,nY+16,3,12);g.fillStyle='#c0392b';g.fillRect(cx+27,nY+16,3,10);}
    // giacca da pilota racing (0.26, Luciennn): rossa con fianchi neri, righe e numero inventati, canottiera nera sotto, tracolla del borsello
    else if(t==='racing'){g.fillStyle='#111';g.beginPath();g.moveTo(cx-14,nY);g.lineTo(cx,nY+34);g.lineTo(cx+14,nY);g.fill();E(cx,nY+1,10,5,skD);
      g.fillStyle=va;for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*30*S,128);g.lineTo(cx+s*44*S,104);g.lineTo(cx+s*56*S,128);g.closePath();g.fill();}
      g.fillStyle='#f3f1ec';for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*14,nY);g.lineTo(cx+s*18,nY);g.lineTo(cx+s*8,128);g.lineTo(cx+s*4,128);g.closePath();g.fill();}
      g.fillStyle=sh(vc,.14);for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*12,nY-1);g.lineTo(cx+s*22,nY+3);g.lineTo(cx+s*10,nY+20);g.closePath();g.fill();}
      if(v.scritta){g.fillStyle='#f3f1ec';g.font='900 9px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(v.scritta,cx-30*S,116);}
      g.strokeStyle='#2a221c';g.lineWidth=3.2;g.beginPath();g.moveTo(cx+30*S,nY+4);g.lineTo(cx-26*S,128);g.stroke();g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;g.stroke();}
    else if(t==='giubbotto'||t==='giacca'){g.fillStyle=t==='giacca'?'#efece4':sh(vc,-.25);g.beginPath();g.moveTo(cx-11,nY);g.lineTo(cx,nY+30);g.lineTo(cx+11,nY);g.fill();
      if(t==='giacca'){g.fillStyle=va;g.beginPath();g.moveTo(cx-3,nY+3);g.lineTo(cx+3,nY+3);g.lineTo(cx+4,nY+28);g.lineTo(cx,nY+33);g.lineTo(cx-4,nY+28);g.fill();}
      g.fillStyle=sh(vc,.14);for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*11,nY-1);g.lineTo(cx+s*24,nY+4);g.lineTo(cx+s*8,nY+34);g.closePath();g.fill();}
      if(t==='giubbotto'){g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1.5;g.beginPath();g.moveTo(cx-40*S,104);g.quadraticCurveTo(cx-30*S,98,cx-22*S,100);g.stroke();}}
    else if(t==='camicia'||t==='polo'){E(cx,nY+1,10,5,skD);g.fillStyle=sh(vc,.16);for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*2,nY+2);g.lineTo(cx+s*15,nY-2);g.lineTo(cx+s*9,nY+10);g.closePath();g.fill();}
      g.fillStyle=sh(vc,-.3);for(let k=0;k<(t==='polo'?2:4);k++)E(cx,nY+12+k*7,1.3,1.3,sh(vc,-.3));}}
  const bs=g.createLinearGradient(L0,0,R0,0);bs.addColorStop(0,'rgba(255,240,220,.08)');bs.addColorStop(.55,'rgba(0,0,0,0)');bs.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=bs;g.beginPath();g.moveTo(L0,128);g.quadraticCurveTo(cx-50*S,cy+ry+4,cx,cy+ry+1);g.quadraticCurveTo(cx+50*S,cy+ry+4,R0,128);g.fill();
  if(seg.has('collotattoo')&&t!=='canotta'){g.strokeStyle='rgba(20,20,26,.7)';g.lineWidth=1.3;for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*4,cy+ry-4);g.quadraticCurveTo(cx+s*9,cy+ry+2,cx+s*6,cy+ry+8);g.stroke();}}
  if(seg.has('piume')){for(let k=-3;k<=3;k++){g.save();g.translate(cx+k*6,nY+8+Math.abs(k)*-1.2);g.rotate(k*.12);E(0,4,1.8,5,'#0c0c10');g.restore();}g.strokeStyle='#8a7a5a';g.lineWidth=.8;g.beginPath();g.ellipse(cx,nY+4,20,8,0,.15,Math.PI-.15);g.stroke();}
  // orecchie
  for(const s of[-1,1]){E(cx+s*(rx+.5),cy+2,4.5,8,skD);E(cx+s*(rx+.5),cy+2,2.2,4.5,sh(skD,-.1));}
  if(seg.has('dilatatori'))for(const s of[-1,1]){E(cx+s*(rx+1),cy+9,2.4,2.4,'#08080a');}
  if(seg.has('orecchino')){g.strokeStyle='#e0b84a';g.lineWidth=1.2;g.beginPath();g.arc(cx-rx-1,cy+11,2.2,0,6.283);g.stroke();}
  // viso: volume con la luce da in alto a sinistra
  const fg=g.createRadialGradient(cx-9,cy-14,3,cx,cy,ry+6);fg.addColorStop(0,skL);fg.addColorStop(.55,sk);fg.addColorStop(1,skD);
  g.beginPath();if(d.viso==='squadrato'){g.moveTo(cx-rx,cy-4);g.ellipse(cx,cy-4,rx,ry-3,0,Math.PI,2*Math.PI);g.lineTo(cx+rx,cy+8);g.quadraticCurveTo(cx+rx-2,cy+ry,cx,cy+ry);g.quadraticCurveTo(cx-rx+2,cy+ry,cx-rx,cy+8);g.closePath();}
  else g.ellipse(cx,cy,rx,ry,0,0,6.2832);g.fillStyle=fg;g.fill();const faceClip=new Path2D();faceClip.ellipse(cx,cy,rx+1,ry+1,0,0,6.2832);
  if(d.maschera)return paintMaskRit(g,cx,cy,rx,ry,ex,E);
  if(seg.has('rughe')){g.strokeStyle=sh(sk,-.3);g.globalAlpha=.55;g.lineWidth=.9;for(let k=0;k<3;k++){g.beginPath();g.moveTo(cx-10,cy-ry*.5+k*3.4);g.quadraticCurveTo(cx,cy-ry*.5-1+k*3.4,cx+10,cy-ry*.5+k*3.4);g.stroke();}
    for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*(exo+6),ey);g.lineTo(cx+s*(exo+9),ey-2);g.moveTo(cx+s*(exo+6),ey+2);g.lineTo(cx+s*(exo+9),ey+3);g.stroke();}g.globalAlpha=1;}
  if(seg.has('occhiaie'))for(const s of[-1,1])E(cx+s*exo,ey+4,5,2.2,'rgba(90,40,60,.28)');
  if(seg.has('lentiggini')){g.fillStyle='rgba(150,80,40,.45)';for(let k=0;k<12;k++){const s=k%2?1:-1;E(cx+s*(6+(k*3.7)%9),ey+6+(k*1.9)%5,.7,.7,'rgba(150,80,40,.45)');}}
  if(seg.has('fronteTattoo')){g.strokeStyle='#2a2028';g.lineWidth=1.1;g.beginPath();g.moveTo(cx-3,cy-ry*.48-3);g.lineTo(cx+2,cy-ry*.48);g.lineTo(cx-3,cy-ry*.48+3);g.moveTo(cx+1.5,cy-ry*.48);g.lineTo(cx-5,cy-ry*.48);g.stroke();}
  // barba (sotto la bocca)
  const b=d.barba,bc=b&&hex6(b.colore);
  if(b){const tp=b.tipo;g.save();g.clip(faceClip);
    if(tp==='corta'||tp==='curata'||tp==='pizzettoLungo'){g.globalAlpha=tp==='curata'?.85:tp==='corta'?.55:.45;g.fillStyle=bc;g.beginPath();g.moveTo(cx-rx-2,cy-2);g.quadraticCurveTo(cx-rx+2,cy+ry+4,cx,cy+ry+3);g.quadraticCurveTo(cx+rx-2,cy+ry+4,cx+rx+2,cy-2);
      g.lineTo(cx+rx-4,cy+4);g.quadraticCurveTo(cx+rx*.5,my-6,cx,my-5);g.quadraticCurveTo(cx-rx*.5,my-6,cx-rx+4,cy+4);g.closePath();g.fill();g.globalAlpha=1;}
    g.restore();
    if(tp==='piena'){g.fillStyle=bc;g.beginPath();g.moveTo(cx-rx-1,cy);g.quadraticCurveTo(cx-rx,cy+ry+14,cx,cy+ry+16);g.quadraticCurveTo(cx+rx,cy+ry+14,cx+rx+1,cy);g.quadraticCurveTo(cx+rx-4,my-2,cx+10,my-5);g.quadraticCurveTo(cx,my-9,cx-10,my-5);g.quadraticCurveTo(cx-rx+4,my-2,cx-rx-1,cy);g.fill();
      g.strokeStyle=sh(bc,-.12);g.lineWidth=.8;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(cx+k*6,my+2);g.quadraticCurveTo(cx+k*7,my+10,cx+k*5.5,cy+ry+10-Math.abs(k));g.stroke();}}
    if(tp==='pizzettoLungo'){g.fillStyle=bc;g.beginPath();g.moveTo(cx-9,my+3);g.quadraticCurveTo(cx-7,cy+ry+10,cx,cy+ry+15);g.quadraticCurveTo(cx+7,cy+ry+10,cx+9,my+3);g.quadraticCurveTo(cx,my+6,cx-9,my+3);g.fill();}
    if(tp!=='corta'){g.fillStyle=tp==='piena'?sh(bc,-.06):bc;g.beginPath();g.moveTo(cx-13,my-1);g.quadraticCurveTo(cx-7,my-8,cx,my-5);g.quadraticCurveTo(cx+7,my-8,cx+13,my-1);g.quadraticCurveTo(cx,my-4,cx-13,my-1);g.fill();}}
  // capelli davanti
  const cap=(line,grow,col,top)=>{g.beginPath();g.moveTo(cx-rx-grow,cy-2);g.ellipse(cx,cy-2,rx+grow,ry+grow+(top||0),0,Math.PI,2*Math.PI);g.quadraticCurveTo(cx+rx*.6,line+2,cx,line);g.quadraticCurveTo(cx-rx*.6,line+2,cx-rx-grow,cy-2);g.fillStyle=col;g.fill();};
  const hl=(x,y,w,h,a)=>{g.fillStyle='rgba(255,255,255,'+(a||.3)+')';g.beginPath();g.ellipse(x,y,w,h,-.4,0,6.2832);g.fill();};
  if(hs==='pelato')hl(cx-9,cy-ry*.72,10,5.5,.34);
  else if(hs==='calvizie'){for(const s of[-1,1]){g.fillStyle=hc;g.beginPath();g.ellipse(cx+s*(rx-1),cy-5,6,15,s*.12,0,6.2832);g.fill();}hl(cx-8,cy-ry*.72,9,5,.32);}
  else if(hs==='rasato'){g.globalAlpha=.5;cap(cy-ry*.6,.5,hc);g.globalAlpha=1;hl(cx-9,cy-ry*.72,8,4,.15);}
  else if(hs==='tirati'){cap(cy-ry*.6,3,hc,5);g.strokeStyle=sh(hc,.3);g.lineWidth=1.1;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(cx+k*7,cy-ry*.58);g.quadraticCurveTo(cx+k*8,cy-ry*.9,cx+k*9.5,cy-ry-4);g.stroke();}hl(cx-8,cy-ry*.82,8,3,.22);}
  else if(hs==='sfumati'||hs==='undercut'){g.globalAlpha=.45;cap(cy-ry*.55,1,hc);g.globalAlpha=1;g.fillStyle=hc;g.beginPath();g.ellipse(cx+1,cy-ry*.72,rx*.8,9,0,0,6.2832);g.fill();
    g.strokeStyle=sh(hc,.22);g.lineWidth=1;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(cx+k*6,cy-ry*.62);g.lineTo(cx+k*6+4,cy-ry*.85);g.stroke();}}
  else if(hs==='lunghiLisci'||hs==='lunghiMossi'){cap(cy-ry*.5,3,hc,2);for(const s of[-1,1]){g.fillStyle=hc;g.beginPath();g.moveTo(cx+s*(rx+3),cy-6);g.quadraticCurveTo(cx+s*(rx-3),cy+10,cx+s*(rx-1),cy+ry);g.lineTo(cx+s*(rx+6),cy+ry);g.quadraticCurveTo(cx+s*(rx+7),cy,cx+s*(rx+3),cy-6);g.fill();}
    g.strokeStyle=sh(hc,-.35);g.lineWidth=1;g.beginPath();g.moveTo(cx+2,cy-ry*.5);g.lineTo(cx+3,cy-ry-2);g.stroke();hl(cx-9,cy-ry*.78,7,3,.18);}
  else if(hs==='ricci'||hs==='afro'){for(let k=0;k<9;k++){const a=Math.PI*1.1+k/8*Math.PI*.8;E(cx+Math.cos(a)*(rx-1),cy-6+Math.sin(a)*(ry-2),6,6,k%2?hc:sh(hc,.1));}}
  else if(hs==='chignon'||hs==='raccolti'||hs==='coda'){cap(cy-ry*.55,2,hc,1);E(cx,cy-ry-5,hs==='chignon'?10:7,hs==='chignon'?8:6,sh(hc,-.05));g.strokeStyle=sh(hc,.25);g.lineWidth=.9;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(cx+k*7,cy-ry*.55);g.quadraticCurveTo(cx+k*4,cy-ry*.9,cx,cy-ry-2);g.stroke();}}
  else if(hs==='caschetto'){cap(cy-ry*.32,6,hc,2);for(const s of[-1,1]){g.fillStyle=hc;g.beginPath();g.moveTo(cx+s*(rx+6),cy-4);g.lineTo(cx+s*(rx+6),cy+ry*.55);g.lineTo(cx+s*(rx-2),cy+ry*.55);g.quadraticCurveTo(cx+s*(rx-4),cy,cx+s*(rx-2),cy-8);g.fill();}hl(cx-9,cy-ry*.72,8,3,.2);}
  else if(hs==='cresta'){g.globalAlpha=.4;cap(cy-ry*.6,.5,hc);g.globalAlpha=1;E(cx,cy-ry*.8,6,12,hc);}
  else{cap(cy-ry*.55,2,hc,2);hl(cx-9,cy-ry*.8,7,3,.18);}
  // sopracciglia e occhi secondo l'espressione
  const bw=(d.sopracciglia&&d.sopracciglia.spesse)?2.8:2;g.strokeStyle=browC;g.lineCap='round';g.lineWidth=bw;
  for(const s of[-1,1]){const x0=cx+s*(exo-6),x1=cx+s*(exo+6);let yi=ey-9,yo=ey-10,ym=ey-12;
    if(ex==='arrabbiato'){yi=ey-6;yo=ey-12;ym=ey-10;}else if(ex==='sorpreso'){yi=ey-14;yo=ey-13;ym=ey-17;}else if(ex==='ride'){yi=ey-11;yo=ey-11;ym=ey-13;}
    g.beginPath();g.moveTo(x0,yi);g.quadraticCurveTo(cx+s*exo,ym,x1,yo);g.stroke();}
  for(const s of[-1,1]){const x=cx+s*exo;
    if(ex==='ride'){g.strokeStyle='#2a1a10';g.lineWidth=2.2;g.beginPath();g.arc(x,ey+1.5,3.2,Math.PI*1.1,Math.PI*1.9);g.stroke();}
    else if(ex==='sorpreso'){E(x,ey,4.2,4.6,'#fbf8f2');E(x,ey,2.2,2.4,'#2a1a10');E(x+.8,ey-1,.8,.8,'#fff');}
    else{E(x,ey,3.4,2.6,'#f6f1e8');E(x,ey+.2,2.4,2.3,'#2a1a10');E(x+.8,ey-.7,.8,.8,'#fff');g.strokeStyle=sh(sk,-.35);g.lineWidth=1.1;g.beginPath();
      if(ex==='arrabbiato'){g.moveTo(x-s*4,ey-2.8+(-1));g.lineTo(x+s*4,ey-1.2);}else{g.ellipse(x,ey,3.6,2.8,0,Math.PI*1.08,Math.PI*1.92);}g.stroke();}}
  if(seg.has('cicatrice')){g.strokeStyle='#b06a5a';g.lineWidth=1.4;g.beginPath();g.moveTo(cx-exo-3,ey-14);g.lineTo(cx-exo+4,ey+7);g.stroke();g.lineWidth=.8;for(let k=0;k<4;k++){const y=ey-11+k*5,x=cx-exo-2+k*1.6;g.beginPath();g.moveTo(x-2,y);g.lineTo(x+2,y+.8);g.stroke();}}
  // naso
  g.strokeStyle=skD;g.lineWidth=1.6;g.lineCap='round';g.beginPath();if(seg.has('nasoRotto')){g.moveTo(cx,ey+1);g.lineTo(cx-2,ey+5);g.lineTo(cx+1,ey+8);g.lineTo(cx-2,ey+11);}else{g.moveTo(cx+1,ey+1);g.lineTo(cx-1.5,ey+11);}g.lineTo(cx+3,ey+12);g.stroke();
  E(cx-7,my-4,4,2.2,'rgba(220,110,100,.12)');E(cx+7,my-4,4,2.2,'rgba(220,110,100,.12)');
  if(seg.has('setto')){g.strokeStyle='#d8dde2';g.lineWidth=1.2;g.beginPath();g.arc(cx+.5,ey+13.5,2,.2,Math.PI-.2);g.stroke();}
  if(seg.has('naso'))E(cx+4,ey+10,1.1,1.1,'#d8dde2');
  // bocca
  const mood=ex==='normale'?(d.bocca||'sorriso'):ex,lip='#a04a40';g.lineCap='round';
  if(mood==='ride'||mood==='sorrisone'){const w=mood==='sorrisone'?16:12;g.fillStyle='#6a1f24';g.beginPath();g.moveTo(cx-w,my-3);g.quadraticCurveTo(cx,my+16,cx+w,my-3);g.closePath();g.fill();
    g.fillStyle='#fbf8f2';g.beginPath();g.moveTo(cx-w+2,my-2);g.quadraticCurveTo(cx,my+4,cx+w-2,my-2);g.closePath();g.fill();if(seg.has('denteOro'))g.fillStyle='#e0b84a',g.fillRect(cx+3,my-1.5,3,3);
    if(mood==='sorrisone')for(const s of[-1,1])E(cx+s*18,my-4,4,2.5,'rgba(230,120,120,.3)');}
  else if(mood==='sorpreso'){E(cx,my,4,5.5,'#5a1a1e');E(cx,my+2,2.4,2,'#a04a50');}
  else if(mood==='arrabbiato'){g.fillStyle='#5a1a1e';g.beginPath();g.moveTo(cx-9,my+1);g.quadraticCurveTo(cx,my-5,cx+9,my+1);g.quadraticCurveTo(cx,my+3,cx-9,my+1);g.fill();g.fillStyle='#f4f0e6';g.fillRect(cx-6,my-2,12,2);}
  else{g.strokeStyle=lip;g.lineWidth=2.2;g.beginPath();if(mood==='ghigno'){g.moveTo(cx-8,my);g.quadraticCurveTo(cx,my+2,cx+9,my-3);}else if(mood==='seria'){g.moveTo(cx-7,my);g.lineTo(cx+7,my);}else{g.moveTo(cx-9,my-1);g.quadraticCurveTo(cx,my+5,cx+9,my-1);}g.stroke();
    if(seg.has('denteOro')&&mood==='ghigno'){g.fillStyle='#e0b84a';g.fillRect(cx+4,my-2,2.6,2.4);}}
  if(seg.has('labbro')){E(cx-5,my+3,1,1,'#d8dde2');E(cx+5,my+3,1,1,'#d8dde2');}
  // occhiali
  const o=d.occhiali;if(o){const oc=hex6(o.colore||'#111');
    if(o.tipo==='scuri'){g.fillStyle='rgba(12,12,16,.9)';g.strokeStyle=oc;g.lineWidth=1.2;for(const s of[-1,1]){const x=cx+s*exo;g.beginPath();g.rect(x-9,ey-4.5,18,9);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x-6,ey-3,5,1.2);g.fillStyle='rgba(12,12,16,.9)';}
      g.beginPath();g.moveTo(cx-exo+9,ey-1);g.lineTo(cx+exo-9,ey-1);g.moveTo(cx-exo-9,ey-2);g.lineTo(cx-rx,ey-3);g.moveTo(cx+exo+9,ey-2);g.lineTo(cx+rx,ey-3);g.stroke();}
    else if(o.tipo==='fronte'){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1;g.fillStyle='rgba(200,230,245,.4)';for(const s of[-1,1]){g.beginPath();g.ellipse(cx+s*11,cy-ry*.62,9,6,0,0,6.2832);g.fill();g.stroke();}g.strokeStyle='#d0d3d8';g.beginPath();g.moveTo(cx-4,cy-ry*.62);g.lineTo(cx+4,cy-ry*.62);g.stroke();}
    else{g.strokeStyle=oc;g.lineWidth=o.tipo==='tondi'?3:o.tipo==='squadrati'?2.6:o.tipo==='goccia'?1.6:1.8;g.fillStyle=o.tipo==='goccia'?'rgba(210,190,130,.22)':'rgba(150,180,200,.2)';
      for(const s of[-1,1]){const x=cx+s*exo;g.beginPath();if(o.tipo==='tondi')g.arc(x,ey,8.5,0,6.2832);else if(o.tipo==='goccia'){g.moveTo(cx+s*3,ey-6);g.bezierCurveTo(cx+s*(exo+11),ey-12,cx+s*(exo+13),ey-2,cx+s*(exo+9),ey+6);g.bezierCurveTo(cx+s*(exo+5),ey+12,cx+s*(exo-5),ey+8,cx+s*3,ey-2);g.closePath();}
        else if(g.roundRect)g.roundRect(x-8,ey-5.5,16,11,o.tipo==='squadrati'?2:4);else g.rect(x-8,ey-5.5,16,11);g.fill();g.stroke();
        g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(x-3,ey-2.5,2.2,1,-.5,0,6.2832);g.fill();g.fillStyle=o.tipo==='goccia'?'rgba(210,190,130,.22)':'rgba(150,180,200,.2)';}
      g.beginPath();g.moveTo(cx-3.5,ey-2);g.quadraticCurveTo(cx,ey-4,cx+3.5,ey-2);g.stroke();g.beginPath();g.moveTo(cx-exo-8,ey-2);g.lineTo(cx-rx,ey-3);g.moveTo(cx+exo+8,ey-2);g.lineTo(cx+rx,ey-3);g.stroke();}}
  // copricapo
  const cp=d.copricapo;if(cp){const cc=hex6(cp.colore||'#333');
    if(cp.tipo==='berretto'){g.fillStyle=cc;g.beginPath();g.moveTo(cx-rx-3,cy-ry*.38);g.quadraticCurveTo(cx-rx,cy-ry-16,cx,cy-ry-15);g.quadraticCurveTo(cx+rx,cy-ry-16,cx+rx+3,cy-ry*.38);g.closePath();g.fill();
      g.fillStyle=sh(cc,.1);g.fillRect(cx-rx-4,cy-ry*.5,2*rx+8,9);g.strokeStyle=sh(cc,-.3);g.lineWidth=1.3;for(let x=cx-rx;x<cx+rx+3;x+=5){g.beginPath();g.moveTo(x,cy-ry*.5+1);g.lineTo(x,cy-ry*.5+8);g.stroke();}}
    else if(cp.tipo==='coppola'){g.fillStyle=cc;g.beginPath();g.ellipse(cx,cy-ry*.62,rx+4,10,0,Math.PI,2*Math.PI);g.fill();g.beginPath();g.ellipse(cx+2,cy-ry*.6,rx+2,5,0,0,Math.PI);g.fillStyle=sh(cc,-.2);g.fill();
      g.strokeStyle=sh(cc,.15);g.lineWidth=.8;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(cx+k*7,cy-ry*.62);g.lineTo(cx+k*5,cy-ry*.62-9);g.stroke();}}}
  // ombra morbida sul lato destro del viso (luce da sinistra)
  g.save();g.clip(faceClip);const sd=g.createLinearGradient(cx-rx,0,cx+rx,0);sd.addColorStop(0,'rgba(255,240,220,.06)');sd.addColorStop(.6,'rgba(0,0,0,0)');sd.addColorStop(1,'rgba(40,15,5,.22)');g.fillStyle=sd;g.fillRect(cx-rx-2,cy-ry-2,2*rx+4,2*ry+4);g.restore();
  g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=3;g.strokeRect(1.5,1.5,125,125);}
// la maschera di Gem (e del protagonista quando la indossa): passamontagna nero, visiera sfumata, fessure verdi
function paintMaskRit(g,cx,cy,rx,ry,ex,E){E(cx,cy-3,rx+5,ry+6,'#17161d');g.fillStyle='#17161d';g.fillRect(cx-13,cy+ry-4,26,16);
  const hl=g.createRadialGradient(cx-10,cy-ry*.6,2,cx,cy,ry+6);hl.addColorStop(0,'rgba(255,255,255,.18)');hl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hl;g.beginPath();g.ellipse(cx,cy-3,rx+5,ry+6,0,0,6.2832);g.fill();
  const vg=g.createLinearGradient(cx-rx,0,cx+rx,0);vg.addColorStop(0,'#ff3fb4');vg.addColorStop(.45,'#3a1a5a');vg.addColorStop(.55,'#123a3a');vg.addColorStop(1,'#39ff9a');
  g.fillStyle=vg;g.beginPath();g.moveTo(cx-rx-3,cy-10);g.quadraticCurveTo(cx,cy-16,cx+rx+3,cy-10);g.lineTo(cx+rx+1,cy+6);g.quadraticCurveTo(cx,cy+12,cx-rx-1,cy+6);g.closePath();g.fill();
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.moveTo(cx-rx+2,cy-9);g.quadraticCurveTo(cx-6,cy-12,cx+4,cy-11);g.stroke();
  g.strokeStyle='#39ff9a';g.shadowColor='#39ff9a';g.shadowBlur=6;g.lineWidth=2.4;g.lineCap='round';
  for(const s of[-1,1]){const x=cx+s*rx*.44;g.beginPath();if(ex==='arrabbiato'){g.moveTo(x-s*5,cy-4);g.lineTo(x+s*5,cy-1);}else if(ex==='ride'){g.arc(x,cy,4,Math.PI*1.15,Math.PI*1.85);}else if(ex==='sorpreso'){g.arc(x,cy-2,3.2,0,6.2832);}else{g.moveTo(x-5,cy-2);g.lineTo(x+5,cy-2);}g.stroke();}
  g.shadowBlur=0;g.strokeStyle='rgba(57,255,154,.5)';g.lineWidth=1;g.beginPath();g.moveTo(cx-6,cy+ry*.6);g.lineTo(cx+6,cy+ry*.6);g.stroke();
  g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=3;g.strokeRect(1.5,1.5,125,125);}

/* ---------- immagini disegnate a mano (Procreate): assets/ritratti/<id>_<espressione>.png ---------- */
function ritPng(id,ex){const k=id+'_'+ex;let r=RPNG.get(k);if(r===undefined){r=null;RPNG.set(k,'wait');const im=new Image();im.onload=()=>{RPNG.set(k,im);if(dlgOpen)refreshPortraits();};im.onerror=()=>RPNG.set(k,'no');im.src='assets/ritratti/'+k+'.png';return null;}
  return r&&r!=='wait'&&r!=='no'?r:null;}
function ritImage(id,ex){if(id!=='tu')for(const e of ex==='normale'?['normale']:[ex,'normale']){const p=ritPng(id,e);if(p)return p;}return ritCanvas(id,ex);}

/* ---------- nel dialogo: chi parla a sinistra, l'altro a destra un po' scurito ---------- */
const porL=$('dlgpor'),porR=$('dlgpor2'),porN=$('dlgporn'),porLG=porL.getContext('2d'),porRG=porR.getContext('2d');let porCur=null,porOther=null,porLast=null,dlgSpk=[];
function porBlit(g,im){g.clearRect(0,0,RSZ,RSZ);if(im)g.drawImage(im,0,0,RSZ,RSZ);}
function showPortrait(k,sp,ex){const id=ritId(k);dlgEl.classList.toggle('por',!!id);dlgName.style.display=id?'none':dlgName.style.display;
  if(!id){porR.classList.remove('on');porCur=null;return;}
  if(porCur&&porCur.k!==k)porLast=porCur;
  porCur={k,id,ex:ex||'normale'};porBlit(porLG,ritImage(id,porCur.ex));porN.textContent=ritName(k,sp);porN.style.color=sp.c;
  if(!porLast||porLast.k===k||!ritId(porLast.k)){const nx=dlgQueue.find(l=>l[0]!==k&&ritId(l[0]));porLast=nx?{k:nx[0],id:ritId(nx[0]),ex:'normale'}:null;}
  porR.classList.toggle('on',!!porLast);if(porLast)porBlit(porRG,ritImage(porLast.id,'normale'));
  porL.classList.remove('in');void porL.offsetWidth;porL.classList.add('in');}
function refreshPortraits(){if(porCur)porBlit(porLG,ritImage(porCur.id,porCur.ex));if(porLast)porBlit(porRG,ritImage(porLast.id,'normale'));}
// espressione della battuta: terzo elemento ['rai','testo','ride'] oppure prefisso "[ride] testo"
function lineExpr(l){let tx=l[1],ex=l[2]||'normale';const m=/^\[(normale|ride|arrabbiato|sorpreso)\]\s*/.exec(tx);if(m){ex=m[1];tx=tx.slice(m[0].length);}return[tx,ESPR.includes(ex)?ex:'normale'];}
{const s0=say;say=function(lines,done){porLast=null;porCur=null;const r=s0(lines,done);document.body.classList.toggle('dlgon',dlgOpen);return r;};}
{const n0=nextLine;nextLine=function(){n0();document.body.classList.toggle('dlgon',dlgOpen);};}
