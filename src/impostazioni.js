/* =====================================================================
   FURO 0.24 – Impostazioni (Pausa o menu → Impostazioni): interruttore "Mostra fps", salvato in furo_mostra_fps,
   e i Crediti a scorrimento (testi in src/crediti.json → CREDITI).
   ===================================================================== */
const LS_FPS='furo_mostra_fps';let fpsOn=!!lsGet(LS_FPS,false),fpsLast=0,fpsAcc=0,fpsN=0,fpsShow=0;
function fpsLoop(now){if(!fpsOn)return;if(fpsLast){fpsAcc+=now-fpsLast;fpsN++;}fpsLast=now;
  if(now-fpsShow>500&&fpsN){const ms=fpsAcc/fpsN;$('fpsbox').textContent=Math.round(1000/ms)+' fps · '+ms.toFixed(1)+' ms';fpsAcc=fpsN=0;fpsShow=now;}requestAnimationFrame(fpsLoop);}
function fpsSet(v){fpsOn=v;lsSet(LS_FPS,v);$('sfps').textContent='Mostra fps: '+(v?'sì':'no');$('fpsbox').hidden=!v;if(v){fpsLast=0;$('fpsbox').textContent='… fps';requestAnimationFrame(fpsLoop);}}
fpsSet(fpsOn);
$('pset').addEventListener('click',()=>{sfx('tick');$('settings').style.display='flex';});
$('sclose').addEventListener('click',()=>{$('settings').style.display='none';});
$('sfps').addEventListener('click',()=>{sfx('tick');fpsSet(!fpsOn);});
$('btnSet').addEventListener('click',()=>{sfx('tick');$('settings').style.display='flex';});

/* ---------- crediti: stemma in alto, testo da crediti.json, scorrimento lento che si ferma se tocchi ---------- */
const crEsc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function crHtml(){const C=CREDITI;return`<h2>${crEsc(C.titolo)}</h2><p class="sub">${crEsc(C.sottotitolo)}</p>
<h4>Gioco</h4><p><b>${crEsc(C.autore)}</b></p>
<h4>Ringraziamenti</h4>${C.ringraziamenti.map(n=>`<p>${crEsc(n)}</p>`).join('')}
<h4>Dati e fonti</h4>${C.fonti.map(f=>`<p><b>${crEsc(f.cosa)}</b></p><p>${crEsc(f.dicitura)}</p>${f.licenza?`<small>${crEsc(f.licenza)}</small>`:''}`).join('')}
<h4>${crEsc(C.collaborato_titolo)}</h4>${C.collaborato.map(n=>`<p>${crEsc(n)}</p>`).join('')}<p><i>${crEsc(C.collaborato_nota)}</i></p>
<h4>Musica</h4>${(C.musica.length?C.musica:[C.musica_vuota]).map(n=>`<p>${crEsc(n)}</p>`).join('')}
<h4>Gioca e fai giocare</h4><p><b>${crEsc(C.link)}</b></p>
<p class="ver">FURO · Othieri · versione ${crEsc(VERSIONE)}</p>`;}
let crAuto=0;
function openCredits(){const cv=$('crstemma');if(LOGO.stemma){cv.width=LOGO.stemma.width;cv.height=LOGO.stemma.height;cv.getContext('2d').drawImage(LOGO.stemma,0,0);}
  $('crtext').innerHTML=crHtml();const sc=$('crscroll');sc.scrollTop=0;$('credits').style.display='flex';crAuto=1;let last=0,acc=0;
  const step=now=>{if(!crAuto||$('credits').style.display!=='flex')return;if(last){acc+=(now-last)*.03;const d=Math.floor(acc);if(d){sc.scrollTop+=d;acc-=d;}}last=now;requestAnimationFrame(step);};
  setTimeout(()=>requestAnimationFrame(step),1500);}
for(const ev of ['touchstart','wheel','mousedown'])$('crscroll').addEventListener(ev,()=>{crAuto=0;},{passive:true});
$('scred').addEventListener('click',()=>{sfx('tick');openCredits();});
$('crclose').addEventListener('click',()=>{crAuto=0;$('credits').style.display='none';});
