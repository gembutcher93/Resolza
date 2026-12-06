/* =====================================================================
   FURO 0.26 – Luciennn all'Hangar 07014. Luciennn è un artista vero di Ozieri, amico di Gem: solo in positivo, è la star del paese.
   È il DJ dell'Hangar (in consolle) e dà la missione "Sa consolle": la sera dell'apertura la sua attrezzatura è rimasta in un furgone
   in panne dall'altra parte del paese. Prendi il furgoncino dell'amico, carica, torna prima dell'apertura (timer per tratta, barra del
   carico come per le panadas), qualche scagnozzo inventato prova a rubartelo. Alla fine l'Hangar si riempie, entri gratis per sempre
   e si sblocca Radio Hangar. Battute in battute.json → luciennn.
   ===================================================================== */
const BL=BATTUTE.luciennn,LS_HVIP='furo_hangar_vip',HANG_PREZZO=5;
Object.assign(SPEAKERS,{luciennn:{n:'Luciennn',c:'#ff5fd2'}});
// ricci scuri, occhiali scuri sottili, giacca racing rossa e nera (solo righe e numero inventati), canottiera nera, jeans scuri, borsello
const LUC_LOOK={sex:'m',skin:1,hairHex:'#120c08',hs:'ricci',glasses:1,top:'giubbotto',shirtHex:'#c4161c',jersey:'07',trim:'#121212',pantsHex:'#1f2738',bag:'#2a221c',width:1};
const LUC={x:150,y:10,tx:150,ty:52};// in consolle, dentro l'Hangar (tx,ty: dove ti metti per parlargli, davanti alla consolle)
const LUC_VAN_M=[30790,25140];// il furgone in panne: dall'altra parte del paese, su una strada (nessuna attività vicino)
const lucDone=()=>!!sqFatte.consolle,hangVip=()=>!!lsGet(LS_HVIP,0)||lucDone();
const lucLines=k=>BL[k].map(l=>[l[0],fill(l[1])]);
const lucRadio=k=>{for(const l of BL[k])radio('Luciennn',l[1].replace(/^\[radio\]\s*/,''));};
function lucRoad(x,y){const r=nearestRoadPoint(x,y);return r?{x:r[0],y:r[1]}:freeSpotNear(x,y);}

/* ---------- il DJ dell'Hangar è Luciennn; dopo la missione la pista è piena ---------- */
{const m0=makeHangar;makeHangar=function(p){const I=m0(p),dj=I.npcs.find(n=>n.name==='DJ');if(dj){dj.look=LUC_LOOK;dj.name='Luciennn';dj.luc=1;}I.name='Hangar 07014';
  if(lucDone())for(let i=0;i<10;i++){const x=DF[0]+10+Math.random()*(DF[2]-20),y=DF[1]+10+Math.random()*(DF[3]-20);if(Math.abs(x-150)<18&&y>DF[1]+DF[3]-30)continue;
    I.npcs.push({x,y,bx:x,by:y,a:Math.random()*6.28,ph:Math.random()*6.28,dance:1,walk:0,path:[0],look:randomLook(pick(HAIR),pick(['#ff5fd2','#7be3ff','#f2b632','#e9e6df','#c4161c']))});}
  return I;};}
// ingresso: 5 € al buttafuori, gratis per sempre dopo "Sa consolle"
{const e0=enterDoor;enterDoor=function(d){if(d&&d.kind==='poi'&&d.p&&d.p.custom==='hangar'){
    if(hangVip())banner('Hangar 07014',pick(BL.ingresso_vip),1400);
    else{if((player.money||0)<HANG_PREZZO){banner('Ingresso '+HANG_PREZZO+' €','Non hai abbastanza soldi',1800);sfx('hurt');return;}giveMoney(-HANG_PREZZO,'Ingresso Hangar');banner('Hangar 07014',pick(BL.ingresso),1400);}}
  return e0(d);};}

/* ---------- la missione ---------- */
function talkLuciennn(){if(lucDone()){say([['luciennn',fill(pick(BL.dopo))]]);return;}
  if(QST){if(QST.id==='consolle')say([['luciennn',fill('La gente è già in fila, {nome}. Vai!')]]);else banner('Hai già un lavoretto','Finisci prima quello',1800);return;}
  if(!sqOpen()){say(lucLines('saluto'));return;}
  say(lucLines('consolle_inizio'),()=>{const d=HANG.door,p=freeSpotNear(d.x+HANG.nx*70+HANG.ux*40,d.y+HANG.ny*70+HANG.uy*40),c=makeCar(p.x,p.y,HANG.ang,null,'#2b2b33');
    c.model='furgone';c.keep=1;c.luc=1;c.max=320;cars.push(c);QST={id:'consolle',st:0,carico:100,lastSp:0,van:c,late:'Le porte dell\'Hangar si aprono senza musica: riprova'};
    SIDE={demo:1,t:'Sa consolle',text:'Esci e sali sul furgoncino dell\'amico di Luciennn',target:c};sfx('pick');});}
// la tratta: tempo sulla strada più breve, come le consegne delle panadas
function lucLeg(to,txt){const T=Math.round(roadLen(player,to)/CONS_VMED+CONS_EXTRA+6);SIDE.target=to;SIDE.timer=SIDE.max=T;SIDE.text=txt;}
const LUCV={van:null};// il furgone in panne (auto ferma con le quattro frecce)
function lucBroken(){if(!LUCV.van||!cars.includes(LUCV.van)){const p=lucRoad(LUC_VAN_M[0]*PXM,LUC_VAN_M[1]*PXM),c=makeCar(p.x,p.y,0,null,'#e9e6df');c.model='furgone';c.keep=1;c.broken=1;cars.push(c);LUCV.van=c;}return LUCV.van;}
function lucTick(dt){const q=QST;if(!q||q.id!=='consolle')return;const v=q.van;
  if(!cars.includes(v)&&player.inCar!==v){sqFail('Il furgoncino è sparito','Riprova da Luciennn');return;}
  if(q.st===0){if(player.inCar===v){q.st=1;const b=lucBroken();lucLeg(b,'Vai al furgone in panne, dall\'altra parte del paese');say(lucLines('mezzo'));}}
  else if(q.st===1){const b=lucBroken();SIDE.target=b;if(player.inCar===v&&Math.hypot(v.x-b.x,v.y-b.y)<110&&carSp(v)<50&&!q.met){q.met=1;delete SIDE.timer;SIDE.text='Fermati accanto al furgone e carica la roba';say(lucLines('furgone_trovato'));}}
  else if(q.st===3){oCarico(q,dt);oGoonsTick(q,dt);SIDE.text='Riporta tutto all\'Hangar 07014 · carico '+Math.round(q.carico)+'%'+(q.goons&&q.goons.length?' · seminali!':'');
    if(!q.ambush&&SIDE.max-SIDE.timer>9){q.ambush=1;oGoons(2);lucRadio('scagnozzi');}
    if(q.carico<=0){sqFail('L\'attrezzatura è distrutta','Troppe botte: riprova');return;}
    if(player.inCar===v&&Math.hypot(v.x-HANG.door.x,v.y-HANG.door.y)<160&&carSp(v)<60){q.st=4;delete SIDE.timer;lucEnd(q);}}}
function lucLoad(){const q=QST;q.st=2;SIDE.text='Carichi le casse…';sfx('door');let k=0;const iv=setInterval(()=>{k++;sfx('pick');banner('Carico…',['Consolle','Casse','Borsa dei vinili'][k-1]+' ✓',700);
    if(k>=3){clearInterval(iv);if(!QST||QST.id!=='consolle')return;q.st=3;q.carico=100;lucLeg(HANG.door,'Riporta tutto all\'Hangar 07014');lucRadio('carico_ok');}},700);}
function lucEnd(q){for(const c of q.goons||[]){const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);}q.goons=[];const m=60+Math.round(q.carico*.6);
  say(lucLines('fine'),()=>{q.van.keep=0;lsSet(LS_HVIP,1);lsSet('furo_radio_hangar',1);sqDone('consolle',m,'Sa consolle');radioSet('hangar');
    setTimeout(()=>banner('RADIO HANGAR','Ora la trovi in tutte le macchine · 107.0 FM',3200),3800);
    for(let k=0;k<6;k++)QUEUE.push({x:HANG.door.x+HANG.nx*18+HANG.ux*(130+k*13),y:HANG.door.y+HANG.ny*18+HANG.uy*(130+k*13),a:Math.atan2(-HANG.uy,-HANG.ux),look:randomLook(pick(HAIR),pick(SHIRTS)),bub:null,bt:0});});}
{const t0=ospTick;ospTick=function(dt){t0(dt);lucTick(dt);};}
{const a0=ospAct;ospAct=function(){if(a0())return true;if(dlgOpen)return false;
  if(INT&&INT.kind==='hangar'&&Math.hypot(player.x-LUC.tx,player.y-LUC.ty)<30){setAct('PARLA',talkLuciennn);return true;}
  const q=QST;if(!INT&&q&&q.id==='consolle'&&q.st===1&&q.met&&player.inCar===q.van&&carSp(q.van)<30&&Math.hypot(q.van.x-LUCV.van.x,q.van.y-LUCV.van.y)<110){setAct('CARICA',lucLoad);return true;}
  return false;};}
{const s0=sqAbort;sqAbort=function(){const q=QST;if(q&&q.id==='consolle'){for(const c of q.goons||[]){const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);}if(q.van){q.van.keep=0;if(player.inCar!==q.van){const i=cars.indexOf(q.van);if(i>=0)cars.splice(i,1);}}}return s0();};}
{const m0=ospMarks;ospMarks=function(){const m=m0();if(sqOpen()&&!QST&&!lucDone())m.push(HANG.door);return m;};}
// il furgone in panne: quattro frecce che lampeggiano e il cofano aperto
{const d0=ospDrawTop;ospDrawTop=function(){d0();const b=LUCV.van;if(INT||!b||!cars.includes(b)||Math.abs(b.x-cam.x)>1400||Math.abs(b.y-cam.y)>1400)return;
  if(Math.sin(time*7)>0){ctx.fillStyle='rgba(255,170,30,.9)';const ca=Math.cos(b.a),sa=Math.sin(b.a);for(const [u,v] of[[22,9],[22,-9],[-22,9],[-22,-9]]){ctx.beginPath();ctx.arc(b.x+ca*u-sa*v,b.y+sa*u+ca*v,2.6,0,6.283);ctx.fill();}}
  const q=QST;if(q&&q.id==='consolle'&&q.st<3){ctx.font='800 8px Rubik, sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText('Attrezzatura di Luciennn',b.x,b.y-26);ctx.fillStyle='#ff8fe0';ctx.fillText('Attrezzatura di Luciennn',b.x,b.y-26);}};}
// fumetto sopra la consolle: "!" se la missione è da fare
{const d0=ospDrawIntTop;ospDrawIntTop=function(I){d0(I);if(I.kind!=='hangar')return;ctx.textAlign='center';ctx.textBaseline='middle';
  if(sqOpen()&&!QST&&!lucDone())excl(LUC.x+26,LUC.y+2);ctx.font='800 7px Rubik, sans-serif';ctx.lineWidth=2.5;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText('Luciennn',LUC.x,LUC.y+38);ctx.fillStyle='#ff8fe0';ctx.fillText('Luciennn',LUC.x,LUC.y+38);};}
// per lo smoke test e per provare: salta a un passo della missione
function consolleDebug(st){if(!QST||QST.id!=='consolle')return;const q=QST,v=q.van;if(st===1){q.st=1;const b=lucBroken();lucLeg(b,'Vai al furgone in panne');if(player.inCar!==v){const i=cars.indexOf(v);if(i>=0)cars.splice(i,1);cars.push(v);player.inCar=v;document.body.classList.add('incar');}
    const p=freeSpotNear(b.x+50,b.y+30);v.x=p.x;v.y=p.y;v.vx=v.vy=0;player.x=v.x;player.y=v.y;cam.x=v.x;cam.y=v.y;q.met=1;}
  if(st===3){q.st=3;q.carico=100;lucLeg(HANG.door,'Riporta tutto all\'Hangar 07014');q.ambush=1;}
  if(st===4){const p=freeSpotNear(HANG.door.x+HANG.nx*90,HANG.door.y+HANG.ny*90);v.x=p.x;v.y=p.y;v.vx=v.vy=0;player.x=p.x;player.y=p.y;cam.x=p.x;cam.y=p.y;}}
