/* =====================================================================
   FURO 0.30 – le correzioni della mappa fatte con l'editor (editor.html), sopra i dati di OpenStreetMap.
   - data/correzioni.json (costante CORREZIONI dal build): quelle approvate, valgono per tutti.
   - Le bozze di Gem stanno sul suo telefono (localStorage 'furo_editor_corr') e valgono SOLO nell'editor
     e nel gioco aperto da "Prova nel gioco" (index.html?prova=1): chi gioca normalmente non le vede mai.
   Questo file gira PRIMA di core.js e cambia i dati D (strade e scale, piazze, edifici, ponti).
   Muri, livelli, porte, attività, oggetti si applicano dopo, in correzioni-dopo.js. Formato: docs/correzioni.md.
   Coordinate in metri, stessa proiezione dei dati (px = metri × 10). Nei dati D l'unità è 0,5 m.
   ===================================================================== */
// URLQ, PROVA, CORR_KEY e CORR (l'elenco delle correzioni in uso) stanno in oggetti.js, che gira per primo.
// 0.31: il terreno. 'terreno' = ritocchi a celle da 2 m ({celle:{"i,j":metri}}); 'livello' con altezza = area a quota (bordo a muro o a scarpata).
// core.js li somma all'altimetria in hAt(): camminata, macchine, ombre e quota li vedono. Valgono anche per Godot (stessa griglia).
const TERR=new Map(),TERR_Q=[],TERR_CELL=20;
for(const c of CORR){if(c.tipo==='terreno'&&c.celle)for(const k in c.celle)TERR.set(k,(TERR.get(k)||0)+c.celle[k]);
  if(c.tipo==='livello'&&c.altezza&&c.poligono&&c.poligono.length>2){const p=c.poligono.flatMap(([x,y])=>[x*10,y*10]);let a=1e18,b=1e18,e=-1e18,f=-1e18;
    for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);b=Math.min(b,p[i+1]);e=Math.max(e,p[i]);f=Math.max(f,p[i+1]);}TERR_Q.push({p,h:+c.altezza,sc:c.bordo==='scarpata',bb:[a,b,e,f]});}}
const TERR_ON=TERR.size>0||TERR_Q.length>0;
// per l'editor: quale correzione ha toccato quale elemento dei dati, e quelle che non hanno trovato il loro elemento
const CORR_IDX={R:{},B:{},SQ:{}},CORR_ERR=[];
{const Q=m=>Math.round(m*2),cls=n=>D.cls.indexOf(n);
  const dec=(a,s)=>{const o=[];let x=0,y=0;for(let i=s;i+1<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/2,y/2]);}return o;};
  const enc=pts=>{const o=[];let px=0,py=0;for(const [x,y] of pts){o.push(Q(x)-px,Q(y)-py);px=Q(x);py=Q(y);}return o;};
  const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2,near=(a,b,t)=>d2(a,b)<=t*t;
  const sd2=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L;t=Math.max(0,Math.min(1,t));return(a[0]+t*dx-p[0])**2+(a[1]+t*dy-p[1])**2;};
  const onLine=(p,P,t)=>{for(let i=1;i<P.length;i++)if(sd2(p,P[i-1],P[i])<=t*t)return true;return false;};
  const cen=P=>{let x=0,y=0;for(const p of P){x+=p[0];y+=p[1];}return[x/P.length,y/P.length];};
  const FOOT=new Set(['footway','path','steps','cycleway','pedestrian']);
  // nodi del grafo: quello che c'è già lì (entro 0,6 m) o uno nuovo
  const nodeAt=p=>{const x=Q(p[0]),y=Q(p[1]);for(let i=0;i<D.N.length;i+=2)if(Math.abs(D.N[i]-x)<=1&&Math.abs(D.N[i+1]-y)<=1)return i/2;D.N.push(x,y);return D.N.length/2-1;};
  const nodeNear=p=>{const x=Q(p[0]),y=Q(p[1]);for(let i=0;i<D.N.length;i+=2)if(Math.abs(D.N[i]-x)<=1&&Math.abs(D.N[i+1]-y)<=1)return i/2;return -1;};
  // la strada dei dati che corrisponde al riferimento: stessi estremi (in un verso o nell'altro) e stesso nome
  const findRoad=r=>{if(!r||!r.a||!r.b)return -1;for(let i=0;i<D.R.length;i++){const e=D.R[i];if(e.length<8)continue;if(r.nome!==undefined&&(e[2]>=0?D.names[e[2]]:'')!==r.nome)continue;const P=dec(e,4),A=P[0],B=P[P.length-1];
    if((near(A,r.a,1.5)&&near(B,r.b,1.5))||(near(A,r.b,1.5)&&near(B,r.a,1.5)))return i;}return -1;};
  const findPoly=(arr,s,c)=>{let bi=-1,bd=9;for(let i=0;i<arr.length;i++){const P=dec(arr[i],s);if(P.length<3)continue;const d=d2(cen(P),c);if(d<bd){bd=d;bi=i;}}return bi;};
  const apply={
    strada(c){const nuova=!c.rif;let i=nuova?-1:findRoad(c.rif);if(!nuova&&i<0)return'strada non trovata';
      const old=i>=0?D.R[i]:null,oldP=old?dec(old,4):null;let k=c.classe?cls(c.classe):old?old[0]:cls('residential');if(k<0)k=cls('residential');
      if(c.carrabile===false&&!FOOT.has(D.cls[k]))k=cls('footway');if(c.carrabile===true&&FOOT.has(D.cls[k])&&D.cls[k]!=='steps')k=cls('residential');
      const ow=c.sensoUnico!=null?c.sensoUnico:old?old[1]:0,P=c.elimina?[]:(c.punti||oldP);if(!c.elimina&&(!P||P.length<2))return'strada senza punti';
      const nm=old?old[2]:(c.nome?D.names.indexOf(c.nome):-1);
      const ent=c.elimina?[k,0,-1,0]:[k,ow,nm,old?old[3]:1,...enc(P)];if(i>=0)D.R[i]=ent;else{D.R.push(ent);i=D.R.length-1;}CORR_IDX.R[i]=c.id;
      if(c.larghezza!=null){D.RWX=D.RWX||{};D.RWX[i]=c.larghezza;}
      // il grafo (traffico, polizia, pedoni): archi di questa strada rifatti lungo i punti nuovi, spezzati dove c'erano incroci
      const drive=c.carrabile!=null?(c.carrabile?1:0):(FOOT.has(D.cls[k])?0:1);
      const mine=[];if(oldP)for(let j=0;j<D.E.length;j++){const Pe=dec(D.E[j],6);if(Pe.length>=2&&Pe.every(p=>onLine(p,oldP,.8)))mine.push(j);}
      const tpl=mine.length?D.E[mine[0]].slice(2,6):[k,ow,drive,1];tpl[0]=k;tpl[1]=ow;tpl[2]=drive;
      if(!c.punti&&!c.elimina){for(const j of mine){const e=D.E[j];e[2]=k;e[3]=ow;e[4]=drive;}return;}
      const keep=new Set();for(const j of mine){keep.add(D.E[j][0]);keep.add(D.E[j][1]);}
      for(const j of mine.sort((a,b)=>b-a))D.E.splice(j,1);if(c.elimina)return;
      let a=nodeAt(P[0]),from=0;for(let q=1;q<P.length;q++){let n;if(q===P.length-1)n=nodeAt(P[q]);else{n=nodeNear(P[q]);if(n<0||!keep.has(n))continue;}
        D.E.push([a,n,...tpl,...enc(P.slice(from,q+1))]);a=n;from=q;}},
    area(c){let i=c.rif?findPoly(D.SQ,0,c.rif.centro):-1;if(c.rif&&i<0)return'piazza non trovata';
      const ent=c.elimina?[]:enc(c.poligono||dec(D.SQ[i],0));if(!c.elimina&&ent.length<6)return'piazza senza contorno';if(i>=0)D.SQ[i]=ent;else{D.SQ.push(ent);i=D.SQ.length-1;}CORR_IDX.SQ[i]=c.id;
      if(c.pavimento){D.SQP=D.SQP||{};D.SQP[i]=c.pavimento;}},
    edificio(c){let i=c.rif?findPoly(D.B,1,c.rif.centro):-1;if(c.rif&&i<0)return'edificio non trovato';const k=i>=0?D.B[i][0]:0;
      const ent=c.elimina?[k]:[k,...enc(c.poligono||dec(D.B[i],1))];if(i>=0)D.B[i]=ent;else{D.B.push(ent);i=D.B.length-1;}CORR_IDX.B[i]=c.id;
      if(c.piani!=null||c.altezza!=null){D.BH=D.BH||{};D.BH[i]={piani:c.piani,altezza:c.altezza};}},
    // ponte: nuovo, oppure uno dei dati (rif: i suoi estremi di prima) spostato, allungato, allargato o tolto
    ponte(c){D.BR=D.BR||[];let i=-1;if(c.rif){for(let j=0;j<D.BR.length;j++){const b=D.BR[j];if(b.length<5)continue;const A=[b[0]/2,b[1]/2],B=[b[2]/2,b[3]/2];
        if((near(A,c.rif.da,1)&&near(B,c.rif.a,1))||(near(A,c.rif.a,1)&&near(B,c.rif.da,1))){i=j;break;}}if(i<0)return'ponte non trovato';}
      if(c.elimina){if(i>=0)D.BR[i]=[];return;}if(!c.da||!c.a)return'ponte senza estremi';let k=cls(c.classe||(i>=0?D.cls[D.BR[i][4]]:'residential'));if(k<0)k=cls('residential');
      const ent=[Q(c.da[0]),Q(c.da[1]),Q(c.a[0]),Q(c.a[1]),k];if(c.larghezza)ent.push(c.larghezza);if(i>=0)D.BR[i]=ent;else D.BR.push(ent);}};
  for(const c of CORR){const f=apply[c.tipo];if(!f)continue;try{const e=f(c);if(e)CORR_ERR.push({id:c.id,tipo:c.tipo,e});}catch(err){CORR_ERR.push({id:c.id,tipo:c.tipo,e:String(err)});}}
  if(CORR_ERR.length)console.warn('correzioni non applicate',CORR_ERR);}
