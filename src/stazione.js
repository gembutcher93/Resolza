/* =====================================================================
   FURO 0.29 – la stazione di Ozieri-Chilivani si visita.
   - Porta sul lato del piazzale (edificio OSM lungo i binari), con l'insegna "Stazione", dove Gem ha indicato
     (docs/riferimenti/chilivani-stazione-gioco.jpg: dove stavano gli scagnozzi stesi, poco sopra l'albero).
   - Dentro (pianta scritta a mano, stesso formato di src/interni.json): biglietteria con due bigliettai, sala d'attesa con le panche,
     tabellone degli orari, macchinette dei biglietti, bagni, deposito bagagli e l'uscita verso i binari (porta in alto).
   - Missione 1: il pacco non è più buttato sul piazzale ma nel deposito bagagli; lì si combatte e si prende.
   - Recinzione tra piazzale e binari: le macchine non finiscono sui binari; si passa solo dove una strada carrabile li attraversa
     (i passaggi a livello dei dati). A piedi si scavalca (è bassa): la strada vera per i binari è la stazione.
   ===================================================================== */
// porta sul piazzale (metri) e normale verso il piazzale; uscita sui binari dall'altra parte dell'edificio (11 m più in là)
const STAZ_V=P('staz.porta'),STAZ_N={x:STAZ_V[2],y:STAZ_V[3]},STAZ_DOOR={x:STAZ_V[0]*PXM,y:STAZ_V[1]*PXM,a:Math.atan2(STAZ_V[3],STAZ_V[2])},STAZ_BIN={x:(STAZ_V[0]-STAZ_V[2]*15)*PXM,y:(STAZ_V[1]-STAZ_V[3]*15)*PXM};
const STAZ_PL={nome:'Stazione di Ozieri-Chilivani',tipo:'stazione',w:330,h:210,porta:165,pavimento:'graniglia',pareti:'#efe6d2',legno:'#5a3d2a',
  // la tacca in alto (x 185–215) è la porta verso i binari
  contorno:[[0,0],[185,0],[185,-13],[215,-13],[215,0],[330,0],[330,210],[0,210]],
  muri:[[100,0,6,58],[228,0,6,22],[228,48,6,100],[228,176,6,34],[234,86,96,6],[280,0,4,56]],
  stanze:[['Biglietteria',8,0,100,52],['Uomini',234,0,280,80],['Donne',284,0,330,80],['Deposito bagagli',234,92,330,204]],
  mobili:[['sportello',8,56,92,12],['scrivania',14,12,30,12,{pc:true}],['scrivania',60,12,30,12,{pc:true}],
    ['tabellone',114,8,60,12,{nob:true}],['orologio',226,26,12,12,{nob:true}],['emettitrice',112,166,14,14],['emettitrice',204,166,14,14],
    ['panca',12,96,66,11],['panca',12,128,66,11],['panca',12,160,66,11],['panca',122,92,52,11],
    ['pianta',84,188,13,13],['pianta',212,8,13,13],['cestino',110,120,8,8],
    ['wc',244,6,12,16],['lavello',248,62,14,9],['wc',300,6,12,16],['lavello',300,62,14,9],
    ['scaffale',312,98,12,102,{merce:'scatole'}],['valigie',240,98,52,18],['scatole',240,184,40,16]],
  persone:[[30,44,Math.PI/2],[74,44,Math.PI/2],[24,108,-Math.PI/2,1],[60,140,-Math.PI/2,1],[140,104,-Math.PI/2,1]],
  servizi:[[54,84],[119,192]],
  luci:[[54,28,44],[165,40,60],[165,130,70],[50,140,60],[257,40,40],[307,40,40],[282,150,56],[200,190,40]]};
// il bigliettaio e la macchinetta aprono il viaggio in treno (come il TRENO sul binario)
const STAZ_SVC=[{label:'BIGLIETTERIA',treno:1,items:[{n:'Biglietto del treno',p:0,hp:0}]},{label:'MACCHINETTA',treno:1,items:[{n:'Biglietto del treno',p:0,hp:0}]}];
const STAZ_CRATE={x:268,y:150};
const pStaz={i:9200+POIS.length,c:4,n:'Stazione',t:'station',custom:'stazione',x:STAZ_DOOR.x-STAZ_N.x*40,y:STAZ_DOOR.y-STAZ_N.y*40,door:STAZ_DOOR};POIS.push(pStaz);
let STAZ_INT=null;
function stazInterior(){if(STAZ_INT)return STAZ_INT;const I=plannedInterior(pStaz,{svc:STAZ_SVC,talk:[['narr',"La stazione di Chilivani: il tabellone, le panche di legno e l'odore dei binari. Il deposito bagagli è in fondo a destra."]]},STAZ_PL);
  I.name=STAZ_PL.nome;I.staz=1;
  for(let y=6;y<I.h;y+=12)for(let x=6;x<I.w;x+=12)if(pip(I.polyF,x,y)&&polyDist(I.polyF,x,y)>=IWALL+3&&!genLit(I,x,y))I.lights.push([x,y,40,1]);paintInterior(I);
  // la porta verso i binari: vetrata nella tacca in alto, con la scritta
  const g=I.img.getContext('2d');g.setTransform(ISC,0,0,ISC,IPAD*ISC,IPAD*ISC);g.fillStyle='rgba(255,244,210,.22)';g.fillRect(186,-13,28,16);
  g.strokeStyle='rgba(170,215,235,.95)';g.lineWidth=1.2;g.strokeRect(187,-12,26,4);g.fillStyle='rgba(0,0,0,.45)';g.font='700 6px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('↑ BINARI',200,8);
  return STAZ_INT=I;}
pStaz.int=null;
{const m0=makeShopInterior;makeShopInterior=function(p){return p===pStaz?stazInterior():m0(p);};}
{const u0=useService;useService=function(s){if(s.treno){openTrain(STAZ[0]);return;}u0(s);};}
// uscita sui binari: dalla tacca in alto si esce dall'altra parte dell'edificio; uscendo a metà combattimento il pacco resta lì
{const t0=ospTick;ospTick=function(dt){t0(dt);if((M1.step===3||M1.step===4)&&(!INT||INT!==STAZ_INT)&&foes.length&&!dlgOpen){foes.length=0;crate=null;goStep(2);}if(INT!==STAZ_INT||!STAZ_INT||dlgOpen)return;
  if(player.y<11&&Math.abs(player.x-200)<12){intReturn={x:STAZ_BIN.x,y:STAZ_BIN.y,a:-Math.PI/2};exitInterior();}};}
{const e0=exitInterior;exitInterior=function(){const was=!!INT&&INT===STAZ_INT;e0();if(was&&(M1.step===3||M1.step===4)){foes.length=0;crate=null;goStep(2);}};}
// dentro: il pacco e gli scagnozzi (si disegnano come nel magazzino di Oschiri)
{const d0=ospDrawInt;ospDrawInt=function(I){d0(I);if(I!==STAZ_INT)return;
  if(crate){ctx.save();ctx.translate(crate.x,crate.y);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-7,-5,16,14);ctx.fillStyle='#b98a52';ctx.fillRect(-9,-7,16,14);
    ctx.fillStyle='#d8c39a';ctx.fillRect(-9,-1.5,16,3);ctx.strokeStyle='#6d4b25';ctx.lineWidth=1;ctx.strokeRect(-9,-7,16,14);
    const r=13+2*Math.sin(time*4);ctx.strokeStyle='rgba(255,74,61,.8)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(-1,0,r,0,6.283);ctx.stroke();ctx.restore();}
  oDrawFoes();};}
// mobili nuovi della stazione
Object.assign(MOB,{
  panca(g,w,h){mBox(g,0,0,w,h,'#7a5236',1.5);g.fillStyle='rgba(0,0,0,.22)';for(let x=3;x<w-2;x+=4)g.fillRect(x,1.2,.6,h-2.4);g.fillStyle='#3a3d42';g.fillRect(2,h-1.6,2,1.6);g.fillRect(w-4,h-1.6,2,1.6);},
  tabellone(g,w,h){mBox(g,0,0,w,h,'#1d1f24',1);g.fillStyle='#0c0d10';g.fillRect(1.5,1.5,w-3,h-3);g.font='700 2.6px monospace';g.textBaseline='top';g.textAlign='left';
    const R=[['10:12','OLBIA','1'],['10:40','SASSARI','2'],['11:05','CAGLIARI','1'],['11:30','OSCHIRI','3']];
    R.forEach((r,i)=>{g.fillStyle='#f2b632';g.fillText(r[0],3,2.2+i*2.3);g.fillStyle='#e8e4da';g.fillText(r[1],13,2.2+i*2.3);g.fillStyle='#7be38f';g.fillText(r[2],w-5,2.2+i*2.3);});},
  emettitrice(g,w,h){mBox(g,0,0,w,h,'#c0392b',2);g.fillStyle='#e8ecef';rrcG(g,2,2,w-4,h*.45,1);g.fillStyle='rgba(120,200,255,.9)';g.fillRect(3,3,w-6,h*.3);g.fillStyle='#2b2b2e';g.fillRect(w/2-2,h-4,4,1.6);},
  orologio(g,w,h){mDisc(g,w/2,h/2,w/2,'#f4f1ea');g.strokeStyle='#1d1d1f';g.lineWidth=.6;g.beginPath();g.arc(w/2,h/2,w/2-.6,0,6.283);g.stroke();
    g.lineWidth=.8;g.beginPath();g.moveTo(w/2,h/2);g.lineTo(w/2,h/2-w*.36);g.moveTo(w/2,h/2);g.lineTo(w/2+w*.25,h/2+w*.08);g.stroke();},
  valigie(g,w,h,o){const R=rnd(o.seed||31);for(let x=1;x<w-6;x+=9){const ww=6+R()*3,c=['#2c5aa0','#7a1f1f','#3a3d42','#7a8a4a','#c9a574'][(R()*5)|0];mBox(g,x,1+R()*3,ww,h-5,c,1.2);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+ww/2-1,1+R(),2,1);}},
  cestino(g,w,h){mDisc(g,w/2,h/2,w/2,'#5a5d63');mDisc(g,w/2,h/2,w/2-1.4,'#2b2b2e');}});
GEN_REQ.stazione=['sportello','panca','tabellone','emettitrice','wc'];GEN_BANCO.add('emettitrice');
// insegna "STAZIONE" sopra la porta, sul muro
DECOR.push({x:STAZ_DOOR.x,y:STAZ_DOOR.y,r:200,hi(){ctx.save();ctx.translate(STAZ_DOOR.x+STAZ_N.x*13,STAZ_DOOR.y+STAZ_N.y*13);ctx.rotate(STAZ_DOOR.a-Math.PI/2);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-29,-4,62,15);ctx.fillStyle='#1e4f9c';ctx.fillRect(-31,-7,62,14);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(-29.5,-5.5,59,11);
  ctx.fillStyle='#fff';ctx.font='800 8.5px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('STAZIONE',0,.6);ctx.restore();}});
// ---------- la recinzione dei binari ----------
// lungo il binario più vicino al piazzale, 4,5 m verso il piazzale; a pezzi da 8 m, saltando edifici e strade carrabili che attraversano
const STAZ_RAIL=P('staz.binario_recinzione'),STAZ_FENCE=[];
for(let i=1;i<STAZ_RAIL.length;i++){const [ax,ay]=STAZ_RAIL[i-1],[bx,by]=STAZ_RAIL[i],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,nx=-uy,ny=ux;
  for(let s=0;s<L-.5;s+=8){const e=Math.min(L,s+8),p1=[ax+ux*s+nx*4.5,ay+uy*s+ny*4.5],p2=[ax+ux*e+nx*4.5,ay+uy*e+ny*4.5],mx=(p1[0]+p2[0])/2*PXM,my=(p1[1]+p2[1])/2*PXM;
    let road=false;for(let k=-1;k<=1&&!road;k++)road=onDriveRoadAt(mx+ux*k*90,my+uy*k*90);
    if(road||solidAt(mx,my)||solidAt(p1[0]*PXM,p1[1]*PXM)||solidAt(p2[0]*PXM,p2[1]*PXM))continue;STAZ_FENCE.push([p1,p2]);carBlk(p1,p2,14);}}
DECOR.push({x:STAZ_RAIL[2][0]*PXM,y:STAZ_RAIL[2][1]*PXM,r:4200,lo(){ctx.lineCap='butt';for(const [a,b] of STAZ_FENCE){const x1=a[0]*PXM,y1=a[1]*PXM,x2=b[0]*PXM,y2=b[1]*PXM;
    if(Math.abs((x1+x2)/2-cam.x)>1600||Math.abs((y1+y2)/2-cam.y)>2200)continue;ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x1+1.5,y1+2.5);ctx.lineTo(x2+1.5,y2+2.5);ctx.stroke();
    ctx.strokeStyle='#8a8f96';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(x1,y1-.6);ctx.lineTo(x2,y2-.6);ctx.stroke();
    ctx.fillStyle='#5a5f66';for(let t=0;t<=1.001;t+=.25){ctx.fillRect(x1+(x2-x1)*t-1.2,y1+(y2-y1)*t-1.2,2.4,2.4);}}}});
