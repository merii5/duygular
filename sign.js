// Illustrative motion based on MEB's TİD dictionary hosted by TDK.
// Apple and bread: E.pdf, printed pages 97 and 94; milk: S.pdf, page 266.
// It is a simplified drawing of the individual word, not a sentence translator.
export const SIGN_EXAMPLES={
 apple:{word:"Elma",source:"https://tdk.gov.tr/wp-content/uploads/2012/07/E.pdf#page=5",description:"Elma işareti: kıvrık sağ el ağız hizasından yukarı hareket eder."},
 bread:{word:"Ekmek",source:"https://tdk.gov.tr/wp-content/uploads/2012/07/E.pdf#page=2",description:"Ekmek işareti: düz sağ el, karın hizasında sol el üstünde kesme hareketi yapar."},
 milk:{word:"Süt",source:"https://tdk.gov.tr/wp-content/uploads/2012/07/S.pdf#page=25",description:"Süt işareti: sağ el sol göğüs hizasında parmaklarını başparmağa doğru kapatıp açar."}
};
export class SignIllustrator{
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext("2d");this.id=null;this.raf=0;this.reduced=matchMedia("(prefers-reduced-motion: reduce)").matches}
 stop(){cancelAnimationFrame(this.raf);this.raf=0;this.id=null}
 play(id){this.stop();if(!SIGN_EXAMPLES[id]||!this.c)return;this.id=id;const start=performance.now();const loop=t=>{if(!this.id)return;this.draw(id,this.reduced?.65:((t-start)%2200)/2200);if(!this.reduced)this.raf=requestAnimationFrame(loop)};this.raf=requestAnimationFrame(loop)}
 draw(id,phase){
 const g=this.c;g.clearRect(0,0,300,255);const skin="#eab58e",shadow="#c58a69",shirt="#2e6259",shirt2="#3b7669",hair="#493b34";
 const ellipse=(x,y,rx,ry,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
 const line=(pts,w,color)=>{g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.strokeStyle=color;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
 const rect=(x,y,w,h,r,color)=>{g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 g.fillStyle="#c9e5da";g.fillRect(0,0,300,255);ellipse(150,251,102,12,"#a3c6b7");
 // Original cartoon character with visible hands, face and dark uniform.
 rect(91,111,118,145,33,shirt);rect(135,99,30,37,11,shadow);ellipse(150,66,43,47,hair);ellipse(109,69,8,13,skin);ellipse(191,69,8,13,skin);ellipse(150,71,37,43,skin);ellipse(150,41,39,19,hair);ellipse(134,66,4,5,"#493e38");ellipse(166,66,4,5,"#493e38");line([[150,67],[147,80],[152,81]],2,shadow);
 g.strokeStyle="#925b50";g.lineWidth=2.8;g.beginPath();g.arc(150,83,10,.22,Math.PI-.22);g.stroke();rect(171,140,17,9,3,"#f9df9d");
 const arm=(x,y,ex,ey,hx,hy)=>{line([[x,y],[ex,ey],[hx,hy]],23,shirt2);line([[ex*.35+hx*.65,ey*.35+hy*.65],[hx,hy]],18,skin)};
 // Hand from a palm and articulated finger strokes. Angles are local to wrist.
 const hand=(x,y,rot,curl=0,flat=false,left=false)=>{g.save();g.translate(x,y);g.rotate(rot);if(left)g.scale(-1,1);
 ellipse(0,-5,12,16,skin);
 const ff=[[-8,-13,18],[-3,-16,22],[3,-16,20],[9,-12,15]];
 for(const [fx,fy,len] of ff){const spread=flat?0:fx*.35;const bend=flat?0:curl;line([[fx,fy],[fx+spread,fy-len*.57],[fx+spread+4*bend,fy-len+len*.75*bend]],6.0,skin);line([[fx+spread,fy-len*.57],[fx+spread+4*bend,fy-len+len*.75*bend]],1.1,shadow)}
 line([[-9,-1],[-17,-8],[-13-2*curl,-18+9*curl]],7,skin);g.restore()};
 const t=(1-Math.cos(phase*Math.PI*2))/2;
 if(id==="apple"){
 // Right hand is viewer-left; curved fingertips facing speaker, raising from mouth.
 const hx=120,hy=100-15*t;arm(102,132,80,174,hx,hy);arm(198,132,215,180,218,218);hand(218,221,Math.PI,.6,false,true);hand(hx,hy,.32,.76);
 }
 if(id==="milk"){
 // Right hand crosses towards the speaker's left chest; fingers close and open.
 const hx=171,hy=150;arm(103,132,100,181,hx,hy);arm(198,132,219,181,217,215);hand(217,219,Math.PI,.5,false,true);hand(hx,hy,-.80,.15+.85*t);
 }
 if(id==="bread"){
 // Horizontal supporting left hand; straight right hand cuts forwards over it.
 arm(198,132,211,188,162,192);hand(158,191,-Math.PI/2,0,true,true);
 const hx=145-9*t,hy=173+9*t;arm(103,132,87,184,hx,hy);hand(hx,hy,-.07,0,true);
 }
 // One discreet circular progress indicator for the repeating example.
 g.fillStyle="#edf7ed";g.fillRect(22,244,256,4);g.fillStyle="#428c77";g.fillRect(22,244,256*phase,4);
 }
}
