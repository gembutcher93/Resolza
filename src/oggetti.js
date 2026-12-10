/* =====================================================================
   FURO 0.31 – il registro degli oggetti della mappa. Gira per PRIMO.
   Tutto quello che nelle versioni passate era scritto a mano nel codice (muri, muraglioni, sbarre, paletti, livelli, scale aggiunte,
   locali, porte, NPC fissi, punti delle missioni…) ha un nome e sta nei dati: src/oggetti.json (costante OGGETTI dal build).
   Nel codice resta il comportamento: un modulo chiede la posizione con P('nome') e riceve il valore dei dati,
   cambiato dalle correzioni dell'editor se ce ne sono (tipo 'ogg': {ref:'nome', v:valore nuovo} oppure {ref, elimina:true}).
   OGG_REG tiene tutti gli oggetti letti, così l'editor li può mostrare, prendere e cambiare.
   Coordinate in metri (px = metri × 10). Formato e regole: docs/correzioni.md.
   ===================================================================== */
const URLQ=new URLSearchParams(location.search),PROVA=URLQ.get('prova')==='1',VISTA=URLQ.get('vista')==='1',IS_ED=typeof EDITOR!=='undefined';
const CORR_KEY='furo_editor_corr';
// le correzioni in uso: quelle approvate (data/correzioni.json), più le bozze del telefono nell'editor, nella sua vista e in "Prova nel gioco"
// (vincono per id); ?base=1 = senza bozze. Chi gioca normalmente vede solo quelle approvate.
const CORR=(()=>{let L=((typeof CORREZIONI!=='undefined'&&CORREZIONI.correzioni)||[]).map(c=>Object.assign({},c));
  if((PROVA||IS_ED||VISTA)&&URLQ.get('base')!=='1'){try{const d=JSON.parse(localStorage.getItem(CORR_KEY)||'null');if(d&&d.correzioni){const ids=new Set(d.correzioni.map(c=>c.id));L=[...L.filter(c=>!ids.has(c.id)),...d.correzioni];}}catch(e){}}
  return L.filter(c=>c&&!c.annullata);})();
const OGG_REG=new Map(),OGG_DATI=(typeof OGGETTI!=='undefined'&&OGGETTI.oggetti)||{},OGG_COR={};
for(const c of CORR)if(c.tipo==='ogg'&&c.ref)OGG_COR[c.ref]=c;
const oggCopy=v=>v===undefined?v:JSON.parse(JSON.stringify(v));
// P(nome, valore di riserva, {n:'nome leggibile'}): il valore dell'oggetto dai dati, con la correzione dell'editor sopra.
// Cancellare (elimina) svuota le liste; un punto singolo non si cancella (resta com'è).
function P(id,def,meta){if(!(id in OGG_DATI)&&def===undefined&&OGG_REG.has(id))return oggCopy(OGG_REG.get(id).v);// già letto da un altro modulo
  const d=OGG_DATI[id];let v=d?d.v:def;const c=OGG_COR[id];
  if(c){if(c.elimina){if(Array.isArray(v))v=[];}else if(c.v!==undefined)v=c.v;}
  if(v===undefined)throw new Error('oggetto della mappa mancante: '+id);
  const r=OGG_REG.get(id);if(!r)OGG_REG.set(id,{id,v:oggCopy(v),n:(d&&d.n)||(meta&&meta.n)||id,cor:c?c.id:null,el:!!(c&&c.elimina)});
  return oggCopy(v);}
// lo stesso per gli oggetti scritti come {x, y, …}: PXY('nome', x, y, 'nome leggibile') → {x, y} in metri
function PXY(id,x,y,n){const v=P(id,[x,y],{n});return{x:v[0],y:v[1]};}
