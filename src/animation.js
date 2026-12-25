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
const random=rng(20261225);
const paperSpecks=Array.from({length:2000},()=>[random(),random(),.3+random()*1.25,.018+random()*.045]);
const stars=Array.from({length:180},()=>[random(),random(),.4+random()*1.75,random()*TAU,random()]);
const snow=Array.from({length:130},()=>[random(),random(),.6+random()*2.1,12+random()*39,random()*TAU]);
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
function glow(c,x,y,r,rgb,a=.6) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.18,'rgba('+rgb+','+a*.55+')');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function paper(c,w,h) {
  const g=c.createRadialGradient(-45,-90,35,0,0,Math.max(w,h)*.72);
  g.addColorStop(0,'#fff8e9');g.addColorStop(.65,'#f4e7d0');g.addColorStop(1,'#cbb291');
  c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);
  for(const [x,y,r,a] of paperSpecks){ c.fillStyle='rgba(91,56,27,'+a+')';c.fillRect((x-.5)*w,(y-.5)*h,r,r);}
}
function night(c,w,h,t) {
  const g=c.createLinearGradient(0,-h/2,0,h/2);
  g.addColorStop(0,'#030b18');g.addColorStop(.52,'#0b2138');g.addColorStop(1,'#162c3a');
  c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);
  glow(c,0,h*.22,Math.max(w,h)*.67,'30,79,87',.27);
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
    circle(c,xx,yy,r,'rgba(234,245,255,'+(0.23+r*.16)+')');
  }c.restore();
}
function hand(c,tip,alpha,scale=1) {
  if(alpha<=0)return;
  c.save();c.translate(...tip);c.scale(scale,scale);c.globalAlpha=alpha;
  // O nib permanece na origem. A caneta segue na direção superior direita.
  c.save();c.translate(17,12);c.shadowColor='#654c3255';c.shadowBlur=23;
  c.fillStyle='#654c3244';
  c.beginPath();c.ellipse(100,10,117,37,-.18,0,TAU);c.fill();c.restore();
  // Manga, punho e palma.
  c.beginPath();c.moveTo(137,-35);c.bezierCurveTo(176,-31,188,-7,232,2);c.lineTo(261,64);c.lineTo(181,87);c.lineTo(124,42);c.closePath();
  const sleeve=c.createLinearGradient(140,-40,230,80);sleeve.addColorStop(0,'#8e3340');sleeve.addColorStop(1,'#401d30');c.fillStyle=sleeve;c.fill();c.strokeStyle='#602638';c.lineWidth=2;c.stroke();
  c.beginPath();c.moveTo(140,-33);c.lineTo(163,-36);c.lineTo(190,53);c.lineTo(166,60);c.closePath();c.fillStyle='#e9dfca';c.fill();
  const skin=c.createLinearGradient(47,-92,155,55);skin.addColorStop(0,'#f4c7a3');skin.addColorStop(.5,'#dba17d');skin.addColorStop(1,'#b97661');
  c.beginPath();c.moveTo(166,52);c.bezierCurveTo(135,62,111,42,88,27);c.bezierCurveTo(65,11,39,-2,35,-22);c.bezierCurveTo(29,-44,49,-60,63,-72);c.bezierCurveTo(77,-86,98,-84,113,-71);c.bezierCurveTo(135,-56,143,-38,154,-27);c.bezierCurveTo(163,-16,171,23,166,52);c.closePath();c.fillStyle=skin;c.fill();c.strokeStyle='#9d6354';c.lineWidth=1.5;c.stroke();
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
  c.fillStyle='#efbd95';c.fill();c.strokeStyle='#9d6354';c.lineWidth=1.4;c.stroke();
  c.beginPath();c.moveTo(111,4);c.bezierCurveTo(96,-6,77,-1,64,-9);c.bezierCurveTo(49,-17,38,-7,42,4);c.bezierCurveTo(51,23,79,34,99,34);c.bezierCurveTo(110,29,118,15,111,4);c.closePath();
  c.fillStyle='#eab28c';c.fill();c.strokeStyle='#9d6354';c.stroke();
  c.beginPath();c.ellipse(54,1,9,5,.58,0,TAU);c.fillStyle='#f5cbb2';c.fill();
  c.beginPath();c.moveTo(118,-16);c.quadraticCurveTo(134,-5,139,13);c.strokeStyle='#b77c68';c.stroke();
  c.restore();
}
function sketch(c,t,a,w) {
  if(a<=0)return;c.save();c.globalAlpha=a;
  for(const s of strokes) {
    let p=clamp((t-s.from)/(s.to-s.from));
    if(t>=s.from)line(c,partialPath(s.pts,p),'#3d453d',2);
  }
  if(t<10){
    let tip=outline[0];
    for(let i=0;i<strokes.length;i++){
      const s=strokes[i];
      if(t>=s.from) {
        const p=clamp((t-s.from)/(s.to-s.from));
        tip=partialPath(s.pts,p).at(-1);
        const next=strokes[i+1];
        if(t>s.to&&next&&t<next.from){
          const q=segment(t,s.to,next.from);tip=[mix(tip[0],next.pts[0][0],q),mix(tip[1],next.pts[0][1],q)-8*Math.sin(Math.PI*q)];
        }
      }
    }
    tip=[tip[0]+(1-segment(t,0,.45))*100+segment(t,9.65,10)*200,tip[1]+(1-segment(t,0,.45))*70+segment(t,9.65,10)*100];
    hand(c,tip,segment(t,0,.35)*(1-segment(t,9.65,10)),clamp(w/1000,.65,1));
  }
  c.restore();
}
// Gera milhares de agulhas pequenas, fixas ao longo de ramos em camadas.
const branches=[];
const needles=[];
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
function star(c,x,y,r,t,a=1) {
  if(a<=0||r<=0)return;
  c.save();c.globalAlpha=a;
  const p=starPoints(x,y,r), pulse=.92+.08*Math.sin(t*2.1);
  glow(c,x,y,r*3.0,'255,192,78',.30*pulse);glow(c,x,y,r*1.6,'255,219,132',.38);
  for(let i=0;i<10;i++){
    const g=c.createLinearGradient(x,y-r,x,y+r);
    g.addColorStop(0,i%2?'#fff7bd':'#ffe4a1');g.addColorStop(1,i%2?'#cb7a22':'#f4bd59');
    polygon(c,[[x,y],p[i],p[(i+1)%10]],g);
  }
  polygon(c,p,null,'#fff1bb',1.1);
  circle(c,x,y,r*.055,'#fff8df');c.restore();
}
function tree(c,t,a,w,h,zoom) {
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
    const arr=['#be4e4a','#bf9355','#e5d4a9'];
    circle(c,o.x,o.y,o.r,arr[o.col]); circle(c,o.x-o.r*.28,o.y-o.r*.24,o.r*.23,'#fff1ca99');
    line(c,[[o.x,o.y-o.r-3],[o.x,o.y-o.r]],'#d7ba78',1);
  }
  for(const p of garlands)line(c,p,'#b08b50',1.6);
  for(const p of lights) {
    const on=segment(t,11+p.delay,11.7+p.delay);
    const intensity=on*(.64+.36*Math.sin(t*1.7+p.phase)**2);
    glow(c,p.x,p.y,17,rgb[p.color],intensity*.58);
    circle(c,p.x,p.y,2.7,'#6c705b');
    c.save();c.globalAlpha*=on;circle(c,p.x,p.y,2.7,colors[p.color]);circle(c,p.x-.4,p.y-.5,1.15,'rgba(255,252,237,'+intensity+')');c.restore();
  }
  c.restore();
}
// Partículas determinadas pela semente: buscar qualquer instante dá o mesmo efeito.
const fireworkPalette=['255,206,111','255,116,132','125,193,255','125,237,202','226,162,255','255,232,184'];
function makeBurst(time,x,y,color,speed,count,shape='sphere') {
  const particles=Array.from({length:count},(_,i)=>{
    const angle=TAU*i/count+(random()-.5)*.11;
    const v=speed*(.52+random()*.48);
    let radius=shape==='ring'?.9+random()*.1:1;
    return {angle,v:v*radius,life:1.65+random()*1.2,r:.7+random()*1.7,phase:random()*TAU};
  });
  return {time,x,y,color,particles,shape};
}
const bursts=[
 makeBurst(25.2,-.29,-.16,1,135,110),makeBurst(26.1,.29,-.20,2,150,115,'ring'),
 makeBurst(27.05,-.06,-.28,3,155,130),makeBurst(28.05,-.33,.03,0,170,145),
 makeBurst(29.0,.34,-.05,4,170,130),makeBurst(29.7,.08,.04,5,175,145,'ring'),
 makeBurst(30.5,-.22,-.23,2,160,120),makeBurst(31.13,.23,-.24,1,150,120),
 makeBurst(31.7,0,-.04,0,198,170)
];
const morph=Array.from({length:210},(_,i)=>{
  const a=TAU*i/210, edge=Math.floor(i/21)%10, b=starPoints(0,0,1);
  const f=random(), radial=Math.sqrt(random()),x=mix(b[edge][0],b[(edge+1)%10][0],f)*radial,y=mix(b[edge][1],b[(edge+1)%10][1],f)*radial;
  return {a,v:30+random()*150,x,y,r:.7+random()*2.3,life:1.4+random()*1.2};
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
    if(age<0||age>3)continue;
    if(age<.35)glow(c,x,y,38+age*90,color,(1-age/.35)*.35);
    for(const p of b.particles) {
      if(age>p.life)continue;
      const pos=s=>{ const d=p.v*spread*(1-Math.exp(-.9*s))/.9;return [x+Math.cos(p.angle)*d,y+Math.sin(p.angle)*d+31*s*s];};
      const a=pos(age),old=pos(Math.max(0,age-.16)),alpha=Math.pow(1-age/p.life,.65)*(.8+.2*Math.sin(age*19+p.phase)**2);
      line(c,[old,a],'rgba('+color+','+alpha*.7+')',p.r*.9);
      circle(c,a[0],a[1],p.r,'rgba('+color+','+alpha+')');
      if(p.r>1.9)glow(c,a[0],a[1],6,color,alpha*.32);
    }
  }
}
function transform(c,t,r) {
  const age=t-23;
  if(age<0)return;
  const fade=1-segment(t,23.12,23.75);
  star(c,0,0,r,t,fade);
  for(const p of morph) {
    if(age>p.life||age<.10)continue;
    const s=age-.10,fl=clamp(1-s/p.life)*segment(age,.1,.35);
    const start=r*p.x,sy=r*p.y;
    const x=start*(1+s*.25)+Math.cos(p.a)*p.v*s,y=sy*(1+s*.25)+Math.sin(p.a)*p.v*s+22*s*s;
    const oldX=x-Math.cos(p.a)*p.v*.075,oldY=y-Math.sin(p.a)*p.v*.075;
    line(c,[[oldX,oldY],[x,y]],'rgba(255,203,96,'+fl*.75+')',p.r);
    circle(c,x,y,p.r,'rgba(255,235,170,'+fl+')');
    if(p.r>1.8)glow(c,x,y,9,'255,188,76',fl*.4);
  }
}
function greeting(c,t,w,h) {
  const a=segment(t,33,36.2);
  if(a<=0)return;
  c.save();c.globalAlpha=a;
  const size=Math.min(112,w*.15), y=-4+(1-a)*13;
  glow(c,0,y,Math.min(w*.54,360),'244,194,100',.16);
  c.textAlign='center';c.textBaseline='middle';
  c.font='italic '+size+'px Georgia, "Times New Roman", serif';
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
export function render(c,width,height,t) {
  const scale=Math.min(width/610,height/720);
  const w=width/scale,h=height/scale;
  const time=clamp(t,0,DURATION);
  c.setTransform(scale,0,0,scale,width/2,height/2);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const dark=segment(time,10,12.55);
  if(dark<1)paper(c,w,h);
  if(dark>0){c.save();c.globalAlpha=dark;night(c,w,h,time);c.restore();}
  const zoom=segment(time,17,23), camera=starCamera(zoom,Math.min(w,h)*.43);
  if(time<23){
    c.save();
    c.translate(0,camera.offsetY);c.scale(camera.scale,camera.scale);
    const treeAlpha=segment(time,10,12.6);
    sketch(c,time,1-treeAlpha,w);
    tree(c,time,treeAlpha*(1-segment(time,21.1,23)),w,h,zoom);
    // Re-renderiza a estrela isolada no mesmo ponto para evitar um salto visual.
    star(c,STAR.x,STAR.y,STAR.r,time,treeAlpha*segment(time,12,13.4));
    c.restore();
  }else if(time<25.7)transform(c,time,Math.min(w,h)*.43);
  if(time>=24.35)fireworks(c,time,w,h);
  snowfall(c,w,h,time,segment(time,12,14)*(1-segment(time,19,22)+.32*segment(time,31,35)));
  greeting(c,time,w,h);
}
