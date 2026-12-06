/* =====================================================================
   FURO – intro (Sardegna 215 a.C. → Othieri oggi), stemma e menu.
   Tutto vettoriale su canvas. Ogni scena disegna una volta, su canvas fuori
   schermo, i piani fermi (cielo, colline, nuraghe, villaggio); a ogni
   fotogramma si spostano solo i piani (parallasse), le figure e le particelle.
   ===================================================================== */
const ic=$('introcv'),ix=ic.getContext('2d');
let introOn=false,introT=0,menuOn=false;
const INTRO_KEY='furo_intro_vista',TAU=Math.PI*2;
const IV={W:1,H:1,SH:1,bar:0,U:4,d:1,mx:0,my:0,L:[],k:-1,cx:0,cy:0,z:1,sx:0,sy:0,shake:0,flash:0,menuT:0,stemA:0,spr:null};

/* ---------- logo: lo sfondo grigio dei PNG/WebP si toglie al caricamento ----------
   Riempimento dal bordo col colore dell'angolo: vale anche per lo stemma corretto
   che arriverà con lo stesso nome (se è già trasparente non si tocca). */
const LOGO={};
function keyOut(cv){const g=cv.getContext('2d'),w=cv.width,h=cv.height;let d;try{d=g.getImageData(0,0,w,h);}catch(e){return;}
  const p=d.data;if(p[3]<200)return;const r0=p[0],g0=p[1],b0=p[2],df=i=>Math.abs(p[i]-r0)+Math.abs(p[i+1]-g0)+Math.abs(p[i+2]-b0);
  const st=new Int32Array(w*h),seen=new Uint8Array(w*h);let n=0;const push=k=>{if(!seen[k]&&df(k*4)<34){seen[k]=1;st[n++]=k;}};
  for(let x=0;x<w;x++){push(x);push((h-1)*w+x);}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1);}
  while(n){const k=st[--n],x=k%w;p[k*4+3]=0;if(x>0)push(k-1);if(x<w-1)push(k+1);if(k>=w)push(k-w);if(k<w*(h-1))push(k+w);}
  for(let k=0;k<w*h;k++)if(!seen[k]){const x=k%w;if((x>0&&seen[k-1])||(x<w-1&&seen[k+1])||(k>=w&&seen[k-w])||(k<w*(h-1)&&seen[k+w])){const v=df(k*4);if(v<90)p[k*4+3]=Math.round(255*v/90);}}
  g.putImageData(d,0,0);}
function loadLogo(name,src,maxW,done){const im=new Image();im.onload=()=>{const k=Math.min(1,maxW/im.naturalWidth),c=mkCanvas(im.naturalWidth*k,im.naturalHeight*k);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);keyOut(c);LOGO[name]=c;done(c);};im.src=src;}
function paintCanvas(id,c){const el=$(id);if(!el)return;el.width=c.width;el.height=c.height;el.getContext('2d').drawImage(c,0,0);}
loadLogo('stemma','assets/logo/furo-stemma.webp',1200,c=>paintCanvas('stemma',c));
loadLogo('simbolo','assets/logo/furo-simbolo.png',512,c=>paintCanvas('bootlogo',c));

/* ---------- utilità ---------- */
const iease=v=>{v=v<0?0:v>1?1:v;return v*v*(3-2*v);};
function srnd(s){s=Math.abs(s|0)%2147483646+1;return()=>(s=s*16807%2147483647)/2147483647;}
function mkCanvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
function layer(fn){const d=IV.d,c=mkCanvas((IV.W+2*IV.mx)*d,(IV.SH+2*IV.my)*d),g=c.getContext('2d');g.setTransform(d,0,0,d,IV.mx*d,IV.my*d);fn(g,IV.W,IV.SH,IV.U);return c;}
function tint(c,col,a){const g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);g.restore();}
function full(g){g.fillRect(-IV.mx,-IV.my,IV.W+2*IV.mx,IV.SH+2*IV.my);}
function vgrad(g,y0,y1,st){const gr=g.createLinearGradient(0,y0,0,y1);for(const s of st)gr.addColorStop(s[0],s[1]);return gr;}
function sky(g,st){g.fillStyle=vgrad(g,-IV.my,IV.SH+IV.my,st);full(g);}
function glow(g,x,y,r,rgb,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rgb},${a})`);gr.addColorStop(.35,`rgba(${rgb},${a*.4})`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}
const SOFT={};function soft(rgb){let c=SOFT[rgb];if(!c){c=SOFT[rgb]=mkCanvas(64,64);glow(c.getContext('2d'),32,32,32,rgb,1);}return c;}
function stars(g,n,seed,yMax){const R=srnd(seed);for(let i=0;i<n;i++){const x=-IV.mx+R()*(IV.W+2*IV.mx),y=-IV.my+R()*(yMax+IV.my),r=R()<.08?1.4:R()*.8+.35;g.globalAlpha=.3+R()*.65;g.fillStyle=R()<.15?'#ffe7c2':'#dfe8ff';g.fillRect(x,y,r,r);}g.globalAlpha=1;}
function ridgeY(x,y,amp,seed,fr){const u=x/IV.W*(fr||1);return y-amp*(.55*Math.sin(u*3.1+seed)+.3*Math.sin(u*7.3+seed*2.1)+.15*Math.sin(u*17+seed*3.7));}
function ridge(g,y,amp,seed,col,fr){const x0=-IV.mx,x1=IV.W+IV.mx,b=IV.SH+IV.my;g.fillStyle=col;g.beginPath();g.moveTo(x0,b);for(let x=x0;x<=x1+4;x+=4)g.lineTo(x,ridgeY(x,y,amp,seed,fr));g.lineTo(x1,b);g.closePath();g.fill();}
function shape(g,col,yf,step){const x0=-IV.mx,x1=IV.W+IV.mx,b=IV.SH+IV.my;g.fillStyle=col;g.beginPath();g.moveTo(x0,b);for(let x=x0;x<=x1+4;x+=step||4)g.lineTo(x,yf(x));g.lineTo(x1,b);g.closePath();g.fill();}
function tufts(g,x0,x1,yf,n,h,col,R,ysp){g.strokeStyle=col;g.lineWidth=1;g.beginPath();for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),y=yf(x)+R()*(ysp||0),hh=h*(.5+R()*.8);
  for(let j=0;j<3;j++){const dx=(R()-.5)*hh*.9;g.moveTo(x,y);g.quadraticCurveTo(x+dx*.3,y-hh*.6,x+dx,y-hh);}}g.stroke();}

/* ---------- pietra a secco: massi irregolari a file orizzontali ---------- */
const PIET=[[170,150,110],[150,128,92],[160,146,118],[128,118,104],[176,160,126],[138,122,96],[120,112,100],[158,140,108],[146,136,120],[164,138,98]];
function stoneCol(R,k){const c=PIET[R()*PIET.length|0];k*=.8+R()*.4;return `rgb(${Math.min(255,c[0]*k)|0},${Math.min(255,c[1]*k)|0},${Math.min(255,c[2]*k)|0})`;}
// masso a quattro angoli (BL, BR, TR, TL) coi lati gonfi, giunto scuro e filo di luce in alto
function stone(g,x1,y1,x2,y2,x3,y3,x4,y4,R,fill,mort,mw,hl){const h=(y1-y4+y2-y3)/2,w=(x2-x1+x3-x4)/2,b=.3;g.beginPath();g.moveTo(x1,y1);
  g.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+h*b*R(),x2,y2);g.quadraticCurveTo((x2+x3)/2+w*b*.5*R(),(y2+y3)/2,x3,y3);
  g.quadraticCurveTo((x3+x4)/2,(y3+y4)/2-h*b*R(),x4,y4);g.quadraticCurveTo((x4+x1)/2-w*b*.5*R(),(y4+y1)/2,x1,y1);g.closePath();
  g.fillStyle=fill;g.fill();if(mw){g.lineWidth=mw;g.strokeStyle=mort;g.stroke();}
  if(hl){g.beginPath();g.moveTo(x4+w*.15,y4+h*.14);g.quadraticCurveTo((x3+x4)/2,(y3+y4)/2+h*.06,x3-w*.15,y3+h*.14);g.strokeStyle=hl;g.lineWidth=Math.max(.6,h*.09);g.stroke();}}
function lichen(g,x,y,s,R){g.fillStyle=R()<.65?'rgba(226,138,44,.85)':'rgba(200,176,72,.8)';g.beginPath();g.ellipse(x,y,s*(.5+R()),s*(.35+R()*.5),R()*3,0,TAU);g.fill();}
// una fila di massi su un tronco di cono: altezze y0..y1 dal piede, raggi r0..r1; la luce viene dall'angolo o.la
function course(g,x,yb,y0,y1,r0,r1,R,o,cut){const h=y1-y0,la=o.la??-.65,cv=o.curv??.07,mw=Math.max(.7,h*.13),gap=o.gap||0;let th=-Math.PI/2-R()*.2;
  while(th<Math.PI/2){let t2=th+Math.min(.6,Math.max(.1,h/((r0+r1)/2)*(.9+R()*1.9)));if(t2>Math.PI/2)t2=Math.PI/2;const tm=(th+t2)/2;
    if(!cut||y1<=cut(tm)){const ins=gap*(t2-th)/2,a=Math.max(th,-Math.PI/2)+ins,b=t2-ins,s1=Math.sin(a),s2=Math.sin(b),c1=Math.cos(a),c2=Math.cos(b),ya=yb-y0,yt=yb-y1;
      const lit=Math.max(0,Math.cos(tm-la)),k=((o.amb??.48)+(o.dif??.62)*lit)*(o.k??1)*(.86+.14*Math.min(1,y0/(o.H||1)));
      stone(g,x+r0*s1,ya-r0*cv*c1,x+r0*s2,ya-r0*cv*c2,x+r1*s2,yt-r1*cv*c2,x+r1*s1,yt-r1*cv*c1,R,stoneCol(R,k),o.mort||'#2a241c',mw,lit>.45?`rgba(255,238,205,${((lit-.45)*.55*(o.hl??1)).toFixed(2)})`:null);
      if(o.lich&&R()<o.lich)lichen(g,x+r0*(s1+s2)/2+(R()-.5)*r0*(s2-s1)*.5,ya-h*(.3+R()*.4)-r0*cv*Math.cos(tm),h*.16,R);}
    th=t2;}}
function doorway(g,x,yb,dh,R,o){const dw=dh*.48,dc='#0d0a08';g.fillStyle=dc;g.beginPath();g.moveTo(x-dw/2,yb);g.lineTo(x-dw*.42,yb-dh);g.lineTo(x+dw*.42,yb-dh);g.lineTo(x+dw/2,yb);g.closePath();g.fill();
  stone(g,x-dw*1.1,yb-dh,x+dw*1.1,yb-dh,x+dw*1.02,yb-dh*1.32,x-dw*1.02,yb-dh*1.32,R,stoneCol(R,1.08*(o.k??1)),o.mort||'#2a241c',1,'rgba(255,240,210,.3)');
  g.fillStyle=dc;g.fillRect(x-dw*.24,yb-dh*1.7,dw*.48,dh*.32);}
// torre a tronco di cono; o.ruin 0..1 la mozza e ne sbriciola la cima, o.terrace aggiunge mensole e parapetto
function tower(g,x,yb,rb,rt,H,o){const R=srnd(o.seed||1),ruin=o.ruin||0,top=H*(1-ruin*(o.drop??.32)),sd=o.seed||1;o.H=H;
  const hw=y=>rb+(rt-rb)*y/H,jg=o.jag||1,cut=ruin>0?tm=>top-ruin*H*jg*(.03+.11*Math.abs(Math.sin(tm*2.3+sd))+.07*Math.abs(Math.sin(tm*5.1+sd*1.7))):null;
  let y=0;const h0=o.h0||H*.075;
  while(y<top-.5){const h=Math.max(h0*(1-.42*y/H)*(.72+R()*.56),H*.026),y1=top-y-h<H*.02?top:Math.min(y+h,top);course(g,x,yb,y,y1,hw(y),hw(y1),R,o,cut);y=y1;}
  if(o.door)doorway(g,x+(o.doorX||0)*rb,yb,H*.14,R,o);
  for(const s of o.slits||[]){const yy=s[1]*H;if(yy>top-H*.1)continue;g.fillStyle='#0d0a08';g.fillRect(x+hw(yy)*Math.sin(s[0])-H*.007,yb-yy-H*.035-hw(yy)*.07*Math.cos(s[0]),H*.014,H*.07);}
  if(o.terrace&&!ruin){const mh=H*.05,ph=H*.11,r1=rt*1.24,cv=o.curv??.07;
    g.fillStyle=o.mort||'#2a241c';g.beginPath();g.moveTo(x-rt,yb-H);g.lineTo(x-r1,yb-H-mh);g.lineTo(x+r1,yb-H-mh);g.lineTo(x+rt,yb-H);g.closePath();g.fill();
    course(g,x,yb,H,H+mh,rt,r1,R,{...o,gap:.34,k:(o.k??1)*.8,hl:0});
    course(g,x,yb,H+mh,H+mh+ph*.55,r1,r1,R,o);course(g,x,yb,H+mh+ph*.55,H+mh+ph,r1,r1,R,o);
    g.strokeStyle=`rgba(255,236,200,${.25*(o.hl??1)})`;g.lineWidth=1;g.beginPath();g.ellipse(x,yb-H-mh-ph-r1*cv,r1,r1*cv,0,Math.PI,TAU);g.stroke();}}
// cortina muraria fra due torri
function wall(g,xa,ya,xb,yb,H,o){const R=srnd(o.seed||3),ruin=o.ruin||0,top=H*(1-ruin*.62),dx=xb-xa,dy=yb-ya,len=Math.hypot(dx,dy),k0=o.lit??.8;let y=0;
  while(y<top-.5){const h=Math.max(H*.15*(1-.3*y/H),2.2),y1=Math.min(y+h,top);let u=-R()*.05;
    while(u<1){let u2=u+h*(1.3+R()*1.5)/len;if(u2>1)u2=1;const um=(u+u2)/2,cy=ruin?top-ruin*H*(.08+.3*Math.abs(Math.sin(um*9+(o.seed||3)))):1e9;
      if(y1<=cy){const a=Math.max(u,0),x1=xa+dx*a,y1a=ya+dy*a,x2=xa+dx*u2,y2a=ya+dy*u2;
        stone(g,x1,y1a-y,x2,y2a-y,x2,y2a-y1,x1,y1a-y1,R,stoneCol(R,k0*(o.k??1)*(.86+.14*y/H)),o.mort||'#2a241c',Math.max(.7,h*.13),k0>.7?`rgba(255,238,205,${.2*(o.hl??1)})`:null);
        if(o.lich&&R()<o.lich)lichen(g,(x1+x2)/2,(y1a+y2a)/2-(y+y1)/2,h*.16,R);}
      u=u2;}
    y=y1;}
  if(o.parapet&&!ruin){g.strokeStyle=`rgba(255,236,200,${.22*(o.hl??1)})`;g.lineWidth=1;g.beginPath();g.moveTo(xa,ya-H);g.lineTo(xb,yb-H);g.stroke();}}
// nuraghe complesso: mastio, bastione con quattro torri e cortine (S = altezza del mastio)
function nuraghe(g,cx,yb,S,o){const r=o.ruin||0,L=o.la??-.6,R0=srnd(77);
  // il poggio su cui sta: terra piena sotto tutte le torri, che scende verso la collina
  if(o.ground){g.fillStyle=o.ground;g.beginPath();g.moveTo(cx-1.25*S,yb+.2*S);g.quadraticCurveTo(cx-1.0*S,yb+.03*S,cx-.8*S,yb+.01*S);g.lineTo(cx-.5*S,yb-.13*S);g.lineTo(cx+.5*S,yb-.13*S);g.lineTo(cx+.8*S,yb+.01*S);g.quadraticCurveTo(cx+1.0*S,yb+.03*S,cx+1.25*S,yb+.2*S);g.closePath();g.fill();}
  const T=(dx,dy,rb,rt,H,seed,ex)=>tower(g,cx+dx*S,yb+dy*S,rb*S,rt*S,H*S,{...o,seed,terrace:!r,drop:.6,...ex});
  T(-.4,-.1,.16,.11,.37,11,{slits:[[.3,.5]]});T(.4,-.1,.16,.11,.37,12);
  wall(g,cx-.4*S,yb-.1*S,cx-.68*S,yb,.26*S,{...o,seed:21,lit:L<0?.95:.55,ruin:r,parapet:1});
  wall(g,cx+.4*S,yb-.1*S,cx+.68*S,yb,.26*S,{...o,seed:22,lit:L<0?.55:.95,ruin:r,parapet:1});
  tower(g,cx,yb-.06*S,.3*S,.165*S,S,{...o,seed:5,terrace:!r,slits:[[.45,.5],[-.35,.68],[.1,.82]],drop:.3});
  wall(g,cx-.68*S,yb,cx+.68*S,yb,.28*S,{...o,seed:23,lit:.8,ruin:r,parapet:1});
  if(r<.8)doorway(g,cx+.08*S,yb,.1*S,srnd(9),o);
  T(-.68,0,.19,.12,.4,13,{slits:[[-.2,.45]]});T(.68,0,.19,.12,.4,14,{slits:[[.25,.5]]});
  // ombra di contatto e ciuffi d'erba davanti alla base: le pietre entrano nel terreno
  if(o.ground){const sg=g.createLinearGradient(0,yb-.05*S,0,yb+.03*S);sg.addColorStop(0,'rgba(0,0,0,0)');sg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=sg;g.fillRect(cx-.9*S,yb-.05*S,1.8*S,.05*S);
    g.fillStyle=o.ground;g.beginPath();g.moveTo(cx-.78*S,yb+.03*S);for(let x=-.78;x<=.78;x+=.02)g.lineTo(cx+x*S,yb-.004*S-Math.abs(Math.sin(x*41))*.012*S);g.lineTo(cx+.78*S,yb+.03*S);g.closePath();g.fill();
    tufts(g,cx-.76*S,cx+.76*S,()=>yb+.004*S,90,.035*S,o.grass||'rgba(10,16,12,.85)',R0,.02*S);}}
// capanna: muro tondo di pietre e tetto conico di paglia; o.ruin 1 = cerchio di pietre nell'erba
function hut(g,x,yb,r,o){const R=srnd(o.seed||9),wr=o.ruin||0,wh=r*.62;
  if(wr>=.99){const N=Math.max(10,r*1.7|0);for(const back of[1,0])for(let i=0;i<N;i++){const t=i/N*TAU,s=Math.sin(t);if((s<0)!==!!back)continue;
      const sx=x+r*Math.cos(t),sy=yb+r*.3*s,z=r*.16*(.8+R()*.5);stone(g,sx-z,sy,sx+z,sy,sx+z*.8,sy-z*1.2,sx-z*.8,sy-z*1.1,R,stoneCol(R,back?.72:.98),'rgba(30,26,18,.6)',.8,null);}return;}
  tower(g,x,yb,r,r*.96,wh,{...o,h0:wh*.25,ruin:wr,drop:.7,curv:.12});
  if(wr<.3){const ey=yb-wh*.98,er=r*1.16,ay=ey-r*1.55,gr=g.createLinearGradient(x-er,0,x+er,0);
    gr.addColorStop(0,o.roofL||'#9a7a48');gr.addColorStop(.5,'#64502e');gr.addColorStop(1,'#2e2416');g.fillStyle=gr;
    g.beginPath();g.moveTo(x-er,ey);g.quadraticCurveTo(x-er*.35,ey-r*.8,x,ay);g.quadraticCurveTo(x+er*.35,ey-r*.8,x+er,ey);g.quadraticCurveTo(x,ey+r*.24,x-er,ey);g.fill();
    g.strokeStyle='rgba(24,16,8,.35)';g.lineWidth=.6;g.beginPath();for(let i=0;i<15;i++){const u=-1+i/14*2;g.moveTo(x,ay);g.quadraticCurveTo(x+u*er*.38,ey-r*.55,x+u*er,ey+(1-u*u)*r*.22);}g.stroke();
    g.strokeStyle='#2a1d10';g.lineWidth=Math.max(1,r*.07);g.beginPath();g.moveTo(x-r*.14,ay-r*.2);g.lineTo(x+r*.06,ay+r*.06);g.moveTo(x+r*.14,ay-r*.18);g.lineTo(x-r*.05,ay+r*.06);g.stroke();
    g.fillStyle='#0d0a08';g.beginPath();g.moveTo(x-r*.17,yb);g.lineTo(x-r*.14,yb-wh*.8);g.lineTo(x+r*.14,yb-wh*.8);g.lineTo(x+r*.17,yb);g.fill();}}
function boulders(g,x,yb,w,n,R){for(let i=0;i<n;i++){const bx=x+(R()-.5)*w*2.2,by=yb+R()*w*.3,s=w*(.025+R()*.05);
  stone(g,bx-s,by,bx+s,by,bx+s*.8,by-s*1.1,bx-s*.9,by-s*1.05,R,stoneCol(R,.62+R()*.45),'rgba(24,18,12,.6)',1,'rgba(255,240,210,.22)');}}

/* ---------- figure in sagoma (alte 100, piedi in 0,0, rivolte a destra), come i bronzetti ---------- */
function fig(g,o){const c=o.col||'#0f0a08',m=o.mono,ph=o.run??-1,run=ph>=0,amp=o.amp||1,P=TAU;g.save();g.fillStyle=c;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';
  const tt=o.t||0;if(run)g.translate(0,-Math.abs(Math.cos(ph*P))*3*amp);else g.translate(Math.sin(tt*.9)*1.2,Math.sin(tt*1.7)*.7);
  const lean=o.lean??(run?.3:.05*Math.sin(tt*1.1)+.03),nx=lean*28,ny=-80,hx=nx+2.5,hy=ny-8.5;
  if(o.cape!==undefined){const w=o.cape,lg=o.capeL||1,by=lg>1?-14:-38;g.beginPath();g.moveTo(nx-3,ny+1);
    g.quadraticCurveTo(nx-17-5*Math.sin(w),ny+24,-17*lg-8*Math.sin(w*1.3+1),by);g.quadraticCurveTo(-9-4*Math.sin(w+2),by+3,-4,-52);g.closePath();g.fill();}
  g.lineWidth=8;for(let i=0;i<2;i++){const p=ph*P+i*Math.PI,th=run?.65*amp*Math.sin(p):(i?-.07:.09)+(i?1:-1)*.03*Math.sin(tt*.9),bd=run?amp*Math.max(0,Math.cos(p)):0;
    const kx=23*Math.sin(th),ky=-47+23*Math.cos(th),fx=kx+24*Math.sin(th-bd),fy=ky+24*Math.cos(th-bd);
    g.beginPath();g.moveTo(0,-47);g.lineTo(kx,ky);g.lineTo(fx,fy);g.stroke();g.lineWidth=4.5;g.beginPath();g.moveTo(fx-1.5,fy);g.lineTo(fx+5.5,fy+.3);g.stroke();g.lineWidth=8;}
  g.beginPath();g.moveTo(-8,-56);g.lineTo(8+lean*6,-56);g.lineTo(12,-37);g.lineTo(-11,-37);g.closePath();g.fill();
  g.beginPath();g.moveTo(-6.5,-52);g.lineTo(6.5,-52);g.lineTo(nx+8.5,ny+3);g.lineTo(nx-7.5,ny+3);g.closePath();g.fill();
  g.lineWidth=5;g.beginPath();g.moveTo(nx+.5,ny+3);g.lineTo(hx-.5,hy+4);g.stroke();g.beginPath();g.arc(hx,hy,7,0,P);g.fill();
  if(o.helm==='corna'){g.beginPath();g.arc(hx,hy-.5,7.6,Math.PI,P);g.fill();g.lineWidth=2.8;g.beginPath();g.moveTo(hx+3,hy-6);g.quadraticCurveTo(hx+16,hy-12,hx+13,hy-28);
    g.moveTo(hx-3,hy-6);g.quadraticCurveTo(hx-16,hy-11,hx-12,hy-27);g.stroke();}
  else if(o.helm==='roma'){g.beginPath();g.arc(hx,hy-.5,8,Math.PI*.95,P*1.02);g.fill();g.fillRect(hx-9,hy-1,4,7);g.fillStyle=m?c:'#7a1a12';g.beginPath();g.ellipse(hx-1,hy-11,2.4,5,0,0,P);g.fill();g.fillStyle=c;}
  else if(o.helm==='capo'){g.beginPath();g.moveTo(hx-6,hy-4);g.quadraticCurveTo(hx-12,hy+6,hx-9,hy+15);g.lineTo(hx-3,hy+6);g.fill();g.beginPath();g.moveTo(hx+3,hy+3);g.lineTo(hx+9.5,hy+9);g.lineTo(hx+1,hy+10);g.fill();
    g.lineWidth=1.6;g.beginPath();g.moveTo(hx-7,hy-3);g.lineTo(hx+7,hy-4);g.stroke();}
  g.lineWidth=6.5;const sx=nx+1,sy=ny+5,arm=(x,y)=>{g.beginPath();g.moveTo(sx,sy);g.lineTo((sx+x)/2,(sy+y)/2+4);g.lineTo(x,y);g.stroke();};
  const spear=(x1,y1,x2,y2)=>{g.lineWidth=2.2;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();const a=Math.atan2(y2-y1,x2-x1);g.beginPath();g.moveTo(x2+Math.cos(a)*9,y2+Math.sin(a)*9);
    g.lineTo(x2+Math.cos(a+1.75)*2.6,y2+Math.sin(a+1.75)*2.6);g.lineTo(x2+Math.cos(a-1.75)*2.6,y2+Math.sin(a-1.75)*2.6);g.closePath();g.fill();g.lineWidth=6.5;};
  switch(o.wpn){case'fwd':arm(nx+15,ny+14);spear(nx-34,ny+20,nx+50,ny+6);break;case'up':arm(nx+7,ny-20);spear(nx+2,ny+42,nx+15,ny-54);break;
    case'rest':{const q=o.raise||0,sw=Math.sin(tt*1.4)*1.5,l=(a,b)=>a+(b-a)*q;arm(l(nx+11,nx+7),l(ny+24,ny-22)+sw);spear(l(nx+14,nx+2),l(-2,ny+40)+sw,l(nx+15,nx+16),l(ny-46,ny-58)+sw);break;}case'pilum':arm(nx+14,ny+8);spear(nx-26,ny+14,nx+46,ny-4);break;
    case'sling':{const a=o.sa||0,qx=nx+5,qy=ny-18;arm(qx,qy);g.lineWidth=1;g.beginPath();g.moveTo(qx,qy);g.lineTo(qx+14*Math.cos(a),qy+14*Math.sin(a));g.stroke();g.beginPath();g.arc(qx+14*Math.cos(a),qy+14*Math.sin(a),2.3,0,P);g.fill();break;}}
  if(o.shield==='tondo'){g.fillStyle=m?c:(o.shc||'#3a2216');g.beginPath();g.ellipse(nx+9,ny+20,8.5,12.5,0,0,P);g.fill();if(!m){g.fillStyle='#8a6a3a';g.beginPath();g.arc(nx+10,ny+20,2.2,0,P);g.fill();}}
  else if(o.shield==='scudo'){g.fillStyle=m?c:'#6e1a12';g.beginPath();g.moveTo(nx+5,-73);g.quadraticCurveTo(nx+11,-76,nx+17,-73);g.lineTo(nx+17,-22);g.quadraticCurveTo(nx+11,-19,nx+5,-22);g.closePath();g.fill();
    if(!m){g.strokeStyle='#b8862e';g.lineWidth=1.1;g.stroke();g.fillStyle='#d2a54a';g.beginPath();g.arc(nx+11,-47,2.6,0,P);g.fill();}}
  g.restore();}
// figura con bordo di luce: la stessa sagoma in chiaro, spostata verso la luce, sotto quella scura
function figRim(g,x,y,s,face,o,rim,ox,oy){g.save();g.translate(x,y);g.scale(s*face/100,s/100);g.save();g.translate(ox*100*face/s,oy*100/s);
  const c=o.col;o.mono=1;o.col=rim;fig(g,o);o.mono=0;o.col=c;g.restore();fig(g,o);g.restore();}
function figSprite(o,hs,face,rim,ox,oy){const w=hs*1.6,h=hs*1.4,d=IV.d,c=mkCanvas(w*d,h*d),g=c.getContext('2d');c.ax=face>0?w*.42:w*.58;c.ay=h*.93;c.cw=w;c.ch=h;c.hs=hs;
  g.setTransform(d,0,0,d,0,0);figRim(g,c.ax,c.ay,hs,face,o,rim,ox,oy);return c;}
function drawSpr(c,x,y,k){ix.drawImage(c,x-c.ax*k,y-c.ay*k,c.cw*k,c.ch*k);}
function sprites(){if(IV.spr)return IV.spr;const hs=IV.SH*.16,rim='#ffcf8a',s={run:[],run2:[],walk:[],wall:[]};
  const A={helm:'corna',shield:'tondo',wpn:'fwd',col:'#1a0d08'},B={shield:'tondo',wpn:'sling',col:'#1a0d08'};
  for(let f=0;f<8;f++){A.run=f/8;s.run.push(figSprite(A,hs,1,rim,0,-1.3));B.run=f/8;B.sa=f/8*TAU*2;s.run2.push(figSprite(B,hs,1,rim,0,-1.3));}
  const Rw={helm:'roma',shield:'scudo',wpn:'pilum',col:'#170b07',lean:.1,amp:.55};for(let f=0;f<4;f++){Rw.run=f/4;s.walk.push(figSprite(Rw,hs,-1,rim,0,-1.3));}
  Rw.run=-1;Rw.lean=.22;for(let f=0;f<2;f++){Rw.wpn=f?'fwd':'pilum';s.wall.push(figSprite(Rw,hs,-1,rim,0,-1.3));}
  return IV.spr=s;}

/* ---------- particelle (tetto fisso, nessuna allocazione per fotogramma) ---------- */
const QN=200,QX=new Float32Array(QN),QY=new Float32Array(QN),QVX=new Float32Array(QN),QVY=new Float32Array(QN),QL=new Float32Array(QN),QM=new Float32Array(QN),QS=new Float32Array(QN),QD=new Uint8Array(QN),QK=new Uint8Array(QN);let pRing=0;
function pAdd(k,x,y,vx,vy,life,s,dep){const i=pRing;pRing=(pRing+1)%QN;QK[i]=k;QX[i]=x;QY[i]=y;QVX[i]=vx;QVY[i]=vy;QL[i]=QM[i]=life;QS[i]=s;QD[i]=Math.round(dep*100);}
function pStep(dt){const S=IV.SH,U=IV.U;for(let i=0;i<QN;i++){if(QL[i]<=0)continue;QL[i]-=dt;QX[i]+=QVX[i]*dt;QY[i]+=QVY[i]*dt;
  switch(QK[i]){case 0:QVX[i]+=Math.sin(QL[i]*7+i)*U*6*dt;break;case 1:case 2:QS[i]+=U*1.4*dt;break;
    case 3:{QVY[i]+=S*1.15*dt;const d=QD[i]/100;if(QY[i]>S*(.585+(d-.5)*.76)){QL[i]=0;pAdd(2,QX[i],QY[i],U*(Math.random()-.5)*2,-U*1.5,1.1,U*.9,d);}break;}}}}
function pDraw(dep){const dd=Math.round(dep*100);let set=false;for(let i=0;i<QN;i++){if(QL[i]<=0||QD[i]!==dd)continue;if(!set){icam(dep);set=true;}const a=QL[i]/QM[i],s=QS[i],x=QX[i],y=QY[i];
  switch(QK[i]){case 0:ix.globalCompositeOperation='lighter';ix.globalAlpha=a;ix.fillStyle='#ffb04a';ix.fillRect(x,y,s,s);break;
    case 1:ix.globalCompositeOperation='source-over';ix.globalAlpha=a*.2;ix.drawImage(soft('130,130,140'),x-s,y-s,2*s,2*s);break;
    case 2:ix.globalCompositeOperation='source-over';ix.globalAlpha=a*.5;ix.drawImage(soft('176,112,70'),x-s,y-s,2*s,2*s);break;
    case 3:ix.globalCompositeOperation='source-over';ix.globalAlpha=1;ix.fillStyle='#1a0d08';ix.fillRect(x-s/2,y-s/2,s,s);ix.globalAlpha=.35;ix.fillRect(x-QVX[i]*.025,y-QVY[i]*.025,s*.6,s*.6);break;
    case 4:ix.globalCompositeOperation='source-over';ix.globalAlpha=a*.3;ix.fillStyle='#c8d2e6';ix.fillRect(x,y,s*4,.8);break;}}
  ix.globalAlpha=1;ix.globalCompositeOperation='source-over';}

/* ---------- camera e piani ---------- */
function icam(p){const z=1+(IV.z-1)*p,d=IV.d,W=IV.W,S=IV.SH;ix.setTransform(d*z,0,0,d*z,d*(W/2+IV.sx*p-(W/2+IV.cx*p)*z),d*(S/2+IV.bar+IV.sy*p-(S/2+IV.cy*p)*z));}
function blit(c,p,a){if(!c)return;icam(p);if(a!==undefined)ix.globalAlpha=a;ix.drawImage(c,-IV.mx,-IV.my,IV.W+2*IV.mx,IV.SH+2*IV.my);ix.globalAlpha=1;}
function itext(txt,lt,t1,t2,y,big){let a=Math.min(lt-t1,t2-lt)/.8;if(a<=0)return;if(a>1)a=1;const W=IV.W,sz=Math.round(Math.min(W*(big?.07:.052),big?36:25));
  ix.setTransform(IV.d,0,0,IV.d,0,0);ix.globalAlpha=a;ix.font=`${big?700:500} ${sz}px Rubik, sans-serif`;ix.textAlign='center';ix.textBaseline='middle';
  ix.shadowColor='rgba(0,0,0,.85)';ix.shadowBlur=12;ix.fillStyle=big?'#f8efdc':'#f2c58a';const yy=IV.bar+y+(1-a)*8;
  if(ix.measureText(txt).width>W*.9){let b=-1;for(let i=0;i<txt.length;i++)if(txt[i]===' '&&(b<0||Math.abs(i-txt.length/2)<Math.abs(b-txt.length/2)))b=i;
    ix.fillText(txt.slice(0,b),W/2,yy-sz*.62);ix.fillText(txt.slice(b+1),W/2,yy+sz*.62);}else ix.fillText(txt,W/2,yy);
  ix.shadowBlur=0;ix.globalAlpha=1;}

/* ---------- 1. notte nuragica ---------- */
const S1={fires:[[.4,.683],[.7,.727],[.14,.708],[.92,.676]],war:{helm:'corna',shield:'tondo',wpn:'rest',cape:0,col:'#06070c',shc:'#0b0e18'},
  huts:[[.26,.645,3],[.4,.665,3.4],[.8,.645,3.1],[.92,.662,3.6],[.14,.69,3.9],[.53,.7,4],[.7,.71,4.3],[.33,.735,4.7],[.06,.745,4.4],[.88,.75,4.8]]};
const hillY=x=>IV.SH*.592+IV.SH*.1*Math.pow(Math.abs((x-IV.W*.6)/(IV.W*.75)),1.6)+IV.U*.6*Math.sin(x/IV.W*11);
function s1Sky(){return layer((g,W,S,U)=>{sky(g,[[0,'#01030a'],[.32,'#071230'],[.5,'#16285a'],[.56,'#22376a'],[.62,'#0d1530'],[1,'#05070d']]);stars(g,190,3,S*.48);
  glow(g,W*.2,S*.2,U*30,'170,190,255',.22);g.fillStyle='#eef2fb';g.beginPath();g.arc(W*.2,S*.2,U*4.4,0,TAU);g.fill();
  g.fillStyle='rgba(120,135,170,.28)';for(const c of[[-.3,-.5,1.1],[.6,.2,.8],[.1,.9,.6],[-1.2,.6,.5]]){g.beginPath();g.arc(W*.2+c[0]*U*1.6,S*.2+c[1]*U*1.6,c[2]*U,0,TAU);g.fill();}
  g.fillStyle='rgba(150,170,220,.07)';for(const c of[[.35,.12,.5],[.7,.2,.4],[.1,.28,.45],[.85,.08,.3]]){g.beginPath();g.ellipse(W*c[0],S*c[1],W*c[2]/2,U*1.4,0,0,TAU);g.fill();}});}
function s1Far(){return layer((g,W,S,U)=>{const hz=S*.5,R=srnd(8);g.fillStyle=vgrad(g,hz,S*.85,[[0,'#13234a'],[1,'#03060f']]);g.fillRect(-IV.mx,hz,W+2*IV.mx,S-hz+IV.my);
  g.fillStyle='#d7e4ff';for(let i=0;i<46;i++){const f=i/46,w=U*(.6+R()*2.4)*(1-f*.4);g.globalAlpha=.7*(1-f);g.fillRect(W*.2-w/2+(R()-.5)*U*3*f,hz+2+f*f*S*.12+R()*2,w,.9+f);}g.globalAlpha=1;
  g.fillStyle='#0b1531';g.beginPath();g.moveTo(W*.36,hz+1);for(let x=W*.36;x<=W+IV.mx+4;x+=4){const k=iease((x-W*.36)/(W*.25));g.lineTo(x,hz+1-k*(U*5+U*2.2*Math.sin(x/W*7+1)+U*1.4*Math.sin(x/W*17)));}g.lineTo(W+IV.mx,hz+1);g.closePath();g.fill();});}
function s1Mid(){return layer((g,W,S,U)=>{const R=srnd(31);g.fillStyle=vgrad(g,S*.56,S*.95,[[0,'#24352a'],[1,'#0a130e']]);shape(g,g.fillStyle,hillY);
  nuraghe(g,W*.58,S*.6,S*.3,{la:-.75,mort:'#1b1812',ground:g.fillStyle});
  for(const h of S1.huts)hut(g,W*h[0],S*h[1],h[2]*U,{seed:(h[0]*100|0)+7,la:-.75});
  tufts(g,-IV.mx,W+IV.mx,x=>hillY(x)+U*2,170,U*1.6,'rgba(8,14,10,.8)',R,S*.25);tint(g.canvas,'#0a1838',.5);});}
function s1Near(){return layer((g,W,S,U)=>{const R=srnd(41),mx=IV.mx;g.fillStyle='#04060b';g.beginPath();g.moveTo(W*.34,S+IV.my);g.lineTo(W*.42,S*.9);g.quadraticCurveTo(W*.5,S*.83,W*.6,S*.81);
  g.quadraticCurveTo(W*.74,S*.785,W*.86,S*.79);g.quadraticCurveTo(W*.96,S*.775,W+mx,S*.76);g.lineTo(W+mx,S+IV.my);g.closePath();g.fill();
  g.strokeStyle='rgba(120,140,190,.5)';g.lineWidth=1.3;g.beginPath();g.moveTo(W*.42,S*.9);g.quadraticCurveTo(W*.5,S*.83,W*.6,S*.81);g.quadraticCurveTo(W*.74,S*.785,W*.86,S*.79);g.stroke();
  g.fillStyle='#03050a';g.beginPath();g.moveTo(-mx,S+IV.my);g.lineTo(-mx,S*.9);g.quadraticCurveTo(W*.15,S*.87,W*.42,S*.94);g.lineTo(W*.42,S+IV.my);g.closePath();g.fill();
  tufts(g,-mx,W*.4,x=>S*.89+x/W*S*.06,70,U*3,'#03050a',R,U*2);tufts(g,W*.45,W+mx,x=>S*.79,50,U*2.4,'#04060b',R,U);});}
function flames(x,y,h,t){ix.fillStyle='#ff7a1e';ix.beginPath();for(let j=-1;j<=1;j++){const hh=h*(1-.3*Math.abs(j))*(.85+.25*Math.sin(t*17+j*2)),bx=x+j*h*.35;
  ix.moveTo(bx-h*.25,y);ix.quadraticCurveTo(bx+Math.sin(t*11+j)*h*.15,y-hh*.6,bx+Math.sin(t*9+j)*h*.2,y-hh);ix.quadraticCurveTo(bx+h*.1,y-hh*.4,bx+h*.25,y);}ix.fill();
  ix.fillStyle='#ffe09a';ix.beginPath();ix.ellipse(x,y-h*.2,h*.22,h*.3,0,0,TAU);ix.fill();}
function s1Draw(lt,dt,L){const W=IV.W,S=IV.SH,U=IV.U,u=lt/10;IV.cx=W*(.05-.1*iease(u));IV.z=1+.07*u;
  blit(L[0],0);blit(L[1],.15);blit(L[2],.45);
  icam(.45);ix.globalCompositeOperation='lighter';
  for(let i=0;i<S1.fires.length;i++){const f=S1.fires[i],x=W*f[0],y=S*f[1],fl=.8+.14*Math.sin(lt*13+i*2.1)+.08*Math.sin(lt*31+i),r=U*13*fl;
    ix.globalAlpha=.5;ix.drawImage(soft('255,120,40'),x-r,y-r*.8,2*r,1.6*r);ix.globalAlpha=1;flames(x,y,U*1.6*fl,lt+i);
    if(Math.random()<dt*9)pAdd(0,x+(Math.random()-.5)*U,y-U*1.5,(Math.random()-.5)*U*3,-U*(6+Math.random()*6),1.6+Math.random(),U*.35,.45);
    if(Math.random()<dt*3)pAdd(1,x,y-U*2.5,U*(.8+Math.random()),-U*(3+Math.random()*2),3.5,U*1.5,.45);}
  ix.globalCompositeOperation='source-over';pDraw(.45);
  blit(L[3],1);icam(1);S1.war.cape=lt*2.4;S1.war.t=lt;figRim(ix,W*.8,S*.795,S*.2,-1,S1.war,'#8ea4d6',-1.3,-.7);
  itext('Sardegna, 215 a.C.',lt,1.2,8.8,S*.09,1);}

/* ---------- 2. le navi ---------- */
const S2={ships:[[.8,.487,.13,0,0],[.25,.49,.1,.4,0],[.66,.535,.3,1.2,.4],[1.1,.61,.85,2.2,.9]]};
function ship(g,ph){g.lineJoin='round';g.strokeStyle='#1c0b07';g.lineWidth=.9;g.beginPath();for(let i=0;i<13;i++){const x=-34+i*5.6,a=Math.sin(ph*TAU+i*.15);g.moveTo(x,-5);g.lineTo(x-6+a*5,9);}g.stroke();
  g.fillStyle='#2a120b';g.beginPath();g.moveTo(-58,1.5);g.lineTo(-47,-1);g.quadraticCurveTo(-48,-9,-44,-12);g.lineTo(-40,-8);g.lineTo(38,-8);g.quadraticCurveTo(48,-12,50,-24);g.quadraticCurveTo(51,-31,45,-31);
  g.quadraticCurveTo(48,-27,45,-17);g.quadraticCurveTo(42,-4,32,4);g.quadraticCurveTo(-10,6,-44,3);g.closePath();g.fill();
  g.strokeStyle='#7a3a1c';g.lineWidth=1.2;g.beginPath();g.moveTo(-44,-3);g.lineTo(36,-3);g.stroke();g.fillStyle='#a07a3a';g.beginPath();g.moveTo(-58,1.5);g.lineTo(-49,-1);g.lineTo(-49,3.2);g.closePath();g.fill();
  g.strokeStyle='#1c0b07';g.lineWidth=1.6;g.beginPath();g.moveTo(0,-8);g.lineTo(0,-62);g.moveTo(-24,-58);g.lineTo(24,-58);g.stroke();
  const sg=g.createLinearGradient(-22,0,22,0);sg.addColorStop(0,'#f6c88a');sg.addColorStop(1,'#b0683a');g.fillStyle=sg;
  g.beginPath();g.moveTo(-22,-57);g.lineTo(22,-57);g.quadraticCurveTo(26,-40,20,-24);g.lineTo(-20,-24);g.quadraticCurveTo(-17,-40,-22,-57);g.fill();
  g.fillStyle='rgba(140,30,20,.75)';g.fillRect(-10,-57,5,33);g.fillRect(5,-57,5,33);
  g.strokeStyle='rgba(30,12,8,.6)';g.lineWidth=.5;g.beginPath();g.moveTo(0,-62);g.lineTo(-46,-12);g.moveTo(0,-62);g.lineTo(44,-14);g.stroke();}
function mkShips(){const Lb=IV.W*.85,w=Lb*1.25,h=Lb*.8,d=IV.d,out=[];for(let f=0;f<4;f++){const c=mkCanvas(w*d,h*d),g=c.getContext('2d');g.setTransform(d*Lb/100,0,0,d*Lb/100,w*.5*d,h*.82*d);ship(g,f/4);
  c.ax=w*.5;c.ay=h*.82;c.cw=w;c.ch=h;c.L=Lb;out.push(c);}return out;}
const s2by=x=>IV.SH*.8+IV.U*1.5*Math.sin(x/IV.W*5+1);
function s2Sky(){return layer((g,W,S,U)=>{const R=srnd(21);sky(g,[[0,'#14060d'],[.25,'#3d0d16'],[.42,'#9a2a1a'],[.49,'#e2642a'],[.52,'#ffb456'],[.56,'#7a2014'],[1,'#1a0605']]);
  glow(g,W*.55,S*.49,U*45,'255,140,60',.5);g.fillStyle='#ffd88a';g.beginPath();g.arc(W*.55,S*.49,U*8,Math.PI,0);g.fill();
  for(let i=0;i<9;i++){const x=-IV.mx+R()*(W+2*IV.mx),y=S*(.06+R()*.32),rx=W*(.12+R()*.22),ry=U*(.5+R()*1.1);g.fillStyle='rgba(70,12,24,.5)';g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();
    g.fillStyle='rgba(255,140,80,.22)';g.beginPath();g.ellipse(x,y+ry*.5,rx*.8,ry*.35,0,0,TAU);g.fill();}});}
function s2Sea(){return layer((g,W,S,U)=>{const hz=S*.49,R=srnd(12);g.fillStyle=vgrad(g,hz,S+IV.my,[[0,'#a8381c'],[.15,'#5a1810'],[.6,'#1e0806'],[1,'#0a0304']]);g.fillRect(-IV.mx,hz,W+2*IV.mx,S-hz+IV.my);
  g.fillStyle='#ffc56a';for(let i=0;i<70;i++){const f=i/70,w=U*(1+R()*4)*(1-f*.5);g.globalAlpha=.75*(1-f)+.05;g.fillRect(W*.55-w/2+(R()-.5)*U*(2+f*12),hz+1+f*f*S*.4,w,1+f*1.5);}
  g.globalAlpha=1;g.strokeStyle='rgba(255,170,110,.12)';g.lineWidth=1;g.beginPath();for(let i=0;i<120;i++){const y=hz+4+R()*R()*S*.5,x=-IV.mx+R()*(W+2*IV.mx),w=U*(1+R()*3)*(1+(y-hz)/S*3);g.moveTo(x,y);g.lineTo(x+w,y);}g.stroke();});}
function s2Beach(){return layer((g,W,S,U)=>{const R=srnd(13);g.fillStyle=vgrad(g,S*.78,S+IV.my,[[0,'#6a3018'],[.15,'#3a180c'],[1,'#120604']]);shape(g,g.fillStyle,s2by);
  g.strokeStyle='rgba(255,170,100,.35)';g.lineWidth=1.4;g.beginPath();for(let x=-IV.mx;x<=W+IV.mx;x+=4)g.lineTo(x,s2by(x)+1);g.stroke();
  g.fillStyle='rgba(10,4,2,.6)';for(let i=0;i<40;i++){g.beginPath();g.ellipse(-IV.mx+R()*(W+2*IV.mx),S*(.83+R()*.17),U*(.3+R()*.9),U*(.15+R()*.4),0,0,TAU);g.fill();}});}
function s2Draw(lt,dt,L){const W=IV.W,S=IV.SH,U=IV.U,u=lt/8;IV.z=1+.06*u;IV.cx=W*.03*u;blit(L[0],0);blit(L[1],.12);
  const SP=L[3];for(let i=0;i<S2.ships.length;i++){const s=S2.ships[i],a=Math.min(1,(lt-s[3])/1.6);if(a<=0)continue;icam(s[4]*.6+.12);ix.globalAlpha=a;
    const len=W*s[2]*(1+.15*u),x=W*s[0]-W*(.02+s[2]*.07)*lt,y=S*s[1]+Math.sin(lt*1.7+i)*U*s[2],c=SP[((lt*1.4+i*.3)%1*4)|0];
    ix.fillStyle='rgba(20,5,3,.55)';ix.fillRect(x-len*.45,y+len*.025,len*.85,len*.012+.6);drawSpr(c,x,y,len/c.L);}
  ix.globalAlpha=1;blit(L[2],1);
  icam(1);ix.strokeStyle='rgba(255,220,180,.5)';ix.lineWidth=1.2;for(let k=0;k<2;k++){const ph=(lt*.33+k*.5)%1;ix.globalAlpha=1-ph;ix.beginPath();for(let x=-IV.mx;x<=W+IV.mx;x+=8)ix.lineTo(x,s2by(x)-U*2.4*(1-ph)+Math.sin(x*.05+k)*U*.3);ix.stroke();}ix.globalAlpha=1;
  if(lt>3){const SPR=IV.spr;for(let r=0;r<3;r++){const p=.75+r*.12,hs=S*(.13+r*.05),y=S*(.845+r*.055);icam(p);
    for(let i=0;i<7;i++){const x=W*1.12+i*hs*.42+r*hs*.2-(lt-3)*W*.09;if(x<-IV.mx-hs||x>W+IV.mx+hs)continue;const fr=SPR.walk[((lt*2.2+i*.37+r*.21)%1*4)|0];drawSpr(fr,x,y,hs/fr.hs);}}}}

/* ---------- 3. il richiamo ---------- */
const S3={str:[[.02,.5,.38,.66,.12,.62,.45],[.98,.515,.62,.67,.86,.63,.45],[.28,.555,.45,.7,.28,.66,.7],[.8,.57,.56,.72,.72,.67,.7],[.52,.6,.5,.77,.58,.7,1]],
  amsi:{helm:'capo',wpn:'rest',cape:0,capeL:1.3,col:'#120a0a'},iosto:{helm:'corna',shield:'tondo',wpn:'rest',cape:0,col:'#140b0a'}};
function s3Sky(){return layer((g,W,S,U)=>{sky(g,[[0,'#1a0f2c'],[.3,'#4a2440'],[.48,'#a8482e'],[.56,'#e88a3c'],[.62,'#f7c070'],[1,'#f7c070']]);glow(g,W*.62,S*.55,U*42,'255,196,120',.6);
  g.strokeStyle='rgba(255,190,140,.22)';g.lineWidth=1.2;const R=srnd(33);g.beginPath();for(let i=0;i<14;i++){const x=-IV.mx+R()*(W+2*IV.mx),y=S*(.08+R()*.35);g.moveTo(x,y);g.lineTo(x+W*(.1+R()*.25),y+R()*2);}g.stroke();});}
function s3Far(){return layer(g=>{const S=IV.SH,U=IV.U;ridge(g,S*.5,U*4,1.3,'#9a5a62',1.2);ridge(g,S*.555,U*5,2.7,'#7a4252',1);ridge(g,S*.615,U*6,4.1,'#5a2e40',.9);});}
function s3Mid(){return layer(g=>{const S=IV.SH,U=IV.U,R=srnd(34);ridge(g,S*.68,U*7,5.3,'#3c1e2a',.8);ridge(g,S*.77,U*5,6.6,'#2a141c',.7);tufts(g,-IV.mx,IV.W+IV.mx,x=>ridgeY(x,S*.77,U*5,6.6,.7),140,U*1.4,'#1c0c12',R,S*.2);});}
function s3Near(){return layer((g,W,S,U)=>{wall(g,-IV.mx,S*1.1,W+IV.mx,S*1.1,S*.38,{seed:71,lit:.6,k:.75,mort:'#160e0a',hl:.5});
  g.strokeStyle='rgba(255,196,120,.75)';g.lineWidth=1.6;g.beginPath();g.moveTo(-IV.mx,S*.72);g.lineTo(W+IV.mx,S*.72);g.stroke();});}
function marks(a,b,lt,p){const W=IV.W,S=IV.SH,U=IV.U;icam(p);ix.fillStyle='#2a1220';for(let s=a;s<b;s++){const q=S3.str[s],d=q[6],n=26;
  for(let i=0;i<n;i++){const u=(lt*.05*(1+i%3*.15)+i/n)%1,v=1-u,x=W*(v*v*q[0]+2*v*u*q[4]+u*u*q[2])+Math.sin(i*7.3)*U*1.2*d,y=S*(v*v*q[1]+2*v*u*q[5]+u*u*q[3]),h=U*1.3*d*(.8+.4*u);
    ix.fillRect(x-h*.18,y-h,h*.36,h);ix.fillRect(x-h*.15,y-h*1.28,h*.3,h*.3);ix.fillRect(x+h*.3,y-h*1.7,h*.09,h*1.5);}}}
function s3Draw(lt,dt,L){const W=IV.W,S=IV.SH,u=lt/10;IV.cy=S*(.03-.05*iease(u));IV.z=1.05-.05*u;IV.cx=-W*.02*u;
  blit(L[0],0);blit(L[1],.12);marks(0,2,lt,.12);blit(L[2],.4);marks(2,5,lt,.4);
  if(Math.random()<dt*5){const q=S3.str[2+(Math.random()*3|0)];pAdd(2,W*q[2]+(Math.random()-.5)*W*.08,S*q[3],IV.U*2,-IV.U,2.2,IV.U*2,.4);}pDraw(.4);
  icam(1);const A=S3.amsi,I=S3.iosto;A.cape=lt*3.1;A.t=lt;A.raise=iease((lt-4)/.9);I.t=lt+1.7;figRim(ix,W*.36,S*.86,S*.44,1,A,'#ffd08a',1.2,-1);
  I.cape=lt*3.3+1;figRim(ix,W*.72,S*.88,S*.39,1,I,'#ffd08a',1.2,-1);blit(L[3],1);
  itext('Amsicora chiama i sardi alla rivolta.',lt,2.6,9.2,S*.16,1);}

/* ---------- 4. la battaglia ---------- */
const S4={init:0,rom:[],sar:[],near:[],ii:0,stones:0};
const s4slow=lt=>lt>5&&lt<7?.25:1,s4warp=t=>t<5?t:t<7?5+(t-5)*.25:t-1.5,IMP=[5,5.6,6.1,6.7,7.6,8.5,9.3,10.1,11,11.8];
function s4Sky(){return layer((g,W,S,U)=>{const R=srnd(43);sky(g,[[0,'#240a08'],[.28,'#6a1e12'],[.44,'#c4562a'],[.53,'#f09a48'],[.58,'#f3b05c'],[1,'#f3b05c']]);
  glow(g,W*.5,S*.4,U*55,'255,200,120',.55);g.fillStyle='rgba(255,226,170,.92)';g.beginPath();g.arc(W*.5,S*.4,U*9,0,TAU);g.fill();
  for(let i=0;i<8;i++){g.fillStyle='rgba(120,50,25,.16)';g.beginPath();g.ellipse(-IV.mx+R()*(W+2*IV.mx),S*(.2+R()*.35),W*(.2+R()*.3),U*(1+R()*2),0,0,TAU);g.fill();}});}
function s4Far(){return layer((g,W,S,U)=>{const R=srnd(44);ridge(g,S*.45,U*4,2.2,'#8a4428',1.1);ridge(g,S*.495,U*3,3.5,'#6a321e',.9);
  for(let i=0;i<560;i++){const x=-IV.mx+R()*(W+2*IV.mx),rom=x>W*.55,yy=S*(.508+R()*.022),h=U*(.45+R()*.6);g.fillStyle=rom&&R()<.6?'#6a1a10':'#3a160c';g.fillRect(x,yy-h,U*.42,h);
    if(R()<.5){g.fillStyle='rgba(40,16,10,.8)';g.fillRect(x+U*.12,yy-h*2.3,U*.12,h*1.4);}}});}
function s4Ground(){return layer((g,W,S,U)=>{const R=srnd(45);g.fillStyle=vgrad(g,S*.52,S+IV.my,[[0,'#7a3c20'],[.3,'#4a2214'],[1,'#1a0a06']]);shape(g,g.fillStyle,x=>S*.532+U*.8*Math.sin(x/W*6),6);
  tufts(g,-IV.mx,W+IV.mx,()=>S*.55,280,U*1.2,'rgba(40,16,8,.55)',R,S*.37);});}
function s4Init(){const R=srnd(46);S4.rom.length=S4.sar.length=S4.near.length=0;S4.ii=0;
  for(let r=0;r<3;r++){for(let i=0;i<11;i++)S4.rom.push([r,.6+i*.075+r*.03,R()*6]);
    for(let i=0;i<12;i++)S4.sar.push([r,-(.1+i*.11+R()*.05)-r*.05,.15+R()*.04,.54+R()*.03-r*.01,R(),R()<.3]);}
  const A={helm:'corna',shield:'tondo',wpn:'fwd',col:'#150a06',run:0};for(const st of[.4,1.6,2.8,4.1,7.6,9.1,10.6])S4.near.push([st,{...A}]);S4.init=1;}
function s4Draw(lt,dt,L){const W=IV.W,S=IV.SH,U=IV.U;if(!S4.init)s4Init();const a=s4warp(lt),SPR=IV.spr,slow=s4slow(lt);
  IV.cx=W*(-.05+.09*iease(lt/6));IV.z=1.03+.1*iease((lt-4.3)/.8)*(1-iease((lt-6.8)/1.2));
  while(S4.ii<IMP.length&&a>=IMP[S4.ii]){const big=!S4.ii;IV.shake=U*(big?3.2:1.6);if(big)IV.flash=.35;iaImpact(big);
    for(let j=0;j<(big?14:6);j++)pAdd(2,W*(.5+Math.random()*.12),S*(.58+Math.random()*.06),U*(Math.random()-.5)*8,-U*(2+Math.random()*4),2+Math.random()*1.5,U*(2.5+Math.random()*3),.5);S4.ii++;}
  if(lt>5&&lt<5.1&&IA.lp)IA.lp.frequency.setTargetAtTime(520,AC.currentTime,.06);if(lt>7&&lt<7.15&&IA.lp)IA.lp.frequency.setTargetAtTime(16000,AC.currentTime,.3);
  IV.sx=(Math.random()-.5)*2*IV.shake;IV.sy=(Math.random()-.5)*2*IV.shake;IV.shake*=Math.exp(-7*dt);
  blit(L[0],0);blit(L[1],.15);blit(L[2],.5);
  // frombole: pietre che piovono sui romani
  for(let q=0;q<2;q++)if(lt>.8&&lt<12.5&&Math.random()<dt*slow*14)pAdd(3,-IV.mx+Math.random()*W*.35,S*(.42+Math.random()*.1),W*(.5+Math.random()*.3),-S*(.42+Math.random()*.18),3,U*.75,.5);
  if(a>5&&Math.random()<dt*slow*16)pAdd(2,W*(.48+Math.random()*.16),S*(.59+Math.random()*.05),U*(Math.random()-.5)*5,-U*2.5,2.6,U*(2+Math.random()*2.5),.5);
  for(let r=0;r<3;r++){const p=.42+r*.05,y=S*(.585+r*.035),hs=S*(.1+r*.025);icam(p);
    for(const m of S4.rom){if(m[0]!==r)continue;const x=W*m[1]+(a>5?Math.sin(a*5+m[2])*U*.6-U*1.2:0),fr=SPR.wall[a>5&&(a*1.8+m[2])%2>1.6?1:0];drawSpr(fr,x,y+Math.sin(a*2+m[2])*.5,hs/fr.hs);}
    for(const s of S4.sar){if(s[0]!==r)continue;let x=W*(s[1]+s[2]*a);const cl=W*s[3],at=x>=cl;if(at)x=cl+Math.sin(a*4+s[4]*9)*U*1.5;
      const set=s[5]?SPR.run2:SPR.run,fr=set[((at?a*.9:a*1.7)+s[4])%1*8|0];if(x>-IV.mx-hs)drawSpr(fr,x,y,hs/fr.hs);}}
  pDraw(.5);
  icam(1);for(const n of S4.near){const x=-W*.3+W*.55*(a-n[0]);if(x<-W*.4||x>W*1.4)continue;n[1].run=(a*1.5+n[0])%1;figRim(ix,x,S*(.97+n[0]%1*.04),S*(.32+n[0]%.7*.06),1,n[1],'#ffcf8a',0,-1.8);}
  if(Math.random()<dt*slow*3)pAdd(3,-IV.mx,S*(.4+Math.random()*.2),W*1.2,-S*.3,1.6,U*1.3,1);pDraw(1);
  if(IV.flash>.01){ix.setTransform(IV.d,0,0,IV.d,0,0);ix.globalAlpha=IV.flash;ix.fillStyle='#fff4dc';ix.fillRect(0,0,IV.W,IV.H);ix.globalAlpha=1;IV.flash*=Math.exp(-5*dt);}}

/* ---------- 5. la caduta ---------- */
const S5={io:{helm:'corna',shield:'tondo',wpn:'rest',col:'#05070c',shc:'#0a0d16'},am:{helm:'capo',wpn:'rest',cape:0,capeL:2,col:'#04060a'},dust:0};
function s5Sky(){return layer((g,W,S,U)=>{sky(g,[[0,'#04060c'],[.35,'#0e1526'],[.6,'#25304a'],[.68,'#36425e'],[1,'#0a0d15']]);stars(g,90,5,S*.45);
  const mx=W*.66,my=S*.27,r=U*12;glow(g,mx,my,r*5,'200,215,240',.35);g.fillStyle='#e9edf3';g.beginPath();g.arc(mx,my,r,0,TAU);g.fill();
  g.fillStyle='rgba(150,160,180,.28)';for(const c of[[-.3,-.2,.25],[.25,.1,.2],[-.05,.35,.15],[.35,-.35,.12],[-.45,.25,.1]]){g.beginPath();g.arc(mx+c[0]*r,my+c[1]*r,c[2]*r,0,TAU);g.fill();}});}
function s5Far(){return layer(g=>{const S=IV.SH,U=IV.U;ridge(g,S*.6,U*3.5,7.1,'#121a2a',1);ridge(g,S*.645,U*2.5,8.3,'#0c1220',.8);});}
function s5MidA(){return layer((g,W,S,U)=>{const R=srnd(55),my=x=>S*.6+S*.12*Math.pow(Math.abs(x-W*.62)/W,1.3);shape(g,'#070a12',my);
  g.strokeStyle='rgba(190,205,235,.5)';g.lineWidth=1.2;g.beginPath();for(let x=W*.35;x<=W*.9;x+=4)g.lineTo(x,my(x));g.stroke();
  g.strokeStyle='#070a12';g.lineWidth=1.6;g.beginPath();for(let i=0;i<14;i++){const x=-IV.mx+R()*(W+2*IV.mx),y=my(x)+R()*S*.2,a=(R()-.5)*.8,l=U*(5+R()*6);g.moveTo(x,y);g.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l);}g.stroke();
  g.fillStyle='#070a12';for(let i=0;i<6;i++){g.beginPath();g.ellipse(-IV.mx+R()*(W+2*IV.mx),S*(.75+R()*.2),U*2.5,U*1,R(),0,TAU);g.fill();}});}
function s5MidB(){return layer((g,W,S,U)=>{shape(g,'#121826',x=>S*.66+S*.05*Math.pow(Math.abs(x-W*.47)/W,1.2)*3);nuraghe(g,W*.47,S*.665,S*.27,{la:.8,mort:'#14161c',ground:'#121826',grass:'#0c101a'});tint(g.canvas,'#0c1424',.6);});}
function s5Near(){return layer((g,W,S,U)=>{const R=srnd(57);shape(g,'#04060a',x=>S*.9+U*1.2*Math.sin(x/W*4));tufts(g,-IV.mx,W+IV.mx,x=>S*.9+U*1.2*Math.sin(x/W*4),120,U*3,'#04060a',R,U);});}
function s5Draw(lt,dt,L){const W=IV.W,S=IV.SH,U=IV.U;IV.z=1+.04*lt/8;blit(L[0],0);blit(L[1],.12);const b=iease((lt-3.1)/.9);
  if(b<1){blit(L[2],.4,1-b);const f=iease((lt-1)/1.8),sw=lt<1?Math.sin(lt*4)*.06:0;icam(.4);ix.globalAlpha=1-b;ix.save();ix.translate(W*.62,S*.6);ix.rotate(sw-f*1.48);
    figRim(ix,0,0,S*.3,1,S5.io,'#cfd8ea',-1,-1);ix.restore();ix.globalAlpha=1;
    if(f>.95&&!S5.dust){S5.dust=1;for(let j=0;j<8;j++)pAdd(2,W*.62-S*.2+Math.random()*S*.1,S*.6,U*(Math.random()-.5)*4,-U*2,2.5,U*2,.4);}}
  if(b>0)blit(L[3],.4,b);pDraw(.4);
  if(Math.random()<dt*8)pAdd(4,-IV.mx,S*(.4+Math.random()*.55),W*(.45+Math.random()*.3),U*(Math.random()-.5),3,U*(1+Math.random()),.7);pDraw(.7);
  if(b>0){blit(L[4],1,b);icam(1);ix.globalAlpha=b;S5.am.cape=lt*3.6;S5.am.t=lt;figRim(ix,W*.3,S*.95,S*.38,1,S5.am,'#c9d3e8',1.2,-1);ix.globalAlpha=1;}
  itext('Perse la guerra. Non si arrese mai.',lt,4.2,7.8,S*.13,1);}

/* ---------- 6. i secoli ---------- */
const S6R=[0,.42,.78,1],S6H=[0,.55,.85,1];
function s6Sky(){return layer((g,W,S,U)=>{sky(g,[[0,'#3a6ab0'],[.45,'#8ab4dc'],[.55,'#d6e4ea'],[1,'#d6e4ea']]);g.fillStyle='rgba(255,255,255,.35)';const R=srnd(62);
  for(let i=0;i<7;i++){g.beginPath();g.ellipse(-IV.mx+R()*(W+2*IV.mx),S*(.08+R()*.25),W*(.08+R()*.12),U*(1+R()*1.5),0,0,TAU);g.fill();}});}
function s6Far(road){return layer((g,W,S,U)=>{const hz=S*.5;g.fillStyle=vgrad(g,hz,S,[[0,'#4a7aa6'],[1,'#2a4a6a']]);g.fillRect(-IV.mx,hz,W+2*IV.mx,S-hz+IV.my);
  const cy=x=>hz+1-iease((x-W*.36)/(W*.25))*(U*5+U*2.2*Math.sin(x/W*7+1)+U*1.4*Math.sin(x/W*17));g.fillStyle='#7a8a5a';g.beginPath();g.moveTo(W*.36,hz+1);for(let x=W*.36;x<=W+IV.mx+4;x+=4)g.lineTo(x,cy(x));g.lineTo(W+IV.mx,hz+1);g.closePath();g.fill();
  if(road){g.strokeStyle='#4c4c50';g.lineWidth=U*.8;g.beginPath();for(let x=W*.4;x<=W+IV.mx;x+=6)g.lineTo(x,(cy(x)+hz)/2+U*.4*Math.sin(x/W*9));g.stroke();
    g.strokeStyle='#e8e4d0';g.lineWidth=U*.14;g.setLineDash([U*.6,U*.9]);g.stroke();g.setLineDash([]);
    g.strokeStyle='#3a3a3a';g.lineWidth=.8;g.beginPath();for(let x=W*.48;x<W+IV.mx;x+=W*.11){const y=(cy(x)+hz)/2;g.moveTo(x,y-U*.6);g.lineTo(x,y-U*3);}g.stroke();}});}
function s6Mid(i){return layer((g,W,S,U)=>{const R=srnd(61+i),r=S6R[i];g.fillStyle=vgrad(g,S*.56,S*.95,[[0,i>1?'#7a8a44':'#6a8a3e'],[1,'#3a4e24']]);shape(g,g.fillStyle,hillY);
  nuraghe(g,W*.58,S*.6,S*.3,{la:-.75,ruin:r,lich:r*.5,mort:'#3a3226',ground:g.fillStyle,grass:i>1?'rgba(130,130,50,.9)':'rgba(50,80,34,.9)'});if(r>0)boulders(g,W*.58,S*.6,S*.3,(r*30)|0,R);
  for(const h of S1.huts)hut(g,W*h[0],S*h[1],h[2]*U,{seed:(h[0]*100|0)+7,la:-.75,ruin:S6H[i]});
  tufts(g,-IV.mx,W+IV.mx,x=>hillY(x)+U,140+i*170,U*(1.4+i*.4),i>1?'rgba(150,150,60,.7)':'rgba(60,90,40,.7)',R,S*.3);
  if(i===3){g.fillStyle='#3e5a2a';for(let j=0;j<9;j++){const x=-IV.mx+R()*(W+2*IV.mx),y=hillY(x)+S*(.03+R()*.15);g.beginPath();g.ellipse(x,y-U*1.5,U*(2+R()*2),U*(1.4+R()),0,0,TAU);g.fill();}}});}
function s6Draw(lt,dt,L){const W=IV.W,S=IV.SH,U=IV.U,ph=.069*(16*lt-lt*lt),cyc=ph%1,day=Math.max(0,Math.min(1,Math.sin(cyc*TAU)*2+.5));IV.z=1.04;IV.cx=-W*.01*lt;
  blit(L[0],0);if(cyc<.5){icam(0);const sx=-W*.1+W*1.2*(cyc/.5),sy=S*.5-S*.38*Math.sin(cyc/.5*Math.PI),r=U*14;ix.globalCompositeOperation='lighter';ix.drawImage(soft('255,225,160'),sx-r,sy-r,2*r,2*r);ix.globalCompositeOperation='source-over';}
  const st=iease((lt-.5)/6.6)*3,i=Math.min(2,st|0),f=st-i;blit(L[1],.15);const ra=Math.min(1,Math.max(0,st-1.6));if(ra>0)blit(L[2],.15,ra);
  blit(L[3+i],.45);if(f>0)blit(L[4+i],.45,f);
  ix.setTransform(IV.d,0,0,IV.d,0,0);const na=.62*(1-day);if(na>.01){ix.globalAlpha=na;ix.fillStyle='#080e26';ix.fillRect(0,0,IV.W,IV.H);}
  ix.globalAlpha=.1*(.5+.5*Math.sin(lt*2.9));ix.fillStyle='#c8a040';ix.fillRect(0,0,IV.W,IV.H);ix.globalAlpha=1;
  const y=Math.round(-215+2241*iease(lt/7.3));itext(lt>7.3?'oggi':y<0?(-y)+' a.C.':y+' d.C.',lt,.3,7.9,S*.9,0);}

/* ---------- 7. Othieri, oggi ---------- */
const S7={ty:0,rect:null};
function s7Sky(dawn){return layer((g,W,S)=>{if(!dawn){sky(g,[[0,'#02030a'],[.4,'#0a1230'],[.6,'#1a1f44'],[1,'#120f22']]);stars(g,160,9,S*.55);}
  else sky(g,[[0,'#1a0e24'],[.25,'#4a1e30'],[.42,'#b8462a'],[.52,'#f08a3a'],[.58,'#ffc070'],[1,'#ffc070']]);});}
function s7Far(){return layer(g=>{const S=IV.SH,U=IV.U;ridge(g,S*.5,U*4,9.2,'#3a2434',.9);ridge(g,S*.545,U*3.5,10.4,'#2a1a28',1.1);});}
function belltower(g,x,yb,w,h,col,dark,lit){g.fillStyle=col;g.fillRect(x-w/2,yb-h,w,h);g.fillStyle=dark;for(const dx of[-.22,.22]){g.beginPath();g.moveTo(x+dx*w-w*.13,yb-h*.72);g.lineTo(x+dx*w-w*.13,yb-h*.84);g.arc(x+dx*w,yb-h*.84,w*.13,Math.PI,0);g.lineTo(x+dx*w+w*.13,yb-h*.72);g.fill();}
  g.fillStyle=col;g.fillRect(x-w*.6,yb-h*.7,w*1.2,h*.025);g.fillRect(x-w*.6,yb-h*1.0,w*1.2,h*.03);g.beginPath();g.moveTo(x-w*.45,yb-h);g.quadraticCurveTo(x-w*.4,yb-h*1.2,x,yb-h*1.26);g.quadraticCurveTo(x+w*.4,yb-h*1.2,x+w*.45,yb-h);g.fill();
  g.strokeStyle=col;g.lineWidth=1;g.beginPath();g.moveTo(x,yb-h*1.26);g.lineTo(x,yb-h*1.36);g.moveTo(x-w*.12,yb-h*1.32);g.lineTo(x+w*.12,yb-h*1.32);g.stroke();
  if(lit){g.strokeStyle=lit;g.beginPath();g.moveTo(x-w/2,yb-h);g.lineTo(x-w/2,yb);g.stroke();}}
function s7Town(dawn){return layer((g,W,S,U)=>{const R=srnd(71),hill=x=>S*.6-S*.05*Math.exp(-Math.pow((x-W*.22)/(W*.3),2))-S*.035*Math.exp(-Math.pow((x-W*.82)/(W*.28),2));
  shape(g,dawn?'#3a2420':'#11132a',hill);
  const pal=dawn?[[196,150,110],[214,176,130],[180,120,90],[220,196,160],[170,140,120]]:[[60,66,96],[70,74,104],[54,58,86],[76,80,110]],roofC=dawn?'#6a3020':'#25223a',haze=dawn?[200,110,70]:[30,34,66];
  for(let r=0;r<14;r++){const f=Math.min(1,r/10),hs=U*(1.2+f*2.2);let x=-IV.mx+R()*hs;
    if(r===3){belltower(g,W*.36,hill(W*.36)+3*S*.016,U*3,U*15,dawn?'#5a3a2e':'#262a48',dawn?'#1a0e0a':'#0a0b18',dawn?'rgba(255,190,110,.6)':null);
      const dx=W*.6,dy=hill(dx)+3*S*.016;g.fillStyle=dawn?'#5e4032':'#2a2c4a';g.fillRect(dx-U*3,dy-U*6,U*6,U*6);g.beginPath();g.ellipse(dx,dy-U*6,U*3,U*3.2,0,Math.PI,0);g.fill();g.fillRect(dx-U*.5,dy-U*10.5,U,U*1.6);}
    if(r===6)belltower(g,W*.76,hill(W*.76)+6*S*.016,U*3.4,U*18,dawn?'#62402e':'#2a2e4c',dawn?'#1a0e0a':'#0a0b18',dawn?'rgba(255,190,110,.6)':null);
    while(x<W+IV.mx){const w=hs*(1.1+R()*1.4),h=hs*(.8+R()*1.1),yb=hill(x+w/2)+r*S*.016+hs*.3;if(R()<.08){g.fillStyle=dawn?'#2a2a18':'#0c1018';g.beginPath();g.arc(x+w/2,yb-hs*.6,hs*.7,0,TAU);g.fill();x+=w;continue;}
      const c=pal[R()*pal.length|0],k=(dawn?.62:.9)*(.85+R()*.2),hz=(1-f)*.45;g.fillStyle=`rgb(${(c[0]*k*(1-hz)+haze[0]*hz)|0},${(c[1]*k*(1-hz)+haze[1]*hz)|0},${(c[2]*k*(1-hz)+haze[2]*hz)|0})`;g.fillRect(x,yb-h,w,h);
      if(R()<.6){g.fillStyle=roofC;g.beginPath();g.moveTo(x-hs*.08,yb-h);g.lineTo(x+w*.5,yb-h-hs*.35);g.lineTo(x+w+hs*.08,yb-h);g.fill();if(dawn){g.strokeStyle='rgba(255,180,110,.55)';g.lineWidth=.8;g.beginPath();g.moveTo(x,yb-h);g.lineTo(x+w*.5,yb-h-hs*.35);g.stroke();}}
      const wl=dawn?.08:.38;for(let wy=yb-h+hs*.25;wy<yb-hs*.3;wy+=hs*.42)for(let wx=x+hs*.2;wx<x+w-hs*.25;wx+=hs*.45){const on=R()<wl;g.fillStyle=on?'#ffd27a':'rgba(10,8,12,.45)';g.fillRect(wx,wy,hs*.16,hs*.2);}
      x+=w+R()*hs*.25;}}});}
function s7Near(){return layer((g,W,S,U)=>{const R=srnd(73);shape(g,'#140c10',x=>S*.78+U*2*Math.sin(x/W*3+.5)+U*.6*Math.sin(x/W*13));
  tower(g,W*.04,S*.98,U*26,U*19,S*.36,{seed:91,ruin:1,drop:.2,jag:2.6,lich:.45,la:.6,k:.5,mort:'#120a08',hl:.7});boulders(g,W*.3,S*.86,S*.2,9,R);
  tufts(g,-IV.mx,W+IV.mx,x=>S*.78+U*2*Math.sin(x/W*3+.5),150,U*2.6,'#0c0608',R,S*.15);
  g.strokeStyle='rgba(255,170,100,.45)';g.lineWidth=1.2;g.beginPath();for(let x=W*.15;x<=W+IV.mx;x+=4)g.lineTo(x,S*.78+U*2*Math.sin(x/W*3+.5)+U*.6*Math.sin(x/W*13));g.stroke();});}
// il segno di Tanit: cerchio, braccia alzate, triangolo, con la sua luce
function s7Tanit(){const T=IV.SH*.36,d=IV.d,c=mkCanvas(T*d,T*d),g=c.getContext('2d'),s=T*.42;g.setTransform(d,0,0,d,T/2*d,T*.62*d);c.T=T;
  glow(g,0,-s*.45,T*.5,'255,150,50',.55);g.shadowColor='rgba(255,140,40,.95)';g.shadowBlur=T*.05*d;g.fillStyle=g.strokeStyle='#ffab3a';g.lineCap='round';g.lineJoin='round';
  g.beginPath();g.moveTo(0,-s*.58);g.lineTo(s*.3,0);g.lineTo(-s*.3,0);g.closePath();g.fill();
  g.lineWidth=s*.075;g.beginPath();g.moveTo(-s*.37,-s*.76);g.quadraticCurveTo(-s*.37,-s*.6,-s*.22,-s*.6);g.lineTo(s*.22,-s*.6);g.quadraticCurveTo(s*.37,-s*.6,s*.37,-s*.76);g.stroke();
  g.lineWidth=s*.08;g.beginPath();g.arc(0,-s*.88,s*.12,0,TAU);g.stroke();
  g.shadowBlur=0;g.fillStyle='rgba(255,226,170,.55)';g.beginPath();g.moveTo(0,-s*.44);g.lineTo(s*.15,-s*.08);g.lineTo(-s*.15,-s*.08);g.closePath();g.fill();return c;}
function stemmaRect(){const el=$('stemma');return el?el.getBoundingClientRect():null;}
function s7Draw(lt,dt,L){const W=IV.W,S=IV.SH,U=IV.U,dn=iease((lt-.8)/5.5);IV.z=1.06-.06*iease(lt/9);IV.cy=-S*.02*iease(lt/9);
  if(!S7.rect){S7.rect=stemmaRect();const r=S7.rect;S7.ty=r&&r.height>0?Math.max(S*.2,Math.min(S*.42,r.top+r.height*.52-IV.bar)):S*.3;}
  blit(L[0],0);if(dn>0)blit(L[1],0,dn);
  const tr=iease((lt-1.8)/5.2),ty=S*.68+(S7.ty-S*.68)*tr,T=L[6].T;icam(.08);ix.globalCompositeOperation='lighter';const lr=U*(20+90*tr);
  ix.globalAlpha=.5*tr+.08;ix.drawImage(soft('255,150,60'),W/2-lr,ty-lr*.8,2*lr,1.6*lr);ix.globalAlpha=Math.min(1,tr*1.6);ix.drawImage(L[6],W/2-T/2,ty-T*.62,T,T);ix.globalAlpha=1;ix.globalCompositeOperation='source-over';
  blit(L[2],.15);blit(L[3],.35);if(dn>0)blit(L[4],.35,dn);
  if(tr>0){icam(.35);ix.globalCompositeOperation='lighter';ix.globalAlpha=.3*tr;const r2=W*(.4+.8*tr);ix.drawImage(soft('255,140,60'),W/2-r2,ty-r2*.5,2*r2,r2*1.2);ix.globalAlpha=1;ix.globalCompositeOperation='source-over';}
  blit(L[5],1);
  itext('Othieri, oggi.',lt,3,7.6,S*.1,1);itext('Qualcuno sta per rialzare la testa.',lt,3.8,7.6,S*.1+Math.min(W*.07,36)*1.5,0);
  IV.stemA=iease((lt-7.8)/1.6);if(lt>=9.6&&!IV.menuT){IV.menuT=1;showMenu();}}
// lo stemma sopra l'alba, nel punto esatto in cui sta nel menu (così il passaggio non salta)
function drawStemma(a){const r=S7.rect||stemmaRect(),W=IV.W,H=IV.H;ix.setTransform(IV.d,0,0,IV.d,0,0);ix.globalAlpha=a*.35;ix.fillStyle='#0b0505';ix.fillRect(0,0,W,H);
  if(!r||!r.width){ix.globalAlpha=a;ix.font=`${Math.round(W*.2)}px Bungee, Impact, sans-serif`;ix.textAlign='center';ix.textBaseline='middle';ix.fillStyle='#f2b632';ix.fillText('FURO',W/2,H*.3);ix.globalAlpha=1;return;}
  const cx=r.left+r.width/2,cy=r.top+r.height/2,R=Math.max(r.width,r.height)*.75;ix.globalCompositeOperation='lighter';ix.globalAlpha=a*.55;ix.drawImage(soft('255,140,50'),cx-R,cy-R,2*R,2*R);ix.globalCompositeOperation='source-over';
  ix.globalAlpha=a;const k=1.04-.04*a,w=r.width*k,h=r.height*k;if(LOGO.stemma)ix.drawImage(LOGO.stemma,cx-w/2,cy-h/2,w,h);ix.globalAlpha=1;}

/* ---------- audio dell'intro: tutto WebAudio, nessun file ---------- */
const IA={bus:null,lp:null,wind:null,bord:null,mel:null,mel2:null,nodes:[],di:0,nt:0,ni:0,nb:null};
const MEL=[0,2,4,2,0,4,5,4,2,4,7,5,4,2,0,-1,0,2,4,4,5,7,5,4],IAL=[[.3,.42],[.22,.3],[.16,.58],[.12,.48],[.55,0],[.28,.2],[.14,.5]];
const DR=[];{let t=.6;while(t<10){DR.push([t,.35]);t+=2.4;}t=10.3;while(t<18){DR.push([t,.45]);t+=1.5;}t=18.3;let iv=1.25;while(t<28){DR.push([t,.55+(t-18)*.03]);t+=iv;iv=Math.max(.4,iv*.9);}
  t=28;while(t<41.5){if(t<33||t>35)DR.push([t,.85]);t+=t<33?.4:.3;}DR.push([61,.6],[63.5,.7]);}
function iaStart(){if(!AC||muted)return;try{const A=AC,t=A.currentTime;if(!IA.nb){IA.nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const a=IA.nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
  const bus=A.createGain(),lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=16000;bus.connect(lp);lp.connect(BUS.m||master);IA.bus=bus;IA.lp=lp;IA.nodes=[];
  // vento: rumore filtrato che respira
  const ns=A.createBufferSource();ns.buffer=IA.nb;ns.loop=true;const bp=A.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=.8;const wg=A.createGain();wg.gain.value=0;ns.connect(bp);bp.connect(wg);wg.connect(bus);
  const lfo=A.createOscillator(),lg=A.createGain();lfo.frequency.value=.17;lg.gain.value=230;lfo.connect(lg);lg.connect(bp.frequency);
  // launeddas: tumbu (bordone basso) + mancosa e mancosedda (melodia); canna = onda quadra filtrata
  const bg=A.createGain();bg.gain.value=0;const bf=A.createBiquadFilter();bf.type='lowpass';bf.frequency.value=2200;bf.Q.value=1.5;bf.connect(bg);bg.connect(bus);
  const mk=(type,f,v)=>{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(bf);o.start(t);IA.nodes.push(o);return o;};
  mk('square',110,.16);mk('sawtooth',110.4,.05);const m1=mk('square',440,.07),m2=mk('square',659.3,.035);
  const vib=A.createOscillator(),vg=A.createGain();vib.frequency.value=5.2;vg.gain.value=3;vib.connect(vg);vg.connect(m1.frequency);
  ns.start(t);lfo.start(t);vib.start(t);IA.nodes.push(ns,lfo,vib);IA.wind=wg.gain;IA.bord=bg.gain;IA.mel=m1.frequency;IA.mel2=m2.frequency;IA.nt=t+.1;IA.ni=0;IA.di=0;}catch(e){IA.bus=null;}}
function iaScene(k){if(!IA.bus)return;const now=AC.currentTime,l=IAL[k];IA.wind.setTargetAtTime(l[0],now,.6);IA.bord.setTargetAtTime(l[1],now,k===4?.2:.8);}
function iaStep(t){if(!IA.bus)return;const now=AC.currentTime;if(IA.nt<now)IA.nt=now;
  while(IA.nt<now+.3){const n=MEL[IA.ni%MEL.length];IA.mel.setValueAtTime(440*Math.pow(2,n/12),IA.nt);if(IA.ni%4===0)IA.mel2.setValueAtTime(IA.ni%8?659.3:587.3,IA.nt);IA.nt+=IA.ni%3===2?.26:.17;IA.ni++;}
  while(IA.di<DR.length&&DR[IA.di][0]<=t){if(t-DR[IA.di][0]<.15)iaDrum(DR[IA.di][1]);IA.di++;}}
function iaNoise(d,v,f){const A=AC,t=A.currentTime,s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain();s.buffer=IA.nb;fl.type='bandpass';fl.frequency.value=f;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(IA.bus);s.start(t,Math.random()*1.5,d+.05);}
function iaDrum(v){if(!IA.bus)return;const A=AC,t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(78,t);o.frequency.exponentialRampToValueAtTime(36,t+.35);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(g);g.connect(IA.bus);o.start(t);o.stop(t+.65);iaNoise(.12,v*.35,260);}
function iaImpact(big){if(!IA.bus)return;iaDrum(big?1:.6);iaNoise(big?.8:.35,big?.7:.35,big?380:900);const A=AC,t=A.currentTime;
  for(let i=0;i<(big?4:2);i++){const o=A.createOscillator(),g=A.createGain(),s=t+i*.03;o.type='square';o.frequency.value=1400+Math.random()*1600;g.gain.setValueAtTime(.04,s);g.gain.exponentialRampToValueAtTime(.001,s+.18);o.connect(g);g.connect(IA.bus);o.start(s);o.stop(s+.2);}}
// accordo pieno quando compare lo stemma: va dritto al master e sfuma sotto il menu
function iaChord(){if(!AC||muted)return;const A=AC,t=A.currentTime,g=A.createGain(),lp=A.createBiquadFilter();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+2.2);g.gain.setTargetAtTime(0,t+5,2.5);
  lp.type='lowpass';lp.frequency.value=1800;lp.connect(g);g.connect(BUS.m||master);for(const f of[55,110,164.8,220,277.2,329.6,440,554.4]){const o=A.createOscillator();o.type=f<200?'sawtooth':'triangle';o.frequency.value=f;o.detune.value=(Math.random()-.5)*8;o.connect(lp);o.start(t);o.stop(t+16);}}
function iaStop(){if(!IA.bus)return;const b=IA.bus,n=IA.nodes;b.gain.setTargetAtTime(0,AC.currentTime,.25);IA.bus=null;setTimeout(()=>{for(const o of n)try{o.stop();}catch(e){}b.disconnect();},1500);}

/* ---------- regia ---------- */
const SC=[{d:10,jobs:[s1Sky,s1Far,s1Mid,s1Near],draw:s1Draw},{d:8,jobs:[s2Sky,s2Sea,s2Beach,mkShips,sprites],draw:s2Draw},
  {d:10,jobs:[s3Sky,s3Far,s3Mid,s3Near],draw:s3Draw},{d:15,jobs:[s4Sky,s4Far,s4Ground,sprites],draw:s4Draw},
  {d:8,jobs:[s5Sky,s5Far,s5MidA,s5MidB,s5Near],draw:s5Draw},{d:8,jobs:[s6Sky,()=>s6Far(0),()=>s6Far(1),()=>s6Mid(0),()=>s6Mid(1),()=>s6Mid(2),()=>s6Mid(3)],draw:s6Draw},
  {d:11,jobs:[()=>s7Sky(0),()=>s7Sky(1),s7Far,()=>s7Town(0),()=>s7Town(1),s7Near,s7Tanit],draw:s7Draw}];
let INTRO_LEN=0;for(const s of SC){s.t0=INTRO_LEN;INTRO_LEN+=s.d;}
function introResize(menu){IV.d=Math.min(DPR||1,2);ic.width=Math.round(innerWidth*IV.d);ic.height=Math.round(innerHeight*IV.d);IV.W=innerWidth;IV.H=innerHeight;
  IV.bar=menu?0:Math.round(IV.H*(IV.H>IV.W?.09:.07));IV.SH=IV.H-2*IV.bar;IV.U=Math.min(IV.W,IV.SH*.75)/100;IV.mx=Math.round(IV.W*.1);IV.my=Math.round(IV.SH*.06);IV.L=[];IV.spr=null;S7.rect=null;}
function ensure(k){const L=IV.L[k]||(IV.L[k]=[]),J=SC[k].jobs;for(let j=0;j<J.length;j++)if(!L[j])L[j]=J[j]();return L;}
// prepara la scena dopo un pezzo alla volta, un lavoro per fotogramma
function bakeStep(k){if(k>=SC.length)return;const L=IV.L[k]||(IV.L[k]=[]),J=SC[k].jobs;for(let j=0;j<J.length;j++)if(!L[j]){L[j]=J[j]();return;}}
function introFrame(dt,force){if(!introOn||(IV.freeze&&!force))return;dt=Math.min(dt,.1);introT+=dt;const t=introT;if(t>=INTRO_LEN){endIntro(true);return;}
  let k=0;while(k<SC.length-1&&t>=SC[k+1].t0)k++;
  if(k!==IV.k){IV.k=k;if(k>0)IV.L[k-1]=null;QL.fill(0);iaScene(k);S4.init=0;S5.dust=0;if(k===6){S7.rect=null;}}
  const S=SC[k],lt=t-S.t0,L=ensure(k);if(lt>.4)bakeStep(k+1);
  iaStep(t);if(k===6&&lt>=7.8&&lt-dt<7.8)iaChord();pStep(k===3?dt*s4slow(lt):dt);
  IV.cx=IV.cy=IV.sx=IV.sy=0;IV.z=1;IV.stemA=0;ix.setTransform(1,0,0,1,0,0);ix.fillStyle='#000';ix.fillRect(0,0,ic.width,ic.height);
  S.draw(lt,dt,L);
  const fi=k?.7:1.8,fo=k<SC.length-1?.7:0;let fa=lt<fi?1-lt/fi:0;if(fo&&S.d-lt<fo)fa=Math.max(fa,1-(S.d-lt)/fo);
  ix.setTransform(IV.d,0,0,IV.d,0,0);if(fa>0){ix.globalAlpha=fa;ix.fillStyle='#000';ix.fillRect(0,0,IV.W,IV.H);ix.globalAlpha=1;}
  ix.fillStyle='#000';ix.fillRect(0,0,IV.W,IV.bar);ix.fillRect(0,IV.H-IV.bar,IV.W,IV.bar);
  if(IV.stemA>0)drawStemma(IV.stemA);}
function startIntro(){menuPrep();introResize();introOn=true;introT=0;IV.k=-1;IV.menuT=0;QL.fill(0);ic.style.display='block';$('skip').style.display='block';document.body.classList.add('intro');droneStop();iaStart();}
function endIntro(toMenu){const was=introOn;introOn=false;ic.style.display='none';$('skip').style.display='none';document.body.classList.remove('intro');
  if(was&&toMenu&&IV.menuT){MB.bar0=IV.bar;MB.tyS=S7.ty+IV.bar;}
  if(was){iaStop();try{localStorage.setItem(INTRO_KEY,'1');}catch(e){}IV.L=[];IV.spr=null;}if(toMenu&&!menuOn)showMenu();}
// per le prove: salta a un istante dell'intro e ne disegna qualche fotogramma
function introSeek(t){IV.freeze=true;introT=Math.max(0,t-1.2);IA.di=DR.length;for(let i=0;i<24;i++)introFrame(.05,1);}
/* ---------- sfondo del menu: la scena 7 all'alba, con gli stessi piani dell'intro ----------
   Niente bande nere; 30 fotogrammi al secondo, 20 dopo i primi 20 s, così a menu aperto
   a lungo consuma poco. Dopo l'intro le bande si ritirano e Tanit scende dietro il paese. */
const MB={L:null,t:0,acc:0,tyS:-1,bar0:0};
function menuBgStart(){introResize(1);IV.bar=-Math.round(IV.SH*.1);MB.L=[s7Sky(1),s7Far(),s7Town(1),s7Near(),s7Tanit()];MB.t=0;MB.acc=1;QL.fill(0);ic.style.display='block';}
function menuBgStop(){MB.L=null;MB.tyS=-1;MB.bar0=0;if(!introOn)ic.style.display='none';}
function menuFrame(dt){if(!MB.L)menuBgStart();MB.t+=dt;MB.acc+=dt;if(MB.acc<(MB.t>20?.05:.033))return;dt=Math.min(MB.acc,.1);MB.acc=0;
  const W=IV.W,S=IV.SH,U=IV.U,t=MB.t,L=MB.L,tr=iease(t/2.5),pu=.5+.5*Math.sin(t*1.2),tyE=S*.6,ty0=MB.tyS-IV.bar,ty=MB.tyS>=0?ty0+(tyE-ty0)*tr:tyE,T=L[4].T*(1-.4*tr);
  IV.z=1.03;IV.cx=W*.03*Math.sin(t*.09);IV.cy=S*.008*Math.sin(t*.13);IV.sx=IV.sy=0;
  ix.setTransform(1,0,0,1,0,0);ix.fillStyle='#140c10';ix.fillRect(0,0,ic.width,ic.height);blit(L[0],0);blit(L[1],.15);
  icam(.08);ix.globalCompositeOperation='lighter';const lr=U*(85+12*pu);ix.globalAlpha=.4+.18*pu;ix.drawImage(soft('255,150,60'),W/2-lr,ty-lr*.8,2*lr,1.6*lr);
  ix.globalAlpha=.82+.18*pu;ix.drawImage(L[4],W/2-T/2,ty-T*.62,T,T);ix.globalAlpha=1;ix.globalCompositeOperation='source-over';
  blit(L[2],.35);
  icam(.35);ix.globalCompositeOperation='lighter';ix.globalAlpha=.2+.1*pu;const r2=W*1.1;ix.drawImage(soft('255,140,60'),W/2-r2,ty-r2*.5,2*r2,r2*1.2);ix.globalAlpha=1;ix.globalCompositeOperation='source-over';
  blit(L[3],1);
  if(Math.random()<dt*3)pAdd(0,Math.random()*W,S*(.65+Math.random()*.35),(Math.random()-.5)*U,-U*(2+Math.random()*3),4+Math.random()*3,U*(.25+Math.random()*.2),.6);
  pStep(dt);pDraw(.6);
  if(MB.bar0>0&&tr<1){const b=MB.bar0*(1-tr);ix.setTransform(IV.d,0,0,IV.d,0,0);ix.fillStyle='#000';ix.fillRect(0,0,W,b);ix.fillRect(0,IV.H-b,W,b);}}
function menuPrep(){$('btnContinue').style.display=loadSave()?'block':'none';}
$('skip').addEventListener('click',()=>endIntro(true));
$('boot').addEventListener('click',()=>{audioInit();$('boot').style.display='none';let seen=false;try{seen=localStorage.getItem(INTRO_KEY)==='1';}catch(e){}if(seen){menuPrep();showMenu();}else startIntro();});
$('btnIntro').addEventListener('click',()=>{sfx('tick');hideMenu();startIntro();});
