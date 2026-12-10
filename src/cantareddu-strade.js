/* =====================================================================
   FURO 0.29 – piazza Carlo Alberto, il "Cantareddu": le strade come sono davvero (prima di core.js, come cantaro-strade.js).
   Riferimenti: docs/riferimenti/cantareddu-*.jpg. Il resto (livelli, scalinate, uovo, parcheggio) è in cantareddu.js.
   - Via Eritrea finisce contro il palazzo di Canalis Sport (che OSM non ha: si aggiunge qui); dopo si va solo a piedi.
   - La strada della BNL finisce un po' prima di oggi: lì comincia la rampa che scende al parcheggio sotto la piazza.
   ===================================================================== */
const CANALIS_M=P('cantareddu.palazzo_canalis'),ERITREA_END=P('cantareddu.fine_via_eritrea'),BNL_END=P('cantareddu.fine_strada_bnl');
const PASS=P('cantareddu.passaggio_canalis');
{const Q=m=>Math.round(m*2),cls=n=>D.cls.indexOf(n);
  const enc=pts=>{const o=[];let px=0,py=0;for(const [x,y] of pts){o.push(Q(x)-px,Q(y)-py);px=Q(x);py=Q(y);}return o;};
  const dec=(a,s)=>{const o=[];let x=0,y=0;for(let i=s;i+1<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/2,y/2]);}return o;};
  const node=(x,y)=>{D.N.push(Q(x),Q(y));return D.N.length/2-1;};
  const near=(P,x,y)=>P.findIndex(p=>Math.abs(p[0]-x)<1&&Math.abs(p[1]-y)<1);
  // via Eritrea: la parte carrabile si ferma al palazzo di Canalis; dopo resta un passaggio a piedi che gira attorno al palazzo
  for(let i=0;i<D.R.length;i++){const r=D.R[i];if(D.names[r[2]]!=='Via Eritrea')continue;const P=dec(r,4),k=near(P,30365,25334);if(k<0||near(P,30387.5,25364)<0)continue;
    D.R[i]=[...r.slice(0,4),...enc([...P.slice(0,k+1),ERITREA_END])];}
  for(let i=0;i<D.E.length;i++){const e=D.E[i],P=dec(e,6);if(near(P,30365,25334)<0||near(P,30387,25363)<0)continue;const k=near(P,30365,25334),n=node(...ERITREA_END);
    D.E[i]=[e[0],n,...e.slice(2,6),...enc([...P.slice(0,k+1),ERITREA_END])];
    D.E.push([n,e[1],cls('footway'),0,0,1,...enc([ERITREA_END,...PASS,P[P.length-1]])]);}
  for(const e of D.E){const P=dec(e,6);if(near(P,30387,25363)===0&&near(P,30392.5,25376.5)>0){e[2]=cls('footway');e[4]=0;}}
  // la strada della BNL (Via Cirenaica, di servizio) finisce dove comincia la rampa
  for(let i=0;i<D.R.length;i++){const r=D.R[i];if(D.cls[r[0]]!=='service')continue;const P=dec(r,4);if(near(P,30393.5,25347.5)<0||near(P,30379.5,25323.5)<0)continue;
    D.R[i]=[...r.slice(0,4),...enc([...P.slice(0,near(P,30379.5,25323.5)+1),BNL_END])];}
  // il palazzo di Canalis Sport
  D.B.push([0,...enc(CANALIS_M)]);
}
