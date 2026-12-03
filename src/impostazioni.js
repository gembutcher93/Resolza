/* =====================================================================
   FURO 0.24 – Impostazioni (Pausa → Impostazioni): interruttore "Mostra fps", salvato in furo_mostra_fps.
   ===================================================================== */
const LS_FPS='furo_mostra_fps';let fpsOn=!!lsGet(LS_FPS,false),fpsLast=0,fpsAcc=0,fpsN=0,fpsShow=0;
function fpsLoop(now){if(!fpsOn)return;if(fpsLast){fpsAcc+=now-fpsLast;fpsN++;}fpsLast=now;
  if(now-fpsShow>500&&fpsN){const ms=fpsAcc/fpsN;$('fpsbox').textContent=Math.round(1000/ms)+' fps · '+ms.toFixed(1)+' ms';fpsAcc=fpsN=0;fpsShow=now;}requestAnimationFrame(fpsLoop);}
function fpsSet(v){fpsOn=v;lsSet(LS_FPS,v);$('sfps').textContent='Mostra fps: '+(v?'sì':'no');$('fpsbox').hidden=!v;if(v){fpsLast=0;$('fpsbox').textContent='… fps';requestAnimationFrame(fpsLoop);}}
fpsSet(fpsOn);
$('pset').addEventListener('click',()=>{sfx('tick');$('settings').style.display='flex';});
$('sclose').addEventListener('click',()=>{$('settings').style.display='none';});
$('sfps').addEventListener('click',()=>{sfx('tick');fpsSet(!fpsOn);});
