// Free-flight decorations for the story entrance, independent of the market game.
const clampFlight=(value,min,max)=>Math.max(min,Math.min(max,value));
/** Move a balloon in viewport coordinates. Time is in seconds; no DOM dependency. */
export function advanceBalloon(b,dt,viewport,pointer=null,scrollDelta=0,random=Math.random){
 const small=viewport.width<=760, speed=small?.76:1;
 const size=b.size*(small?.58:1),radius=Math.max(small?76:120,size*1.85);
 b.age+=dt;
 if(pointer?.active){
  let dx=b.x-pointer.x,dy=b.y-pointer.y;
  let distance=Math.hypot(dx,dy);
  if(distance<radius){
   if(distance<.1){dx=b.vx>=0?1:-1;dy=-.6;distance=Math.hypot(dx,dy)}
   const force=1000*(1-distance/radius);
   b.pushX+=dx/distance*force*dt;b.pushY+=dy/distance*force*dt;
  }
 }
 const damp=Math.exp(-2.6*dt);
 b.pushX=clampFlight(b.pushX*damp,-175,175);
 b.pushY=clampFlight(b.pushY*damp,-175,175);
 b.x+=(b.vx*speed+Math.sin(b.age*1.35+b.phase)*16+b.pushX)*dt;
 b.y+=(b.vy*speed+Math.cos(b.age*.95+b.phase)*9+b.pushY)*dt-scrollDelta*.24*b.depth;
 // Move completely beyond a screen edge before reappearing at its opposite
 // edge. The crossfade-free wrap is invisible, so there are no on-screen jumps.
 const margin=size*1.45+8;
 if(b.x < -margin || b.x > viewport.width+margin){
  b.x=b.x<0?viewport.width+margin-1:-margin+1;
  b.y=viewport.height*(.12+random()*.76);
  b.pushX=b.pushY=0;
 }
 if(b.y < -margin || b.y > viewport.height+margin){
  b.y=b.y<0?viewport.height+margin-1:-margin+1;
  b.x=viewport.width*(.06+random()*.88);
  b.pushX=b.pushY=0;
 }
 return b;
}
export function createBalloonFlight(door,quietMotion){
 const fields=[...door.querySelectorAll(".balloon-field")].map(field=>({field,nodes:[...field.querySelectorAll(".float-balloon")]}));
 const ratio=(el,key)=>Number.parseFloat(el.style.getPropertyValue(key))/100;
 const states=fields[0].nodes.map((el,i)=>({
  el,desktopOnly:el.classList.contains("desktop-balloon"),
  desktopX:ratio(el,"--x"),desktopY:ratio(el,"--y"),
  mobileX:ratio(el,"--mobile-x"),mobileY:ratio(el,"--mobile-y"),
  size:parseFloat(el.style.getPropertyValue("--size")),depth:parseFloat(el.style.getPropertyValue("--depth")),
  vx:Number(el.dataset.vx),vy:Number(el.dataset.vy),phase:i*.92,age:0,pushX:0,pushY:0,x:0,y:0
 }));
 let frame=0,last=0,scroll=0,width=0,height=0,pointer={active:false,x:0,y:0};
 function clearPointer(){pointer.active=false}
 function trackPointer(e){
  if(door.hidden||quietMotion.matches)return;
  const r=door.getBoundingClientRect();
  pointer={active:true,x:e.clientX-r.left,y:e.clientY-r.top};
 }
 door.addEventListener("pointermove",trackPointer,{passive:true});
 door.addEventListener("pointerdown",trackPointer,{passive:true});
 door.addEventListener("pointerleave",clearPointer,{passive:true});
 door.addEventListener("pointercancel",clearPointer,{passive:true});
 door.addEventListener("pointerup",e=>{if(e.pointerType!=="mouse")clearPointer()},{passive:true});
 function resize(){
  const w=door.clientWidth,h=door.clientHeight;
  if(!w||!h)return false;
  if(w!==width||h!==height){
   const small=w<=760,changedLayout=width&&(width<=760)!==small;
   for(const b of states){
    if(width&&height&&!changedLayout){b.x=b.x*w/width;b.y=b.y*h/height}
    else{b.x=w*(small?b.mobileX:b.desktopX);b.y=h*(small?b.mobileY:b.desktopY)}
   }
   width=w;height=h;
  }
  return true;
 }
 function render(){
  const root=door.getBoundingClientRect();
  for(const {field,nodes} of fields){
   const rect=field.getBoundingClientRect();
   if(rect.bottom<root.top||rect.top>root.bottom)continue;
   states.forEach((b,i)=>{
    if(width<=760&&b.desktopOnly)return;
    nodes[i].style.transform="translate3d("+(b.x+root.left-rect.left).toFixed(1)+"px,"+(b.y+root.top-rect.top).toFixed(1)+"px,0) translate(-50%,-50%)";
   });
  }
 }
 function tick(now){
  frame=0;
  if(door.hidden||document.hidden||quietMotion.matches||!resize()){stop();return}
  const dt=last?Math.min(.05,(now-last)/1000):0;
  const delta=clampFlight(door.scrollTop-scroll,-150,150);scroll=door.scrollTop;
  last=now;
  for(const b of states)if(!(width<=760&&b.desktopOnly))advanceBalloon(b,dt,{width,height},pointer,delta);
  render();
  frame=requestAnimationFrame(tick);
 }
 function start(){
  if(door.hidden||document.hidden||quietMotion.matches||frame)return;
  if(!resize())return;
  clearPointer();last=0;scroll=door.scrollTop;
  door.classList.add("is-flying");
  render();frame=requestAnimationFrame(tick);
 }
 function stop(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;last=0;clearPointer();door.classList.remove("is-flying");
  for(const {nodes} of fields)for(const el of nodes)el.style.transform="";
 }
 quietMotion.addEventListener?.("change",()=>quietMotion.matches?stop():start());
 document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
 return {start,stop};
}
