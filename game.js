import {FirstPersonWorld} from "./first-person.js";
import {createBalloonFlight} from "./balloons.js";
import {createToyPlayground} from "./toy-physics.js";
import {PRODUCT_LIST,PRODUCTS,SHELVES,MODES,PRICES,SENSES,STAFF,makeState,beginService,channelsFor,setChannel,requestService,presentOffer,inspectOffer,rejectOffer,confirmOffer,counterStatus,greetCounter,scanProduct,payCounter,PICKUP_NOTICE,selectPickup,setSpeechPart,sendSpeechRequest,editSpeechRequest,clarifySpeech,openQueueVisual,advanceQueue} from "./logic.js";
import {SIGN_EXAMPLES,SignIllustrator} from "./sign.js";
const $=id=>document.getElementById(id);
const door=$("door"),choose=$("choose"),game=$("game"),result=$("result");
const friends={vision:"Elif",hearing:"Can",speech:"Defne"},locations={fruit:"Meyve",bakery:"Fırın",dairy:"Süt ürünleri",checkout:"Kasa"};
let state=null,world=null,near="",travel="",timer,leaving=false,voiceOn=false,musicOn=false,musicVersion=0;
let scanning=false,scanTimer,clueText="",sign=null;
// Original storybook music; play only after a user presses the button.
const themeMusic=$("themeMusic");
themeMusic.volume=.55;
function updateMusicButtons(failed=false){
 $("introSound").textContent=musicOn?"♫ Müziği kapat":failed?"♫ Müzik · tekrar dene":"♫ Müziği aç";
 $("introSound").setAttribute("aria-pressed",String(musicOn));
 $("music").setAttribute("aria-pressed",String(musicOn));
 $("music").title=musicOn?"Müziği kapat":"Müziği aç";
}
function stopMusic(){
 musicVersion++;
 themeMusic.pause();
 musicOn=false;
 updateMusicButtons();
}
function musicFailure(version){
 if(version!==musicVersion)return;
 stopMusic();
 if(!door.hidden)updateMusicButtons(true);
 else if(!game.hidden)notify("Müzik açılamadı. Oyuna devam edebilirsin.","warn");
}
function musicToggle(){
 if(musicOn||!themeMusic.paused){stopMusic();return}
 if(!game.hidden&&state?.mode==="hearing")return;
 const version=++musicVersion;
 musicOn=true;updateMusicButtons();
 // A late play promise must not resume music in Can's silent mode.
 try{
  Promise.resolve(themeMusic.play()).catch(()=>musicFailure(version));
 }catch{musicFailure(version)}
}
themeMusic.addEventListener("error",()=>{if(musicOn)musicFailure(musicVersion)});
themeMusic.addEventListener("play",()=>{if(!musicOn||(!game.hidden&&state?.mode==="hearing"))stopMusic()});
$("introSound").onclick=musicToggle;$("music").onclick=musicToggle;
function speak(message,queued=false){if(!voiceOn||!window.speechSynthesis)return;if(!queued)window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(message);u.lang="tr-TR";u.rate=.86;window.speechSynthesis.speak(u)}
$("voice").onclick=()=>{voiceOn=!voiceOn;$("voice").setAttribute("aria-pressed",String(voiceOn));if(!voiceOn)window.speechSynthesis?.cancel();else speak("Sesli yardım açık. Alışveriş listendeki ürünleri bul.")};
function notify(message,kind="",duration=5000){clearTimeout(timer);const t=$("toast");t.textContent=message;t.className="toast show "+kind;speak(message);timer=setTimeout(()=>{t.classList.remove("show")},duration)}
const quietMotion=matchMedia("(prefers-reduced-motion: reduce)");
const openingBubbles=$("bubbleReveal");
let revealTimer=0;
const balloonFlight=createBalloonFlight(door,quietMotion);
const toyPlayground=createToyPlayground(door,$("story-chapter"),$("toyWorld"),quietMotion);
quietMotion.addEventListener?.("change",()=>{if(quietMotion.matches)endBubbleReveal()});
function endBubbleReveal(){clearTimeout(revealTimer);door.classList.remove("reveal-playing")}
function playBubbleReveal(){
 clearTimeout(revealTimer);
 if(quietMotion.matches){endBubbleReveal();return}
 door.classList.add("reveal-playing");
 // Fallback as well as the animationend event: the overlay can never trap the page.
 revealTimer=setTimeout(endBubbleReveal,2050);
}
openingBubbles.addEventListener("animationend",e=>{if(e.target===openingBubbles&&e.animationName==="bubble-cover-end")endBubbleReveal()});
playBubbleReveal();balloonFlight.start();
document.querySelectorAll("[data-explore]").forEach(b=>b.onclick=()=>$("story-chapter").scrollIntoView({behavior:quietMotion.matches?"auto":"smooth"}));
function showSelection(mode=null){
 if(leaving)return;leaving=true;endBubbleReveal();door.classList.add("departing");
 setTimeout(()=>{
  door.hidden=true;balloonFlight.stop();toyPlayground.stop();door.classList.remove("departing");leaving=false;
  if(["vision","hearing","speech"].includes(mode))start(mode);
  else{choose.hidden=false;$("selectionTitle").focus?.()}
 },quietMotion.matches?0:1000);
}
$("enter").onclick=()=>showSelection();$("enterEnd").onclick=()=>showSelection();
document.querySelectorAll("[data-chapter-mode]").forEach(b=>b.onclick=()=>showSelection(b.dataset.chapterMode));
function showIntro(){choose.hidden=true;result.hidden=true;game.hidden=true;door.hidden=false;door.scrollTop=0;playBubbleReveal();balloonFlight.start()}
$("backIntro").onclick=showIntro;$("home").onclick=showIntro;
const pinMap={};
const signer=new SignIllustrator($("signCanvas"));
const bubble=$("staffBubble"),interaction=$("interaction"),body=$("interactionBody"),header=$("interactionHeader"),offerFloat=$("offerFloat");
function setupPins(){
 $("worldPins").replaceChildren();for(const [key,name] of Object.entries(locations)){
 const b=document.createElement("button");b.className="pin spot-pin";b.textContent=key==="checkout"?"Kasa ›":name+" · Görevli ›";b.hidden=true;b.onclick=()=>go(key);$("worldPins").append(b);pinMap[key]=b
 }
}
function setVoice(on){voiceOn=on;$("voice").setAttribute("aria-pressed",String(on));if(!on)window.speechSynthesis?.cancel()}
function start(mode){
 state=makeState(mode);near="";travel="";clueText="";scanning=false;clearTimeout(scanTimer);hideSign();choose.hidden=true;result.hidden=true;game.hidden=false;game.className=mode+"-mode";$("modeName").textContent=friends[mode]+" · "+MODES[mode].short;
 $("aid").hidden=mode!=="vision";$("aid").textContent="☀ Büyük işaretler";$("aid").setAttribute("aria-pressed","false");
 // Elif hears the optional spoken prompts by default. Can's simulated speech
 // channel is silent; the accessible on-screen alternatives remain available.
 setVoice(mode!=="hearing"&&!!window.speechSynthesis);
 if(mode==="hearing")stopMusic();
 $("voice").hidden=mode==="hearing";$("music").hidden=mode==="hearing";
 closeInteraction();setupPins();renderList();renderNav();
 try{world=new FirstPersonWorld($("world"),{onAnchors:positionPins,onTravel:key=>{travel=key;closeInteraction();renderNav();notify(locations[key]+" reyonuna gidiyoruz…","",2000)},onCancel:()=>{travel="";renderNav();refreshPanel()},onNear:key=>{if(near!==key){near=key;clueText="";refreshPanel();renderNav();if(key)world?.gesture(key,"greet")}},onMotion:moving=>game.classList.toggle("is-walking",moving)})}
 catch(e){notify("3B market açılamadı. Tarayıcıyı yenileyip tekrar deneyebilirsin.","warn",20000);console.error(e);return}
 notify(mode==="vision"?"Raflar çok bulanık. Reyondaki görevliye seslen ve ürünü duyularınla kontrol et.":mode==="hearing"?"Duyuruları duyamıyorsun. Görevlinin bilgisini yazıyla, resimle veya işaretle öğren.":"Görevliyi duyabiliyorsun. Ürün ve miktar kartlarıyla kendi isteğini oluştur.","",6500);
}
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>start(b.dataset.mode));
function renderList(){
 const list=$("list");list.replaceChildren();
 PRODUCT_LIST.forEach(id=>{const p=PRODUCTS[id],el=document.createElement("div");el.className="list-item"+(state.basket.includes(id)?" collected":"");const icon=document.createElement("span");icon.textContent=p.icon;el.append(icon,document.createTextNode((state.mode==="speech"?"1 ":"")+p.name));list.append(el)});
 $("progressText").textContent=state.basket.length+" / 3";$("progressFill").style.width=state.basket.length/3*100+"%";
 const cart=$("cartItems");cart.replaceChildren();for(const id of state.basket.filter(id=>!state.scanned.includes(id))){const span=document.createElement("span");span.textContent=PRODUCTS[id].icon;span.title=PRODUCTS[id].name;cart.append(span)}
}
function renderNav(){document.querySelectorAll("[data-go]").forEach(b=>b.classList.toggle("active",b.dataset.go===(travel||near)));$("navLabel").textContent=travel?locations[travel]+" yolunda…":state?.basket.length===3?(near==="checkout"?"Ürünleri kasiyere ver":"Tüm ürünler hazır! Kasaya git."):near&&SHELVES[near]?"Görevliyle iletişim kur":"Nereye gidelim?"}
function positionPins(anchors){
 if(!state)return;for(const [id,el] of Object.entries(pinMap)){const a=anchors[id];el.hidden=!a?.visible||!!travel||near===id;if(!el.hidden){el.style.left=a.left+"%";el.style.top=a.top+"%"}}
}
function go(key){
 if(!world||scanning)return;
 if(near===key&&!travel){refreshPanel(true);return}
 world.moveTo(key,()=>{travel="";near=key;clueText="";renderNav();refreshPanel(true)})
}
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
function hideSign(){signer.stop();$("signPanel").hidden=true;sign=null}
function showSign(id){if(!SIGN_EXAMPLES[id])return;sign=id;$("signName").textContent="TİD · "+SIGN_EXAMPLES[id].word;$("signSource").href=SIGN_EXAMPLES[id].source;$("signCanvas").setAttribute("aria-label",SIGN_EXAMPLES[id].description);$("signPanel").hidden=false;signer.play(id)}
$("signReplay").onclick=()=>{if(sign)signer.play(sign)};
$("signClose").onclick=()=>hideSign();
function closeInteraction(){interaction.hidden=true;bubble.hidden=true;offerFloat.hidden=true;hideSign()}
function refreshPanel(explicit=false){
 if(!state||travel||!near){closeInteraction();return}
 if(near==="checkout"){hideSign();offerFloat.hidden=true;renderCounter(explicit);return}
 if(!SHELVES[near]){closeInteraction();return}
 const s=beginService(state,near);renderService(s,explicit);
}
function sayBubble(text,read=false){const changed=bubble.textContent!==(text||"");bubble.hidden=!text;bubble.textContent=text||"";if(changed&&text)world?.gesture(near,"greet");if(read&&text)speak(text)}
function head(name,sub,change){
 interaction.hidden=false;header.replaceChildren();body.replaceChildren();
 const label=document.createElement("span");const dot=document.createElement("i");dot.className="staff-dot";label.append(dot,document.createTextNode(name+" · "+sub));header.append(label);
 if(change){const b=document.createElement("button");b.className="tiny";b.textContent="Yöntemi değiştir";b.onclick=change;header.append(b)}
}
function paragraph(message){const p=document.createElement("p");p.textContent=message;body.append(p);return p}
function row(){const r=document.createElement("div");r.className="action-row";body.append(r);return r}
function button(r,label,fn,css="",icon=null,disabled=false){const b=document.createElement("button");b.className="service-action "+css;b.disabled=disabled;if(icon){const a=document.createElement("span");a.className="pictogram";a.setAttribute("aria-hidden","true");a.textContent=icon;b.append(a)}b.append(document.createTextNode(label));b.onclick=fn;r.append(b);return b}
function staffName(s){return STAFF[s.shelf]}
function changeChannel(){hideSign();clueText="";state.service.stage="greeting";state.service.channel=null;renderService(state.service)}
const channelLabels={voice:"Seslen ve konuş",message:"Yazılı mesaj",picture:"Resimli kart",sign:"İşaret dili"};
const channelIcons={voice:"◖))",message:"💬",picture:"🖼️",sign:"🤟"};
function doneService(s,explicit){
 const name=staffName(s);hideSign();offerFloat.hidden=true;
 sayBubble(state.mode==="hearing"?name+" yazdı: Rica ederim!":name+": Rica ederim! Güle güle.",explicit);
 paragraph("Ürün alışveriş arabanda.");const r=row();const next=PRODUCT_LIST.find(id=>!state.basket.includes(id));button(r,next?locations[PRODUCTS[next].shelf]+" reyonuna git":"Kasaya git",()=>go(next?PRODUCTS[next].shelf:"checkout"))
}
function offeredService(s,explicit){
 hideSign();const p=PRODUCTS[s.offered],name=staffName(s);
 offerFloat.hidden=false;offerFloat.textContent=p.icon;offerFloat.className="offer-float";
 sayBubble(state.mode==="hearing"?name+" gösterdi: "+p.name+" hazır.":name+": Anladım! İşte bir "+p.name.toLocaleLowerCase("tr")+".",explicit);
 paragraph("Görevlinin getirdiği ürünü kontrol et.");const r=row();
 button(r,"✓ Sepete koy",()=>accept(s));button(r,state.mode==="hearing"?"Bilgiye tekrar bak":"İsteğimi düzelt",()=>{rejectOffer(state);renderService(s,true)},"secondary")
}
function labelTile(parent,label){
 const span=document.createElement("span");span.className="pickup-label";span.style.setProperty("--tag",label.color);
 const icon=document.createElement("b");icon.textContent=label.icon;icon.setAttribute("aria-hidden","true");span.append(icon,document.createTextNode(label.name));parent.append(span);
}
function renderHearingService(s,explicit){
 const name=staffName(s),notice=PICKUP_NOTICE[s.shelf],ready=notice.labels.find(l=>l.id===notice.ready),product=PRODUCTS[notice.target];
 head(name,locations[s.shelf]+" görevlisi",s.stage==="hearingInfo"?changeChannel:null);offerFloat.hidden=true;
 if(s.stage==="done"){doneService(s,explicit);return}
 if(s.stage==="offered"){offeredService(s,explicit);return}
 if(s.stage==="greeting"){
  hideSign();sayBubble("🔇 Görevli hangi etikette ürün hazır olduğunu söylüyor… Can duymuyor.");
  paragraph("Duyuruyu nasıl öğrenebilirsin?");const r=row();
  for(const [id,label,icon] of [["message","Yazılı açıklama","💬"],["picture","Görsel duyuru","🖼️"],["sign","İşaret dili","🤟"]])
   button(r,label,()=>{setChannel(state,id);renderService(s,true)},"card-action",icon);
  return
 }
 sayBubble(s.channel==="message"?name+" duyuruyu yazıya çevirdi.":s.channel==="sign"?name+" ürünün işaretini ve hazır etiketini gösteriyor.":name+" erişilebilir duyuru kartını gösteriyor.");
 const noticeBox=document.createElement("div");noticeBox.className="notice-card";noticeBox.setAttribute("role","status");body.append(noticeBox);
 const heading=document.createElement("strong");heading.textContent=s.channel==="message"?"💬 Yazılı duyuru":s.channel==="sign"?"🤟 İşaret örneği + hazır etiketi":"🖼️ Görsel duyuru";noticeBox.append(heading);
 if(s.channel==="message"){const p=document.createElement("p");p.textContent=product.name+" hazır! "+ready.name+" olan ürünü iste.";noticeBox.append(p)}
 else{const visual=document.createElement("div");visual.className="notice-visual";const pic=document.createElement("span");pic.textContent=product.icon+" "+product.name+" →";visual.append(pic);labelTile(visual,ready);noticeBox.append(visual)}
 if(s.channel==="sign"){if(sign!==notice.target||$( "signPanel").hidden)showSign(notice.target);const replay=document.createElement("button");replay.className="tiny";replay.textContent="↻ İşareti tekrar izle";replay.onclick=()=>showSign(notice.target);noticeBox.append(replay)}else hideSign();
 paragraph("Hangi etiketteki ürünü görevli getirsin?");const choices=row();
 notice.labels.forEach(label=>{const b=button(choices,label.name,()=>{const res=selectPickup(state,label.id);if(res.kind==="offer")renderService(s,true);else notify(res.message,"warn")}, "pickup-choice");b.style.setProperty("--tag",label.color);const marker=document.createElement("span");marker.className="pickup-mark";marker.textContent=label.icon;marker.setAttribute("aria-hidden","true");b.prepend(marker)});
}
function renderSpeechService(s,explicit){
 const name=staffName(s),d=s.draft;hideSign();offerFloat.hidden=true;
 head(name,locations[s.shelf]+" görevlisi",s.stage==="compose"?changeChannel:null);
 if(s.stage==="done"){doneService(s,explicit);return}
 if(s.stage==="offered"){offeredService(s,explicit);return}
 if(s.stage==="greeting"){
  sayBubble(name+": Merhaba! Ne almak istersin, kaç tane?",explicit);paragraph("Defne görevliyi duyuyor. İsteğini sesini kullanmadan oluştur.");
  const r=row();button(r,"Resimli iletişim kartları",()=>{setChannel(state,"picture");renderService(s,true)},"card-action","🖼️");button(r,"Yazılı mesaj",()=>{setChannel(state,"message");renderService(s,true)},"card-action","💬");return
 }
 if(s.stage==="clarify"){
  if(s.repair==="misunderstanding"){
   sayBubble(name+": Muz mu istemiştin? Doğru anlayamadım, bir daha gösterir misin?",explicit);paragraph("Görevli yanlış anladı. Bu kez şekli ve rengi anlatan kartı göster.");
   const r=row();button(r,"Kırmızı, yuvarlak elma",()=>{const x=clarifySpeech(state,"apple");if(x.kind==="offer")renderService(s,true);else notify(x.message,"warn")},"card-action","🍎");
   button(r,"Sarı, uzun muz",()=>{const x=clarifySpeech(state,"banana");notify(x.message,"warn")},"card-action","🍌");
  }else{
   sayBubble(name+": "+d.quantity+" tane "+PRODUCTS[d.product].name.toLocaleLowerCase("tr")+" istediğini anladım. Böyle mi?",explicit);
   paragraph(s.repair==="quantity"?"Listende her üründen 1 tane var. Miktar kartını düzelt.":"Bu ürün alışveriş listende yok. Ürün kartını değiştir.");
  }
  const r=row();button(r,"✏ İsteğimi düzenle",()=>{editSpeechRequest(state);renderService(s,true)},"secondary");return
 }
 const picture=s.channel==="picture";
 sayBubble(name+": İsteğini hazırlamanı bekliyorum.");
 const tray=document.createElement("div");tray.className="sentence-tray";tray.setAttribute("aria-label","Hazırladığın mesaj");body.append(tray);
 const title=document.createElement("strong");title.textContent=picture?"İletişim kartlarım":"Hazırladığım mesaj";tray.append(title);
 const slots=document.createElement("div");slots.className="sentence-slots";tray.append(slots);
 const slot=(value,placeholder,filled)=>{const el=document.createElement("span");el.className="sentence-slot"+(filled?" filled":"");el.textContent=value||placeholder;slots.append(el)};
 slot(d.product?(picture?PRODUCTS[d.product].icon+" ":"")+PRODUCTS[d.product].name:null,"Ürün",!!d.product);
 slot(d.quantity?d.quantity+" tane":null,"Miktar",!!d.quantity);
 slot(d.polite?"🙏 Lütfen":null,"Lütfen (isteğe bağlı)",d.polite);
 const products=row();products.classList.add("compose-row");
 SHELVES[s.shelf].items.forEach(id=>{const p=PRODUCTS[id];const b=button(products,p.name,()=>{setSpeechPart(state,"product",id);renderService(s)},"secondary part-button"+(d.product===id?" selected":""),picture?p.icon:null);b.setAttribute("aria-pressed",String(d.product===id))});
 const amount=row();amount.classList.add("compose-row");
 for(const q of [1,2]){const b=button(amount,q+" tane",()=>{setSpeechPart(state,"quantity",q);renderService(s)},"secondary part-button"+(d.quantity===q?" selected":""));b.setAttribute("aria-pressed",String(d.quantity===q))}
 const polite=button(amount,"🙏 Lütfen",()=>{setSpeechPart(state,"polite",!d.polite);renderService(s)},"secondary part-button"+(d.polite?" selected":""));polite.setAttribute("aria-pressed",String(d.polite));
 const actions=row();
 button(actions,picture?"Kartları görevliye göster":"Mesajı gönder",()=>{const x=sendSpeechRequest(state);if(x.kind==="invalid")notify(x.message,"warn");else renderService(s,true)},"",null,!d.product||!d.quantity)
}
function renderService(s,explicit=false){
 if(!s||near!==s.shelf||travel)return;
 if(state.mode==="hearing"){renderHearingService(s,explicit);return}
 if(state.mode==="speech"){renderSpeechService(s,explicit);return}
 const name=staffName(s);const change=s.stage!=="greeting"&&s.stage!=="done"?changeChannel:null;
 head(name,locations[s.shelf]+" görevlisi",change);
 offerFloat.hidden=s.stage!=="offered";
 if(s.stage!=="sign")hideSign();
 if(s.stage==="done"){
  sayBubble(name+": Rica ederim! Güle güle.",explicit);paragraph("Ürün alışveriş arabanda.");const r=row();const next=PRODUCT_LIST.find(id=>!state.basket.includes(id));button(r,next?locations[PRODUCTS[next].shelf]+" reyonuna git":"Kasaya git",()=>go(next?PRODUCTS[next].shelf:"checkout"));return
 }
 if(s.stage==="greeting"){
  if(state.mode==="hearing"){sayBubble("Görevli konuşuyor… ama Can sesini duyamıyor.");paragraph("Can, görevliyle nasıl anlaşsın?")}
  else if(state.mode==="vision"){sayBubble("Görevli: Merhaba, yardım ister misin?",explicit);paragraph("Elif, görevliye ne istediğini söyle.")}
  else{sayBubble("Görevli: Merhaba! Ne almak istersin?",explicit);paragraph("Defne, konuşmadan isteğini anlat.")}
  const r=row();channelsFor(state.mode).forEach(c=>button(r,channelLabels[c],()=>{setChannel(state,c);clueText="";renderService(s,true)},"card-action",channelIcons[c]));return
 }
 if(s.stage==="choices"){
  if(s.channel==="message"){sayBubble(name+" sana yazılı mesaj gönderdi: Merhaba! Ne almak istersin?");paragraph("Görevliye göndereceğin mesajı seç.")}
  else if(s.channel==="picture"){sayBubble(name+": İstediğin ürünün resmini bana göster.");paragraph("Bir ürün resmi gönder.")}
  else if(s.channel==="sign"){sayBubble(name+": İşaretle anlatabilirsin.");paragraph("Bu reyondaki işaret örneğini seç.")}
  else{sayBubble(name+": Ne almak istersin?",explicit);paragraph("Görevliye ürününü söyle.")}
  const r=row();
  const items=s.channel==="sign"?SHELVES[s.shelf].items.filter(id=>SIGN_EXAMPLES[id]):SHELVES[s.shelf].items;
  items.forEach(id=>{const p=PRODUCTS[id],label=s.channel==="message"?p.name+" alabilir miyim?":p.name;button(r,label,()=>{clueText="";const res=requestService(state,id);if(res.kind==="invalid"||res.kind==="wrong"){notify(res.message,"warn");return}if(s.channel==="voice"){speak(p.name+" alabilir miyim?");renderService(s,false);speak(bubble.textContent,true)}else renderService(s,true)},"card-action",s.channel==="voice"?null:p.icon)});
  return;
 }
 if(s.stage==="sign"){
  sayBubble("Can, "+PRODUCTS[s.requested].name.toLowerCase()+" işaretini gösteriyor.");paragraph("Sağdaki karakteri izle; sonra görevliye işaretle iste.");
  if(sign!==s.requested||$("signPanel").hidden)showSign(s.requested);
  const r=row();button(r,"İşaretle iste",()=>{presentOffer(state);renderService(s,true)});button(r,"Gösterimi tekrar aç",()=>showSign(s.requested),"secondary");
  return;
 }
 if(s.stage==="offered"){
  const id=s.offered,p=PRODUCTS[id];
  if(state.mode==="vision"){
   offerFloat.textContent="?";offerFloat.className="offer-float mystery";
   sayBubble(s.offered!==s.requested?name+": Burada iki meyve var. Önce bu ürünü beraber kontrol edelim.":name+": İşte ürünün; istersen önce kontrol edebilirsin.",explicit);
   paragraph("Elif ürünü net göremiyor. Duyularınla kontrol et.");
   const r=row(),senseNames={touch:"✋ Dokun",smell:"👃 Kokla",taste:"🍴 Tadım örneği",voice:"◖)) Tarif iste"};
   Object.keys(SENSES[id]).forEach(k=>button(r,senseNames[k],()=>{clueText=inspectOffer(state,k)||"";renderService(s);speak(clueText)},"secondary"));
   if(clueText){const clue=document.createElement("div");clue.className="clue";clue.setAttribute("role","status");clue.textContent=clueText;body.append(clue)}
   const r2=row();button(r2,"✓ Doğru, sepete koy",()=>accept(s),"",null,!s.inspected.length);button(r2,"Başka ürün iste",()=>{rejectOffer(state);clueText="";renderService(s,true)},"secondary");
  }else{
   offerFloat.textContent=p.icon;offerFloat.className="offer-float";
   const response=s.channel==="message"?name+" yazdı: "+p.name+" burada. Doğru mu?":s.channel==="picture"?name+" ürün resmini gösterdi: "+p.name:s.channel==="sign"?name+" işareti anladı ve ürünü gösterdi: "+p.name:name+": İşte "+p.name;
   sayBubble(response,explicit&&state.mode!=="hearing");paragraph(s.channel==="picture"?"Görevli istediğin resmi anladı. Ürünü kontrol et.":s.channel==="sign"?"Görevli işaretini anladı. Ürünü kontrol et.":"Görevlinin getirdiği ürünü kontrol et.");
   const r=row();button(r,"✓ Sepete koy",()=>accept(s));button(r,"Başka ürün iste",()=>{rejectOffer(state);renderService(s,true)},"secondary");
  }return
 }
}
function transferIntoCart(id){
 if(matchMedia("(prefers-reduced-motion: reduce)").matches||!offerFloat.animate)return;
 const from=offerFloat.getBoundingClientRect(),to=$("cart").getBoundingClientRect();if(!from.width||!to.width)return;
 const flying=document.createElement("div");flying.className="flying-product";flying.textContent=PRODUCTS[id].icon;flying.setAttribute("aria-hidden","true");game.append(flying);
 flying.style.left=from.left+from.width/2+"px";flying.style.top=from.top+from.height/2+"px";
 const dx=to.left+to.width/2-(from.left+from.width/2),dy=to.top+to.height/2-(from.top+from.height/2);
 const animation=flying.animate([{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:"translate(calc(-50% + "+dx+"px), calc(-50% + "+dy+"px)) scale(.45)",opacity:.9}],{duration:520,easing:"cubic-bezier(.22,.7,.27,1)"});
 animation.onfinish=()=>flying.remove();animation.oncancel=()=>flying.remove();
}
function accept(s){
 const res=confirmOffer(state);if(res.kind==="success"){transferIntoCart(s.offered);world?.gesture(near,"handover");clueText="";renderList();renderNav();renderService(s,true);notify("Görevli "+PRODUCTS[s.offered].name.toLocaleLowerCase("tr")+" ürününü alışveriş arabana koydu.","good",3600)}
 else{notify(res.message||"Ürünü tekrar kontrol et.","warn",5000)}
}
$("aid").onclick=()=>{if(!state||state.mode!=="vision")return;state.aid=!state.aid;game.classList.toggle("assisted",state.aid);$("aid").setAttribute("aria-pressed",String(state.aid));$("aid").textContent=state.aid?"✓ Büyük işaretler açık":"☀ Büyük işaretler";notify(state.aid?"Yüksek kontrastlı yönlendirmeler açık. Görme zorluğu devam ediyor.":"Büyük işaretleri kapattın.","good")};
function renderCounter(explicit=false){
 if(near!=="checkout"||travel){closeInteraction();return}
 const status=counterStatus(state),name=STAFF.checkout;
 head(name,"Kasiyer");
 if(status.kind==="missing"){
  sayBubble(name+": Önce alışverişini tamamlayalım.",explicit);paragraph("Henüz alışveriş listendeki bütün ürünleri almadın.");
  const missing=PRODUCT_LIST.find(id=>!state.basket.includes(id));const r=row();button(r,PRODUCTS[missing].name+" reyonuna git",()=>go(PRODUCTS[missing].shelf),"",PRODUCTS[missing].icon);return
 }
 if(status.kind==="queueAnnouncement"){
  sayBubble("🔇 Kasada sesli sıra anonsu yapılıyor. Can duymuyor.");
  paragraph("Hangi müşterinin sırası geldiğini nasıl öğrenebilirsin?");button(row(),"Görsel sıra ekranını aç",()=>{openQueueVisual(state);renderCounter(true)},"card-action","🔢");return
 }
 if(status.kind==="queueWaiting"||status.kind==="queueReady"){
  const ready=status.kind==="queueReady";
  sayBubble(ready?"Sıra ekranında senin numaran yandı!":"Sıra ekranını takip et.");
  const ticket=document.createElement("div");ticket.className="queue-ticket"+(ready?" queue-ready":"");ticket.setAttribute("role","status");body.append(ticket);
  for(const [label,n] of [["Senin sıra numaran",state.queue.ticket],["Şu an çağrılan",state.queue.current]]){const v=document.createElement("div"),caption=document.createElement("small"),number=document.createElement("strong");caption.textContent=label;number.textContent=String(n).padStart(2,"0");v.append(caption,number);ticket.append(v)}
  paragraph(ready?"Numaralar aynı. Artık sıra sende!":"Numaralar farklı. Sıranı bekle.");
  button(row(),ready?"Sıram geldi, kasaya geç":"Sırayı takip et",()=>{if(ready)greetCounter(state);else advanceQueue(state);renderCounter(true)});return
 }
 if(status.kind==="greeting"){
  const r=row();
  if(state.mode==="hearing"){sayBubble("Kasiyer konuşuyor… Can sesini duyamıyor.");paragraph("Kasiyerden yazılı bir mesaj iste.");button(r,"💬 Yazılı mesaj iste",()=>{greetCounter(state);renderCounter(true)})}
  else if(state.mode==="speech"){sayBubble(name+": Nasıl yardımcı olabilirim?",explicit);paragraph("Konuşmadan ödeme yapmak istediğini göster.");button(r,"Ödeme yapmak istiyorum",()=>{greetCounter(state);renderCounter(true)},"card-action","💳")}
  else{sayBubble(name+": Merhaba! Ürünlerini tek tek bana uzatabilirsin.",explicit);paragraph("Kasiyerden ürünleri okutmasını iste.");button(r,"Ürünlerimi vereceğim",()=>{greetCounter(state);renderCounter(true)})}
  return
 }
 if(status.kind==="handover"){
  sayBubble(state.mode==="hearing"?name+" yazdı: Ürünlerini tek tek bana ver.":name+": Ürünlerini tek tek bana uzat.",explicit);paragraph(scanning?"Kasiyer ürünü okutuyor…":"Arabadaki ürünü seç ve kasiyere ver. Okutulan: "+state.scanned.length+" / 3");
  const r=row();for(const id of state.basket.filter(id=>!state.scanned.includes(id)))button(r,PRODUCTS[id].name+" ver",()=>handover(id),"card-action",PRODUCTS[id].icon,scanning);return
 }
 if(status.kind==="payment"){
  sayBubble(state.mode==="hearing"?name+" yazdı: Toplam "+status.total+" oyun parası.":name+": Toplam "+status.total+" oyun parası.",explicit);
  paragraph("Bütün ürünler okutuldu. Şimdi ödeme yap.");const r=row();button(r,"💳 Kartı uzat · "+status.total,()=>{if(payCounter(state))finish()});return
 }
}
function handover(id){
 if(scanning||near!=="checkout"||!state||!state.basket.includes(id)||state.scanned.includes(id))return;
 scanning=true;world?.gesture("checkout","handover");const scan=$("scanItem");scan.hidden=false;scan.textContent=PRODUCTS[id].icon;renderCounter();
 const expectedState=state;scanTimer=setTimeout(()=>{if(state!==expectedState||game.hidden)return;const res=scanProduct(state,id);scanning=false;scan.hidden=true;renderList();renderNav();if(near==="checkout")renderCounter(true);notify(res.message,res.kind==="success"?"good":"warn",3000)},850);
}
function finish(){
 if(!state?.complete)return;clearTimeout(scanTimer);world?.destroy();world=null;closeInteraction();$("scanItem").hidden=true;game.hidden=true;result.hidden=false;$("resultMode").textContent=friends[state.mode]+" ile üç ürünü alıp kasiyere verdin. Ödemen tamamlandı."; $("resultLesson").textContent=MODES[state.mode].solution;clearTimeout(timer);speak("Alışveriş tamam! "+MODES[state.mode].solution)
}
function leave(){world?.destroy();world=null;clearTimeout(timer);clearTimeout(scanTimer);scanning=false;$("scanItem").hidden=true;closeInteraction();window.speechSynthesis?.cancel();game.hidden=true;result.hidden=true;choose.hidden=false}
$("exit").onclick=leave;$("again").onclick=leave;
document.querySelectorAll("[data-move]").forEach(b=>{const key=b.dataset.move;b.onpointerdown=e=>{e.preventDefault();if(scanning)return;b.setPointerCapture(e.pointerId);world?.pressed(key,true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>world?.pressed(key,false);b.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!scanning)world?.pressed(key,true)}};b.onkeyup=e=>{if(e.key===" "||e.key==="Enter")world?.pressed(key,false)}});
