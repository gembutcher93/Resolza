/* =====================================================================
   FURO – ospedale Antonio Segni (via San Michele), pronto soccorso, commissariato,
   Rai alla sbarra, il dottor Antonio Manunta, Alessia da {{SUPIO}}, l'elicottero "Su moscone".
   Persone vere (Rai, il dottore, Alessia): solo in positivo. L'ospedale è un posto vero:
   neutro e rispettoso. Le battute stanno in src/battute.json (costante BATTUTE).
   ===================================================================== */
const BT=BATTUTE,LS_OSP='furo_ospedale';
const fill=t=>t.replace(/\{nome\}/g,player.name||'amico');
const M=(x,y)=>({x:x*PXM,y:y*PXM});
// primo punto libero partendo da (x,y) e andando nella direzione (dx,dy) fino a un muro: lì si mette la porta
function wallDoor(x,y,dx,dy){x*=PXM;y*=PXM;for(let s=0;s<400;s+=2){if(solidAt(x+dx*(s+3),y+dy*(s+3),1))return{x:x+dx*s,y:y+dy*s,a:Math.atan2(-dy,-dx)};}return{x,y,a:Math.atan2(-dy,-dx)};}

/* ---------- luoghi (metri, stessa proiezione dei dati) ---------- */
// sbarra all'inizio di via Colle Cappuccini, entrando dall'incrocio di vicolo San Michele (bar La Coccinella all'angolo di fronte)
const SB={x:30481*PXM,y:25743.2*PXM,a:Math.PI/2,len:46,open:0};// perno a nord, il braccio attraversa la strada verso sud
const GABBIOTTO={x:30477.6*PXM,y:25740.3*PXM,a:-.08,hl:13,hw:10};
const RAI_POS={x:30482.6*PXM,y:25741.2*PXM};
const OSP_DOOR=wallDoor(30437,25740,0,1);// ingresso principale, in fondo alla strada lungo il padiglione alto
const PS_DOOR=wallDoor(30487,25803,0,1);// pronto soccorso: padiglione più in basso, si arriva dal vicolo San Michele
const POL_DOOR=wallDoor(30240,25168,0,-1);// commissariato davanti al Comune
const PAD=M(30452,25776);// eliporto sul tetto del padiglione principale
addSolid(boxPoly(GABBIOTTO.x,GABBIOTTO.y,GABBIOTTO.a,GABBIOTTO.hl,GABBIOTTO.hw));
addTettoia(boxPoly(OSP_DOOR.x,OSP_DOOR.y-36,0,22,20),false,'#f6f4ee');// gazebo bianco davanti all'ingresso
const pOsp={i:9000+POIS.length,c:4,n:'Ospedale A. Segni',t:'hospital',custom:'ospedale',x:OSP_DOOR.x,y:OSP_DOOR.y+40,door:OSP_DOOR};
const pPS={i:9001+POIS.length,c:4,n:'Pronto Soccorso',t:'hospital',custom:'ps',x:PS_DOOR.x,y:PS_DOOR.y+40,door:PS_DOOR};
const pPol={i:9002+POIS.length,c:2,n:'Commissariato',t:'police',custom:'polizia',x:POL_DOOR.x,y:POL_DOOR.y-40,door:POL_DOOR};
POIS.push(pOsp,pPS,pPol);
// cancello del pronto soccorso con gli archetti parapedonali e il cartello, sbarra, gabbiotto
DECOR.push({x:SB.x,y:SB.y,r:120,hi(){drawSbarra();}});
DECOR.push({x:30494*PXM,y:25797*PXM,r:80,lo(){const x=30494*PXM,y=25797*PXM;ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#7d8288';ctx.fillRect(-30,-2,10,4);ctx.fillRect(20,-2,10,4);ctx.strokeStyle='#5c6166';ctx.lineWidth=1.2;for(let k=0;k<5;k++){ctx.beginPath();ctx.moveTo(-36+k*2,-6);ctx.lineTo(-36+k*2,6);ctx.stroke();}
  ctx.strokeStyle='#9aa0a6';ctx.lineWidth=2;for(const [ax,ay] of [[-34,10],[-34,22],[30,10],[30,22]]){ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax+6,ay);ctx.stroke();ctx.fillStyle='#d8dadd';ctx.fillRect(ax-1,ay-1,2,2);ctx.fillRect(ax+5,ay-1,2,2);}
  ctx.fillStyle='#fff';ctx.fillRect(22,-16,20,10);ctx.fillStyle='#c0392b';ctx.fillRect(23,-15,18,8);ctx.fillStyle='#fff';ctx.font='800 3.2px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('PRONTO',32,-12.8);ctx.fillText('SOCCORSO',32,-9.6);
  ctx.restore();}});
DECOR.push({x:GABBIOTTO.x,y:GABBIOTTO.y,r:60,hi(){const g=GABBIOTTO;ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.a);ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(-g.hl+4,-g.hw+5,2*g.hl,2*g.hw);
  ctx.fillStyle='#e9e6dc';ctx.fillRect(-g.hl,-g.hw,2*g.hl,2*g.hw);ctx.fillStyle='#d2cec2';for(let u=-g.hl+3;u<g.hl;u+=5)ctx.fillRect(u,-g.hw,1,2*g.hw);
  ctx.strokeStyle='#8a8f96';ctx.lineWidth=1;ctx.strokeRect(-g.hl,-g.hw,2*g.hl,2*g.hw);ctx.fillStyle='rgba(150,200,230,.8)';ctx.fillRect(g.hl-1.5,-6,2,12);ctx.fillStyle='#fff';ctx.fillRect(g.hl-1.5,-.5,2,1);
  ctx.fillStyle='#1b2a44';ctx.font='800 3.4px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('VIGILANZA',0,0);ctx.restore();}});
function drawSbarra(){const s=SB,ang=s.a-s.open*1.35;ctx.save();ctx.translate(s.x,s.y);
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-2,1,7,7);ctx.fillStyle='#f2c230';ctx.fillRect(-3.5,-3.5,7,7);ctx.strokeStyle='#6b5a20';ctx.lineWidth=.8;ctx.strokeRect(-3.5,-3.5,7,7);
  ctx.rotate(ang);const L=s.len*(1-.45*s.open);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(4,3,L,3);
  for(let u=0;u<L;u+=6){ctx.fillStyle=((u/6)|0)%2?'#d23c2c':'#f6f4ee';ctx.fillRect(u+2,-1.4,Math.min(6,L-u),2.8);}ctx.strokeStyle='rgba(60,20,10,.6)';ctx.lineWidth=.4;ctx.strokeRect(2,-1.4,L,2.8);
  ctx.restore();}

/* ---------- parlanti e ritratti ---------- */
Object.assign(SPEAKERS,{rai:{n:'Rai',c:'#f0913f'},manunta:{n:'Dott. Antonio Manunta',c:'#9fe0c0'},alessia:{n:'Alessia',c:'#ff8fb0'},
  furbu:{n:'Il furbo della sbarra',c:'#c9a7ff'},agente:{n:'Agente allo sportello',c:'#7bc7e3'},infermiera:{n:'Infermiera',c:'#9fd3e6'},radio:{n:'Radio · Dott. Manunta',c:'#9fe0c0'},
  commendatore:{n:'Il Commendatore',c:'#ff4a3d'},sucorvu:{n:'Su Corvu',c:'#c9a7ff'},incognito:{n:'???',c:'#f2b632'}});
Object.assign(ITEMS,{vassoio:{n:'Vassoio di copulette',ic:'🍪',d:'Per ordine superiore (di Rai). Niente curve brusche.'}});
const RAI_LOOK={sex:'m',skin:1,hs:'pelato',hairHex:'#cf6a2a',beard:'corta',glasses:'oro',badge:1,shirtHex:'#1c2c4a',top:'maglietta',pantsHex:'#141a26',width:1,h:1};
const MAN_LOOK={sex:'m',skin:1,hs:'pelato',sides:1,hairHex:'#c9c9c4',beard:'corta',glasses:'fronte',top:'cappotto',shirtHex:'#f1f1ec',scrub:'#3f9a73',pantsHex:'#3f9a73',width:1.05,h:1};
const ALE_LOOK={sex:'f',skin:1,hs:'ricci',hairHex:'#1b1411',cap:'lana',capHex:'#26262c',glasses:'tondi',top:'felpa',shirtHex:'#121212',pantsHex:'#1e1e22',width:1,h:.97};
const NURSE=()=>Object.assign(randomLook(pick(HAIR),'#86bfe0'),{top:'maglietta',pantsHex:'#86bfe0',glasses:0});

/* ---------- interni dell'ospedale ---------- */
const HW=240,HH=290,LIFT_F={x:212,y:44},STAIR_SP=[62,46];
function S(I,r,k,l,o){I.solids.push(Object.assign({r,k,l},o||{}));}
function lookSeat(x,y,a,L){return{x,y,a,look:L||randomLook(pick(HAIR),pick(SHIRTS)),seated:true};}
function walker(route,L){return{x:route[0][0],y:route[0][1],a:0,look:L,route,ri:1,walk:0,wait:0,path:[]};}
// piano tipo: fascia in alto con scale (sinistra) e ascensore (destra), corridoio lungo al centro, stanze ai due lati
function hospFloor(k,name,rooms,col){const I={id:'osp'+k,osp:1,act:1,floorN:k,name,w:HW,h:HH,floors:[{r:[0,0,HW,HH],c:col||'#e3e6e4',tile:12},{r:[0,0,HW,60],c:'#d3d8d6',tile:10},{r:[94,60,52,HH-60],c:'#cfd6d6',tile:8}],
  walls:[],solids:[],chairs:[],npcs:[],svc:[],stairs:[],signs:[],steps:[],door:{x:0,w:0},spawn:[120,70]};
  S(I,[190,4,46,28],'ascensore','Ascensore',{open:0});
  const rows=[[66,136],[142,212],[218,HH]];
  for(const side of[0,1]){const x0=side?152:0,wx=side?146:88;
    I.walls.push([x0,60,88,6]);
    let y=60;rows.forEach(([a,b],j)=>{const cy=(a+b)/2,R=rooms[side*3+j];if(R&&R.k==='studio')return;I.walls.push([wx,y,6,cy-13-y]);y=cy+13;if(b<HH)I.walls.push([x0,b,88,6]);});
    I.walls.push([wx,y,6,HH-y]);
    rows.forEach(([a,b],j)=>{const R=rooms[side*3+j];if(R)room(I,R,x0+(side?6:0),a+6,82,b-a-8,side);});}
  return I;}
function room(I,R,x,y,w,h,side){const lab=(R.l||'');const cx=x+w/2;
  if(R.k==='degenza'){for(const yy of[y+6,y+h-26]){S(I,[side?x+w-46:x+4,yy,42,20],'letto');}
    if(R.paz)I.npcs.push({x:side?x+w-30:x+20,y:y+16,a:side?0:Math.PI,lying:true,seated:true,look:randomLook(pick(HAIR),'#dfe6ec')});}
  else if(R.k==='ambulatorio'){S(I,[side?x+w-40:x+4,y+6,36,18],'scrivania');S(I,[side?x+4:x+w-44,y+h-24,40,18],'lettino');I.chairs.push([side?x+w-22:x+22,y+32]);}
  else if(R.k==='dialisi'){for(let i=0;i<3;i++)S(I,[x+6+i*26,y+6,20,14],'dialisi');for(let i=0;i<3;i++)I.chairs.push([x+16+i*26,y+30]);
    if(R.paz)I.npcs.push(lookSeat(x+42,y+30,-Math.PI/2));}
  else if(R.k==='infermiere'){S(I,[x+w/2-16,y+h/2-10,32,20],'tavolo',null,{sq:true});I.chairs.push([x+w/2-22,y+h/2],[x+w/2+22,y+h/2]);S(I,[side?x+w-14:x,y,14,40],'armadio');
    I.npcs.push(lookSeat(x+w/2-22,y+h/2,0,NURSE()));}
  else if(R.k==='studio'){I.studioDoor={x:side?149:91,y:y+h/2-3};}
  else if(R.k==='bilancia'){S(I,[side?x+w-40:x+4,y+6,36,18],'scrivania');S(I,[x+w/2-8,y+h-24,16,16],'bilancia');}
  if(lab)I.signs.push({x:cx,y:y+h/2+(R.k==='studio'?0:12),t:lab,sm:1});}
const H0={id:'osp0',osp:1,act:1,floorN:0,name:'Ospedale A. Segni · ingresso',w:HW,h:260,floors:[{r:[0,0,HW,260],c:'#e9e6df',tile:14},{r:[0,0,HW,60],c:'#d3d8d6',tile:10},{r:[96,200,48,60],c:'#c9c3b4',tile:6}],
  walls:[],solids:[],chairs:[],npcs:[],svc:[],stairs:[],signs:[],steps:[],door:{x:120,w:46},spawn:[120,236]};
S(H0,[190,4,46,28],'ascensore','Ascensore',{open:0});
S(H0,[16,96,74,18],'bancoBianco','Accettazione');S(H0,[16,70,14,22],'armadio');
for(const y of[110,146,182])S(H0,[136,y,84,10],'sedili');
S(H0,[214,62,22,26],'macchinetta','Caffè');S(H0,[4,204,16,16],'pianta');S(H0,[220,204,16,16],'pianta');S(H0,[4,128,12,40],'espositore');
H0.svc.push({x:206,y:76,label:'CAFFÈ',items:[{n:'Caffè della macchinetta',p:.8,hp:10},{n:'Acqua',p:.5,hp:5}]});
H0.npcs.push({x:52,y:84,a:Math.PI/2,look:NURSE()},lookSeat(150,124,-Math.PI/2),lookSeat(190,124,-Math.PI/2),lookSeat(170,160,-Math.PI/2),lookSeat(204,196,-Math.PI/2),
  walker([[120,180],[120,70],[60,70],[120,70]],randomLook(pick(HAIR),pick(SHIRTS))),walker([[100,150],[200,92],[100,92]],NURSE()));
H0.signs.push({x:122,y:52,t:'Medicina 1° · Neurologia · Ortopedia 2° · Nefrologia · Dietologia 3°',sm:1},{x:52,y:126,t:'ACCETTAZIONE'},{x:178,y:100,t:'Sala d\'attesa',sm:1});
const H1=hospFloor(1,'1° piano · Medicina',[{k:'degenza',l:'Stanza 1',paz:1},{k:'degenza',l:'Stanza 2'},{k:'degenza',l:'Stanza 3',paz:1},{k:'infermiere',l:'Infermiere'},{k:'degenza',l:'Stanza 4',paz:1},{k:'degenza',l:'Stanza 5'}]);
H1.signs.push({x:120,y:74,t:'MEDICINA'});H1.npcs.push(walker([[120,80],[120,270]],NURSE()),walker([[110,250],[110,90]],randomLook(pick(HAIR),pick(SHIRTS))));
const H2=hospFloor(2,'2° piano · Neurologia e Ortopedia',[{k:'ambulatorio',l:'Neurologia'},{k:'degenza',l:'Neuro 1',paz:1},{k:'degenza',l:'Neuro 2'},{k:'ambulatorio',l:'Gessi'},{k:'degenza',l:'Orto 1',paz:1},{k:'degenza',l:'Orto 2',paz:1}]);
H2.signs.push({x:120,y:74,t:'← NEUROLOGIA · ORTOPEDIA →',sm:1});H2.npcs.push(walker([[128,90],[128,270]],NURSE()));
const H3=hospFloor(3,'3° piano · Nefrologia e Dietologia',[{k:'ambulatorio',l:'Nefrologia'},{k:'dialisi',l:'Sala dialisi',paz:1},{k:'dialisi',l:'Sala dialisi'},{k:'bilancia',l:'Dietologia'},{k:'ambulatorio',l:'Dietologia 2'},{k:'studio',l:'Studio privato'}],'#e1e7e3');
H3.signs.push({x:120,y:74,t:'← NEFROLOGIA · DIETOLOGIA →',sm:1});
const MANUNTA=walker([[120,100],[120,250],[132,250],[132,120]],MAN_LOOK);MANUNTA.name='Dott. Manunta';MANUNTA.doc=1;H3.npcs.push(MANUNTA,walker([[110,262],[110,96]],NURSE()));
const HOSP=[H0,H1,H2,H3];
// scale: a sinistra nella fascia in alto. Salire = metà sinistra, scendere = metà destra (nessuna discesa al piano terra, al 3° si sale sul tetto)
HOSP.forEach((I,k)=>{if(k<3){I.steps.push({r:[6,6,20,40],up:1,t:'↑ '+(k+1)+'°'});I.stairs.push({trig:[6,6,20,16],to:HOSP[k+1],spawn:STAIR_SP,msg:HOSP[k+1].name});}
  if(k>0){I.steps.push({r:[28,6,20,40],t:'↓ '+(k===1?'terra':(k-1)+'°')});I.stairs.push({trig:[28,6,20,16],to:HOSP[k-1],spawn:STAIR_SP,msg:HOSP[k-1].name});}});
const ROOF={id:'tetto',osp:1,act:1,name:'Tetto · eliporto',w:260,h:230,floors:[{r:[0,0,260,230],c:'#8e9194',tile:20}],walls:[],solids:[],chairs:[],npcs:[],svc:[],stairs:[],signs:[],steps:[],door:{x:0,w:0},spawn:[34,170]};
S(ROOF,[0,184,62,46],'casotto','Scala');S(ROOF,[200,190,40,30],'macchine','Impianti');S(ROOF,[240,4,14,40],'macchine');
ROOF.stairs.push({trig:[64,196,30,30],to:H3,spawn:STAIR_SP,msg:H3.name});ROOF.steps.push({r:[64,196,30,30],t:'↓ 3°'});
H3.steps.push({r:[6,6,20,40],up:1,t:'↑ tetto'});H3.stairs.push({trig:[6,6,20,16],to:ROOF,spawn:[80,180],msg:'Tetto · eliporto'});
const LAB={id:'lab',osp:1,act:1,name:'Laboratorio del dott. Manunta',w:200,h:190,floors:[{r:[0,0,200,190],c:'#3a3530',tile:16}],walls:[],solids:[],chairs:[],npcs:[],svc:[],stairs:[],signs:[],steps:[],door:{x:0,w:0},spawn:[100,160]};
S(LAB,[60,6,80,40],'forgia');S(LAB,[50,52,100,8],'catena');S(LAB,[6,70,26,90],'banco','Prototipi');S(LAB,[168,70,26,90],'scaffaleLab');S(LAB,[70,96,60,26],'tavoloLab','Progetti');
LAB.signs.push({x:100,y:70,t:'La forgia del dottor Manunta – disponibile nel gioco completo',gold:1});
LAB.stairs.push({trig:[80,178,40,12],to:H3,spawn:[132,250],msg:H3.name});LAB.steps.push({r:[80,176,40,14],t:'↓ esci',door:1});
// le chiavi del moscone: appese al gancio dietro la porta del laboratorio
const KEYHOOK={x:132,y:170};
Object.assign(ITEMS,{chiavi:{n:'Chiavi del moscone',ic:'🔑',d:'L\'elicottero del dottor Manunta, sul tetto dell\'ospedale. Scale in fondo a sinistra del 3° piano, poi PILOTA.'}});
const PSI={id:'ps',osp:1,act:1,name:'Pronto Soccorso',w:210,h:220,floors:[{r:[0,0,210,220],c:'#e6e9e8',tile:12},{r:[120,0,90,110],c:'#d7e3e6',tile:10}],walls:[[116,0,6,40],[116,66,6,44],[122,104,88,6]],solids:[],chairs:[],npcs:[],svc:[],stairs:[],signs:[],steps:[],
  door:{x:60,w:44},spawn:[60,196]};
S(PSI,[14,30,70,18],'bancoBianco','Triage');S(PSI,[134,10,42,20],'lettino');S(PSI,[134,46,42,20],'lettino');S(PSI,[134,80,42,18],'lettino');S(PSI,[188,10,18,40],'armadio');
for(const y of[110,146])S(PSI,[14,y,84,10],'sedili');S(PSI,[150,150,40,30],'pianta');
PSI.npcs.push({x:48,y:22,a:Math.PI/2,look:NURSE()},lookSeat(30,124,-Math.PI/2),lookSeat(74,160,-Math.PI/2),walker([[160,30],[160,94],[140,94]],NURSE()));
PSI.signs.push({x:48,y:58,t:'TRIAGE'},{x:165,y:118,t:'Osservazione',sm:1},{x:56,y:182,t:'Sala d\'attesa',sm:1});
const POLI={id:'polizia',osp:1,act:1,name:'Commissariato',w:200,h:210,floors:[{r:[0,0,200,210],c:'#d9d6cf',tile:14},{r:[122,0,26,210],c:'#c9c6be',tile:8},{r:[154,0,46,210],c:'#cfccc4',tile:10}],
  walls:[[116,0,6,150],[116,180,6,30],[148,0,6,28],[148,52,6,46],[148,122,6,40],[148,186,6,24],[154,70,46,6],[154,140,46,6]],solids:[],chairs:[],npcs:[],svc:[],stairs:[],signs:[],steps:[],door:{x:60,w:44},spawn:[60,186]};
S(POLI,[14,30,90,16],'sportello','Sportello');S(POLI,[160,8,36,16],'scrivania');S(POLI,[160,84,36,16],'scrivania');S(POLI,[160,154,36,16],'scrivania');S(POLI,[4,90,12,50],'espositore');S(POLI,[30,118,70,10],'sedili');
const AG=()=>({sex:pick(['m','f']),skin:(Math.random()*4)|0,hairHex:pick(HAIR),hs:'corti',shirtHex:'#22324f',top:'maglietta',pantsHex:'#22324f',width:1});
POLI.npcs.push({x:58,y:20,a:Math.PI/2,look:AG()},{x:178,y:34,a:-Math.PI/2,look:AG(),seated:true},{x:178,y:110,a:-Math.PI/2,look:AG(),seated:true},lookSeat(50,132,-Math.PI/2));
POLI.signs.push({x:58,y:56,t:'SPORTELLO'},{x:177,y:48,t:'Ufficio 1',sm:1},{x:177,y:122,t:'Ufficio 2',sm:1},{x:177,y:190,t:'Commissario',sm:1});
pOsp.int=H0;pPS.int=PSI;pPol.int=POLI;

/* ---------- arredi dell'ospedale ---------- */
{const f0=drawFurniture;drawFurniture=function(o){return ospFurniture(o)||f0(o);};}
function ospFurniture(o){const [x,y,w,h]=o.r;const box=c=>{ctx.fillStyle=c;rrc(x,y,w,h,2);};
  switch(o.k){
  case'ascensore':box('#7c838b');{const op=o.open||0,dw=w/2-3;ctx.fillStyle='#2a2e33';ctx.fillRect(x+3,y+h-8,w-6,6);ctx.fillStyle='#b9c0c8';
    ctx.fillRect(x+3,y+h-8,dw*(1-op),6);ctx.fillRect(x+w-3-dw*(1-op),y+h-8,dw*(1-op),6);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x+w/2-.5,y+h-8,1,6*(1-op));
    ctx.fillStyle='#f2b632';ctx.fillRect(x+w-6,y+4,3,3);ctx.fillStyle='rgba(255,255,255,.8)';ctx.font='700 6px Rubik, sans-serif';ctx.textAlign='center';ctx.fillText('▲▼',x+w/2,y+9);}return true;
  case'letto':box('#eef1f3');ctx.fillStyle='#8fb8d8';ctx.fillRect(x+12,y+2,w-14,h-4);ctx.fillStyle='#fff';ctx.fillRect(x+2,y+3,9,h-6);ctx.strokeStyle='#9aa3ab';ctx.lineWidth=.8;ctx.strokeRect(x,y,w,h);return true;
  case'sedili':for(let i=0;i*10<w;i++){ctx.fillStyle='#2f6fb0';rrc(x+i*10+.5,y,9,h,2);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x+i*10+1.5,y+1,7,2);}ctx.fillStyle='#555';ctx.fillRect(x,y+h-1.5,w,1.5);return true;
  case'macchinetta':box('#2a2c30');ctx.fillStyle='#c0392b';ctx.fillRect(x+2,y+2,w-4,6);ctx.fillStyle='rgba(150,200,230,.7)';ctx.fillRect(x+3,y+10,w-6,9);ctx.fillStyle='#f2b632';ctx.fillRect(x+w-6,y+h-5,3,3);return true;
  case'pianta':ctx.fillStyle='#8a5a3a';ctx.beginPath();ctx.arc(x+w/2,y+h/2,w/2-2,0,6.283);ctx.fill();ctx.fillStyle='#3f7d3a';for(let k=0;k<6;k++){ctx.beginPath();ctx.arc(x+w/2+Math.cos(k)*4,y+h/2+Math.sin(k)*4,4,0,6.283);ctx.fill();}return true;
  case'armadio':box('#c9ced3');ctx.fillStyle='rgba(0,0,0,.15)';ctx.fillRect(x+w/2-.4,y+2,.8,h-4);return true;
  case'scrivania':box('#b08a62');ctx.fillStyle='#2a2c30';ctx.fillRect(x+4,y+3,12,8);ctx.fillStyle='#f4f2ec';ctx.fillRect(x+w-14,y+4,9,7);return true;
  case'dialisi':box('#e8ecef');ctx.fillStyle='#4a90c8';ctx.fillRect(x+3,y+3,w-6,4);ctx.fillStyle='#2a2c30';ctx.fillRect(x+4,y+8,8,4);ctx.fillStyle='#c0392b';ctx.beginPath();ctx.arc(x+w-5,y+10,1.6,0,6.283);ctx.fill();return true;
  case'bilancia':box('#d9dde2');ctx.fillStyle='#2a2c30';ctx.fillRect(x+4,y+4,w-8,4);return true;
  case'sportello':box('#5a5f66');ctx.fillStyle='rgba(170,215,240,.6)';ctx.fillRect(x+2,y+2,w-4,h-8);ctx.fillStyle='#e8e4da';ctx.fillRect(x,y+h-5,w,5);return true;
  case'casotto':box('#b7b2a6');ctx.fillStyle='#6b4a33';ctx.fillRect(x+w-4,y+12,4,22);return true;
  case'macchine':box('#a7aaae');ctx.fillStyle='#5a5f66';for(let i=4;i<w-4;i+=8)ctx.fillRect(x+i,y+4,4,h-8);return true;
  case'forgia':{ctx.fillStyle='#2a2522';rrc(x,y,w,h,4);const p=.75+.25*Math.sin(time*5);const g=ctx.createRadialGradient(x+w/2,y+h/2,2,x+w/2,y+h/2,w*.55);g.addColorStop(0,`rgba(255,200,80,${p})`);g.addColorStop(.5,`rgba(230,90,20,${.7*p})`);g.addColorStop(1,'rgba(80,20,0,0)');
    ctx.fillStyle=g;ctx.fillRect(x-10,y-6,w+20,h+16);ctx.fillStyle='#4a423c';ctx.fillRect(x+6,y+h-10,w-12,8);ctx.fillStyle='#8a8f96';ctx.fillRect(x+w/2-10,y+h-14,20,5);}return true;
  case'catena':ctx.strokeStyle='#c9ccd2';ctx.lineWidth=1.4;for(let i=x;i<x+w;i+=6){ctx.beginPath();ctx.ellipse(i+3,y+h/2,3,1.8,0,0,6.283);ctx.stroke();}ctx.fillStyle='#e8c13a';rrc(x+w/2-5,y-2,10,12,2);ctx.fillStyle='#2a2522';ctx.fillRect(x+w/2-1,y+3,2,4);return true;
  case'tavoloLab':box('#6b5040');ctx.strokeStyle='rgba(160,210,255,.7)';ctx.lineWidth=.6;for(let i=0;i<4;i++){ctx.strokeRect(x+4+i*14,y+4,10,14);}return true;
  case'scaffaleLab':box('#4a423c');for(let i=0;i<h/10;i++){ctx.fillStyle=['#9fe0c0','#e8762c','#c9ccd2','#4a90c8'][i%4];ctx.fillRect(x+4,y+3+i*10,w-8,5);}return true;
  }return false;}
// scritte, scale, rotore sul tetto, bolle del dottore (sopra le persone)
function ospDrawInt(I){if(!I.osp)return;
  for(const s of I.steps){const [x,y,w,h]=s.r;ctx.fillStyle=s.door?'#6b4a33':'#8f8a80';ctx.fillRect(x,y,w,h);if(!s.door)for(let i=0;i<h;i+=5){ctx.fillStyle=`rgba(0,0,0,${s.up?.3-.25*(i/h):.05+.25*(i/h)})`;ctx.fillRect(x,y+i,w,2);}
    ctx.fillStyle='#fff';ctx.font='800 5px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s.t,x+w/2,y+h/2);}
  if(I===ROOF){const c={x:130,y:96};ctx.strokeStyle='#f2f2ee';ctx.lineWidth=4;ctx.beginPath();ctx.arc(c.x,c.y,62,0,6.283);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.08)';ctx.fill();
    ctx.fillStyle='#f2f2ee';ctx.font='900 60px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('H',c.x,c.y+3);
    ctx.strokeStyle='#d6d2c6';ctx.lineWidth=5;ctx.strokeRect(2.5,2.5,255,225);
    for(let i=8;i<250;i+=24){ctx.fillStyle='#f2c230';ctx.beginPath();ctx.arc(i,6,1.6,0,6.283);ctx.fill();ctx.beginPath();ctx.arc(i,224,1.6,0,6.283);ctx.fill();}}
  if(I===LAB){const k=KEYHOOK;ctx.fillStyle='#8a8f96';ctx.fillRect(k.x-5,k.y-6,10,2);if(!hasItem('chiavi')){const b=Math.sin(time*3)*.4;ctx.strokeStyle='#f2c230';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.arc(k.x,k.y-1+b,2.2,0,6.283);ctx.stroke();ctx.fillStyle='#f2c230';ctx.fillRect(k.x-.6,k.y+1+b,1.2,5);ctx.fillRect(k.x,k.y+4+b,2,1);ctx.fillStyle='#e8762c';ctx.fillRect(k.x+2,k.y-3+b,3,4);
      ctx.globalAlpha=.35+.25*Math.sin(time*4);ctx.fillStyle='#fff3c0';ctx.beginPath();ctx.arc(k.x,k.y+1,7,0,6.283);ctx.fill();ctx.globalAlpha=1;}}
  if(I.studioDoor){const d=I.studioDoor;ctx.fillStyle='#4a3424';ctx.fillRect(d.x-3,d.y-13,6,26);ctx.fillStyle='#f2b632';ctx.fillRect(d.x-2.5,d.y+2,2,2);ctx.fillStyle='rgba(255,140,40,.35)';ctx.fillRect(d.x+3,d.y-13,2,26);}}
function ospDrawIntTop(I){if(!I.osp&&I.kind!=='pizzeria')return;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const s of I.signs||[]){ctx.font=(s.sm?'700 5.5px':'900 8px')+' Rubik, sans-serif';const w=ctx.measureText(s.t).width+8;if(s.gold){ctx.font='800 7px Rubik, sans-serif';const ww=ctx.measureText(s.t).width+10;
      ctx.fillStyle='rgba(20,10,5,.85)';rrc(s.x-ww/2,s.y-7,ww,14,4);ctx.strokeStyle='#f2b632';ctx.lineWidth=1;ctx.strokeRect(s.x-ww/2,s.y-7,ww,14);ctx.fillStyle='#f2b632';ctx.fillText(s.t,s.x,s.y+.5);continue;}
    ctx.fillStyle=s.sm?'rgba(30,60,90,.75)':'#2c5aa0';rrc(s.x-w/2,s.y-(s.sm?5:7),w,s.sm?10:14,3);ctx.fillStyle='#fff';ctx.fillText(s.t,s.x,s.y+.5);}
  if(I===ROOF&&HELI.where==='tetto')drawHeli(ctx,130,96,-Math.PI/2,.62,HELI.rot,0);
  for(const n of I.npcs)if(n.bub){ctx.font='600 5.5px Rubik, sans-serif';const L=wrapT(n.bub,96),ww=Math.max(...L.map(l=>ctx.measureText(l).width))+8,hh=L.length*7+5,x=clamp(n.x,ww/2+2,I.w-ww/2-2),y=n.y-20-hh/2;
    ctx.fillStyle='rgba(250,247,240,.95)';rrc(x-ww/2,y-hh/2,ww,hh,4);ctx.fillStyle='#1b1b1e';L.forEach((l,i)=>ctx.fillText(l,x,y-hh/2+6+i*7));}
  if(sqOpen()&&I===H3&&!sqFatte.moscone&&!QST)excl(MANUNTA.x,MANUNTA.y-22);
  if(sqOpen()&&I.kind==='pizzeria'&&(!sqFatte.origas||!sqFatte.imbriagos)&&!QST)excl(ALESSIA.x,ALESSIA.y-20);}
function excl(x,y){const b=Math.sin(time*4)*2;y+=b;ctx.fillStyle='#f2b632';ctx.beginPath();ctx.arc(x,y,6,0,6.283);ctx.fill();ctx.strokeStyle='#111';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#111';ctx.font='900 9px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',x,y+.5);}

/* ---------- ascensore ---------- */
let LIFT=null;// viaggio in corso
function liftObj(I){return I.solids.find(o=>o.k==='ascensore');}
function openLift(){const cur=INT.floorN,L=$('liftlist');L.innerHTML='';
  ['Piano terra · Ingresso e accettazione','1° piano · Medicina','2° piano · Neurologia e Ortopedia','3° piano · Nefrologia e Dietologia'].forEach((t,k)=>{const b=document.createElement('button');b.textContent=t;if(k===cur)b.className='cur';b.onclick=()=>liftGo(k);L.appendChild(b);});
  $('liftov').style.display='flex';paused=true;sfx('tick');}
$('liftclose').addEventListener('click',()=>{$('liftov').style.display='none';paused=false;});
function liftGo(k){$('liftov').style.display='none';paused=false;if(k===INT.floorN)return;LIFT={to:k,t:0};tone(880,.15,'sine',.12);setTimeout(()=>tone(660,.2,'sine',.12),160);}
function liftTick(dt){if(!LIFT)return;LIFT.t+=dt;const o=liftObj(INT);if(o)o.open=Math.max(0,o.open-dt*3);
  if(LIFT.t>.45&&!LIFT.fade){LIFT.fade=1;const f=$('fade');$('fadetxt').textContent=(LIFT.to>INT.floorN?'▲ ':'▼ ')+HOSP[LIFT.to].name;f.style.display='flex';paused=true;noise(.9,.05,180);
    setTimeout(()=>{INT=HOSP[LIFT.to];{const p=intSafeSpot(LIFT_F.x,LIFT_F.y);player.x=p.x;player.y=p.y;}player.a=Math.PI/2;cam.x=player.x;cam.y=player.y;const o2=liftObj(INT);if(o2)o2.open=0;
      setTimeout(()=>{f.style.display='none';paused=false;tone(1046,.25,'sine',.1);showDistrict(INT.name);LIFT=null;},350);},800);}}

/* ---------- Rai alla sbarra ---------- */
const RAI={x:RAI_POS.x,y:RAI_POS.y,a:Math.PI,bub:null,bubT:0,cd:0,near:0,talkN:0,talkT:-99,fromPS:0,lastSp:0};
let OS=lsGet(LS_OSP,{});
function raiSay(k){const L=BT.rai[k];if(!L)return;RAI.bub=fill(Array.isArray(L)?pick(L):L);RAI.bubT=4.2;RAI.cd=9;}
const notte=()=>{const h=new Date().getHours();return h>=21||h<6;};
function raiTick(dt){RAI.cd-=dt;if(RAI.bubT>0&&(RAI.bubT-=dt)<=0)RAI.bub=null;if(INT)return;
  const o=player.inCar||player,d=Math.hypot(o.x-RAI.x,o.y-RAI.y),c=player.inCar&&!player.inCar.heli?player.inCar:null,sp=c?Math.hypot(c.vx,c.vy):0;
  RAI.a=Math.atan2(o.y-RAI.y,o.x-RAI.x);
  // la sbarra la muove sbTick (ospstrade.js): si alza per chi si ferma davanti
  if(c&&d<260){if(RAI.lastSp-sp>140&&RAI.cd<6){raiSay('botta');sfx('hit');}RAI.lastSp=sp;}else RAI.lastSp=0;
  if(d<150&&!RAI.near){RAI.near=1;if(RAI.cd<=0){if(RAI.fromPS){RAI.fromPS=0;raiSay(RAI.fromDrink?'sbronza':'prontosoccorso');RAI.fromDrink=0;}else if(c)raiSay(sp>230?'veloce':'macchina');else raiSay(notte()&&Math.random()<.6?'notte':'piedi');}}
  else if(d>240)RAI.near=0;}
function talkRai(){const now=time;if(now-RAI.talkT>60)RAI.talkN=0;RAI.talkN++;RAI.talkT=now;RAI.bub=null;
  if(QST&&(QST.id==='copuletas'||QST.id==='furbu')){say([['rai',fill(pick(BT.rai[QST.id==='copuletas'?'copuletas_durante':'furbu_durante']))]]);return;}
  if(RAI.talkN>=3){say([['rai',fill(pick(BT.rai.insistente))]]);return;}
  if(sqOpen()&&!SIDE){if(!sqFatte.copuletas)return startCopuletas();if(!sqFatte.furbu)return startFurbu();}
  if(RAI.talkN===1&&!OS.raiVisto){OS.raiVisto=1;lsSet(LS_OSP,OS);say(BT.rai.saluto.map(t=>['rai',fill(t)]));return;}
  say([['rai',fill(pick(sqFatte.copuletas&&sqFatte.furbu?BT.rai.dopo_missioni:notte()?BT.rai.notte:BT.rai.piedi))]]);}

/* ---------- missioni di Rai ---------- */
function startCopuletas(){if(SIDE){banner('Hai già un lavoretto','Finisci prima quello',1800);return;}
  say(BT.rai.copuletas_inizio.map(t=>['rai',fill(t)]),()=>{const d=randomDest(5000,11000)||{x:player.x+3000,y:player.y,street:'Ozieri'};const T=Math.round(Math.hypot(d.x-player.x,d.y-player.y)/PXM/6.5+45);
    addItem('vassoio');QST={id:'copuletas',pz:12,lastSp:0,lastHp:player.hp,slip:0,stage:0};SIDE={demo:1,t:'Sas copuletas',text:'',target:d,timer:T,max:T,street:d.street};copText();});}
function copText(){SIDE.text=QST.stage?'Torna da Rai alla sbarra dell\'ospedale':'Porta le copulette in '+SIDE.street+' · intere: '+QST.pz+'/12';}
function startFurbu(){if(SIDE){banner('Hai già un lavoretto','Finisci prima quello',1800);return;}
  say(BT.rai.furbu_inizio.map(t=>['rai',fill(t)]),()=>{const pts=edgePointsNear(SB.x,SB.y,60,700,E=>E.drive&&E.cls!=='living_street');let c=null;
    for(let t=0;t<20&&pts.length&&!c;t++){const [ei,k]=pick(pts),E=EDGES[ei];const kk=Math.max(1,Math.min(E.n-1,k));const r=ep(E,1,kk-1),q=ep(E,1,kk);const cc=makeCar(r[0],r[1],Math.atan2(q[1]-r[1],q[0]-r[0]),'traffic','#7a2a8a');
      cc.e=ei;cc.dir=1;cc.k=kk;cc.model='berlina';if(!carHits(cc.x,cc.y,cc.a))c=cc;}
    if(!c){banner('Ops','Il furbo è sparito: riprova',1800);return;}c.max=300;c.acc=380;c.furbu=1;cars.push(c);
    QST={id:'furbu',car:c,press:0,far:0,lastSp:0,stage:0};SIDE={demo:1,t:'Su furbu de sa sbarra',text:'',target:c};furText();banner('Inseguilo!','Tagliagli la strada o speronalo piano',2400);sfx('drum');});}
function furText(){SIDE.text=QST.stage?'Torna da Rai e fatti dare il merito (a lui)':'Ferma la macchina viola: stagli addosso · '+Math.round(QST.press*100)+'%';}
function ospQuestTick(dt){const q=QST;if(!q)return;
  if(q.id==='copuletas'){if(q.stage===0){if(SIDE.timer!==undefined){SIDE.timer-=dt;if(SIDE.timer<=0){sqFail('Troppo tardi','Le copulette sono diventate pietre');return;}}
      if(INT)return;const c=player.inCar;let lost=0;
      if(c){const s=Math.hypot(c.vx,c.vy),lat=Math.abs(-c.vx*Math.sin(c.a)+c.vy*Math.cos(c.a));if(q.lastSp-s>110)lost+=Math.min(4,Math.round((q.lastSp-s)/80));q.lastSp=s;
        if(lat>110&&s>120){q.slip+=dt;if(q.slip>.45){q.slip=0;lost+=1;}}else q.slip=Math.max(0,q.slip-dt);}else q.lastSp=0;
      if(player.hp<q.lastHp-1)lost+=2;q.lastHp=player.hp;
      if(lost){q.pz=Math.max(0,q.pz-lost);copText();sfx('hit');banner(q.pz?'Copulette per terra!':'Vassoio vuoto','Intere: '+q.pz+'/12',1300);if(Math.random()<.4)raiRadio(pick(BT.rai.copuletas_durante));
        if(q.pz<=0){sqFail('Vassoio vuoto','Rai piange. Riprova');return;}}
      const d=Math.hypot(player.x-SIDE.target.x,player.y-SIDE.target.y);if(d<60&&(!c||Math.hypot(c.vx,c.vy)<60)){q.stage=1;removeItem('vassoio');delete SIDE.timer;SIDE.target={x:RAI.x,y:RAI.y+30};copText();banner('Consegnato!','Intere: '+q.pz+'/12 · torna da Rai',2400);sfx('pick');}}
    else if(!INT&&Math.hypot(player.x-RAI.x,player.y-RAI.y)<70){const k=q.pz>=12?'copuletas_tutte':q.pz>=7?'copuletas_molte':'copuletas_poche';const pz=q.pz;
      QST=null;say([['rai',fill(BT.rai[k])]],()=>sqDone('copuletas',10+pz*3,'Sas copuletas · '+pz+'/12 intere'));}}
  else if(q.id==='furbu'){if(q.stage===0){const c=q.car;if(!cars.includes(c)){sqFail('Ti è scappato','Il furbo è sparito nel traffico');return;}
      const pc=player.inCar,d=Math.hypot(c.x-player.x,c.y-player.y),s=Math.hypot(c.vx,c.vy);
      if(pc&&!pc.heli&&d<80){q.press+=dt*(s<40?.5:.22);if(q.lastSp-s>90)q.press+=.18;}else q.press=Math.max(0,q.press-dt*.05);q.lastSp=s;
      q.far=d>1800?q.far+dt:0;if(q.far>7){sqFail('Ti è scappato','Troppo lontano: Rai sospira');return;}
      if(q.press>=1){q.stage=1;c.ai=null;c.vx*=.2;c.vy*=.2;c.furbu=0;SIDE.target={x:RAI.x,y:RAI.y+30};furText();
        say([['furbu','Va bene, va bene! Mi fermo! Avevo fretta, giuro: mi aspetta mia suocera.'],['tu','Alla sbarra ci si ferma. Ordine di Rai.'],['furbu','Rai? Quello con gli occhiali dorati? Ditegli che non lo faccio più.']]);sfx('win');return;}
      furText();}
    else if(!INT&&Math.hypot(player.x-RAI.x,player.y-RAI.y)<80){QST=null;say(BT.rai.furbu_dopo.map(t=>['rai',fill(t)]),()=>sqDone('furbu',45,'Su furbu de sa sbarra'));}}
  else if(q.id==='moscone')moscTick(dt);
  else if(q.id==='origas')origasTick(dt);
  else if(q.id==='imbriagos')imbTick(dt);}
{const a=sqAbort;sqAbort=function(){const q=QST;if(q){if(q.id==='imbriagos')removeItem('borsa');if(q.id==='copuletas')removeItem('vassoio');if(q.id==='furbu'&&q.car)q.car.furbu=0;if(q.id==='moscone')HELI.cps=null;if(q.id==='origas'){origasEnd(true);return;}}a();};}
// radio in alto (non ferma il gioco)
const radioEl=$('radio');
function radio(who,t){radioEl.innerHTML='<b>📻 '+who+'</b>'+fill(t);radioEl.classList.add('show');clearTimeout(radioEl._t);radioEl._t=setTimeout(()=>radioEl.classList.remove('show'),5200);tone(1200,.05,'square',.04);}
const raiRadio=t=>radio('Rai',t);

/* ---------- il dottor Manunta ---------- */
function manTick(dt){const n=MANUNTA;if(n.bubT>0&&(n.bubT-=dt)<=0)n.bub=null;n.cd=(n.cd||8)-dt;
  if(INT===H3&&hasItem('chiavi')&&!OS.chiaviDoc&&!dlgOpen&&Math.hypot(player.x-n.x,player.y-n.y)<90){OS.chiaviDoc=1;lsSet(LS_OSP,OS);n.wait=4;n.a=Math.atan2(player.y-n.y,player.x-n.x);say([['manunta',fill(pick(BT.manunta.chiavi))]]);return;}
  if(n.cd<=0&&INT===H3&&!dlgOpen){n.cd=10+Math.random()*8;if(Math.hypot(player.x-n.x,player.y-n.y)>40){n.bub=pick(BT.manunta.da_solo);n.bubT=4;n.wait=3.5;}}}
function talkManunta(){MANUNTA.bub=null;MANUNTA.wait=4;
  if(!OS.docVisto){OS.docVisto=1;lsSet(LS_OSP,OS);say(BT.manunta.presentazione.map(t=>['manunta',fill(t)]).concat([['manunta',BT.manunta.porta]]),()=>{if(sqOpen()&&!sqFatte.moscone&&!SIDE)startMoscone();});return;}
  if(sqOpen()&&!sqFatte.moscone&&!SIDE&&!QST)return startMoscone();
  say([['manunta',fill(pick(BT.manunta.battute))]]);}
function startMoscone(){say(BT.manunta.moscone_inizio.map(t=>['manunta',fill(t)]),()=>{if(!hasItem('chiavi')){addItem('chiavi');OS.chiaviDoc=1;lsSet(LS_OSP,OS);}QST={id:'moscone',k:0,stage:0};HELI.cps=MOSC_CP.map(([x,y])=>M(x,y));
  SIDE={demo:1,t:'Su moscone',text:'Sali sul tetto (scala in fondo a sinistra) e prendi l\'elicottero',target:PAD};});}

/* ---------- l'elicottero "Su moscone" ---------- */
const HELI={heli:1,x:PAD.x,y:PAD.y,a:-Math.PI/2,vx:0,vy:0,alt:0,tAlt:0,rpm:0,rot:0,where:'tetto',fly:0,land:0,hp:100,lv:-1,br:null,cps:null};
const MOSC_CP=[[30340,25270],[30420,25385],[30836,25585],[30960,25470],[29700,22420]];
const HELI_MAX=430,HELIS=[HELI];// HELIS: tutti gli elicotteri pilotabili (aerei.js aggiunge quello di Chilivani)
function onPad(x,y){return Math.hypot(x-PAD.x,y-PAD.y)<70;}
function landFloor(x,y){if(onPad(x,y))return .3;let bad=0;for(let k=0;k<9;k++){const a=k*.785,r=k?46:0,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(solidAt(px,py,1)||waterAt(px,py)){bad=1;break;}}
  return bad?-1:(forestAt(x,y)?-1:0);}
function buildingUnder(x,y){for(let k=0;k<5;k++){const a=k*1.57,r=k?40:0;if(solidAt(x+Math.cos(a)*r,y+Math.sin(a)*r,1))return true;}return false;}
// l'elicottero in uso: il moscone del dottore (HELI) o quello di Chilivani (HELI2, aerei.js); stessa guida per tutti e due
const heliCur=()=>player.inCar&&player.inCar.heli?player.inCar:HELI;
function heliBoardWorld(h){h=h&&h.heli?h:HELI;player.inCar=h;h.where='volo';h.fly=0;player.x=h.x;player.y=h.y;document.body.classList.add('incar');sfx('door');banner(h===HELI?'Su moscone':'Elicottero di Chilivani','DECOLLA per alzarti, SCENDI per lasciarlo',2200);}
function heliBoardRoof(){INT=null;document.body.classList.remove('inside','svc');HELI.x=PAD.x;HELI.y=PAD.y;HELI.alt=.3;HELI.tAlt=.3;HELI.vx=HELI.vy=0;intReturn={x:OSP_DOOR.x,y:OSP_DOOR.y+30};
  cam.x=PAD.x;cam.y=PAD.y;curDistrict=districtAt(PAD.x,PAD.y);heliBoardWorld();}
function heliTakeoff(){const h=heliCur();h.fly=1;h.land=0;h.tAlt=1;sfx('drum');if(h===HELI&&QST&&QST.id==='moscone'&&QST.stage===0){QST.stage=1;radio('Dott. Manunta',BT.manunta.moscone_radio[0]);SIDE.target=h.cps[0];SIDE.text='Passa nei cerchi sopra Ozieri: 1/'+h.cps.length;}}
function heliLand(){const h=heliCur(),f=landFloor(h.x,h.y);if(f<0){banner('Qui non puoi atterrare','Cerca l\'eliporto, una piazza grande o la campagna',2000);sfx('hurt');return;}h.land=1;h.tAlt=f;}
function heliStep(dt){const h=heliCur();let jx=(kd('KeyD','ArrowRight')?1:0)-(kd('KeyA','ArrowLeft')?1:0),jy=(kd('KeyS','ArrowDown')?1:0)-(kd('KeyW','ArrowUp')?1:0),m=Math.hypot(jx,jy);
  if(m>0){jx/=m;jy/=m;m=1;}if(joy.mag>.15){jx=joy.x/(joy.mag||1);jy=joy.y/(joy.mag||1);m=joy.mag;}
  h.rpm+=((h.fly||h.alt>h.base()+.01?1:0)-h.rpm)*Math.min(1,dt*(h.fly?1.4:.6));h.rot+=dt*h.rpm*38;
  const air=h.alt>h.base()+.04,acc=air?1.25:0,brake=kd('Space')||handBtn?2.6:.55;
  h.vx+=(jx*m*HELI_MAX*(air?1:0)-h.vx)*Math.min(1,dt*(m>0?acc:brake));h.vy+=(jy*m*HELI_MAX*(air?1:0)-h.vy)*Math.min(1,dt*(m>0?acc:brake));
  h.x=clamp(h.x+h.vx*dt,200,WX-200);h.y=clamp(h.y+h.vy*dt,200,WY-200);const sp=Math.hypot(h.vx,h.vy);if(sp>25)h.a+=angDiff(Math.atan2(h.vy,h.vx),h.a)*Math.min(1,dt*2.4);
  // quota: decollo solo con il rotore a regime; sopra i palazzi non si scende sotto il tetto
  const fl=h.base();if(h.fly&&h.rpm>.75)h.alt+=clamp(h.tAlt-h.alt,-.3*dt,.38*dt);if(h.alt<fl)h.alt=Math.min(fl,h.alt+dt*.8);
  if(h.land&&h.alt<=h.tAlt+.004){h.alt=h.tAlt;h.fly=0;h.land=0;const hard=sp>150;h.vx=h.vy=0;
    if(hard){h.hp-=45;flashHurt();sfx('big');banner('Atterraggio duro!','Il moscone è ammaccato',2000);if(h.hp<=0)return heliCrash();}else sfx('door');landCrush(h.x,h.y,46);
    if(h===HELI&&onPad(h.x,h.y))return heliOnRoof();}
  player.x=h.x;player.y=h.y;player.a=h.a;}
// atterrare sopra qualcuno fa male (in volo invece non si tocca niente a terra)
function landCrush(x,y,r){let hit=0;for(const p of peds){if(p.state==='dead'||Math.hypot(p.x-x,p.y-y)>r)continue;p.hp-=60;p.hurt=.3;p.a=Math.random()*6.28;if(p.hp<=0){p.state='dead';p.t=30;}else{p.state='ko';p.t=8;}hit=1;}
  for(const a of animals)if(a.state!=='dead'&&Math.hypot(a.x-x,a.y-y)<r)killAnimal(a,true);for(const f of foes)if(f.state!=='dead'&&Math.hypot(f.x-x,f.y-y)<r){f.state='dead';f.t=999;}
  if(hit){sfx('down');crime(1);banner('Sei atterrato sopra qualcuno!','Guarda giù prima di scendere',1800);}}
HELI.base=function(){return onPad(this.x,this.y)?.3:buildingUnder(this.x,this.y)&&this.alt>.2?.32:0;};
function heliOnRoof(){const h=HELI;h.where='tetto';h.alt=0;h.tAlt=0;h.rpm=0;player.inCar=null;document.body.classList.remove('incar');INT=ROOF;intReturn={x:OSP_DOOR.x,y:OSP_DOOR.y+30};
  document.body.classList.add('inside');{const p=intSafeSpot(70,150);player.x=p.x;player.y=p.y;}player.a=-Math.PI/2;cam.x=player.x;cam.y=player.y;showDistrict(ROOF.name);
  if(QST&&QST.id==='moscone'&&QST.stage===2){QST=null;HELI.cps=null;say([['manunta',BT.manunta.moscone_fine]],()=>{sqDone('moscone',80,'Su moscone');OS.heli=1;lsSet(LS_OSP,OS);});}}
function heliExit(){const h=heliCur();if(h.fly||h.alt>.02&&!onPad(h.x,h.y)){banner('Prima atterra','Tocca ATTERRA',1500);return;}
  if(h===HELI&&onPad(h.x,h.y))return heliOnRoof();
  h.where='world';player.inCar=null;document.body.classList.remove('incar');const p=freeSpotNear(h.x+60,h.y+20);player.x=p.x;player.y=p.y;sfx('door');}
function heliCrash(){const h=heliCur();noise(1.2,.6,300);sfx('big');h.hp=100;h.where=h===HELI?'tetto':'world';if(h.park)Object.assign(h,h.park());h.alt=0;h.fly=0;h.rpm=0;h.vx=h.vy=0;player.inCar=null;document.body.classList.remove('incar');
  if(QST&&QST.id==='moscone'){radio('Dott. Manunta',BT.manunta.moscone_rotto);QST=null;HELI.cps=null;SIDE=null;}gameOver('FATTO FUORI');}
{const tc=toggleCar;toggleCar=function(){if(paused||dlgOpen)return;if(player.inCar&&player.inCar.heli)return heliExit();return tc();};}
function moscTick(){const q=QST,h=HELI;if(!h.cps)return;
  if(q.stage===1&&player.inCar===h){const c=h.cps[q.k];if(Math.hypot(h.x-c.x,h.y-c.y)<110&&h.alt>.35){q.k++;sfx('pick');tone(1320,.12,'sine',.12);
      if(q.k>=h.cps.length){q.stage=2;SIDE.target=PAD;SIDE.text='Torna all\'ospedale e atterra sull\'eliporto del tetto';radio('Dott. Manunta',BT.manunta.moscone_radio[4]);}
      else{SIDE.target=h.cps[q.k];SIDE.text=(q.k===h.cps.length-1?'Vola fino al cerchio fuori città, verso San Nicola':'Passa nei cerchi sopra Ozieri: ')+(q.k+1)+'/'+h.cps.length;if(q.k<4)radio('Dott. Manunta',BT.manunta.moscone_radio[q.k]);}}}}
// disegno: ombra a terra (si sposta e si rimpicciolisce con la quota), corpo artigianale, rotori che girano
function drawHeli(g,x,y,a,s,rot,alt){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
  g.fillStyle='#3d4a3a';g.fillRect(-58,-2.5,40,5);g.fillStyle='#e8762c';g.fillRect(-60,-9,6,18);// coda e piano di coda
  g.save();g.translate(-60,0);g.rotate(rot*1.7);g.fillStyle='rgba(40,40,40,.8)';g.fillRect(-1,-9,2,18);g.restore();
  g.fillStyle='#2c2c2c';g.fillRect(-14,-17,30,3);g.fillRect(-14,14,30,3);// pattini
  g.beginPath();g.ellipse(2,0,24,14,0,0,6.2832);g.fillStyle='#6d8a3a';g.fill();g.strokeStyle='#2a3518';g.lineWidth=1.4;g.stroke();
  g.fillStyle='#e8762c';g.fillRect(-12,-14,6,28);g.fillStyle='rgba(0,0,0,.2)';for(let i=-18;i<14;i+=6)g.fillRect(i,-13,1,2);// bulloni e toppe
  g.beginPath();g.ellipse(14,0,12,11,0,-1.5,1.5);g.fillStyle='rgba(160,210,235,.75)';g.fill();g.strokeStyle='#2a3518';g.stroke();
  g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(18,-4,4,2.5,-.5,0,6.2832);g.fill();
  g.fillStyle='#2a2a2a';g.beginPath();g.arc(0,0,4,0,6.2832);g.fill();
  const sp=rot;g.fillStyle=`rgba(30,30,30,${.12+.1*Math.min(1,heliCur().rpm)})`;g.beginPath();g.arc(0,0,62,0,6.2832);g.fill();
  g.strokeStyle='rgba(20,20,20,.85)';g.lineWidth=3.2;g.lineCap='round';for(let k=0;k<2;k++){const b=sp+k*Math.PI/2;g.beginPath();g.moveTo(Math.cos(b)*-62,Math.sin(b)*-62);g.lineTo(Math.cos(b)*62,Math.sin(b)*62);g.stroke();}
  g.restore();}
function drawHeliWorld(){for(const h of HELIS)drawHeliOne(h);}
function drawHeliOne(h){if(h.where==='tetto'||(h.where==='world'&&Math.hypot(h.x-cam.x,h.y-cam.y)>2500))return;
  if(h.where==='volo'||h.where==='world'){const al=h.alt,sx=h.x+al*90,sy=h.y+al*130,ss=1.55-al*.5;ctx.save();ctx.translate(sx,sy);ctx.rotate(h.a);ctx.scale(ss,ss);ctx.fillStyle=`rgba(0,0,0,${.32-.14*al})`;
    ctx.beginPath();ctx.ellipse(0,0,30,15,0,0,6.283);ctx.fill();ctx.fillRect(-60,-3,40,6);ctx.restore();
    drawHeli(ctx,h.x,h.y,h.a,1.55+al*.6,h.rot,al);}}
// tetto del padiglione principale: piatto, grigio cemento, bordo rialzato, impianti e l'eliporto con la H (il moscone parcheggiato si vede da fuori)
const ROOF_B=(()=>{for(const f of bgrid[Math.floor(PAD.y/BCS)*BGW+Math.floor(PAD.x/BCS)])if(f.L===4&&pip(f.p,PAD.x,PAD.y))return f;return null;})();
if(ROOF_B){const f=ROOF_B,R=srnd(17),units=[],stains=[];for(let i=0;i<14;i++)stains.push([f.cx+(R()-.5)*f.hl*1.6,f.cy+(R()-.5)*f.hw*1.6,10+R()*22]);
  for(let k=0;k<40&&units.length<7;k++){const u=(R()-.5)*2*(f.hl-14),v=(R()-.5)*2*(f.hw-12),x=f.cx+Math.cos(f.ang)*u-Math.sin(f.ang)*v,y=f.cy+Math.sin(f.ang)*u+Math.cos(f.ang)*v;
    if(Math.hypot(x-PAD.x,y-PAD.y)>100&&pip(f.p,x,y)&&pip(f.p,x+12,y+12)&&pip(f.p,x-12,y-12))units.push([x,y,R()<.5]);}
  f.flat=function(f){ctx.fillStyle='#9c9d99';ctx.fill(f.P);ctx.save();ctx.clip(f.P);
    ctx.strokeStyle='#c4c2ba';ctx.lineWidth=10;ctx.stroke(f.P);ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=2;ctx.stroke(f.P);
    ctx.globalAlpha=.07;ctx.fillStyle='#000';for(const [x,y,r] of stains){ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();}ctx.globalAlpha=1;
    for(const [x,y,big] of units){ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(x-8,y-5,big?20:14,big?14:10);ctx.fillStyle='#d6d8da';ctx.fillRect(x-10,y-7,big?20:14,big?14:10);
      ctx.strokeStyle='#8a8f96';ctx.lineWidth=.8;ctx.strokeRect(x-10,y-7,big?20:14,big?14:10);ctx.strokeStyle='#6c7177';ctx.beginPath();ctx.arc(x-10+(big?10:7),y-7+(big?7:5),big?5:3.5,0,6.283);ctx.stroke();}
    if(units.length>1){ctx.strokeStyle='#7d8288';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(units[0][0],units[0][1]);ctx.lineTo(units[0][0],units[1][1]);ctx.lineTo(units[1][0],units[1][1]);ctx.stroke();}
    ctx.restore();
    ctx.fillStyle='#7b7d7a';ctx.beginPath();ctx.arc(PAD.x,PAD.y,78,0,6.283);ctx.fill();ctx.strokeStyle='#f2f2ee';ctx.lineWidth=5;ctx.beginPath();ctx.arc(PAD.x,PAD.y,70,0,6.283);ctx.stroke();
    ctx.fillStyle='#f2f2ee';ctx.font='900 72px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('H',PAD.x,PAD.y+4);
    ctx.fillStyle='#f2c230';for(let k=0;k<12;k++){const a=k*.5236;ctx.beginPath();ctx.arc(PAD.x+Math.cos(a)*78,PAD.y+Math.sin(a)*78,2.4,0,6.283);ctx.fill();}
    if(HELI.where==='tetto'){ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(PAD.x+6,PAD.y+8,34,18,-Math.PI/2,0,6.283);ctx.fill();drawHeli(ctx,PAD.x,PAD.y,-Math.PI/2,1.3,HELI.rot,0);}};}
function heliCps(){const h=HELI;if(!h.cps||!QST||QST.id!=='moscone'||QST.stage!==1)return;const c=h.cps[QST.k];if(!c)return;const r=95+6*Math.sin(time*4);
  ctx.strokeStyle='rgba(255,210,80,.95)';ctx.lineWidth=10;ctx.beginPath();ctx.arc(c.x,c.y,r,0,6.283);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=3;ctx.stroke();}

/* ---------- Alessia da {{SUPIO}}: "Origas longas" ---------- */
const ALESSIA={x:30,y:112,a:Math.PI,look:ALE_LOOK,seated:true,name:'Alessia'};
{const mp=makePizzeria;makePizzeria=function(p){const G=mp(p);G.name='{{SUPIO}} · Pizzeria Sanna';G.act=1;G.npcs.push(ALESSIA);const i=G.npcs.findIndex(n=>n.seated&&n!==ALESSIA&&n.x===30&&n.y===144);if(i>=0)G.goonSeat=G.npcs.splice(i,1)[0];return G;};}
const CORVO_L=()=>({sex:'m',skin:(Math.random()*4)|0,hairHex:'#111',hs:pick(['rasato','sfumati','corti']),shirtHex:pick(['#2a2c30','#3a3d42','#1d1d1f']),top:'giubbotto',pants:0,width:1.1});
const ORG={on:0,fun:70,sus:0,drunk:0,ph:null,done:0,phrases:[],ok:0,tot:0,wrong:[],nextT:4,cd:{},last:'',goons:[],aleT:0};
function talkAlessia(){if(QST&&QST.id==='imbriagos'&&QST.stage===3){removeItem('borsa');QST=null;say(BT.alessia.imbriagos_fine.map(t=>['alessia',fill(t)]),()=>sqDone('imbriagos',45,'Sos imbriagos'));return;}
  if(sqFatte.origas&&sqOpen()&&!sqFatte.imbriagos){if(SIDE||QST){banner('Hai già un lavoretto','Finisci prima quello',1800);return;}return startImbriagos();}
  if(sqFatte.origas||!sqOpen()){say([['alessia',fill(pick(sqFatte.imbriagos?BT.alessia.imbriagos_dopo:BT.alessia.saluto))]]);return;}if(SIDE||QST){banner('Hai già un lavoretto','Finisci prima quello',1800);return;}
  say(BT.alessia.saluto.slice(0,1).map(t=>['alessia',fill(t)]),()=>{const f=$('fade');$('fadetxt').textContent='Più tardi, da {{SUPIO}}…';f.style.display='flex';paused=true;
    setTimeout(()=>{f.style.display='none';paused=false;origasStart();},1400);});}
function origasStart(){const I=INT;QST={id:'origas',stage:0};SIDE={demo:1,t:'Origas longas',text:'Divertiti e ascolta il tavolo in fondo',target:{x:0,y:0}};
  ORG.goons=[{x:30,y:144,a:Math.PI},{x:16,y:162,a:-Math.PI/2},{x:16,y:127,a:Math.PI/2}].map(o=>Object.assign(o,{look:CORVO_L(),seated:true}));I.npcs.push(...ORG.goons);
  Object.assign(ORG,{on:1,fun:70,sus:0,drunk:0,ph:null,ok:0,tot:0,wrong:[],nextT:6,cd:{},last:'',aleT:0});const P=BT.origas_frasi.slice();for(let i=P.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[P[i],P[j]]=[P[j],P[i]];}ORG.phrases=P.slice(0,6);
  player.x=44;player.y=112;player.a=Math.PI;document.body.classList.add('sera');
  say(BT.alessia.origas_inizio.map(t=>['alessia',fill(t)]),()=>{$('origas').style.display='flex';orgRender();});}
function orgAct(k){const d=ORG.drunk;setTimeout(()=>{if(!ORG.on)return;if(ORG.cd[k]>0){aleBub('Calma, un attimo!');return;}
  const same=ORG.last===k?.45:1,cfg={bevi:[22,.16,3],balla:[18,0,2.5],brinda:[16,.07,4],chiacchiera:[12,0,2]}[k];let f=cfg[0]*same;if(k==='bevi'&&d>.85){f*=.3;aleBub('Acqua! Ti porto un\'acqua!');}else aleBub(pick(BT.alessia.azioni[k]));
  ORG.fun=Math.min(100,ORG.fun+f);ORG.drunk=Math.min(1,ORG.drunk+cfg[1]);ORG.cd[k]=cfg[2];ORG.last=k;sfx(k==='balla'?'drum':k==='bevi'||k==='brinda'?'pick':'tick');if(k==='brinda')tone(2200,.15,'sine',.1);orgRender();},d*420);}
for(const k of['bevi','balla','brinda','chiacchiera'])$('og_'+k).addEventListener('click',()=>orgAct(k));
function aleBub(t){const e=$('ogale');e.textContent='Alessia: '+fill(t);ORG.aleT=3;}
function origasTick(dt){if(!ORG.on)return;const d=ORG.drunk;player.x=44;player.y=112;player.a=Math.PI;
  for(const k in ORG.cd)ORG.cd[k]-=dt;ORG.fun=Math.max(0,ORG.fun-dt*(ORG.ph?2.2:4.2));ORG.drunk=Math.max(0,d-dt*.012);
  if(ORG.fun<30){ORG.sus=Math.min(100,ORG.sus+dt*14*(30-ORG.fun)/30);if(Math.random()<dt*.25)aleBub(pick(BT.alessia.noia));}else if(ORG.fun>60)ORG.sus=Math.max(0,ORG.sus-dt*4);
  if(ORG.sus>=100){origasEnd(true);sqFail('Vi hanno sgamato!','Gli scagnozzi se ne vanno: riprova un\'altra sera');return;}
  if(ORG.aleT>0&&(ORG.aleT-=dt)<=0)$('ogale').textContent='';
  // effetto sbronza: la scena ondeggia, i colori si sbavano
  cv.style.filter=d>.05?`blur(${(d*1.4).toFixed(2)}px) saturate(${(1+d*.8).toFixed(2)}) hue-rotate(${(Math.sin(time*.7)*d*25).toFixed(1)}deg)`:'';
  cv.style.transform=d>.05?`rotate(${(Math.sin(time*1.3)*d*2.2).toFixed(2)}deg) scale(${(1+d*.05).toFixed(3)})`:'';
  for(const g of ORG.goons)g.a=g.a+Math.sin(time*2+g.x)*.002;
  if(!ORG.ph){ORG.nextT-=dt;if(ORG.nextT<=0){if(!ORG.phrases.length){origasFinish();return;}newPhrase(ORG.phrases.shift());}}
  else{const p=ORG.ph;if(p.res>0){p.res-=dt;if(p.res<=0){ORG.ph=null;ORG.nextT=7+Math.random()*4;$('ogph').style.display='none';}}else{p.t-=dt;if(p.t<=0)pickWord(-1);else $('ogtime').style.width=(p.t/p.T*100)+'%';}}
  orgBars();}
function newPhrase(P){ORG.ph={P,g:0,ch:[],t:0,T:0,res:0};sfx('tick');$('ogph').style.display='block';nextGap();}
function nextGap(){const p=ORG.ph,B=p.P.buchi[p.g],d=ORG.drunk,nS=d>.55?2:d>.25?1:1,nL=d>.55?1:2;
  const opts=[B.giusta,...B.simili.slice(0,nS),...B.lontane.slice(0,nL)];for(let i=opts.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[opts[i],opts[j]]=[opts[j],opts[i]];}
  p.opts=opts;p.T=p.t=Math.max(3.2,8-d*4.8);const L=$('ogopts');L.innerHTML='';opts.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>setTimeout(()=>pickWord(i),ORG.drunk*380);L.appendChild(b);});orgPhrase();}
function orgPhrase(){const p=ORG.ph;let i=0;$('ogtext').innerHTML=p.P.testo.replace(/\{(\d)\}/g,(m,k)=>{k=+k;return k<p.ch.length?`<b class="${p.ch[k].ok?'ok':'no'}">${p.ch[k].w}</b>`:k===p.g?'<u>_____</u>':'_____';});}
function pickWord(i){const p=ORG.ph;if(!p||p.res>0||p.g>=p.P.buchi.length)return;const B=p.P.buchi[p.g],w=i<0?pick(B.simili):p.opts[i],ok=w===B.giusta;
  p.ch.push({w,ok});ORG.tot++;if(ok)ORG.ok++;sfx(ok?'pick':'hurt');p.g++;
  if(p.g<p.P.buchi.length){nextGap();return;}
  orgPhrase();$('ogopts').innerHTML='';const all=p.ch.every(c=>c.ok),txt=p.P.testo.replace(/\{(\d)\}/g,(m,k)=>p.ch[+k].w);
  if(!all){ORG.wrong.push(txt);$('ogtext').innerHTML+='<div class="ogfun">🤪 «'+txt+'»</div>';aleBub(pick(['Eh? Ma che hanno detto?!','Ahahah, no, aspetta…','Sicuro? Io ho sentito un\'altra cosa…']));}
  else $('ogtext').innerHTML+='<div class="ogok">✔ Capito</div>';p.res=2.6;$('ogtime').style.width='0';}
function orgBars(){$('ogfunb').style.width=ORG.fun+'%';$('ogsusb').style.width=ORG.sus+'%';$('ogdrunkb').style.width=(ORG.drunk*100)+'%';}
function orgRender(){orgBars();}
function origasFinish(){const I=INT;origasEnd(false);say(BT.alessia.fine.map(t=>['alessia',fill(t)]),()=>{QST={id:'origas',stage:1,score:ORG.tot?ORG.ok/ORG.tot:0,wrong:ORG.wrong.slice()};
  SIDE={demo:1,t:'Origas longas',text:'Vai allo studio e racconta tutto a Gem ('+ORG.ok+'/'+ORG.tot+' parole giuste)',target:{x:STUDIO.x,y:STUDIO.y}};});}
function origasEnd(fail){ORG.on=0;$('origas').style.display='none';cv.style.filter='';cv.style.transform='';document.body.classList.remove('sera');
  for(const I of[INT]){if(I&&I.npcs)for(const g of ORG.goons){const k=I.npcs.indexOf(g);if(k>=0)I.npcs.splice(k,1);}}ORG.goons=[];if(fail&&QST&&QST.id==='origas'){QST=null;if(SIDE&&SIDE.demo)SIDE=null;}}
function origasGemTick(){const q=QST;if(!q||q.id!=='origas'||q.stage!==1||INT!==STUDIO_INT||dlgOpen)return;if(Math.hypot(player.x-GEM.x,player.y-GEM.y)>42)return;
  const k=q.score>=.75?'bene':q.score>=.45?'medio':'male',fr=q.wrong.length?pick(q.wrong):'niente di strano',sc=q.score;QST=null;
  say([['tu','Gem, ero da {{SUPIO}} con Alessia. Al tavolo in fondo c\'erano quelli del Commendatore.']].concat(BT.gem_origas[k].map(t=>['gem',fill(t.replace('{frase}',fr))])),()=>sqDone('origas',40+Math.round(sc*60),'Origas longas · '+Math.round(sc*100)+'% delle parole'));}

/* ---------- "Sos imbriagos" (Alessia, dopo Origas longas): due ubriachi inventati hanno preso la borsa dell'incasso
   al fattorino di {{SUPIO}} durante una consegna, lontano dal locale. Si trovano dalle parti di via Volta, si stendono a pugni, si riporta la borsa. */
Object.assign(ITEMS,{borsa:{n:'Borsa dell\'incasso',ic:'👜',d:'Del fattorino di {{SUPIO}}. Riportala ad Alessia.'}});
const IMB_Z=M(30640,25290);
function startImbriagos(){say(BT.alessia.imbriagos_inizio.map(t=>['alessia',fill(t)]),()=>{QST={id:'imbriagos',stage:0,g:[]};SIDE={demo:1,t:'Sos imbriagos',text:'Cerca i due ubriachi nei vicoli di via Volta',target:IMB_Z};});}
function imbSpawn(q){const pts=edgePointsNear(IMB_Z.x,IMB_Z.y,0,260,E=>E.ped);q.g=[];
  for(let t=0;t<30&&q.g.length<2&&pts.length;t++){const [e,k]=pick(pts),E=EDGES[e],kk=Math.max(1,Math.min(E.n-1,k)),p=makePed(E.p[2*kk],E.p[2*kk+1]);if(solidAt(p.x,p.y))continue;
    Object.assign(p,{e,k:kk,dir:1,imb:1,temper:'rissoso',hp:42,max:42,sp:16});p.look.shirtHex=q.g.length?'#7a3b2a':'#3b5a2a';peds.push(p);q.g.push(p);}
  return q.g.length===2;}
function imbTick(dt){const q=QST;if(INT)return;
  if(q.stage===0){if(Math.hypot(player.x-IMB_Z.x,player.y-IMB_Z.y)<650&&imbSpawn(q)){q.stage=1;SIDE.text='Stendili tutti e due a pugni e riprenditi la borsa';banner('Eccoli','Due ubriachi che cantano: la borsa ce l\'hanno loro',2200);}return;}
  if(q.stage===1){for(const p of q.g)if(p.state==='ko'||p.state==='dead')p.down=1;
    if(q.g.some(p=>!peds.includes(p)&&!p.down)){for(const p of q.g){const i=peds.indexOf(p);if(i>=0)peds.splice(i,1);}q.stage=0;SIDE.target=IMB_Z;SIDE.text='Li hai persi: torna nei vicoli di via Volta';return;}
    // barcollano
    for(const p of q.g)if(p.state==='walk'){const s=Math.sin(time*2.3+p.seed)*dt*14,nx=p.x-Math.sin(p.a)*s,ny=p.y+Math.cos(p.a)*s;if(freeCircle(nx,ny,6)){p.x=nx;p.y=ny;}}
    const up=q.g.filter(p=>!p.down);if(up.length){SIDE.target=up.reduce((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)<Math.hypot(b.x-player.x,b.y-player.y)?a:b);return;}
    const l=q.g[1];q.drop={x:l.x,y:l.y};q.stage=2;SIDE.target=q.drop;SIDE.text='Raccogli la borsa';sfx('pick');return;}
  if(q.stage===2&&!player.inCar&&Math.hypot(player.x-q.drop.x,player.y-q.drop.y)<18){addItem('borsa');sfx('pick');q.stage=3;const p=POIS.find(p=>p.custom==='pizzeria');SIDE.target=p?doorOf(p)||p:IMB_Z;SIDE.text='Riporta la borsa ad Alessia, da {{SUPIO}}';banner('Borsa ripresa','Riportala ad Alessia',1800);}}
function imbDraw(vis){const q=QST;if(!q||q.id!=='imbriagos'||INT)return;ctx.textAlign='center';ctx.textBaseline='middle';
  if(q.stage===1)for(const p of q.g)if(!p.down&&vis(p)){ctx.font='800 7px Rubik, sans-serif';ctx.lineWidth=2.5;ctx.strokeStyle='rgba(0,0,0,.8)';const t=(time+p.seed)%5<2.5?'hic!':'♪';ctx.strokeText(t,p.x+8,p.y-14);ctx.fillStyle='#ffe9a8';ctx.fillText(t,p.x+8,p.y-14);}
  if(q.stage===2&&vis(q.drop)){ctx.font='12px sans-serif';ctx.fillText('👜',q.drop.x,q.drop.y);}}

/* ---------- arresto e pronto soccorso ---------- */
function afterRespawn(text){const hOn=HELI.where==='volo'||HELI.where==='world';if(hOn){HELI.where='tetto';HELI.alt=0;HELI.fly=0;HELI.rpm=0;}
  for(const h of HELIS)if(h.park&&h.where==='volo')Object.assign(h,h.park(),{where:'world',alt:0,fly:0,rpm:0,vx:0,vy:0});
  if(M1.step>=3&&M1.step<5)return;// durante la stazione la missione 1 ha le sue regole
  if(text==='ARRESTATO'){const p=freeSpotNear(POL_DOOR.x,POL_DOOR.y+50);player.x=p.x;player.y=p.y;cam.x=p.x;cam.y=p.y;banner('Commissariato','Rilasciato dopo il verbale. Cauzione pagata',2600);}
  else{INT=null;enterInterior(PSI,{x:PS_DOOR.x,y:PS_DOOR.y+30});{const p=intSafeSpot(104,192);player.x=p.x;player.y=p.y;player.a=Math.PI;}cam.x=player.x;cam.y=player.y;RAI.fromPS=1;setTimeout(()=>banner('Pronto Soccorso','Ti sei risvegliato qui. Niente di rotto, solo l\'orgoglio',2800),300);}}

/* ---------- aggiornamento, azioni, disegno ---------- */
function interiorWalkers(dt){if(!INT||!INT.osp)return;for(const n of INT.npcs){if(!n.route)continue;if(n.wait>0){n.wait-=dt;n.path.length=0;continue;}
  if(n.doc&&Math.hypot(player.x-n.x,player.y-n.y)<30){n.a=Math.atan2(player.y-n.y,player.x-n.x);n.path.length=0;continue;}
  const p=n.route[n.ri],dx=p[0]-n.x,dy=p[1]-n.y,L=Math.hypot(dx,dy),v=24*dt;n.a=Math.atan2(dy,dx);n.walk+=dt*10;n.path.length=1;
  if(L<=v){n.x=p[0];n.y=p[1];n.ri=(n.ri+1)%n.route.length;if(Math.random()<.35)n.wait=1.5+Math.random()*3;}else{n.x+=dx/L*v;n.y+=dy/L*v;}}}
function ospTick(dt){raiTick(dt);manTick(dt);liftTick(dt);interiorWalkers(dt);ospQuestTick(dt);origasGemTick();
  if(INT&&INT.osp){const o=liftObj(INT);if(o&&!LIFT)o.open+=(((Math.hypot(player.x-LIFT_F.x,player.y-LIFT_F.y)<40)?1:0)-o.open)*Math.min(1,dt*4);}
  if(HELI.where!=='volo'&&HELI.rpm>0){HELI.rpm=Math.max(0,HELI.rpm-dt*.5);HELI.rot+=dt*HELI.rpm*38;}}
function ospAct(){if(dlgOpen)return false;const near=(x,y,r)=>Math.hypot(player.x-x,player.y-y)<r;
  if(player.inCar&&player.inCar.heli){const h=player.inCar;if(h.fly&&!h.land){setAct('ATTERRA',heliLand);return true;}if(!h.fly){setAct('DECOLLA',heliTakeoff);return true;}setAct(null);return true;}
  if(INT){if(INT.osp&&INT.floorN!==undefined&&near(LIFT_F.x,LIFT_F.y,24)){setAct('ASCENSORE',openLift);return true;}
    if(INT===H3&&near(MANUNTA.x,MANUNTA.y,30)){setAct('PARLA',talkManunta);return true;}
    if(INT===H3&&H3.studioDoor&&near(H3.studioDoor.x-12,H3.studioDoor.y,22)){setAct('STUDIO',()=>{INT=LAB;{const p=intSafeSpot(100,158);player.x=p.x;player.y=p.y;}player.a=-Math.PI/2;cam.x=player.x;cam.y=player.y;sfx('door');showDistrict(LAB.name);
      setTimeout(()=>say([['manunta',BT.manunta.forgia]]),400);});return true;}
    if(INT===ROOF&&HELI.where==='tetto'&&near(130,96,70)){setAct('PILOTA',()=>{if(!hasItem('chiavi')&&!sqFatte.moscone&&!(QST&&QST.id==='moscone')){say([['narr','Il prototipo del dottor Manunta, «Su moscone». Il quadro è spento e la chiave non c\'è. Sul cruscotto un biglietto: «Le chiavi stanno al sicuro, nel mio studio. Firmato: il genio».']]);return;}heliBoardRoof();});return true;}
    if(INT===LAB&&!hasItem('chiavi')&&near(KEYHOOK.x,KEYHOOK.y,22)){setAct('PRENDI',()=>{addItem('chiavi');OS.chiavi=1;lsSet(LS_OSP,OS);sfx('pick');tone(1800,.08,'triangle',.08);banner('Chiavi del moscone','Ora sali sul tetto: scale in fondo a sinistra del 3° piano',2600);});return true;}
    if(INT===POLI&&near(58,52,26)){setAct('SPORTELLO',()=>say([['agente','Buongiorno. Per denunce e documenti prenda il numero e attenda il suo turno.'],['agente','Se invece è qui per la cauzione... è già tutto a posto. Buona giornata.']]));return true;}
    if(INT.kind==='pizzeria'&&!ORG.on&&near(ALESSIA.x+14,ALESSIA.y,26)){setAct('PARLA',talkAlessia);return true;}
    return false;}
  if(!player.inCar){if(near(RAI.x,RAI.y,40)){setAct('PARLA',talkRai);return true;}
    if(HELI.where==='world'&&near(HELI.x,HELI.y,70)){setAct('PILOTA',()=>heliBoardWorld(HELI));return true;}}
  return false;}
function ospDraw(vis){if(vis(RAI)){ctx.save();ctx.translate(RAI.x,RAI.y);ctx.rotate(RAI.a);drawPerson(ctx,RAI_LOOK,{walk:0,a:RAI.a});ctx.restore();}}
function ospDrawTop(){drawHeliWorld();heliCps();imbDraw(p=>Math.abs(p.x-cam.x)<1400&&Math.abs(p.y-cam.y)<1400);ctx.textAlign='center';ctx.textBaseline='middle';
  if(sqOpen()&&!SIDE&&!QST&&(!sqFatte.copuletas||!sqFatte.furbu)&&Math.hypot(RAI.x-cam.x,RAI.y-cam.y)<900)excl(RAI.x,RAI.y-24);
  if(Math.hypot(RAI.x-cam.x,RAI.y-cam.y)<500){ctx.font='800 8px Rubik, sans-serif';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText('Rai',RAI.x,RAI.y+16);ctx.fillStyle='#f0913f';ctx.fillText('Rai',RAI.x,RAI.y+16);}}
// fumetto di Rai in coordinate dello schermo: stessa misura a ogni zoom, sempre dentro lo schermo
function ospDrawScreen(){if(INT||!RAI.bub)return;const z=cam.z,px=(RAI.x-cam.x)*z+W/2,py=(RAI.y-cam.y)*z+H/2;if(px<-60||py<-60||px>W+60||py>H+60)return;
  ctx.font='600 13px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const L=wrapT(RAI.bub,Math.min(250,W-40)),w=Math.max(...L.map(l=>ctx.measureText(l).width))+18,h=L.length*17+12;
  const x=clamp(px,w/2+8,W-w/2-8),y=clamp(py-22*z-h/2-10,h/2+70,H-h/2-8);ctx.globalAlpha=Math.min(1,RAI.bubT*2);ctx.fillStyle='rgba(250,247,240,.97)';rrc(x-w/2,y-h/2,w,h,10);
  ctx.beginPath();ctx.moveTo(clamp(px,x-w/2+14,x+w/2-14)-7,y+h/2-1);ctx.lineTo(clamp(px,x-w/2+14,x+w/2-14)+7,y+h/2-1);ctx.lineTo(clamp(px,x-w/2+14,x+w/2-14),y+h/2+9);ctx.fill();
  ctx.fillStyle='#e8762c';ctx.font='800 10px Rubik, sans-serif';ctx.fillText('RAI',x-w/2+18,y-h/2+1);ctx.fillStyle='#1b1b1e';ctx.font='600 13px Rubik, sans-serif';L.forEach((l,i)=>ctx.fillText(l,x,y-h/2+14+i*17));ctx.globalAlpha=1;}
function wrapT(t,maxW){const words=t.split(' '),out=[];let cur='';for(const w of words){const nx=cur?cur+' '+w:w;if(ctx.measureText(nx).width>maxW&&cur){out.push(cur);cur=w;}else cur=nx;}if(cur)out.push(cur);return out;}
// segni "!" sulla minimappa e sulla mappa grande
function ospMarks(){const m=[];if(!sqOpen())return m;if(!sqFatte.copuletas||!sqFatte.furbu)m.push(RAI);if(!sqFatte.moscone)m.push(OSP_DOOR);if(!sqFatte.origas||!sqFatte.imbriagos){const p=POIS.find(p=>p.custom==='pizzeria');if(p)m.push(doorOf(p)||p);}return m;}
if(OS.heli||sqFatte.moscone)HELI.where='tetto';
