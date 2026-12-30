import test from "node:test";
import assert from "node:assert/strict";
import {makeState,PRODUCT_LIST,PRODUCTS,beginService,setChannel,requestService,presentOffer,inspectOffer,rejectOffer,confirmOffer,counterStatus,greetCounter,scanProduct,payCounter,PICKUP_NOTICE,selectPickup,setSpeechPart,sendSpeechRequest,editSpeechRequest,clarifySpeech,openQueueVisual,advanceQueue} from "./logic.js";
import {SPOTS,routeTo,walkable} from "./first-person.js";
import {SIGN_EXAMPLES} from "./sign.js";
for(const mode of ["vision","hearing","speech"])test(mode+" görevli ve kasiyer akışı",()=>{
 const state=makeState(mode);
 assert.equal(counterStatus(state).kind,"missing");assert.equal(greetCounter(state),false);assert.equal(payCounter(state),false);
 for(const id of PRODUCT_LIST){
  const shelf=PRODUCTS[id].shelf;const s=beginService(state,shelf);
  assert.equal(confirmOffer(state).kind,"invalid");
  const method=mode==="vision"?"voice":mode==="hearing"?(id==="apple"?"sign":id==="milk"?"message":"picture"):"picture";
  assert(setChannel(state,method));
  if(mode==="hearing"){
   const n=PICKUP_NOTICE[shelf];assert.equal(requestService(state,id).kind,"invalid");
   assert.equal(selectPickup(state,n.labels.find(l=>l.id!==n.ready).id).kind,"wrong");assert.equal(state.basket.includes(id),false);
   if(method==="sign")assert(SIGN_EXAMPLES[id]);assert.equal(selectPickup(state,n.ready).kind,"offer");
  }else if(mode==="speech"){
   assert.equal(sendSpeechRequest(state).kind,"invalid");assert(setSpeechPart(state,"product",id));assert(setSpeechPart(state,"quantity",2));assert.equal(sendSpeechRequest(state).kind,"clarify");
   assert(editSpeechRequest(state));assert(setSpeechPart(state,"quantity",1));assert(setSpeechPart(state,"polite",true));
   assert.equal(sendSpeechRequest(state).kind,id==="apple"?"clarify":"offer");
   if(id==="apple"){assert.equal(clarifySpeech(state,"banana").kind,"wrong");assert.equal(clarifySpeech(state,"apple").kind,"offer")}
  }else assert.equal(requestService(state,id).kind,"offer");
  if(mode==="vision"){
   assert.equal(confirmOffer(state).kind,"inspect");assert(inspectOffer(state,"touch"));
   if(id==="apple"){assert.equal(s.offered,"banana");assert.equal(confirmOffer(state).kind,"wrong");assert.equal(rejectOffer(state).id,"apple");assert(inspectOffer(state,"taste"))}
   if(id==="milk")assert.equal(inspectOffer(state,"taste"),null);
  }
  assert.equal(confirmOffer(state).kind,"success");assert.equal(s.stage,"done");
  assert.equal(confirmOffer(state).kind,"invalid");
 }
 assert.equal(state.basket.length,3);
 if(mode==="hearing"){assert.equal(counterStatus(state).kind,"queueAnnouncement");assert.equal(greetCounter(state),false);assert.equal(advanceQueue(state),false);assert(openQueueVisual(state));assert.equal(counterStatus(state).kind,"queueWaiting");assert.equal(greetCounter(state),false);assert(advanceQueue(state));assert.equal(counterStatus(state).kind,"queueReady");}else assert.equal(counterStatus(state).kind,"greeting");
 assert(greetCounter(state));assert.equal(payCounter(state),false);
 assert.equal(scanProduct(state,"banana").kind,"invalid");
 for(const id of PRODUCT_LIST){assert.equal(scanProduct(state,id).kind,"success");assert.equal(scanProduct(state,id).kind,"invalid")}
 assert.equal(counterStatus(state).kind,"payment");assert.equal(counterStatus(state).total,23);assert(payCounter(state));assert(state.complete)
});
test("Defne yanlış ürün kartını düzeltebilir",()=>{
 const state=makeState("speech");beginService(state,"fruit");assert(setChannel(state,"picture"));
 assert.equal(setSpeechPart(state,"product","milk"),false);assert(setSpeechPart(state,"product","banana"));assert(setSpeechPart(state,"quantity",1));
 assert.equal(sendSpeechRequest(state).kind,"clarify");assert.equal(confirmOffer(state).kind,"invalid");assert.equal(state.basket.length,0);
 assert(editSpeechRequest(state));assert(setSpeechPart(state,"product","apple"));assert.equal(sendSpeechRequest(state).kind,"clarify");assert.equal(clarifySpeech(state,"apple").kind,"offer");assert.equal(confirmOffer(state).kind,"success");
});
test("Can ve Defne farklı etkileşimlerle ilerler",()=>{
 const can=makeState("hearing"),defne=makeState("speech");beginService(can,"fruit");beginService(defne,"fruit");
 assert.equal(selectPickup(can,"star").kind,"invalid");assert(setChannel(can,"sign"));
 assert.equal(setSpeechPart(can,"product","apple"),false);assert(setChannel(defne,"message"));
 assert.equal(selectPickup(defne,"star").kind,"invalid");assert.equal(confirmOffer(defne).kind,"invalid");
});
test("Marketin girişinden ve her reyondan diğerlerine güvenli rota",()=>{
 const points=[[6.15,8.6],...Object.values(SPOTS).map(s=>[s.dx,s.dz])];
 for(const [x,z] of points)for(const s of Object.values(SPOTS)){assert(walkable(s.dx,s.dz));const path=routeTo(x,z,s.dx,s.dz);assert(path.length>0);assert(path.every(([a,b])=>walkable(a,b)))}
});

import {advanceBalloon} from './balloons.js';
const balloonFixture=()=>({x:300,y:260,size:64,depth:1,vx:35,vy:-25,phase:0,age:0,pushX:0,pushY:0});
test('Balon, imleç olmadan da bir yöne doğru serbestçe uçar',()=>{
 const b=balloonFixture();for(let i=0;i<120;i++)advanceBalloon(b,1/60,{width:1000,height:800});
 assert(b.x>350);assert(b.y<240);
});
test('İmleç yaklaşınca balon uzaklaşır, kaydırma yüksekliği değiştirir',()=>{
 const base=balloonFixture(),repel=balloonFixture(),scrolled=balloonFixture();
 for(let i=0;i<12;i++){advanceBalloon(base,1/60,{width:1000,height:800});advanceBalloon(repel,1/60,{width:1000,height:800},{active:true,x:270,y:260})}
 assert(repel.x>base.x);advanceBalloon(scrolled,0,{width:1000,height:800},null,100);
 assert.equal(scrolled.y,236);
});
test('Ekrandan çıkan balon karşı taraftan yeniden girer',()=>{
 const b=balloonFixture();b.y=-120;
 advanceBalloon(b,.02,{width:1000,height:800},null,0,()=>.5);
 assert(b.y>800);assert(b.x>0&&b.x<1000);
});

import {createToy,stepToyPhysics} from './toy-physics.js';
const toyFixture=(x,y,r=20)=>({...createToy(x,y,r,()=>.5),vx:0,vy:0,spin:0});
test('Oyuncaklar yerçekimi ile düşer ve zeminin altında kalmaz',()=>{
 const b=toyFixture(200,20);
 stepToyPhysics([b],1/60,500,320);
 assert(b.y>20);assert(b.vy>0);
 for(let i=0;i<180;i++)stepToyPhysics([b],1/120,500,320);
 assert(b.y<=291&&b.y>270);
});
test('Çarpışan oyuncaklar birbirinden ayrılır ve momentum aktarır',()=>{
 const a=toyFixture(150,150),b=toyFixture(184,150);a.vx=100;
 stepToyPhysics([a,b],1/120,500,500);
 assert(b.x-a.x>38);assert(b.vx>0);assert(a.vx<100);
});
test('İmleç oyuncakları iter ve sınırları aşmalarına izin verilmez',()=>{
 const base=toyFixture(150,150),pushed=toyFixture(150,150);
 stepToyPhysics([base],1/60,500,500);
 stepToyPhysics([pushed],1/60,500,500,{active:true,x:100,y:150,force:5000});
 assert(pushed.x>base.x);assert(pushed.vx>base.vx);
 pushed.x=495;pushed.vx=400;stepToyPhysics([pushed],1/60,500,500);
 assert(pushed.x<=480);assert(pushed.vx<0);
});
