/* =====================================================================
   FURO 0.30 – correzioni che si applicano dopo che il mondo è costruito (vedi correzioni.js e docs/correzioni.md):
   muri, ringhiere, muretti e recinzioni; livelli (zone più alte o più basse); porte; attività; oggetti.
   E "Prova nel gioco" (index.html?prova=1&x=..&y=..): parte subito in quel punto, con le bozze dell'editor, senza salvare niente.
   ===================================================================== */
const CORR_WALLS=[],CORR_FOOT=[],CORR_LV=[],CORR_OBJ=[];
{const M=v=>v*PXM,PP=P=>P.flatMap(([x,y])=>[x*PXM,y*PXM]);
  const apply={
    muro(c){const P=c.punti;if(!P||P.length<2)return'muro senza punti';const ferma=c.ferma||'tutti';
      for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(ferma==='auto')carBlk(a,b,12);else if(ferma==='pedoni')CORR_FOOT.push([M(a[0]),M(a[1]),M(b[0]),M(b[1])]);
        else{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);addSolid(boxPoly(M((a[0]+b[0])/2),M((a[1]+b[1])/2),Math.atan2(b[1]-a[1],b[0]-a[0]),M(L/2+.15),M(.22)));}}
      CORR_WALLS.push(c);},
    livello(c){const P=c.poligono;if(!P||P.length<3)return'livello senza contorno';const p=PP(P);RAISED.push({p,bb:bbOf(p),allow:()=>false});
      // bordo con il muretto: si passa solo vicino ai collegamenti (scale, rampe)
      if(c.bordo&&c.bordo!=='scarpata'&&c.bordo!=='nessuno'){const G=c.collegamenti||[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let t0=0;
        const cuts=G.map(g=>{const t=((g[0]-a[0])*(b[0]-a[0])+(g[1]-a[1])*(b[1]-a[1]))/(L*L),d=Math.abs((g[0]-a[0])*(b[1]-a[1])-(g[1]-a[1])*(b[0]-a[0]))/L;return d<2.5&&t>-.1&&t<1.1?t*L:null;}).filter(v=>v!=null).sort((x,y)=>x-y);
        for(const k of[...cuts,L+99]){const t1=Math.min(L,k-1.6);if(t1-t0>.3)CORR_FOOT.push([M(a[0]+(b[0]-a[0])*t0/L),M(a[1]+(b[1]-a[1])*t0/L),M(a[0]+(b[0]-a[0])*t1/L),M(a[1]+(b[1]-a[1])*t1/L)]);t0=k+1.6;}}}
      CORR_LV.push(c);},
    porta(c){const p=corrPoi(c.poi);if(!p)return'attività non trovata';const a=c.verso!=null?c.verso:Math.atan2(c.porta[1]*PXM-p.y,c.porta[0]*PXM-p.x);p.door={x:M(c.porta[0]),y:M(c.porta[1]),a};p.int=null;},
    attivita(c){if(c.nuova){const n=c.nuova;POIS.push({i:9600+POIS.length,c:n.cat!=null?n.cat:2,n:n.nome||'Attività',t:n.tipo||'',x:M(c.pos[0]),y:M(c.pos[1]),corr:c.id});
        if(c.porta)POIS[POIS.length-1].door={x:M(c.porta[0]),y:M(c.porta[1]),a:Math.atan2(c.porta[1]-c.pos[1],c.porta[0]-c.pos[0])};return;}
      const p=corrPoi(c.poi);if(!p)return'attività non trovata';if(c.elimina){POIS.splice(POIS.indexOf(p),1);return;}
      if(c.pos){p.x=M(c.pos[0]);p.y=M(c.pos[1]);delete p.door;}if(c.porta)p.door={x:M(c.porta[0]),y:M(c.porta[1]),a:Math.atan2(c.porta[1]*PXM-p.y,c.porta[0]*PXM-p.x)};
      if(c.nome)p.n=c.nome;p.int=null;p.corr=c.id;},
    oggetto(c){const [x,y]=c.pos||[0,0],X=M(x),Y=M(y),a=c.angolo||0;
      if(c.cosa==='albero'){const k=gi(Math.floor(X/CS),Math.floor(Y/CS));if(!REALT.has(k))REALT.set(k,[]);REALT.get(k).push([X,Y,26+(c.grande?14:0)]);treeCache.delete(k);}
      else if(c.cosa==='panchina')addSolid(boxPoly(X,Y,a,M(.85),M(.3)));
      else if(c.cosa==='fontana')addSolid(boxPoly(X,Y,0,M(1),M(1)));
      else if(c.cosa==='lampione')addSolid(boxPoly(X,Y,0,M(.15),M(.15)));
      else if((c.cosa==='sbarra'||c.cosa==='paletti')&&c.fine)carBlk([x,y],c.fine,14);
      CORR_OBJ.push(c);}};
  for(const c of CORR){const f=apply[c.tipo];if(!f)continue;try{const e=f(c);if(e)CORR_ERR.push({id:c.id,tipo:c.tipo,e});}catch(err){CORR_ERR.push({id:c.id,tipo:c.tipo,e:String(err)});}}}
// un'attività dei dati dal riferimento: stesso nome, entro 15 m dal punto
function corrPoi(r){if(!r)return null;let best=null,bd=150*150;for(const p of POIS){if(p.n!==r.nome)continue;const d=(p.x-r.at[0]*PXM)**2+(p.y-r.at[1]*PXM)**2;if(d<bd){bd=d;best=p;}}return best;}
// a piedi: muretti e ringhiere delle correzioni (anche i bordi dei livelli)
if(CORR_FOOT.length){const s0=solidAt;solidAt=function(x,y,car){if(!car)for(const w of CORR_FOOT)if(Math.abs(x-(w[0]+w[2])/2)<Math.abs(w[2]-w[0])/2+30&&Math.abs(y-(w[1]+w[3])/2)<Math.abs(w[3]-w[1])/2+30&&segD2(x,y,w[0],w[1],w[2],w[3])<20){SOLID_HARD=1;return true;}return s0(x,y,car);};}
// disegno: livelli (ombra o luce), muri e ringhiere, oggetti
function corrDrawWall(g,c,M){const P=c.punti,st=c.stile||'muretto',col={muro:['#8d8578',1.1],muretto:['#9a9282',.6],ringhiera:['#3a3d42',.25],recinzione:['#6f757c',.2]}[st]||['#9a9282',.6];
  g.lineCap='butt';g.lineJoin='round';g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(M(x)+4,M(y)+5):g.moveTo(M(x)+4,M(y)+5));g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=M(col[1])+2;g.stroke();
  g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(M(x),M(y)):g.moveTo(M(x),M(y)));g.strokeStyle=col[0];g.lineWidth=M(col[1]);g.stroke();
  if(st==='ringhiera'||st==='recinzione'){g.fillStyle='#2b2d31';for(let i=1;i<P.length;i++){const [ax,ay]=P[i-1],[bx,by]=P[i],L=Math.hypot(bx-ax,by-ay);for(let s=0;s<=L;s+=st==='ringhiera'?.6:2){g.fillRect(M(ax+(bx-ax)*s/L)-1.5,M(ay+(by-ay)*s/L)-1.5,3,3);}}}
  else{g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=M(col[1])*.35;g.stroke();}}
function corrDrawObj(g,c,M){const X=M(c.pos[0]),Y=M(c.pos[1]),a=c.angolo||0;g.save();g.translate(X,Y);g.rotate(a);
  if(c.cosa==='panchina'){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-M(.85)+3,-M(.3)+4,M(1.7),M(.6));g.fillStyle='#7a5236';g.fillRect(-M(.85),-M(.3),M(1.7),M(.6));g.fillStyle='rgba(0,0,0,.25)';for(let i=-3;i<=3;i++)g.fillRect(i*M(.24)-.5,-M(.3),1,M(.6));}
  else if(c.cosa==='fontana'){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(3,4,M(1.1),0,6.283);g.fill();g.fillStyle='#b9ad94';g.beginPath();g.arc(0,0,M(1.1),0,6.283);g.fill();g.fillStyle='#3f7fa6';g.beginPath();g.arc(0,0,M(.8),0,6.283);g.fill();}
  else if(c.cosa==='lampione'){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(6,8,4,0,6.283);g.fill();g.fillStyle='#2b2d31';g.beginPath();g.arc(0,0,3.5,0,6.283);g.fill();g.fillStyle='#ffe9a8';g.beginPath();g.arc(0,0,1.8,0,6.283);g.fill();}
  else if(c.cosa==='sbarra'&&c.fine){g.restore();g.save();const fx=M(c.fine[0]),fy=M(c.fine[1]);g.lineCap='round';g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=5;g.beginPath();g.moveTo(X+3,Y+4);g.lineTo(fx+3,fy+4);g.stroke();
    g.strokeStyle='#e8e4da';g.lineWidth=4;g.beginPath();g.moveTo(X,Y);g.lineTo(fx,fy);g.stroke();g.strokeStyle='#c0392b';g.setLineDash([8,8]);g.stroke();g.setLineDash([]);g.fillStyle='#3a3d42';g.fillRect(X-5,Y-5,10,10);}
  else if(c.cosa==='paletti'&&c.fine){g.restore();g.save();const L=Math.hypot(c.fine[0]-c.pos[0],c.fine[1]-c.pos[1]),n=Math.max(1,Math.round(L/1.2));for(let k=0;k<=n;k++){const x=M(c.pos[0]+(c.fine[0]-c.pos[0])*k/n),y=M(c.pos[1]+(c.fine[1]-c.pos[1])*k/n);
    g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+2,y+3,3,0,6.283);g.fill();g.fillStyle='#3a3d42';g.beginPath();g.arc(x,y,3,0,6.283);g.fill();g.fillStyle='#e8e4da';g.beginPath();g.arc(x,y,1.2,0,6.283);g.fill();}}
  g.restore();}
if(CORR_WALLS.length||CORR_LV.length||CORR_OBJ.length)DECOR.push({x:0,y:0,r:1e9,lo(){const M=v=>v*PXM;
  for(const c of CORR_LV){ctx.beginPath();c.poligono.forEach(([x,y],i)=>i?ctx.lineTo(M(x),M(y)):ctx.moveTo(M(x),M(y)));ctx.closePath();ctx.fillStyle=c.quota==='basso'?'rgba(15,20,35,.2)':'rgba(255,250,235,.1)';ctx.fill();
    if(c.bordo&&c.bordo!=='scarpata'&&c.bordo!=='nessuno'){ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=7;ctx.save();ctx.translate(4,5);ctx.stroke();ctx.restore();ctx.strokeStyle='#9a9282';ctx.lineWidth=5;ctx.stroke();}}
  for(const c of CORR_WALLS)corrDrawWall(ctx,c,M);for(const c of CORR_OBJ)if(c.cosa!=='albero'&&c.cosa!=='lampione')corrDrawObj(ctx,c,M);},
  hi(){const M=v=>v*PXM;for(const c of CORR_OBJ)if(c.cosa==='lampione'){corrDrawObj(ctx,c,M);const X=M(c.pos[0]),Y=M(c.pos[1]),g=ctx.createRadialGradient(X,Y,2,X,Y,60);g.addColorStop(0,'rgba(255,230,160,.18)');g.addColorStop(1,'rgba(255,230,160,0)');ctx.fillStyle=g;ctx.fillRect(X-60,Y-60,120,120);}}});
// ---------- "Prova nel gioco": parte subito nel punto dell'editor, con le bozze, e non salva niente ----------
if(PROVA&&!IS_ED){writeSave=function(){return true;};const x=+URLQ.get('x'),y=+URLQ.get('y');
  addEventListener('load',()=>setTimeout(()=>{try{$('boot').style.display='none';audioInit();}catch(e){}endIntro(false);hideMenu();
    try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s&&s.look){player.look=s.look;player.name=s.name||'Prova';}else player.name='Prova';}catch(e){player.name='Prova';}
    beginGame(2,x?{x:x*PXM,y:y*PXM}:null);setObjective('Prova dell\'editor: le tue correzioni sono attive. Qui non si salva niente');
    banner('Prova dell\'editor',CORR.length+' correzioni attive'+(CORR_ERR.length?' · '+CORR_ERR.length+' non applicate':''),3200);},300));}
