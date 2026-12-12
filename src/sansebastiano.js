/* =====================================================================
   FURO 0.32 – piazza San Sebastiano, la fermata dei pullman (docs/riferimenti/san-sebastiano-*.jpg, solo per capire dove).
   Il palazzo che nei dati OSM stava qui non esiste: lo toglie data/correzioni.json ("sseb-palazzo") e al suo posto c'è il piazzale
   asfaltato ("sseb-piazzale"). Qui: i pullman di linea blu fermi (senza scritte né loghi, fanno da ostacolo) e la pensilina
   della fermata a fianco del supermercato (neutro, senza nome). Posizioni in src/oggetti.json.
   ===================================================================== */
// pullman: [x, y, angolo in gradi] in metri; 12 m × 2,55 m
const SSEB_BUS=P('sseb.pullman',[[30400,25023.5,-24],[30402,25028.5,-24],[30404,25033.5,-24]],{n:'Piazza San Sebastiano: pullman fermi [x, y, angolo]'}).map(([x,y,g])=>({x:x*PXM,y:y*PXM,a:g*Math.PI/180,hl:60,hw:12.8}));
// pensilina: [x, y, angolo in gradi, lunghezza in m]
const SSEB_PENS=(([x,y,g,l])=>({x:x*PXM,y:y*PXM,a:g*Math.PI/180,hl:l*PXM/2,hw:14}))(P('sseb.pensilina',[30377,25036,-44,9],{n:'Piazza San Sebastiano: pensilina della fermata [x, y, angolo, lunghezza]'}));
for(const b of SSEB_BUS)addSolid(boxPoly(b.x,b.y,b.a,b.hl,b.hw));
// i pali della pensilina (sotto si passa)
for(const s of[-1,1])addSolid(boxPoly(SSEB_PENS.x+Math.cos(SSEB_PENS.a)*s*(SSEB_PENS.hl-6)+Math.sin(SSEB_PENS.a)*(SSEB_PENS.hw-3),SSEB_PENS.y+Math.sin(SSEB_PENS.a)*s*(SSEB_PENS.hl-6)-Math.cos(SSEB_PENS.a)*(SSEB_PENS.hw-3),SSEB_PENS.a,2,2));
// pullman visto dall'alto: blu, tetto chiaro con le botole e il condizionatore, parabrezza scuro davanti
function drawPullman(g,b){g.save();g.translate(b.x,b.y);g.rotate(b.a);const L=b.hl,W=b.hw;
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-L+6,-W+7,2*L,2*W);
  g.fillStyle='#1f4f9c';rr2(g,-L,-W,2*L,2*W,5);g.fill();g.strokeStyle='#0e2b5a';g.lineWidth=1.2;g.stroke();
  g.fillStyle='#e4e8ee';rr2(g,-L+10,-W+3,2*L-18,2*W-6,4);g.fill();
  g.fillStyle='#c3c9d2';g.fillRect(-14,-7,26,14);g.fillStyle='#9aa2ad';for(const u of[-40,26])g.fillRect(u,-5,10,10);
  g.fillStyle='#1b2430';g.fillRect(L-8,-W+2,6,2*W-4);g.fillStyle='rgba(160,200,230,.35)';g.fillRect(L-7,-W+3,2,2*W-6);
  g.fillStyle='#1b2430';for(const s of[-1,1])g.fillRect(L-4,s*(W+2)-1.5,4,3);// specchietti
  g.fillStyle='#14335f';g.fillRect(-L,-W,4,2*W);g.restore();}
function rr2(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
// la pensilina: tetto in vetro fumé con la struttura grigia, panca sotto; quando ci sei sotto diventa trasparente
function drawPensilina(g,top){const s=SSEB_PENS;g.save();g.translate(s.x,s.y);g.rotate(s.a);
  if(!top){g.fillStyle='#6e5b45';g.fillRect(-s.hl+10,-s.hw+5,2*s.hl-20,6);g.restore();return;}
  const u=player.x-s.x,v=player.y-s.y,lu=u*Math.cos(s.a)+v*Math.sin(s.a),lv=-u*Math.sin(s.a)+v*Math.cos(s.a),under=!player.inCar&&Math.abs(lu)<s.hl+4&&Math.abs(lv)<s.hw+4;
  g.globalAlpha=under?.35:1;g.fillStyle='rgba(0,0,0,.22)';g.fillRect(-s.hl+5,-s.hw+6,2*s.hl,2*s.hw);
  g.fillStyle='rgba(70,90,100,.75)';g.fillRect(-s.hl,-s.hw,2*s.hl,2*s.hw);g.strokeStyle='#8d949a';g.lineWidth=2.5;g.strokeRect(-s.hl,-s.hw,2*s.hl,2*s.hw);
  g.lineWidth=1.2;for(let x=-s.hl+18;x<s.hl;x+=18){g.beginPath();g.moveTo(x,-s.hw);g.lineTo(x,s.hw);g.stroke();}
  g.fillStyle='#2a6fd0';g.fillRect(s.hl-12,-s.hw-7,10,7);g.fillStyle='#fff';g.font='900 6px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('BUS',s.hl-7,-s.hw-3.5);
  g.restore();}
{const d0=ospDraw;ospDraw=function(vis){d0(vis);if(INT||Math.abs(SSEB_PENS.x-cam.x)>2500||Math.abs(SSEB_PENS.y-cam.y)>2500)return;drawPensilina(ctx,false);for(const b of SSEB_BUS)drawPullman(ctx,b);};}
{const d0=ospDrawTop;ospDrawTop=function(){d0();if(INT||Math.abs(SSEB_PENS.x-cam.x)>2500||Math.abs(SSEB_PENS.y-cam.y)>2500)return;drawPensilina(ctx,true);};}
