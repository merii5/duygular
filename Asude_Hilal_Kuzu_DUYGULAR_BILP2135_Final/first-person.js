// Original 3D world: no external models, libraries or network assets.
const TAU=Math.PI*2, RAD=Math.PI/180;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), mix=(a,b,t)=>a+(b-a)*t;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const shade=(h,s)=>rgb(h).map(v=>clamp(v*s,0,1));
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const turnTowards=(from,to,dt,rate=8)=>from+angleDelta(from,to)*(1-Math.exp(-dt*rate));
export const SPOTS={
 fruit:{x:2.05,z:6.16,y:1.83,dx:2.35,dz:7.85},
 bakery:{x:4.2,z:2.65,y:1.83,dx:4.2,dz:4.45},
 dairy:{x:8.7,z:2.65,y:1.83,dx:8.7,dz:4.45},
 
 checkout:{x:9.75,z:5.87,y:2.0,dx:9.4,dz:9.15}
};
export const BLOCKS=[
 [0.7,3.25,3.65,5.8],[2.6,5.9,.6,2.15],[7.05,10.45,.6,2.15],
 [8.3,11.2,6.45,8.0],[1.72,2.38,5.98,6.42],[3.88,4.52,2.42,2.92],[8.38,9.02,2.42,2.92],[10.7,11.5,2.6,3.4],
 [.4,1.1,.5,1.2],[10.65,11.6,8.55,9.55],[.05,1.07,1.7,3.25],[11.0,11.95,3.65,5.65]
];
export function walkable(x,z){return x>.36&&x<11.64&&z>.36&&z<9.64&&!BLOCKS.some(([a,b,c,d])=>x>a-.24&&x<b+.24&&z>c-.24&&z<d+.24)}
// Small grid route search permits an accessible automatic walking shortcut.
export function routeTo(x,z,tx,tz){
 const s=.25,w=49,h=41,idx=(x,z)=>z*w+x,pt=i=>[i%w*s,Math.floor(i/w)*s];
 const nearest=(x,z)=>{let best=-1,dist=Infinity;for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const px=i*s,pz=j*s,d=(px-x)**2+(pz-z)**2;if(d<dist&&walkable(px,pz)){best=idx(i,j);dist=d}}return best};
 const start=nearest(x,z),end=nearest(tx,tz);if(start<0||end<0)return [];
 const from=new Int32Array(w*h).fill(-2);const queue=[start];from[start]=-1;
 for(let k=0;k<queue.length;k++){const cur=queue[k];if(cur===end)break;
 const a=cur%w,b=Math.floor(cur/w);for(const [i,j] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){if(i<1||j<1||i>=w-1||j>=h-1)continue;const n=idx(i,j);if(from[n]!==-2||!walkable(i*s,j*s))continue;from[n]=cur;queue.push(n)}}
 if(from[end]===-2)return [];let path=[];for(let i=end;i!==-1;i=from[i])path.push(pt(i));path.reverse();
 // Simplify path with line-of-sight checks, keeping a comfortable clearance.
 const clear=(a,b)=>{const len=Math.hypot(a[0]-b[0],a[1]-b[1]);for(let i=0;i<=Math.ceil(len/.08);i++){const f=Math.min(1,i*.08/Math.max(len,.001));if(!walkable(mix(a[0],b[0],f),mix(a[1],b[1],f)))return false}return true};
 let out=[],p=[x,z],i=0;while(i<path.length){let j=i;while(j+1<path.length&&clear(p,path[j+1]))j++;if(!clear(p,path[j])&&j===i)break;p=path[j];out.push(p);i=j+1}
 if(clear(p,[tx,tz]))out.push([tx,tz]);return out
}
class Mesh{
 constructor(){this.data=[];this.actors=[]}
 tri(a,b,c,color,light=1){const col=typeof color==="string"?shade(color,light):color;for(const p of [a,b,c])this.data.push(...p,...col)}
 quad(a,b,c,d,color,light=1){this.tri(a,b,c,color,light);this.tri(a,c,d,color,light)}
 box(x,y,z,w,h,d,col){const a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+d],e=[x,y,z+d],A=[x,y+h,z],B=[x+w,y+h,z],C=[x+w,y+h,z+d],E=[x,y+h,z+d];
 this.quad(a,b,c,e,col,.72);this.quad(A,E,C,B,col,1.13);
 this.quad(a,A,B,b,col,.79);this.quad(e,c,C,E,col,.97);this.quad(a,e,E,A,col,.86);this.quad(b,B,C,c,col,.94)}
 ellipsoid(x,y,z,rx,ry,rz,col,segments=12,rings=8){
 const p=(t,a)=>[x+rx*Math.sin(t)*Math.cos(a),y+ry*Math.cos(t),z+rz*Math.sin(t)*Math.sin(a)];
 for(let i=0;i<rings;i++)for(let j=0;j<segments;j++){const t=i*Math.PI/rings,T=(i+1)*Math.PI/rings,a=j*TAU/segments,A=(j+1)*TAU/segments;const light=.86+.18*Math.cos((t+T)/2)+.13*Math.sin((a+A)/2);this.quad(p(t,a),p(T,a),p(T,A),p(t,A),col,light)}
 }
 cylinder(x,y,z,rx,rz,h,col,n=14){for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,p=[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],q=[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],P=[p[0],y+h,p[2]],Q=[q[0],y+h,q[2]];this.quad(p,q,Q,P,col,.87+.11*Math.sin((a+b)/2));this.tri([x,y+h,z],P,Q,col,1.08)}}
 roof(x,y,z,w,h,d,col){let a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+d],e=[x,y,z+d],u=[x+w/2,y+h,z],v=[x+w/2,y+h,z+d];this.tri(a,b,u,col,.86);this.tri(e,v,c,col,.96);this.quad(a,u,v,e,col,.9);this.quad(b,c,v,u,col,1.06)}
 shadow(x,z,rx,rz,col="#d7c5a4"){this.ellipsoid(x,.012,z,rx,.006,rz,col,16,2)}
}
function plant(m,x,z,scale=1){m.cylinder(x,0,z,.24*scale,.23*scale,.43*scale,"#E38B73");m.cylinder(x,.42*scale,z,.04*scale,.04*scale,.62*scale,"#6E8650");for(let i=0;i<5;i++){const a=i*2.4;m.ellipsoid(x+Math.cos(a)*.22*scale,(.7+i*.13)*scale,z+Math.sin(a)*.22*scale,.23*scale,.13*scale,.2*scale,"#74B77A")}}
function person(m,x,z,shirt,skin,dir=1){ // faces along +z or -x; tiny toy characters
 m.shadow(x,z,.37,.3);
 m.box(x-.22,.02,z-.14,.19,.43,.29,"#657D99");m.box(x+.03,.02,z-.14,.19,.43,.29,"#657D99");
 m.box(x-.23,0,z+.02,.21,.13,.32,"#635A55");m.box(x+.03,0,z+.02,.21,.13,.32,"#635A55");
 m.ellipsoid(x,.72,z,.34,.39,.24,shirt);m.ellipsoid(x-.35,.7,z,.12,.24,.14,shirt);m.ellipsoid(x+.35,.7,z,.12,.24,.14,shirt);
 m.ellipsoid(x-.35,.47,z,.11,.12,.1,skin);m.ellipsoid(x+.35,.47,z,.11,.12,.1,skin);
 m.ellipsoid(x,1.27,z,.32,.36,.31,"#684237");
 m.ellipsoid(x,1.23,z+.13*dir,.289,.30,.26,skin);
 m.ellipsoid(x-.095,1.27,z+.35*dir,.026,.035,.026,"#493C39",8,4);m.ellipsoid(x+.095,1.27,z+.35*dir,.026,.035,.026,"#493C39",8,4);
 m.ellipsoid(x,1.13,z+.365*dir,.065,.017,.016,"#A76759",8,4);m.ellipsoid(x,1.50,z+.06*dir,.30,.13,.27,"#684237");
}
function fruit(m,x,y,z,type){
 if(type==="apple"){m.ellipsoid(x,y+.16,z,.17,.17,.17,"#EF4E42");m.cylinder(x,y+.30,z,.023,.023,.11,"#805C40",7);m.ellipsoid(x+.07,y+.39,z,.09,.026,.045,"#7CAA55",8,4)}
 if(type==="banana"){for(let i=0;i<3;i++)m.ellipsoid(x+(i-1)*.10,y+.11+Math.abs(i-1)*.04,z,.12,.09,.1,"#FBC332",8,5)}
 if(type==="carrot"){m.ellipsoid(x,y+.19,z,.08,.19,.08,"#F5812D",10,5);m.ellipsoid(x,y+.37,z,.10,.10,.09,"#6EB578",8,4)}
}
function packageGoods(m,x,y,z,type){const w=.27,d=.27;
 if(type==="milk"){m.box(x-w/2,y,z-d/2,w,.42,d,"#FFFDF2");m.box(x-w/2,y+.10,z-d/2-.003,w,.20,d+.006,"#27A5D6");m.roof(x-w/2,y+.42,z-d/2,w,.11,d,"#F8FFFF");m.box(x-.065,y+.50,z-.065,.13,.05,.13,"#377FA9");m.box(x-.105,y+.145,z+d/2+.009,.21,.10,.008,"#FFFDF2");m.ellipsoid(x,y+.18,z+d/2+.019,.033,.026,.005,"#2CA6D3",8,4);m.box(x-.07,y+.26,z+d/2+.008,.14,.025,.007,"#F5D882")}
 else if(type==="bread"){m.ellipsoid(x,y+.17,z,.22,.16,.14,"#D78A40",12,7);for(let j=-1;j<2;j++)m.ellipsoid(x+j*.1,y+.309,z,.015,.013,.09,"#F9D695",8,4)}
 else if(type==="bagel"){for(let i=0;i<8;i++)m.ellipsoid(x+.105*Math.cos(i*TAU/8),y+.08,z+.105*Math.sin(i*TAU/8),.077,.078,.077,"#C77D32",8,5)}
 else if(type==="croissant"){for(let j=-1;j<2;j++)m.ellipsoid(x+j*.12,y+.08+(.03*(1-Math.abs(j))),z+Math.abs(j)*.05,.09,.10,.11,"#EFAC43",10,6)}
 else if(type==="cheese"){m.box(x-.15,y,z-.135,.3,.14,.27,"#FFD43C");m.ellipsoid(x+.05,y+.14,z+.04,.045,.008,.045,"#D67E3B",8,4)}
 else if(type==="yogurt"){m.cylinder(x,y,z,.14,.14,.26,"#FFF9F0");m.cylinder(x,y+.26,z,.15,.15,.045,"#EC75AA");m.cylinder(x,y+.06,z,.143,.143,.13,"#F7A6C9",10);m.box(x-.07,y+.085,z+.144,.14,.056,.009,"#FFF6D9")}
}
function rack(m,x,z,w,col,goods){m.box(x,0,z,w,.16,1.37,"#CB9C57");m.box(x,.15,z,w,2.32,.13,col);m.box(x,.15,z,.14,2.32,1.37,col);m.box(x+w-.14,.15,z,.14,2.32,1.37,col);
 for(let level=0;level<3;level++){const y=.28+level*.74;m.box(x+.1,y,z+.08,w-.2,.12,1.27,"#FFE4AE");m.box(x+.1,y+.10,z+1.30,w-.2,.10,.055,"#CD9653");
 for(let k=0;k<3;k++){let xx=x+.30+k*(w-.45)/3;m.box(xx,y+.121,z+1.36,.49,.061,.014,"#FFFBE4");m.box(xx+.035,y+.14,z+1.375,.24,.018,.01,"#679285");m.box(xx+.33,y+.14,z+1.375,.1,.018,.01,"#D28A58")}
for(let k=0;k<3;k++)for(let j=0;j<3;j++)packageGoods(m,x+.33+(w-.65)*(k+.12)/3+j*.22,y+.22,z+1.00,goods[k])}
 m.box(x-.06,2.46,z-.04,w+.12,.15,1.46,col);m.box(x+.20,2.60,z+1.20,w-.40,.36,.1,col);m.box(x+.32,2.68,z+1.31,w-.64,.20,.025,"#FFF5D6");
}
// Original tiny 5x7 lettering, baked directly onto the physical sign faces.
const FONT5={A:["01110","10001","10001","11111","10001","10001","10001"],D:["11110","10001","10001","10001","10001","10001","11110"],U:["10001","10001","10001","10001","10001","10001","01110"],Y:["10001","10001","01010","00100","00100","00100","00100"],G:["01110","10001","10000","10111","10001","10001","01110"],L:["10000","10000","10000","10000","10000","10000","11111"],R:["11110","10001","10001","11110","10100","10010","10001"],M:["10001","11011","10101","10101","10001","10001","10001"],E:["11111","10000","10000","11110","10000","10000","11111"],V:["10001","10001","10001","10001","10001","01010","00100"],F:["11111","10000","10000","11110","10000","10000","10000"],I:["111","010","010","010","010","010","111"],N:["10001","11001","10101","10011","10001","10001","10001"],S:["01111","10000","10000","01110","00001","00001","11110"],T:["11111","00100","00100","00100","00100","00100","00100"],K:["10001","10010","10100","11000","10100","10010","10001"],Ü:["01010","00000","10001","10001","10001","10001","01110"]};
function letters(m,word,cx,cy,z,width,col){
 const chars=[...word];const units=chars.reduce((n,c)=>n+(FONT5[c]?.[0].length||3)+1,0)-1;const unit=Math.min(width/units,.026);let x=cx-units*unit/2;const y=cy+3.5*unit;
 for(const c of chars){const rows=FONT5[c];if(!rows){x+=4*unit;continue}for(let j=0;j<7;j++){const r=rows[j];for(let k=0;k<r.length;){if(r[k]==="0"){k++;continue}let e=k+1;while(e<r.length&&r[e]==="1")e++;const x0=x+k*unit,x1=x+e*unit,y0=y-j*unit,y1=y-(j+1)*unit;m.quad([x0,y1,z],[x1,y1,z],[x1,y0,z],[x0,y0,z],col,1);k=e;}}x+=(rows[0].length+1)*unit}
}
function animatedPerson(m,key,x,z,shirt,skin,hair,style){
 const actor={key,x,z,start:0,end:0,parts:[],phase:style*1.71};
 m.shadow(x,z,.43,.33,"#A8AA82");
 actor.start=m.data.length; const part=(name,pivot,fn)=>{const start=m.data.length;fn();actor.parts.push({name,pivot,start,end:m.data.length})};
 // Slightly bigger bodies, friendlier heads and distinct workwear.
 part("legs",[x,0,z],()=>{
  m.box(x-.22,.11,z-.12,.18,.51,.23,"#435C72");m.box(x+.04,.11,z-.12,.18,.51,.23,"#435C72");
  m.ellipsoid(x-.15,.105,z+.04,.14,.10,.21,"#384C50",8,5);m.ellipsoid(x+.15,.105,z+.04,.14,.10,.21,"#384C50",8,5)
 });
 part("torso",[x,.57,z],()=>{
  m.ellipsoid(x,.92,z,.30,.47,.235,shirt,12,7);
  m.box(x-.24,.57,z+.174,.48,.43,.065,style===1?"#F9D5A0":style===2?"#E1F6FB":"#FFF1C6");
  m.box(x-.19,.76,z+.235,.38,.035,.012,shirt);m.box(x-.12,.58,z+.241,.24,.15,.018,shirt);
  m.box(x-.17,1.04,z+.21,.135,.085,.034,"#FFF9DC");m.box(x-.15,1.075,z+.245,.095,.019,.012,"#416F65");
  m.cylinder(x,1.25,z,.105,.10,.17,skin,10);
 });
 for(const side of [-1,1]){
  const ax=x+side*.275,ay=1.18,az=z+.015;
  part(side===-1?"rightArm":"leftArm",[ax,ay,az],()=>{
   m.ellipsoid(ax+side*.06,1.04,z+.015,.13,.24,.132,shirt,9,5);
   m.ellipsoid(ax+side*.10,.79,z+.055,.101,.19,.103,skin,9,5);
   m.ellipsoid(ax+side*.105,.65,z+.10,.106,.112,.095,skin,9,5);
  })
 }
 const headY=1.57;
 part("head",[x,1.38,z],()=>{
  m.ellipsoid(x,headY,z-.018,.285,.333,.259,hair,13,8);
  m.ellipsoid(x,headY-.008,z+.075,.253,.285,.231,skin,13,8);
  for(const side of [-1,1])m.ellipsoid(x+side*.25,headY-.035,z+.025,.051,.084,.054,skin,8,5);
  m.ellipsoid(x,headY-.025,z+.30,.047,.055,.041,skin,8,5);
  // hair tufts and style variation
  m.ellipsoid(x-.045,headY+.225,z+.03,.255,.125,.225,hair,12,6);
  if(style===0||style===2){for(let i=0;i<3;i++)m.ellipsoid(x-.15+i*.13,headY+.18-(i===1?.022:0),z+.174,.11,.085,.12,hair,8,5)}
  if(style===1){m.ellipsoid(x-.12,headY+.21,z+.10,.18,.095,.15,hair,10,5)}
  if(style===3){m.ellipsoid(x+.04,headY+.29,z-.17,.13,.14,.13,hair,10,5)}
  for(const side of [-1,1]){m.ellipsoid(x+side*.116,headY-.078,z+.28,.046,.022,.008,"#EFA080",10,5)}
  // small curved smile (three connecting colored ellipsoids)
  for(let k=-1;k<=1;k++){m.ellipsoid(x+k*.036,headY-.115+Math.abs(k)*.010,z+.289,.025,.012,.009,"#A25449",8,5)}
 });
 part("eyes",[x,headY+.02,z],()=>{
  for(const side of [-1,1]){
   const xx=x+side*.086; m.ellipsoid(xx,headY+.025,z+.292,.045,.049,.015,"#FFF9EE",9,5);
   m.ellipsoid(xx,headY+.022,z+.305,.027,.034,.013,"#49362D",9,5);
   m.ellipsoid(xx-.009,headY+.035,z+.317,.009,.012,.004,"#FFF9EE",7,4);
  }
 });
 actor.end=m.data.length;m.actors.push(actor);
}
function market(){
 const m=new Mesh();
 // Room shell: warm floor tiles, four walls, a bright ceiling and high windows.
 for(let x=0;x<12;x++)for(let z=0;z<10;z++)m.box(x,-.07,z,.986,.07,.986,(x+z)%2?"#F2DCB4":"#FFF0D2");
 for(let x=0;x<12;x++)for(let z=0;z<10;z++){m.box(x,-.075,z,1,.035,1,"#CEB78E")}
 m.box(-.18,0,0,.18,4,10,"#78CFC1");m.box(12,0,0,.18,4,10,"#80CECD");m.box(0,0,-.18,12,4,.18,"#A9E4D9");
 m.box(0,0,10,4,4,.16,"#A9E4D9");m.box(8,0,10,4,4,.16,"#A9E4D9");m.box(4,3.15,10,4,.85,.16,"#A9E4D9");m.box(4,0,10,4,.10,.08,"#B8A186");
 m.quad([0,3.98,0],[12,3.98,0],[12,3.98,10],[0,3.98,10],"#FFF3D4",.96);
 for(let z=0;z<10;z+=2){m.box(0,.10,z,.055,.28,1.97,"#267F78");m.box(11.945,.10,z,.055,.28,1.97,"#267F78")}
 for(let x=0;x<12;x+=2)m.box(x,.10,0,1.95,.28,.05,"#267F78");
 for(const x of [1.25,6.0,10.75])for(const z of [2.6,7.4]){m.box(x-.8,3.84,z-.31,1.6,.12,.62,"#FBF6E1");m.box(x-.65,3.80,z-.21,1.3,.05,.42,"#FFF9DE")}
 for(const x of [.7,6.1,10.4]){m.box(x,2.8,.03,1.25,.85,.06,"#FFF4D6");m.box(x+.06,2.86,.10,1.13,.73,.025,"#74C9EF");m.box(x+.58,2.86,.13,.05,.73,.035,"#F9F4D7")}
 for(const z of [1.2,4.6,8.1]){m.box(.03,1.85,z,.06,1.45,1.45,"#FFF6DA");m.box(.10,1.94,z+.09,.035,1.27,1.27,"#80D8F3");m.box(.135,1.94,z+.69,.035,1.27,.07,"#FFF6DA");m.box(.135,2.51,z+.09,.035,.07,1.27,"#FFF6DA")}
 m.box(4.52,3.14,.045,2.96,.47,.09,"#168B7D");m.box(4.60,3.19,.14,2.80,.37,.035,"#FFE599");
 letters(m,"DUYGULAR",6.0,3.38,.179,1.95,"#1D6358");
 // Bright painted architecture. Wall tiles and continuous orange crown moulding.
 for(let z=0;z<10;z+=1.0){m.box(.02,.4,z,.045,.87,.985,z%2?"#44B9AE":"#55C5B5");m.box(11.94,.4,z,.045,.87,.985,z%2?"#44B9AE":"#55C5B5")}
 for(let x=0;x<12;x+=1)m.box(x,.4,.015,.985,.87,.048,x%2?"#44B9AE":"#55C5B5");
 for(let x=0;x<12;x+=1.5)m.box(x,3.74,.035,1.49,.15,.11,"#FFB34F");
 // Floor guidance stripes. The patterns end before the serving positions.
 for(let z=2.5;z<8.4;z+=.62){m.box(5.77,.008,z,.11,.008,.37,"#49C4B3");m.box(6.23,.008,z,.11,.008,.37,"#49C4B3")}
 for(let i=0;i<7;i++){m.box(3.52+i*.35,.01,5.97,.23,.009,.07,"#F7A849");m.box(7.35+i*.35,.01,4.98,.23,.009,.07,"#5FBDE4")}
 // Warm light pools and stylized ceiling pendants.
 for(const [x,z,col] of [[2,4.8,"#FFC55B"],[4.2,2.45,"#F4A844"],[8.75,2.4,"#54C7E7"],[9.75,7.05,"#FFB93B"]]){
   m.cylinder(x,3.42,z,.025,.025,.54,"#487A74",8);m.cylinder(x,3.32,z,.31,.31,.15,col,12);m.cylinder(x,3.30,z,.25,.25,.035,"#FFF7CB",12)
 }
 // Hanging green and melon pennants: decorations sit above the walking space.
 for(let i=0;i<11;i++){const x=.55+i*1.03,z=5.24,h=3.35;
 m.box(x-.13,h,z,.28,.035,.04,"#357C75");m.tri([x-.13,h,z],[x+.15,h,z],[x+.01,h-.28,z],["#F46958","#FFCB58","#3FC5BB","#75B8EC"][i%4],1);m.tri([x+.15,h,z+.01],[x-.13,h,z+.01],[x+.01,h-.28,z+.01],["#F46958","#FFCB58","#3FC5BB","#75B8EC"][i%4],.91)}

 // Architectural details: timber ceiling beams, recessed lighting, floor guides.
 for(const z of [1.75,5.0,8.25])m.box(0,3.65,z,12,.22,.17,"#CE985E");
 for(const x of [2.8,6,9.2]){m.box(x-.48,3.64,3.2,.96,.08,1.5,"#8DBAB7");m.box(x-.42,3.60,3.27,.84,.045,1.36,"#FFF6D5")}
 for(const z of [1.5,3.5,5.5,7.5,9.5]){m.box(.01,3.33,z,.06,.22,1.8,"#87B4A6");m.box(11.93,3.33,z,.06,.22,1.8,"#87B4A6")}
 for(const [x,z,w,d,col] of [[.67,3.63,2.62,2.21,"#C3A586"],[2.55,.7,3.43,1.52,"#C3A586"],[7,.7,3.52,1.52,"#C3A586"],[8.25,6.4,3,1.65,"#96B4AA"]])m.box(x-.08,.003,z-.08,w+.16,.012,d+.16,col);
 // Baked low-poly contact shadows just outside the existing fixtures.
 for(const [x,z,w,d] of [[.65,3.58,2.66,2.26],[2.56,.72,3.38,1.50],[7.01,.72,3.48,1.50],[8.23,6.39,3.04,1.70]]){
   m.box(x-.085,.011,z+d,.18+w,.009,.11,"#C9B48C");m.box(x+w,.011,z-.05,.10,.009,d+.09,"#C3B18C");
 }
 // Window views: layered miniature landscape instead of a flat blue panel.
 for(const z of [1.2,4.6,8.1]){m.box(.14,1.95,z+.11,.008,.30,1.23,"#9BC681");m.box(.15,2.18,z+.22,.01,.38,.35,"#83B27E");m.box(.15,2.06,z+.98,.01,.44,.23,"#75AB78")}

 // Entrance frame, mat, pretty plants.
 m.box(3.94,0,9.9,.13,3.17,.12,"#F2AA51");m.box(7.92,0,9.9,.13,3.17,.12,"#F2AA51");m.box(4.0,3.0,9.9,4,.17,.12,"#F2AA51");m.box(4.55,.018,8.65,2.9,.035,1.05,"#229D8F");
 plant(m,.78,.86,1.15);plant(m,11.15,3.0,1.05);plant(m,11.08,9.08,1.1);
 // Produce stall
 m.box(.7,0,3.65,2.55,.82,2.15,"#C67C42");m.box(.65,.80,3.59,2.65,.13,2.27,"#FFD18C");m.box(.77,.92,3.68,2.40,.14,2.1,"#E8AA57");
 for(let i=0;i<3;i++){let x=.81+i*.79;m.box(x,1.03,3.72,.76,.085,1.99,"#FFE1A4");m.box(x,1.10,3.72,.035,.19,2.0,"#BB7540");m.box(x,1.12,5.67,.76,.15,.06,"#B87832");
 m.box(x+.14,1.15,5.738,.45,.095,.016,"#FFF0C7");m.box(x+.18,1.18,5.754,.22,.022,.008,"#659080");for(let a=0;a<2;a++)for(let b=0;b<4;b++)fruit(m,x+.26+a*.32,1.13,3.96+b*.44,["apple","banana","carrot"][i]);}
 m.box(.76,.83,3.68,.13,1.80,.13,"#C98D64");m.box(.76,.83,5.59,.13,1.80,.13,"#C98D64");m.box(.66,2.63,3.61,2.67,.16,2.22,"#F15A59");for(let j=0;j<6;j++)m.box(.65+j*.45,2.8,3.6,.22,.07,2.24,j%2?"#FFB64A":"#FFF2DB");
 for(let j=0;j<6;j++){m.box(.75+j*.40,.19,5.805,.32,.57,.04,j%2?"#DF9D54":"#F6B66A")}
 m.box(.83,2.54,5.84,2.34,.36,.095,"#178D77");m.box(.90,2.60,5.94,2.20,.24,.03,"#FFDB70");letters(m,"MEYVE",2.0,2.72,5.972,1.44,"#21694D");
 for(let k=0;k<3;k++){m.box(.9+k*.79,.93,5.805,.62,.12,.035,["#E95C52","#FFCB3D","#F47F32"][k]);}
 rack(m,2.6,.77,3.3,"#EF952D",["bread","bagel","croissant"]);
 letters(m,"FIRIN",4.25,2.77,2.14,1.62,"#754116");
 rack(m,7.05,.77,3.4,"#39B6DC",["milk","cheese","yogurt"]);
 letters(m,"SÜT",8.75,2.77,2.14,1.18,"#15516E");
 // Low shelves stocked with boxes, tins and jars along side walls.
 for(const [x,z,col] of [[.05,1.7,"#E3A547"],[11.0,3.65,"#2BAC8B"]]){
 const depth=x<1?1.55:2.0;
 m.box(x,0,z,1.0,.18,depth,col);m.box(x+(x<1?0:.90),.18,z,.10,2.1,depth,col);
 for(let level=0;level<3;level++){let y=.24+level*.67;m.box(x,y,z,1,.10,depth,"#FFDC9F");for(let k=0;k<5;k++){let zz=z+.16+k*(depth-.3)/5;let xx=x+(x<1?.62:.35);
 if((k+level)%2){m.box(xx-.13,y+.10,zz-.10,.25,.38,.21,["#FFCB43","#E76C56","#39B9C1","#F6A33F","#E990B1"][k]);m.box(xx-.14,y+.20,zz-.11,.27,.11,.23,"#F6E9BD")}
 else{m.cylinder(xx,y+.10,zz,.12,.12,.32,["#EE744D","#7EC65E","#FFD65A","#54BCE2","#E678B1"][k],10);m.cylinder(xx,y+.41,zz,.125,.125,.035,"#D6D9CF",10)}}
 }
 m.box(x,2.24,z,1,.15,depth,col);
 }
 // Checkout desk with moving belt, receipt, cash register; staff behind.
 m.box(8.30,0,6.45,2.9,.83,1.55,"#18A395");m.box(8.23,.83,6.37,3.05,.13,1.71,"#FFF2CF");m.box(8.43,.97,6.63,1.35,.055,1.05,"#3F7774");for(let i=0;i<5;i++)m.box(8.46+i*.24,1.029,6.66,.025,.008,1,"#84B7AF");
 m.box(10.07,.97,6.76,.8,.21,.66,"#FBF3DE");m.box(10.29,1.18,6.9,.35,.35,.17,"#416466");m.box(10.32,1.22,6.882,.29,.25,.027,"#8BD2C0");m.box(8.9,1.03,7.15,.25,.017,.28,"#F9F7E9");
 // Customer-facing card reader and stacked paper bags.
 m.box(10.72,1.03,7.65,.27,.08,.22,"#526A65");m.box(10.75,1.11,7.67,.20,.028,.10,"#89D6BD");
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)m.box(10.76+i*.055,1.11,7.8+j*.027,.037,.018,.018,"#F0D593");
 for(let j=0;j<3;j++){m.box(8.46+j*.29,.99,6.45,.22,.45,.27,"#D1A16A");m.box(8.50+j*.29,1.43,6.49,.14,.025,.17,"#8B6A4F")}
 m.box(8.30,.25,8.005,2.90,.035,.03,"#507D72");m.box(8.52,.42,8.01,2.47,.23,.03,"#E4DAC0");

 m.box(11.0,0,6.48,.12,2.55,.12,"#D7BA83");m.box(8.5,2.52,6.45,2.64,.44,.12,"#FFB835");m.box(8.72,2.62,6.574,2.20,.20,.025,"#FFF5D8");
 letters(m,"KASA",9.82,2.74,6.605,1.34,"#704918");
 m.box(8.52,.47,8.047,2.47,.095,.018,"#FFCA4C");m.box(8.52,.39,8.05,2.47,.07,.019,"#E8FFF4");
 for(let i=0;i<3;i++)m.box(9.55+i*.18,.45,8.076,.11,.09,.009,"#268A7C");
 // Decorative plants stand inside the existing furniture footprints.
 plant(m,.99,5.3,.52);plant(m,11.12,6.72,.54);
 // Four independent articulated workers with different outfits and hair.
 animatedPerson(m,"fruit",2.05,6.16,"#169A7B","#EBC092","#623D2C",0);
 animatedPerson(m,"bakery",4.2,2.65,"#EB8435","#C9946E","#4A2F28",1);
 animatedPerson(m,"dairy",8.7,2.65,"#369AC9","#E2AB82","#85542F",2);
 animatedPerson(m,"checkout",9.75,5.87,"#EF7858","#D7A17A","#573B32",3);
 // Friendly color-coded aisle posts, little bunting and flower patterns.
 for(const [x,z,col] of [[6.4,1.1,"#F7B62E"],[10.9,4.6,"#F481A0"]]){m.cylinder(x,0,z,.055,.055,2.5,"#208E84");m.ellipsoid(x,2.53,z,.30,.30,.30,col,14,8)}
 return m
}
function tree(m,x,z,s=1){m.cylinder(x,0,z,.17*s,.16*s,1.65*s,"#A77055");m.ellipsoid(x,2.0*s,z,.69*s,.78*s,.66*s,"#72BA74");m.ellipsoid(x-.33*s,2.45*s,z+.05*s,.58*s,.63*s,.59*s,"#91CB75");m.ellipsoid(x+.36*s,2.31*s,z-.04*s,.57*s,.67*s,.58*s,"#7BC287")}
function house(m,x,z,w,d,h,wall,roof){m.box(x,0,z,w,h,d,wall);m.roof(x-.22,h,z-.19,w+.44,h*.48,d+.38,roof);m.box(x+w*.43,.01,z+d+.01,w*.22,h*.57,.045,"#A66E55");m.box(x+w*.11,h*.46,z+d+.018,w*.23,h*.28,.04,"#FFF6DB");m.box(x+w*.13,h*.48,z+d+.065,w*.19,h*.24,.02,"#97D9EE");m.box(x+w*.72,h*.46,z+d+.018,w*.17,h*.28,.04,"#FFF6DB");m.box(x+w*.74,h*.48,z+d+.06,w*.13,h*.24,.02,"#A2DAE5")}
function village(){const m=new Mesh();
 m.box(-40,-.26,-45,92,.26,100,"#86C277");
 for(const [x,z,s,c] of [[-13,-18,9,"#83B78F"],[3,-22,10,"#72B899"],[18,-17,12,"#86C7A7"],[31,-22,14,"#A7D6B0"],[-19,3,7,"#8BC58B"],[25,0,8,"#75B486"]])m.ellipsoid(x,-1,z,s,s*.51,s,c,18,10);
 // curved colored stepping-stone road into the market
 for(let z=-3;z<29;z+=1){const x=6.25+Math.sin(z*.12)*1.6;m.box(x-2.1,.012,z,4.2,.035,.99,z%2?"#F0CFA6":"#F5D9AE")}
 house(m,-1,-3.0,5,4,3.1,"#F3CE9C","#DF8D89");house(m,12,-2,5,4,3.8,"#F4C3C5","#83B9C7");house(m,-7,4,4.6,4,3.0,"#AACFBE","#ECA46D");house(m,18,4,4.6,4,3.0,"#F8DEA0","#BC91C8");
 // Market storefront with striped awning and warm windows.
 m.box(3,0,-3.7,6.6,3.7,5.1,"#F9D993");m.roof(2.65,3.7,-4,7.3,1.85,5.7,"#ECA18B");
 m.box(3.20,2.97,1.45,6.18,.45,.18,"#85C4AF");m.box(4.1,3.03,1.65,4.42,.32,.09,"#F8F4DC");
 m.box(5.35,.0,1.42,1.9,2.38,.10,"#83AFA4");m.box(5.48,.1,1.54,1.64,2.14,.05,"#B7E4E1");m.box(6.25,0,1.60,.08,2.35,.07,"#F9F3CB");
 for(const x of [3.4,7.48]){m.box(x,.80,1.43,1.70,1.37,.09,"#F9F7DE");m.box(x+.10,.9,1.54,1.5,1.17,.026,"#98CDDC");m.box(x+.83,.90,1.58,.06,1.17,.03,"#F9F7DE")}
 for(let i=0;i<14;i++)m.box(2.95+i*.48,2.53,1.44,.48,.20,1.12,i%2?"#FDF2CD":"#E89086");
 for(const [x,z,s] of [[-2,8,1.5],[.5,4,1.15],[.1,14,1.35],[11.6,6,1.1],[14,12,1.3],[16,16,1.8],[-6,-8,1.7],[18,-7,1.4],[-3,20,1.3]])tree(m,x,z,s);
 for(let i=0;i<48;i++){const x=(i%2?1:-1)*(2.7+(i%8)*.45)+6.3,z=3+(i*1.7)%21;const c=["#F5CF65","#EFA3AE","#FAF4CE","#C0ACDB"][i%4];m.cylinder(x,0,z,.021,.021,.17,"#659D6F",6);m.ellipsoid(x,.2,z,.09,.07,.09,c,7,4)}
 for(const [x,z] of [[4,7],[9.8,10],[3,15],[11.4,3]]){m.box(x,.05,z,.45,.4,.23,"#F9E8B9");m.box(x,.44,z,.45,.10,.23,"#DCA072");m.box(x+.2,0,z+.08,.05,.42,.05,"#B48560")}
 // Paper-like clouds with soft cream highlights; distant mountains.
 for(const [x,y,z,s] of [[-12,8,-20,2.5],[4,9.6,-17,2.0],[22,9,-20,2.4],[-5,7,-8,1.7],[16,7,-10,1.6]]){m.ellipsoid(x,y,z,1.3*s,.47*s,.66*s,"#FFF6E2",16,8);m.ellipsoid(x-.48*s,y+.32*s,z,.7*s,.52*s,.64*s,"#FFF8E8",14,8);m.ellipsoid(x+.4*s,y+.22*s,z,.69*s,.53*s,.61*s,"#FFF8E8",14,8)}
 return m
}
class Renderer{
 constructor(canvas,mesh){this.canvas=canvas;this.mesh=mesh;this.base=new Float32Array(mesh.data);this.mesh.data=new Float32Array(this.base);this.lastActors=0;this.gesture={key:"",kind:"",until:0};this.renderCost=0;this.gl=canvas.getContext("webgl",{antialias:true,alpha:false,preserveDrawingBuffer:true});if(!this.gl){this.ctx=canvas.getContext("2d");if(!this.ctx)throw Error("Canvas unavailable");this.fallback=document.createElement("canvas");this.fctx=this.fallback.getContext("2d");return}
 const gl=this.gl,compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const vs=compile(gl.VERTEX_SHADER,`attribute vec3 aPosition;attribute vec3 aColor;uniform vec3 uCamera,uRight,uUp,uForward;uniform vec2 uScale;varying vec3 vColor;varying float vDepth;void main(){vec3 rel=aPosition-uCamera;float d=dot(rel,uForward);gl_Position=vec4(dot(rel,uRight)*uScale.x,dot(rel,uUp)*uScale.y,1.003*d-.2003,d);vDepth=d;vColor=aColor;}`);
 const fs=compile(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vColor;varying float vDepth;uniform vec3 uFog;uniform float uFogFactor;void main(){float fog=clamp((vDepth-8.0)*uFogFactor,0.0,.50);gl_FragColor=vec4(mix(vColor,uFog,fog),1.0);}`);
 const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));this.program=program;gl.useProgram(program);this.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);gl.bufferData(gl.ARRAY_BUFFER,this.mesh.data,gl.DYNAMIC_DRAW);
 for(const [attr,offset] of [["aPosition",0],["aColor",12]]){let i=gl.getAttribLocation(program,attr);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,offset)}
 this.uniform={};for(const k of ["uCamera","uRight","uUp","uForward","uScale","uFog","uFogFactor"])this.uniform[k]=gl.getUniformLocation(program,k);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
 }
 resize(w,h){const d=Math.min(window.devicePixelRatio||1,1.7);this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);this.w=w;this.h=h;this.d=d;if(this.gl)this.gl.viewport(0,0,this.canvas.width,this.canvas.height);else{const ratio=Math.min(1,850/w,620/h);this.sw=Math.max(1,Math.round(w*ratio));this.sh=Math.max(1,Math.round(h*ratio));this.fallback.width=this.sw;this.fallback.height=this.sh;this.image=this.fctx.createImageData(this.sw,this.sh);this.depth=new Float32Array(this.sw*this.sh);this.pixels=new Uint32Array(this.image.data.buffer);this.lastSoftware=0;this.prevCamera=null}}
 view(cam,hero){const yaw=cam.yaw,pitch=cam.pitch,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);const right=[cy,0,sy],forward=[sy*cp,sp,-cy*cp],up=[-sy*sp,cp,cy*sp],f=1/Math.tan((hero?65:68)*RAD/2),scale=[Math.min(f/(this.w/this.h),1.14),Math.min(f,1.14*(this.w/this.h))],c=[cam.x,cam.y,cam.z];this.camera={right,forward,up,scale,c};return this.camera}
 project(x,y,z){const {right,forward,up,scale,c}=this.camera;const a=[x-c[0],y-c[1],z-c[2]],dot=v=>v.reduce((s,n,i)=>s+n*a[i],0),d=dot(forward);if(d<.14)return null;return {x:(.5+dot(right)*scale[0]/d*.5)*this.w,y:(.5-dot(up)*scale[1]/d*.5)*this.h,d}}
 animateActors(t,active,reduce){
 if(!this.mesh.actors.length||reduce||t-this.lastActors<31)return;
 this.lastActors=t;const base=this.base,arr=this.mesh.data,seconds=t/1000;
 for(const actor of this.mesh.actors){
 const phase=seconds+actor.phase,breath=Math.sin(phase*2.3)*.009;
 const tilt=Math.sin(phase*1.8)*.035;
 const blinkCycle=(phase%4.65+4.65)%4.65;
 const blink=blinkCycle<.21?Math.max(.11,Math.abs(blinkCycle-.105)/.105):1;
 const engaging=actor.key===this.gesture.key&&t<this.gesture.until,remaining=engaging?(this.gesture.until-t):0;
 const strength=engaging?Math.min(1,remaining/250):0;
 const wave=engaging?Math.sin(phase*8)*.16:0;
 for(const part of actor.parts){
  let rotation=0,dy=0,dz=0,squash=1;let [px,py,pz]=part.pivot;
  if(part.name==="head"||part.name==="eyes"){rotation=tilt;dy=breath;py=1.38}
  if(part.name==="eyes")squash=blink;
  if(part.name==="torso")dy=breath*.55;
  if(part.name==="rightArm"){rotation=-.05+Math.sin(phase*2)*.07-(this.gesture.kind==="handover"?1.18:1.95)*strength+wave*strength;dz=.10*strength;dy=breath}
  if(part.name==="leftArm"){rotation=.05+Math.sin(phase*1.7)*.065+(this.gesture.kind==="handover"?.65:.13)*strength;dy=breath}
  if(part.name==="legs")continue;
  const co=Math.cos(rotation),si=Math.sin(rotation);
  for(let j=part.start;j<part.end;j+=6){
   const xx=base[j]-px,yy=(part.name==="eyes"?(base[j+1]-part.pivot[1])*squash+part.pivot[1]:base[j+1])-py;
   arr[j]=px+xx*co-yy*si;arr[j+1]=py+xx*si+yy*co+dy;arr[j+2]=base[j+2]+dz;
  }
 }
 if(this.gl){this.gl.bindBuffer(this.gl.ARRAY_BUFFER,this.buffer);this.gl.bufferSubData(this.gl.ARRAY_BUFFER,actor.start*4,arr.subarray(actor.start,actor.end))}
 }
 }
 setGesture(key,kind="greet"){if(!key)return;this.gesture={key,kind,until:performance.now()+(kind==="handover"?1250:1900)}}
 draw(cam,hero,t=performance.now(),active="",reduce=false){const v=this.view(cam,hero),fog=hero?[.68,.85,.93]:[.86,.94,.86];if(this.gl){this.animateActors(t,active,reduce);const gl=this.gl;gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);for(const [k,a] of [["uCamera",v.c],["uRight",v.right],["uUp",v.up],["uForward",v.forward],["uFog",fog]])gl.uniform3fv(this.uniform[k],a);gl.uniform2fv(this.uniform.uScale,v.scale);gl.uniform1f(this.uniform.uFogFactor,hero?.013:.015);gl.drawArrays(gl.TRIANGLES,0,this.mesh.data.length/6);return}
 // Software z-buffer fallback: near-plane clipping and inverse-depth rasterization.
 // This makes the same world usable on browsers with WebGL disabled.
 const now=performance.now(),prev=this.prevCamera;
 const moved=!prev||Math.abs(prev.x-cam.x)+Math.abs(prev.y-cam.y)+Math.abs(prev.z-cam.z)+Math.abs(prev.yaw-cam.yaw)+Math.abs(prev.pitch-cam.pitch)>.00001;
 const animated=this.mesh.actors.length&&!reduce;
 if(prev&&now-this.lastSoftware<(moved?Math.max(48,this.renderCost*1.20):Math.max(this.gesture.until>t?185:340,this.renderCost*2.25)))return;
 if(!moved&&!animated)return;
 this.animateActors(t,active,reduce);
 this.prevCamera={...cam};this.lastSoftware=now;
 const W=this.sw,H=this.sh,pixels=this.pixels,depth=this.depth,arr=this.mesh.data;
 depth.fill(0);
 const pack=(r,g,b)=>(255<<24)|(clamp(Math.round(b*255),0,255)<<16)|(clamp(Math.round(g*255),0,255)<<8)|clamp(Math.round(r*255),0,255);
 if(hero){for(let y=0;y<H;y++){const t=y/H;pixels.fill(pack(mix(.61,.82,t),mix(.83,.94,t),mix(.92,.96,t)),y*W,(y+1)*W)}}else pixels.fill(pack(...fog));
 const [cx,cy,cz]=v.c,[rx,ry,rz]=v.right,[ux,uy,uz]=v.up,[fx,fy,fz]=v.forward,sx=v.scale[0]*W/2,sy=v.scale[1]*H/2;
 const cameraPoint=(i)=>{const x=arr[i]-cx,y=arr[i+1]-cy,z=arr[i+2]-cz;return [x*rx+y*ry+z*rz,x*ux+y*uy+z*uz,x*fx+y*fy+z*fz]};
 const clip=(poly)=>{let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],ins=a[2]>=.11,inn=b[2]>=.11;if(ins)out.push(a);if(ins!==inn){const t=(.11-a[2])/(b[2]-a[2]);out.push([mix(a[0],b[0],t),mix(a[1],b[1],t),.11])}}return out};
 const proj=p=>[W/2+p[0]*sx/p[2],H/2-p[1]*sy/p[2],1/p[2]];
 const raster=(a,b,c,col)=>{
  const dx1=b[0]-a[0],dy1=b[1]-a[1],dx2=c[0]-a[0],dy2=c[1]-a[1],den=dx1*dy2-dy1*dx2;
  if(Math.abs(den)<.07)return;
  const minX=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),maxX=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])));
  const minY=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),maxY=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  if(minX>maxX||minY>maxY)return;
  const du=dy2/den,dv=-dy1/den,eu=-dx2/den,ev=dx1/den;const q0=a[2],dq1=b[2]-q0,dq2=c[2]-q0;
  let ru=((minX+.5-a[0])*dy2-(minY+.5-a[1])*dx2)/den,rv=(dx1*(minY+.5-a[1])-dy1*(minX+.5-a[0]))/den;
  for(let y=minY;y<=maxY;y++,ru+=eu,rv+=ev){let u=ru,v=rv,idx=y*W+minX;for(let x=minX;x<=maxX;x++,u+=du,v+=dv,idx++){if(u>=-.00001&&v>=-.00001&&u+v<=1.00001){const q=q0+u*dq1+v*dq2;if(q>depth[idx]){depth[idx]=q;pixels[idx]=col}}}}
 };
 for(let i=0;i<arr.length;i+=18){let a=cameraPoint(i),b=cameraPoint(i+6),c=cameraPoint(i+12);if(a[2]<.11&&b[2]<.11&&c[2]<.11)continue;
  let poly=a[2]>=.11&&b[2]>=.11&&c[2]>=.11?[a,b,c]:clip([a,b,c]);if(poly.length<3)continue;
  const avg=(a[2]+b[2]+c[2])/3,blend=clamp((avg-8)*(hero?.013:.015),0,.5);
  const col=pack(mix(arr[i+3],fog[0],blend),mix(arr[i+4],fog[1],blend),mix(arr[i+5],fog[2],blend));
  const pp=poly.map(proj);for(let j=1;j<pp.length-1;j++)raster(pp[0],pp[j],pp[j+1],col)
 }
 this.fctx.putImageData(this.image,0,0);const g=this.ctx;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=true;g.drawImage(this.fallback,0,0,this.canvas.width,this.canvas.height);this.renderCost=performance.now()-now;

 }
 destroy(){if(this.gl){this.gl.deleteBuffer(this.buffer);this.gl.deleteProgram(this.program)}}
}
export class FirstPersonWorld{
 constructor(canvas,{hero=false,onAnchors=()=>{},onTravel=()=>{},onCancel=()=>{},onNear=()=>{},onMotion=()=>{}}={}){
 this.canvas=canvas;this.hero=hero;this.onAnchors=onAnchors;this.onTravel=onTravel;this.onCancel=onCancel;this.onNear=onNear;this.onMotion=onMotion;this.moving=false;this.reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
 this.cam={x:6.15,y:1.60,z:8.6,yaw:-.05,pitch:.02};this.renderer=new Renderer(canvas,hero?village():market());this.keys=new Set();this.controls=new Set();this.path=[];this.destination=null;this.last=0;this.start=performance.now();this.drag=null;this.near="";this.alive=true;this.resize=()=>{const r=canvas.getBoundingClientRect();this.renderer.resize(Math.max(1,r.width),Math.max(1,r.height))};this.observer=new ResizeObserver(this.resize);this.observer.observe(canvas);this.resize();
 this.bound=[];const on=(el,event,fn,opt)=>{el.addEventListener(event,fn,opt);this.bound.push(()=>el.removeEventListener(event,fn,opt))};
 if(!hero){const supported=["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"];on(window,"keydown",e=>{const key=e.key.toLowerCase();if(!supported.includes(key)||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;e.preventDefault();this.cancelRoute();this.keys.add(key)});on(window,"keyup",e=>this.keys.delete(e.key.toLowerCase()));on(window,"blur",()=>{this.keys.clear();this.controls.clear()});
 on(canvas,"pointerdown",e=>{this.cancelRoute();this.drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);canvas.classList.add("dragging")});
 on(canvas,"pointermove",e=>{if(!this.drag||e.pointerId!==this.drag.id)return;this.cam.yaw-=(e.clientX-this.drag.x)*.0047;this.cam.pitch=clamp(this.cam.pitch+(e.clientY-this.drag.y)*.004,-.56,.45);this.drag.x=e.clientX;this.drag.y=e.clientY});
 const end=()=>{this.drag=null;canvas.classList.remove("dragging")};on(canvas,"pointerup",end);on(canvas,"pointercancel",end);on(canvas,"lostpointercapture",end)
 }
 this.loop=t=>{if(!this.alive)return;this.tick(t);this.frame=requestAnimationFrame(this.loop)};this.frame=requestAnimationFrame(this.loop)
 }
 gesture(key,kind="greet"){this.renderer.setGesture(key,kind)}
 pressed(key,on=true){if(on){this.cancelRoute();this.controls.add(key)}else this.controls.delete(key)}
 cancelRoute(){if(this.destination){this.destination=null;this.path=[];this.onCancel()}}
 moveTo(key,callback){const s=SPOTS[key];if(!s)return;this.keys.clear();this.controls.clear();this.path=routeTo(this.cam.x,this.cam.z,s.dx,s.dz);this.destination={key,callback};this.onTravel(key);if(!this.path.length){this.destination=null;this.onCancel()}}
 walk(dx,dz){const c=this.cam,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));for(let i=0;i<steps;i++){const x=dx/steps,z=dz/steps;if(walkable(c.x+x,c.z))c.x+=x;if(walkable(c.x,c.z+z))c.z+=z}}
 tick(t){const dt=Math.min((t-(this.last||t))/1000,.23);this.last=t;const c=this.cam;
 if(this.hero){const e=this.reduce?0:((t-this.start)/1000)%18;const phase=(1-Math.cos(e/18*TAU))/2;c.x=9.0+Math.sin(e*.24)*.55;c.z=18.7-phase*7.5;c.y=3.25-phase*.65;c.yaw=Math.atan2(6.3-c.x,c.z-1.2);c.pitch=-.07+phase*.025;this.renderer.draw(c,true);const p=this.renderer.project(6.35,3.23,1.76);this.onAnchors({sign:p?{left:p.x/this.renderer.w*100,top:p.y/this.renderer.h*100,size:Math.max(11,Math.min(24,this.renderer.h*.27/p.d)),visible:true}:{visible:false}});return}
 let turn=0,fw=0,side=0;if(this.keys.has("w")||this.keys.has("arrowup")||this.controls.has("forward"))fw++;if(this.keys.has("s")||this.keys.has("arrowdown")||this.controls.has("back"))fw--;if(this.keys.has("a"))side--;if(this.keys.has("d"))side++;if(this.keys.has("arrowleft")||this.controls.has("left"))turn--;if(this.keys.has("arrowright")||this.controls.has("right"))turn++;c.yaw+=turn*1.7*dt;
 if(fw||side){let norm=Math.max(1,Math.hypot(fw,side));const speed=2.5*dt/norm;this.walk((Math.sin(c.yaw)*fw+Math.cos(c.yaw)*side)*speed,(-Math.cos(c.yaw)*fw+Math.sin(c.yaw)*side)*speed)}
 if(this.destination){const s=SPOTS[this.destination.key];if(this.path.length){const [x,z]=this.path[0],dx=x-c.x,dz=z-c.z,dist=Math.hypot(dx,dz);if(dist<.045)this.path.shift();else{let step=Math.min(dist,dt*4.6);this.walk(dx/dist*step,dz/dist*step);const yaw=Math.atan2(dx,-dz);c.yaw=turnTowards(c.yaw,yaw,dt,7);c.pitch=mix(c.pitch,.015,Math.min(1,dt*5))}}
 else{const yaw=Math.atan2(s.x-c.x,-(s.z-c.z)),delta=angleDelta(c.yaw,yaw);c.yaw=turnTowards(c.yaw,yaw,dt,10);c.pitch=mix(c.pitch,["fruit","bakery","dairy"].includes(this.destination.key)?-.025:.015,1-Math.exp(-dt*7));if(Math.abs(delta)<.055){const done=this.destination;this.destination=null;this.near=done.key;this.onNear(done.key);done.callback?.(done.key)}}}
 const moving=!!(fw||side||this.path.length);if(moving!==this.moving){this.moving=moving;this.onMotion(moving)}
 c.y=1.60+(!this.reduce&&moving?Math.sin(t*.012)*.022:0);this.renderer.draw(c,false,t,this.near,this.reduce);
 const anchors={};const productPoints={
 apple:[1.18,1.52,5.18],banana:[1.97,1.43,5.18],carrot:[2.76,1.56,5.18],
 bread:[3.25,1.68,1.8],bagel:[4.16,1.68,1.8],croissant:[5.06,1.68,1.8],
 milk:[7.70,1.76,1.8],cheese:[8.66,1.66,1.8],yogurt:[9.65,1.67,1.8]
 };for(const [key,[x,y,z]] of Object.entries(productPoints)){const p=this.renderer.project(x,y,z);anchors["product-"+key]=p&&p.x>32&&p.x<this.renderer.w-32&&p.y>35&&p.y<this.renderer.h-75&&p.d<3.9?{left:p.x/this.renderer.w*100,top:p.y/this.renderer.h*100,visible:true}:{visible:false}}
 let closest="",distance=Infinity;for(const [key,s]of Object.entries(SPOTS)){const p=this.renderer.project(s.x,s.y,s.z),d=Math.hypot(s.dx-c.x,s.dz-c.z);anchors[key]=p&&p.x>38&&p.x<this.renderer.w-38&&p.y>32&&p.y<this.renderer.h-100&&p.d<10?{left:p.x/this.renderer.w*100,top:p.y/this.renderer.h*100,near:d<1.55,visible:true}:{visible:false};if(d<1.48&&d<distance){closest=key;distance=d}}this.onAnchors(anchors);if(this.near!==closest){this.near=closest;this.onNear(closest)}
 }
 destroy(){this.alive=false;cancelAnimationFrame(this.frame);this.observer.disconnect();this.bound.forEach(f=>f());this.renderer.destroy()}
}
