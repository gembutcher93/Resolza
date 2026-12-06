/* =====================================================================
   INTERNI – studio Podere 173 dalla planimetria (piazzetta F. I. Mannu 4)
   + bar, ristoranti, negozi e farmacie generati dai punti reali della mappa.
   Coordinate interne: 1 metro ≈ 25 unità.
   ===================================================================== */
const IK=0.388,IP=(x,y)=>[(x-178)*IK,(y-275)*IK],IR=(x0,y0,x1,y1)=>{const a=IP(x0,y0),b=IP(x1,y1);return[a[0],a[1],b[0]-a[0],b[1]-a[1]];};
// le quattro persone dello studio (persone vere: solo ruoli positivi). Gem in alto a sinistra, Vicky a destra, Luca in basso a sinistra, Aldo alla reception.
const STAFF_LOOK={
  // Gem nello studio: jersey bianca a manica corta col 666 bordeaux sulla schiena (si vedono i tatuaggi), pantaloni neri. Fisico da pallavolista: il più alto, snello.
  gem:{sex:'m',hs:'tirati',style:7,skin:1,hairHex:'#0b0909',beard:'corta',glasses:1,septum:1,plugs:1,tattoo:'mani',shirtHex:'#f3f1ec',top:'maglietta',jersey:'666',trim:'#6d1a24',pantsHex:'#141414',width:.97,h:1.07},
  // Luca e Aldo: fisico da calciatore, un po' più robusti di Gem, braccia più grosse
  luca:{sex:'m',hs:'sfumati',style:8,skin:1,hairHex:'#2a1d14',beard:'curata',tattoo:'blackwork',shirtHex:'#161616',print:'#c0392b',top:'maglietta',pantsHex:'#24262b',workGloves:'#141418',width:1.06,arm:1.2},
  vicky:{sex:'f',hs:'lunghiLisci',style:2,skin:0,hairHex:'#0e0c0c',lip:1,nose:1,rings:1,forehead:1,shirtHex:'#121212',top:'maglietta',pantsHex:'#141414',width:.86,h:.93},
  aldo:{sex:'m',hs:'pelato',style:5,skin:1,hairHex:'#d9b99a',shirtHex:'#2b2b30',top:'maglietta',pantsHex:'#2f3d5c',width:1.08,arm:1.15}};
const GEM={x:0,y:0,a:0,walk:0,look:STAFF_LOOK.gem,name:'Gem',id:'gem',home:'G'};
const VICKY={x:0,y:0,a:0,walk:0,look:STAFF_LOOK.vicky,name:'Vicky',id:'vicky',home:'V'};
const LUCA={x:0,y:0,a:0,walk:0,look:STAFF_LOOK.luca,name:'Luca',id:'luca',home:'L'};
const ALDO={x:0,y:0,a:0,walk:0,look:STAFF_LOOK.aldo,name:'Aldo',id:'aldo',home:'A',seated:true};
const STAFF=[GEM,VICKY,LUCA,ALDO];
// clienti sdraiati sui lettini
const client=(x,y,a)=>({x:IP(x,y)[0],y:IP(x,y)[1],a,seated:true,lying:true,look:{skin:(Math.random()*5)|0,hair:(Math.random()*6)|0,style:(Math.random()*5)|0,width:1,shirtHex:pick(['#7a8fa3','#b8312f','#e0a526','#2f7d4f','#f2f0ea']),pants:1}});
const CLIENT=client(442,606,Math.PI/2);
const STUDIO_INT={
  name:'Studio Podere 173',studio:true,w:(460-178)*IK,h:(1162-275)*IK,
  floors:[
    {r:IR(178,275,460,852),c:'#c9c6bf',tile:14},                 // laboratorio
    {r:IR(178,862,460,1162),c:'#6b4a33',wood:true},              // sala d'attesa
    {r:IR(178,275,332,462),c:'#e4e7ea',tile:8}],                 // bagno e antibagno
  walls:[IR(178,456,332,464),IR(326,275,334,400),IR(178,384,250,390),IR(178,848,332,862),IR(402,848,460,862)],
  solids:[
    {r:IR(202,303,228,339),k:'wc'},{r:IR(275,300,311,323),k:'wc'},
    {r:IR(428,318,460,428),k:'madia',c:'#8a6a48',l:'Madia'},
    {r:IR(434,436,460,474),k:'lavandino',l:'Lavandino'},
    {r:IR(178,508,296,552),k:'lettino',l:'Postazione Gem'},
    {r:IR(424,546,460,670),k:'lettino',l:'Postazione Vicky'},
    {r:IR(178,810,292,852),k:'lettino',l:'Postazione Luca'},
    {r:IR(440,498,462,542),k:'carrello'},{r:IR(178,573,200,612),k:'carrello'},{r:IR(178,740,200,786),k:'carrello'},
    {r:IR(410,866,456,910),k:'frigo',c:'#d9dde2',l:'Frigo'},
    {r:IR(214,900,300,990),k:'reception',l:'Reception'},
    {r:IR(178,1003,210,1078),k:'libri',c:'#5a4030',l:'Libri'},
    {r:IR(178,1085,220,1158),k:'dispensa',c:'#7c7f86',l:'Dispensa'},
    {r:IR(412,925,462,1078),k:'divano',c:'#2b2b30',l:'Divano'},
    {r:IR(428,1118,460,1158),k:'teca',c:'#9fd3e6',l:'Teca'}],
  chairs:[IP(196,892),IP(196,945),IP(318,975),IP(262,1030)],
  door:{x:IP(337,1162)[0],w:(420-255)*IK},
  spawn:IP(366,1120),
  npcs:[client(237,530,0),CLIENT,client(235,831,0),GEM,VICKY,LUCA,ALDO],svc:[]
};

/* ---------- vita nello studio: lavorano, si alzano, vanno al lavandino, al frigo, alla reception, chiacchierano ---------- */
const SN={H:[340,690],S:[415,455],Dn:[367,835],Ds:[367,878],A0:[205,872],A:[196,892],F:[392,888],R:[300,1000],P0:[392,995],P1:[436,955],P2:[436,1000],P3:[436,1045],G:[240,578],V:[395,610],L:[235,787]};
for(const k in SN)SN[k]=IP(SN[k][0],SN[k][1]);
const SADJ={};'H-G H-V H-L H-S H-Dn Dn-Ds Ds-A0 A0-A Ds-F Ds-R Ds-P0 P0-P1 P0-P2 P0-P3'.split(' ').forEach(e=>{const [a,b]=e.split('-');(SADJ[a]=SADJ[a]||[]).push(b);(SADJ[b]=SADJ[b]||[]).push(a);});
const STN={G:{a:-Math.PI/2,occ:GEM},V:{a:0,occ:VICKY},L:{a:Math.PI/2,occ:LUCA}};
function spath(a,b){const prev={[a]:null},q=[a];while(q.length){const n=q.shift();if(n===b)break;for(const m of SADJ[n])if(!(m in prev)){prev[m]=n;q.push(m);}}
  const r=[];for(let n=b;n!==a&&n!=null;n=prev[n])r.unshift(n);return r;}
const LINES={
  gem:["Oh amico! Non toccare la macchinetta, è carica.","Se qualcuno chiede, io oggi ho tatuato e basta. Tutto il giorno.","Hai visto qualcosa di strano in giro? Dopo me lo racconti… piano.","Questa linea deve venire dritta. Come le cose che diciamo noi."],
  luca:["Benvenuto al Podere! Qui l'unica cosa che punge è l'ago.","Vuoi un tatuaggio? Per te sconto amici: paghi doppio!","Tranquillo, il cliente non sente niente… quasi niente.","Io? Io non so niente di niente. Sono solo un tatuatore bellissimo.","Se vedi Aldo digli che il caffè oggi lo offre lui. L'ha promesso!"],
  vicky:["Ciao. Non guardare il disegno, è una sorpresa.","Shh… sto facendo le linee.","Certe cose si dicono solo a voce bassa.","Ti starebbe bene una maschera, sai? Così… per dire."],
  aldo:["Buongiorno! Hai appuntamento? No? Allora sei dei nostri.","Il telefono squilla sempre quando non ci sono io.","Io qui vedo tutto e non dico niente.","Ti faccio un caffè? Così parliamo… di tatuaggi, ovviamente."]};
const CHATS=[["Chi ha finito il nero un'altra volta?","Non io, giuro."],["Stanotte ci sei?","Shh. Qui si parla di tatuaggi."],["Hai visto chi girava in piazza ieri?","Visto. Dopo ne parliamo, non qui."],
  ["Il cliente delle cinque ha spostato.","Meglio. Abbiamo… altro da fare."],["Mi passi le cartucce?","Prendi, ma stavolta riportale!"],["Bella quella linea.","Dritta. Come noi."]];
const HUSH=["…","Ehm. Parlavamo di aghi.","Ciao! Niente, niente.","Tutto tranquillo, eh."];
function sGo(s,node,act,dur,with_){STN[s.home]&&STN[s.home].occ===s&&s.node===s.home&&(STN[s.home].occ=null);
  s.path=spath(s.node,node).map(k=>({x:SN[k][0],y:SN[k][1]}));s.dest=node;s.act=act;s.t=dur;s.with=with_||null;s.seated=false;s.chat=null;
  if(with_&&s.path.length){const p=s.path[s.path.length-1],dx=SN.H[0]-p.x,dy=SN.H[1]-p.y,L=Math.hypot(dx,dy)||1;p.x+=dx/L*11;p.y+=dy/L*11;}}
function sBub(s,t,d){s.bub=t;s.bubT=d||3.2;}
function sChat(s,p){s.chat={p,c:pick(CHATS),k:0,tt:0};p.talkTo=s;}
function studioReset(){const r=Math.random;for(const s of STAFF){s.node=s.home;s.x=SN[s.home][0];s.y=SN[s.home][1];s.path=[];s.act=s===ALDO?'reception':'lavoro';s.t=3+r()*12;s.cd=2+r()*4;s.bub=null;s.chat=null;}
  for(const k in STN)STN[k].occ=[GEM,VICKY,LUCA].find(s=>s.home===k);ALDO.seated=true;}
studioReset();
function studioNext(s){const r=Math.random(),R=(a,b)=>a+Math.random()*(b-a);
  if(s===ALDO){if(s.act==='tatua')return;
    if(s.act!=='reception')return sGo(s,'A','reception',R(15,28));
    const busy=[GEM,VICKY,LUCA].filter(o=>o.act==='lavoro'&&!o.path.length&&o.node===o.home);
    if(r<.45&&busy.length){const o=pick(busy);return sGo(s,o.home,'aiuto',R(5,8),o);}
    if(r<.6)return sGo(s,'F','frigo',R(3,5));s.t=R(10,20);return;}
  if(s.act!=='lavoro'){const st=STN[s.home];if(st.occ===ALDO){sGo(ALDO,'A','reception',R(15,25));sBub(ALDO,'Ecco, te l\'ho tenuta calda!');}st.occ=s;return sGo(s,s.home,'lavoro',R(14,28));}
  const mate=s===GEM?VICKY:s===VICKY?GEM:null;
  if(mate&&r<.1&&mate.act==='lavoro'&&!mate.path.length&&mate.node===mate.home){const h=s.home;s.home=mate.home;mate.home=h;STN[s.home].occ=s;STN[mate.home].occ=mate;
    sGo(s,s.home,'lavoro',R(14,28));sGo(mate,mate.home,'lavoro',R(14,28));STN[s.home].occ=s;STN[mate.home].occ=mate;sBub(s,'Scambiamo? Lì c\'è più luce.');return;}
  if(r<.3)return sGo(s,'S','lavandino',R(4,7));
  if(r<.48)return sGo(s,'F','frigo',R(3,5));
  if(r<.62&&ALDO.act==='reception'&&!ALDO.path.length)return sGo(s,'R','reception',R(5,8),ALDO);
  const others=[GEM,VICKY,LUCA].filter(o=>o!==s&&o.act==='lavoro'&&!o.path.length&&o.node===o.home);
  if(r<.82&&others.length){const o=pick(others);return sGo(s,o.home,'chiacchiera',R(5,8),o);}
  sGo(s,pick(['P1','P2','P3'].filter(k=>!STAFF.some(o=>o.dest===k&&o.act==='pausa'))),'pausa',R(14,22));
  if(ALDO.act==='reception'&&!ALDO.path.length&&Math.random()<.7){STN[s.home].occ=ALDO;sGo(ALDO,s.home,'tatua',999);}}
function studioUpdate(dt){if(dlgOpen)return;const mission=MISS.length&&(M1.step===1||M1.step===5);
  for(const s of STAFF){if(s.bubT>0&&(s.bubT-=dt)<=0)s.bub=null;s.cd-=dt;
    const pd=Math.hypot(player.x-s.x,player.y-s.y);
    if(s.path.length){const p=s.path[0],dx=p.x-s.x,dy=p.y-s.y,L=Math.hypot(dx,dy),v=32*dt;s.a=Math.atan2(dy,dx);s.walk+=dt*11;
      if(L<=v){s.x=p.x;s.y=p.y;s.path.shift();if(!s.path.length){s.node=s.dest;s.walk=0;
          if(s.act==='pausa'||(s===ALDO&&s.act==='reception'))s.seated=true;
          if(s.with&&(s.act==='chiacchiera'||s.act==='aiuto'||s.act==='reception'))sChat(s,s.with);}}
      else{s.x+=dx/L*v;s.y+=dy/L*v;}continue;}
    // fermo: guarda verso quello che fa, oppure verso il protagonista quando passa vicino
    const w=s.with||(s.talkTo&&s.talkTo.chat&&s.talkTo.chat.p===s?s.talkTo:null);let a=s.talkTo&&w===s.talkTo?Math.atan2(w.y-s.y,w.x-s.x):s.act==='lavoro'||s.act==='tatua'?STN[s.node].a+Math.sin(time*1.7+s.x)*.18:s.act==='pausa'?Math.PI:s===ALDO&&s.act==='reception'?Math.PI/4:w?Math.atan2(w.y-s.y,w.x-s.x):0;
    if(pd<40&&!(s.act==='lavoro'&&pd>26))a=Math.atan2(player.y-s.y,player.x-s.x);s.a=a;
    if(s.chat){const c=s.chat;c.tt-=dt;
      if(pd<40||Math.hypot(player.x-c.p.x,player.y-c.p.y)<40){if(!c.hushed){c.hushed=1;sBub(s,pick(HUSH),2.5);c.p.a=Math.atan2(player.y-c.p.y,player.x-c.p.x);}}
      else if(c.tt<=0&&c.k<2){sBub(c.k?c.p:s,c.c[c.k],2.6);c.k++;c.tt=2.8;}}
    else if(pd<38&&s.cd<=0&&!s.bub&&!(s===GEM&&mission)){sBub(s,pick(LINES[s.id]),3.6);s.cd=12;}
    if((s.t-=dt)<=0)studioNext(s);}}
function drawBubbles(){ctx.font='600 5.5px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const s of STAFF){if(!s.bub)continue;const w=ctx.measureText(s.bub).width+8,x=clamp(s.x,w/2+2,INT.w-w/2-2),y=s.y-24;
    ctx.globalAlpha=Math.min(1,s.bubT*3);ctx.fillStyle='rgba(250,247,240,.95)';rrc(x-w/2,y-6,w,12,4);ctx.beginPath();ctx.moveTo(s.x-3,y+5);ctx.lineTo(s.x+3,y+5);ctx.lineTo(s.x,y+10);ctx.fill();
    ctx.fillStyle='#1b1b1e';ctx.fillText(s.bub,x,y+.5);ctx.globalAlpha=1;}}

/* ---------- interni generati per i locali reali ---------- */
const BARTENDER=()=>({skin:(Math.random()*5)|0,hair:(Math.random()*6)|0,style:(Math.random()*5)|0,width:1,shirtHex:pick(['#f2f0ea','#1d1d1f','#7a1f1f']),pants:0});
function rnd(seed){let s=seed*9301+49297;return()=>((s=(s*9301+49297)%233280)/233280);}
/* ---------- porte in mappa ---------- */
function enterable(p){return !!p.custom||p.c===0||p.c===1||p.c===2||(p.c===4&&/farmac/i.test(p.n));}
function nearestRoadPoint(x,y){let best=null,bd=420*420;
  for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)for(const f of grid[gi(Math.floor(x/CS)+ox,Math.floor(y/CS)+oy)]){if(f.L!==2||f.pr===0)continue;const p=f.p;
    for(let i=2;i<p.length;i+=2){const ax=p[i-2],ay=p[i-1],dx=p[i]-ax,dy=p[i+1]-ay,L=dx*dx+dy*dy||1;let t=((x-ax)*dx+(y-ay)*dy)/L;t=clamp(t,0,1);
      const qx=ax+t*dx,qy=ay+t*dy,d=(qx-x)**2+(qy-y)**2;if(d<bd){bd=d;best=[qx,qy];}}}return best;}
function doorOf(p){if(p.door!==undefined)return p.door;const r=nearestRoadPoint(p.x,p.y);if(!r){p.door=null;return null;}
  const dx=r[0]-p.x,dy=r[1]-p.y,L=Math.hypot(dx,dy)||1;let x=p.x,y=p.y;
  for(let s=0;s<L;s+=6){x=p.x+dx/L*s;y=p.y+dy/L*s;if(!solidAt(x,y)&&!solidAt(x+dx/L*8,y+dy/L*8))break;}
  p.door={x,y,a:Math.atan2(dy,dx)};return p.door;}
function nearDoor(){if(INT||player.inCar)return null;
  if(Math.hypot(player.x-STUDIO.x,player.y-STUDIO.y)<34)return{kind:'studio'};
  for(const p of POIS){if(!enterable(p)||Math.abs(p.x-player.x)>500||Math.abs(p.y-player.y)>500)continue;const d=doorOf(p);
    if(d&&Math.hypot(player.x-d.x,player.y-d.y)<30)return{kind:'poi',p};}
  return null;}
function enterDoor(d){if(d.kind==='studio')return enterInterior(STUDIO_INT,{x:STUDIO.x,y:STUDIO.y});
  const p=d.p;if(!p.int)p.int=makeShopInterior(p);enterInterior(p.int,{x:p.door.x,y:p.door.y});}
const DCOL=['#c0392b','#e67e22','#2c5aa0','#888','#2f9e57'];
function drawDoors(vis){if(cam.z<0.35)return;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const p of POIS){if(!enterable(p)||Math.abs(p.x-cam.x)>1400||Math.abs(p.y-cam.y)>1400)continue;const d=doorOf(p);if(!d||!vis(d))continue;
    ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a+Math.PI/2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-9,-3,18,8);ctx.fillStyle='#4a3424';ctx.fillRect(-8,-4,16,7);
    ctx.fillStyle=DCOL[p.c]||'#555';ctx.fillRect(-11,-9,22,5);ctx.fillStyle='rgba(255,255,255,.55)';for(let k=-9;k<10;k+=4)ctx.fillRect(k,-9,2,5);ctx.restore();
    if(Math.hypot(d.x-player.x,d.y-player.y)<260){ctx.font='700 9px Rubik, sans-serif';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(p.n,d.x,d.y-16);ctx.fillStyle='#fff';ctx.fillText(p.n,d.x,d.y-16);}}}

/* ---------- servizi dentro i locali ---------- */
function nearService(){if(!INT)return null;for(const s of INT.svc)if(Math.hypot(player.x-s.x,player.y-s.y)<26)return s;return null;}
function useService(s){if(s.job){startJob(s);return;}const it=s.items[s.k=(s.k===undefined?0:(s.k+1)%s.items.length)];
  if((player.money||0)<it.p){banner('Non bastano i soldi',it.n+' costa '+it.p.toFixed(2).replace('.',',')+' €',1800);sfx('hurt');return;}
  if(it.item){giveMoney(-it.p,it.n);addItem(it.item);sfx('pick');banner(it.n,'Messo nello zaino',1400);return;}
  if(it.look){giveMoney(-it.p,it.n);const L=player.look;if(it.look==='shirt')L.shirt=(L.shirt+1+((Math.random()*(CLOTHES.length-1))|0))%CLOTHES.length;
    if(it.look==='pants')L.pants=(L.pants+1+((Math.random()*(PANTS.length-1))|0))%PANTS.length;if(it.look==='hair'){delete L.hs;L.style=(L.style+1+((Math.random()*(HAIRSTYLES.length-1))|0))%HAIRSTYLES.length;}lookChanged(L);
    sfx('pick');banner('Look nuovo',it.n,1400);writeSave();return;}
  if(player.hp>=100&&it.hp<100){banner('Sei già in forma','Torna quando ti serve',1500);return;}
  giveMoney(-it.p,it.n);player.hp=Math.min(100,player.hp+it.hp);sfx('pick');}

/* ---------- entrata, uscita, aggiornamento ---------- */
// dentro il rettangolo di un'auto (pad = margine)
function inCarRect(c,x,y,pad){const m=MODELS[c.model]||MODELS.panda,dx=x-c.x,dy=y-c.y,ca=Math.cos(c.a),sa=Math.sin(c.a);return Math.abs(dx*ca+dy*sa)<m[0]/2+pad&&Math.abs(-dx*sa+dy*ca)<m[1]/2+pad;}
// punto di comparsa sicuro dentro un interno (ingresso, risveglio, ascensore): il punto libero più vicino da cui si arriva a piedi
// all'uscita (ricerca su una griglia di 6 px partendo dalla porta). Le stanze senza porta (piani dell'ospedale) cercano solo un punto libero
function intSafeSpot(x,y,r=10){const I=INT,g=6,nx=Math.ceil(I.w/g),ny=Math.ceil(I.h/g)+1,seen=new Uint8Array(nx*ny),q=[],ok=(i,j)=>intFree(i*g+g/2,j*g+g/2,r);
  if(!I.garage&&I.door&&I.door.w>0)for(let i=0;i<nx;i++)if(ok(i,ny-1)){seen[(ny-1)*nx+i]=1;q.push((ny-1)*nx+i);}
  if(!q.length){if(intFree(x,y,r))return{x,y};for(let d=6;d<400;d+=6)for(let a=0;a<6.283;a+=.3){const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(intFree(px,py,r))return{x:px,y:py};}return{x,y};}
  let best=q[0],bd=1e18;for(let h=0;h<q.length;h++){const c=q[h],i=c%nx,j=(c/nx)|0,cx=i*g+g/2,cy=j*g+g/2,d=(cx-x)**2+(cy-y)**2;if(d<bd){bd=d;best=c;}
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=ny)continue;const k=b*nx+a;if(!seen[k]&&ok(a,b)){seen[k]=1;q.push(k);}}}
  if(intFree(x,y,r)&&bd<g*g)return{x,y};return{x:(best%nx)*g+g/2,y:((best/nx)|0)*g+g/2};}
function intFree(x,y,r,forCar){const I=INT;if(x-r<0||x+r>I.w||y-r<0)return false;
  if(I.cars)for(const c of I.cars)if(c!==player.inCar&&inCarRect(c,x,y,forCar?1:r))return false;
  if(y+r>I.h){const d=I.door;if(!(x-r>d.x-d.w/2&&x+r<d.x+d.w/2))return false;}
  for(const s of I.solids){const q=s.r;if(x+r>q[0]&&x-r<q[0]+q[2]&&y+r>q[1]&&y-r<q[1]+q[3])return false;}
  for(const w of I.walls){if(x+r>w[0]&&x-r<w[0]+w[2]&&y+r>w[1]&&y-r<w[1]+w[3])return false;}
  if(!forCar)for(const n of I.npcs)if(!n.seated&&Math.hypot(x-n.x,y-n.y)<r+6)return false;
  return true;}
function enterInterior(I,outPos){if(player.inCar)return;intReturn=outPos;INT=I;{const p=intSafeSpot(I.spawn[0],I.spawn[1]);player.x=p.x;player.y=p.y;}player.a=-Math.PI/2;
  cam.x=player.x;cam.y=player.y;document.body.classList.add('inside');sfx('door');showDistrict(I.name);
  if(I.talk&&!I.talked){I.talked=true;setTimeout(()=>say(I.talk),500);}}
function exitInterior(){const wasG=INT&&INT.garage;INT=null;document.body.classList.remove('inside','svc','garage');
  if(wasG&&player.inCar){const c=player.inCar;c.x=intReturn.x;c.y=intReturn.y;c.a=intReturn.a;c.vx=Math.cos(c.a)*60;c.vy=Math.sin(c.a)*60;c.lv=-1;c.br=null;cars.push(c);
    player.x=c.x;player.y=c.y;player.a=c.a;cam.x=c.x;cam.y=c.y;showDistrict(curDistrict=districtAt(player.x,player.y));return;}
  const p=freeSpotNear(intReturn.x,intReturn.y);player.x=p.x;player.y=p.y;player.a=wasG?intReturn.a:Math.PI/2;cam.x=player.x;cam.y=player.y;sfx('door');
  showDistrict(curDistrict=districtAt(player.x,player.y));}
function updateInterior(dt){
  time+=dt;if(player.inCar){const c=player.inCar;stepCar(c,playerCarInput(c),dt);player.x=c.x;player.y=c.y;player.a=c.a;}else stepFoot(dt);storyUpdate(dt);if(!INT)return;
  if(INT===STUDIO_INT)studioUpdate(dt);
  else for(const n of INT.npcs)if(!n.seated&&!n.route&&Math.hypot(player.x-n.x,player.y-n.y)<90)n.a=Math.atan2(player.y-n.y,player.x-n.x);
  document.body.classList.toggle('svc',!!nearService());
  checkStairs();
  if(INT.door.w>0&&player.y>INT.h+4)return exitInterior();
  if(INT.garage){const tg=player.inCar||player,k=Math.min(1,dt*4.5),zt=baseZ*userZoom*(player.inCar?1.1:1.6);
    cam.x+=(tg.x-cam.x)*k;cam.y+=(tg.y-cam.y)*k;cam.z+=(zt-cam.z)*Math.min(1,dt*2);return;}
  // la camera segue sempre il personaggio: stanza più piccola dello schermo → centrata sulla stanza, più grande → segue fermandosi ai bordi.
  // Appena entrati (o dopo un salto) parte già al suo posto
  intCam(dt);}
function intCam(dt){const fitZ=Math.min(W/(INT.w+60),H/170)*userZoom,snap=camInt!==INT||time-camT>.5;camInt=INT;camT=time;
  if(snap)cam.z=fitZ;else cam.z+=(fitZ-cam.z)*Math.min(1,dt*4);
  const k=snap?1:Math.min(1,dt*4.5);cam.x+=(intCamAxis(player.x,INT.w,W,-30,30)-cam.x)*k;cam.y+=(intCamAxis(player.y,INT.h,H,-30,40)-cam.y)*k;}
let camInt=null,camT=0;
function intCamAxis(p,len,scr,m0,m1){const h=scr/(2*cam.z),lo=h+m0,hi=len-h+m1;return lo>=hi?(m0+len+m1)/2:clamp(p,lo,hi);}

function renderInterior(){if(camInt!==INT&&!INT.garage)intCam(0);const I=INT,z=cam.z,s=DPR*z;
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0d0e10';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.setTransform(s,0,0,s,cv.width/2-s*cam.x,cv.height/2-s*cam.y);
  const d=I.door;if(I.img){ctx.imageSmoothingEnabled=true;ctx.drawImage(I.img,-IPAD,-IPAD,I.w+2*IPAD,I.h+2*IPAD);}// interni generati: tutto già disegnato (interni.js)
  else{
  for(const f of I.floors){const [x,y,w,h]=f.r;ctx.fillStyle=f.c;ctx.fillRect(x,y,w,h);
    if(f.check){ctx.fillStyle=f.check;for(let gx=0,i=0;gx<w;gx+=f.tile,i++)for(let gy=0,j=0;gy<h;gy+=f.tile,j++)if((i+j)%2)ctx.fillRect(x+gx,y+gy,Math.min(f.tile,w-gx),Math.min(f.tile,h-gy));}
    if(f.tile){ctx.strokeStyle='rgba(0,0,0,.08)';ctx.lineWidth=.6;for(let gx=x;gx<x+w;gx+=f.tile){ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx,y+h);ctx.stroke();}
      for(let gy=y;gy<y+h;gy+=f.tile){ctx.beginPath();ctx.moveTo(x,gy);ctx.lineTo(x+w,gy);ctx.stroke();}}
    if(f.wood){for(let gy=y,i=0;gy<y+h;gy+=7,i++){ctx.fillStyle=i%2?'rgba(0,0,0,.08)':'rgba(255,255,255,.04)';ctx.fillRect(x,gy,w,7);
      ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(x+((i*37)%w),gy,1,7);}}}
  if(d.w>0){ctx.fillStyle='#3a2a20';ctx.fillRect(d.x-22,I.h-14,44,12);}
  const lg=ctx.createLinearGradient(0,I.h,0,I.h-60);lg.addColorStop(0,'rgba(255,240,200,.18)');lg.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=lg;ctx.fillRect(d.x-d.w/2,I.h-60,d.w,60);
  if(I.studio){const [wx,wy]=IP(205,300),[sx,sy]=IP(290,300);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(wx+4,wy+8,5,7,0,0,6.283);ctx.fill();ctx.strokeStyle='#aab';ctx.lineWidth=.8;ctx.stroke();
    ctx.fillRect(sx-6,sy,14,9);ctx.strokeRect(sx-6,sy,14,9);}
  for(const o of I.solids){const [x,y,w,h]=o.r;if(o.k==='wc')continue;
    if(o.k==='lavandino'){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x+2,y+3,w,h);ctx.fillStyle='#eef0f2';rrc(x,y,w,h,2);ctx.fillStyle='#c9d3da';rrc(x+2,y+3,w-5,h-6,3);ctx.fillStyle='#8a9198';ctx.fillRect(x+w-3,y+h/2-1,3,2);continue;}
    if(o.k!=='reception'&&o.k!=='tavolo'&&o.k!=='vuoto'&&o.k!=='scale'&&o.k!=='stender'&&o.k!=='poltrona'){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x+2,y+3,w,h);}
    if(o.k==='lettino'){ctx.fillStyle='#1c1c20';rrc(x,y,w,h,4);ctx.fillStyle='#2e2e35';rrc(x+2,y+2,w-4,h-4,3);ctx.fillStyle='#eae6dc';const hz=w>h;ctx.fillRect(x+3,y+3,hz?9:w-6,hz?h-6:9);}
    else if(o.k==='carrello'){ctx.fillStyle='#b9bec6';rrc(x,y,w,h,2);ctx.fillStyle='#e8473b';ctx.fillRect(x+w/2-2,y+h/2-2,4,4);ctx.fillStyle='#222';ctx.fillRect(x+2,y+2,3,3);}
    else if(o.k==='reception'){// bancone a virgola: il lato curvo guarda i clienti e l'ingresso
      const cx=x+4,cy=y+4,R1=Math.min(w,h)*0.95,R0=R1-15;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(cx+2,cy+3,R1,-0.25,Math.PI/2+0.25);ctx.arc(cx+2,cy+3,R0,Math.PI/2+0.25,-0.25,true);ctx.closePath();ctx.fill();
      ctx.fillStyle='#2a2522';ctx.beginPath();ctx.arc(cx,cy,R1,-0.25,Math.PI/2+0.25);ctx.arc(cx,cy,R0,Math.PI/2+0.25,-0.25,true);ctx.closePath();ctx.fill();
      ctx.strokeStyle='#5a4a3c';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,R1-3,-0.2,Math.PI/2+0.2);ctx.stroke();ctx.fillStyle='#f2b632';ctx.fillRect(cx+R0*0.55,cy+R0*0.55,6,4);}
    else if(o.k==='cucina'){ctx.fillStyle='#8f949b';rrc(x,y,w,h,2);ctx.fillStyle='#5a3b2a';ctx.beginPath();ctx.arc(x+14,y+10,9,0,6.283);ctx.fill();
      ctx.fillStyle='rgba(255,140,40,'+(0.55+0.25*Math.sin(time*7))+')';ctx.beginPath();ctx.arc(x+14,y+12,4,0,6.283);ctx.fill();ctx.fillStyle='#d9dde2';ctx.fillRect(x+28,y+3,20,12);}
    else if(o.k==='scale'){ctx.fillStyle='#9a8a74';ctx.fillRect(x,y,w,h);ctx.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<h;k+=6)ctx.fillRect(x,y+k,w,2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x-2,y,2,h);}
    else if(o.k==='vuoto'&&false){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#5a4030';ctx.lineWidth=2.5;ctx.strokeRect(x+1,y+1,w-2,h-2);
      ctx.fillStyle='rgba(255,255,255,.35)';ctx.font='600 6px Rubik, sans-serif';ctx.textAlign='center';ctx.fillText('sotto: la pizzeria',x+w/2,y+h/2);}
    else if(o.k==='divano'){ctx.fillStyle=o.c;rrc(x,y,w,h,5);ctx.fillStyle='#3a3a42';for(let k=0;k<3;k++)rrc(x+3,y+4+k*(h-8)/3,w-10,(h-8)/3-2,3);ctx.fillStyle='#1f1f24';ctx.fillRect(x+w-7,y+2,5,h-4);}
    else if(o.k==='teca'){ctx.fillStyle='rgba(159,211,230,.55)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#dff3fb';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);ctx.fillStyle='#f2b632';ctx.fillRect(x+3,y+4,3,3);ctx.fillStyle='#c0392b';ctx.fillRect(x+8,y+7,3,3);}
    else if(o.k==='libri'){ctx.fillStyle=o.c;ctx.fillRect(x,y,w,h);const cs=['#b8312f','#2c5aa0','#e0a526','#2f7d4f','#ddd'];for(let k=0;k*4<h-2;k++){ctx.fillStyle=cs[k%5];ctx.fillRect(x+2,y+1+k*4,w-4,3);}}
    else if(o.k==='banco'){ctx.fillStyle='#4a3020';rrc(x,y,w,h,2);ctx.fillStyle='#8a6a48';ctx.fillRect(x+2,y+2,w-4,h-4);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x+2,y+2,w-4,2);
      if(w<h){ctx.fillStyle='#c9ccd2';ctx.fillRect(x+4,y+10,w-8,10);ctx.fillStyle='#222';ctx.fillRect(x+6,y+12,4,4);}}
    else if(o.k==='bottiglie'||o.k==='scaffale'){ctx.fillStyle='#5a4636';ctx.fillRect(x,y,w,h);const cs=o.k==='bottiglie'?['#2f7d4f','#7a1f1f','#e0a526','#c9ccd2','#3a2a1e']:['#e8473b','#2c5aa0','#f2b632','#2f9e57','#eee','#8e44ad'];
      const hz=w>h,n=Math.floor((hz?w:h)/4);for(let k=0;k<n;k++){ctx.fillStyle=cs[(k*7+(x|0))%cs.length];if(hz)ctx.fillRect(x+1+k*4,y+2,3,h-4);else ctx.fillRect(x+2,y+1+k*4,w-4,3);}}
    else if(o.k==='tavolo'){ctx.fillStyle='rgba(0,0,0,.3)';if(o.sq)ctx.fillRect(x+2,y+3,w,h);else{ctx.beginPath();ctx.arc(x+w/2+2,y+h/2+3,w/2,0,6.283);ctx.fill();}
      ctx.fillStyle='#d9d2c4';if(o.sq){rrc(x,y,w,h,2);ctx.fillStyle='#b03a2e';ctx.fillRect(x+3,y+3,w-6,h-6);ctx.fillStyle='#f2efe6';ctx.fillRect(x+6,y+6,w-12,h-12);}
      else{ctx.beginPath();ctx.arc(x+w/2,y+h/2,w/2,0,6.283);ctx.fill();ctx.fillStyle='#5a4a3c';ctx.beginPath();ctx.arc(x+w/2,y+h/2,2.5,0,6.283);ctx.fill();}}
    else if(!drawFurniture(o)){ctx.fillStyle=o.c||'#777';rrc(x,y,w,h,2);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(x+1,y+1,w-2,2);}}
  }
  drawInteriorExtras(I);if(I.garage)drawGarage(I);ospDrawInt(I);demoDrawInt();
  if(!I.img){
  for(const c of I.chairs){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(c[0]+1.5,c[1]+2,5,0,6.283);ctx.fill();ctx.fillStyle='#d6d1c4';ctx.beginPath();ctx.arc(c[0],c[1],5,0,6.283);ctx.fill();}
  ctx.fillStyle='#e7e2d6';for(const w of I.walls)ctx.fillRect(w[0],w[1],w[2],w[3]);
  ctx.strokeStyle='#e7e2d6';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,I.h);ctx.lineTo(0,0);ctx.lineTo(I.w,0);ctx.lineTo(I.w,I.h);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,I.h);ctx.lineTo(d.x-d.w/2,I.h);ctx.moveTo(d.x+d.w/2,I.h);ctx.lineTo(I.w,I.h);ctx.stroke();
  if(d.w===0){ctx.beginPath();ctx.moveTo(0,I.h);ctx.lineTo(I.w,I.h);ctx.stroke();}
  if(I.studio){const [ax]=IP(360,0),[bx]=IP(410,0);ctx.strokeStyle='#9fd3e6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ax,0);ctx.lineTo(bx,0);ctx.stroke();}
  ctx.strokeStyle='#9fd3e6';ctx.beginPath();ctx.moveTo(d.x-d.w/2,I.h);ctx.lineTo(d.x+d.w/2,I.h);ctx.lineWidth=2;ctx.stroke();
  }
  if(I.decor)for(const o of I.decor){if(o.k==='porta'){ctx.fillStyle='#6b4a33';ctx.fillRect(o.x,o.y,4,16);ctx.font='600 5px Rubik, sans-serif';ctx.fillStyle='rgba(255,255,255,.7)';ctx.textAlign='left';ctx.fillText(o.l,o.x+6,o.y+9);}}
  pBudget=5;
  for(const n of I.npcs){ctx.save();ctx.translate(n.x,n.y);ctx.rotate(n.a||0);const L=n.act==='lavoro'&&n.look.workGloves?(n.wl||(n.wl=Object.assign({},n.look,{gloves:n.look.workGloves}))):n.look;
    drawPerson(ctx,L,{walk:n.path&&n.path.length?n.walk:0,lying:n.lying,sit:n.seated&&!n.lying&&n!==ALDO,a:n.a||0});ctx.restore();
    if(n.name){ctx.font='700 7px Rubik, sans-serif';ctx.textAlign='center';ctx.lineWidth=2;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(n.name,n.x,n.y-13);ctx.fillStyle='#f2b632';ctx.fillText(n.name,n.x,n.y-13);}}
  if(I.cars)for(const c of I.cars)drawCar(c);
  if(player.inCar)drawCar(player.inCar);else{ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.a);drawPerson(ctx,player.look,{walk:player.walk,atk:player.atk,weapon:player.weapon,a:player.a});ctx.restore();}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 5px Rubik, sans-serif';ctx.lineJoin='round';
  for(const o of I.solids){if(!o.l)continue;const [x,y,w,h]=o.r;ctx.lineWidth=1.6;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(o.l,x+w/2,y+h/2);ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillText(o.l,x+w/2,y+h/2);}
  for(const sv of I.svc){const near=Math.hypot(player.x-sv.x,player.y-sv.y)<26;ctx.strokeStyle=near?'rgba(123,227,143,.9)':'rgba(123,227,143,.35)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(sv.x,sv.y,9,0,6.283);ctx.stroke();
    if(near){const it=sv.items[sv.k===undefined?0:(sv.k+1)%sv.items.length];ctx.font='700 6px Rubik, sans-serif';ctx.lineWidth=2;ctx.strokeStyle='rgba(0,0,0,.8)';
      const t=it.p?it.n+' · '+it.p.toFixed(2).replace('.',',')+' €':it.n;ctx.strokeText(t,sv.x,sv.y-14);ctx.fillStyle='#7be38f';ctx.fillText(t,sv.x,sv.y-14);}}
  if(I.studio){drawBubbles();
    if(MISS.length&&(M1.step===1||M1.step===5)){const r=13+2*Math.sin(time*4);ctx.strokeStyle='rgba(255,74,61,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(GEM.x,GEM.y,r,0,6.283);ctx.stroke();}}
  ospDrawIntTop(I);
  if(d.w>0){ctx.font='600 6px Rubik, sans-serif';ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillText('↓ uscita',d.x,I.h-6);}
  ctx.setTransform(DPR,0,0,DPR,0,0);if(hurtT>0){ctx.fillStyle=`rgba(200,0,0,${hurtT*1.2})`;ctx.fillRect(0,0,W,H);}
}
function rrc(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill();}


/* ---------- parcheggio sotterraneo di piazza Cantareddu (scala del mondo: 10 unità = 1 m) ----------
   Si entra dalla rampa in fondo alla strada che finisce sotto la piazza (angolo in alto a sinistra, accanto a Canalis Sport),
   a piedi o in macchina. Dentro: anello di corsie, stalli lungo i muri e due file al centro con i pilastri. */
const GARAGE={name:'Parcheggio Cantareddu',garage:true,w:520,h:380,floors:[{r:[0,0,520,380],c:'#56575c'}],walls:[],solids:[],chairs:[],npcs:[],svc:[],cars:[],
  door:{x:60,w:64},spawn:[60,350],stalls:[]};
{const G=GARAGE,S=(x,y,a)=>G.stalls.push({x,y,a});
  for(let x=143;x<505;x+=26)S(x,26,-Math.PI/2);// lungo il muro in alto
  for(let x=143;x<430;x+=26){S(x,176,Math.PI/2);S(x,228,-Math.PI/2);}// doppia fila al centro
  for(let x=183;x<505;x+=26)S(x,354,Math.PI/2);// lungo il muro in basso
  for(let x=130;x<=430;x+=78)G.solids.push({r:[x-4,198,8,8],k:'pilastro',c:'#8d8a84'});
  for(const [x,y] of [[130,56],[300,56],[470,56],[514,200],[300,324],[470,324]])G.solids.push({r:[x-4,y-4,8,8],k:'pilastro',c:'#8d8a84'});
  const R=rnd(173);for(const s of G.stalls)if(R()<.55){const c=makeCar(s.x,s.y,s.a,null);c.model=pick(['panda','berlina','panda','pickup','berlina']);G.cars.push(c);}}
function drawGarage(I){ctx.strokeStyle='rgba(240,240,235,.55)';ctx.lineWidth=1.2;ctx.beginPath();
  for(const s of I.stalls){const up=s.a<0,y0=s.y-26,y1=s.y+26;ctx.moveTo(s.x-13,y0);ctx.lineTo(s.x-13,y1);ctx.moveTo(s.x+13,y0);ctx.lineTo(s.x+13,y1);}ctx.stroke();
  ctx.fillStyle='rgba(240,200,60,.5)';for(const [x,y,a] of [[300,100,0],[300,292,Math.PI],[64,200,-Math.PI/2],[478,200,Math.PI/2]]){ctx.save();ctx.translate(x,y);ctx.rotate(a);
    ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-2,-6);ctx.lineTo(-2,-2.5);ctx.lineTo(-12,-2.5);ctx.lineTo(-12,2.5);ctx.lineTo(-2,2.5);ctx.lineTo(-2,6);ctx.closePath();ctx.fill();ctx.restore();}
  // rampa d'uscita verso la luce
  const d=I.door,lg=ctx.createLinearGradient(0,I.h,0,I.h-70);lg.addColorStop(0,'rgba(255,240,200,.35)');lg.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=lg;ctx.fillRect(d.x-d.w/2,I.h-70,d.w,70);
  ctx.fillStyle='#e8c13a';for(let x=d.x-d.w/2;x<d.x+d.w/2;x+=12)ctx.fillRect(x,I.h-6,6,4);
  // luci al soffitto
  for(let x=60;x<520;x+=120)for(const y of[100,290]){const g=ctx.createRadialGradient(x,y,2,x,y,60);g.addColorStop(0,'rgba(255,250,220,.16)');g.addColorStop(1,'rgba(255,250,220,0)');ctx.fillStyle=g;ctx.fillRect(x-60,y-60,120,120);}
  ctx.font='900 30px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(60,120,220,.35)';ctx.fillText('P',64,120);
  ctx.font='700 9px Rubik, sans-serif';ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillText('↓ USCITA',d.x,I.h-18);}
function enterGarage(E){const G=GARAGE,c=player.inCar;intReturn={x:E.ox,y:E.oy,a:E.oa};INT=G;
  if(c){const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);c.x=G.door.x;c.y=G.h-34;c.a=-Math.PI/2;c.vx=0;c.vy=-60;c.lv=-1;c.br=null;player.x=c.x;player.y=c.y;}
  else{player.x=G.spawn[0];player.y=G.spawn[1];player.a=-Math.PI/2;}
  cam.x=player.x;cam.y=player.y;document.body.classList.add('inside','garage');sfx('door');showDistrict(G.name);}