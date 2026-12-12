/* =====================================================================
   FURO 0.27 – le strade del Parco del Cantaro che OSM non ha (docs/riferimenti/cantaro-schema.jpg).
   Gira PRIMA di core.js: aggiunge strade e archi del grafo direttamente nei dati D, così disegno, traffico,
   corsia, pedoni e polizia le trattano come tutte le altre.
   - la strada che taglia il parco a metà (dalla curva della statale fino all'angolo a nord-est);
   - la strada lungo il lato est del parco, dalla via in basso fino allo stesso angolo (con i parcheggi a spina di pesce);
   - il raccordo con la via che già c'era a est;
   - la gradinata verde che dall'angolo sale lungo il bordo della valle.
   Coordinate in metri (stessa proiezione dei dati); nei dati l'unità è 0,5 m.
   ===================================================================== */
{const Q=m=>Math.round(m*2),cls=n=>D.cls.indexOf(n);
  const node=(x,y)=>{for(let i=0;i<D.N.length;i+=2)if(D.N[i]===Q(x)&&D.N[i+1]===Q(y))return i/2;D.N.push(Q(x),Q(y));return D.N.length/2-1;};
  const enc=pts=>{const o=[];let px=0,py=0;for(const [x,y] of pts){o.push(Q(x)-px,Q(y)-py);px=Q(x);py=Q(y);}return o;};
  const decE=e=>{const o=[];let x=0,y=0;for(let i=6;i<e.length;i+=2){x+=e[i];y+=e[i+1];o.push([x/2,y/2]);}return o;};
  // spezza l'arco che passa per (x,y) in due, con un nodo nuovo lì
  const split=(x,y)=>{for(let i=0;i<D.E.length;i++){const e=D.E[i],P=decE(e),k=P.findIndex(p=>p[0]===x&&p[1]===y);if(k<=0||k>=P.length-1)continue;
    const n=node(x,y);D.E[i]=[e[0],n,...e.slice(2,6),...enc(P.slice(0,k+1))];D.E.push([n,e[1],...e.slice(2,6),...enc(P.slice(k))]);return n;}return node(x,y);};
  const road=(c,pts,drive)=>{D.R.push([cls(c),0,-1,1,...enc(pts)]);const a=node(...pts[0]),b=node(...pts[pts.length-1]);D.E.push([a,b,cls(c),0,drive?1:0,1,...enc(pts)]);};
  const T1=P('cantaro.strada_taglio'),CW=T1[0],NE=T1[T1.length-1];
  split(...CW);
  road('residential',T1,1);                                                             // taglia il parco
  road('residential',P('cantaro.strada_est'),1);// lato est, coi parcheggi
  road('residential',P('cantaro.raccordo'),1);// raccordo con la via a est
  road('steps',P('cantaro.gradinata'),0);// gradinata
  // i vialetti del parco (0.32, li disegna cantaro.js; qui solo per far passeggiare la gente)
  for(const [v] of P('cantaro.vialetti'))D.E.push([node(...v[0]),node(...v[v.length-1]),cls('footway'),0,0,1,...enc(v)]);
}
