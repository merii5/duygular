# DUYGULAR — Empati Marketi

**Ders:** BİLP2135 Web II · Final Projesi  
**Hazırlayan:** Asude Hilal Kuzu

## Projenin amacı

Anaokulu ve ilkokul öğrencilerinin farklı görme, işitme ve iletişim deneyimlerinde karşılaşılabilecek erişilebilirlik engellerini fark etmelerini sağlamak. Öğrenci, üç karakterden birini seçip birinci şahıs bakış açısıyla markette alışveriş yapar. Aynı hedefe farklı iletişim yöntemleriyle ulaşır. Böylece bir kişiye yardımcı olurken sabır, anlaşılır iletişim ve erişilebilir alternatiflerin önemini keşfeder.

**Özgün etkileşim:** Karakter seçimi, yalnızca görünümü değil; bilgiye erişme, ürün isteme, kontrol etme ve ödeme sürecini değiştirir. Oyuncakların imlece tepki verdiği animasyonlu giriş ve özgün 3B market ortamı deneyimi destekler.

Simülasyon bir eğitim aracıdır; engellilik deneyimlerinin tümünü veya her bireyin yaşamını temsil etmez. Türk İşaret Dili animasyonları, kaynak sözlüğe dayanan basitleştirilmiş tek kelime çizimleridir; uzman veya ana dil kullanıcısı doğrulaması yapılmamıştır.

## Canlı bağlantı

**Canlı uygulama (Cloudflare Workers):** [https://duygular.ashilalkuzu.workers.dev/](https://duygular.ashilalkuzu.workers.dev/)

Canlı tarayıcıda açılış, Can'ın market deneyimi, yazılı iletişim, yanlış ürün etiketi geri bildirimi ve sepete doğru ürün eklenmesi doğrulandı. [GitHub kaynak kod deposu](https://github.com/merii5/duygular). Alternatif GitHub Pages yayınının durumu [GitHub Actions](https://github.com/merii5/duygular/actions) üzerinden izlenebilir.

**Deneme hesabı:** Gerekmez. Kullanıcı kaydı veya şifre yoktur.

## Ana işlevi deneme

1. Açılışta **Maceraya Başla** düğmesine tıkla veya **Arkadaşlarınla tanış** bölümünden karakteri seç.
2. Market içinde yön tuşları, sürükleme veya reyon kısayollarıyla gezin. Alışveriş listesindeki elma, süt ve ekmeği al.
3. Seçilen karaktere uygun iletişim yöntemi kullan:
   - **Elif:** Çok bulanık reyonlarda görevliye seslen, ürünü tarif, dokunma veya uygun duyusal ipuçlarıyla kontrol et. İlk meyve örneğinde muz gelirse reddedip elmayı kontrol et.
   - **Can:** Sesli duyurunun görselini, yazılı mesajını veya tek kelime işaret örneğini aç. Doğru ürün etiketini seç. Kasada görsel sıra ekranından kendi numaranı takip et.
   - **Defne:** Ürün ve miktar kartlarını birleştirip isteğini görevliye göster. Yanlış miktarı düzelt; bir yanlış anlaşılma olduğunda isteğini görselle açıkla.
4. Her doğru ürünü görevli teslim eder; alışveriş listesi güncellenir.
5. Kasaya git, üç ürünü ayrı ayrı kasiyere uzat ve 23 oyun parasıyla kartı uzat. Gerçek ödeme yoktur.
6. Sonuç ekranında alışverişin tamamlandığını ve karaktere uygun empati önerisini gör. Başka bir karakter seçerek farkları karşılaştır.

## Çalıştırma ve yayınlama

- **Yerel deneme:** ZIP'i çıkar ve `DUYGULAR_Tek_Dosya.html` dosyasını modern bir tarayıcıda aç. Görseller, kod ve müzik dosyanın içine gömülüdür.
- **Yayın:** Cloudflare Workers üzerinde bağımsız tek dosya HTML sürümü `index.html` olarak yayımlandı. Modüler kaynakların tamamı GitHub depo kökündedir. Alternatif GitHub Pages yayınlama adımları: [YAYINLAMA.md](YAYINLAMA.md). Modül tabanlı `index.html`, statik HTTP sunucusunda çalışır (çift tıklama için tek dosya sürümünü kullan).

## Teknik yapı

| Dosya | Sorumluluk |
|---|---|
| `index.html` | Giriş, karakter seçimi, oyun ve sonuç ekranlarının yapısı |
| `intro.css` · `style.css` | Giriş animasyonları, mobil uyum, market ve durumların görsel sunumu |
| `game.js` | Kullanıcı eylemlerini dinler; oyun mantığını çağırır ve ekranı günceller |
| `logic.js` | Ürün, iletişim, sepet, hata kontrolü, ödeme ve durum geçişleri |
| `first-person.js` | Birinci şahıs kamera, 3B geometri, hareket, rota ve çarpışmalar |
| `sign.js` | Özgün, basitleştirilmiş Türk İşaret Dili çizim animasyonları |
| `balloons.js` · `toy-physics.js` | Balon ve 3B görünümlü 2B fizik simülasyonu |
| `assets/` | Projeye özel karakterler, kapak görseli ve fon müziği |
| `test.mjs` | Tekrarlanabilir otomatik işlev testleri |
| `DUYGULAR_Tek_Dosya.html` | Aynı projenin doğrudan açılan bağımsız HTML sürümü |

HTML, CSS ve JavaScript ES modülleri kullanılmıştır. Market WebGL/yazılımsal çizim altyapısıyla çalışır; oyuncaklar Canvas 2B fizik simülasyonudur. Veritabanı veya sunucu tarafı işlem gerekmez. Google Fonts ve kaynak sözlük bağlantıları internet gerektirebilir; oyun dosyaları yereldir. Türkçe sesli okuma, tarayıcı ve cihazın Türkçe ses desteğine bağlıdır.

## Test ve sunum

- `node --test test.mjs` komutuyla üç karakterin alışveriş ve ödeme mantığı, hata durumları, güvenli rotalar ve animasyon davranışları test edilir.
- Bu teslimde sonuç: **12/12 test başarılı**. Ayrıntılı kanıtlar: [TEST_SONUCLARI.md](TEST_SONUCLARI.md).
- [SUNUM_HAZIRLIGI.md](SUNUM_HAZIRLIGI.md): ölçütlerle uyumlu canlı gösterim ve kod anlatımı.
- [ARKADAS_DENEMESI.md](ARKADAS_DENEMESI.md): finalden önce gerçek kullanıcı denemesi için doldurulacak kayıt.

## Yapay zekâ desteği ve kaynaklar

Proje geliştirirken ChatGPT'den arayüz, 3B geometri, oyun mantığı, animasyon, hata kontrolü ve test kodu için destek alınmıştır. Karakterler ve kapak görseli yapay zekâ görsel üretimiyle; projeye özel özgün fon müziği Sound ile hazırlanmıştır. Çıktılar otomatik testler ve masaüstü/mobil tarayıcı önizlemeleriyle kontrol edilmiştir; öğrenci kodu inceleyip sunumda açıklayabilmelidir.

İşaret dili örnekleri için kullanılan kaynaklar:
- [TDK — Türk İşaret Dili Sözlüğü](https://tdk.gov.tr/icerik/basindan/turk-isaret-dili-sozlugu/)
- [MEB/TDK E bölümü](https://tdk.gov.tr/wp-content/uploads/2012/07/E.pdf) — ekmek s. 94, elma s. 97.
- [MEB/TDK S bölümü](https://tdk.gov.tr/wp-content/uploads/2012/07/S.pdf) — süt s. 266.
- [Türk İşaret Dili Sözlüğü](https://tidsozluk.aile.gov.tr/) — sözlük bağlantısı.
