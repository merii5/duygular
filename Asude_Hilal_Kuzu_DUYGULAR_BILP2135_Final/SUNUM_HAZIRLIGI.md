# Final sunumu: DUYGULAR

Bu dosya slayt değil, çalışan uygulama üzerinde yapılacak kısa gösterimin hazırlık notudur.

## 1. Sorun ve hedef kullanıcı (30 saniye)

Anaokulu ve ilkokul öğrencilerinin farklı duyusal ve iletişim deneyimleri konusunda farkındalık kazanmasını hedefliyorum. Normal bir alışveriş görevi herkes için aynı gibi görünse de bilgiye ulaşma ve iletişim kurma yolları farklı olabilir. Duygular, çocuklara bunu kısa ve oyun temelli bir deneyimle keşfetme fırsatı sunar.

## 2. Özgün etkileşim ve iki senaryo (2–3 dakika)

**Senaryo A — Elif**
- Elif'i seç, meyve reyonuna git ve görevliye elma istediğini söyle.
- Önce sunulan muz örneğini duyusal ipuçlarıyla kontrol et.
- Yanlış ürünü onaylamaya çalışınca geri bildirim geldiğini göster; reddedip elmayı incele ve sepete ekle.
- Aynı görevde görsel bilgi yerine tarif ve duyusal kontrol kullanıldığını açıkla.

**Senaryo B — Can**
- Deneyim seçimine dön ve Can'ı seç.
- Meyve reyonunda sesli duyurunun yazı/görsel/işaret alternatifini aç.
- Çizgili kasayı seçerek yanlış etikette geri bildirim al. Yıldızlı kasayı seçerek ürünü teslim al.
- Aynı alışveriş hedefinin farklı bir etkileşimle çözüldüğünü göster.
- Vakit varsa listeyi tamamla, görsel sıra ekranını aç, sıra numarası 03 olduğunda kasaya geç ve üç ürünü teslim et.

**Alternatif senaryo — Defne:** Ürün ve 2 adet kartıyla yanlış miktarı gönder; 1 adet seçerek mesajı düzenle. Görevli elmayı yanlış anladığında kırmızı yuvarlak elma kartını göster. Bu, Can'ın bilgi alma deneyiminden farklı olarak kendi isteğini ifade etme ve onarma deneyimidir.

## 3. Kod hâkimiyeti (1 dakika)

### Can yanlış/doğru etikete tıkladığında

1. `game.js` içinde `renderHearingService()` etiket düğmelerini üretir.
2. Düğmenin tıklama işlevi `logic.js` içindeki `selectPickup(state, label.id)` fonksiyonunu çağırır.
3. Fonksiyon doğru aşamada olup olmadığını ve seçilen etiketin `PICKUP_NOTICE` verisindeki `ready` değeriyle eşleşmesini kontrol eder.
4. Yanlışsa `kind: "wrong"` döner, sepet değişmez ve `notify()` ekranda uyarı gösterir. Doğruysa sunulan ürün ve aşama güncellenir.
5. Ürün onayında `accept()` → `confirmOffer(state)` çalışır. Doğru durumda `renderList()` ve `renderNav()` arayüzü günceller.

### Sonuç ekranı

`logic.js` içindeki `counterStatus()` ve `payCounter()` eksik ürün ya da okutulmamış ürün varken ödemeye izin vermez. Ödeme tamamlanınca `game.js` içindeki `finish()` karaktere özgü sonuç ve empati önerisini gösterir.

Sunumda kaynak kodda bu fonksiyonları kendin açıp her adımı kendi cümlelerinle anlatmaya hazırlan.

## 4. Tasarım kararı (30 saniye)

Gerçek arkadaş denemesinden sonra [ARKADAS_DENEMESI.md](ARKADAS_DENEMESI.md) kayıt sayfasındaki güçlüğü ve ona göre yaptığın değişikliği **önce/sonra** örneğiyle göster. Bu bölüm test yapılmadan tamamlandı olarak sunulmamalı.

## 5. Teslim öncesi kontrol listesi

- [x] Açıklanmış hedef kullanıcı ve özgün etkileşim
- [x] Üç farklı deneyim ve ortak sonuç
- [x] Kaynak kod ve README
- [x] Otomatik test: 12/12
- [ ] Gerçek telefonda ana görevi tamamla
- [ ] İki senaryoyu canlı yayın bağlantısında dene
- [ ] Arkadaş kullanıcı denemesini gerçekleştir ve iyileştirmeyi kaydet
- [ ] Canlı bağlantıyı README'ye ekle ve öğretmene teslim et
