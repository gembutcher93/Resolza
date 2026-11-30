/* AUTO nello stile nuovo (prova): vista dall'alto, muso verso +x. a = angolo nel mondo, per l'ombra in basso a destra. */
function paintCar2(g,model,color){const [L,Wd]=MODELS[model],O='rgba(24,16,10,.95)',pnd=model==='panda';
  const R=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);};
  g.lineJoin='round';
  // ruote che sporgono dai passaruota
  g.fillStyle='#0d0d0f';for(const sx of[-1,1])for(const sy of[-1,1]){R(sx*L*.3-3.6,sy*(Wd/2-.9)-1.7,7.2,3.4,1.3);g.fill();}
  // carrozzeria: volume nel senso della larghezza (fianchi scuri, schiena chiara)
  R(-L/2,-Wd/2,L,Wd,pnd?4.5:7);const gr=g.createLinearGradient(0,-Wd/2,0,Wd/2);
  gr.addColorStop(0,shade(color,-.5));gr.addColorStop(.13,shade(color,-.1));gr.addColorStop(.4,shade(color,.2));gr.addColorStop(.62,color);gr.addColorStop(.88,shade(color,-.22));gr.addColorStop(1,shade(color,-.55));
  g.fillStyle=gr;g.fill();g.strokeStyle=O;g.lineWidth=.7;g.stroke();
  const fw=L*(pnd?.19:.26),cab=L*(pnd?.4:.34),ws=L/2-fw,wd=pnd?5.5:6.5,re=ws-wd-cab,rw=pnd?3.5:5;
  // nervature del cofano e paraurti
  g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=.4;g.beginPath();
  for(const s of[-1,1]){g.moveTo(L/2-2.2,s*Wd*.2);g.quadraticCurveTo(ws+2,s*Wd*.24,ws+.4,s*Wd*.3);}g.stroke();
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(L/2-1.1,-Wd/2+3,1.1,Wd-6);g.fillRect(-L/2,-Wd/2+3,1.1,Wd-6);
  // vetri: parabrezza, laterali, lunotto
  const glass=(x0,x1)=>{const q=g.createLinearGradient(x0,-Wd/2,x1,Wd/2);q.addColorStop(0,'#4d6578');q.addColorStop(.5,'#1d2a36');q.addColorStop(1,'#0e151c');g.fillStyle=q;g.fill();g.strokeStyle=O;g.lineWidth=.45;g.stroke();};
  g.beginPath();g.moveTo(ws,-Wd/2+2.1);g.quadraticCurveTo(ws+1.2,0,ws,Wd/2-2.1);g.lineTo(ws-wd,Wd/2-3);g.lineTo(ws-wd,-Wd/2+3);g.closePath();glass(ws,ws-wd);
  g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.6;g.beginPath();g.moveTo(ws-1.2,-Wd/2+3.4);g.lineTo(ws-wd+1.6,-Wd/2+6.5);g.stroke();
  for(const s of[-1,1]){R(re,s>0?Wd/2-3.1:-Wd/2+2.2,cab+wd,.9,.4);g.fillStyle='#16202a';g.fill();}
  g.beginPath();g.moveTo(re,-Wd/2+3);g.lineTo(re,Wd/2-3);g.lineTo(re-rw,Wd/2-3.8);g.quadraticCurveTo(re-rw-.8,0,re-rw,-Wd/2+3.8);g.closePath();glass(re,re-rw);
  // tetto con volume
  R(re,-Wd/2+3,cab,Wd-6,2.6);g.fillStyle=shade(color,.08);g.fill();
  const rg=g.createRadialGradient(re+cab*.45,-1,1,re+cab/2,0,cab*.7);rg.addColorStop(0,'rgba(255,248,230,.32)');rg.addColorStop(1,'rgba(30,15,5,.25)');g.fillStyle=rg;g.fill();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.45;g.stroke();
  // specchietti
  g.fillStyle=shade(color,-.3);for(const s of[-1,1]){R(ws-1.5,s>0?Wd/2-.3:-Wd/2-1.6,2.6,1.9,.6);g.fill();g.strokeStyle=O;g.lineWidth=.35;g.stroke();}
  // fari e fanali
  for(const s of[-1,1]){g.beginPath();g.ellipse(L/2-1.3,s*(Wd/2-3.2),1,1.9,0,0,6.283);g.fillStyle='#fff3c4';g.fill();g.strokeStyle=O;g.lineWidth=.35;g.stroke();
    R(-L/2+.2,s>0?Wd/2-4.8:-Wd/2+1.6,1.3,3.2,.5);g.fillStyle='#c4231c';g.fill();g.stroke();}}
const carShadow=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.filter='blur(5px)';g.fillStyle='rgba(18,9,3,.5)';g.beginPath();g.roundRect(14,14,100,36,10);g.fill();return c;})();
function drawCar2(g,model,color,a){const [L,Wd]=MODELS[model];g.save();g.rotate(a);
  const lx=2.4*Math.cos(a)+3.4*Math.sin(a),ly=-2.4*Math.sin(a)+3.4*Math.cos(a);g.drawImage(carShadow,lx-L/2-L*.14,ly-Wd/2-Wd*.4,L*1.28,Wd*1.8);
  paintCar2(g,model,color);g.restore();}
