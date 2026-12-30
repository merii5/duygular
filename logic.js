export const PRODUCT_LIST = ["apple","milk","bread"];
export const PRODUCTS = {
 apple:{name:"Elma",icon:"🍎",shelf:"fruit"},
 banana:{name:"Muz",icon:"🍌",shelf:"fruit"},
 carrot:{name:"Havuç",icon:"🥕",shelf:"fruit"},
 milk:{name:"Süt",icon:"🥛",shelf:"dairy"},
 cheese:{name:"Peynir",icon:"🧀",shelf:"dairy"},
 yogurt:{name:"Yoğurt",icon:"🥣",shelf:"dairy"},
 bread:{name:"Ekmek",icon:"🍞",shelf:"bakery"},
 bagel:{name:"Simit",icon:"🥯",shelf:"bakery"},
 croissant:{name:"Kruvasan",icon:"🥐",shelf:"bakery"}
};
export const SHELVES = {
 fruit:{name:"Meyve",icon:"🍎",items:["apple","banana","carrot"]},
 dairy:{name:"Süt ürünleri",icon:"🥛",items:["milk","cheese","yogurt"]},
 bakery:{name:"Fırın",icon:"🍞",items:["bread","bagel","croissant"]}
};
export const MODES = {
 vision:{title:"Görme deneyimi",short:"Görme",icon:"👁️",color:"#ffe1a8",edge:"#dfb96b",description:"Ürünleri görevlinin tarifi, dokunma, koklama ve tadım ipuçlarıyla kontrol et.",barrier:"Raf ve ürünler çok bulanık; görevliye danışıp farklı duyularını kullan.",aid:"Büyük işaretleri aç",solution:"Sesli tarifler, dokunma ipuçları ve net yönlendirmeler ürünleri seçmeyi kolaylaştırabilir. Önce yardım isteyip istemediğini sormak önemlidir.",tip:"Büyük işaretler herkesin markette daha rahat dolaşmasına yardımcı olur."},
 hearing:{title:"İşitme deneyimi",short:"İşitme",icon:"👂",color:"#c7e8ed",edge:"#91c5c8",description:"Sesle verilen bilgiyi yazı, görsel etiket ve işaret örneğiyle öğren.",barrier:"Reyondaki duyuruları ve kasa sıra anonsunu duyamıyorsun.",aid:"Yazılı anonsu aç",solution:"Yazılı duyurular, görsel sıra ekranları ve Türk İşaret Dili gibi iletişim yolları bilgiyi daha erişilebilir kılar.",tip:"Sesli mesajların yanında yazılı bilgi vermek herkesin dahil olmasını sağlar."},
 speech:{title:"İletişim deneyimi",short:"İletişim",icon:"💬",color:"#f4d7ed",edge:"#cca9cb",description:"Ürün ve miktar kartlarını birleştir; görevli seni yanlış anlarsa isteğini başka bir kartla açıkla.",barrier:"Market çalışanına konuşmadan ne istediğini anlatman gerekiyor.",aid:"Resimli iletişim kartları",solution:"Konuşmadan da resim, yazı ve iletişim kartlarıyla isteklerimizi anlatabiliriz. Birini anlamadığımızda sabırla dinleyip doğrulamak önemlidir.",tip:"Birinin konuşmaması, anlatacak bir şeyi olmadığı anlamına gelmez."},
 standard:{title:"Serbest market",short:"Serbest",icon:"🧺",color:"#d7edc9",edge:"#a6c68a",description:"Marketin ürünlerini tanı ve alışverişini tamamla.",barrier:"Alışveriş listesindeki üç ürünü bul.",aid:"Yardım ipuçlarını aç",solution:"Büyük yazılar, sesli yönlendirme, görsel mesajlar ve iletişim kartları marketi herkes için kolaylaştırabilir.",tip:"Herkesin rahatça alışveriş yapabildiği bir market tasarlayabiliriz."}
};
export function makeState(mode){if(!(mode in MODES)) throw new Error("Geçersiz deneyim");return {mode,basket:[],aid:false,panel:"list",feedback:null,feedbackGood:false,correctMessage:false,complete:false,wrong:0,started:Date.now(),service:null,scanned:[],counterReady:false,queue:{ticket:3,current:2,visual:false}}}
export function pickProduct(state,id,shelf){
 if(!PRODUCTS[id]||!SHELVES[shelf]?.items.includes(id))return {kind:"invalid",message:"Bu ürün burada değil. Başka bir ürüne dokun."};
 if(!PRODUCT_LIST.includes(id)){state.wrong++;return {kind:"wrong",message:"Bu ürün listemizde yok. Listeye bir daha bakalım!"}}
 if(state.basket.includes(id))return {kind:"duplicate",message:"Bu ürünü zaten sepete koyduk."};
 state.basket.push(id);return {kind:"success",message:PRODUCTS[id].name+" sepete eklendi! "+(state.basket.length===3?"Şimdi kasaya gidebiliriz.":"Harika! Sıradaki ürünü bulalım.")};
}
export function checkout(state){
 if(state.basket.length!==PRODUCT_LIST.length)return {kind:"missing",message:"Henüz tüm ürünleri bulmadık. Eksik ürünleri seçelim!"};
 if(state.mode==="hearing"&&!state.aid)return {kind:"hearing",message:"Bir anons var. Yazılı mesajı açalım mı?"};
 if(state.mode==="speech"&&!state.correctMessage)return {kind:"speech",message:"Kasiyere ödeme yapmak istediğini resim kartıyla anlat."};
 return {kind:"ready",message:"Alışveriş hazır! Ödemeyi tamamlayalım."};
}
export function chooseMessage(state,id){
 if(id==="pay"){state.correctMessage=true;state.aid=true;return {kind:"success",message:"Kasiyer seni anladı! Ödemeye geçebiliriz."}}
 return {kind:"wrong",message:"Bu kart başka bir şey anlatıyor. Ödeme kartını seçelim."};
}

// Service workflow. Each purchase must be requested, offered, inspected or
// confirmed; only then can it enter the cart. Nothing is taken from the shelf.
export const PRICES={apple:5,milk:10,bread:8};
export const SENSES={
 apple:{touch:"Yuvarlak, pürüzsüz ve sert.",smell:"Hafif, taze bir meyve kokusu.",taste:"Görevlinin sunduğu küçük tadım örneği tatlı ve sulu.",voice:"Görevli: Bu taze bir elma."},
 banana:{touch:"Uzun, kıvrımlı ve yumuşak kabuklu.",smell:"Tatlı bir meyve kokusu.",taste:"Görevlinin sunduğu küçük tadım örneği yumuşak ve tatlı.",voice:"Görevli: Bu bir muz."},
 carrot:{touch:"Uzun, sivri uçlu ve sert.",smell:"Hafif toprak ve sebze kokusu.",voice:"Görevli: Bu bir havuç."},
 milk:{touch:"Dikdörtgen, kapalı, üstünde kapak olan bir kutu.",voice:"Görevli: Bu kapalı bir süt kutusu. Etiketi süt yazıyor."},
 cheese:{touch:"Küçük, kapalı, sert bir paket.",voice:"Görevli: Bu bir peynir paketi."},
 yogurt:{touch:"Yuvarlak, kapağı olan kapalı bir kap.",voice:"Görevli: Bu bir yoğurt kabı."},
 bread:{touch:"Uzun, kabuğu hafif sert, içi yumuşak.",smell:"Taze pişmiş ekmek kokusu.",voice:"Görevli: Bu bir somun ekmek."},
 bagel:{touch:"Halka biçiminde, kabuğu pütürlü.",smell:"Kavrulmuş susam kokusu.",voice:"Görevli: Bu bir simit."},
 croissant:{touch:"Kıvrık, kat kat ve hafif.",smell:"Tereyağlı hamur kokusu.",voice:"Görevli: Bu bir kruvasan."}
};
export const STAFF={fruit:"Deniz",bakery:"Mert",dairy:"Zeynep",checkout:"Ece"};
export function beginService(state,shelf){
 if(!SHELVES[shelf])return null;
 if(state.service?.shelf===shelf)return state.service;
 const done=PRODUCT_LIST.some(id=>PRODUCTS[id].shelf===shelf&&state.basket.includes(id));
 state.service={shelf,stage:done?"done":"greeting",channel:null,requested:null,offered:null,inspected:[],alternativeShown:false,draft:{product:null,quantity:null,polite:false},clarified:false,repair:null,pickup:null};return state.service;
}
export function channelsFor(mode){return mode==="vision"?["voice"]:mode==="hearing"?["message","picture","sign"]:mode==="speech"?["picture","message"]:["voice"]}
export function setChannel(state,channel){
 const s=state.service;if(!s||!channelsFor(state.mode).includes(channel)||s.stage==="done")return false;
 s.channel=channel;s.stage=state.mode==="hearing"?"hearingInfo":state.mode==="speech"?"compose":"choices";s.requested=null;s.offered=null;s.inspected=[];s.pickup=null;s.repair=null;return true
}
// Can: information is received before a pickup choice can be made.
export const PICKUP_NOTICE={
 fruit:{target:"apple",place:"kasa",labels:[{id:"stripe",name:"Çizgili kasa",icon:"▨",color:"#f5b45b"},{id:"star",name:"Yıldızlı kasa",icon:"★",color:"#68b685"}],ready:"star"},
 dairy:{target:"milk",place:"kutu",labels:[{id:"circle",name:"Yuvarlak etiket",icon:"●",color:"#77bce8"},{id:"triangle",name:"Üçgen etiket",icon:"▲",color:"#f6cf68"}],ready:"circle"},
 bakery:{target:"bread",place:"tepsi",labels:[{id:"heart",name:"Kalpli tepsi",icon:"♥",color:"#ee9faf"},{id:"diamond",name:"Baklava desenli tepsi",icon:"◆",color:"#a799dc"}],ready:"heart"}
};
export function selectPickup(state,id){
 const s=state.service;const n=PICKUP_NOTICE[s?.shelf];
 if(state.mode!=="hearing"||s?.stage!=="hearingInfo"||!s.channel||!n||!n.labels.some(l=>l.id===id))return {kind:"invalid",message:"Önce duyuruyu erişilebilir bir şekilde aç."};
 if(id!==n.ready){state.wrong++;return {kind:"wrong",message:"Bu etikette ürün hazır değil. Duyurudaki işarete tekrar bak."}}
 s.pickup=id;s.requested=n.target;s.offered=n.target;s.stage="offered";return {kind:"offer",id:n.target}
}
// Defne: a message is composed, sent and repaired if necessary.
export function setSpeechPart(state,part,value){
 const s=state.service;if(state.mode!=="speech"||s?.stage!=="compose")return false;
 if(part==="product"&&!SHELVES[s.shelf].items.includes(value))return false;
 if(part==="quantity"&&![1,2].includes(value))return false;
 if(part==="polite"&&typeof value!=="boolean")return false;
 if(!["product","quantity","polite"].includes(part))return false;
 s.draft[part]=value;return true
}
export function sendSpeechRequest(state){
 const s=state.service;if(state.mode!=="speech"||s?.stage!=="compose"||!s.draft.product||!s.draft.quantity)return {kind:"invalid",message:"Önce ürün ve miktar seç."};
 const target=PICKUP_NOTICE[s.shelf].target;
 s.requested=s.draft.product;
 if(s.draft.quantity!==1||s.draft.product!==target){s.repair=s.draft.quantity!==1?"quantity":"product";s.stage="clarify";state.wrong++;return {kind:"clarify"}}
 if(s.shelf==="fruit"&&!s.clarified){s.repair="misunderstanding";s.stage="clarify";return {kind:"clarify"}}
 s.offered=s.requested;s.stage="offered";return {kind:"offer",id:s.offered}
}
export function editSpeechRequest(state){
 const s=state.service;if(state.mode!=="speech"||s?.stage!=="clarify")return false;
 s.stage="compose";s.repair=null;s.offered=null;return true
}
export function clarifySpeech(state,id){
 const s=state.service;
 if(state.mode!=="speech"||s?.stage!=="clarify"||s.repair!=="misunderstanding")return {kind:"invalid"};
 if(id!=="apple"){state.wrong++;return {kind:"wrong",message:"Listendeki yuvarlak kırmızı elmayı göster. Görevli seni bekliyor."}}
 s.clarified=true;s.repair=null;s.requested=id;s.offered=id;s.stage="offered";return {kind:"offer",id}
}
export function requestService(state,id){
 const s=state.service;if(!s||s.stage!=="choices"||!s.channel||!PRODUCTS[id])return {kind:"invalid",message:"Önce görevliyle iletişim yöntemini seç."};
 if(!SHELVES[s.shelf].items.includes(id))return {kind:"wrong",message:"Bu ürün başka bir reyonda. Görevli doğru reyona yönlendirebilir."};
 if(s.channel==="sign"&&!PRODUCT_LIST.includes(id))return {kind:"invalid",message:"Bu işaret örneği henüz yok. Görsel veya mesaj kullanabilirsin."};
 s.requested=id;s.inspected=[];
 if(s.channel==="sign"){s.stage="sign";return {kind:"sign"}}
 return presentOffer(state);
}
export function presentOffer(state){
 const s=state.service;if(!s?.requested||!["choices","sign","offered"].includes(s.stage))return {kind:"invalid"};
 // The fruit attendant invites Elif to compare two fruit samples once.
 s.offered=state.mode==="vision"&&s.shelf==="fruit"&&s.requested==="apple"&&!s.alternativeShown?"banana":s.requested;
 if(s.offered!==s.requested)s.alternativeShown=true;
 s.inspected=[];s.stage="offered";return {kind:"offer",id:s.offered}
}
export function inspectOffer(state,sense){
 const s=state.service;if(!s||s.stage!=="offered"||!SENSES[s.offered]?.[sense])return null;
 if(!s.inspected.includes(sense))s.inspected.push(sense);return SENSES[s.offered][sense];
}
export function rejectOffer(state){
 const s=state.service;if(!s||s.stage!=="offered")return {kind:"invalid"};
 if(s.offered!==s.requested)return presentOffer(state);
 s.stage=state.mode==="hearing"?"hearingInfo":state.mode==="speech"?"compose":"choices";s.requested=null;s.offered=null;s.inspected=[];return {kind:"retry"}
}
export function confirmOffer(state){
 const s=state.service;if(!s||s.stage!=="offered")return {kind:"invalid",message:"Önce görevlinin ürününü bekle."};
 if(state.mode==="vision"&&!s.inspected.length)return {kind:"inspect",message:"Önce ürünü bir duyunla kontrol et."};
 if(s.offered!==s.requested){state.wrong++;return {kind:"wrong",message:"Bu, istediğin ürün değil. Görevliden başka ürün iste."}}
 const result=pickProduct(state,s.offered,s.shelf);
 if(result.kind==="success")s.stage="done";
 return result;
}
export function counterStatus(state){
 if(state.basket.length!==PRODUCT_LIST.length)return {kind:"missing"};
 if(!state.counterReady){
  if(state.mode==="hearing")return {kind:!state.queue.visual?"queueAnnouncement":state.queue.current<state.queue.ticket?"queueWaiting":"queueReady"};
  return {kind:"greeting"}
 }
 if(state.scanned.length<state.basket.length)return {kind:"handover"};
 return {kind:"payment",total:state.scanned.reduce((sum,id)=>sum+PRICES[id],0)}
}
export function openQueueVisual(state){
 if(counterStatus(state).kind!=="queueAnnouncement")return false;
 state.queue.visual=true;return true
}
export function advanceQueue(state){
 if(counterStatus(state).kind!=="queueWaiting")return false;
 state.queue.current++;return true
}
export function greetCounter(state){
 if(state.basket.length!==PRODUCT_LIST.length||state.mode==="hearing"&&counterStatus(state).kind!=="queueReady")return false;
 state.counterReady=true;return true
}
export function scanProduct(state,id){
 if(counterStatus(state).kind!=="handover"||!state.basket.includes(id)||state.scanned.includes(id))return {kind:"invalid",message:"Bu ürünü tekrar teslim edemezsin."};
 state.scanned.push(id);return {kind:"success",message:PRODUCTS[id].name+" kasiyer tarafından okutuldu."}
}
export function payCounter(state){if(counterStatus(state).kind!=="payment")return false;state.complete=true;return true}
