/* =====================================================================
   LOCALI: interni per tipo di attività, pizzeria Sanna a due piani,
   Cantaro (bar, pizzeria, tabaccheria) e lavoretti secondari.
   ===================================================================== */

/* ---------- i tre locali del Cantaro, accanto a Idexe' (non presenti su OpenStreetMap) ---------- */
// direzione della strada più vicina a (x,y), orientata verso est
function roadTangent(x,y){let bd=1e18,tang=[1,0];
  for(const f of grid[gi(Math.floor(x/CS),Math.floor(y/CS))]){if(f.L!==2||f.pr===0)continue;const p=f.p;
    for(let i=2;i<p.length;i+=2){const d=segD2(x,y,p[i-2],p[i-1],p[i],p[i+1]);if(d<bd){bd=d;const dx=p[i]-p[i-2],dy=p[i+1]-p[i-1],L=Math.hypot(dx,dy)||1;tang=[dx/L,dy/L];}}}
  return tang[0]<0?[-tang[0],-tang[1]]:tang;}
(()=>{const id=POIS.find(p=>/idexe/i.test(p.n));if(!id)return;const d0=doorOf(id);if(!d0)return;const tang=roadTangent(d0.x,d0.y);
  const add=(off,c,n,t,custom)=>{const x=d0.x+tang[0]*off*PXM,y=d0.y+tang[1]*off*PXM,p={i:9000+POIS.length,c,n,t,custom,x:x+(id.x-d0.x),y:y+(id.y-d0.y)};p.door={x,y,a:d0.a};POIS.push(p);};
  add(15,0,'Bar Il Cantaro','cafe','cantaro');add(24,1,'Pizzeria Sanna','restaurant','pizzeria');add(33,2,'Tabaccheria Il Mago di Oz','tobacco','tabacchi');})();

/* ---------- locali messi a mano: mancano su OpenStreetMap o la porta è nel posto sbagliato ----------
   Coordinate in metri (stessa proiezione dei dati). Porta: (dx,dy), a = verso dove guarda (verso la strada). */
function placePOI(o){const p={i:9000+POIS.length,c:o.c,n:o.n,t:o.t||'',custom:o.custom,x:o.x*PXM,y:o.y*PXM,door:{x:o.dx*PXM,y:o.dy*PXM,a:o.a}};POIS.push(p);return p;}
function fixPOI(re,o){const p=POIS.find(p=>re.test(p.n));if(!p)return null;if(o.dx)p.door={x:o.dx*PXM,y:o.dy*PXM,a:o.a};if(o.n)p.n=o.n;return p;}
fixPOI(/^Farmacia Bogliolo$/,{dx:30511.6,dy:25394.6,a:Math.PI/2});// sul fronte della strada, a destra dell'imbocco del vicolo dello studio
fixPOI(/^Manunta Sport$/,{n:'Manunta Sport Abbigliamento'});
placePOI({n:'Bar Nazionale',c:0,t:'ice_cream',custom:'nazionale',x:30487.5,y:25386,dx:30487.5,dy:25390.3,a:1.82});
const CENTRALE=placePOI({n:'La Centrale',c:0,t:'bar',custom:'centrale',x:30310,y:25371,dx:30310,dy:25366.4,a:-1.795});
// piazza Garibaldi (schizzo di Gem): Caffè Torino con la veranda, Cardinale con il gazebo d'angolo, Armeria prima di Manunta.
// Porte attaccate al muro del palazzo; TOR_A = normale del muro verso la piazza.
const TOR_D=[30330.8,25269],TOR_A=-0.549;
fixPOI(/^Torino$/,{n:'Caffè Torino',dx:TOR_D[0]+.6*Math.cos(TOR_A),dy:TOR_D[1]+.6*Math.sin(TOR_A),a:TOR_A});
const CARDINALE=placePOI({n:'Cardinale caffè',c:0,t:'cafe',custom:'cardinale',x:30357,y:25302,dx:30356.1,dy:25298.7,a:-1.338});
// 0.26: Manunta Sport Calzature e l'Armeria stanno sotto i portici di piazza Garibaldi, poco più su del Caffè Torino (verso San Sebastiano),
// con le porte sul porticato (prima erano finite su via Trento, la via dietro). Facciata del porticato: PORTICO(30280,25177.5,30321,25253) più giù.
const POR_U=[.477,.879],POR_O=[.879,-.477],POR_A=-0.497;// lungo la facciata (verso sud), normale verso la piazza, verso delle porte
const porDoor=s=>({x:(30280+POR_U[0]*s-POR_O[0]*1.6)*PXM,y:(25177.5+POR_U[1]*s-POR_O[1]*1.6)*PXM,a:POR_A});// s = metri dall'inizio della facciata
const porShop=(p,s)=>{const d=porDoor(s);p.door=d;p.x=d.x-POR_O[0]*80;p.y=d.y-POR_O[1]*80;return p;};
{const m=POIS.find(p=>p.n==='Manunta'&&/shoes/.test(p.t));if(m){m.n='Manunta Sport Calzature';porShop(m,67);
  POIS.push(porShop({i:9000+POIS.length,c:2,n:'Armeria',t:'weapons',custom:'armeria'},77));}}
// Oschiri: bar pizzeria Rosso 27, viale Italia 24 (indirizzo da Gem; il civico è stimato lungo la via). Posto amico: lì lavoricchia Vicky.
const ROSSO27=placePOI({n:'Rosso 27',c:0,t:'bar',x:39047,y:10451,dx:39045,dy:10445.5,a:-1.926});
placePOI({n:"L'Isola fiorita di Pietro Amati",c:2,t:'florist',custom:'fioraio',x:30283,y:25381,dx:30280.2,dy:25381,a:Math.PI});

/* ---------- La Centrale: ragazzi davanti all'ingresso e musica ---------- */
const CROWDS=[{x:CENTRALE.door.x,y:CENTRALE.door.y,a:CENTRALE.door.a,on:false}];
function localsUpdate(dt){piazzaUpdate(dt);cantUpdate();
  for(const s of CROWDS){const d=Math.hypot(player.x-s.x,player.y-s.y);if(d>1400)s.on=false;
    if(!s.on&&!INT&&d<900){s.on=true;const fx=-Math.sin(s.a),fy=Math.cos(s.a),ox=Math.cos(s.a),oy=Math.sin(s.a);// fx,fy lungo la facciata; ox,oy verso la strada
      for(const [g,n] of [[-38,4],[34,3],[64,2]])for(let k=0;k<n;k++){const an=k/n*6.283+g,r=9+(k%2)*3,cx=s.x+fx*g+ox*14,cy=s.y+fy*g+oy*14,p=makePed(cx+Math.cos(an)*r,cy+Math.sin(an)*r);if(solidAt(p.x,p.y))continue;
        p.state='hang';p.e=-1;p.ha=Math.atan2(cy-p.y,cx-p.x);p.a=p.ha;p.temper=Math.random()<.3?'rissoso':'normale';peds.push(p);}}}
}// la musica dei locali (ovattata da fuori, piena da dentro) sta in audio.js

/* ---------- piazza Garibaldi com'è davvero (schizzo e foto di Gem) ---------- */
const PARK_SLOTS=[];let parkT=0;
function piazzaUpdate(dt){if((parkT-=dt)>0||INT)return;parkT=1;const q0=PARK_SLOTS[6];if(!q0||Math.hypot(player.x-q0.x,player.y-q0.y)>2000)return;
  for(const q of PARK_SLOTS){if(!q.full||(q.car&&cars.includes(q.car)))continue;
    if(Math.hypot(player.x-q.x,player.y-q.y)<700||cars.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<40))continue;q.car=makeCar(q.x,q.y,q.a,null);cars.push(q.car);}}
function placePiazzaGaribaldi(){const M=PXM;
  // il parcheggio OSM in mezzo all'anello in realtà è piazza pedonale
  for(const f of grid[gi(Math.floor(30320*M/CS),Math.floor(25210*M/CS))])if(f.L===0&&f.t===6&&Math.abs(f.bb[0]/M-30288)<3&&Math.abs(f.bb[3]/M-25250)<3){f.t=13;f.o=AREA_ORDER[13];}
  // portico lungo il palazzo a ovest (segni di Gem): largo 7 m, dal muro dei negozi (3 m dentro la facciata OSM) ai pilastri (4 m fuori).
  // Il piano di sopra (ristorante e teatro) copre tutto il camminamento.
  PORTICO(30280,25177.5,30321,25253,3,4,4);
  // fascia tra i pilastri e l'anello: è strada. Parcheggi solo in fila lungo i pilastri, il resto si percorre.
  {const F0=[30280,25177.5],d=[.4773,.8788],o=[.8788,-.4773],at=(t,v)=>[(F0[0]+d[0]*t+o[0]*v)*M,(F0[1]+d[1]*t+o[1]*v)*M],a=Math.atan2(d[1],d[0]);
    for(let t=6.8;t<=83;t+=5.6){const [x,y]=at(t,5.3);PARK_SLOTS.push({x,y,a,full:Math.random()<.7,car:null});}
    const band=[at(-2,4),at(90,4),at(90,10.8),at(-2,10.8)],A=at(4,6.4),B=at(85.8,6.4),cx=(band[0][0]+band[2][0])/2,cy=(band[0][1]+band[2][1])/2;
    DECOR.push({x:cx,y:cy,r:520,lo(){ctx.fillStyle=ROADCOL[4];ctx.beginPath();for(const q of band)ctx.lineTo(q[0],q[1]);ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(245,240,225,.75)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);
      for(let t=4;t<=86;t+=5.6){const p=at(t,4.2),q=at(t,6.4);ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);}ctx.stroke();}});}  // alberi e panchine nella parte pedonale, in fila lungo i due bracci dell'anello
  const addTree=(x,y,r)=>{const k=gi(Math.floor(x/CS),Math.floor(y/CS));if(!REALT.has(k))REALT.set(k,[]);REALT.get(k).push([x,y,r]);};
  const BEN=[];
  for(const [x0,y0,dx,dy,nx,ny,s1] of [[30289.5,25169,.483,.875,.875,-.483,58],[30308.5,25165,.468,.884,-.884,.468,50]])
    for(let t=12;t<=s1;t+=13){addTree((x0+dx*t+nx*5.5)*M,(y0+dy*t+ny*5.5)*M,26);
      if(t+6.5<=s1){const x=(x0+dx*(t+6.5)+nx*5.5)*M,y=(y0+dy*(t+6.5)+ny*5.5)*M,a=Math.atan2(dy,dx);BEN.push([x,y,a]);addSolid(boxPoly(x,y,a,9,2.6));}}
  for(const [x,y,a] of BEN)DECOR.push({x,y,r:14,lo(){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(-8,-1,18,6);
    ctx.fillStyle='#3a3a3e';ctx.fillRect(-8,-2.8,2,5.6);ctx.fillRect(6,-2.8,2,5.6);ctx.fillStyle='#8a6a48';for(let k=-2.4;k<2.5;k+=1.6)ctx.fillRect(-9,k,18,1.1);ctx.restore();}});
  // aiuola lunga con alberi in fila a bordo strada (lato est)
  {const ax=30345.9,ay=25256.6,bx=30357.9,by=25276,a=Math.atan2(by-ay,bx-ax),L=Math.hypot(bx-ax,by-ay)*M/2,cx=(ax+bx)/2*M,cy=(ay+by)/2*M;
    addSolid(boxPoly(cx,cy,a,L,10));for(let t=-L+20;t<=L-20;t+=42)addTree(cx+Math.cos(a)*t,cy+Math.sin(a)*t,36);
    DECOR.push({x:cx,y:cy,r:L+30,lo(){ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-L+2,-7,2*L,20);
      ctx.fillStyle='#b7ad99';ctx.fillRect(-L,-10,2*L,20);ctx.fillStyle='#5b4330';ctx.fillRect(-L+2.5,-7.5,2*L-5,15);
      ctx.fillStyle='#4f7a3a';for(let u=-L+8;u<L-6;u+=9){ctx.beginPath();ctx.arc(u,(Math.abs(u*7)%5)-2,3.2,0,6.283);ctx.fill();}ctx.restore();}});}
  // Caffè Torino (segni di Gem): veranda fissa attaccata al muro (tetto scuro) e, davanti, il gazebo aperto (tetto bianco).
  {const n=[Math.cos(TOR_A),Math.sin(TOR_A)],w=[-n[1],n[0]],at=(u,v)=>[(TOR_D[0]+n[0]*u+w[0]*v)*M,(TOR_D[1]+n[1]*u+w[1]*v)*M];
    const tbl=(x,y)=>{ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.arc(x+2,y+3,5.5,0,6.283);ctx.fill();ctx.fillStyle='#d6d1c4';
      for(const o of[-7.5,7.5]){ctx.beginPath();ctx.arc(x+o,y,2.5,0,6.283);ctx.fill();}ctx.fillStyle='#f4f1ea';ctx.beginPath();ctx.arc(x,y,5,0,6.283);ctx.fill();};
    // veranda: pedana rialzata da 0,2 a 4,6 m dal muro, 11,4 m lungo il muro; 3 scalini al centro, corridoio fino alla porta, tavolini ai lati
    {const [cx,cy]=at(2.4,0),HU=22,HV=57,TB=[[-9,-28],[9,-28],[0,-47],[-9,28],[9,28],[0,47]];
      addTettoia(boxPoly(cx,cy,TOR_A,HU,HV),false,'#2e2c31');
      for(const [u,v,hl,hw] of [[2.4,-5.7,HU,1.5],[2.4,5.7,HU,1.5],[4.6,-3.4,1.5,23],[4.6,3.4,1.5,23]]){const [x,y]=at(u,v);addSolid(boxPoly(x,y,TOR_A,hl,hw));}
      DECOR.push({x:cx,y:cy,r:70,lo(){ctx.save();ctx.translate(cx,cy);ctx.rotate(TOR_A);ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(-HU+3,-HV+4,2*HU+9,2*HV);
        for(let k=0;k<3;k++){ctx.fillStyle=['#a99e89','#bcb29d','#cfc5b0'][k];ctx.fillRect(HU+5.4-k*2.7,-11,2.7,22);ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(HU+5.4-k*2.7,-11,.7,22);}
        ctx.fillStyle='#8f6c48';ctx.fillRect(-HU,-HV,2*HU,2*HV);ctx.fillStyle='rgba(0,0,0,.12)';for(let v=-HV;v<HV;v+=5)ctx.fillRect(-HU,v,2*HU,1);
        ctx.fillStyle='#a3805a';ctx.fillRect(-HU,-9,2*HU,18);
        ctx.strokeStyle='rgba(205,232,240,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-HU,-HV);ctx.lineTo(HU,-HV);ctx.lineTo(HU,-11);ctx.moveTo(HU,11);ctx.lineTo(HU,HV);ctx.lineTo(-HU,HV);ctx.stroke();
        for(const [x,y] of TB)tbl(x,y);ctx.restore();}});}
    // gazebo aperto davanti: si attraversa da nord a sud, lato est chiuso da una vetrata
    {const [cx,cy]=at(9.6,0),HU=42,HV=50,g=addTettoia(boxPoly(cx,cy,TOR_A,HU,HV),false,'#f3f1ea'),c=Math.cos(TOR_A),s=Math.sin(TOR_A);
      g.tables=[];for(const x of[-24,24])for(const y of[-30,0,30])g.tables.push([cx+x*c-y*s,cy+x*s+y*c]);
      {const [x,y]=at(13.8,0);addSolid(boxPoly(x,y,TOR_A,1.5,HV));}
      DECOR.push({x:cx,y:cy,r:70,lo(){ctx.save();ctx.translate(cx,cy);ctx.rotate(TOR_A);ctx.fillStyle='rgba(0,0,0,.08)';ctx.fillRect(-HU,-HV,2*HU,2*HV);
        ctx.fillStyle='rgba(160,205,225,.55)';ctx.fillRect(HU-2,-HV,3,2*HV);ctx.strokeStyle='rgba(230,245,250,.9)';ctx.lineWidth=1;ctx.strokeRect(HU-2,-HV,3,2*HV);
        ctx.fillStyle='#5d5a55';for(const [x,y] of [[-HU,-HV],[HU,-HV],[-HU,HV],[HU,HV]])ctx.fillRect(x-2,y-2,4,4);ctx.restore();}});}}
  // gazebo del Cardinale: solo la rientranza davanti alla porta (segnata in blu), con i tavolini
  {const p=Float32Array.from([30346,25292.5,30350.5,25298,30361,25300.5,30360.5,25291.5],v=>v*M);
    const g=addTettoia(p,false,'#f3f1ea'),D=CARDINALE.door;g.tables=[];
    for(let x=30347;x<30362;x+=2.6)for(let y=25291.5;y<25301;y+=2.6){const X=x*M,Y=y*M;if(!pip(p,X,Y)||Math.hypot(X-D.x,Y-D.y)<20)continue;let ok=true;
      for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length;if(segD2(X,Y,p[i],p[i+1],p[j],p[j+1])<110){ok=false;break;}}if(ok)g.tables.push([X,Y]);}}
  // statua di Garibaldi su una grande seduta quadrata di pietra (7 m di lato)
  {const cx=30343.7*M,cy=25275.7*M,a=1.022,c=Math.cos(a),s=Math.sin(a),R=36,I=27;
    for(const [u,v,hl,hw] of [[0,-31.5,R,4.5],[0,31.5,R,4.5],[-31.5,0,4.5,I],[31.5,0,4.5,I]])addSolid(boxPoly(cx+u*c-v*s,cy+u*s+v*c,a,hl,hw));
    DECOR.push({x:cx,y:cy,r:56,lo(){ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(-R+3,-R+4,2*R,2*R);
      ctx.fillStyle='#a8a296';ctx.fillRect(-R,-R,2*R,2*R);ctx.fillStyle='#cbc5b8';ctx.fillRect(-R+1.5,-R+1.5,2*R-3,2*R-3);ctx.fillStyle='#6f8a4e';ctx.fillRect(-I,-I,2*I,2*I);
      ctx.fillStyle='rgba(255,255,255,.15)';for(let k=-R+9;k<R;k+=9){ctx.fillRect(k,-R,.8,R-I);ctx.fillRect(k,I,.8,R-I);}
      ctx.strokeStyle='rgba(60,50,40,.5)';ctx.lineWidth=1;ctx.strokeRect(-R,-R,2*R,2*R);ctx.strokeRect(-I,-I,2*I,2*I);
      ctx.fillStyle='#8f897c';ctx.fillRect(-10,-10,20,20);ctx.fillStyle='#b4ada0';ctx.fillRect(-8.5,-8.5,17,17);ctx.restore();},
      hi(){ctx.save();ctx.translate(cx,cy);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(7,10,8,12,a,0,6.283);ctx.fill();ctx.rotate(a+Math.PI/2);ctx.scale(1.4,1.4);
        const B='#55664a',Bl='#7d9068',Bd='#34402c';ctx.fillStyle=Bd;ctx.beginPath();ctx.ellipse(-2,0,4.5,7.5,0,0,6.283);ctx.fill();
        ctx.fillStyle=B;ctx.beginPath();ctx.ellipse(0,0,3.4,6.4,0,0,6.283);ctx.fill();ctx.strokeStyle=Bd;ctx.lineWidth=.7;ctx.stroke();
        ctx.strokeStyle=B;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(1,4.5);ctx.lineTo(6,7.5);ctx.stroke();
        ctx.strokeStyle='#9aa48c';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(-1,5.6);ctx.lineTo(7.5,5.2);ctx.stroke();
        ctx.fillStyle=Bl;ctx.beginPath();ctx.arc(.6,0,2.6,0,6.283);ctx.fill();ctx.strokeStyle=Bd;ctx.lineWidth=.6;ctx.stroke();
        ctx.fillStyle=Bd;ctx.beginPath();ctx.arc(.3,0,1.6,0,6.283);ctx.fill();ctx.fillRect(1.4,-1.2,1.6,2.4);ctx.restore();}});}  // fontana a raso: getti che escono dalle griglie in cerchio, fanno un arco e ricadono nella griglia più avanti, pavimento bagnato
  {const cx=30332*M,cy=25226*M,R=32,N=12,wet=ctx.createRadialGradient(cx,cy,4,cx,cy,46),J=[];
    wet.addColorStop(0,'rgba(40,55,70,.55)');wet.addColorStop(.75,'rgba(40,55,70,.35)');wet.addColorStop(1,'rgba(40,55,70,0)');
    for(let j=0;j<N;j++){const a0=j/N*6.2832,a1=a0+Math.PI/2;J.push([cx+Math.cos(a0)*R,cy+Math.sin(a0)*R,cx+Math.cos(a1)*R,cy+Math.sin(a1)*R,j*.9,a0]);}
    DECOR.push({x:cx,y:cy,r:70,lo(){ctx.fillStyle='#6d6a66';ctx.beginPath();ctx.arc(cx,cy,42,0,6.283);ctx.fill();ctx.fillStyle=wet;ctx.beginPath();ctx.arc(cx,cy,46,0,6.283);ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(cx,cy,12+k*11+((time*6)%11),0,6.283);ctx.stroke();}
      for(const q of J){ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(q[5]);ctx.fillStyle='#2a2b2e';ctx.fillRect(-2.5,-4,5,8);ctx.fillStyle='#55575c';for(let k=-3;k<4;k+=2)ctx.fillRect(-2,k,4,.8);ctx.restore();}
      ctx.fillStyle='rgba(255,255,255,'+(.1+.06*Math.sin(time*2))+')';ctx.beginPath();ctx.ellipse(cx-14,cy-10,10,4,-.6,0,6.283);ctx.fill();},
      hi(){for(const q of J){const h=clamp(Math.sin(time*1.4+q[4])*1.4,0,1);if(h<.05)continue;const H=26*h,mx=(q[0]+q[2])/2,my=(q[1]+q[3])/2;
        ctx.strokeStyle='rgba(0,0,0,.07)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(q[2],q[3]);ctx.stroke();
        ctx.strokeStyle='rgba(225,242,255,'+(.35+.35*h)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.quadraticCurveTo(mx,my-2*H,q[2],q[3]);ctx.stroke();
        ctx.fillStyle='rgba(240,250,255,.8)';for(let k=1;k<9;k++){const t=(k/9+time*.9+q[4])%1,x=q[0]+(q[2]-q[0])*t,y=q[1]+(q[3]-q[1])*t-4*H*t*(1-t);ctx.fillRect(x-.8,y-.8,1.6,1.6);}
        const sp=(time*2.2+q[4])%1;ctx.strokeStyle='rgba(230,245,255,'+(.6*(1-sp)*h)+')';ctx.lineWidth=1;ctx.beginPath();ctx.arc(q[2],q[3],2+sp*6,0,6.283);ctx.stroke();
        ctx.beginPath();ctx.arc(q[0],q[1],1.5+h*1.5,0,6.283);ctx.stroke();}}});}
}placePiazzaGaribaldi();
/* ---------- piazza Cantareddu: rialzata, con il parcheggio sotterraneo ----------
   Ingresso: in alto a sinistra della piazza, dove la strada di servizio accanto a Canalis Sport finisce ed entra sotto la piazza.
   Si entra a piedi o in macchina passando sulla rampa (cartello P); si esce dalla rampa in basso a sinistra dentro il parcheggio. */
const CANT={x:30398,y:25355,ux:.496,uy:.868};
{const E=CANT,M=PXM,vx=-E.uy,vy=E.ux,loc=(x,y)=>{const dx=x/M-E.x,dy=y/M-E.y;return[dx*E.ux+dy*E.uy,dx*vx+dy*vy];};
  E.ox=(E.x-E.ux*4)*M;E.oy=(E.y-E.uy*4)*M;E.oa=Math.atan2(-E.uy,-E.ux);
  E.in=(x,y)=>{const [u,v]=loc(x,y);return u>1.2&&u<6&&Math.abs(v)<2.8;};
  const sq=grid[gi(Math.floor(30418*M/CS),Math.floor(25385*M/CS))].find(f=>f.L===0&&f.t===13&&pip(f.p,30418*M,25385*M));
  if(sq)RAISED.push({p:sq.p,bb:sq.bb,allow:(x,y)=>{const [u,v]=loc(x,y);return u>-1&&u<7&&Math.abs(v)<3.2;}});
  const a=Math.atan2(E.uy,E.ux),cx=E.x*M,cy=E.y*M;
  DECOR.push({x:cx,y:cy,r:120,lo(){ctx.save();ctx.translate(cx,cy);ctx.rotate(a);
      const g=ctx.createLinearGradient(0,0,62,0);g.addColorStop(0,'#5a5b60');g.addColorStop(1,'#141417');ctx.fillStyle=g;ctx.fillRect(0,-27,62,54);
      ctx.fillStyle='#b9b3a6';ctx.fillRect(0,-31,62,4);ctx.fillRect(0,27,62,4);ctx.fillStyle='rgba(0,0,0,.35)';for(let u=6;u<62;u+=8)ctx.fillRect(u,-27,1.5,54);
      for(let v=-27;v<27;v+=9){ctx.fillStyle='#e8c13a';ctx.fillRect(-2,v,5,4.5);ctx.fillStyle='#1b1b1e';ctx.fillRect(-2,v+4.5,5,4.5);}
      ctx.restore();},
    hi(){ctx.save();ctx.translate(cx+(-E.ux*4+vx*3.8)*M,cy+(-E.uy*4+vy*3.8)*M);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-9,-7,24,24);
      ctx.fillStyle='#3a3a3e';ctx.fillRect(-1.5,-1.5,3,3);ctx.fillStyle='#1e5bd0';ctx.fillRect(-12,-12,24,24);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(-10.5,-10.5,21,21);
      ctx.fillStyle='#fff';ctx.font='900 18px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P',0,1);
      if(Math.hypot(player.x-cx,player.y-cy)<400){ctx.font='800 8px Rubik, sans-serif';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText('PARCHEGGIO',0,20);ctx.fillText('PARCHEGGIO',0,20);}
      ctx.restore();}});}
function cantUpdate(){if(INT)return;const o=player.inCar||player;if(CANT.in(o.x,o.y))enterGarage(CANT);}
/* ---------- tipo di locale dal nome e dal tipo OSM ---------- */
function shopKind(p){const t=(p.t||'')+' '+p.n.toLowerCase();
  if(p.custom==='pizzeria')return'pizzeria';if(p.custom==='cardinale')return'cardinale';if(p.custom==='nazionale')return'gelateria';if(p.custom==='centrale')return'centrale';if(p.custom==='armeria')return'armeria';
  if(/florist|fiorist|fiorai|fiorit/.test(t))return'fioraio';
  if(/farmac|pharmacy|chemist|herbal|erboris|optic|ottic|hearing|acustic/.test(t))return'farmacia';
  if(/tobacco|tabacc|newsagent|edicol|stationery|cartoler|ticket|copyshop/.test(t))return'tabacchi';
  if(/clothes|shoes|abbigli|moda|boutique|calzat|sport|tailor|sewing|jewel|gioiell/.test(t))return'abiti';
  if(/hairdress|parrucch|barbier|acconc|estetic|beauty/.test(t))return'parrucchiere';
  if(/bakery|pastry|panific|pasticc|forno|dolci|dairy|latter/.test(t))return'forno';
  if(/supermarket|convenience|greengrocer|butcher|alimentar|market|conad|despar|eurospin|lidl|sisa|crai|macell|ortofr|beverages|alcohol|wine|coffee/.test(t))return'market';
  if(/hardware|ferrament|agrarian|plumbing|houseware|trade|edil|car_repair|car/.test(t))return'ferramenta';
  if(p.c===0)return'bar';if(p.c===1)return'ristorante';return'negozio';}

const PALE=['#d9c9a8','#c9c2b4','#b9a585','#8a6a4a','#e6e2d8'];
function makeShopInterior(p){const k=shopKind(p);if(k==='pizzeria')return makePizzeria(p);
  const R=rnd(p.i*7+3),I={name:p.n,kind:k,w:150,h:200,floors:[],walls:[],solids:[],chairs:[],npcs:[],svc:[],stairs:[]};
  const staff=(x,y,a)=>{const n={x,y,a,look:BARTENDER()};I.npcs.push(n);return n;},S=(r,kk,l,o)=>I.solids.push(Object.assign({r,k:kk,l},o||{}));
  const floor=(c,o)=>I.floors.push(Object.assign({r:[0,0,I.w,I.h],c},o||{}));
  if(k==='bar'){I.w=150;I.h=225;floor(pick(PALE),{wood:R()<.5,tile:12});
    S([0,20,12,150],'bottiglie');S([38,30,22,125],'banco','Banco');S([66,6,40,12],'macchinacaffe');
    staff(22,92,0);I.svc.push({x:72,y:92,label:'ORDINA',items:[{n:'Caffè',p:1.5,hp:15},{n:'Panino',p:4,hp:40}]});
    for(const [tx,ty] of [[105,55],[110,120],[100,180]]){S([tx-11,ty-11,22,22],'tavolo');I.chairs.push([tx-17,ty],[tx+17,ty]);}
    if(R()<.7){const c=I.chairs[2];I.npcs.push({x:c[0],y:c[1],a:0,look:BARTENDER(),seated:true});}
    if(p.custom==='cantaro'){I.name='Bar Il Cantaro';I.svc.push({x:72,y:150,label:'LAVORETTO',job:'commissione',giver:'Marilena',items:[{n:'Una commissione per Marilena',p:0,hp:0}]});}
    else I.svc.push({x:72,y:150,label:'LAVORETTO',job:'commissione',giver:'il barista',items:[{n:'Una commissione',p:0,hp:0}]});}
  else if(k==='cardinale'){// Cardinale caffè: bar e ristorantino che fa i pranzi, cucina a vista
    I.w=210;I.h=240;floor('#cdb894',{wood:true});I.name='Cardinale caffè';I.floors.push({r:[144,0,66,64],c:'#d9dcdf',tile:9});
    I.walls.push([140,0,4,64],[144,64,44,4]);S([150,6,56,20],'cucina','Cucina');staff(178,40,-Math.PI/2);
    S([0,0,96,16],'bottiglie');S([12,28,84,20],'banco','Bancone bar');S([100,4,36,12],'macchinacaffe');staff(54,22,Math.PI/2);
    I.svc.push({x:54,y:62,label:'ORDINA',items:[{n:'Caffè',p:1.3,hp:15},{n:'Cornetto',p:1.5,hp:20},{n:'Spremuta',p:3,hp:25}]});
    I.svc.push({x:118,y:84,label:'PRANZO',items:[{n:'Menù del giorno',p:13,hp:100},{n:'Primo e caffè',p:9,hp:70}]});
    for(let r=0;r<3;r++)for(let c=0;c<2;c++){const tx=52+c*96,ty=118+r*44;S([tx-15,ty-11,30,22],'tavolo',null,{sq:true});I.chairs.push([tx-21,ty],[tx+21,ty]);}
    I.npcs.push({x:I.chairs[1][0],y:I.chairs[1][1],a:Math.PI,look:BARTENDER(),seated:true},{x:I.chairs[6][0],y:I.chairs[6][1],a:0,look:BARTENDER(),seated:true},{x:I.chairs[7][0],y:I.chairs[7][1],a:Math.PI,look:BARTENDER(),seated:true});
    I.talk=[['narr','Al Cardinale si prende il caffè al banco e a mezzogiorno si pranza: tovaglie a quadri e profumo di sugo dalla cucina.']];}  else if(k==='gelateria'){// Bar Nazionale: bar gelateria storico, vecchio stile
    I.w=170;I.h=220;floor('#e8e2d6',{check:'#3a3430',tile:14});I.name='Bar Nazionale';
    S([0,0,170,16],'bottiglie');S([128,18,36,12],'macchinacaffe');S([18,46,112,24],'vetrinaGelati','Gelati');S([130,46,26,24],'banco');
    staff(74,32,Math.PI/2);I.svc.push({x:74,y:86,label:'ORDINA',items:[{n:'Coppetta di gelato',p:2.5,hp:20},{n:'Caffè',p:1.2,hp:15},{n:'Granita al limone',p:3,hp:25}]});
    for(const [tx,ty] of [[34,128],[136,128],[34,186],[136,186]]){S([tx-11,ty-11,22,22],'tavolo');I.chairs.push([tx-17,ty],[tx+17,ty]);}
    I.npcs.push({x:I.chairs[0][0],y:I.chairs[0][1],a:0,look:BARTENDER(),seated:true},{x:I.chairs[5][0],y:I.chairs[5][1],a:Math.PI,look:BARTENDER(),seated:true});
    I.talk=[['narr','Il Bar Nazionale: vetrina dei gelati, specchi vecchi e il profumo del caffè. Qui il tempo va piano.']];}
  else if(k==='centrale'){// La Centrale: il ritrovo dei giovani di Ozieri
    I.w=180;I.h=230;floor('#2f2f36',{tile:15});I.name='La Centrale';I.party=true;
    S([0,20,12,150],'bottiglie');S([34,30,22,120],'banco','Banco');S([64,6,40,12],'macchinacaffe');S([150,6,26,26],'cassa');S([150,196,26,26],'cassa');
    staff(20,90,0);I.svc.push({x:68,y:92,label:'ORDINA',items:[{n:'Birra',p:3,hp:5},{n:'Spritz',p:4,hp:5},{n:'Panino',p:4,hp:40}]});
    I.svc.push({x:68,y:150,label:'LAVORETTO',job:'commissione',giver:'il barista',items:[{n:'Una commissione per il barista',p:0,hp:0}]});
    I.svc.push({x:150,y:120,label:'PARLA',job:'chiacchiere',items:[{n:'Fai due chiacchiere',p:0,hp:0}]});
    for(const [gx,gy,n] of [[118,62,4],[110,150,3],[150,170,3]])for(let i=0;i<n;i++){const an=i/n*6.283;I.npcs.push({x:gx+Math.cos(an)*13,y:gy+Math.sin(an)*13,a:an+Math.PI,look:BARTENDER()});}
    I.talk=[['narr','Musica alta, risate, gente che si saluta da un tavolo all\'altro: La Centrale è il posto dove a Ozieri succede tutto.']];}
  else if(k==='armeria'){// il negozio vero arriva con la fase 4 (armi nuove)
    I.w=160;I.h=190;floor('#9c9a94',{tile:16});S([0,0,160,16],'metallo');S([0,20,16,130],'metallo');S([144,20,16,130],'metallo');S([40,56,80,20],'banco','Bancone');staff(80,42,Math.PI/2);
    I.talk=[['narr','L\'armiere alza gli occhi dal bancone: "Torna tra un po\', sto aspettando la merce nuova."']];}
  else if(k==='fioraio'){I.w=150;I.h=180;floor('#e6ece0',{tile:12});
    S([0,0,150,18],'fiori');S([0,22,16,110],'fiori');S([134,22,16,110],'fiori');S([44,60,62,22],'banco','Banco');staff(75,46,Math.PI/2);
    I.svc.push({x:75,y:96,label:'COMPRA',items:[{n:'Mazzo di fiori',p:12,hp:0,item:'fiori'},{n:'Una rosa',p:3,hp:0,item:'fiori'}]});}
  else if(k==='ristorante'){I.w=200;I.h=250;floor(pick(PALE),{wood:true});
    S([150,170,50,26],'banco','Cassa');staff(176,212,-Math.PI/2);
    I.svc.push({x:150,y:218,label:'MANGIA',items:[{n:'Menù del giorno',p:12,hp:100}]});
    I.svc.push({x:120,y:200,label:'LAVORETTO',job:'consegna',giver:'il ristorante',items:[{n:'Consegna a domicilio',p:0,hp:0}]});
    for(let r=0;r<3;r++)for(let c=0;c<2;c++){const tx=40+c*70,ty=40+r*60;S([tx-14,ty-12,28,24],'tavolo',null,{sq:true});I.chairs.push([tx-20,ty],[tx+20,ty]);}
    I.npcs.push({x:I.chairs[1][0],y:I.chairs[1][1],a:Math.PI,look:BARTENDER(),seated:true});}
  else if(k==='farmacia'){I.w=160;I.h=190;floor('#eef0f1',{tile:12});
    S([0,0,160,16],'farmascaffale');S([0,30,14,120],'farmascaffale');S([146,30,14,120],'farmascaffale');S([30,58,100,18],'bancoBianco','Banco');
    S([64,104,32,22],'espositore');staff(80,40,Math.PI/2);I.sign='croce';
    I.svc.push({x:80,y:88,label:'COMPRA',items:[{n:'Kit di pronto soccorso',p:25,hp:100},{n:'Cerotti',p:5,hp:25}]});}
  else if(k==='abiti'){I.w=160;I.h=200;floor('#ece7df',{wood:R()<.6});
    S([0,0,160,14],'appendiabiti');S([0,20,14,130],'appendiabiti');S([40,50,26,26],'stender');S([90,50,26,26],'stender');S([40,110,26,26],'stender');S([90,110,26,26],'stender');
    S([140,20,20,40],'camerino','Camerino');S([124,150,36,22],'banco','Cassa');I.mann=[[110,170],[30,170]];staff(142,140,Math.PI/2);
    I.svc.push({x:132,y:184,label:'COMPRA',items:[{n:'Maglia nuova',p:25,hp:0,look:'shirt'},{n:'Pantaloni nuovi',p:30,hp:0,look:'pants'}]});}
  else if(k==='market'||k==='forno'){I.w=170;I.h=210;floor('#dcdad4',{tile:14});
    if(k==='forno'){S([20,40,130,22],'vetrina','Bancone');S([0,0,170,16],'pane');staff(85,24,Math.PI/2);
      I.svc.push({x:85,y:76,label:'COMPRA',items:[{n:'Pane e focaccia',p:3,hp:30},{n:'Seadas',p:4,hp:35}]});}
    else{S([0,0,170,16],'frigo2');S([0,20,14,140],'frutta');S([40,40,14,100],'gondola');S([80,40,14,100],'gondola');S([120,40,14,100],'gondola');
      S([20,168,40,20],'cassaNastro','Cassa');staff(40,160,Math.PI/2);
      I.svc.push({x:70,y:190,label:'COMPRA',items:[{n:'Acqua e snack',p:2,hp:10},{n:'Spesa veloce',p:6,hp:45}]});}}
  else if(k==='parrucchiere'){I.w=150;I.h=180;floor('#e9e4dc',{tile:10});
    S([0,20,12,120],'specchio');for(const y of [40,80,120])S([16,y-10,20,20],'poltrona');S([120,10,30,40],'lavatesta');S([110,140,40,20],'banco','Cassa');
    staff(44,80,Math.PI);I.npcs.push({x:26,y:40,a:Math.PI,look:BARTENDER(),seated:true});
    I.svc.push({x:60,y:120,label:'TAGLIO',items:[{n:'Taglio nuovo',p:15,hp:0,look:'hair'}]});}
  else if(k==='tabacchi'){I.w=140;I.h=170;floor('#cfc8bb',{tile:12});
    S([0,0,140,18],'sigarette');S([20,40,100,18],'banco','Banco');S([0,70,14,80],'riviste');S([110,100,24,24],'lotto','Lotto');staff(70,26,Math.PI/2);
    I.svc.push({x:70,y:72,label:'COMPRA',items:[{n:'Gratta e vinci',p:2,hp:0,item:'gratta'},{n:'Acqua',p:1,hp:5}]});
    if(p.custom==='tabacchi')I.name='Tabaccheria Il Mago di Oz';}
  else if(k==='ferramenta'){I.w=160;I.h=200;floor('#bdbab2',{tile:16});
    S([0,0,160,16],'metallo');S([0,20,16,140],'metallo');S([50,40,16,100],'metallo');S([100,40,16,100],'metallo');S([120,160,40,22],'banco','Banco');staff(140,150,Math.PI/2);
    I.svc.push({x:128,y:190,label:'COMPRA',items:[{n:'Attrezzi (nessun effetto, per ora)',p:5,hp:0}]});}
  else{I.w=150;I.h=190;floor(pick(PALE),{tile:12});
    S([0,0,150,16],'scatole');S([0,20,14,120],'scatole');S([40,60,30,30],'espositore');S([90,60,30,30],'espositore');S([110,150,40,22],'banco','Cassa');staff(130,140,Math.PI/2);
    I.svc.push({x:118,y:180,label:'COMPRA',items:[{n:'Acqua e snack',p:2,hp:10}]});}
  I.door={x:I.w*0.5,w:40};I.spawn=[I.door.x,I.h-18];return I;}

/* ---------- Pizzeria Sanna: piano terra + soppalco a L ---------- */
const SUPPIO={x:84,y:26,a:Math.PI/2,look:{skin:2,hair:5,style:0,width:1.18,shirtHex:'#f2f0ea',pants:0},name:'{{SUPIO}}'};
function makePizzeria(p){
  const G={name:'Pizzeria Sanna',kind:'pizzeria',w:100,h:175,floors:[{r:[0,0,100,175],c:'#b99a76',tile:11},{r:[0,0,48,44],c:'#d9d2c4',tile:8}],walls:[],chairs:[],npcs:[],svc:[],stairs:[],solids:[
    {r:[0,0,46,18],k:'fornoLegna',l:'Forno'},{r:[0,22,40,10],k:'piano'},
    {r:[0,48,14,14],k:'frigo3'},{r:[0,64,14,14],k:'frigo3'},
    {r:[56,40,44,16],k:'banco',l:'Bancone'},{r:[86,56,14,30],k:'banco'},
    {r:[8,104,16,16],k:'tavolo',sq:true},{r:[8,136,16,16],k:'tavolo',sq:true}],
    bagno:{x:0,y:84,h:14},stepsR:[70,96,30,64],door:{x:42,w:30},spawn:[42,160]};
  G.chairs.push([30,112],[30,144]);
  const pizzaiolo={x:22,y:40,a:-Math.PI/2,look:{skin:1,hair:0,style:1,width:1.05,shirtHex:'#f2f0ea',pants:0}};
  G.npcs.push(SUPPIO,pizzaiolo,{x:30,y:144,a:Math.PI,look:BARTENDER(),seated:true});
  G.svc.push({x:70,y:70,label:'ORDINA',items:[{n:'Pizza al taglio',p:3,hp:30},{n:'Pizza intera',p:7,hp:70}]});
  G.svc.push({x:66,y:30,label:'LAVORETTO',job:'consegna',giver:'{{SUPIO}}',items:[{n:'Consegna pizze per {{SUPIO}}',p:0,hp:0}]});
  const U={name:'Pizzeria Sanna · soppalco',kind:'soppalco',w:100,h:125,floors:[{r:[0,0,100,125],c:'#a3825e',wood:true}],walls:[],chairs:[],npcs:[],svc:[],stairs:[],
    solids:[{r:[0,72,62,53],k:'vuoto'},{r:[10,14,18,18],k:'tavolo',sq:true},{r:[44,14,18,18],k:'tavolo',sq:true},{r:[76,30,18,18],k:'tavolo',sq:true},{r:[76,62,14,14],k:'tavolo',sq:true}],
    stepsR:[66,96,34,29],door:{x:0,w:0},spawn:[82,92]};
  U.chairs.push([19,40],[53,40],[70,39],[94,39]);U.npcs.push({x:19,y:40,a:-Math.PI/2,look:BARTENDER(),seated:true},{x:53,y:40,a:-Math.PI/2,look:BARTENDER(),seated:true});
  G.talk=[['suppio','Ajò, {nome}! Ti faccio una pizza? Oppure, se hai una macchina, ho delle consegne da fare.']];
  G.stairs.push({trig:[70,96,30,12],to:U,spawn:[82,90],msg:'Soppalco'});
  U.stairs.push({trig:[66,116,34,9],to:G,spawn:[84,112],msg:'Piano terra'});
  return G;}

/* ---------- arredi ---------- */
function drawFurniture(o){const [x,y,w,h]=o.r,k=o.k;const box=(c)=>{ctx.fillStyle=c;rrc(x,y,w,h,2);};
  switch(k){
  case'macchinacaffe':box('#9aa0a8');ctx.fillStyle='#222';ctx.fillRect(x+4,y+3,8,6);ctx.fillRect(x+16,y+3,8,6);ctx.fillStyle='#c0392b';ctx.fillRect(x+30,y+4,5,4);return true;
  case'farmascaffale':box('#f7f8f8');{const hz=w>h,n=Math.floor((hz?w:h)/9);for(let i=0;i<n;i++){ctx.fillStyle=['#2f9e57','#e8f0f6','#3b82c4','#f2f0ea','#e8473b'][i%5];
    if(hz)ctx.fillRect(x+2+i*9,y+3,7,h-6);else ctx.fillRect(x+3,y+2+i*9,w-6,7);}}return true;
  case'bancoBianco':box('#f4f4f2');ctx.fillStyle='#2f9e57';ctx.fillRect(x,y+h-3,w,3);ctx.fillStyle='#ccc';ctx.fillRect(x+10,y+4,10,8);return true;
  case'espositore':box('#e6e1d6');for(let i=0;i<4;i++){ctx.fillStyle=['#e8473b','#3b82c4','#f2b632','#2f9e57'][i];ctx.fillRect(x+4+(i%2)*(w/2-2),y+4+((i/2)|0)*(h/2-2),w/2-6,h/2-6);}return true;
  case'appendiabiti':box('#3a3530');{const hz=w>h,n=Math.floor((hz?w:h)/6);for(let i=0;i<n;i++){ctx.fillStyle=['#b8312f','#2c5aa0','#e0a526','#ddd','#2f7d4f','#1d1d1f','#8e44ad'][(i*3)%7];
    if(hz)ctx.fillRect(x+1+i*6,y+2,5,h+6);else ctx.fillRect(x+2,y+1+i*6,w+6,5);}}return true;
  case'stender':ctx.strokeStyle='#888';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x+w/2,y+h/2,w/2-2,0,6.283);ctx.stroke();
    for(let i=0;i<10;i++){const a=i/10*6.283;ctx.fillStyle=['#b8312f','#2c5aa0','#e0a526','#ddd','#2f7d4f'][i%5];ctx.save();ctx.translate(x+w/2+Math.cos(a)*(w/2-2),y+h/2+Math.sin(a)*(h/2-2));ctx.rotate(a);ctx.fillRect(-1,-4,6,8);ctx.restore();}return true;
  case'camerino':box('#6b2f3a');ctx.fillStyle='#8a3d4a';for(let i=0;i<h;i+=5)ctx.fillRect(x,y+i,w,2);return true;
  case'vetrinaGelati':box('#6b4a30');ctx.fillStyle='rgba(210,235,245,.75)';ctx.fillRect(x+3,y+3,w-6,h-6);
    {const n=Math.floor((w-8)/11),cs=['#f4e7c5','#7a4a2a','#f2a7b8','#9fd36b','#f6d54a','#e8473b','#fffaf0','#c98a45'];for(let i=0;i<n;i++)for(let j=0;j<2;j++){ctx.fillStyle=cs[(i*2+j)%cs.length];rrc(x+5+i*11,y+5+j*(h/2-4),9,h/2-7,2);}}return true;
  case'cassa':box('#1b1b20');{const p=1+.12*Math.max(0,Math.sin(time*25.1));ctx.fillStyle='#444';ctx.beginPath();ctx.arc(x+w/2,y+h/2,w*.36*p,0,6.283);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(x+w/2,y+h/2,w*.16,0,6.283);ctx.fill();}return true;
  case'fiori':box('#5b6b4a');{const hz=w>h,n=Math.floor((hz?w:h)/10);for(let i=0;i<n;i++){const cx=hz?x+5+i*10:x+w/2,cy=hz?y+h/2:y+5+i*10;ctx.fillStyle='#3d5a2a';ctx.beginPath();ctx.arc(cx,cy,4.5,0,6.283);ctx.fill();
    ctx.fillStyle=['#e8473b','#f2b632','#f4f1ea','#c084fc','#ff7ab8'][i%5];for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(cx+Math.cos(k*1.57+i)*2.2,cy+Math.sin(k*1.57+i)*2.2,1.6,0,6.283);ctx.fill();}}}return true;
  case'vetrina':box('#7b5a3a');ctx.fillStyle='rgba(200,230,240,.6)';ctx.fillRect(x+3,y+3,w-6,h-6);for(let i=0;i<14;i++){ctx.fillStyle=i%3?'#c98a45':'#e8c27a';ctx.beginPath();ctx.ellipse(x+8+i*9,y+h/2,4,3,0,0,6.283);ctx.fill();}return true;
  case'pane':box('#6b4a30');for(let i=0;i<w/10;i++){ctx.fillStyle='#c98a45';ctx.beginPath();ctx.ellipse(x+6+i*10,y+h/2,4.5,4,0,0,6.283);ctx.fill();}return true;
  case'frigo2':box('#e9eef2');ctx.fillStyle='rgba(110,170,220,.55)';for(let i=0;i<w/24;i++)ctx.fillRect(x+3+i*24,y+3,20,h-6);return true;
  case'frutta':{const n=Math.floor(h/14);for(let i=0;i<n;i++){ctx.fillStyle='#8a6a48';ctx.fillRect(x,y+i*14,w,13);const c=['#e8473b','#f2b632','#5fae3a','#e67e22','#8e44ad'][i%5];ctx.fillStyle=c;
    for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(x+3+((j%2)*7),y+i*14+3+((j/2)|0)*6,2.6,0,6.283);ctx.fill();}}}return true;
  case'gondola':box('#c7c9cc');{const n=Math.floor(h/8);for(let i=0;i<n;i++){ctx.fillStyle=['#e8473b','#3b82c4','#f2b632','#2f9e57','#f2f0ea','#e67e22'][(i+(x|0))%6];ctx.fillRect(x+2,y+1+i*8,w/2-3,7);ctx.fillRect(x+w/2+1,y+1+i*8,w/2-3,7);}}return true;
  case'cassaNastro':box('#3a3a3f');ctx.fillStyle='#111';ctx.fillRect(x+3,y+4,w-14,h-8);ctx.fillStyle='#ddd';ctx.fillRect(x+w-10,y+3,8,8);return true;
  case'specchio':box('#bcd8e6');ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(x+2,y+4,3,h-8);return true;
  case'poltrona':ctx.fillStyle='#1c1c20';ctx.beginPath();ctx.arc(x+w/2,y+h/2,w/2,0,6.283);ctx.fill();ctx.fillStyle='#c0392b';ctx.beginPath();ctx.arc(x+w/2,y+h/2,w/2-3,0,6.283);ctx.fill();return true;
  case'lavatesta':box('#2a2a2e');ctx.fillStyle='#e9eef2';ctx.beginPath();ctx.ellipse(x+w/2,y+12,9,7,0,0,6.283);ctx.fill();return true;
  case'sigarette':box('#3a2f28');{const n=Math.floor(w/5);for(let i=0;i<n;i++)for(let j=0;j<3;j++){ctx.fillStyle=['#e6e6e6','#c0392b','#f2b632','#2c5aa0','#111'][(i+j*2)%5];ctx.fillRect(x+1+i*5,y+2+j*5,4,4);}}return true;
  case'riviste':box('#6b5a4a');for(let i=0;i<h/9;i++){ctx.fillStyle=['#e8473b','#3b82c4','#f2b632','#ddd'][i%4];ctx.fillRect(x+2,y+2+i*9,w-4,7);}return true;
  case'lotto':box('#2f9e57');ctx.fillStyle='#f2b632';ctx.fillRect(x+4,y+4,w-8,6);ctx.fillStyle='#fff';ctx.fillRect(x+4,y+13,w-8,6);return true;
  case'metallo':box('#7c8087');{const hz=w>h,n=Math.floor((hz?w:h)/10);for(let i=0;i<n;i++){ctx.fillStyle=['#b9bec6','#e8473b','#f2b632','#555'][i%4];if(hz)ctx.fillRect(x+2+i*10,y+4,7,h-8);else ctx.fillRect(x+4,y+2+i*10,w-8,7);}}return true;
  case'scatole':box('#8a7050');{const hz=w>h,n=Math.floor((hz?w:h)/12);for(let i=0;i<n;i++){ctx.fillStyle=['#c9a46a','#b8862f','#d9c49a'][i%3];if(hz)ctx.fillRect(x+2+i*12,y+3,10,h-6);else ctx.fillRect(x+3,y+2+i*12,w-6,10);}}return true;
  case'fornoLegna':ctx.fillStyle='#6b6157';rrc(x,y,w,h,3);ctx.fillStyle='#8a3a22';ctx.beginPath();ctx.ellipse(x+w/2,y+h*0.45,w*0.36,h*0.36,0,0,6.283);ctx.fill();
    ctx.fillStyle='#ffb347';ctx.globalAlpha=.7+.3*Math.sin(time*9);ctx.beginPath();ctx.ellipse(x+w/2,y+h*0.45,w*0.18,h*0.18,0,0,6.283);ctx.fill();ctx.globalAlpha=1;return true;
  case'piano':box('#cfd3d8');ctx.fillStyle='#f2efe6';ctx.beginPath();ctx.arc(x+12,y+5,4,0,6.283);ctx.fill();ctx.fillStyle='#c0392b';ctx.beginPath();ctx.arc(x+24,y+5,4,0,6.283);ctx.fill();return true;
  case'frigo3':box('#e9eef2');ctx.fillStyle='rgba(110,170,220,.55)';ctx.fillRect(x+2,y+2,w-4,h-4);ctx.fillStyle='#e8473b';ctx.fillRect(x+3,y+4,3,3);return true;
  case'vuoto':ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#5a4030';ctx.lineWidth=2.5;ctx.strokeRect(x+1,y+1,w-2,h-2);
    ctx.lineWidth=1;for(let i=x+4;i<x+w;i+=6){ctx.beginPath();ctx.moveTo(i,y);ctx.lineTo(i,y+3);ctx.stroke();}
    ctx.fillStyle='rgba(255,255,255,.4)';ctx.font='600 5px Rubik, sans-serif';ctx.textAlign='center';ctx.fillText('(si vede il piano di sotto)',x+w/2,y+h/2);return true;
  }return false;}
function drawInteriorExtras(I){
  if(I.stepsR){const [x,y,w,h]=I.stepsR;ctx.fillStyle='#8f7a62';ctx.fillRect(x,y,w,h);for(let i=0;i<h;i+=6){ctx.fillStyle=`rgba(0,0,0,${0.08+0.25*(i/h)})`;ctx.fillRect(x,y+i,w,2);}
    ctx.fillStyle='rgba(255,255,255,.7)';ctx.font='700 5px Rubik, sans-serif';ctx.textAlign='center';ctx.fillText(I.kind==='soppalco'?'↓ scale':'↑ scale al soppalco',x+w/2,y+(I.kind==='soppalco'?h-4:6));}
  if(I.bagno){ctx.fillStyle='#e7e2d6';ctx.fillRect(I.bagno.x,I.bagno.y,3,I.bagno.h);ctx.fillStyle='#6b4a30';ctx.fillRect(I.bagno.x,I.bagno.y+1,4,I.bagno.h-2);
    ctx.fillStyle='rgba(255,255,255,.6)';ctx.font='600 4px Rubik, sans-serif';ctx.textAlign='left';ctx.fillText('WC',I.bagno.x+6,I.bagno.y+I.bagno.h/2+1);}
  if(I.mann)for(const m of I.mann){ctx.fillStyle='#d9cfc0';ctx.beginPath();ctx.ellipse(m[0],m[1],6,9,0,0,6.283);ctx.fill();ctx.fillStyle='#b8312f';ctx.beginPath();ctx.ellipse(m[0],m[1],5,7,0,0,6.283);ctx.fill();ctx.fillStyle='#d9cfc0';ctx.beginPath();ctx.arc(m[0],m[1],3,0,6.283);ctx.fill();}
  if(I.sign==='croce'){const x=I.w-16,y=I.h-16;ctx.fillStyle='#2f9e57';ctx.fillRect(x-2,y-6,4,12);ctx.fillRect(x-6,y-2,12,4);}
}
function checkStairs(){if(!INT||!INT.stairs)return;for(const s of INT.stairs){const [x,y,w,h]=s.trig;if(player.x>x&&player.x<x+w&&player.y>y&&player.y<y+h){
  INT=s.to;{const p=intSafeSpot(s.spawn[0],s.spawn[1]);player.x=p.x;player.y=p.y;}cam.x=player.x;cam.y=player.y;sfx('door');showDistrict(s.msg);return;}}}

/* ---------- lavoretti: consegne e commissioni ---------- */
let SIDE=null;
function randomDest(minD,maxD){for(let t=0;t<40;t++){const b=BLDS[(Math.random()*BLDS.length)|0];const d=Math.hypot(b.cx-player.x,b.cy-player.y);if(d<minD||d>maxD)continue;
  const r=nearestRoadPoint(b.cx,b.cy);if(!r)continue;return{x:r[0],y:r[1],street:streetAt(r[0],r[1])||districtAt(r[0],r[1])};}return null;}
const CHIACCHIERE=['Stasera c\'è gente da Chilivani, si sta tutti qui fino a tardi.','Hai visto che hanno rifatto il campetto? Domenica partita, se ci sei.',
  'Mio cugino dice che a Pattada fanno le resolze più belle della Sardegna. Io dico che ha ragione.','Ajò, offri tu il prossimo giro?',
  'Se ti serve una mano per qualche lavoretto, chiedi al barista: lui sa sempre chi cerca qualcuno.','Questa canzone la mettono ogni sera. Ormai la sa a memoria tutta Ozieri.'];
function startJob(s){if(s.job==='chiacchiere'){say([['narr',pick(CHIACCHIERE)]]);return;}if(SIDE){banner('Hai già un lavoretto','Finisci prima quello',1800);return;}
  const out=intReturn?{x:intReturn.x,y:intReturn.y}:{x:player.x,y:player.y};
  if(s.job==='consegna'){const d=randomDest(4000,18000);if(!d)return;const dist=Math.hypot(d.x-out.x,d.y-out.y),T=Math.round(dist/230+35);
    SIDE={type:'consegna',giver:s.giver,t:'Consegna',text:'Porta le pizze in '+d.street,target:d,timer:T,max:T,reward:Math.round(8+dist/900),home:out};
    addItem('pizze');say([[s.giver==='{{SUPIO}}'?'suppio':'narr',s.giver==='{{SUPIO}}'?'Oh {nome}! Mi porti queste pizze in '+d.street+'? Calde, eh: hai '+T+' secondi.':'Una consegna in '+d.street+', hai '+T+' secondi.']]);}
  else{const d=randomDest(2500,9000);if(!d)return;
    SIDE={type:'commissione',giver:s.giver,t:'Commissione',text:'Ritira la busta in '+d.street,target:d,stage:0,reward:15,home:out};
    say([[s.giver==='Marilena'?'marilena':'narr','Mi fai un favore, {nome}? C\'è una busta da ritirare in '+d.street+'. Poi riportamela qui.']]);}
  sfx('pick');}
function sideUpdate(dt){if(!SIDE||SIDE.demo)return;
  if(SIDE.timer!==undefined){SIDE.timer-=dt;if(SIDE.timer<=0){banner('Consegna fallita','Le pizze si sono freddate',2200);removeItem('pizze');SIDE=null;return;}}
  if(INT)return;const d=Math.hypot(player.x-SIDE.target.x,player.y-SIDE.target.y);
  if(d<60&&(!player.inCar||Math.hypot(player.inCar.vx,player.inCar.vy)<60)){
    if(SIDE.type==='consegna'){const bonus=Math.round(SIDE.timer/SIDE.max*8);giveMoney(SIDE.reward+bonus,'Consegna');removeItem('pizze');banner('CONSEGNATO','+'+(SIDE.reward+bonus)+' €',2200);sfx('win');SIDE=null;}
    else if(SIDE.stage===0){SIDE.stage=1;addItem('busta');SIDE.text='Riporta la busta a '+(SIDE.giver==='Marilena'?'Marilena al Cantaro':'al bar');SIDE.target=SIDE.home;sfx('pick');banner('Busta ritirata','Riportala indietro',1800);}
    else{removeItem('busta');giveMoney(SIDE.reward,'Commissione');banner('FATTO','+'+SIDE.reward+' €',2000);sfx('win');SIDE=null;}}}
