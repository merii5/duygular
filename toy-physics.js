// Gravity, circular collision bounds and pointer impulses for the intro playground.
// Decorative physics is independent of the actual market game.
const TOY_COLORS=["#f0b93e","#6dc3a5","#e8877b","#82c6e2","#bfabe4","#f5dc8e","#369280"];
const TOY_KINDS=["sphere","cube","ring","star","capsule"];
const toyClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createToy(x,y,r,random=Math.random){
 return {x,y,r,vx:(random()-.5)*120,vy:0,angle:random()*Math.PI*2,spin:(random()-.5)*3,
  kind:TOY_KINDS[Math.floor(random()*TOY_KINDS.length)],color:TOY_COLORS[Math.floor(random()*TOY_COLORS.length)]};
}
export function stepToyPhysics(bodies,dt,width,height,pointer=null){
 const floor=height-9;
 for(const b of bodies){
  if(pointer?.active){
   let dx=b.x-pointer.x,dy=b.y-pointer.y,d=Math.hypot(dx,dy);
   const radius=pointer.radius||100;
   if(d<radius+b.r){
    if(d<.1){dx=1;dy=-1;d=Math.sqrt(2)}
    const impulse=(1-Math.min(1,d/(radius+b.r)))*(pointer.force||2500)*dt;
    b.vx+=dx/d*impulse;b.vy+=(dy/d-.46)*impulse;b.spin+=dx/d*impulse*.018;
   }
  }
  b.vy+=880*dt;b.vx*=Math.pow(.97,dt*60);b.spin*=Math.pow(.985,dt*60);
  b.vx=toyClamp(b.vx,-850,850);b.vy=toyClamp(b.vy,-900,1200);
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=b.spin*dt;
  if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.55}
  if(b.x>width-b.r){b.x=width-b.r;b.vx=-Math.abs(b.vx)*.55}
  if(b.y>floor-b.r){b.y=floor-b.r;b.vy=b.vy>21?-b.vy*.38:0;b.vx*=.89;b.spin*=.8}
 }
 // Resolve overlap and exchange momentum, twice for stable stacks.
 for(let pass=0;pass<2;pass++){
  for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
   const a=bodies[i],b=bodies[j],sum=a.r+b.r;
   let dx=b.x-a.x,dy=b.y-a.y;
   if(Math.abs(dx)>=sum||Math.abs(dy)>=sum)continue;
   let d2=dx*dx+dy*dy;if(d2>=sum*sum)continue;
   if(d2<.0001){dx=1;dy=0;d2=1;}
   const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,overlap=sum-d;
   const ma=1/(a.r*a.r),mb=1/(b.r*b.r),total=ma+mb;
   const correction=Math.max(0,overlap-.2)*.84;
   a.x-=nx*correction*ma/total;a.y-=ny*correction*ma/total;
   b.x+=nx*correction*mb/total;b.y+=ny*correction*mb/total;
   const relative=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
   if(relative<0){
    const impulse=-(1+(Math.abs(relative)>45?.35:0))*relative/total;
    a.vx-=impulse*ma*nx;a.vy-=impulse*ma*ny;b.vx+=impulse*mb*nx;b.vy+=impulse*mb*ny;
    a.spin-=ny*relative*.003;b.spin+=ny*relative*.003;
   }
  }
  for(const b of bodies){b.x=toyClamp(b.x,b.r,width-b.r);b.y=Math.min(b.y,floor-b.r);if(b.y>=floor-b.r&&b.vy>0)b.vy=0}
 }
}

function toyColor(hex,light){
 const n=parseInt(hex.slice(1),16),c=[n>>16,(n>>8)&255,n&255];
 return "rgb("+c.map(v=>Math.round(light>=0?v+(255-v)*light:v*(1+light))).join(",")+")";
}
function toyRounded(ctx,x,y,w,h,r){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);
}
function toyStar(ctx,r,inner=.52){
 ctx.beginPath();
 for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=r*(i%2?inner:1);const x=Math.cos(a)*q,y=Math.sin(a)*q;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
 ctx.closePath();
}
function drawToy(ctx,b){
 const r=b.r,c=b.color;
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.angle);
 const grad=ctx.createLinearGradient(-r*.7,-r*.9,r*.9,r*.9);
 grad.addColorStop(0,toyColor(c,.7));grad.addColorStop(.34,c);grad.addColorStop(1,toyColor(c,-.35));
 ctx.shadowColor="#4066573d";ctx.shadowBlur=4;ctx.shadowOffsetY=3;ctx.lineWidth=1;
 if(b.kind==="sphere"){
  const g=ctx.createRadialGradient(-r*.35,-r*.45,r*.08,0,0,r);
  g.addColorStop(0,toyColor(c,.86));g.addColorStop(.35,toyColor(c,.26));g.addColorStop(.76,c);g.addColorStop(1,toyColor(c,-.38));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
 }else if(b.kind==="ring"){
  ctx.strokeStyle=toyColor(c,-.4);ctx.lineWidth=r*.52;ctx.beginPath();ctx.arc(0,1.7,r*.72,0,Math.PI*2);ctx.stroke();
  ctx.shadowColor="transparent";ctx.strokeStyle=grad;ctx.beginPath();ctx.arc(0,-1,r*.72,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle=toyColor(c,.7);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,-1,r*.86,Math.PI,Math.PI*1.62);ctx.stroke();
 }else if(b.kind==="cube"){
  const s=r*1.4,off=r*.19;
  ctx.fillStyle=toyColor(c,-.35);toyRounded(ctx,-s/2+off,-s/2+off,s,s,r*.23);ctx.fill();
  ctx.shadowColor="transparent";ctx.fillStyle=grad;toyRounded(ctx,-s/2,-s/2,s,s,r*.23);ctx.fill();
  ctx.strokeStyle=toyColor(c,.62);ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(-s*.32,-s*.42);ctx.lineTo(s*.34,-s*.42);ctx.stroke();
 }else if(b.kind==="star"){
  ctx.fillStyle=toyColor(c,-.28);ctx.translate(1.5,2.5);toyStar(ctx,r);ctx.fill();ctx.translate(-1.5,-2.5);
  ctx.shadowColor="transparent";ctx.fillStyle=grad;toyStar(ctx,r);ctx.fill();ctx.strokeStyle=toyColor(c,.4);ctx.lineWidth=1;ctx.stroke();
 }else{
  ctx.fillStyle=grad;toyRounded(ctx,-r,-r*.61,2*r,1.22*r,r*.6);ctx.fill();
  ctx.shadowColor="transparent";ctx.fillStyle=toyColor(c,.65);toyRounded(ctx,-r*.61,-r*.40,r*.93,r*.16,r*.07);ctx.fill();
 }
 ctx.restore();
}
export function createToyPlayground(door,section,canvas,motion){
 const ctx=canvas?.getContext("2d");
 if(!ctx)return {stop(){}};
 let width=0,height=0,dpr=1,bodies=[],target=0,visible=false,frame=0,last=0,spawnTime=0;
 const pointer={active:false,x:0,y:0,force:2500,radius:108};
 function fit(){
  const w=Math.round(canvas.clientWidth),h=Math.round(canvas.clientHeight);if(w<50||h<50)return false;
  const p=Math.min(2,window.devicePixelRatio||1);
  if(w===width&&h===height&&p===dpr)return true;
  if(width&&height)for(const b of bodies){b.x*=w/width;b.y+=h-height;}
  width=w;height=h;dpr=p;canvas.width=Math.round(w*p);canvas.height=Math.round(h*p);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  target=toyClamp(Math.round(width/12),35,115);
  if(bodies.length>target)bodies.length=target;
  if(!bodies.length){
   // Lay a small, immediately visible row of toys before the animated rain.
   const n=Math.round(target*.66);
   for(let i=0;i<n;i++){
    const r=radius(),x=r+Math.random()*(width-2*r);
    const b=createToy(x,height-12-r-Math.random()*75,r);bodies.push(b);
   }
   for(let i=0;i<75;i++)stepToyPhysics(bodies,1/120,width,height);
  }
  return true;
 }
 function radius(){return width<640?12+Math.random()*11:17+Math.random()*12}
 function spawn(){
  const r=radius();
  bodies.push(createToy(r+Math.random()*(width-2*r),-r-Math.random()*65,r));
 }
 function paint(){
  ctx.clearRect(0,0,width,height);
  for(const b of bodies)drawToy(ctx,b);
  canvas.dataset.bodyCount=String(bodies.length);
 }
 function staticScene(){
  if(!fit())return;
  while(bodies.length<target)spawn();
  for(let i=0;i<380;i++)stepToyPhysics(bodies,1/120,width,height);
  paint();
 }
 function tick(now){
  frame=0;
  if(!visible||door.hidden||document.hidden||motion.matches)return;
  if(!fit())return;
  const dt=last?Math.min(.045,(now-last)/1000):1/60;last=now;
  spawnTime+=dt;
  while(bodies.length<target&&spawnTime>.055){spawnTime-=.055;spawn()}
  if(bodies.length>=target)spawnTime=0;
  stepToyPhysics(bodies,dt/2,width,height,pointer);
  stepToyPhysics(bodies,dt/2,width,height,pointer);
  paint();
  frame=requestAnimationFrame(tick);
 }
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;pointer.active=false}
 function start(){
  if(!visible||door.hidden||document.hidden)return;
  if(motion.matches){stop();staticScene();return}
  if(!frame)frame=requestAnimationFrame(tick);
 }
 function position(e,force){
  if(motion.matches)return;
  const rect=canvas.getBoundingClientRect();
  pointer.x=e.clientX-rect.left;pointer.y=e.clientY-rect.top;
  pointer.active=true;pointer.force=force;pointer.radius=e.pointerType==="touch"?90:108;
 }
 section.addEventListener("pointermove",e=>position(e,2450),{passive:true});
 section.addEventListener("pointerdown",e=>position(e,6000),{passive:true});
 for(const name of ["pointerleave","pointercancel"])section.addEventListener(name,()=>{pointer.active=false});
 section.addEventListener("pointerup",e=>{if(e.pointerType==="touch")pointer.active=false});
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?start():stop()},{root:door,threshold:.02}).observe(section);
 new ResizeObserver(()=>{if(visible&&motion.matches)staticScene()}).observe(canvas);
 document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
 motion.addEventListener?.("change",()=>{stop();start()});
 return {stop};
}
