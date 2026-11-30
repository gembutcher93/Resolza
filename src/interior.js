/* =====================================================================
   INTERNI – studio Podere 173 dalla planimetria (piazzetta F. I. Mannu 4)
   + bar, ristoranti, negozi e farmacie generati dai punti reali della mappa.
   Coordinate interne: 1 metro ≈ 25 unità.
   ===================================================================== */
const IK=0.388,IP=(x,y)=>[(x-178)*IK,(y-275)*IK],IR=(x0,y0,x1,y1)=>{const a=IP(x0,y0),b=IP(x1,y1);return[a[0],a[1],b[0]-a[0],b[1]-a[1]];};
// Gem al lavoro sulla postazione 6b, con un cliente sul lettino
const GEM={x:IP(395,610)[0],y:IP(395,610)[1],a:0,walk:0,look:{skin:1,hair:0,style:3,width:1.1,shirtHex:'#141414',pants:0},name:'Gem'};
const CLIENT={x:IP(442,606)[0],y:IP(442,606)[1],a:Math.PI/2,look:{skin:2,hair:2,style:2,width:1,shirtHex:'#7a8fa3',pants:1}};
const STUDIO_INT={
  name:'Studio Podere 173',studio:true,w:(460-178)*IK,h:(1162-275)*IK,
  floors:[
    {r:IR(178,275,460,852),c:'#c9c6bf',tile:14},                 // laboratorio
    {r:IR(178,862,460,1162),c:'#6b4a33',wood:true},              // sala d'attesa
    {r:IR(178,275,332,462),c:'#e4e7ea',tile:8}],                 // bagno e antibagno
  walls:[IR(178,456,332,464),IR(326,275,334,400),IR(178,384,250,390),IR(178,848,332,862),IR(402,848,460,862)],
  solids:[
    {r:IR(178,275,332,462),k:'bagno'},
    {r:IR(428,318,460,428),k:'madia',c:'#8a6a48',l:'Madia'},
    {r:IR(178,508,296,552),k:'lettino',l:'Postazione Gem'},
    {r:IR(424,546,460,670),k:'lettino',l:'Postazione Gem'},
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
  npcs:[CLIENT,GEM],svc:[]
};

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
    if(it.look==='pants')L.pants=(L.pants+1+((Math.random()*(PANTS.length-1))|0))%PANTS.length;if(it.look==='hair')L.style=(L.style+1+((Math.random()*(HAIRSTYLES.length-1))|0))%HAIRSTYLES.length;
    sfx('pick');banner('Look nuovo',it.n,1400);writeSave();return;}
  if(player.hp>=100&&it.hp<100){banner('Sei già in forma','Torna quando ti serve',1500);return;}
  giveMoney(-it.p,it.n);player.hp=Math.min(100,player.hp+it.hp);sfx('pick');}

/* ---------- entrata, uscita, aggiornamento ---------- */
function intFree(x,y,r){const I=INT;if(x-r<0||x+r>I.w||y-r<0)return false;
  if(y+r>I.h){const d=I.door;if(!(x-r>d.x-d.w/2&&x+r<d.x+d.w/2))return false;}
  for(const s of I.solids){const q=s.r;if(x+r>q[0]&&x-r<q[0]+q[2]&&y+r>q[1]&&y-r<q[1]+q[3])return false;}
  for(const w of I.walls){if(x+r>w[0]&&x-r<w[0]+w[2]&&y+r>w[1]&&y-r<w[1]+w[3])return false;}
  for(const n of I.npcs)if(!n.seated&&Math.hypot(x-n.x,y-n.y)<r+6)return false;
  return true;}
function enterInterior(I,outPos){if(player.inCar)return;intReturn=outPos;INT=I;player.x=I.spawn[0];player.y=I.spawn[1];player.a=-Math.PI/2;
  cam.x=player.x;cam.y=player.y;document.body.classList.add('inside');sfx('door');showDistrict(I.name);
  if(I.talk&&!I.talked){I.talked=true;setTimeout(()=>say(I.talk),500);}}
function exitInterior(){INT=null;document.body.classList.remove('inside','svc');const p=freeSpotNear(intReturn.x,intReturn.y);player.x=p.x;player.y=p.y;player.a=Math.PI/2;cam.x=player.x;cam.y=player.y;sfx('door');
  showDistrict(curDistrict=districtAt(player.x,player.y));}
function updateInterior(dt){
  time+=dt;stepFoot(dt);storyUpdate(dt);
  for(const n of INT.npcs){if(n===GEM){GEM.a=Math.hypot(player.x-GEM.x,player.y-GEM.y)<60?Math.atan2(player.y-GEM.y,player.x-GEM.x):Math.PI*0.05;}
    else if(!n.seated&&n!==CLIENT&&Math.hypot(player.x-n.x,player.y-n.y)<90)n.a=Math.atan2(player.y-n.y,player.x-n.x);}
  document.body.classList.toggle('svc',!!nearService());
  checkStairs();
  if(INT.door.w>0&&player.y>INT.h+4)return exitInterior();
  const fitZ=Math.min(W/(INT.w+60),H/170)*userZoom;cam.z+=(fitZ-cam.z)*Math.min(1,dt*4);
  cam.x+=(INT.w/2-cam.x)*Math.min(1,dt*5);cam.y+=(clamp(player.y,H/(2*cam.z)-30,INT.h-H/(2*cam.z)+40)-cam.y)*Math.min(1,dt*5);}

function renderInterior(){const I=INT,z=cam.z,s=DPR*z;
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0d0e10';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.setTransform(s,0,0,s,cv.width/2-s*cam.x,cv.height/2-s*cam.y);
  for(const f of I.floors){const [x,y,w,h]=f.r;ctx.fillStyle=f.c;ctx.fillRect(x,y,w,h);
    if(f.check){ctx.fillStyle=f.check;for(let gx=0,i=0;gx<w;gx+=f.tile,i++)for(let gy=0,j=0;gy<h;gy+=f.tile,j++)if((i+j)%2)ctx.fillRect(x+gx,y+gy,Math.min(f.tile,w-gx),Math.min(f.tile,h-gy));}
    if(f.tile){ctx.strokeStyle='rgba(0,0,0,.08)';ctx.lineWidth=.6;for(let gx=x;gx<x+w;gx+=f.tile){ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx,y+h);ctx.stroke();}
      for(let gy=y;gy<y+h;gy+=f.tile){ctx.beginPath();ctx.moveTo(x,gy);ctx.lineTo(x+w,gy);ctx.stroke();}}
    if(f.wood){for(let gy=y,i=0;gy<y+h;gy+=7,i++){ctx.fillStyle=i%2?'rgba(0,0,0,.08)':'rgba(255,255,255,.04)';ctx.fillRect(x,gy,w,7);
      ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(x+((i*37)%w),gy,1,7);}}}
  const d=I.door;if(d.w>0){ctx.fillStyle='#3a2a20';ctx.fillRect(d.x-22,I.h-14,44,12);}
  const lg=ctx.createLinearGradient(0,I.h,0,I.h-60);lg.addColorStop(0,'rgba(255,240,200,.18)');lg.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=lg;ctx.fillRect(d.x-d.w/2,I.h-60,d.w,60);
  if(I.studio){const [wx,wy]=IP(205,300),[sx,sy]=IP(290,300);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(wx+4,wy+8,5,7,0,0,6.283);ctx.fill();ctx.strokeStyle='#aab';ctx.lineWidth=.8;ctx.stroke();
    ctx.fillRect(sx-6,sy,14,9);ctx.strokeRect(sx-6,sy,14,9);}
  for(const o of I.solids){const [x,y,w,h]=o.r;if(o.k==='bagno')continue;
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
  drawInteriorExtras(I);
  for(const c of I.chairs){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(c[0]+1.5,c[1]+2,5,0,6.283);ctx.fill();ctx.fillStyle='#d6d1c4';ctx.beginPath();ctx.arc(c[0],c[1],5,0,6.283);ctx.fill();}
  ctx.fillStyle='#e7e2d6';for(const w of I.walls)ctx.fillRect(w[0],w[1],w[2],w[3]);
  ctx.strokeStyle='#e7e2d6';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,I.h);ctx.lineTo(0,0);ctx.lineTo(I.w,0);ctx.lineTo(I.w,I.h);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,I.h);ctx.lineTo(d.x-d.w/2,I.h);ctx.moveTo(d.x+d.w/2,I.h);ctx.lineTo(I.w,I.h);ctx.stroke();
  if(d.w===0){ctx.beginPath();ctx.moveTo(0,I.h);ctx.lineTo(I.w,I.h);ctx.stroke();}
  if(I.studio){const [ax]=IP(360,0),[bx]=IP(410,0);ctx.strokeStyle='#9fd3e6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ax,0);ctx.lineTo(bx,0);ctx.stroke();}
  ctx.strokeStyle='#9fd3e6';ctx.beginPath();ctx.moveTo(d.x-d.w/2,I.h);ctx.lineTo(d.x+d.w/2,I.h);ctx.lineWidth=2;ctx.stroke();
  if(I.decor)for(const o of I.decor){if(o.k==='porta'){ctx.fillStyle='#6b4a33';ctx.fillRect(o.x,o.y,4,16);ctx.font='600 5px Rubik, sans-serif';ctx.fillStyle='rgba(255,255,255,.7)';ctx.textAlign='left';ctx.fillText(o.l,o.x+6,o.y+9);}}
  for(const n of I.npcs){ctx.save();ctx.translate(n.x,n.y);ctx.rotate(n.a||0);drawPerson(ctx,n.look,{});ctx.restore();
    if(n.name){ctx.font='700 7px Rubik, sans-serif';ctx.textAlign='center';ctx.lineWidth=2;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(n.name,n.x,n.y-13);ctx.fillStyle='#f2b632';ctx.fillText(n.name,n.x,n.y-13);}}
  ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.a);drawPerson(ctx,player.look,{walk:player.walk,atk:player.atk,weapon:player.weapon,outline:true});ctx.restore();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 5px Rubik, sans-serif';ctx.lineJoin='round';
  for(const o of I.solids){if(!o.l)continue;const [x,y,w,h]=o.r;ctx.lineWidth=1.6;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(o.l,x+w/2,y+h/2);ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillText(o.l,x+w/2,y+h/2);}
  for(const sv of I.svc){const near=Math.hypot(player.x-sv.x,player.y-sv.y)<26;ctx.strokeStyle=near?'rgba(123,227,143,.9)':'rgba(123,227,143,.35)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(sv.x,sv.y,9,0,6.283);ctx.stroke();
    if(near){const it=sv.items[sv.k===undefined?0:(sv.k+1)%sv.items.length];ctx.font='700 6px Rubik, sans-serif';ctx.lineWidth=2;ctx.strokeStyle='rgba(0,0,0,.8)';
      const t=it.p?it.n+' · '+it.p.toFixed(2).replace('.',',')+' €':it.n;ctx.strokeText(t,sv.x,sv.y-14);ctx.fillStyle='#7be38f';ctx.fillText(t,sv.x,sv.y-14);}}
  if(I.studio){ctx.font='700 7px Rubik, sans-serif';ctx.lineWidth=2;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText('Gem',GEM.x,GEM.y-14);ctx.fillStyle='#f2b632';ctx.fillText('Gem',GEM.x,GEM.y-14);
    if(MISS.length&&(M1.step===1||M1.step===5)){const r=13+2*Math.sin(time*4);ctx.strokeStyle='rgba(255,74,61,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(GEM.x,GEM.y,r,0,6.283);ctx.stroke();}}
  if(d.w>0){ctx.font='600 6px Rubik, sans-serif';ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillText('↓ uscita',d.x,I.h-6);}
  ctx.setTransform(DPR,0,0,DPR,0,0);if(hurtT>0){ctx.fillStyle=`rgba(200,0,0,${hurtT*1.2})`;ctx.fillRect(0,0,W,H);}
}
function rrc(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill();}

