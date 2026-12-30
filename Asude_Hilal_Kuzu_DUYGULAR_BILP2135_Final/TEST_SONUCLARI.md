# Test sonuçları

Bu kayıt teslim edilecek kaynakların gerçek otomatik test çalıştırması ve daha önceki tarayıcı kontrollerinin kapsamını belirtir.

## 1. Otomatik testler

Komut: `node --test --test-reporter=spec test.mjs`

Üç deneyimde ürünlerin görevli aracılığıyla doğru şekilde alınması, hata durumlarından devam edilmesi, kasada sıralama ve ödeme önkoşulları doğrulandı. Ayrıca rotalar, balon hareketi ve oyuncak fiziği test edildi.

```text
✔ vision görevli ve kasiyer akışı (4.166403ms)
✔ hearing görevli ve kasiyer akışı (0.520437ms)
✔ speech görevli ve kasiyer akışı (0.472114ms)
✔ Defne yanlış ürün kartını düzeltebilir (0.288867ms)
✔ Can ve Defne farklı etkileşimlerle ilerler (0.260174ms)
✔ Marketin girişinden ve her reyondan diğerlerine güvenli rota (108.609894ms)
✔ Balon, imleç olmadan da bir yöne doğru serbestçe uçar (3.944177ms)
✔ İmleç yaklaşınca balon uzaklaşır, kaydırma yüksekliği değiştirir (0.728212ms)
✔ Ekrandan çıkan balon karşı taraftan yeniden girer (1.814996ms)
✔ Oyuncaklar yerçekimi ile düşer ve zeminin altında kalmaz (2.247591ms)
✔ Çarpışan oyuncaklar birbirinden ayrılır ve momentum aktarır (0.326955ms)
✔ İmleç oyuncakları iter ve sınırları aşmalarına izin verilmez (0.197458ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 414.969111
```

## 2. Gösterim için beklenen davranışlar

| Senaryo | İşlem | Beklenen ve otomatik testle doğrulanan sonuç |
|---|---|---|
| Elif | Ürünü incelemeden onayla | Önce bir duyusal ipucuyla kontrol etmesi istenir |
| Elif | Muz örneğini elma olarak onayla, sonra reddet | Yanlış ürün sepete girmez; doğru alternatif sunulur |
| Can | Duyuruda olmayan etiketi seç | Uyarı döner; sepete ürün eklenmez |
| Can | Doğru etiketi seç, ürünü onayla | Listede ilgili ürün tamamlanır |
| Can | Kasada henüz kendi sıra numarası çağrılmamışken ilerle | Görsel sıra ekranı ve doğru numara beklenir |
| Defne | 2 adet kartı gönder | Miktar düzeltme aşamasına geçilir |
| Defne | Doğru ürün ve miktarı seç, yanlış anlaşılmayı gider | Ürün sunulur ve sepete eklenebilir |
| Kasa | 3 üründen önce ödeme | İşlem engellenir; eksik ürün tamamlanmalıdır |
| Kasa | Alınmış ürünü tekrar okutmaya çalış | İşlem engellenir |
| Kasa | 3 ürünü okut ve kartı uzat | Ödeme 23 oyun parası, sonuç tamamlandı |

## 3. Tarayıcı kontrolünün kapsamı

Son oyuncak dünyası sürümünde masaüstü açılışı, arkadaşlar bölümü, fareye tepki veren oyuncaklar ve Can'a doğrudan geçiş kontrol edildi. 390 × 844 telefon boyutundaki tarayıcı önizlemesinde karakter seçimi ve Defne'nin 3B marketinin açılması doğrulandı. Otomatik testler üç deneyimin tamamını kapsasa da bu, gerçek bir çocuğun veya fiziksel cihazın kullanılabilirlik denemesi değildir.

## 4. Finalden önce tamamlanacak kontroller

- Fiziksel telefonda ana görevi baştan sona dene.
- Yayınlandıktan sonra gerçek canlı bağlantının çalışmasını doğrula.
- Arkadaş denemesi yap ve gözlemle yapılan tasarım iyileştirmesini kaydet.
- Uygun bir cihazda Türkçe konuşma sentezi ve müziği dinleyerek kontrol et.
