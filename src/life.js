/* =====================================================================
   RESOLZA – zaino, ruota delle armi, HUD compatto, gente che reagisce
   ===================================================================== */
const ITEMS={
  leppa:{n:'Leppa',ic:KNIFE_IC.leppa,d:'Il coltello sardo di Gem, a lama fissa. Equipaggiala dalla ruota delle armi.'},
  resolza:{n:'Resolza',ic:KNIFE_IC.resolza,d:'Pattadese a serramanico, manico in corno. Equipaggiala dalla ruota delle armi.'},
  revolver:{n:'Revolver Broccu',ic:'🔫',d:'Vecchio revolver di famiglia.'},
  pacco:{n:'Pacco',ic:'📦',d:'Da consegnare. Non aprirlo.'},
  pizze:{n:'Pizze calde',ic:'🍕',d:'Per una consegna. Sbrigati.'},
  busta:{n:'Busta chiusa',ic:'✉️',d:'Una commissione da riportare.'},
  gratta:{n:'Gratta e vinci',ic:'🎟️',d:'Grattalo: magari è la volta buona.',use:true},
  panino:{n:'Panino',ic:'🥪',d:'+30 salute',use:true},
  acqua:{n:'Acqua',ic:'💧',d:'+5 salute',use:true},
  fiori:{n:'Fiori',ic:'💐',d:'Dall\'Isola fiorita. Per qualcuno di speciale.'},
  maschera:{n:'Maschera',ic:'🎭',d:'Casco scuro con riflessi al neon. Mettila e nessuno sa chi sei.',use:true},
};
player.inv=player.inv||{};
function hasItem(k){return (player.inv[k]||0)>0;}
function addItem(k,n){player.inv[k]=(player.inv[k]||0)+(n||1);bagBadge();if(bagEl.classList.contains('show'))bagRender();}
function removeItem(k,n){if(!player.inv[k])return;player.inv[k]-=(n||1);if(player.inv[k]<=0)delete player.inv[k];bagBadge();if(bagEl.classList.contains('show'))bagRender();}
function useItem(k){
  if(k==='gratta'){removeItem('gratta');const r=Math.random();const w=r<.55?0:r<.85?2:r<.96?5:r<.995?20:100;sfx(w?'win':'hurt');
    if(w){giveMoney(w,'Gratta e vinci');banner('HAI VINTO!','+'+w+' €',2000);}else banner('Niente…','Ritenta, sarai più fortunato',1600);}
  else if(k==='maschera'){player.look.mask=!player.look.mask;lookChanged(player.look);banner(player.look.mask?'Maschera su':'Maschera giù',player.look.mask?'Nessuno sa chi sei':'',1200);sfx('pick');}
  else if(k==='panino'||k==='acqua'){if(player.hp>=100){banner('Sei già in forma','',1200);return;}removeItem(k);player.hp=Math.min(100,player.hp+(k==='panino'?30:5));sfx('pick');}
  bagRender();writeSave();}
/* ---------- zaino ---------- */
const bagEl=$('bag'),bagList=$('baglist'),bagBtn=$('btnBag');
function bagBadge(){const n=Object.values(player.inv).reduce((a,b)=>a+b,0);bagBtn.dataset.n=n;}
function bagRender(){const ks=Object.keys(player.inv);
  bagList.innerHTML=`<div class="bi"><span class="ic">💶</span><div class="tx"><b>${(player.money||0).toLocaleString('it-IT')} €</b><small>Contanti</small></div></div>`+
    (ks.length?ks.map(k=>{const it=ITEMS[k]||{n:k,ic:'❔',d:''};return`<div class="bi"><span class="ic">${it.ic}</span><div class="tx"><b>${it.n}${player.inv[k]>1?' ×'+player.inv[k]:''}</b><small>${it.d}</small></div>${it.use?`<button data-k="${k}">Usa</button>`:''}</div>`;}).join('')
    :'<p style="color:var(--muted);font-size:13px;margin:4px 0">Lo zaino è vuoto.</p>');
  bagList.querySelectorAll('button').forEach(b=>b.onclick=()=>useItem(b.dataset.k));}
function bagOpen(){if(!started||dlgOpen||callOpen)return;bagRender();bagEl.classList.add('show');paused=true;sfx('tick');}
function bagClose(){bagEl.classList.remove('show');paused=false;}
bagBtn.addEventListener('click',e=>{e.preventDefault();bagOpen();});$('bagclose').addEventListener('click',bagClose);
bagEl.addEventListener('click',e=>{if(e.target===bagEl)bagClose();});
/* ---------- ruota delle armi ---------- */
const wheelEl=$('wheel'),wpnBtn=$('btnWpn');
function owned(i){return i===0||(i===1&&hasItem('leppa'))||(i===2&&hasItem('revolver'))||(i===3&&hasItem('resolza'));}
function setWeapon(i){if(!owned(i)){banner(WEAPONS[i].n,i===2?'Non ce l\'hai ancora':'Non ce l\'hai',1300);sfx('hurt');return false;}player.weapon=i;sfx('tick');wpnRefresh();return true;}
let wpnIc='';function wpnRefresh(){if(!owned(player.weapon))player.weapon=0;const ic=WEAPONS[player.weapon].ic,t=(carrying?'📦 Pacco · ':'')+WEAPONS[player.weapon].n;if(wpnIc!==ic){wpnIc=ic;wpnBtn.innerHTML=ic;}if(wpnEl.textContent!==t)wpnEl.textContent=t;}
function wheelOpen(){if(!started||dlgOpen||player.inCar)return;const r=wpnBtn.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=92;
  wheelEl.innerHTML=WEAPONS.map((w,i)=>{const a=Math.PI+(i-1)*0.62-0.5,x=Math.min(innerWidth-44,cx+Math.cos(a)*R),y=cy+Math.sin(a)*R;
    return`<div class="opt${i===player.weapon?' on':''}${owned(i)?'':' lock'}" data-i="${i}" style="left:${x}px;top:${y}px"><b>${owned(i)?w.ic:'🔒'}</b>${w.n.split(' ')[0]}</div>`;}).join('');
  wheelEl.classList.add('show');paused=true;
  wheelEl.querySelectorAll('.opt').forEach(o=>o.addEventListener('pointerup',e=>{e.stopPropagation();if(setWeapon(+o.dataset.i))wheelClose();}));}
function wheelClose(){wheelEl.classList.remove('show');paused=false;}
wpnBtn.addEventListener('pointerdown',e=>{e.preventDefault();wheelEl.classList.contains('show')?wheelClose():wheelOpen();});
wheelEl.addEventListener('pointerdown',e=>{if(e.target===wheelEl)wheelClose();});
addEventListener('keydown',e=>{if(!started||dlgOpen)return;
  if(e.code==='KeyQ'){let i=player.weapon;for(let k=0;k<WEAPONS.length;k++){i=(i+1)%WEAPONS.length;if(owned(i))break;}setWeapon(i);}
  if(e.code==='KeyB'){bagEl.classList.contains('show')?bagClose():bagOpen();}
  if(e.code==='Digit1')setWeapon(0);if(e.code==='Digit2')setWeapon(1);if(e.code==='Digit3')setWeapon(2);if(e.code==='Digit4')setWeapon(3);});
/* ---------- HUD: info e obiettivo comprimibile ---------- */
const tlEl=$('topleft');tlEl.addEventListener('click',()=>{tlEl.classList.toggle('open');sfx('tick');});
let mainObj='',objMin=false,objTimer=null,lastObjKey='';
function objRender(expand){if(expand){objMin=false;clearTimeout(objTimer);objTimer=setTimeout(()=>{objMin=true;objRender();},7000);}
  const side=SIDE?SIDE.text:'';if(!mainObj&&!side){objEl.style.display='none';lastObjKey='';return;}
  objEl.style.display='block';objEl.classList.toggle('min',objMin);
  objEl.innerHTML=(mainObj?`<small>OBIETTIVO<span class="od" id="objd"></span></small><span class="ot">${mainObj}</span>`:'')+
    (side?`<span class="side">💼 ${SIDE.t}<span class="od" id="sided"></span><span class="st"><br>${side}</span></span>`:'');lastObjKey=mainObj+'|'+side;}
objEl.addEventListener('click',()=>{objMin=!objMin;clearTimeout(objTimer);objRender();sfx('tick');});
const fmtD=d=>d>=1000?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d)+' m';
function objTick(){wpnRefresh();const side=SIDE?SIDE.text:'';if(mainObj+'|'+side!==lastObjKey)objRender(true);
  const m=MISS[0],a=$('objd'),b=$('sided');if(a)a.textContent=m&&!INT?' · '+fmtD(Math.hypot(m.x-player.x,m.y-player.y)/PXM):'';
  if(b&&SIDE)b.textContent=(SIDE.timer!==undefined?' · '+Math.ceil(SIDE.timer)+' s':'')+(INT?'':' · '+fmtD(Math.hypot(SIDE.target.x-player.x,SIDE.target.y-player.y)/PXM));}
function edgeArrow(m,col){const sx=(m.x-cam.x)*cam.z+W/2,sy=(m.y-cam.y)*cam.z+H/2;if(sx>=20&&sy>=20&&sx<=W-20&&sy<=H-20)return;
  const a=Math.atan2(sy-H/2,sx-W/2),r=Math.min(W,H)/2-60,x=W/2+Math.cos(a)*r,y=H/2+Math.sin(a)*r;
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=col;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-7,-9);ctx.lineTo(-2,0);ctx.lineTo(-7,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
/* ---------- la gente reagisce ---------- */
function policeNear(r){return cars.some(c=>c.ai==='police'&&Math.hypot(c.x-player.x,c.y-player.y)<(r||650));}
function hitPed(p,W_){const d=Math.hypot(p.x-player.x,p.y-player.y)||1;p.hp-=W_.dmg*(0.85+Math.random()*.3);p.hurt=.25;p.wind=0;
  const kx=p.x+(p.x-player.x)/d*12,ky=p.y+(p.y-player.y)/d*12;if(freeCircle(kx,ky,6)){p.x=kx;p.y=ky;}
  if(p.hp<=0){if(player.weapon===0){p.state='ko';p.t=9+Math.random()*5;p.a=Math.random()*6.28;sfx('down');if(policeNear())crime(1);}
    else{p.state='dead';p.t=40;p.a=Math.random()*6.28;sfx('down');crime(player.weapon===2?2:1);}}
  else{const fight=player.weapon===0&&(p.temper==='rissoso'||(p.temper==='normale'&&Math.random()<.45))&&p.hp>p.max*.3;
    if(fight){p.state='fight';p.t=12;p.cd=.4+Math.random()*.4;}else scare(p,player.x,player.y),p.t=4;
    if(player.weapon>0||policeNear(400))crime(1);}
  for(const o of peds){if(o===p||o.state==='dead'||o.state==='ko'||o.state==='fight')continue;const dd=Math.hypot(o.x-player.x,o.y-player.y);
    if(dd<220){if(o.temper==='rissoso'&&player.weapon===0&&dd<120&&Math.random()<.3){o.state='fight';o.t=10;o.cd=.8;}else{scare(o,player.x,player.y);o.t=3+Math.random()*2;}}}}
function pedSpecial(p,dt){
  if(p.state==='ko'){p.t-=dt;if(p.t<=0){p.hp=p.max*.5;scare(p,player.x,player.y);p.t=5;}return true;}
  p.atk=p.atk>0?p.atk+dt*4:0;if(p.atk>1)p.atk=0;
  if(p.state!=='fight')return false;
  const dx=player.x-p.x,dy=player.y-p.y,d=Math.hypot(dx,dy)||1;p.t-=dt;
  if(player.inCar||INT||d>340||p.t<=0||p.hp<p.max*.25){scare(p,player.x,player.y);p.t=4;return true;}
  p.a=Math.atan2(dy,dx);
  if(d>20&&p.wind<=0){const sp=72,nx=p.x+dx/d*sp*dt,ny=p.y+dy/d*sp*dt;if(freeCircle(nx,p.y,6))p.x=nx;if(freeCircle(p.x,ny,6))p.y=ny;p.walk+=dt*15;}
  p.cd-=dt;if(d<26&&p.cd<=0&&p.wind<=0)p.wind=.3;
  if(p.wind>0){p.wind-=dt;if(p.wind<=0){p.atk=.001;p.cd=.9+Math.random()*.6;sfx('swing');
    if(Math.hypot(player.x-p.x,player.y-p.y)<30){player.hp-=5+Math.random()*3;player.lastHurt=time;sfx('hurt');flashHurt();
      if(freeCircle(player.x+dx/d*8,player.y+dy/d*8,7)){player.x+=dx/d*8;player.y+=dy/d*8;}}}}
  return true;}
bagBadge();wpnRefresh();
