/* =====================================================================
   FURO 0.30 – l'editor della mappa (solo in editor.html, non collegato dal gioco).
   La mappa si disegna con lo stesso codice del gioco. Le modifiche diventano correzioni (in metri) salvate sul telefono
   (localStorage furo_editor_corr) e si esportano in uno zip con data/correzioni.json e le foto prima/dopo di ogni zona.
   "Aggiorna" ricarica la pagina: i dati vengono rifatti con le correzioni, così si vede il risultato vero del gioco.
   Telefono: un dito sposta la mappa, due dita zoomano, un tocco seleziona; le maniglie si trascinano.
   PC: trascina per spostare, rotellina per lo zoom, Ctrl+Z / Ctrl+Y, Canc elimina, Invio finisce il disegno, Esc annulla.
   ===================================================================== */
const ED={corr:[],sel:null,tool:'sel',sub:'panchina',draw:null,undo:[],redo:[],snap:true,drag:null,meas:null,dirty:false,lastV:-1,cut:null,
  lay:{strade:1,marciapiedi:1,scale:1,edifici:1,ponti:1,verde:1,attivita:1,muri:0,collisioni:0,livelli:0,note:1,correzioni:1},foto:URLQ.get('foto')==='1'};
{const s=URLQ;ED.base=s.get('base')==='1';}
const EM=v=>v/PXM,EP=v=>v*PXM,edId=()=>'c'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),edDay=()=>new Date().toISOString().slice(0,10);
const r1=v=>Math.round(v*10)/10,rp=p=>[r1(p[0]),r1(p[1])];
// ---------- salvataggio sul telefono ----------
function edLoad(){try{const d=JSON.parse(localStorage.getItem(CORR_KEY)||'null');if(d&&d.correzioni){ED.corr=d.correzioni;return;}}catch(e){}ED.corr=((typeof CORREZIONI!=='undefined'&&CORREZIONI.correzioni)||[]).map(c=>JSON.parse(JSON.stringify(c)));}
function edSave(){try{localStorage.setItem(CORR_KEY,JSON.stringify({versione:1,correzioni:ED.corr}));}catch(e){edMsg('Non riesco a salvare sul telefono');}}
function edCam(){try{localStorage.setItem('furo_editor_cam',JSON.stringify([cam.x,cam.y,cam.z]));}catch(e){}}
function edPush(){ED.undo.push(JSON.stringify(ED.corr));if(ED.undo.length>80)ED.undo.shift();ED.redo.length=0;}
function edChanged(){ED.dirty=true;edSave();edPanel();}
function edMsg(t,ms){const m=$('edmsg');m.textContent=t;m.style.display='block';clearTimeout(edMsg.t);edMsg.t=setTimeout(()=>m.style.display='none',ms||2200);}
// ---------- coordinate ----------
const s2w=(sx,sy)=>[cam.x+(sx-W/2)/cam.z,cam.y+(sy-H/2)/cam.z],w2s=(x,y)=>[(x-cam.x)*cam.z+W/2,(y-cam.y)*cam.z+H/2];
const pM=f=>{const o=[];for(let i=0;i<f.length;i+=2)o.push([r1(EM(f[i])),r1(EM(f[i+1]))]);return o;};
const cenM=P=>{let x=0,y=0;for(const p of P){x+=p[0];y+=p[1];}return[x/P.length,y/P.length];};
const near2=(cells,fn)=>{const out=[];for(const ci of cells)for(const f of grid[ci]||[])if(fn(f))out.push(f);return out;};
const cellsAround=(x,y,r)=>{const o=[];for(let cy=Math.floor((y-r)/CS);cy<=Math.floor((y+r)/CS);cy++)for(let cx=Math.floor((x-r)/CS);cx<=Math.floor((x+r)/CS);cx++)o.push(gi(cx,cy));return o;};
// ---------- aggancio: a vertici e bordi vicini (strade, edifici, correzioni), e agli angoli di 15° rispetto al punto prima ----------
function edSnap(p,prev,skip){if(!ED.snap)return p;const tol=EM(16/cam.z),X=EP(p[0]),Y=EP(p[1]);let best=null,bd=tol*tol;
  const tryP=q=>{const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<bd){bd=d;best=q;}};
  for(const f of near2(cellsAround(X,Y,EP(tol)+40),f=>f.L===2||f.L===4)){const P=f.p;for(let i=0;i<P.length;i+=2)tryP([EM(P[i]),EM(P[i+1])]);}
  for(const c of ED.corr){if(c===skip)continue;for(const q of edPts(c))tryP(q);}
  if(best)return rp(best);
  // sul bordo di una strada o di un edificio
  let bd2=tol*tol*.5,bp=null;for(const f of near2(cellsAround(X,Y,EP(tol)+40),f=>f.L===2||f.L===4)){const P=f.p,n=P.length/2,cl=f.L===4;for(let i=0;i<(cl?n:n-1);i++){const j=(i+1)%n,ax=EM(P[2*i]),ay=EM(P[2*i+1]),bx=EM(P[2*j]),by=EM(P[2*j+1]),dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1;
    let t=((p[0]-ax)*dx+(p[1]-ay)*dy)/L;t=Math.max(0,Math.min(1,t));const q=[ax+t*dx,ay+t*dy],d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<bd2){bd2=d;bp=q;}}}
  if(bp)return rp(bp);
  if(prev){const dx=p[0]-prev[0],dy=p[1]-prev[1],L=Math.hypot(dx,dy),a=Math.atan2(dy,dx),st=Math.PI/12,sa=Math.round(a/st)*st;if(Math.abs(sa-a)<.06&&L>.5)return rp([prev[0]+Math.cos(sa)*L,prev[1]+Math.sin(sa)*L]);}
  return rp(p);}
// ---------- i punti di una correzione (per disegno, aggancio e maniglie) ----------
function edPts(c){return c.punti||c.poligono||(c.da?[c.da,c.a]:c.freccia?c.freccia:c.tratto?c.tratto:c.pos?(c.fine?[c.pos,c.fine]:c.porta?[c.pos,c.porta]:[c.pos]):c.porta?[c.porta]:[]);}
// ---------- elementi esistenti: dalla mappa alla loro correzione ----------
const edFind=id=>ED.corr.find(c=>c.id===id);
function edBaseRoad(f){return{nome:f.name,a:pM(f.p)[0],b:pM(f.p).at(-1)};}
function edPickFeature(x,y){const X=EP(x),Y=EP(y),tol=12/cam.z;
  // attività e porte
  if(ED.lay.attivita)for(const p of POIS){const d=doorOf(p);if(Math.hypot(p.x-X,p.y-Y)<tol*1.4||(d&&Math.hypot(d.x-X,d.y-Y)<tol*1.4))return{k:'poi',p};}
  const fs=near2(cellsAround(X,Y,60),f=>f.L===2||f.L===4||(f.L===0&&f.t===13));let best=null,bd=1e18;
  for(const f of fs){if(f.L===2){if(!(f.cls==='steps'?ED.lay.scale:EDL_FOOT.has(f.cls)?ED.lay.marciapiedi:ED.lay.strade))continue;const P=f.p;for(let i=2;i<P.length;i+=2){const d=segD2(X,Y,P[i-2],P[i-1],P[i],P[i+1]);const lim=(f.w/2+tol)**2;if(d<lim&&d<bd){bd=d;best={k:'strada',f};}}}}
  if(best)return best;
  for(const f of fs)if(f.L===4&&ED.lay.edifici&&pip(f.p,X,Y))return{k:'edificio',f};
  for(const f of fs)if(f.L===0&&f.t===13&&pip(f.p,X,Y))return{k:'area',f};
  return null;}
function edPickCorr(x,y){const tol=EM(12/cam.z);let best=null,bd=tol*tol*4;
  for(const c of ED.corr){const P=edPts(c);if(!P.length)continue;
    const closed=c.poligono;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const d=(i<P.length-1||closed)&&P.length>1?(()=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;let t=((x-a[0])*dx+(y-a[1])*dy)/L;t=Math.max(0,Math.min(1,t));return(a[0]+t*dx-x)**2+(a[1]+t*dy-y)**2;})():(a[0]-x)**2+(a[1]-y)**2;if(d<bd){bd=d;best=c;}}
    if(closed&&pip(P.flat(),x,y)&&!best)best=c;}
  return best;}
// selezione → la correzione da modificare (si crea al primo cambiamento)
function edSelCorr(make){const s=ED.sel;if(!s)return null;if(s.c)return s.c;if(!make)return null;edPush();let c;
  if(s.k==='strada'){const f=s.f,ex=CORR_IDX.R[f.rdi]&&edFind(CORR_IDX.R[f.rdi]);c=ex||{id:edId(),tipo:'strada',quando:edDay(),rif:edBaseRoad(f),classe:f.cls,punti:pM(f.p)};if(f.cls==='steps'&&c.larghezza==null)c.larghezza=D.rw[D.cls.indexOf('steps')];}
  else if(s.k==='edificio'){const f=s.f,ex=CORR_IDX.B[f.bi]&&edFind(CORR_IDX.B[f.bi]);c=ex||{id:edId(),tipo:'edificio',quando:edDay(),rif:{centro:rp(cenM(pM(f.p)))},poligono:pM(f.p)};}
  else if(s.k==='area'){const f=s.f,ex=CORR_IDX.SQ[f.si]&&edFind(CORR_IDX.SQ[f.si]);c=ex||{id:edId(),tipo:'area',quando:edDay(),rif:{centro:rp(cenM(pM(f.p)))},poligono:pM(f.p),pavimento:f.pav||'lastre'};}
  else if(s.k==='poi'){const p=s.p,ex=p.corr&&edFind(p.corr);const d=doorOf(p);c=ex||{id:edId(),tipo:'attivita',quando:edDay(),poi:{nome:p.n,at:rp([EM(p.x),EM(p.y)])},pos:rp([EM(p.x),EM(p.y)]),porta:d?rp([EM(d.x),EM(d.y)]):undefined};}
  if(c&&!ED.corr.includes(c))ED.corr.push(c);s.c=c;return c;}
// ---------- strumenti ----------
const ED_TOOLS=[['sel','👆','Seleziona'],['scala','▤','Scalinata'],['strada','🛣','Strada'],['area','⬛','Piazza'],['edificio','🏠','Edificio'],['ponte','🌉','Ponte'],['muro','🧱','Muro'],
  ['livello','⛰','Livello'],['attivita','🏪','Attività'],['oggetto','🪑','Oggetto'],['nota','➜','Nota'],['disegno','✏','A mano']];
const ED_OBJ=[['panchina','Panchina'],['lampione','Lampione'],['fontana','Fontana'],['albero','Albero'],['sbarra','Sbarra'],['paletti','Paletti']];
function edTools(){const T=$('edtools');T.innerHTML='';for(const [k,i,l] of ED_TOOLS){const b=document.createElement('button');b.className='edb'+(ED.tool===k?' on':'');b.innerHTML='<b>'+i+'</b>'+l;b.onclick=()=>edSetTool(k);T.appendChild(b);}}
function edSetTool(k){ED.tool=k;ED.draw=null;ED.cut=null;if(k!=='sel')ED.sel=null;edTools();edPanel();edHint();}
function edHint(){const H={sel:'Tocca una cosa sulla mappa per modificarla. Trascina le maniglie.',scala:'Tocca dove comincia e dove finisce la scalinata.',strada:'Tocca i punti della strada, poi Fine.',area:'Tocca gli angoli della piazza, poi Fine.',
  edificio:'Tocca gli angoli dell\'edificio, poi Fine.',ponte:'Tocca i due capi del ponte.',muro:'Tocca i punti del muro, poi Fine.',livello:'Tocca gli angoli della zona, poi Fine.',attivita:'Tocca dove sta la nuova attività.',
  oggetto:'Scegli l\'oggetto nel pannello e tocca dove va.',nota:'Tocca da dove parte la freccia e dove punta, poi scrivi.',disegno:'Disegna col dito sopra la mappa, poi scrivi la nota.'}[ED.tool]||'';
  $('edhint').textContent=(ED.dirty?'⟳ Tocca Aggiorna per vedere il risultato vero. ':'')+H;}
function edNew(c){edPush();c.id=edId();c.quando=edDay();ED.corr.push(c);ED.sel={k:'corr',c};ED.tool='sel';ED.draw=null;edTools();edChanged();edHint();return c;}
function edFinishDraw(){const d=ED.draw;if(!d)return;const n=d.pts.length,t=ED.tool;
  if(t==='strada'&&n>=2)edNew({tipo:'strada',nuova:1,classe:'residential',carrabile:true,punti:d.pts,larghezza:6});
  else if(t==='muro'&&n>=2)edNew({tipo:'muro',punti:d.pts,stile:'muretto',ferma:'tutti'});
  else if((t==='area'||t==='edificio'||t==='livello')&&n>=3)edNew(t==='area'?{tipo:'area',poligono:d.pts,pavimento:'lastre'}:t==='edificio'?{tipo:'edificio',poligono:d.pts,piani:2}:{tipo:'livello',poligono:d.pts,quota:'alto',bordo:true,collegamenti:[]});
  else{edMsg('Servono più punti');return;}}
function edTap(x,y){const t=ED.tool,p=edSnap([x,y],ED.draw&&ED.draw.pts.at(-1));
  if(ED.cut){edCutAt(x,y);return;}
  if(ED.addV){edAddVertex(x,y);return;}
  if(ED.link){const c=ED.sel&&ED.sel.c;if(c){edPush();(c.collegamenti=c.collegamenti||[]).push(p);edChanged();}ED.link=false;edPanel();return;}
  if(t==='sel'){const c=ED.lay.correzioni?edPickCorr(x,y):null;if(c){ED.sel={k:'corr',c};}else{const f=edPickFeature(x,y);ED.sel=f;if(f){const id=f.k==='strada'?CORR_IDX.R[f.f.rdi]:f.k==='edificio'?CORR_IDX.B[f.f.bi]:f.k==='area'?CORR_IDX.SQ[f.f.si]:f.p.corr;if(id&&edFind(id))f.c=edFind(id);}}edPanel();return;}
  if(!ED.draw)ED.draw={pts:[]};ED.draw.pts.push(p);const n=ED.draw.pts.length;
  if(t==='scala'&&n===2)edNew({tipo:'strada',nuova:1,classe:'steps',carrabile:false,punti:ED.draw.pts,larghezza:2.5,sale:'b'});
  else if(t==='ponte'&&n===2)edNew({tipo:'ponte',da:ED.draw.pts[0],a:ED.draw.pts[1],classe:'residential',ponte:'ponte',sopra:'strada'});
  else if(t==='nota'&&n===2)edNew({tipo:'nota',freccia:ED.draw.pts,testo:''});
  else if(t==='attivita')edNew({tipo:'attivita',nuova:{nome:'Nuova attività',tipo:'negozio',cat:2},pos:p});
  else if(t==='oggetto'){if(ED.sub==='sbarra'||ED.sub==='paletti'){if(n===2)edNew({tipo:'oggetto',cosa:ED.sub,pos:ED.draw.pts[0],fine:ED.draw.pts[1]});}else edNew({tipo:'oggetto',cosa:ED.sub,pos:p,angolo:0});}
  edPanel();}
// taglia: la strada si spezza nel punto toccato, poi si sceglie che parte tenere
function edCutAt(x,y){const c=edSelCorr(true);if(!c||!c.punti){ED.cut=null;return;}const P=c.punti;let bi=0,bt=0,bd=1e18;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;let t=((x-a[0])*dx+(y-a[1])*dy)/L;t=Math.max(0,Math.min(1,t));const d=(a[0]+t*dx-x)**2+(a[1]+t*dy-y)**2;if(d<bd){bd=d;bi=i;bt=t;}}
  const a=P[bi-1],b=P[bi],q=rp([a[0]+(b[0]-a[0])*bt,a[1]+(b[1]-a[1])*bt]);ED.cut={A:[...P.slice(0,bi),q],B:[q,...P.slice(bi)]};edPanel();}
function edAddVertex(x,y){const c=edSelCorr(true);ED.addV=false;if(!c)return;const P=c.punti||c.poligono;if(!P)return;let bi=1,bd=1e18;const n=P.length,cl=!!c.poligono;
  for(let i=0;i<(cl?n:n-1);i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;let t=((x-a[0])*dx+(y-a[1])*dy)/L;t=Math.max(0,Math.min(1,t));const d=(a[0]+t*dx-x)**2+(a[1]+t*dy-y)**2;if(d<bd){bd=d;bi=i+1;}}
  P.splice(bi,0,rp([x,y]));ED.lastV=bi;edChanged();}
// ---------- maniglie della selezione ----------
function edHandles(){const s=ED.sel;if(!s)return[];const c=s.c,H=[];let P=null,closed=false;
  if(c){P=edPts(c);closed=!!c.poligono;}else if(s.k==='strada')P=pM(s.f.p);else if(s.k==='edificio'||s.k==='area'){P=pM(s.f.p);closed=true;}else if(s.k==='poi'){const d=doorOf(s.p);H.push({k:'pos',x:EM(s.p.x),y:EM(s.p.y)});if(d)H.push({k:'porta',x:EM(d.x),y:EM(d.y)});return H;}
  if(!P)return H;
  if(c&&c.tipo==='attivita'){H.push({k:'pos',x:c.pos[0],y:c.pos[1]});if(c.porta)H.push({k:'porta',x:c.porta[0],y:c.porta[1]});return H;}
  P.forEach((q,i)=>H.push({k:'v',i,x:q[0],y:q[1]}));
  if(P.length>1&&!(c&&(c.tipo==='nota'&&c.tratto))){const C=cenM(P);H.push({k:'move',x:C[0],y:C[1]});let r=0;for(const q of P)r=Math.max(r,Math.hypot(q[0]-C[0],q[1]-C[1]));H.push({k:'rot',x:C[0],y:C[1]-r-EM(28/cam.z),cx:C[0],cy:C[1]});}
  else if(c&&c.tipo==='oggetto'&&!c.fine)H.push({k:'rot',x:c.pos[0],y:c.pos[1]-EM(30/cam.z),cx:c.pos[0],cy:c.pos[1]});
  return H;}
function edHandleAt(sx,sy){for(const h of edHandles()){const [x,y]=w2s(EP(h.x),EP(h.y));if(Math.hypot(x-sx,y-sy)<18)return h;}return null;}
function edDragHandle(h,x,y,start){const c=edSelCorr(true);if(!c)return;const P=edPts(c),isSteps=c.tipo==='strada'&&(c.classe==='steps'||(ED.sel.f&&ED.sel.f.cls==='steps'));
  if(h.k==='pos'){const q=edSnap([x,y],null,c);c.pos=q;ED.meas='posizione';return;}
  if(h.k==='porta'){c.porta=edSnap([x,y],null,c);ED.meas='porta';return;}
  if(h.k==='v'){let q=edSnap([x,y],P[h.i-1]||P[h.i+1],c);
    if(isSteps&&P.length===2){const o=P[1-h.i],a=start.orig[h.i],ux=a[0]-o[0],uy=a[1]-o[1],L=Math.hypot(ux,uy)||1,t=((x-o[0])*ux+(y-o[1])*uy)/L;q=rp([o[0]+ux/L*Math.max(.5,t),o[1]+uy/L*Math.max(.5,t)]);}// la scalinata si allunga o accorcia nel suo asse
    P[h.i][0]=q[0];P[h.i][1]=q[1];ED.lastV=h.i;const segs=[];if(P[h.i-1])segs.push(Math.hypot(q[0]-P[h.i-1][0],q[1]-P[h.i-1][1]));if(P[h.i+1])segs.push(Math.hypot(q[0]-P[h.i+1][0],q[1]-P[h.i+1][1]));ED.meas=segs.map(v=>v.toFixed(1)+' m').join(' · ');return;}
  if(h.k==='move'){let dx=x-start.x,dy=y-start.y;const p0=start.orig[0],sn=edSnap([p0[0]+dx,p0[1]+dy],null,c);dx=sn[0]-p0[0];dy=sn[1]-p0[1];P.forEach((q,i)=>{q[0]=r1(start.orig[i][0]+dx);q[1]=r1(start.orig[i][1]+dy);});ED.meas='spostata di '+Math.hypot(dx,dy).toFixed(1)+' m';return;}
  if(h.k==='rot'){let a=Math.atan2(y-h.cy,x-h.cx)-Math.atan2(start.y-h.cy,start.x-h.cx);if(ED.snap){const st=Math.PI/36;a=Math.round(a/st)*st;}
    if(c.tipo==='oggetto'&&!c.fine){c.angolo=r1((start.ang||0)+a);ED.meas=Math.round(c.angolo*57.3)+'°';return;}
    const ca=Math.cos(a),sa=Math.sin(a);P.forEach((q,i)=>{const ox=start.orig[i][0]-h.cx,oy=start.orig[i][1]-h.cy;q[0]=r1(h.cx+ox*ca-oy*sa);q[1]=r1(h.cy+ox*sa+oy*ca);});ED.meas='ruotata di '+Math.round(a*57.3)+'°';}}
// ---------- pannello della selezione ----------
const ED_CLS=['residential','tertiary','secondary','unclassified','service','living_street','pedestrian','footway','path','steps'];
function edPanel(){const P=$('edpanel'),s=ED.sel;let h='';const c=s&&s.c;
  const inp=(lab,key,type,opt)=>{const v=c&&c[key]!=null?c[key]:(opt&&opt.def!=null?opt.def:'');
    if(type==='sel')return`<label>${lab}<select data-k="${key}">${opt.o.map(([a,b])=>`<option value="${a}"${String(v)===String(a)?' selected':''}>${b}</option>`).join('')}</select></label>`;
    if(type==='range')return`<label>${lab} <span data-v="${key}">${(+v).toFixed(1)} m</span><input type="range" data-k="${key}" min="${opt.min}" max="${opt.max}" step=".1" value="${v}"></label>`;
    if(type==='chk')return`<label>${lab}<input type="checkbox" data-k="${key}"${v?' checked':''}></label>`;
    if(type==='area')return`<label style="display:block">${lab}<textarea data-k="${key}">${v}</textarea></label>`;
    return`<label>${lab}<input type="text" data-k="${key}" value="${String(v).replace(/"/g,'&quot;')}"></label>`;};
  if(ED.cut){h=`<h4>Dove finisce la strada?</h4><div class="note">Verde = la prima parte, blu = la seconda.</div><div class="row"><button class="edb" data-a="cutA">Tieni la verde</button><button class="edb" data-a="cutB">Tieni la blu</button><button class="edb" data-a="cutNo">Annulla</button></div>`;}
  else if(ED.draw&&['strada','muro','area','edificio','livello'].includes(ED.tool))h=`<h4>${ED.draw.pts.length} punti</h4><div class="row"><button class="edb go" data-a="fine">Fine</button><button class="edb" data-a="togli">Togli l'ultimo</button><button class="edb" data-a="annulla">Annulla</button></div>`;
  else if(ED.tool==='oggetto')h=`<h4>Che oggetto?</h4><div class="row">${ED_OBJ.map(([k,l])=>`<button class="edb${ED.sub===k?' on':''}" data-o="${k}">${l}</button>`).join('')}</div><div class="note">Sbarra e paletti: tocca i due capi.</div>`;
  else if(s){const t=c?c.tipo:s.k,steps=t==='strada'&&((c&&c.classe==='steps')||(s.f&&s.f.cls==='steps'));
    const title={strada:steps?'Scalinata':'Strada',edificio:'Edificio',area:'Piazza / area pedonale',ponte:'Ponte o sottopasso',muro:'Muro, ringhiera, recinzione',livello:'Livello',attivita:'Attività',poi:'Attività',oggetto:'Oggetto',nota:'Nota per Claude'}[t]||t;
    h=`<h4>${title}${s.f&&s.f.name?' · '+s.f.name:s.p?' · '+s.p.n:''}</h4>`;
    if(t==='strada'){const w=c&&c.larghezza!=null?c.larghezza:s.f?EM(s.f.w):6;h+=inp('Larghezza','larghezza','range',{min:1,max:16,def:w});
      if(steps)h+=inp('Si sale verso','sale','sel',{o:[['b','la fine'],['a','l\'inizio']],def:'b'});
      else{h+=inp('Senso unico','sensoUnico','sel',{o:[['0','no, doppio senso'],['1','sì, nel verso del disegno'],['-1','sì, al contrario']],def:s.f?s.f.ow||0:0});h+=inp('Carrabile','carrabile','chk',{def:s.f?!EDL_FOOT.has(s.f.cls):true});
        h+=inp('Tipo','classe','sel',{o:ED_CLS.map(k=>[k,k]),def:s.f?s.f.cls:'residential'});}
      h+=`<div class="row"><button class="edb" data-a="taglia">✂ Taglia dove finisce</button><button class="edb" data-a="addv">＋ punto</button><button class="edb" data-a="delv">− punto</button></div>`;}
    else if(t==='edificio')h+=inp('Piani','piani','sel',{o:[[1,1],[2,2],[3,3],[4,4],[5,5],[6,6]],def:2})+inp('Altezza (m)','altezza','text')+`<div class="row"><button class="edb" data-a="addv">＋ angolo</button><button class="edb" data-a="delv">− angolo</button></div>`;
    else if(t==='area')h+=inp('Pavimento','pavimento','sel',{o:Object.keys(PAVIMENTI).map(k=>[k,k]),def:'lastre'})+`<div class="row"><button class="edb" data-a="addv">＋ angolo</button><button class="edb" data-a="delv">− angolo</button></div>`;
    else if(t==='ponte')h+=inp('È un','ponte','sel',{o:[['ponte','ponte (passa sopra)'],['sottopasso','sottopasso (passa sotto, coperto)']]})+inp('Sopra ci passa','sopra','sel',{o:[['strada','la strada (macchine)'],['pedoni','solo pedoni']]})+inp('Tipo di strada','classe','sel',{o:ED_CLS.map(k=>[k,k])});
    else if(t==='muro')h+=inp('Che cos\'è','stile','sel',{o:[['muro','muro'],['muretto','muretto'],['ringhiera','ringhiera'],['recinzione','recinzione']]})+inp('Ferma','ferma','sel',{o:[['tutti','macchine e pedoni'],['auto','solo le macchine'],['pedoni','solo i pedoni']]})+`<div class="row"><button class="edb" data-a="addv">＋ punto</button><button class="edb" data-a="delv">− punto</button></div>`;
    else if(t==='livello')h+=inp('La zona è','quota','sel',{o:[['alto','più alta'],['basso','più bassa']]})+inp('Muretto sul bordo','bordo','chk')+`<div class="note">${(c&&c.collegamenti||[]).length} collegamenti (scale, rampe): lì il muretto si apre.</div><div class="row"><button class="edb" data-a="link">＋ collegamento</button><button class="edb" data-a="addv">＋ angolo</button></div>`;
    else if(t==='attivita'||t==='poi'){if(c&&c.nuova)h+=`<label>Nome<input type="text" data-n="nome" value="${(c.nuova.nome||'').replace(/"/g,'&quot;')}"></label><label>Tipo<select data-n="tipo">${['bar','ristorante','negozio','abiti','farmacia','tabacchi','market','forno','ufficio','altro'].map(k=>`<option${c.nuova.tipo===k?' selected':''}>${k}</option>`).join('')}</select></label>`;
      else h+=`<div class="note">Trascina il punto giallo per spostare l'attività, quello verde per spostare la porta.</div>`;}
    else if(t==='oggetto')h+=`<div class="note">${c.cosa}${c.fine?' · trascina i due capi':' · trascina per spostare, la maniglia in alto per girare'}</div>`;
    if(c)h+=inp('Commento','commento','area');
    if(t==='nota')h=h.replace('Commento','Cosa devo fare');
    h+=`<div class="row">${c||s.k!=='poi'?`<button class="edb" data-a="elimina">🗑 ${c&&!c.rif&&!c.poi?'Togli la correzione':'Elimina dalla mappa'}</button>`:''}${c&&(c.rif||c.poi)?'<button class="edb" data-a="ripristina">↺ Com\'era</button>':''}<button class="edb" data-a="chiudi">Chiudi</button></div>`;}
  P.innerHTML=h;P.style.display=h?'block':'none';$('edhint').style.display=h?'none':'block';
  P.querySelectorAll('[data-k]').forEach(el=>el.oninput=el.onchange=()=>{const cc=edSelCorr(true);if(!cc)return;const k=el.dataset.k;let v=el.type==='checkbox'?el.checked:el.value;
    if(el.type==='range'){v=+v;const sp=P.querySelector(`[data-v="${k}"]`);if(sp)sp.textContent=v.toFixed(1)+' m';}if(k==='sensoUnico'||k==='piani')v=+v;if(k==='altezza')v=v===''?null:+v;
    if(!el._pushed){el._pushed=1;}cc[k]=v;ED.dirty=true;edSave();edHint();});
  P.querySelectorAll('[data-n]').forEach(el=>el.oninput=el.onchange=()=>{const cc=s.c;cc.nuova[el.dataset.n]=el.value;const cat={bar:0,ristorante:1,ufficio:5}[cc.nuova.tipo];cc.nuova.cat=cat!=null?cat:2;edSave();});
  P.querySelectorAll('[data-o]').forEach(el=>el.onclick=()=>{ED.sub=el.dataset.o;ED.draw=null;edPanel();});
  P.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>edAction(el.dataset.a));}
function edAction(a){const s=ED.sel;
  if(a==='fine')return edFinishDraw();if(a==='togli'){if(ED.draw)ED.draw.pts.pop();return edPanel();}if(a==='annulla'){ED.draw=null;return edPanel();}
  if(a==='cutA'||a==='cutB'){const c=edSelCorr(true);edPush();c.punti=ED.cut[a==='cutA'?'A':'B'];ED.cut=null;edChanged();return;}if(a==='cutNo'){ED.cut=null;return edPanel();}
  if(a==='taglia'){ED.cut=null;ED.cutPending=true;edMsg('Tocca il punto della strada dove deve finire');return;}
  if(a==='addv'){ED.addV=true;edMsg('Tocca il lato dove aggiungere il punto');return;}
  if(a==='delv'){const c=edSelCorr(true);const P=c&&(c.punti||c.poligono);if(!P)return;const min=c.poligono?3:2;if(P.length<=min)return edMsg('Non si può togliere altro');edPush();P.splice(ED.lastV>=0&&ED.lastV<P.length?ED.lastV:P.length-1,1);ED.lastV=-1;return edChanged();}
  if(a==='link'){ED.link=true;edMsg('Tocca dove c\'è la scala o la rampa');return;}
  if(a==='elimina'){if(!s)return;const c=s.c;edPush();if(c&&!c.rif&&!c.poi){ED.corr.splice(ED.corr.indexOf(c),1);}else{const cc=edSelCorr(false)||edSelCorr(true);cc.elimina=true;}ED.sel=null;return edChanged();}
  if(a==='ripristina'){const c=s&&s.c;if(!c)return;edPush();if((typeof CORREZIONI!=='undefined')&&(CORREZIONI.correzioni||[]).some(x=>x.id===c.id))c.annullata=true;else ED.corr.splice(ED.corr.indexOf(c),1);ED.sel=null;return edChanged();}
  if(a==='chiudi'){ED.sel=null;return edPanel();}}
// ---------- disegno sopra la mappa ----------
function edDrawPath(P,closed){ctx.beginPath();P.forEach(([x,y],i)=>i?ctx.lineTo(EP(x),EP(y)):ctx.moveTo(EP(x),EP(y)));if(closed)ctx.closePath();}
function edArrow(a,b,col,z){const ax=EP(a[0]),ay=EP(a[1]),bx=EP(b[0]),by=EP(b[1]),an=Math.atan2(by-ay,bx-ax),k=12/z;ctx.strokeStyle=col;ctx.lineWidth=3/z;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx-Math.cos(an-.4)*k,by-Math.sin(an-.4)*k);ctx.lineTo(bx-Math.cos(an+.4)*k,by-Math.sin(an+.4)*k);ctx.closePath();ctx.fill();}
const ED_COL={strada:'#4fc3f7',edificio:'#ff8a65',area:'#ffd54f',ponte:'#81c784',muro:'#e0e0e0',livello:'#ba68c8',attivita:'#f2b632',oggetto:'#a5d6a7',nota:'#ff5252'};
function edDrawCorr(c,z,sel){const P=edPts(c),col=ED_COL[c.tipo]||'#fff';if(!P.length)return;ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  if(c.elimina){ctx.strokeStyle='rgba(255,60,60,.9)';ctx.lineWidth=3/z;ctx.setLineDash([8/z,6/z]);edDrawPath(P,!!c.poligono);ctx.stroke();ctx.setLineDash([]);ctx.restore();return;}
  if(c.tipo==='strada'){const w=EP(c.larghezza||(c.classe==='steps'?2.5:6));edDrawPath(P);ctx.strokeStyle=c.classe==='steps'?'rgba(207,196,173,.85)':'rgba(79,195,247,.35)';ctx.lineWidth=w;ctx.lineCap=c.classe==='steps'?'butt':'round';ctx.stroke();
    if(c.classe==='steps'){ctx.strokeStyle='rgba(70,55,40,.6)';ctx.setLineDash([3,6]);ctx.stroke();ctx.setLineDash([]);if(P.length===2){const s=c.sale==='a'?[P[1],P[0]]:P;edArrow([(s[0][0]*2+s[1][0])/3,(s[0][1]*2+s[1][1])/3],[(s[0][0]+s[1][0]*2)/3,(s[0][1]+s[1][1]*2)/3],'#5a3d28',z);}}
    edDrawPath(P);ctx.strokeStyle=col;ctx.lineWidth=(sel?3:1.5)/z;ctx.setLineDash([6/z,5/z]);ctx.stroke();ctx.setLineDash([]);}
  else if(c.tipo==='area'||c.tipo==='edificio'||c.tipo==='livello'){edDrawPath(P,true);ctx.fillStyle=c.tipo==='area'?((PAVIMENTI[c.pavimento]||PAVIMENTI.lastre)[0]+'aa'):c.tipo==='edificio'?'rgba(181,88,58,.55)':c.quota==='basso'?'rgba(40,30,90,.3)':'rgba(255,240,200,.25)';ctx.fill();
    ctx.strokeStyle=col;ctx.lineWidth=(sel?3:1.5)/z;ctx.stroke();if(c.tipo==='livello')for(const g of c.collegamenti||[]){ctx.fillStyle='#7be38f';ctx.beginPath();ctx.arc(EP(g[0]),EP(g[1]),6/z,0,6.283);ctx.fill();}}
  else if(c.tipo==='ponte'){edDrawPath(P);ctx.strokeStyle=c.ponte==='sottopasso'?'rgba(60,60,70,.7)':'rgba(170,166,156,.85)';ctx.lineWidth=EP(c.classe==='footway'?3:7);ctx.lineCap='butt';ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=2/z;ctx.stroke();}
  else if(c.tipo==='muro')corrDrawWall(ctx,c,EP);
  else if(c.tipo==='oggetto')corrDrawObj(ctx,c,EP);
  else if(c.tipo==='attivita'){const [x,y]=c.pos;ctx.fillStyle=col;ctx.beginPath();ctx.arc(EP(x),EP(y),7/z,0,6.283);ctx.fill();if(c.porta){ctx.strokeStyle=col;ctx.lineWidth=2/z;ctx.beginPath();ctx.moveTo(EP(x),EP(y));ctx.lineTo(EP(c.porta[0]),EP(c.porta[1]));ctx.stroke();}
    ctx.font=`700 ${12/z}px Rubik, sans-serif`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=3/z;const n=c.nuova?c.nuova.nome:c.nome||(c.poi&&c.poi.nome)||'';ctx.strokeText(n,EP(x),EP(y)-12/z);ctx.fillText(n,EP(x),EP(y)-12/z);}
  else if(c.tipo==='nota'&&ED.lay.note){if(c.freccia)edArrow(c.freccia[0],c.freccia[1],col,z);if(c.tratto){edDrawPath(c.tratto);ctx.strokeStyle=col;ctx.lineWidth=3/z;ctx.stroke();}
    const at=c.freccia?c.freccia[0]:c.tratto[0];if(c.testo||c.commento){ctx.font=`700 ${13/z}px Rubik, sans-serif`;ctx.textAlign='left';const t=c.testo||c.commento;ctx.fillStyle='rgba(0,0,0,.7)';const w=ctx.measureText(t).width;ctx.fillRect(EP(at[0])+6/z,EP(at[1])-16/z,w+10/z,20/z);ctx.fillStyle='#fff';ctx.fillText(t,EP(at[0])+11/z,EP(at[1])-2/z);}}
  ctx.restore();}
// livelli di aiuto: muri e blocchi, collisioni, livelli di altezza
let edColl=null;
function edDrawHelp(z,vx0,vy0,vx1,vy1){
  if(ED.lay.livelli){ctx.save();for(const r of RAISED){const b=r.bb;if(b[2]<vx0||b[0]>vx1||b[3]<vy0||b[1]>vy1)continue;ctx.beginPath();for(let i=0;i<r.p.length;i+=2)i?ctx.lineTo(r.p[i],r.p[i+1]):ctx.moveTo(r.p[i],r.p[i+1]);ctx.closePath();ctx.fillStyle='rgba(186,104,200,.28)';ctx.fill();ctx.strokeStyle='#ba68c8';ctx.lineWidth=2/z;ctx.stroke();}
    for(const [ci] of[...bridgeGrid])for(const B of bridgeGrid.get(ci)){ctx.save();ctx.translate(B.cx,B.cy);ctx.rotate(B.ang);ctx.fillStyle='rgba(66,165,245,.45)';ctx.fillRect(-B.lh,-B.wh,2*B.lh,2*B.wh);ctx.restore();}
    if(typeof CT_LOW!=='undefined')for(const [z0,col] of[[CT_LOW,'rgba(30,60,200,.35)'],[CT_MID,'rgba(30,140,200,.3)']]){edDrawPath(z0,true);ctx.fillStyle=col;ctx.fill();}ctx.restore();}
  if(ED.lay.muri){ctx.save();ctx.lineCap='round';const seg=(L,col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w/z;ctx.beginPath();for(const s of L){const a=s.x1!=null?[s.x1,s.y1,s.x2,s.y2]:s;ctx.moveTo(a[0],a[1]);ctx.lineTo(a[2],a[3]);}ctx.stroke();};
    if(typeof CARBLK!=='undefined')seg(CARBLK,'rgba(255,152,0,.9)',4);if(typeof FOOTBLK!=='undefined')seg(FOOTBLK,'rgba(0,230,118,.9)',4);seg(CORR_FOOT,'rgba(0,230,118,.9)',4);
    if(typeof CT_PARA_PX!=='undefined')seg(CT_PARA_PX,'rgba(0,230,118,.9)',4);if(typeof CNT_WALLS!=='undefined')seg(CNT_WALLS,'rgba(0,230,118,.9)',4);
    ctx.fillStyle='rgba(255,64,129,.55)';for(let y=Math.floor(vy0/BCS);y<=Math.floor(vy1/BCS);y++)for(let x=Math.floor(vx0/BCS);x<=Math.floor(vx1/BCS);x++){const c=bgrid[y*BGW+x];if(c)for(const f of c)if(f.hard){ctx.beginPath();for(let i=0;i<f.p.length;i+=2)i?ctx.lineTo(f.p[i],f.p[i+1]):ctx.moveTo(f.p[i],f.p[i+1]);ctx.closePath();ctx.fill();}}ctx.restore();}
  if(ED.lay.collisioni&&z>.25){const key=[Math.round(cam.x/20),Math.round(cam.y/20),Math.round(z*50)].join();if(!edColl||edColl.key!==key){if(ED.moving)return;
      const st=Math.max(5,8/z),nx=Math.ceil((vx1-vx0)/st),ny=Math.ceil((vy1-vy0)/st),c=mkCv(nx,ny),g=c.getContext('2d'),id=g.createImageData(nx,ny),dd=id.data,fake={};const pc=player.inCar;player.inCar=fake;curO=fake;
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=vx0+i*st,y=vy0+j*st,k=(j*nx+i)*4;if(solidAt(x,y)){dd[k]=255;dd[k+1]=40;dd[k+2]=60;dd[k+3]=130;}else if(carBlocked(x,y)){dd[k]=255;dd[k+1]=170;dd[k+2]=0;dd[k+3]=80;}}
      player.inCar=pc;curO=null;g.putImageData(id,0,0);edColl={key,c,x:vx0,y:vy0,w:nx*st,h:ny*st};}
    ctx.imageSmoothingEnabled=false;ctx.drawImage(edColl.c,edColl.x,edColl.y,edColl.w,edColl.h);ctx.imageSmoothingEnabled=true;}}
{const r0=render;render=function(){if(!cv.width||!cv.height){resize();if(!cv.width||!cv.height)return;}r0();if(ED.foto)return;const z=cam.z,s=DPR*z;ctx.setTransform(s,0,0,s,cv.width/2-s*cam.x,cv.height/2-s*cam.y);
  const hw=W/(2*z),hh=H/(2*z);edDrawHelp(z,cam.x-hw,cam.y-hh,cam.x+hw,cam.y+hh);
  if(ED.lay.correzioni)for(const c of ED.corr)if(!c.annullata&&(c.tipo!=='nota'||ED.lay.note))edDrawCorr(c,z,ED.sel&&ED.sel.c===c);
  // selezione di un elemento della mappa non ancora corretto
  const s0=ED.sel;if(s0&&!s0.c&&s0.f){ctx.save();ctx.strokeStyle='#f2b632';ctx.lineWidth=3/z;ctx.beginPath();const p=s0.f.p;for(let i=0;i<p.length;i+=2)i?ctx.lineTo(p[i],p[i+1]):ctx.moveTo(p[i],p[i+1]);if(s0.k!=='strada')ctx.closePath();ctx.stroke();ctx.restore();}
  if(ED.cut){ctx.save();ctx.lineCap='round';edDrawPath(ED.cut.A);ctx.strokeStyle='#4caf50';ctx.lineWidth=6/z;ctx.stroke();edDrawPath(ED.cut.B);ctx.strokeStyle='#2196f3';ctx.stroke();ctx.restore();}
  if(ED.draw&&ED.draw.pts.length){ctx.save();edDrawPath(ED.draw.pts);ctx.strokeStyle='#f2b632';ctx.lineWidth=3/z;ctx.setLineDash([6/z,4/z]);ctx.stroke();ctx.setLineDash([]);for(const p of ED.draw.pts){ctx.fillStyle='#f2b632';ctx.beginPath();ctx.arc(EP(p[0]),EP(p[1]),5/z,0,6.283);ctx.fill();}ctx.restore();}
  // maniglie
  for(const h of edHandles()){const x=EP(h.x),y=EP(h.y),r=(h.k==='v'?7:9)/z;ctx.fillStyle=h.k==='move'?'#2196f3':h.k==='rot'?'#ab47bc':h.k==='porta'?'#4caf50':h.k==='pos'?'#f2b632':'#fff';ctx.strokeStyle='#000';ctx.lineWidth=2/z;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.stroke();
    if(h.k==='rot'){ctx.fillStyle='#fff';ctx.font=`900 ${11/z}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('⟲',x,y);}if(h.k==='move'){ctx.fillStyle='#fff';ctx.font=`900 ${11/z}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✥',x,y);}}
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(ED.meas&&ED.drag){ctx.font='800 14px Rubik, sans-serif';ctx.textAlign='center';const t=ED.meas,w=ctx.measureText(t).width;ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(ED.drag.sx-w/2-8,ED.drag.sy-52,w+16,26);ctx.fillStyle='#f2b632';ctx.fillText(t,ED.drag.sx,ED.drag.sy-34);}
  // scala in basso a sinistra
  {const m=[1,2,5,10,20,50,100,200,500].find(v=>v*PXM*cam.z>60)||1000,px=m*PXM*cam.z;const sy=$('edtop').offsetHeight+10;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(10,sy,px+12,22);ctx.fillStyle='#fff';ctx.fillRect(16,sy+14,px,3);ctx.font='700 11px Rubik, sans-serif';ctx.textAlign='left';ctx.fillText(m+' m',18,sy+10);}};}
// ---------- input: dita e mouse ----------
{const L=$('edlayer'),pts=new Map();let g=null;
  const pos=e=>[e.clientX,e.clientY];
  L.addEventListener('pointerdown',e=>{L.setPointerCapture(e.pointerId);pts.set(e.pointerId,pos(e));const [sx,sy]=pos(e);
    if(pts.size===2){const [a,b]=[...pts.values()];g={pinch:1,d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:cam.z,cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,camx:cam.x,camy:cam.y};ED.drag=null;return;}
    const h=ED.tool==='sel'||ED.sel?edHandleAt(sx,sy):null,[wx,wy]=s2w(sx,sy);
    if(h){const c=edSelCorr(true);if(!c)return;edPush();ED.drag={h,sx,sy,st:{x:EM(wx),y:EM(wy),orig:edPts(c).map(p=>p.slice()),ang:c.angolo,w0:c.larghezza}};return;}
    if(ED.tool==='disegno'){ED.draw={pts:[rp([EM(wx),EM(wy)])],free:1};g={free:1};return;}
    g={sx,sy,camx:cam.x,camy:cam.y,t:performance.now(),moved:false};});
  L.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,pos(e));const [sx,sy]=pos(e);
    if(ED.drag){const [wx,wy]=s2w(sx,sy);ED.drag.sx=sx;ED.drag.sy=sy;edDragHandle(ED.drag.h,EM(wx),EM(wy),ED.drag.st);return;}
    if(!g)return;if(g.pinch&&pts.size>=2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;const nz=clamp(g.z*d/g.d,.06,5);
      const [wx,wy]=[g.camx+(g.cx-W/2)/g.z,g.camy+(g.cy-H/2)/g.z];cam.z=nz;cam.x=wx-(cx-W/2)/nz;cam.y=wy-(cy-H/2)/nz;ED.moving=1;return;}
    if(g.free){const [wx,wy]=s2w(sx,sy);const q=rp([EM(wx),EM(wy)]),l=ED.draw.pts.at(-1);if(Math.hypot(q[0]-l[0],q[1]-l[1])>.6)ED.draw.pts.push(q);return;}
    if(Math.hypot(sx-g.sx,sy-g.sy)>7)g.moved=true;if(g.moved){cam.x=g.camx-(sx-g.sx)/cam.z;cam.y=g.camy-(sy-g.sy)/cam.z;ED.moving=1;}});
  const up=e=>{const was=pts.has(e.pointerId);pts.delete(e.pointerId);if(!was)return;ED.moving=0;
    if(ED.drag){ED.drag=null;ED.meas=null;edChanged();return;}
    if(g&&g.free){if(ED.draw&&ED.draw.pts.length>1)edNew({tipo:'nota',tratto:ED.draw.pts,testo:''});else ED.draw=null;g=null;return;}
    if(g&&!g.pinch&&!g.moved&&pts.size===0){const [wx,wy]=s2w(g.sx,g.sy);edTap(EM(wx),EM(wy));}
    if(pts.size===0)g=null;edCam();};
  L.addEventListener('pointerup',up);L.addEventListener('pointercancel',up);
  L.addEventListener('wheel',e=>{e.preventDefault();const [wx,wy]=s2w(e.clientX,e.clientY),nz=clamp(cam.z*Math.exp(-e.deltaY*.0015),.06,5);cam.z=nz;cam.x=wx-(e.clientX-W/2)/nz;cam.y=wy-(e.clientY-H/2)/nz;edCam();},{passive:false});
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();e.shiftKey?edRedo():edUndo();}else if((e.ctrlKey||e.metaKey)&&e.code==='KeyY'){e.preventDefault();edRedo();}
    else if(e.code==='Delete'||e.code==='Backspace'){if(ED.sel)edAction('elimina');}else if(e.code==='Escape'){ED.draw=null;ED.sel=null;ED.cut=null;edPanel();}else if(e.code==='Enter')edFinishDraw();
    else{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(k){cam.x+=k[0]*80/cam.z;cam.y+=k[1]*80/cam.z;edCam();}}},true);}
// taglia: dopo "Taglia", il tocco sulla strada sceglie il punto
{const t0=edTap;edTap=function(x,y){if(ED.cutPending){ED.cutPending=false;edCutAt(x,y);return;}t0(x,y);};}
function edUndo(){if(!ED.undo.length)return edMsg('Niente da annullare');ED.redo.push(JSON.stringify(ED.corr));ED.corr=JSON.parse(ED.undo.pop());ED.sel=null;edChanged();}
function edRedo(){if(!ED.redo.length)return edMsg('Niente da ripetere');ED.undo.push(JSON.stringify(ED.corr));ED.corr=JSON.parse(ED.redo.pop());ED.sel=null;edChanged();}
// ---------- ricerca ----------
function edSearch(q){const S=$('edsearch');q=q.trim().toLowerCase();if(q.length<2){S.style.display='none';return;}const out=[],seen=new Set();
  for(const p of POIS)if(p.n.toLowerCase().includes(q)&&out.length<12){out.push([p.n,p.x,p.y]);}
  for(const f of ROADS)if(f.name&&f.name.toLowerCase().includes(q)&&!seen.has(f.name)&&out.length<24){seen.add(f.name);out.push([f.name,(f.bb[0]+f.bb[2])/2,(f.bb[1]+f.bb[3])/2]);}
  for(const l of LBL)if(l.t.toLowerCase().includes(q)&&out.length<30)out.push([l.t,l.x,l.y]);
  S.innerHTML=out.map((o,i)=>`<div data-i="${i}">${o[0]}</div>`).join('')||'<div>Niente</div>';S.style.display='block';
  S.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>{const o=out[+el.dataset.i];cam.x=o[1];cam.y=o[2];cam.z=Math.max(cam.z,1);S.style.display='none';$('edq').blur();edCam();});}
// ---------- zip (senza compressione) per esportare e importare ----------
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;};
function zipMake(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  for(const [name,data] of files){const nb=enc.encode(name),d=typeof data==='string'?enc.encode(data):data,crc=crc32(d),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nb.length,true);
    parts.push(new Uint8Array(h.buffer),nb,d);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
    cen.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+d.length;}
  const cl=cen.reduce((s,a)=>s+a.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cl,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'});}
function zipRead(buf,want){const v=new DataView(buf),u=new Uint8Array(buf);let p=0;while(p+30<u.length&&v.getUint32(p,true)===0x04034b50){const sz=v.getUint32(p+18,true),nl=v.getUint16(p+26,true),el=v.getUint16(p+28,true),name=new TextDecoder().decode(u.subarray(p+30,p+30+nl));
    if(name.endsWith(want))return new TextDecoder().decode(u.subarray(p+30+nl+el,p+30+nl+el+sz));p+=30+nl+el+sz;}return null;}
// ---------- esporta: correzioni + foto prima e dopo di ogni zona toccata ----------
function edZones(){const Z=[];for(const c of ED.corr){if(c.annullata)continue;const P=edPts(c);if(!P.length)continue;const C=cenM(P);let z=Z.find(z=>Math.hypot(z.c[0]-C[0],z.c[1]-C[1])<45);
  if(!z){z={c:C.slice(),pts:[],ids:[]};Z.push(z);}z.pts.push(...P);z.ids.push(c.id);z.c=cenM(z.pts);}return Z;}
function edShot(x,y,z,base){return new Promise(res=>{const f=document.createElement('iframe');f.className='edui';f.style.cssText='position:fixed;left:0;top:0;width:720px;height:720px;border:0;opacity:0;pointer-events:none;z-index:-1';
  f.src='editor-app.html?foto=1'+(base?'&base=1':'')+'&x='+x.toFixed(1)+'&y='+y.toFixed(1)+'&z='+z.toFixed(3);document.body.appendChild(f);let done=false;const fin=v=>{if(done)return;done=true;f.remove();res(v);};
  f.onload=()=>setTimeout(()=>{try{const c=f.contentWindow.document.getElementById('game');const o=document.createElement('canvas');o.width=720;o.height=720;o.getContext('2d').drawImage(c,0,0,720,720);
    o.toBlob(b=>b.arrayBuffer().then(a=>fin(new Uint8Array(a))),'image/jpeg',.85);}catch(e){fin(null);}},2600);setTimeout(()=>fin(null),20000);});}
async function edExport(){edSave();const zones=edZones(),files=[['correzioni.json',JSON.stringify({versione:1,gioco:'FURO',esportato:new Date().toISOString(),proiezione:'x_m=(lon-8.642)*cos(40.65°)*111320, y_m=(40.814-lat)*110540',correzioni:ED.corr},null,1)]];
  const lines=['Correzioni della mappa di FURO – '+ED.corr.length+' correzioni, '+zones.length+' zone.',''];
  for(const c of ED.corr)lines.push('- '+c.id+' · '+c.tipo+(c.elimina?' (elimina)':'')+(c.rif&&c.rif.nome?' · '+c.rif.nome:'')+(c.commento?' · '+c.commento:'')+(c.testo?' · NOTA: '+c.testo:''));
  files.push(['leggimi.txt',lines.join('\n')]);
  for(let i=0;i<zones.length;i++){const z=zones[i];edMsg('Foto della zona '+(i+1)+' di '+zones.length+'…',30000);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of z.pts){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);}
    const span=Math.max(30,x1-x0+20,y1-y0+20),zz=clamp(720/(span*PXM),.15,2.2);const a=await edShot(z.c[0],z.c[1],zz,true),b=await edShot(z.c[0],z.c[1],zz,false);
    const n=String(i+1).padStart(2,'0');if(a)files.push(['zona-'+n+'-prima.jpg',a]);if(b)files.push(['zona-'+n+'-dopo.jpg',b]);}
  const blob=zipMake(files),u=URL.createObjectURL(blob),el=document.createElement('a');el.href=u;el.download='furo-correzioni-'+edDay()+'.zip';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
  edMsg('Pacchetto pronto: '+ED.corr.length+' correzioni, '+zones.length+' zone',3500);}
async function edImport(file){const buf=await file.arrayBuffer();let txt=null;if(/\.zip$/i.test(file.name))txt=zipRead(buf,'correzioni.json');else txt=new TextDecoder().decode(new Uint8Array(buf));
  try{const d=JSON.parse(txt);const L=d.correzioni||[];edPush();const ids=new Map(ED.corr.map((c,i)=>[c.id,i]));for(const c of L){if(ids.has(c.id))ED.corr[ids.get(c.id)]=c;else ED.corr.push(c);}edChanged();edMsg(L.length+' correzioni caricate. Tocca Aggiorna');}
  catch(e){edMsg('File non valido');}}
// ---------- livelli ----------
function edLayers(){const B=$('edlayers'),N={strade:'Strade',marciapiedi:'Marciapiedi e vicoli',scale:'Scale',edifici:'Edifici',ponti:'Ponti',verde:'Verde e alberi',attivita:'Attività e porte',muri:'Muri e ringhiere (dove ci si blocca)',collisioni:'Collisioni (rosso: tutti, arancio: auto)',livelli:'Livelli di altezza',correzioni:'Le mie correzioni',note:'Note'};
  B.innerHTML=Object.keys(N).map(k=>`<label><input type="checkbox" data-l="${k}"${ED.lay[k]?' checked':''}>${N[k]}</label>`).join('');
  B.querySelectorAll('[data-l]').forEach(el=>el.onchange=()=>{ED.lay[el.dataset.l]=el.checked?1:0;for(const k of['strade','marciapiedi','scale','edifici','ponti','verde','attivita'])EDL[k]=ED.lay[k];EDL.any=['strade','marciapiedi','scale','edifici','ponti','verde'].some(k=>!EDL[k])?1:0;edColl=null;
    try{localStorage.setItem('furo_editor_lay',JSON.stringify(ED.lay));}catch(e){}});}
// ---------- avvio ----------
addEventListener('load',()=>{document.body.classList.add('editor');resize();try{$('boot').style.display='none';}catch(e){}endIntro(false);hideMenu();introOn=false;menuOn=false;started=false;paused=true;
  cars.length=0;peds.length=0;player.x=-1e7;player.y=-1e7;
  try{const l=JSON.parse(localStorage.getItem('furo_editor_lay')||'null');if(l)Object.assign(ED.lay,l);}catch(e){}
  for(const k of['strade','marciapiedi','scale','edifici','ponti','verde','attivita'])EDL[k]=ED.lay[k];EDL.any=['strade','marciapiedi','scale','edifici','ponti','verde'].some(k=>!EDL[k])?1:0;
  let c0=null;try{c0=JSON.parse(localStorage.getItem('furo_editor_cam')||'null');}catch(e){}
  if(URLQ.get('x')){cam.x=EP(+URLQ.get('x'));cam.y=EP(+URLQ.get('y'));cam.z=+URLQ.get('z')||1;}else if(c0){cam.x=c0[0];cam.y=c0[1];cam.z=c0[2];}else{cam.x=EP(30400);cam.y=EP(25370);cam.z=.8;}
  if(ED.foto){document.querySelectorAll('.edui').forEach(e=>e.style.display='none');ED.lay.correzioni=0;return;}
  edLoad();edTools();edLayers();edHint();
  $('edq').oninput=e=>edSearch(e.target.value);$('edq').onkeydown=e=>{if(e.key==='Enter'){const f=$('edsearch').querySelector('[data-i]');if(f)f.click();}};
  $('edundo').onclick=edUndo;$('edredo').onclick=edRedo;$('edsnap').classList.toggle('on',ED.snap);$('edsnap').onclick=()=>{ED.snap=!ED.snap;$('edsnap').classList.toggle('on',ED.snap);edMsg(ED.snap?'Aggancio acceso':'Aggancio spento');};
  $('edlay').onclick=()=>{const b=$('edlayers');b.style.display=b.style.display==='block'?'none':'block';};
  $('edref').onclick=()=>{edSave();edCam();location.reload();};
  $('edplay').onclick=()=>{edSave();edCam();window.open('index.html?prova=1&x='+EM(cam.x).toFixed(1)+'&y='+EM(cam.y).toFixed(1),'_blank');};
  $('edexp').onclick=()=>edExport();$('edimp').onclick=()=>$('edfile').click();$('edfile').onchange=e=>{const f=e.target.files[0];if(f)edImport(f);e.target.value='';};
  if(CORR_ERR.length)edMsg(CORR_ERR.length+' correzioni non trovano il loro posto (vedi la console)',4000);
  setInterval(edCam,3000);});

/* =====================================================================
   0.31 – editor v2: ogni cosa si prende, si sposta, si gira, si allunga, si ridimensiona, si duplica, si cancella.
   - Gli oggetti messi a mano (OGG_REG, src/oggetti.json) e i ponti dei dati (BRIDGES) si selezionano come il resto;
     cambiarli crea una correzione 'ogg' {ref, v} o 'ponte' {rif, da, a, larghezza}.
   - Dove ci sono più cose una sopra l'altra compare la lista per scegliere.
   - Il guscio (editor.html) rifà la mappa dopo ogni modifica: qui si manda 'cambiato', si salva e si riprende lo stato.
   ===================================================================== */
const ED_IN_SHELL=window.parent!==window&&!ED.foto,ED_STATO='furo_editor_stato';
ED.lay.oggetti=1;
// ---------- gli oggetti del registro: dove sono i loro punti dentro il valore ----------
const isPt=a=>Array.isArray(a)&&a.length>=2&&typeof a[0]==='number'&&typeof a[1]==='number'&&a[0]>5000&&a[0]<70000&&a[1]>3000&&a[1]<70000;
// i punti (riferimenti agli array dentro v, così trascinarli cambia v) e le linee per disegnarli
function oggPts(v,out){out=out||[];if(isPt(v))out.push(v);else if(Array.isArray(v))for(const x of v)oggPts(x,out);else if(v&&typeof v==='object')for(const k in v)oggPts(v[k],out);return out;}
function oggLines(v,out){out=out||[];if(isPt(v))out.push([v]);else if(Array.isArray(v)){if(v.length>1&&v.every(isPt))out.push(v);else for(const x of v)oggLines(x,out);}else if(v&&typeof v==='object')for(const k in v)oggLines(v[k],out);return out;}
// i numeri che non sono coordinate: proprietà da cambiare nel pannello, con il nome preso da "[x, y, larghezza, …]" nel nome dell'oggetto
function oggProps(v,name){const labs=((name||'').match(/\[([^\]]+)\]/)||[,''])[1].split(',').map(s=>s.trim()).filter(Boolean),out=[];
  const walk=(o,path)=>{if(isPt(o)){o.forEach((n,i)=>{if(i>1&&typeof n==='number')out.push({path:[...path,i],lab:labs[i]||('valore '+(i+1)),v:n});});return;}
    if(Array.isArray(o)){o.forEach((x,i)=>{if(typeof x==='number')out.push({path:[...path,i],lab:labs[i]||('valore '+(i+1)),v:x});else walk(x,[...path,i]);});}
    else if(o&&typeof o==='object')for(const k in o){if(typeof o[k]==='number')out.push({path:[...path,k],lab:k,v:o[k]});else walk(o[k],[...path,k]);}};
  walk(v,[]);return out.slice(0,24);}
const oggCor=ref=>ED.corr.find(c=>c.tipo==='ogg'&&c.ref===ref&&!c.annullata);
const oggVal=ref=>{const c=oggCor(ref);return c?c.v:OGG_REG.get(ref).v;};
// ---------- i punti di una correzione: anche gli oggetti e i ponti ----------
{const p0=edPts;edPts=function(c){if(c&&c.tipo==='ogg')return c.elimina?oggPts(OGG_REG.has(c.ref)?OGG_REG.get(c.ref).v:[]):oggPts(c.v);return p0(c);};}
// ---------- tutto quello che c'è sotto il dito ----------
function edPickAll(x,y){const tol=EM(14/cam.z),X=EP(x),Y=EP(y),L=[],seen=new Set(),add=(o,lab)=>{const k=o.k+':'+(o.c?o.c.id:o.ref||o.bri||(o.f&&o.f.id)||(o.p&&o.p.i));if(seen.has(k))return;seen.add(k);o.lab=lab;L.push(o);};
  const dSeg=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],LL=dx*dx+dy*dy||1;let t=((x-a[0])*dx+(y-a[1])*dy)/LL;t=Math.max(0,Math.min(1,t));return Math.hypot(a[0]+t*dx-x,a[1]+t*dy-y);};
  const hitLines=(lines,poly)=>{for(const ln of lines){if(ln.length===1){if(Math.hypot(ln[0][0]-x,ln[0][1]-y)<tol*1.3)return true;continue;}
      for(let i=1;i<ln.length;i++)if(dSeg(ln[i-1],ln[i])<tol)return true;
      if(poly&&ln.length>=3){let a0=1e9,b0=1e9,a1=-1e9,b1=-1e9;for(const q of ln){a0=Math.min(a0,q[0]);b0=Math.min(b0,q[1]);a1=Math.max(a1,q[0]);b1=Math.max(b1,q[1]);}if(Math.hypot(a1-a0,b1-b0)<150&&pip(ln.flatMap(q=>[q[0],q[1]]),x,y))return true;}}return false;};
  if(ED.lay.correzioni)for(const c of ED.corr){if(c.annullata||c.tipo==='ogg')continue;const P=edPts(c);if(P.length&&hitLines([P],!!c.poligono))add({k:'corr',c},(ED_NOMI[c.tipo]||c.tipo)+(c.commento?' · '+c.commento.slice(0,24):''));}
  if(ED.lay.oggetti)for(const [ref,r] of OGG_REG){const v=oggVal(ref),lines=oggLines(v);if(hitLines(lines,true)){const c=oggCor(ref);add({k:'ogg',ref,c},'◆ '+r.n.replace(/\s*\[.*$/,''));}}
  if(ED.lay.ponti)for(const B of BRIDGES){if(B.bri==null)continue;const rx=X-B.cx,ry=Y-B.cy,u=Math.abs(rx*B.ux+ry*B.uy),v=Math.abs(ry*B.ux-rx*B.uy);if(u<B.lh+tol*PXM&&v<B.wh+tol*PXM){
      const c=ED.corr.find(c=>c.tipo==='ponte'&&c.rif&&Math.hypot(c.rif.da[0]-B.m[0],c.rif.da[1]-B.m[1])<1);add({k:'ponte',B,bri:B.bri,c},'Ponte dei dati');}}
  const f=edPickFeature(x,y);if(f){const id=f.k==='strada'?CORR_IDX.R[f.f.rdi]:f.k==='edificio'?CORR_IDX.B[f.f.bi]:f.k==='area'?CORR_IDX.SQ[f.f.si]:f.p.corr;if(id&&edFind(id))f.c=edFind(id);
    add(f,f.k==='strada'?((f.f.cls==='steps'?'Scalinata':'Strada')+(f.f.name?' · '+f.f.name:'')):f.k==='edificio'?'Edificio':f.k==='area'?'Piazza':'Attività · '+f.p.n);}
  return L;}
const ED_NOMI={strada:'Strada o scala',edificio:'Edificio',area:'Piazza',ponte:'Ponte',muro:'Muro',livello:'Livello',attivita:'Attività',oggetto:'Oggetto',nota:'Nota',terreno:'Terreno'};
// il tocco in modalità Seleziona: una cosa sola → presa; più cose → la lista
{const t0=edTap;edTap=function(x,y){if(ED.tool==='sel'&&!ED.cut&&!ED.addV&&!ED.link&&!ED.cutPending){const L=edPickAll(x,y);
    if(L.length>1){ED.sel=null;ED.choose=L;edPanel();return;}ED.choose=null;ED.sel=L[0]||null;edPanel();return;}t0(x,y);};}
// selezione → correzione, anche per oggetti del registro e ponti dei dati
{const s0=edSelCorr;edSelCorr=function(make){const s=ED.sel;if(!s)return null;if(s.c)return s.c;
  if(s.k==='ogg'){if(!make)return null;edPush();const c={id:edId(),tipo:'ogg',quando:edDay(),ref:s.ref,v:JSON.parse(JSON.stringify(OGG_REG.get(s.ref).v))};ED.corr.push(c);s.c=c;return c;}
  if(s.k==='ponte'){if(!make)return null;edPush();const m=s.B.m,c={id:edId(),tipo:'ponte',quando:edDay(),rif:{da:[m[0],m[1]],a:[m[2],m[3]]},da:[m[0],m[1]],a:[m[2],m[3]],larghezza:r1(EM(s.B.w))};ED.corr.push(c);s.c=c;return c;}
  return s0(make);};}
// maniglie: punti, sposta, ruota e (nuovo) ridimensiona
{const h0=edHandles;edHandles=function(){const s=ED.sel;if(!s)return[];let H;
  if(s.k==='ogg'&&!s.c){const P=oggPts(OGG_REG.get(s.ref).v);H=P.map((q,i)=>({k:'v',i,x:q[0],y:q[1]}));if(P.length>1){const C=cenM(P);let r=0;for(const q of P)r=Math.max(r,Math.hypot(q[0]-C[0],q[1]-C[1]));H.push({k:'move',x:C[0],y:C[1]},{k:'rot',x:C[0],y:C[1]-r-EM(28/cam.z),cx:C[0],cy:C[1]});}}
  else if(s.k==='ponte'&&!s.c){const m=s.B.m;H=[{k:'v',i:0,x:m[0],y:m[1]},{k:'v',i:1,x:m[2],y:m[3]},{k:'move',x:(m[0]+m[2])/2,y:(m[1]+m[3])/2}];}
  else H=h0();
  const P=H.filter(h=>h.k==='v');if(P.length>1){let x1=-1e9,y1=-1e9;for(const h of P){x1=Math.max(x1,h.x);y1=Math.max(y1,h.y);}const C=cenM(P.map(h=>[h.x,h.y]));H.push({k:'scala',x:x1+EM(14/cam.z),y:y1+EM(14/cam.z),cx:C[0],cy:C[1]});}
  return H;};}
{const d0=edDragHandle;edDragHandle=function(h,x,y,start){if(h.k!=='scala')return d0(h,x,y,start);const c=edSelCorr(true);if(!c)return;const P=edPts(c);
  const f=Math.max(.1,Math.hypot(x-h.cx,y-h.cy)/(Math.hypot(start.x-h.cx,start.y-h.cy)||1));P.forEach((q,i)=>{q[0]=r1(h.cx+(start.orig[i][0]-h.cx)*f);q[1]=r1(h.cy+(start.orig[i][1]-h.cy)*f);});
  if(c.tipo==='ponte'&&start.w0)c.larghezza=r1(start.w0*f);ED.meas='× '+f.toFixed(2);};}
// ---------- pannello: lista dei sovrapposti, oggetti del registro, ponti, duplica ----------
{const p0=edPanel;edPanel=function(){const P=$('edpanel'),s=ED.sel;
  if(ED.choose&&!s){P.innerHTML='<h4>Qui ci sono più cose: quale prendi?</h4>'+ED.choose.map((o,i)=>`<div class="row"><button class="edb" style="width:100%;text-align:left" data-ch="${i}">${o.lab}</button></div>`).join('')+'<div class="row"><button class="edb" data-a="chiudi">Chiudi</button></div>';
    P.style.display='block';$('edhint').style.display='none';P.querySelectorAll('[data-ch]').forEach(el=>el.onclick=()=>{ED.sel=ED.choose[+el.dataset.ch];ED.choose=null;edPanel();});P.querySelector('[data-a]').onclick=()=>{ED.choose=null;edPanel();};return;}
  const c=s&&s.c;
  if(s&&(s.k==='ogg'||(c&&c.tipo==='ogg'))){const ref=s.ref||c.ref,r=OGG_REG.get(ref),v=c?c.v:r.v,props=oggProps(v,r.n),canDel=Array.isArray(r.v)&&!isPt(r.v);
    let h=`<h4>◆ ${r.n.replace(/\s*\[.*$/,'')}</h4><div class="note">${ref} · ${oggPts(v).length} punti${c&&c.elimina?' · <b>tolto dalla mappa</b>':''}. Trascina i punti, ✥ sposta, ⟲ gira, ◢ ridimensiona.</div>`;
    for(const [i,pr] of props.entries())h+=`<label>${pr.lab}<input type="text" inputmode="decimal" data-op="${i}" value="${pr.v}"></label>`;
    h+=`<div class="row">${canDel?'<button class="edb" data-a="elimina">🗑 Togli dalla mappa</button>':''}${c?'<button class="edb" data-a="ripristina">↺ Com\'era</button>':''}<button class="edb" data-a="chiudi">Chiudi</button></div>`;
    if(!canDel)h+=`<div class="note">Questo è un punto solo: si sposta ma non si toglie. Se va tolto, scrivimelo con una nota.</div>`;
    P.innerHTML=h;P.style.display='block';$('edhint').style.display='none';
    P.querySelectorAll('[data-op]').forEach(el=>el.onchange=()=>{const cc=edSelCorr(true),pr=props[+el.dataset.op],n=parseFloat(String(el.value).replace(',','.'));if(isNaN(n))return;
      let o=cc.v;for(let k=0;k<pr.path.length-1;k++)o=o[pr.path[k]];o[pr.path[pr.path.length-1]]=n;edChanged();});
    P.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>edAction(el.dataset.a));return;}
  if(s&&(s.k==='ponte'||(c&&c.tipo==='ponte'&&c.rif))){const w=c?c.larghezza:r1(EM(s.B.w));
    let h=`<h4>Ponte</h4><div class="note">Trascina i due capi per allungarlo o spostarlo, ✥ per spostarlo tutto, ◢ per allargarlo.</div><label>Larghezza <span data-v="w">${(+w).toFixed(1)} m</span><input type="range" min="2" max="16" step=".1" value="${w}" data-pw="1"></label>`;
    h+=`<div class="row"><button class="edb" data-a="elimina">🗑 Togli il ponte</button>${c?'<button class="edb" data-a="ripristina">↺ Com\'era</button>':''}<button class="edb" data-a="chiudi">Chiudi</button></div>`;
    P.innerHTML=h;P.style.display='block';$('edhint').style.display='none';
    const rg=P.querySelector('[data-pw]');rg.oninput=()=>{P.querySelector('[data-v]').textContent=(+rg.value).toFixed(1)+' m';};rg.onchange=()=>{const cc=edSelCorr(true);cc.larghezza=+rg.value;edChanged();};
    P.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>edAction(el.dataset.a));return;}
  p0();
  // duplica: per tutto quello che si aggiunge con l'editor
  if(c&&!c.rif&&!c.poi&&c.tipo!=='ogg'&&c.tipo!=='terreno'){const row=P.querySelector('.row:last-of-type');if(row){const b=document.createElement('button');b.className='edb';b.textContent='⧉ Duplica';b.onclick=()=>edAction('duplica');row.prepend(b);}}};}
{const a0=edAction;edAction=function(a){const s=ED.sel,c=s&&s.c;
  if(a==='duplica'&&c){edPush();const d=JSON.parse(JSON.stringify(c));d.id=edId();d.quando=edDay();for(const q of edPts(d)){q[0]=r1(q[0]+2);q[1]=r1(q[1]+2);}ED.corr.push(d);ED.sel={k:'corr',c:d};edMsg('Copia fatta, 2 m più in là');return edChanged();}
  if(a==='elimina'&&s&&(s.k==='ogg'||s.k==='ponte'||(c&&(c.tipo==='ogg'||(c.tipo==='ponte'&&c.rif))))){edPush();const cc=edSelCorr(true);cc.elimina=true;ED.sel=null;return edChanged();}
  if(a==='ripristina'&&c&&(c.tipo==='ogg'||c.tipo==='ponte')){edPush();if((typeof CORREZIONI!=='undefined')&&(CORREZIONI.correzioni||[]).some(x=>x.id===c.id))c.annullata=true;else ED.corr.splice(ED.corr.indexOf(c),1);ED.sel=null;return edChanged();}
  return a0(a);};}
// ---------- disegno: tutti gli oggetti del registro (sottili) e quello scelto ----------
{const d0=edDrawCorr;edDrawCorr=function(c,z,sel){if(c.tipo!=='ogg')return d0(c,z,sel);
  const lines=oggLines(c.elimina&&OGG_REG.has(c.ref)?OGG_REG.get(c.ref).v:c.v);ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=c.elimina?'rgba(255,60,60,.9)':'#ff4fd8';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=(sel?3.5:2)/z;if(c.elimina)ctx.setLineDash([8/z,6/z]);
  for(const ln of lines){if(ln.length===1){ctx.beginPath();ctx.arc(EP(ln[0][0]),EP(ln[0][1]),6/z,0,6.283);ctx.fill();continue;}edDrawPath(ln);ctx.stroke();}ctx.restore();};}
{const r0=render;render=function(){r0();if(ED.foto||!ED.lay.oggetti)return;const z=cam.z,s=DPR*z;ctx.setTransform(s,0,0,s,cv.width/2-s*cam.x,cv.height/2-s*cam.y);
  const hw=W/(2*z),hh=H/(2*z),x0=EM(cam.x-hw),x1=EM(cam.x+hw),y0=EM(cam.y-hh),y1=EM(cam.y+hh);ctx.save();ctx.lineJoin='round';
  for(const [ref,r] of OGG_REG){if(oggCor(ref))continue;const sel=ED.sel&&ED.sel.k==='ogg'&&ED.sel.ref===ref;const P=oggPts(r.v);if(!P.some(q=>q[0]>x0-30&&q[0]<x1+30&&q[1]>y0-30&&q[1]<y1+30))continue;
    ctx.strokeStyle=sel?'#ff4fd8':'rgba(255,79,216,.45)';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=(sel?3.5:1.3)/z;ctx.setLineDash(sel?[]:[5/z,4/z]);
    for(const ln of oggLines(r.v)){if(ln.length===1){ctx.beginPath();ctx.arc(EP(ln[0][0]),EP(ln[0][1]),(sel?6:3.5)/z,0,6.283);ctx.fill();continue;}edDrawPath(ln);ctx.stroke();}}
  ctx.setLineDash([]);const s0=ED.sel;if(s0&&s0.k==='ponte'&&!s0.c){const B=s0.B;ctx.save();ctx.translate(B.cx,B.cy);ctx.rotate(B.ang);ctx.strokeStyle='#81c784';ctx.lineWidth=3/z;ctx.strokeRect(-B.lh,-B.wh,2*B.lh,2*B.wh);ctx.restore();}
  for(const h of edHandles())if(h.k==='scala'){const x=EP(h.x),y=EP(h.y),r=8/z;ctx.fillStyle='#26a69a';ctx.strokeStyle='#000';ctx.lineWidth=2/z;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.strokeRect(x-r,y-r,2*r,2*r);ctx.fillStyle='#fff';ctx.font=`900 ${11/z}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('◢',x,y);}
  ctx.restore();ctx.setTransform(DPR,0,0,DPR,0,0);};}
// ---------- il guscio: dopo una modifica la mappa si rifà da sola; lo stato passa alla mappa nuova ----------
function edStatoSalva(){try{const s=ED.sel;localStorage.setItem(ED_STATO,JSON.stringify({cam:[cam.x,cam.y,cam.z],tool:ED.tool,sub:ED.sub,lay:ED.lay,snap:ED.snap,
  sel:s?(s.c?{c:s.c.id}:s.k==='ogg'?{ogg:s.ref}:null):null,undo:ED.undo.slice(-40),redo:ED.redo.slice(-40),brush:ED.brush}));}catch(e){}}
function edStatoRiprendi(){try{const st=JSON.parse(localStorage.getItem(ED_STATO)||'null');if(!st)return;cam.x=st.cam[0];cam.y=st.cam[1];cam.z=st.cam[2];ED.tool=st.tool||'sel';ED.sub=st.sub||ED.sub;ED.snap=st.snap!==false;
  if(st.lay)Object.assign(ED.lay,st.lay);if(st.brush)ED.brush=st.brush;ED.undo=st.undo||[];ED.redo=st.redo||[];edLoad();
  if(st.sel&&st.sel.c){const c=edFind(st.sel.c);if(c)ED.sel=c.tipo==='ogg'?{k:'ogg',ref:c.ref,c}:{k:'corr',c};}else if(st.sel&&st.sel.ogg&&OGG_REG.has(st.sel.ogg))ED.sel={k:'ogg',ref:st.sel.ogg};
  ED.dirty=false;edTools();edLayers();edPanel();edHint();$('edsnap').classList.toggle('on',ED.snap);}catch(e){}}
{const c0=edChanged;edChanged=function(){c0();if(ED_IN_SHELL){edStatoSalva();clearTimeout(edChanged.t);edChanged.t=setTimeout(()=>{if(!ED.drag)window.parent.postMessage({t:'cambiato'},'*');},250);}};}
addEventListener('message',e=>{const m=e.data||{};if(m.t==='salva')edStatoSalva();else if(m.t==='riprendi')edStatoRiprendi();});
addEventListener('load',()=>{if(!ED_IN_SHELL)return;$('edref').onclick=()=>{edSave();edStatoSalva();window.parent.postMessage({t:'cambiato'},'*');};
  if(URLQ.get('ripresa')==='1'){edStatoRiprendi();requestAnimationFrame(()=>requestAnimationFrame(()=>window.parent.postMessage({t:'pronto'},'*')));}
  setInterval(edStatoSalva,1500);});
// il suggerimento: dentro il guscio la mappa si aggiorna da sola
{const h0=edHint;edHint=function(){h0();if(ED_IN_SHELL)$('edhint').textContent=$('edhint').textContent.replace('⟳ Tocca Aggiorna per vedere il risultato vero. ','');};}

/* ---------- 0.31: il terreno a pennello (celle da 2 m) e il livello delle pendenze ---------- */
ED.lay.terreno=0;ED.lay.pendenze=0;ED.brush={modo:'alza',raggio:6,forza:1,quota:''};
ED_TOOLS.push(['terreno','⛰','Terreno']);
const TC=2;// metri per cella, come TERR_CELL in correzioni.js
function edTerr(make){let c=ED.corr.find(c=>c.tipo==='terreno'&&!c.annullata);if(!c&&make){c={id:'terreno-'+edId(),tipo:'terreno',quando:edDay(),cella:TC,celle:{}};ED.corr.push(c);}return c;}
const tKey=(i,j)=>i+','+j,tBase=(i,j)=>hAt0(EP((i+.5)*TC),EP((j+.5)*TC));
function edBrush(x,y,dt,st){const c=edTerr(true),b=ED.brush,R=b.raggio,i0=Math.floor((x-R)/TC),i1=Math.floor((x+R)/TC),j0=Math.floor((y-R)/TC),j1=Math.floor((y+R)/TC),C=c.celle,cur=(i,j)=>C[tKey(i,j)]||0;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const cx=(i+.5)*TC,cy=(j+.5)*TC,d=Math.hypot(cx-x,cy-y);if(d>R)continue;const f=.5+.5*Math.cos(Math.PI*d/R),k=tKey(i,j);let v=cur(i,j);
    if(b.modo==='alza')v+=b.forza*f*dt*2;else if(b.modo==='abbassa')v-=b.forza*f*dt*2;
    else if(b.modo==='spiana'){const H=b.quota!==''&&!isNaN(+b.quota)?+b.quota:st.h0;v+=(H-(tBase(i,j)+v))*Math.min(1,f*b.forza*dt*4);}
    else if(b.modo==='ammorbidisci'){let s=0,n=0;for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]]){s+=tBase(i+a,j+e)+cur(i+a,j+e);n++;}v+=(s/n-(tBase(i,j)+v))*Math.min(1,f*b.forza*dt*4);}
    v=Math.round(v*100)/100;if(Math.abs(v)<.01)delete C[k];else C[k]=v;}}
// la rampa: dal primo punto al secondo il terreno sale (o scende) dritto, largo quanto il pennello
function edRamp(A,B){const c=edTerr(true),b=ED.brush,R=b.raggio,C=c.celle,hA=tBase(Math.floor(A[0]/TC),Math.floor(A[1]/TC))+(C[tKey(Math.floor(A[0]/TC),Math.floor(A[1]/TC))]||0),
  hB=b.quota!==''&&!isNaN(+b.quota)?+b.quota:tBase(Math.floor(B[0]/TC),Math.floor(B[1]/TC))+(C[tKey(Math.floor(B[0]/TC),Math.floor(B[1]/TC))]||0),dx=B[0]-A[0],dy=B[1]-A[1],L2=dx*dx+dy*dy||1;
  for(let j=Math.floor((Math.min(A[1],B[1])-R)/TC);j<=Math.floor((Math.max(A[1],B[1])+R)/TC);j++)for(let i=Math.floor((Math.min(A[0],B[0])-R)/TC);i<=Math.floor((Math.max(A[0],B[0])+R)/TC);i++){
    const cx=(i+.5)*TC,cy=(j+.5)*TC;let t=((cx-A[0])*dx+(cy-A[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const d=Math.hypot(A[0]+t*dx-cx,A[1]+t*dy-cy);if(d>R)continue;
    const f=d<R*.6?1:.5+.5*Math.cos(Math.PI*(d-R*.6)/(R*.4)),target=hA+(hB-hA)*t,k=tKey(i,j),v0=C[k]||0,v=Math.round((v0+(target-tBase(i,j)-v0)*f)*100)/100;if(Math.abs(v)<.01)delete C[k];else C[k]=v;}
  edMsg('Rampa: da '+hA.toFixed(1)+' a '+hB.toFixed(1)+' m');}
// il pennello col dito: si dipinge mentre si trascina (un dito); due dita spostano e zoomano come sempre
{const L=$('edlayer');let st=null,lastT=0;
  L.addEventListener('pointerdown',e=>{if(ED.tool!=='terreno'||ED.brush.modo==='rampa'||e.isPrimary===false)return;const [wx,wy]=s2w(e.clientX,e.clientY),x=EM(wx),y=EM(wy);
    edPush();st={h0:hAt0(wx,wy)+((edTerr(false)||{celle:{}}).celle[tKey(Math.floor(x/TC),Math.floor(y/TC))]||0),x,y};lastT=performance.now();ED.painting=true;edBrush(x,y,.05,st);e.stopImmediatePropagation();},true);
  L.addEventListener('pointermove',e=>{if(!st||!ED.painting)return;const [wx,wy]=s2w(e.clientX,e.clientY),now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;st.x=EM(wx);st.y=EM(wy);edBrush(st.x,st.y,dt,st);ED.brushAt=[st.x,st.y];e.stopImmediatePropagation();},true);
  const up=e=>{if(!st)return;st=null;ED.painting=false;edChanged();e.stopImmediatePropagation();};L.addEventListener('pointerup',up,true);L.addEventListener('pointercancel',up,true);
  L.addEventListener('pointermove',e=>{if(ED.tool==='terreno'){const [wx,wy]=s2w(e.clientX,e.clientY);ED.brushAt=[EM(wx),EM(wy)];}});}
// la rampa si fa con due tocchi
{const t0=edTap;edTap=function(x,y){if(ED.tool==='terreno'&&ED.brush.modo==='rampa'){if(!ED.draw)ED.draw={pts:[]};ED.draw.pts.push([x,y]);if(ED.draw.pts.length===2){edPush();edRamp(...ED.draw.pts);ED.draw=null;edChanged();}else edMsg('Ora tocca dove finisce la rampa');return;}t0(x,y);};}
// pannello del pennello
{const p0=edPanel;edPanel=function(){if(ED.tool!=='terreno'||ED.sel||ED.choose)return p0();const P=$('edpanel'),b=ED.brush;
  const M=[['alza','⬆ Alza'],['abbassa','⬇ Abbassa'],['spiana','▭ Spiana'],['ammorbidisci','≈ Ammorbidisci'],['rampa','◿ Rampa']];
  P.innerHTML=`<h4>Terreno</h4><div class="row">${M.map(([k,l])=>`<button class="edb${b.modo===k?' on':''}" data-m="${k}">${l}</button>`).join('')}</div>
    <label>Raggio <span data-v="r">${b.raggio} m</span><input type="range" min="1" max="25" step="1" value="${b.raggio}" data-b="raggio"></label>
    <label>Forza <span data-v="f">${b.forza}</span><input type="range" min=".2" max="3" step=".1" value="${b.forza}" data-b="forza"></label>
    <label>Quota (m, per spiana e rampa)<input type="text" inputmode="decimal" value="${b.quota}" data-b="quota" placeholder="dal punto toccato"></label>
    <div class="note">${b.modo==='rampa'?'Tocca dove comincia e dove finisce: in mezzo il terreno sale dritto.':'Trascina un dito sulla mappa per dipingere; con due dita sposti la mappa.'} Rosso = più alto, blu = più basso.</div>
    <div class="row"><button class="edb" data-a2="cancella">🗑 Togli tutti i ritocchi</button></div>`;
  P.style.display='block';$('edhint').style.display='none';
  P.querySelectorAll('[data-m]').forEach(el=>el.onclick=()=>{b.modo=el.dataset.m;ED.draw=null;edPanel();});
  P.querySelectorAll('[data-b]').forEach(el=>el.oninput=()=>{const k=el.dataset.b;b[k]=k==='quota'?el.value:+el.value;const s=P.querySelector(`[data-v="${k==='raggio'?'r':'f'}"]`);if(s&&k!=='quota')s.textContent=b[k]+(k==='raggio'?' m':'');});
  P.querySelector('[data-a2]').onclick=()=>{const c=edTerr(false);if(!c)return;edPush();ED.corr.splice(ED.corr.indexOf(c),1);edChanged();edMsg('Ritocchi del terreno tolti');};};}
// livello a quota: altezza e tipo di bordo
{const p0=edPanel;edPanel=function(){p0();const s=ED.sel,c=s&&s.c;if(!c||c.tipo!=='livello')return;const P=$('edpanel'),row=P.querySelector('.row');if(!row)return;
  const box=document.createElement('div');box.innerHTML=`<label>Quota (m, + più alta, − più bassa)<input type="text" inputmode="decimal" value="${c.altezza||''}" data-q="1" placeholder="0"></label>
    <label>Bordo<select data-bd="1"><option value="muro"${c.bordo!=='scarpata'&&c.bordo!=='nessuno'?' selected':''}>a muro (si passa ai collegamenti)</option><option value="scarpata"${c.bordo==='scarpata'?' selected':''}>a scarpata (si sale dappertutto)</option><option value="nessuno"${c.bordo==='nessuno'?' selected':''}>niente</option></select></label>`;
  P.insertBefore(box,row);box.querySelector('[data-q]').onchange=e=>{edPush();const v=parseFloat(String(e.target.value).replace(',','.'));c.altezza=isNaN(v)?0:v;edChanged();};
  box.querySelector('[data-bd]').onchange=e=>{edPush();c.bordo=e.target.value;edChanged();};const chk=P.querySelector('[data-k="bordo"]');if(chk)chk.closest('label').remove();};}
// disegno: i ritocchi a colori, il cerchio del pennello, le pendenze delle vie
{const r0=render;render=function(){r0();if(ED.foto)return;const z=cam.z,s=DPR*z;ctx.setTransform(s,0,0,s,cv.width/2-s*cam.x,cv.height/2-s*cam.y);
  const hw=W/(2*z),hh=H/(2*z),vx0=cam.x-hw,vx1=cam.x+hw,vy0=cam.y-hh,vy1=cam.y+hh;
  const t=edTerr(false);if(t&&(ED.tool==='terreno'||ED.lay.terreno)){ctx.save();for(const k in t.celle){const [i,j]=k.split(',').map(Number),x=EP(i*TC),y=EP(j*TC);if(x<vx0-20||x>vx1||y<vy0-20||y>vy1)continue;
      const v=t.celle[k],a=Math.min(.55,Math.abs(v)*.12);ctx.fillStyle=v>0?`rgba(255,70,40,${a})`:`rgba(40,120,255,${a})`;ctx.fillRect(x,y,EP(TC),EP(TC));}ctx.restore();}
  if(ED.tool==='terreno'&&ED.brushAt&&ED.brush.modo!=='rampa'){ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2/z;ctx.setLineDash([6/z,4/z]);ctx.beginPath();ctx.arc(EP(ED.brushAt[0]),EP(ED.brushAt[1]),EP(ED.brush.raggio),0,6.283);ctx.stroke();ctx.setLineDash([]);}
  if(ED.lay.pendenze&&z>.12){ctx.save();ctx.lineCap='round';for(const f of ROADS){const b=f.bb;if(b[2]<vx0||b[0]>vx1||b[3]<vy0||b[1]>vy1)continue;
      if(!f.slp){f.slp=[];for(let i=2;i<f.p.length;i+=2){const L=Math.hypot(f.p[i]-f.p[i-2],f.p[i+1]-f.p[i-1])/PXM||1;f.slp.push(Math.abs(hAt(f.p[i],f.p[i+1])-hAt(f.p[i-2],f.p[i-1]))/L);}}
      for(let i=2;i<f.p.length;i+=2){const sl=f.slp[i/2-1],hue=Math.max(0,120-sl*800);ctx.strokeStyle=`hsla(${hue},90%,50%,.75)`;ctx.lineWidth=Math.max(4/z,f.w*.45);ctx.beginPath();ctx.moveTo(f.p[i-2],f.p[i-1]);ctx.lineTo(f.p[i],f.p[i+1]);ctx.stroke();}}
    ctx.restore();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.font='700 11px Rubik, sans-serif';ctx.textAlign='left';ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(10,H-130,170,20);ctx.fillStyle='#fff';ctx.fillText('verde piano · giallo 7% · rosso 15%',16,H-116);}
  ctx.setTransform(DPR,0,0,DPR,0,0);};}
// i livelli nuovi nell'elenco
{const l0=edLayers;edLayers=function(){l0();const B=$('edlayers');for(const [k,n] of[['oggetti','Oggetti messi a mano (◆)'],['terreno','Ritocchi del terreno'],['pendenze','Pendenze delle vie']]){const lb=document.createElement('label');
  lb.innerHTML=`<input type="checkbox"${ED.lay[k]?' checked':''}>${n}`;lb.querySelector('input').onchange=e=>{ED.lay[k]=e.target.checked?1:0;try{localStorage.setItem('furo_editor_lay',JSON.stringify(ED.lay));}catch(x){}};B.appendChild(lb);}};}
