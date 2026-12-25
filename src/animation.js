import { PHOTO } from './photo-geometry.js';
// A duração e todos os efeitos são derivados do tempo absoluto, não do FPS.
export const DURATION = 39;
export const TIMELINE = Object.freeze({
  drawing: 0, illumination: 10, zoom: 17, transformation: 23,
  fireworks: 25, greeting: 33, end: DURATION
});
export const clamp = (n,a=0,b=1) => Math.min(b,Math.max(a,n));
export const mix = (a,b,t) => a+(b-a)*t;
export const ease = n => { const t=clamp(n); return t*t*(3-2*t); };
export const segment = (t,a,b) => ease((t-a)/(b-a));
// A posição projetada da estrela avança independentemente da escala.
export const starCamera = (progress, radius) => {
  const q=clamp(progress); const scale=mix(1,radius/39,q);
  return {scale,offsetY:242*(scale-1+q)};
};
export function rng(seed) { return () => { seed = (Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; }; }
const TAU = Math.PI*2;
const STAR = { x:0,y:-242,r:39 };
function starPoints(x,y,r,inner=.44) {
  return Array.from({length:10},(_,i)=> {
    const a=-Math.PI/2+i*Math.PI/5, d=i%2?r*inner:r;
    return [x+Math.cos(a)*d,y+Math.sin(a)*d];
  });
}
const outline = [[0,-207],[-24,-169],[-18,-166],[-53,-127],[-43,-126],[-90,-78],[-72,-79],[-125,-23],[-94,-30],[-150,30],[-121,21],[-184,85],[-145,77],[-210,143],[-163,135],[-237,204],[-184,195],[-116,208],[-55,201],[-22,205],[-22,251],[22,251],[22,205],[55,201],[116,208],[184,195],[237,204],[163,135],[210,143],[145,77],[184,85],[121,21],[150,30],[94,-30],[125,-23],[72,-79],[90,-78],[43,-126],[53,-127],[18,-166],[24,-169],[0,-207]];
function curve(points,n=60) {
  const out=[];
  for(let i=0;i<=n;i++) {
    const t=i/n, u=1-t;
    const [a,b,c,d]=points;
    out.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]);
  }
  return out;
}
const garlands = [
  curve([[-65,-101],[-25,-54],[27,-54],[75,-83]]),
  curve([[-118,-22],[-55,42],[58,39],[135,4]]),
  curve([[-160,67],[-65,144],[88,135],[177,96]]),
  curve([[-189,151],[-76,226],[95,217],[205,170]])
];
const starOutline=starPoints(STAR.x,STAR.y,STAR.r); starOutline.push(starOutline[0]);
export function pathLength(points) { return points.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0); }
export function partialPath(points, progress) {
  if(progress>=1)return points.slice();
  if(progress<=0)return [points[0]];
  let remaining=pathLength(points)*clamp(progress);
  const result=[points[0]];
  for(let i=1;i<points.length;i++) {
    const a=points[i-1],b=points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(remaining>=d) {result.push(b);remaining-=d;}
    else {if(d>0) result.push([mix(a[0],b[0],remaining/d),mix(a[1],b[1],remaining/d)]);break;}
  }
  return result;
}
const strokes=[{pts:outline,from:.45,to:6.45},...garlands.map((pts,i)=>({pts,from:6.65+i*.5,to:7.05+i*.5})),{pts:starOutline,from:8.83,to:9.66}];
const photoStrokes=[{pts:PHOTO.tree.outline,from:.45,to:6.45},...PHOTO.tree.garlands.map((pts,i)=>({pts,from:6.57+i*.43,to:6.93+i*.43})),{pts:starOutline,from:8.83,to:9.66}];
const random=rng(20261225);
const paperSpecks=Array.from({length:2000},()=>[random(),random(),.3+random()*1.25,.018+random()*.045]);
const stars=Array.from({length:180},()=>[random(),random(),.4+random()*1.75,random()*TAU,random()]);
const snow=Array.from({length:160},()=>[random(),random(),.6+random()*2.5,12+random()*45,random()*TAU]);
const dust=Array.from({length:72},()=>[random(),random(),.7+random()*1.6,random()*TAU]);
function line(c,pts,color,width) {
  if(pts.length<2)return;
  c.beginPath(); c.moveTo(...pts[0]); for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();
}
function polygon(c,points,fill,stroke=null,width=1) {
  c.beginPath(); c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.closePath();
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
function circle(c,x,y,r,fill) {c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fillStyle=fill;c.fill();}
const halos=new Map();
function glow(c,x,y,r,rgb,a=.6){
  if(a<=0||r<=0)return;
  let sprite=halos.get(rgb);
  if(!sprite){
    sprite=document.createElement('canvas');sprite.width=sprite.height=96;
    const ctx=sprite.getContext('2d');
    const g=ctx.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'rgb('+rgb+')');g.addColorStop(.18,'rgba('+rgb+',.55)');g.addColorStop(1,'rgba('+rgb+',0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,96,96);halos.set(rgb,sprite);
  }
  const alpha=c.globalAlpha;c.globalAlpha=alpha*a;
  c.drawImage(sprite,x-r,y-r,2*r,2*r);c.globalAlpha=alpha;
}
function paper(c,w,h,img) {
  if(img){
    const scale=Math.max(w/img.width,h/img.height,670/img.height);
    c.drawImage(img,-img.width*scale/2,-img.height*scale/2,img.width*scale,img.height*scale);
    return;
  }
  const g=c.createRadialGradient(-45,-90,35,0,0,Math.max(w,h)*.72);
  g.addColorStop(0,'#fff8e9');g.addColorStop(.65,'#f4e7d0');g.addColorStop(1,'#cbb291');
  c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);
  for(const [x,y,r,a] of paperSpecks){ c.fillStyle='rgba(91,56,27,'+a+')';c.fillRect((x-.5)*w,(y-.5)*h,r,r);}
  // Uma luz suave, como uma luminária sobre o papel, sem interromper o desenho.
  glow(c,-w*.16,-h*.24,Math.min(w,h)*.69,'255,255,245',.23);
}
function night(c,w,h,t,assets,zoom=0) {
  if(assets?.night){
    const img=assets.night, iw=img.width, ih=img.height, horizon=Math.round(ih*.877);
    // Reenquadra o céu e a neve separadamente para conservar o horizonte abaixo da árvore em qualquer orientação.
    const horizonY=mix(211,h/2+Math.max(h*.12,95),zoom);
    const skyH=horizonY+h/2;
    const cropW=Math.min(iw, Math.max(iw*.32, w/skyH*horizon));
    const sx=(iw-cropW)/2;
    c.drawImage(img,sx,0,cropW,horizon,-w/2,-h/2,w,skyH);
    if(horizonY<h/2)c.drawImage(img,sx,horizon,cropW,ih-horizon,-w/2,horizonY,w,h/2-horizonY+1);
    return;
  }
  const g=c.createLinearGradient(0,-h/2,0,h/2);
  g.addColorStop(0,'#030b18');g.addColorStop(.52,'#0b2138');g.addColorStop(1,'#162c3a');
  c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);
  glow(c,-w*.26,h*.14,Math.max(w,h)*.57,'26,71,99',.30);
  glow(c,w*.25,-h*.28,Math.max(w,h)*.50,'58,38,91',.19);
  glow(c,0,h*.22,Math.max(w,h)*.67,'30,79,87',.22);
  for(const [x,y,r,p,a] of stars) {
    const xx=(x-.5)*w, yy=(y-.5)*h;
    const alpha=(.16+a*.54)*(.68+.32*Math.sin(t*.85+p));
    circle(c,xx,yy,r,'rgba(229,239,255,'+alpha+')');
    if(r>1.85)glow(c,xx,yy,8,'196,225,255',alpha*.3);
  }
}
function snowfall(c,w,h,t,a) {
  if(a<=0)return;c.save();c.globalAlpha=a;
  for(const [x,y,r,s,p] of snow) {
    const yy=((y*h+t*s)%h)-h/2,xx=(x-.5)*w+15*Math.sin(t*.4+p);
    circle(c,xx,yy,r,'rgba(234,245,255,'+(0.23+r*.14)+')');
    if(r>2.65)glow(c,xx,yy,r*3,'215,235,255',.13);
  }c.restore();
}
function hand(c,tip,alpha,scale=1,tilt=0) {
  if(alpha<=0)return;
  c.save();c.translate(...tip);c.scale(scale,scale);c.rotate(tilt);c.globalAlpha=alpha;
  // O nib permanece na origem. A caneta segue na direção superior direita.
  c.save();c.translate(17,12);c.shadowColor='#654c3255';c.shadowBlur=23;
  c.fillStyle='#654c3244';
  c.beginPath();c.ellipse(100,10,117,37,-.18,0,TAU);c.fill();c.restore();
  // Manga, punho e palma.
  c.beginPath();c.moveTo(137,-35);c.bezierCurveTo(176,-31,188,-7,232,2);c.lineTo(261,64);c.lineTo(181,87);c.lineTo(124,42);c.closePath();
  const sleeve=c.createLinearGradient(140,-40,230,80);sleeve.addColorStop(0,'#8e3340');sleeve.addColorStop(1,'#401d30');c.fillStyle=sleeve;c.fill();c.strokeStyle='#602638';c.lineWidth=2;c.stroke();
  c.beginPath();c.moveTo(174,-17);c.quadraticCurveTo(196,7,237,18);c.strokeStyle='#bb636555';c.lineWidth=2.4;c.stroke();
  c.beginPath();c.moveTo(179,56);c.quadraticCurveTo(214,64,245,48);c.strokeStyle='#30162488';c.stroke();
  c.beginPath();c.moveTo(140,-33);c.lineTo(163,-36);c.lineTo(190,53);c.lineTo(166,60);c.closePath();c.fillStyle='#e9dfca';c.fill();
  line(c,[[149,-30],[174,54]],'#b9a68d',1.3);
  const skin=c.createLinearGradient(47,-92,155,55);skin.addColorStop(0,'#f4c7a3');skin.addColorStop(.5,'#dba17d');skin.addColorStop(1,'#b97661');
  c.beginPath();c.moveTo(166,52);c.bezierCurveTo(135,62,111,42,88,27);c.bezierCurveTo(65,11,39,-2,35,-22);c.bezierCurveTo(29,-44,49,-60,63,-72);c.bezierCurveTo(77,-86,98,-84,113,-71);c.bezierCurveTo(135,-56,143,-38,154,-27);c.bezierCurveTo(163,-16,171,23,166,52);c.closePath();c.fillStyle=skin;c.fill();c.strokeStyle='#9d6354';c.lineWidth=1.5;c.stroke();
  // Dedos recolhidos na parte de trás da mão, com contornos e sombras suaves.
  c.beginPath();c.moveTo(103,-63);c.bezierCurveTo(120,-55,132,-39,137,-29);c.bezierCurveTo(148,-14,148,5,136,17);c.bezierCurveTo(128,24,120,18,124,8);c.bezierCurveTo(131,-8,116,-28,99,-43);c.closePath();
  const folded=c.createLinearGradient(105,-65,145,23);folded.addColorStop(0,'#e8b28f');folded.addColorStop(.7,'#c58669');folded.addColorStop(1,'#b36c5d');c.fillStyle=folded;c.fill();c.strokeStyle='#a56a58';c.lineWidth=1.05;c.stroke();
  c.beginPath();c.moveTo(139,-10);c.quadraticCurveTo(154,9,145,29);c.strokeStyle='#9a6657aa';c.stroke();
  // Caneta: ponta, corpo cilíndrico, aro e tampa.
  c.save();c.rotate(-Math.PI*.31);
  const pen=c.createLinearGradient(0,-8,0,8);pen.addColorStop(0,'#263837');pen.addColorStop(.35,'#5b716a');pen.addColorStop(.53,'#344a45');pen.addColorStop(1,'#102925');
  c.beginPath();c.roundRect(20,-7,178,14,6);c.fillStyle=pen;c.fill();
  polygon(c,[[0,0],[20,-6],[20,6]],'#c4a46a','#765c33',.8);
  line(c,[[0,0],[15,0]],'#503e29',.8);
  c.fillStyle='#d8b56c';c.fillRect(21,-7,5,14);c.fillRect(169,-7,4,14);c.fillRect(193,-6,3,12);
  c.restore();
  // Indicador curvado, polegar sobre a caneta e articulações discretas.
  c.beginPath();c.moveTo(107,-62);c.bezierCurveTo(92,-70,76,-62,61,-43);c.bezierCurveTo(52,-34,44,-25,47,-16);c.bezierCurveTo(52,-5,67,-10,75,-22);c.bezierCurveTo(91,-35,102,-31,114,-26);c.bezierCurveTo(123,-35,119,-54,107,-62);c.closePath();
  const indexGrad=c.createLinearGradient(63,-69,105,-12);indexGrad.addColorStop(0,'#f7caa3');indexGrad.addColorStop(.5,'#efb790');indexGrad.addColorStop(1,'#c88b73');c.fillStyle=indexGrad;c.fill();c.strokeStyle='#9d6354';c.lineWidth=1.4;c.stroke();
  c.beginPath();c.ellipse(58,-21,4.4,7,-.45,0,TAU);c.fillStyle='#f6d2b8';c.fill();
  c.beginPath();c.moveTo(87,-49);c.quadraticCurveTo(95,-47,99,-42);c.strokeStyle='#bf8369';c.lineWidth=1;c.stroke();
  c.beginPath();c.moveTo(111,4);c.bezierCurveTo(96,-6,77,-1,64,-9);c.bezierCurveTo(49,-17,38,-7,42,4);c.bezierCurveTo(51,23,79,34,99,34);c.bezierCurveTo(110,29,118,15,111,4);c.closePath();
  const thumbGrad=c.createLinearGradient(46,-11,102,35);thumbGrad.addColorStop(0,'#f5c29d');thumbGrad.addColorStop(.55,'#e9ad86');thumbGrad.addColorStop(1,'#be7d66');c.fillStyle=thumbGrad;c.fill();c.strokeStyle='#9d6354';c.stroke();
  c.beginPath();c.ellipse(54,1,9,5,.58,0,TAU);c.fillStyle='#f5cbb2';c.fill();
  c.beginPath();c.moveTo(118,-16);c.quadraticCurveTo(134,-5,139,13);c.strokeStyle='#b77c68';c.stroke();
  c.restore();
}
export function penState(t,photographic=false) {
  const paths=photographic?photoStrokes:strokes;
  let tip=paths[0].pts[0], touching=false, tilt=0;
  for(let i=0;i<paths.length;i++){
    const s=paths[i];
    if(t>=s.from) {
      const p=clamp((t-s.from)/(s.to-s.from));
      const pts=partialPath(s.pts,p);
      tip=pts.at(-1); touching=t<=s.to;
      const before=pts.at(-2)??tip;
      tilt=clamp((tip[1]-before[1])*.004,-.10,.10);
      const next=paths[i+1];
      if(t>s.to&&next&&t<next.from){
        const q=segment(t,s.to,next.from);
        tip=[mix(tip[0],next.pts[0][0],q),mix(tip[1],next.pts[0][1],q)-8*Math.sin(Math.PI*q)];
        tilt=-.10*Math.sin(Math.PI*q);
      }
    }
  }
  if(t<.45||t>9.66)touching=false;
  tip=[tip[0]+(1-segment(t,0,.45))*100+segment(t,9.66,10)*200,tip[1]+(1-segment(t,0,.45))*70+segment(t,9.66,10)*100];
  return {tip,touching,tilt};
}
function photoHand(c,tip,alpha,w,tilt,img) {
  if(alpha<=0)return;
  const [sx,sy,sw,sh]=PHOTO.hand.crop,[nx,ny]=PHOTO.hand.nib;
  const dw=Math.max(275,w*.5+155),dh=dw*sh/sw;
  const ax=(nx-sx)*dw/sw,ay=(ny-sy)*dh/sh;
  c.save();c.translate(...tip);
  // Quando a caneta passa perto do topo, gira em torno da ponta para a mão não sair do quadro.
  const rotation=tilt*.55+segment(-tip[1],45,265)*.32;
  c.rotate(rotation);c.globalAlpha=alpha;
  c.save();c.translate(dw*.40,-dh*.18);c.scale(1,.38);
  glow(c,0,0,dw*.47,'65,44,32',.20);c.restore();
  // Preserve the photographic nib as a rigid body. The wrist bends behind the grip.
  const bands=44;
  for(let i=0;i<bands;i++){
    const u=i/bands;
    const wrist=segment(u,.32,.86);
    const bend=wrist*(Math.sin(tip[1]*.015)*7+tilt*35);
    c.drawImage(img,sx+sw*u,sy,sw/bands,sh,dw*u-ax,bend-ay,dw/bands+.35,dh);
  }
  c.restore();
}
function sketch(c,t,a,w,assets) {
  if(a<=0)return;c.save();c.globalAlpha=a;
  const photographic=Boolean(assets?.tree);
  for(const s of photographic?photoStrokes:strokes) {
    const p=clamp((t-s.from)/(s.to-s.from));
    if(t>=s.from){
      const pts=partialPath(s.pts,p);
      for(let i=1;i<pts.length;i++){
        const [x,y]=pts[i], [px,py]=pts[i-1];
        const pressure=.85+.52*Math.sin(i*.68)+.48*Math.abs(y-py)/(1+Math.hypot(x-px,y-py));
        line(c,[pts[i-1],pts[i]],'#34352d',pressure);
      }
    }
  }
  if(t<10){
    const {tip,tilt}=penState(t,photographic);
    const alpha=segment(t,0,.35)*(1-segment(t,9.66,10));
    if(assets?.hand)photoHand(c,tip,alpha,w,tilt,assets.hand);
    else hand(c,tip,alpha,clamp(w/1000,.65,1),tilt);
  }
  c.restore();
}
// Uma onda dourada percorre os traços enquanto o papel se transforma.
function inkMagic(c,t,assets) {
  const alpha=segment(t,9.8,10.35)*(1-segment(t,11.45,12.5));
  if(alpha<=0)return;
  const p=segment(t,9.9,12.15);
  const trail=assets?.tree?[...PHOTO.tree.outline,...PHOTO.tree.garlands.flat(),...starOutline]:[...outline,...garlands.flat(),...starOutline];
  const total=trail.length;
  for(let i=0;i<38;i++){
    const index=Math.min(total-1,Math.max(0,Math.floor(p*(total+38)-i)));
    const [x,y]=trail[index],a=alpha*(1-i/38);
    glow(c,x,y,12,'244,180,64',a*.46);circle(c,x,y,1.9,'rgba(255,235,158,'+a+')');
  }
}
// Gera milhares de agulhas pequenas, fixas ao longo de ramos em camadas.
const branches=[];
const needles=[];
const boughs=[];
for(let i=0;i<13;i++){
  const y=-185+i*30, width=19+219*Math.pow((y+207)/420,.88);
  boughs.push({x:width,y,offset:(i%2?1:-1)*7});
}
for(let i=0;i<20;i++){
  const y=-190+i*20, width=17+220*Math.pow((y+207)/411,.87);
  for(const side of [-1,1]) {
    const count=5;
    for(let j=0;j<count;j++){
      const k=(j+1)/count;
      const x=side*width*k*(.93+random()*.1), yy=y+15+random()*15;
      branches.push({x,y:yy,baseY:y-35+random()*18});
      for(let n=0;n<30;n++) {
        const q=random(), nx=x*q, ny=mix(y-27,yy,q)+(random()-.5)*18;
        const len=4+random()*17, theta=side*(.1+random()*.9);
        needles.push([nx,ny,nx+side*len*Math.cos(theta),ny+len*Math.sin(theta)+random()*4,random()]);
      }
    }
  }
}
const colors=['#ff6c65','#f9cf63','#68e4c9','#83afff','#f19ed7','#fff2c3'];
const rgb=['255,74,65','255,194,67','67,239,181','93,165,255','255,123,203','255,235,182'];
const lights=garlands.flatMap((p,i)=>p.filter((_,j)=>j%5===0).map(([x,y],j)=>({x,y,color:(j+i*2)%colors.length,phase:random()*TAU,delay:random()*1.3})));
const ornaments=Array.from({length:36},(_,i)=> {
 const y=-159+random()*346,width=17+220*Math.pow((y+207)/411,.87);
 return {x:(random()-.5)*width*1.55,y,r:4+random()*5,col:i%3};
});
// A raised metal ridge and ten perimeter vertices form the topper.
// Orbit the camera around its vertical axis and project each textured facet.
export function projectFacet(x,y,z,angle){
  const depth=z*Math.cos(angle)-x*Math.sin(angle);
  const k=4/(4-depth);
  return [(x*Math.cos(angle)+z*Math.sin(angle))*k,y*k];
}
function metalTopper(c,img,x,y,r,t){
  const q=segment(t,17,23);
  const angle=.31*Math.sin(Math.PI*q);
  const perimeter=starPoints(0,0,1,.41);
  const [cx,cy]=PHOTO.star.center;
  const unit=cy-PHOTO.star.crop[1];
  c.save();c.translate(x,y);c.scale(r,r);
  const apex=projectFacet(0,0,.36,angle);
  for(let i=0;i<10;i++){
    const [u,v]=perimeter[i],[w,h]=perimeter[(i+1)%10];
    const b=projectFacet(u,v,0,angle),d=projectFacet(w,h,0,angle);
    const det=u*h-v*w;
    const bx=b[0]-apex[0],by=b[1]-apex[1],dx=d[0]-apex[0],dy=d[1]-apex[1];
    c.save();c.beginPath();c.moveTo(...apex);c.lineTo(...b);c.lineTo(...d);c.closePath();c.clip();
    c.transform((bx*h-dx*v)/det,(by*h-dy*v)/det,(dx*u-bx*w)/det,(dy*u-by*w)/det,...apex);
    c.drawImage(img,-cx/unit,-cy/unit,img.width/unit,img.height/unit);
    c.restore();
  }
  c.restore();
}
function star(c,x,y,r,t,a=1,img=null) {
  if(a<=0||r<=0)return;
  c.save();c.globalAlpha=a;
  const p=starPoints(x,y,r), pulse=.92+.08*Math.sin(t*2.1);
  glow(c,x,y,r*2.45,'255,173,63',.26*pulse);glow(c,x,y,r*1.55,'255,219,132',.32);
  if(img){
    metalTopper(c,img,x,y,r,t);
    // Pontos de brilho muito sutis nos reflexos reais do metal.
    glow(c,x-r*.19,y-r*.42,r*.45,'255,225,151',.15*pulse);
    c.restore();return;
  }
  for(let i=0;i<10;i++){
    const g=c.createLinearGradient(x,y-r,x,y+r);
    g.addColorStop(0,i%2?'#fff7bd':'#ffe4a1');g.addColorStop(1,i%2?'#cb7a22':'#f4bd59');
    polygon(c,[[x,y],p[i],p[(i+1)%10]],g);
  }
  polygon(c,p,null,'#fff2c4',Math.max(.24,r*.023));
  for(let i=0;i<10;i+=2){
    line(c,[[x,y],p[i]],'rgba(255,244,192,.46)',Math.max(.2,r*.007));
    const spark=.25+.75*Math.pow(.5+.5*Math.sin(t*2.4+i*.81),3);
    glow(c,p[i][0],p[i][1],r*.22,'255,230,151',spark*.33);
  }
  circle(c,x,y,r*.018,'#fff8df');c.restore();
}
const treeLamps=PHOTO.tree.lights.flatMap(p=>[p,...[1,2].map(i=>({
  ...p,x:p.x+Math.sin(p.phase+i*2)*4,y:p.y+i*3,phase:p.phase+i,delay:p.delay+i*.09
}))]);
function photoTree(c,t,a,zoom,img) {
  if(a<=0)return;
  c.save();c.globalAlpha=a;
  const {crop:[sx,sy,sw,sh],width,height,garlands:paths,lights:bulbs}=PHOTO.tree;
  c.save();c.translate(6,247);c.scale(1,.17);glow(c,0,0,width*.52,'3,13,30',.5*(1-zoom*.72));c.restore();
  const growth=segment(t,10,13.2);
  for(let i=0;i<80;i++){
    const u=i/80;
    const emerged=segment(growth+u*.34,.32,.98);
    if(!emerged)continue;
    const sway=Math.sin(t*.78+u*5)*1.45*(1-u);
    const spread=.77+.23*emerged;
    c.drawImage(img,sx,sy+sh*u,sw,sh/80,sway-width*spread/2,-207+height*u,width*spread,height/80+.32);
  }
  c.save();c.translate(0,248);c.scale(1,.16);
  glow(c,0,0,width*.6,'255,192,102',segment(t,12,16)*.27);c.restore();
  // Os fios são quase invisíveis, e os pontos foram amostrados somente sobre agulhas opacas.
  c.save();c.globalAlpha*=.25;for(const path of paths)line(c,path,'#273c22',.65);c.restore();
  for(const p of treeLamps){
    const wave=(p.y+140)/300;
    const on=segment(t,11.1+wave*.8+p.delay,11.8+wave*.8+p.delay);
    const intensity=on*(.25+.75*Math.pow(.5+.5*Math.sin(t*1.6+p.phase),1.5));
    if(intensity<=0)continue;
    const col=['255,198,112','255,223,158','255,170,86','255,234,192','255,209,146','255,188,106'][p.color];
    glow(c,p.x,p.y,5.2,col,intensity*.82);
    c.fillStyle='#ffebba';c.globalAlpha=a*intensity;c.fillRect(p.x-.53,p.y-.53,1.06,1.06);c.globalAlpha=a;
  }
  c.restore();
}
function tree(c,t,a,w,h,zoom,assets) {
  if(assets?.tree){photoTree(c,t,a,zoom,assets.tree);return;}
  if(a<=0)return;
  c.save();c.globalAlpha=a;
  // Solo visto principalmente antes do zoom.
  c.save();c.globalAlpha*=1-zoom*.8;
  c.save();c.translate(0,252);c.scale(1,.18);
  const ground=c.createRadialGradient(0,0,2,0,0,285);
  ground.addColorStop(0,'#a1c1c144');ground.addColorStop(1,'#bce1ed00');c.fillStyle=ground;c.fillRect(-285,-285,570,570);c.restore();
  c.restore();
  const bark=c.createLinearGradient(-24,0,25,0);bark.addColorStop(0,'#4e2d29');bark.addColorStop(.5,'#9b6450');bark.addColorStop(1,'#3a2323');
  c.fillStyle=bark;c.fillRect(-22,177,44,74);
  // Silhueta orgânica e textura em diferentes tons.
  const g=c.createLinearGradient(-220,-170,170,210);
  g.addColorStop(0,'#376c53');g.addColorStop(.38,'#1e5945');g.addColorStop(.77,'#0b342f');g.addColorStop(1,'#092a29');
  polygon(c,outline.slice(0,20).concat(outline.slice(22)),g);
  for(const b of boughs){
    const shade=c.createLinearGradient(0,b.y-31,0,b.y+41);shade.addColorStop(0,'#4c7957');shade.addColorStop(.5,'#225841');shade.addColorStop(1,'#0a332e');
    const x=b.x,y=b.y,o=b.offset;
    c.save();c.globalAlpha*=.84;
    polygon(c,[[o,y-46],[-x*.42,y-9],[-x*.86,y+17],[-x,y+30],[-x*.69,y+23],[-x*.43,y+35],[-x*.12,y+30],[o,y+36],[x*.39,y+27],[x*.73,y+33],[x,y+23],[x*.68,y+14],[x*.35,y-9]],shade);
    c.restore();
  }
  for(const b of branches)line(c,[[0,b.baseY],[b.x*.55,mix(b.baseY,b.y,.55)-6],[b.x,b.y]],'#123b32',5);
  // Agrupa as agulhas por tom para reduzir chamadas de desenho.
  const batches=[
    {color:'#6e9470',width:.8,test:v=>v>.75},
    {color:'#356b51',width:1.4,test:v=>v>.43&&v<=.75},
    {color:'#275944',width:1.4,test:v=>v>.16&&v<=.43},
    {color:'#103a33',width:1.4,test:v=>v<=.16}
  ];
  for(const b of batches){
    c.beginPath();for(const [x,y,xx,yy,col] of needles)if(b.test(col)){c.moveTo(x,y);c.lineTo(xx,yy);}
    c.strokeStyle=b.color;c.lineWidth=b.width;c.lineCap='round';c.stroke();
  }
  for(const o of ornaments){
    const arr=[['#ff9e8b','#af2638','#591c2e'],['#ffe0a1','#ce9a3e','#744626'],['#fff8df','#b7c9c3','#5e7977']];
    const color=arr[o.col],sphere=c.createRadialGradient(o.x-o.r*.35,o.y-o.r*.32,o.r*.05,o.x,o.y,o.r);
    sphere.addColorStop(0,color[0]);sphere.addColorStop(.56,color[1]);sphere.addColorStop(1,color[2]);
    circle(c,o.x,o.y,o.r,sphere);circle(c,o.x-o.r*.36,o.y-o.r*.32,o.r*.17,'#fff6dcbb');
    line(c,[[o.x,o.y-o.r-3],[o.x,o.y-o.r]],'#d7ba78',1);
  }
  for(const p of garlands){line(c,p,'#193e32',3);line(c,p,'#ccaa61',1.2);}
  for(const p of lights) {
    const wave=(p.y+110)/360;const on=segment(t,11.15+wave*.75+p.delay*.42,11.85+wave*.75+p.delay*.42);
    // Oscilação gradual em cores alternadas, sem instantes de brilho abrupto.
    const intensity=on*(.20+.80*Math.pow(.5+.5*Math.sin(t*1.85+p.phase),1.85));
    glow(c,p.x,p.y,23,rgb[p.color],intensity*.50);glow(c,p.x,p.y,8,rgb[p.color],intensity*.35);
    circle(c,p.x,p.y,2.7,'#6c705b');
    c.save();c.globalAlpha*=on;circle(c,p.x,p.y,2.7,'rgba('+rgb[p.color]+','+(.25+intensity*.75)+')');circle(c,p.x-.4,p.y-.5,1.15,'rgba(255,252,237,'+intensity+')');c.restore();
  }
  c.restore();
}
// Partículas determinadas pela semente: buscar qualquer instante dá o mesmo efeito.
const fireworkPalette=['255,206,111','255,177,89','255,227,173','240,186,117','255,209,142','255,239,201'];
function makeBurst(time,x,y,color,speed,count,shape='sphere') {
  const particles=Array.from({length:count},(_,i)=>{
    const angle=TAU*i/count+(random()-.5)*.30;
    let radius=shape==='ring'?.78+random()*.24:shape==='double'?(i%2?.53:.96)+random()*.09:Math.sqrt(random());
    if(shape==='willow')radius=.67+random()*.33;
    const life=(shape==='willow'?2.7:1.65)+random()*1.1;
    return {angle,v:speed*radius,life,r:.7+random()*1.75,phase:random()*TAU,white:random()<.23,drift:(random()-.5)*22};
  });
  const smoke=Array.from({length:9},()=>({angle:random()*TAU,r:15+random()*44,speed:9+random()*23}));
  return {time,x,y,color,particles,shape,smoke};
}
const bursts=[
 makeBurst(25.2,-.27,-.16,1,175,178),makeBurst(26.0,.27,-.20,2,175,142,'ring'),
 makeBurst(26.85,0,-.27,3,185,170,'double'),makeBurst(27.85,-.31,.01,0,200,165,'willow'),
 makeBurst(28.68,.31,-.07,4,196,160,'double'),makeBurst(29.42,.04,.07,5,179,150,'ring'),
 makeBurst(30.30,-.24,-.25,2,175,168),makeBurst(30.84,.24,-.23,1,175,168),
 makeBurst(31.32,0,-.01,0,206,236,'double'),makeBurst(31.65,-.35,.03,3,125,92),makeBurst(31.82,.35,.04,4,125,92)
];
const morph=Array.from({length:2000},(_,i)=>{
  const edge=i%10, b=starPoints(0,0,1);
  const f=random(), radial=Math.sqrt(random()),x=mix(b[edge][0],b[(edge+1)%10][0],f)*radial,y=mix(b[edge][1],b[(edge+1)%10][1],f)*radial;
  return {a:Math.atan2(y,x)+(random()-.5)*.9,v:50+random()*175,x,y,r:.7+random()*2.3,life:1.4+random()*1.2};
});
function fireworks(c,t,w,h) {
  const space=Math.min(w*.83,920),vertical=Math.min(h*.85,680), spread=clamp(w/850,.9,1.5);
  for(const b of bursts){
    const age=t-b.time,x=b.x*space,y=b.y*vertical,color=fireworkPalette[b.color];
    if(age<0&&age>-.85){
      const p=1+age/.85, sy=mix(h*.52,y,p);
      line(c,[[x,sy+24],[x,sy+5],[x,sy]],'rgba('+color+','+(.45*p+.2)+')',1.6);
      glow(c,x,sy,10,color,.65);circle(c,x,sy,1.8,'#fff4ce');
    }
    if(age<0||age>3.9)continue;
    if(age<.8){
      c.save();c.translate(x*.7,h*.42);c.scale(1,.13);
      glow(c,0,0,w*.35,color,.16*(1-age/.8));c.restore();
    }
    if(age<.7)glow(c,x,y,38+age*135,color,(1-age/.7)*.35);
    if(age>.15){
      const opacity=segment(age,.15,.65)*(1-segment(age,1.1,3.7));
      for(const p of b.smoke){
        const d=p.speed*age;
        glow(c,x+Math.cos(p.angle)*d+age*14,y+Math.sin(p.angle)*d-age*7,p.r+age*28,'116,125,144',opacity*.029);
      }
      glow(c,x+age*8,y+age*8,35+age*45,color,.045*Math.max(0,1-age/3));
    }
    const trails=Array.from({length:8},()=>new Path2D());
    const sparks=new Path2D();
    const drag=b.shape==='willow'?.64:.94, gravity=b.shape==='willow'?46:29;
    for(const p of b.particles){
      if(age>=p.life)continue;
      const velocity=p.v*spread, vx=Math.cos(p.angle)*velocity,vy=Math.sin(p.angle)*velocity;
      const position=s=>{
        const d=-Math.expm1(-drag*s)/drag;
        return [x+vx*d+p.drift*s*s*.36+2*Math.sin(s*2.2+p.phase)*s,
                y+vy*d+gravity*s*s];
      };
      const opacity=(1-age/p.life)**.65*(.76+.24*Math.sin(age*9+p.phase)**2)*(1-segment(t,33.4,35.2));
      const bucket=Math.min(7,Math.floor(opacity*8));
      const head=position(age),middle=position(Math.max(0,age-.09));
      const tail=position(Math.max(0,age-(b.shape==='willow'?.44:.23)));
      const path=trails[bucket];path.moveTo(...tail);path.quadraticCurveTo(...middle,...head);
      if(p.white&&age>.2){sparks.moveTo(head[0]+1,head[1]);sparks.arc(...head,1,0,TAU);}
    }
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
    for(let i=0;i<trails.length;i++){
      c.lineWidth=.7+i*.14;c.strokeStyle='rgba('+color+','+((i+.5)/8)+')';c.stroke(trails[i]);
    }
    c.fillStyle='rgba(255,239,193,.76)';c.fill(sparks);c.restore();

  }
}
function transform(c,t,r,assets) {
  const age=t-23;
  if(age<0)return;
  const fade=1-segment(t,23.14,23.76);
  star(c,0,0,r,t,fade,assets?.star);
  const illumination=segment(age,.08,.23)*(1-segment(age,.23,.9));
  if(illumination>0)glow(c,0,0,r*1.3,'255,198,93',illumination*.45);
  const grains=Array.from({length:8},()=>new Path2D());
  for(const p of morph) {
    if(age>p.life||age<.10)continue;
    const s=age-.10,fl=clamp(1-s/p.life)*segment(age,.1,.35);
    const start=r*p.x,sy=r*p.y;
    const distance=p.v*(1-Math.exp(-.85*s))/.85;
    const x=start*(1+s*.13)+Math.cos(p.a)*distance,y=sy*(1+s*.13)+Math.sin(p.a)*distance+22*s*s;
    const oldX=x-Math.cos(p.a)*p.v*.075,oldY=y-Math.sin(p.a)*p.v*.075;
    const path=grains[Math.min(7,Math.floor(fl*8))];
    path.moveTo(oldX,oldY);path.lineTo(x,y);
  }
  for(let i=0;i<grains.length;i++){
    c.strokeStyle='rgba(255,216,139,'+((i+.25)/8)+')';c.lineWidth=.7+i*.17;c.stroke(grains[i]);
  }
}
let letterParticles;
function glyphDust(){
  if(letterParticles)return letterParticles;
  const layer=document.createElement('canvas');
  layer.width=720;layer.height=200;
  const ctx=layer.getContext('2d');
  ctx.font='112px ChristmasScript, Georgia, serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('Feliz Natal!',360,100);
  const pixels=ctx.getImageData(0,0,720,200).data;
  const noise=rng(725);
  letterParticles=[];
  for(let y=2;y<200;y+=3)for(let x=2;x<720;x+=3){
    if(pixels[(y*720+x)*4+3]<80)continue;
    letterParticles.push({x:(x-360)/112,y:(y-100)/112,startX:noise()-.5,startY:noise()*.8-.55,delay:x/720+noise()*.38});
  }
  return letterParticles;
}
function greeting(c,t,w,h) {
  const a=segment(t,32.8,37.2);
  if(a<=0)return;
  c.save();c.globalAlpha=a;
  const size=Math.min(112,w*.15), y=-4+(1-a)*13;
  glow(c,0,y,Math.min(w*.54,360),'244,194,100',.19);
  for(const [x,y0,r,p] of dust){
    const xx=(x-.5)*w*.89, yy=(y0-.5)*Math.min(h*.62,440)+12*Math.sin(t*.45+p);
    const light=.17+.42*Math.pow(.5+.5*Math.sin(t*1.1+p),3);
    if(Math.abs(yy)<size*.57&&Math.abs(xx)<w*.41)continue;
    circle(c,xx,yy,r,'rgba(255,224,151,'+light+')');
    if(r>1.8)glow(c,xx,yy,7,'255,197,91',light*.29);
  }
  c.textAlign='center';c.textBaseline='middle';
  c.font=size+'px ChristmasScript, Georgia, serif';
  const targets=glyphDust();
  for(const p of targets){
    if(t>=37.4)break;
    const q=segment(t,32.4+p.delay,35.9+p.delay);
    const x=mix(p.startX*w,p.x*size,q), yy=mix(p.startY*h,p.y*size,q);
    circle(c,x,yy+y,.8+p.delay,'rgba(255,219,145,'+((1-q)*.83)+')');
  }
  c.globalAlpha=segment(t,35.5,37.5);
  const g=c.createLinearGradient(0,y-size*.5,0,y+size*.6);g.addColorStop(0,'#fff7dc');g.addColorStop(.48,'#fff1b2');g.addColorStop(1,'#c98b39');
  c.shadowColor='#e9b65d88';c.shadowBlur=18;c.fillStyle=g;
  c.fillText('Feliz Natal!',0,y,w*.89);
  c.shadowBlur=0;
  const yy=y+size*.73;const spread=Math.min(w*.28,175);
  const grad=c.createLinearGradient(-spread,0,spread,0);grad.addColorStop(0,'#fff1b000'); grad.addColorStop(.5,'#f4ce7b');grad.addColorStop(1,'#fff1b000');
  line(c,[[-spread,yy],[spread,yy]],grad,1);
  star(c,0,yy,6,t,.9);
  c.restore();
}
// Todas as coordenadas são unidades virtuais; o canvas se adapta a telas altas e largas.
export function render(c,width,height,t,assets=null) {
  const scale=Math.min(width/(assets?.tree?490:610),height/720);
  const w=width/scale,h=height/scale;
  const time=clamp(t,0,DURATION);
  c.setTransform(scale,0,0,scale,width/2,height/2);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const dark=segment(time,10,12.55),zoom=segment(time,17,23);
  if(dark<1)paper(c,w,h,assets?.desk);
  if(dark>0){c.save();c.globalAlpha=dark;night(c,w,h,time,assets,zoom*(1-segment(time,24.8,34.5)));c.restore();}
  const camera=starCamera(zoom,Math.min(w,h)*.43);
  if(time<23){
    c.save();
    c.translate(16*Math.sin(Math.PI*zoom),camera.offsetY);c.scale(camera.scale,camera.scale);
    const treeAlpha=segment(time,10,12.6);
    sketch(c,time,1-treeAlpha,w,assets);
    tree(c,time,treeAlpha*(1-segment(time,21.1,23)),w,h,zoom,assets);
    inkMagic(c,time,assets);
    // Re-renderiza a estrela isolada no mesmo ponto para evitar um salto visual.
    if(treeAlpha>0){
      c.save();c.globalAlpha=treeAlpha*(1-zoom);
      line(c,[[0,-232],[0,-201]],'#947437',2.2);
      for(let y=-218;y<-202;y+=2.5)line(c,[[-1.8,y],[1.8,y-1]],'#c9a561',.8);
      c.restore();
    }
    star(c,STAR.x,STAR.y,STAR.r,time,treeAlpha*segment(time,12,13.4),assets?.star);
    c.restore();
  }else if(time<25.7)transform(c,time,Math.min(w,h)*.43,assets);
  if(time>=24.35)fireworks(c,time,w,h);
  snowfall(c,w,h,time,segment(time,12,14)*(1-segment(time,19,22)+.32*segment(time,31,35)));
  greeting(c,time,w,h);
}
