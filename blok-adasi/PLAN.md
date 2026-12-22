# Blok Adası geliştirme planı

## V2 geliştirme planı

V2 öncesindeki son sürüm `4d98ea1`. V1 kayıtları aşağıda geçmiş testler için korunuyor. V2 tamamlandı. Bundan sonra yalnızca regresyonları ve doğrulanmış eksikleri incele. Aynı koşullarda önceki sürümle karşılaştır, mobil performansı kontrol et, sonuçları ve doğrulanamayanları buraya ekle. Yayınlama yapma.

1. **Tamamlandı.** Maden bulma ve başlangıç adaleti. Beş haritada ilk pusula hedefinin erişilebilirliğini, çakışmayı, ilk puan sürelerini ve skor farklarını önceki sürümle karşılaştır. Haritaların karakterini koru.
2. **Tamamlandı.** Kazma animasyonları ve darbe hissi. Savrulma, malzemeye göre çatlama ve parçacıklar, elmas geri bildirimi, titreşim ve azaltılmış hareketi iyileştir.
3. **Tamamlandı.** Blok dokuları. Taş, toprak, çimen ve cevherleri özgün, net ve uzaktan ayırt edilebilir yap.
4. **Tamamlandı.** Gelişmiş ışık ve gölgeler. Doğal güneş, blok birleşimlerinde derinlik, mobilde akıcı, yüksek kaliteli aydınlatma.
5. **Tamamlandı.** Su, gökyüzü, bulutlar ve atmosfer. Performans bütçesi içinde yansıma ve derinlik.
6. **Tamamlandı.** Mağaralar ve madenlerin görsel kalitesi. Karanlıkta yön ve tür okunabilirliği, parıltı ve kontrast.
7. **Tamamlandı.** Beş haritanın çevresel detayları. Kimliği ve rotaları güçlendir, kazılabilir alanı koru.
8. **Tamamlandı.** Mobil arayüz ve oyun menüsü. Küçük ekranlarda görüş alanı, düğmeler, envanter, pusula, harita seçimi, ayarlar ve oyun sonu ekranı.
9. **Tamamlandı.** Kamera, hareket ve dokunma hissi. Çoklu dokunma, gecikme, ekran kayması ve istemsiz yakınlaştırma.
10. **Tamamlandı.** Ses efektleri ve ortam sesleri. Malzeme, darbe, yankı, ortam dengesi.
11. **Tamamlandı.** Performans, pil ve bellek. Otomatik kalite, uzun tur testleri, orta ve üst cihazlarda 60 FPS, düşük donanımda kararlı 30 FPS hedefi.
12. **Tamamlandı.** Çok oyunculu stres ve bağlantı testleri. 12 oyuncu, gecikme, kopma, yeniden katılma, tutarlı dünya ve puanlar.
13. **Tamamlandı.** Son kalite kontrolü ve karşılaştırma. V2 öncesi 4d98ea1 ile aynı koşullarda görsel, oynanış ve performans karşılaştırması, kalan riskler. Canlıya yayınlama.

### V2 aşama 1 — Maden bulma ve başlangıç adaleti

Önceden ilk 12 uygun noktada arama durabiliyordu. Aynı sütundaki farklı derinliklere yönlendirilen oyuncular da aynı yerden kazmaya başlıyordu. Artık sunucu ilk hedefin yatay konumunu, deniz seviyesindeki suyu ve taş kazmayla yüzeyden ilk puana kadar kırılacak blokların sertliğini dikkate alıyor. Tercih edilen aralık 5–8 blok. Yedi saniyeyi aşan kazı yükü seçimi zorlaştırıyor. İyi bir aday hemen kabul ediliyor. 48 adaydan sonra küçük mesafe veya süre farkları kabul edilebiliyor. Özellikle dar adalarda uygun yer yoksa arama ilk bölgenin dışına genişliyor. Bu bir tercih, madenler ortak. Harita üretimi, puanlama, bot rotası kuralları ve kazma hızları korunuyor.

`4d98ea1` ile aynı girdilerde beş harita × (20 + 80) dünya × 12 oyuncu karşılaştırıldı. Standart ve `WIDE_STARTS=1` maden testinde toplam 6.000 başlangıç da maden sinyali aldı.

| İlk pusula hedefi | Önce | Sonra |
| --- | ---: | ---: |
| 10 bloktan uzak | 238 | 0 |
| Aynı cevhere yönelen ek oyuncu | 80 | 0 |
| Aynı yatay kazı noktasına yönelen ek oyuncu | 94 | 0 |
| Üzerinde deniz seviyesinde su olan sütun | 23 | 0 |

Standart 20 dünyada her haritanın sonuçları aşağıda. Kazı sütununda ilk puana kadar katı blokların kırılma sürelerinin toplamı kullanıldı. Bu tahmin yürüme, nişan, düşme ve rakip etkisini içermez. Botlar pusuladan bağımsız rota seçer. Bot süresi ve ortalama skor, harita başına 80 botun üç dakikalık turlarında ölçüldü.

| Harita | Kazı süresi P90 (sn) | Bot ilk puan medyanı (sn) | Bot başına puan |
| --- | ---: | ---: | ---: |
| Yeşil Ada | 4,70 → 4,55 | 10,08 → 10,08 | 39,45 → 39,40 |
| Çöl Vahası | 7,30 → 6,00 | 10,64 → 11,34 | 42,34 → 41,78 |
| Karlı Dağ | 5,85 → 4,80 | 10,64 → 10,50 | 33,80 → 34,61 |
| Volkan Adası | 8,20 → 6,40 | 11,20 → 11,20 | 38,54 → 37,63 |
| Takımadalar | 6,30 → 5,75 | 13,16 → 13,30 | 31,38 → 32,25 |

- `EXTRA_SEEDS=1` ile toplam 1.040/1.040 bot puan aldı. Haritalar arasındaki ortalama puan farkı daraldı, ilk puan her haritada hızlanmadı. Çöl Vahası ve Takımadalar'ı son karşılaştırmada ayrıca izle.
- Ayrı 40 tohumda (6573901 + i × 49390013 test girdisi) her haritada tek ve 12 oyunculu başlangıçlarda toplam 2.600 sinyal kontrol edildi. 10 bloktan uzak veya magmayla kaplı ilk hedef görülmedi.
- Yerel sunucuda 12 kişilik odada harita değişimi için 60'ar tekrar yapıldı. Çöl Vahası'nda medyan sunucu işlem süresi 4,19 → 5,46 ms oldu. Diğer üç değişimde medyan farkı 0,3 ms'nin altındaydı. Varsayılan Yeşil Ada yeniden yüklenmedi. Arama yalnızca başlangıç ve katılım sırasında çalışır.
- Kazma, hareket, puan, süre, 12 istemci ve yeniden bağlantı testleri geçti. Mobil Chromium (WebGL açık ve kapalı) ve WebKit geçti. Dokunmatik Chromium denemesinde demir kazısı ekranda ve tur sonunda 2 puan verdi.
- Fiziksel telefonlar ve insan oyuncuların ilk puan süreleri doğrulanmadı. Örneklem dışındaki tüm dünyalar için çakışmasız başlangıç garantisi yok.

### V2 aşama 2 — Kazma animasyonu ve darbe hissi

Kazma ilk harekete dinlenme konumundan başlıyor. Geri çekilme ileri vuruştan uzun sürüyor. Bir kare darbe anını aşsa bile kazma, ses ve parçacık komutlarıyla aynı karede en ileri konumuna ulaşıyor. Çatlaklar iki çizim yolunda da yumuşak yüzeylerde erken, ahşapta geç yayılıyor. Taşın ilerleyişi korunuyor.

- `5cd77d5` ile aynı taş hedefte üç kazma ve 120, 60, 30 Hz ile 91 ms kare aralıklarında ses komutuyla tam vuruşun eşleşmesi 14/28 → 28/28. Kırılma süresi bir kare toleransında kaldı. Kum, toprak, kar ve yaprakta kırılma başına 12 yerine 8 küçük ve kısa ömürlü parça var.
- Onaylı elmas olayında azaltılmış hareket açıkken 26 kıvılcım ve 0,45 ekran parlaması sıfıra indi. Normal parlama 0,25 oldu. WebGL yoksa kıvılcım üretilmiyor. Düşük ayarda 40 parçacık varken elmasla toplam 45'i aşmadı. Aynı onay iki kez işlendiğinde +12 bildirimi, ses ve ayarlı titreşim birer kez çalıştı.
- `feedback.test.cjs`, ses, kısa performans ve mobil Chromium (WebGL açık ve kapalı) ile WebKit testleri geçti. `EXTRA_SEEDS=1` maden testinde beş haritada 100 dünyada 1.200 başlangıç sinyal aldı. Ek tohumlarla 1.040 botun tamamı puan aldı. İlk puan medyanları ve puan toplamları aşama 1 ile aynı kaldı.
- Fiziksel telefonda titreşim, algılanan darbe hissi ve hoparlör gecikmesi ölçülmedi.

### V2 aşama 3 — Uzaktan okunabilen dokular

Taşta nötr katmanlar, toprakta tortu ve çakıllar, çimende tutamlar kullanıldı. Beş cevherin damar biçimleri ve aydınlık kenarları ayrıldı. 128×128 atlas ve 16×16 karo boyutları korundu. Kare başına ek çizim yok.

- `node blok-adasi/texture.test.cjs` önceki `027d219` ile aynı 16 kaydırmada 4×4 piksel yüzleri örnekledi. Renk kanalları arasındaki farkı 19'u aşan en az piksel sayısı kömürde 0 → 4, demirde 1 → 2, altında 1 → 3, zümrütte 2 → 4, elmasta 1 → 4 oldu. Taşta sıfır kaldı. Sekiz dokunun 4×4 ortalamaları arasında en küçük RGB farkı (RMS) 11,22 → 22,41 oldu. Bu ölçü oyuncuların tanıma oranını göstermez.
- Sabit kamera, ışık ve 4,5 blok mesafede Chromium WebGL mağara testinde kömürün en parlak kanal değeri 150 → 165, taşınki 85 → 83 oldu. Chromium WebGL açık ve kapalı mobil tur, WebKit ve Chromium ışık, kısa performans ve kazma testleri geçti.
- Beş harita, yirmişer dünya, 1.200/1.200 sinyal. Ek tohumlarla 1.040/1.040 bot puan kazandı. İlk puan medyanları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ile aynı kaldı.
- Fiziksel telefonlarda okunabilirlik ve uzun süreli performans doğrulanmadı.

### V2 aşama 4 — Güneş yönü ve temas gölgeleri

Yüz parlaklığı artık güneş vektörü ve yüz normalinden bir kez hesaplanıyor. WebGL köşe gölgeleri derinleştirildi. WebGL kapalıyken yakındaki iki kenar komşu bloklara göre gölgeleniyor. Etki 7–10 blok arasında sönüyor ve çözünürlük otomatik düşürüldüğünde kapanıyor.

- `lighting.test.cjs` aynı taşı 4,5 blok öteden ölçtü. Piksel başına en yüksek renk kanalının medyanı +X / +Z yüzlerinde `eccb5fd` sürümünde 113 / 127, şimdi 137 / 115 (WebGL). Güneş +X yönünde daha güçlü. Yazılım çiziminde 103 / 116 → 125 / 106.
- Zeminsiz, zeminli ve zemin kaldırıldıktan sonraki medyanlar WebGL kapalıyken 85 / 85 / 85 → 88 / 81 / 88, WebGL açıkken 102 / 98 / 102 → 103 / 98 / 103. Chromium ve WebKit ışık testleri, Chromium mobil turları (iki çizim yolu), kısa performans, doku ve kazma testleri geçti.
- Yerel mobil Chromium'da yakın taş duvarı 20 ısınma ve 60 ölçüm karesinde WebGL olmadan çizme medyanı son karşılaştırmada 3,3 → 3,4 ms oldu. İlk denemede 2,9 → 3,5 ms ölçüldü. Gerçek telefon FPS ve pil tüketimi doğrulanmadı.
- Beş haritada 100 dünyada 1.200 başlangıç sinyal aldı. Ek tohumlarla 1.040 botun hepsi puan aldı. Medyan ilk puan süreleri aşama 3 ile aynı.

### V2 aşama 5 — Su derinliği, bulut hareketi ve yansımalar

- Önceki `c4141dc` sürümünde bir ve yedi blok derinlikteki suyun kesiştiği ortak köşede dört parça 0,28 / 1 / 0,28 / 1 değerlerini üretiyordu. `water.test.cjs` artık dört tarafta da 0,64 ve kıyıya taş konduğunda kalan yüzlerde sıfır ölçtü.
- Bulutlar 150. saniyede yaklaşık 90 blok sıçrıyordu. Kesintisiz hareketle 149,99–150,00 saniye arasında fark 0,01 bloktan az. Azaltılmış harekette bulutlar sabit.
- Yüksek ve ultra WebGL ayarları, dalga yönüne ve haritanın atmosferine göre bulutların yaklaşık yansımasını gösteriyor. Tek yükseklik düzlemi ve bir kez üretilen 64 KiB doku kullanılıyor. İkinci sahne çizimi yok. Aynı havuzda boş maskeye göre 64×64 örnekte Chromium'da 1.680, WebKit'te 1.677 pikselin kırmızı kanalı 4'ten fazla arttı.
- Su, doku, ışık, kısa performans ve Chromium mobil tur testleri geçti. WebGL kapalı uyumluluk modu bulut yansıması çizmez. Beş haritada 100 dünyada 1.200 sinyal, ek tohumlarla 1.040/1.040 puan alan bot. İlk puan medyanları değişmedi.
- Fiziksel telefonda GPU yükü ve pil tüketimi doğrulanmadı.

### V2 aşama 6 — Mağarada maden kontrastı ve yön

Parlama artık cevher pikselinin parlaklığına göre ayarlanıyor. Yüksek ve ultra ayarlarda son işleme için ek pay bırakılıyor. Hedef adı ve puanı pusuladaki maden türünün rengini kullanıyor. Dikey kazıda kat değiştiğinde pusula bir sonraki 200 ms taramasını beklemiyor.

- `2eb77cd` ile aynı 4,5 blok mesafeli mağara sahnesinde Chromium düşük WebGL ayarında bir renk kanalı 255'e ulaşan piksel oranı demir, altın, zümrüt ve elmasta sırasıyla %12,3 / %24,6 / %8 / %28,7 iken hepsinde sıfıra indi. Kömürün en parlak kanalı 165 → 179, taş 84 → 84 oldu. Bu ölçüm yalnızca test sahnesine ait.
- `lighting.test.cjs` Chromium'da WebGL kapalı ve açık, ayrıca `LIGHT_LEVEL=3` ve `LIGHT_LEVEL=4` ile geçti. WebKit düşük ve ultra ayarlarda geçti. Aynı sütunda bir kat inişte ilk karede eski “Altında · 2 blok” yerine “Altında · 1 blok” görüldü.
- Chromium mobil tur, kısa performans, doku, kazma ve hareket kontrolleri geçti. Beş haritada 100 dünyada 1.200 sinyal ve ek tohumlarla 1.040/1.040 puan alan bot. İlk puan medyanları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniyede kaldı.
- Fiziksel telefon ekranında renk algısı ve pil tüketimi ölçülmedi.

### V2 aşama 7 — Harita kimliği ve ilk maden rotası

Kamera doğuşta pusulanın ilk hedefini ve 32 yönde oyuncu genişliğini, basamakları, suyu ve magmayı hesaba katıyor. Bu tarama bir kez yapılıyor. Yeşil Ada, Çöl Vahası, Karlı Dağ, Volkan ve Takımadalar için aynı 128×128 atlasta farklı yaprak dokuları var. Yapraklardaki boşluklar korunuyor. Sandıkların yanındaki ve üstündeki pirinç şeritler batıkta tahtalardan ayrılmasını kolaylaştırıyor. Yeni blok veya çizim çağrısı eklenmedi.

- `95285e6` ile aynı beş harita × (20 + 80) tohum × 12 doğuşta istemci fiziğiyle bir saniye düz yürüyüş karşılaştırıldı. Elle dönüş ve zıplama yok. Hedefin doğrudan altta olmadığı 5.723 başlangıçta arkada kalma sayısı 3.044 → 704. Toplam 6.000 başlangıçta hedefe yatayda yaklaşma 1.263 → 2.944, suya girme 498 → 168, magmaya basma 29 → 10, bir bloktan az ilerleme 24 → 11 oldu. Takımadalar'da 158 suya giriş kaldı. Bu deneme gerçek oyuncunun izleyeceği rotayı ölçmüyor.
- 500 dünyanın blok ve yükseklik dizileri eski sürümle birebir aynı. İlk sinyal 6.000/6.000, ortak ilk hedef yok. `mining.test.cjs` ek tohumlarla 1.040/1.040 puan alan bot, standart örnekte ilk puan medyanları yine 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye. Botlar açılış kamerasını kullanmıyor.
- Doku ve ışık testleri beş ayrı yaprak rengini doğruladı. Chromium mobilde WebGL açık ve kapalı, WebKit mobilde WebGL açık tur ve görüntü testleri, ayrıca Chromium ultra ışık testi geçti. Su, hareket, kazma, ses, kısa performans ve 12 istemcili oda testleri de geçti.
- Fiziksel telefon, uzun süreli pil tüketimi ve gerçek oyuncunun yön bulma süresi ölçülmedi.

### V2 aşama 8 — Mobil arayüz ve oyun menüsü

Tur sonunda kişisel sıra ve puan üstte, oda sahibinin eylemleri altta sabit kalıyor. Dar ekranlarda her oyuncunun madenleri adının altına taşındı. Sonuç listesi dikey kayıyor. Envanter düğmeleri blok adını, adedi ve seçimi bildiriyor. Küçük ekranlarda toplanan madenler, bildirimler ve yüzme ipucu için nişangâhın dışında yer ayrıldı.

- `841537f` ile aynı uzun isimler ve 12 örnek sonuçta 320×568 ekranın tablo taşması 61 → 0 piksel. “Yeni ada” düğmesinin alt kenarı 746 → 551 piksel. 480×270 ekranda Takımadalar seçimindeki taşma 11 → 0 piksel. 320×568 ve 568×320 ekranlarda envanter yuvası genişliği sırasıyla 38,4 → 44 ve 32 → 42 piksel. Ayar sürgülerinin yüksekliği 30 → 40 piksel.
- Mobil Chromium (WebGL açık ve kapalı) ve WebKit testlerinde beş harita, dokuz oyun ekranı boyutu, en büyük düğme ayarı, dört haneli puan, uzun pusula metni, dolu envanter, bildirim, ayarlar ve yeniden başlatma kontrol edildi. Beş boyutta 12 kişilik örnek tabloda son satır erişilebilir, puan ve eylemler görünür. Chromium'da kaydırma ve yakınlaştırma kontrolleri geçti. Liste hareket ederken ilk dokunuş kaydırmayı durdurabiliyor. Test kaydırma durduktan sonra yeniden başlatıyor. Kamera açısı, sağ parmağın son konumu tarayıcıya ulaştıktan sonra aynı toleransla doğrulanıyor.
- Beş haritada 6.000/6.000 ilk sinyal, ortak hedef yok. Ek tohumlarla 1.040/1.040 bot puan aldı. Standart ilk puan medyanları yine 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye. Hareket, kazma, doku, su, ışık, ses, kısa performans ve 12 istemcili oda testleri geçti.
- Fiziksel telefon, gerçek çentik alanları ve dokunma gecikmesi ölçülmedi.

### V2 aşama 9 — Kamera, hareket ve çoklu dokunma

Kamera kısa kaydırmanın parmak kaldırıldığında gelen son konumunu da işliyor. İptal edilen dokunuşlar ve iki piksellik küçük titreşimler açıya eklenmiyor. Bakış alanında iki parmakla yapılan yakınlaştırma hareketi kamerayı döndürmüyor. Yürüme kolu ve kazma düğmesi ayrı çalışıyor. Ctrl ile tekerlek hareketi envanterdeki seçimi değiştirmiyor.

- `0cf7ef6` ve güncel istemciyle aynı mobil Chromium girdileri karşılaştırıldı. İlk 5 pikseli hareket, kalan 40 pikseli bırakma olayında iletilen 20 yapay kaydırmada bir sonraki karedeki kamera dönüşü 5 → 45 piksel eşdeğerine çıktı. İki parmak da bakış alanındayken yakınlaştırma denemesinde istemsiz dönüş 17,58° → 0° oldu. Sayfa ölçeği 1, yatay ve dikey kaydırma 0 kaldı.
- 844×390 → 844×352 boyut değişiminde koşma, bakış ve kazmanın üçü de kesiliyordu. Üçü de artık sürüyor. 390×844 boyutuna dönünce üçü de sıfırlanıyor. Chromium dokunma sürücüsüyle üç parmak, dönüş, iptal ve çift dokunma denendi. Chromium WebGL açık ve kapalı, WebKit WebGL açık mobil testleri geçti. İki tarayıcıda da farklı bırakma sıraları, eksik son hareket, iptal ve sonrasında tek parmakla devam sınandı.
- 20/30/60/90/120 Hz hareket ve kamera testleri, kazma, doku, su, ışık, ses, kısa performans ve 12 istemcili oda testleri geçti. Beş haritada 6.000/6.000 sinyal, ortak ilk hedef yok. Ek tohumlarla 1.040/1.040 bot puan aldı. Standart ilk puan medyanları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniyede kaldı.
- Ölçüm emülasyondaki ilk kamera karesine ait. Fiziksel telefonda parmağın hareketi ile ekranda görülmesi arasındaki süre ve tarayıcı çubuğunun gerçek davranışı doğrulanmadı.

### V2 aşama 10 — Kazma, mağara yankısı ve ortam sesleri

Dinamit patladığında aynı sunucu paketindeki her blok için ayrı bir kırılma sesi başlıyordu. İstemci artık en yakın kırılmayı ve yerleştirmeyi ayrı ayrı seslendiriyor. Aynı anda birden çok maden kazanıldığında en değerlisinin sesi çalıyor. Her bloğun değişikliği, parçacıkları ve her puan bildirimi korunuyor. Sunucudaki puanlama değişmedi.

- `1dbd2f7` ile aynı girdiler mobil Chromium'da karşılaştırıldı. Mağarada 81 blokluk taş patlamasında ses kaynağı sayısı 408 → 8, tepe genliği 3,4983 → 0,4944 oldu. Beş farklı madenle 437 → 15 kaynak, 3,4037 → 0,5004 tepe ve her iki sürümde beş bildirim ölçüldü. Toprakta tepe 5,3396 → 0,4797 oldu. Tek taşta beş kaynak ve 0,0636 tepe korundu.
- `audio.test.cjs` sabit tohumla 44,1 kHz'de bir saniyeyi, efekt düzeyi %85 iken ana ses denetiminden önce hesaplıyor. Üç patlamada da 81/81 blok silindi, mutlak genliği 1'i aşan örnek kalmadı. Chromium ve WebKit sonuçları eşleşti. Bu ölçüm fiziksel telefonda hoparlör kalitesini veya algılanan ses yüksekliğini doğrulamıyor.
- Sekiz malzemenin 105 ve 210 ms gecikmeli yansımaları ayrı frekanslarda sönüyor. Adım, darbe ve kırılma sırasıyla güçleniyor. Mağarada suya girince ortam sesinin iki katına çıkması giderildi. Volkan haritasında açık suda dalga sesi seçiliyor. Sessize alma, sekme geçişi, olayları farklı sırada ve iki kez iletme testleri geçti.
- Mobil Chromium (WebGL açık ve kapalı), mobil WebKit (WebGL açık), hareket, kazma, su, doku, ışık, kısa performans ve 12 istemcili oda testleri geçti. Beş haritada 6.000/6.000 başlangıç sinyali alındı, ortak ilk hedef yok. Ek tohumlarla 1.040/1.040 bot puan aldı. Standart ilk puan medyanları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniyede kaldı.

### V2 aşama 11 — Otomatik kalite, uzun turlar ve bellek

WebGL kapalıyken kamera ve dünya sabit olsa bile her karede bütün pikseller için ışın hesabı tekrarlanıyordu. Artık renk ve derinlik tamponları tekrar kullanılıyor. Hareket, blok değişimi, nişan, çatlak, ışık, görüş açısı ve ekran boyutu değiştiğinde arazi yeniden çiziliyor. Diğer oyuncular ve yerleştirme önizlemesi ayrı çiziliyor. Bekleme kareleri kalite yükseltmek için kullanılmıyor.

- `d87f2b7` ve bu sürüm için yalnız yerel test sunucusunun belleğinde her haritaya aynı tohum verildi. `LONG=1` ile mobil Chromium, WebGL kapalı, 740 × 360, düşük ayar. Beş oda aynı makinede eşzamanlı 180 saniye çalıştı. Her altı saniyede aynı dönüş, aşağı bakış ve kazma dizisi uygulandı. Tüm turlar sonuç ekranına ulaştı.
- Toplam arazi çizimi 53.775 → 25.412 (%52,7 azalma), beş odanın toplam çizim süresi 141,686 → 62,628 saniye (%55,8 azalma). Her haritada iki sürümde de ortanca kare aralığı 16,7 ms. 33,3 ms sınırını aşan aralıklar 61/53.768 → 48/53.833 oldu. Ölçülen süre oyun döngüsüne girişler arasındadır.

| Harita | Tohum | Arazi çizimi | %95 kare aralığı (ms) | 33,3 ms üzeri | Kırılan blok |
|---|---:|---:|---:|---:|---:|
| Yeşil Ada | 1748930726 | 10750 → 5298 | 19,3 → 18,5 | 11 → 8 | 37 |
| Çöl Vahası | 1520095372 | 10753 → 4992 | 19,2 → 18,7 | 13 → 10 | 27 |
| Karlı Dağ | 1735836725 | 10758 → 5027 | 19,3 → 18,8 | 11 → 11 | 30 |
| Volkan Adası | 1186049201 | 10755 → 5045 | 19,4 → 18,6 | 12 → 11 | 30 |
| Takımadalar | 1025988650 | 10759 → 5050 | 19,3 → 18,2 | 14 → 8 | 31 |

- Her iki sürümde de 34.000 piksel hedefi korundu ve oyun sırasında derinlik tamponu yeniden ayrılmadı. Yeni sürümde beş odanın çöp toplama sonrası toplam JavaScript yığını başlangıçta 29.652 KiB, sonda 31.149 KiB idi. Tampon belleği 29.458 → 29.455 KiB oldu. Tek turdaki iki ölçüm, uzun vadede bellek sızıntısı olmadığını kanıtlamaz.
- Beş haritanın üç çözünürlüğünde önceki sürümle aynı kamera konumunda 15/15 renk ve derinlik özeti eşleşti. Sabit 120 karede ilk çizimden sonra sıfır ek arazi hesabı yapıldı. Hareketli oyuncu, yerleştirme, çatlak ve kazma dâhil 17 durumdaki piksel ve derinlik karşılaştırmaları tam çizimle eşleşti.
- WebGL otomatik kalite denetleyicisi, yüksek ayarda sürekli yavaşlayınca önce orta ayara iniyor. Üst kaliteye geçiş kısa sürede başarısız olursa yeniden deneme süresi 6 saniyeden kademeli olarak en fazla 60 saniyeye çıkıyor. Orta ayarda 60, yüksek ayarda 20 kare/sn üreten kontrollü iki dakikalık dizide kalite geçişi 28 → 9 oldu. Ses ayarlanınca düşük seviye korunuyor. Sabit 30 Hz, 60 Hz'e toparlama, tek 900 ms takılma, elle seçilen Ultra ayarı ve gizli sekme kontrolleri geçti.
- Otomatik modda düşük ayrıntı düzeyi de 1,6 saniyeden uzun süre yavaş kalırsa 3B tuval hedefi 310.000 → 160.000 → 96.000 piksele iner. Sürekli hızlanınca önce çözünürlük geri gelir. Arayüz ve dokunma alanları değişmez. Elle seçilen düşük kalite 740 × 360 ekran testinde tam boy kaldı.
- Yeşil Ada'da aynı tohum, aynı yatay kamera hareketi ve 740 × 360 görünümle Chromium SwiftShader ölçümü yapıldı. 12 saniye ısınmadan sonraki 18 saniyede 3B tuval 740 × 360 → 444 × 216, ortalama 12,8 → 31,3 FPS, ortanca aralık 77,3 → 26,4 ms, %95 aralık 150,8 → 61,9 ms oldu. Yeni `WEBGL=1` testiyle tekrarda 32,0 FPS ve %95 aralık 63,2 ms ölçüldü. Bazı kareler 33,3 ms'yi aşıyor ve çözünürlük düşünce görüntü yumuşuyor.
- Mobil Chromium (WebGL açık ve kapalı), mobil WebKit, ışık, ses, hareket, kazma, doku, su ve 12 istemci testleri geçti. Beş haritada 6.000/6.000 başlangıç sinyali, ortak ilk hedef yok. Ek tohumlarla 1.040/1.040 bot puan aldı. Standart ilk puan medyanları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye.
- Ölçümler emülasyonla sınırlı. Fiziksel cihazlarda kararlı 30/60 FPS, ısınma ve pil tüketimi doğrulanmadı. Çizim süresindeki azalma pil tasarrufu yüzdesi olarak yorumlanamaz.

### V2 aşama 12 — Gecikme ve yeniden katılma

İstemci artık son uyguladığı değişiklik sayısını tur tohumuyla birlikte gönderiyor. Sunucu eksik kayıtları oradan itibaren aktarıyor. Eski turdan gelen istekler dikkate alınmıyor. Yeniden katılanlar ve geçersiz konum bildirenler tam kayıt alıyor. Oyuncu henüz bütün blokları almadığında hareket ve kazma bekliyor, basılı kontroller bırakılıyor ve “Ada güncelleniyor…” mesajı görünüyor. Tur süresi ve puanlama değişmedi.

- `fc044ac` ile aynı kontrollü 3.002 değişikliklik testte, önceki istemci iki değişiklik eksikken ve ilk 3.000 kayıt yeni yüklenmişken oynamaya izin veriyordu. İki durumda da şimdi veriler tamamlanana kadar girişler duruyor. Daha önce 3.000 kaydı almış istemciye ilk yanıtta 3.000 eski kayıt yerine iki eksik kayıt geldi. Sıfırdan dönen istemcide sonraki pakete kadar geçen sunucu süresi 720 → 120 ms oldu. Bu süre denetimli oyun döngüsüne ait, ağ gecikmesini içermiyor. Tekrarlanan istek, eksik veya geçersiz kayıt sırası ve eski tur denemeleri geçti.
- `room.test.cjs` ile 11. aşamadaki beş sabit tohumda önceki ve yeni sunucuya aynı kazı dizisi uygulandı. Harita başına 12 yerel Socket.IO istemcisi tek elmas için yarıştı ve tek ödül verildi. Kazı komutlarına 0–225 ms gecikme eklendi. Her turda üç bağlantı kapandı, dokuz altın kazıldı, aynı üç oyuncu yeniden katıldı. Dokuz değişikliği kaçıran ayrı bir bağlı istemciye her haritada 22 → 9 kayıt gönderildi.
- Sabit tohumlarda 15/15 geri dönüş ve 60/60 dünya kopyası doğrulandı. Oyuncu kimlikleri, başlangıç ve bitiş zamanları, maden adetleri, canlı puanlar ve sonuçlar eşleşti. Her haritadaki 22 blok toplam 60 puan getirdi. Sunucunun rastgele seçtiği beş ek tohumla da test geçti.
- Mobil Chromium (WebGL açık ve kapalı) ve mobil WebKit’te elmas güncellemesi atlandı. Basılı kazma iptal edildi, yalnız eksik kayıt geldi ve kömür ile elmas toplam 13 puan verdi. Ayrıca iki tarayıcıda sayfayı yenileyince tek elmaslı turda aynı oyuncu, bitiş zamanı, kazılmış blok ve 12 puan korundu. Hareket, kazma, doku, su, ışık, ses ve kısa performans testleri geçti.
- Beş haritada 6.000/6.000 başlangıç sinyali alındı, ortak ilk hedef yok. Ek tohumlarla 1.040/1.040 bot puan aldı. Standart ilk puan medyanları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye. Fiziksel telefon, gerçek hücresel ağdaki paket kaybı ve uzak sunucu gecikmesi doğrulanmadı.

### V2 aşama 13 — İlk saniye ve son karşılaştırma

Önceki test ilk saniyede yürüyüşü ölçüyordu. Telefonun hareket kolu sonuna kadar itilince koşu başlıyor. Kamera yönünü seçen 4,5 blokluk arazi taraması, hızlanma ve otomatik sıçrama sonrasında oyuncunun nereye basacağını her zaman öngöremiyordu. Özellikle Takımadalar'da önceki sürümde 1.200 koşunun 308'i suya girdi.

İstemci doğuşta 32 yönü puanlayıp en iyi adaydan başlayarak bir saniyelik koşuyu oyuncunun ayrı bir kopyasında deniyor. Takımadalar ve Volkan Adası'nda yürüyüşü de deniyor. Üç blok açık yol yoksa en az iki blok ilerleyebilen kuru bir rota, o da yoksa ilk taramanın en iyi yönü seçiliyor. Tahmin sırasında ses ve görsel efekt üretilmiyor. Oyuncunun konumu, girdileri, kazma hızı, harita ve puanlama kuralları değişmedi.

#### Oynanış

Beş haritada aynı 20 + 80 tohum ve 12 oyuncuyla, ilk bir saniye yön değiştirmeden ölçüldü. 60 FPS zaman adımında kare başına iki fizik adımı kullanıldı. Karşılaştırma eski sürümlerin kendi sunucu ve istemci koduyla yapıldı.

| 6.000 başlangıçta ölçülen olay | V2 öncesi `4d98ea1` | Aşama 12 `288c392` | Aşama 13 |
| --- | ---: | ---: | ---: |
| Aynı ilk cevhere yönelen ek oyuncu | 80 | 0 | 0 |
| İlk hedef 10 bloktan uzak | 238 | 0 | 0 |
| Yürüyüşte su / magma | 452 / 31 | 168 / 10 | 0 / 0 |
| Koşuda su / magma | 707 / 31 | 357 / 19 | 0 / 0 |
| Koşuda iki bloktan az ilerleme | 62 | 24 | 3 |
| Koşu sonunda ilk hedefe yatayda daha yakın | 963 | 2.303 | 2.357 |

30 FPS zaman adımında koşarak suya girenlerin sayısı aynı 6.000 başlangıçta 713 → 351 → 13, magmaya basanların sayısı 32 → 19 → 0 oldu. Son 13 olayın 10'u Takımadalar'da. Ek olarak harita başına 20 yeni tohumda (`7654321 + i × 31313737`, i = 0…19) önceki aşama ile karşılaştırıldı. 1.200 koşuda suya giriş 30 FPS adımıyla 72 → 3, 60 FPS adımıyla 73 → 0 oldu. Gerçek kare süreleri dalgalanır ve ilk yön her dünyada güvenli bir rota garanti etmez.

Her iki sürümde ek tohumlar dahil 1.040/1.040 bot puan kazandı. Aşağıda standart üç dakikalık turlarda harita başına 80 botun sonuçları var. Botlar kendi rotalarını seçtiği için bu veriler kamera düzeltmesinin insan oyunculara etkisini ölçmez.

| Harita | İlk puan medyanı, saniye (V2 öncesi → V2) | Toplam puan (V2 öncesi → V2) |
| --- | ---: | ---: |
| Yeşil Ada | 10,08 → 10,08 | 3.156 → 3.152 |
| Çöl Vahası | 10,64 → 11,34 | 3.387 → 3.342 |
| Karlı Dağ | 10,64 → 10,50 | 2.704 → 2.769 |
| Volkan Adası | 11,20 → 11,20 | 3.083 → 3.010 |
| Takımadalar | 13,16 → 13,30 | 2.510 → 2.580 |

#### Görüntü ve performans

- [Beş haritanın ve kontrollü mağara sahnesinin karşılaştırması](v2-karsilastirma.jpg) mobil Chromium WebGL'de aynı kamera, 640 × 320 tuval ve 3. kalite düzeyiyle alındı. Harita sırasıyla tohumlar 1748930726, 1520095372, 1735836725, 1186049201 ve 1025988650. Son satırda beş maden aynı taş duvara yerleştirildi. Ayrı ışık testinde 4,5 blok uzaktan altın yüzeyinde en az bir renk kanalı 255'e ulaşan piksel oranı %13,7'den sıfıra indi. V2'de beş cevherin hiçbirinde bu sınıra ulaşılmadı.
- Yeşil Ada'da otomatik kalite, aynı doğuş (36,5 / 18 / 29,5), aynı yatay kamera hareketi, 740 × 360 görünüm, Chromium SwiftShader ve 12 saniye ısınma ile ölçüldü. Takip eden 18 saniyede V2 öncesi 16,4 FPS, V2 31,2 FPS verdi. Kare aralığının medyanı 63,9 → 26,4 ms, %95 değeri 114,9 → 61,7 ms. Bu kazanımın karşılığında 3B tuval 740 × 360'tan 444 × 216'ya düştü. İlk denemede de hız 15,4 → 26,1 FPS idi. Ağır kareler ve düşük çözünürlükte yumuşama sürüyor.
- Yeni yön araması yalnızca doğuşta çalışıyor. Yerel Node ölçümünde ilk 100 çağrıdan sonraki 2.300 örnekte medyan süre 0,03 → 0,13 ms, %95 değeri 0,06 → 0,54 ms oldu. Bu değerler `288c392` ile karşılaştırıldı.

#### Kontroller ve kalan riskler

- `mining.test.cjs` ek tohumlarla ve geniş başlangıç örneğiyle geçti. Hareket, kazma geri bildirimi, doku, su, aydınlatma, ses ve kısa performans testleri geçti. Mobil Chromium'da WebGL açık ve kapalı, mobil WebKit'te WebGL açık olarak tur, dokunma, güncelleme kaybı ve sonuç ekranı test edildi. Yerel 12 oyunculu oda testinde beş haritada 15 geri dönüş ve 60 dünya kopyası eşleşti.
- Çöl Vahası'nda ilk puan medyanı 0,70 saniye uzadı. Takımadalar'da dar kıyılara ve kısa rotalara dikkat edilmeli. İnsan oyuncuların süreleri, fiziksel telefonlarda kararlı 30/60 FPS, pil, ısınma ve gerçek mobil ağ doğrulanmadı.
- V2'nin 13 aşaması tamamlandı. Planı baştan başlatma. Sonraki çalışmalarda yalnızca regresyonları ve doğrulanmış eksikleri takip et. Canlıya yayınlama.

### V2 sonrası kontrol — Düşük ve değişken kare hızında ilk yön

`3cde761` sürümünde yön seçimi 60 FPS koşusunu deniyordu. 30 FPS'de kare başına üç fizik adımı atıldığında aynı yönde basamak ve kıyı geçişleri değişebiliyordu. Ayrıca su kontrolü hareketten önce yapıldığından eski test son adımdaki suya girişi kaçırıyordu. Kayıtlı 13 vakayı yeniden ürettik. Son konum da sayılınca aynı örnekte 21 ek su teması görüldü.

İstemci sadece doğuşta 30, 60 ve değişken kare sürelerinde koşuyu, Takımadalar ve Volkan Adası'nda ayrıca iki hızda yürüyüşü deniyor. İlk saniyenin ardından 100 ms daha kontrol ediyor. İlk 32 yönde yeterli açıklık yoksa ara açılara da bakıyor. Koşarken 2,5 ve yürürken 2 blok açık yol tercih ediliyor. Dar kıyılarda en kısa denemesinde bile en fazla ilerleme sağlayan kuru yön korunuyor. Hareket fiziği, haritalar, sunucu ve puan ödülleri değişmedi.

Beş harita × (20 + 80) tohum × 12 oyuncu aynı girdilerle karşılaştırıldı. Tablo ilk saniyede son konum dahil suya giren başlangıçları gösteriyor.

| Koşu zamanlaması | `3cde761` | Düzeltme |
| --- | ---: | ---: |
| 30 FPS | 34 | 0 |
| 60 FPS | 16 | 0 |
| Bir 30 FPS karesi, iki 60 FPS karesi | 39 | 0 |

- `mining.test.cjs` içinde her başlangıç aynı yönde beş kez denendi. 30.000 denemede ek 100 ms dahil su veya magma teması olmadı. 30 FPS yürüyüşte önceki bir su ve bir magma teması da giderildi. 30 FPS koşuda ilk saniyede pusula hedefine yaklaşanların sayısı 2.363 → 2.390 oldu. İki bloktan kısa koşular 4 → 5, 60 FPS yürüyüşte iki bloktan kısa ilerlemeler 28 → 14 oldu.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` geçti. 6.000 başlangıçta ortak ilk hedef yok. 1.040/1.040 bot puan kazandı. Standart üç dakikalık turlarda harita sırasıyla ilk puan medyanları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplamlar 3.152 / 3.342 / 2.769 / 3.010 / 2.580 puan olarak kaldı.
- Yerel Node ölçümünde ilk 100 çağrıdan sonraki 5.900 oyuncu eşitlemesinde başlangıç yönü dahil ortanca süre 0,067 → 0,127 ms, %95 değeri 0,202 → 0,353 ms oldu. Mobil Chromium'da WebGL açık ve kapalı, mobil WebKit'te WebGL açık testler geçti. Hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 istemcili oda testleri de geçti. Fiziksel telefonda kare süresi, pil ve ısınma ölçülmedi.
- Ayrı 32 tohumda (`10131233 + i × 48615323`, i = 0…31) 1.920 koşuda ilk saniyedeki suya girişler 30 FPS'de 14 → 0, 60 FPS'de 9 → 0, tekrarlanan 16 / 17 / 33 / 34 ms karelerde 12 → 0 oldu. 25 FPS'de 11 → 1, 72 FPS'de 6 → 2 kaldı. Bunlar simülasyon sonuçlarıdır.
- Bir sonraki kontrolde incelenmek üzere üç başlangıç kaydedildi. 25 FPS Volkan Adası 58746557 / 6, 72 FPS Karlı Dağ 1031053017 / 3 ve Takımadalar 739361079 / 11. İkinci sayı sıfırdan başlayan oyuncu dizinidir.

### V2 sonrası kontrol — Kare hızından bağımsız çarpışma ve kıyıya iniş

**Üç vaka da giderildi.** `7f857ff` sürümünde aynı ileri komutuyla Volkan Adası'nda 0,88 saniyede, diğer iki kıyıda yaklaşık 0,93 saniyede suya girildi. Kare başına değişen fizik adımı, gövdenin blok kenarına basıp basmadığını değiştiriyordu. Ayrıca ilk girdi geldiğinde zemin henüz algılanmamış olabiliyordu.

İstemci şimdi doğuşta zemini kontrol ediyor. Yön araması ve gerçek hareket aynı 1/120 saniyelik adımları kullanıyor. Kesirli süre bir sonraki kareye taşınıyor. Kamera ve yerel karakter son iki konum arasında çiziliyor. Bunun konum gösterimine maliyeti bir fizik adımı, yaklaşık 8,3 ms. Bakış yönü doğrudan uygulanıyor. Harita üretimi, hareket hızları, kazma ve puan kuralları değişmedi.

- Önceki 32 tohumda beş harita ve 12 oyuncuyla 1.920 başlangıç tekrarlandı. İlk saniyedeki su temasları 25 FPS'de 1 → 0, 72 FPS'de 2 → 0 oldu. 30, 60, 90, 120 ve 144 FPS denemelerinde de yeni sürümde temas görülmedi. Üç kıyı rotası kalıcı teste eklendi. Mobil Chromium ve WebKit'te oyun koduyla 60, sorunlu hız ve 144 FPS adımları tekrarlandığında her rotanın son koordinatları eşleşti.
- Standart ve geniş örnekte 6.000 başlangıç × 5 hareket senaryosu geçti. İlk girdi bekletilmedi. İlk saniye ve ek 100 ms boyunca su ve magma teması olmadı. Ek 72 FPS karşılaştırmasında ilk saniyedeki dört su teması da giderildi. 60 FPS koşuda pusula hedefine yaklaşanların sayısı 2.388 → 2.398, iki bloktan kısa ilerlemeler 5 → 5 oldu. Ortak ilk hedef yok.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` geçti. Ek tohumlarla 1.040/1.040 bot puan kazandı. Harita sırasıyla standart ilk puan medyanları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplam puanlar 3.152 / 3.342 / 2.769 / 3.010 / 2.580 olarak kaldı.
- Yerel Node karşılaştırmasında 6.000 örneğin ilk 100'ü çıkarıldı. Doğuş yönü dahil oyuncu eşitlemenin ortancası 0,261 → 0,232 ms oldu. 30 FPS'de hareket ve test kontrollerinin kare başına ortanca süresi 2,3 → 4,2 mikrosaniye oldu. Bu ölçüm çizimi içermiyor. Düşük kare hızında daha fazla fizik adımı çalışıyor.
- Hareket, kamera, sudan çıkış, kazma, doku, su, ışık, ses, kısa performans, 12 istemcili oda ve mobil tarayıcı testleri geçti. Chromium'da WebGL açık ve kapalı, WebKit'te açık denendi. Fiziksel telefon, gerçek dokunma gecikmesi, pil, sıcaklık ve hücresel ağ doğrulanmadı.
- Beş kısa koşunun incelemesi aşağıda tamamlandı.

### V2 sonrası kontrol — Başlangıçta dallar ve dar kıyılar

`11d8562` sürümünde Karlı Dağ'da 815940466 tohumunda 11. oyuncu alçak yapraklar ile basamak arasına sıkışıyordu. Birer derece arayla 360 yönde en iyi kuru koşu ilk saniyede 0,28 bloktu. Volkan Adası'nda bir ve Takımadalar'da üç kısa çıkış daha vardı. Sunucu artık ilk maden hedefini değerlendirirken dört yönde iki blok öteye düz veya bir blok yana kayarak çıkan kuru yolları tercih ediyor. Basamağın iki tarafında baş boşluğunu da kontrol ediyor. Arama dar adalarda çıkışı sınırlı bir noktaya dönebilir. Harita üretimi, istemci, hareket ve puan kuralları aynı.

| Harita ve tohum | Oyuncu (1–12) | İlk saniyede koşu (blok) | Yürüyüş (blok) |
| --- | ---: | ---: | ---: |
| Karlı Dağ 815940466 | 11 | 0,28 → 3,79 | 0,28 → 3,03 |
| Volkan Adası 240107530 | 7 | 1,70 → 2,50 | 1,66 → 2,50 |
| Takımadalar 72156257 | 5 | 0,81 → 3,81 | 0,62 → 2,89 |
| Takımadalar 264100568 | 6 | 1,95 → 3,74 | 1,41 → 2,84 |
| Takımadalar 1223822129 | 12 | 1,69 → 3,53 | 1,28 → 2,83 |

- Mobil Chromium ve WebKit emülasyonunda aynı beş sunucu başlangıcı ve tam ileri girdisiyle 30, 60 ve 120 FPS adımlarında mesafeler eşleşti. İlk hedefin sütununa test oyuncusu yerleştirilip yukarıdan kazıldığında her iki sürümde de 5/5 puan kazandı. Bu işlem madene yürüyüşü ölçmüyor. Yeni kalıcı test eski sürümde 815940466'da durdu, yeni sürümde sekiz rota geçti.
- Beş harita × 100 tohum × 12 oyuncuda 112 başlangıç konumu değişti. İlk saniyede iki bloktan kısa koşu 5 → 0, yürüyüş 14 → 6, bir bloktan kısa yürüyüş 2 → 0 oldu. Koşuda ilk hedefe yatayda yaklaşanlar 2.398 → 2.402. 30.000 hareket denemesinde ilk 1,1 saniyede su veya magma teması yok. 6.000 ilk hedefin tamamı 10 blok içinde, kuru ve aynı odadaki diğer hedeflerden ayrı sütunlarda. Ayrıca 32 farklı tohumla 1.920 başlangıçta da kısa koşu yok, kısa yürüyüş 3 → 2.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` geçti. 1.040/1.040 bot puan kazandı. Standart üç dakikalık turlarda ilk puan ortancaları harita sırasıyla 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye olarak kaldı. İlk dört haritada toplamlar 3.152 / 3.342 / 2.769 / 3.010 olarak kaldı. Takımadalar'da 2.580 → 2.561. Ek 320'şer botta Yeşil Ada 12.196, Volkan Adası 11.212 → 11.202. Başlangıç noktası değişince ilk cevher de değişebiliyor.
- Yerel Node ölçümünde 500 dünya dönüşümlü karşılaştırıldı. İlk 20 hariç harita seçiminin ortancası 3,34 → 3,07 ms, yüzde 95 değeri 6,12 → 6,22 ms. İstemciye ek iş gelmedi. Hareket, kazma, su, doku, ışık, ses, kısa performans, 12 istemci ve 15 yeniden bağlantı testleri geçti. Chromium'da WebGL açık ve kapalı, WebKit'te açık mobil testler geçti. Fiziksel telefon, pil, sıcaklık ve gerçek mobil ağ doğrulanmadı.
- Altı kısa yürüyüşte kontrol ve ilk madene erişim incelemesi aşağıda tamamlandı.

### V2 sonrası kontrol — Dokunmatik kolun ara hızlarında güvenli çıkış

`4b20652` sürümü yön seçerken klavye yürüyüşünü ve tam ileri koşuyu deniyordu. Aynı doğrultuda kol biraz geri çekildiğinde sıçrama farklı bir hücrede bitebiliyordu. Örneğin Volkan Adası'nda 58746557 tohumunda 7. oyuncu 46 pikselde kuru kalırken 44 pikselde suya düştü. Yeşil Ada'da 935905661 tohumunda 7. oyuncu 30 pikselde iki engel arasında kaldı. Mobil Chromium ve WebKit'te ilk saniyedeki hareketi 0,28 → 1,60 blok oldu.

İstemci ilk yönü seçerken su veya magma üzerinden geçen ve çapraz geçişte bunların köşesine değen adaylarda koşu hızlarını yarım piksel aralıklarla deniyor. Dar çıkışlarda daha yavaş yürüyüşü de kontrol ediyor. Uygun yön bulunamazsa iki ana hızda geçilebilen en iyi yön yedekte kalıyor. Kontrol hassasiyeti, hızlar, sunucu, başlangıç noktaları, madenler ve puanlar değişmedi.

- Beş harita × 100 tohum × 12 oyuncu için 15 girdiyle ilk 1,1 saniye karşılaştırıldı. Klavye, 30/35/40/43 piksel yürüyüş, koşu başladıktan sonra 40/41/42/43 piksele dönüş ve 43,3/44/44,5/45/45,5/46 piksel ileri itiş kullanıldı. 90.000 denemede su teması 121 → 0, magma teması 4 → 0 oldu. Yalnız 44 pikseldeki 17 su teması da giderildi. Ek 32 tohumda 28.800 denemenin hiçbirinde yeni sürüm suya veya magmaya girmedi. Sabit girdiler tüm parmak hareketlerini kapsamıyor.
- 6.000 ilk bakış yönünden 44'ü değişti. Standart testte iki bloktan kısa koşu 0 → 0, klavye yürüyüşü 6 → 6. Yeşil Ada'daki kısa yürüyüşün yerini Takımadalar'da 288093608 tohumundaki kuru ama daha kısa çıkış aldı. Tam koşuda ilk madene yatayda yaklaşanlar 2.402 → 2.403, hedefi arkada kalanlar 625 → 629. İlk madenler ayrı, 10 blok içinde ve su altında kalmıyor.
- Eski ve yeni kısa yürüyüşlerin birleşimindeki yedi noktadan 30 piksel ileri hareket sonrası yön verilerek ilk hedef sütununda sunucudan puan alındı. Beşinde yürüyüş ve sıçrama yeterliydi. Takımadalar'da 1271808207 ve 288093608 tohumlarında yatay tünel de kazıldı. Denenmiş iki rotanın taş kazmayla ilk puana kadar hesaplanan kazı süreleri 15,05 ve 5,50 saniye. Bunlar en kısa rota veya gerçek oyuncu süresi ölçümü değil. Konumlar istemci fiziğiyle ilerletildi, hedef bloklar test tarafından seçildi.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` geçti. 1.040/1.040 bot puan aldı. Standart üç dakikalık turlarda harita sırasıyla ortanca ilk puan süreleri 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamlar 3.152 / 3.342 / 2.769 / 3.010 / 2.561 olarak kaldı. Hareket, kazma, su, doku, ışık, ses, kısa performans, 12 istemci, 15 yeniden bağlantı ve mobil testler geçti.
- Kalıcı test 15 başlangıçta gerçek kol hesabını kullanıyor. Mobil Chromium ve WebKit emülasyonunda 15 başlangıç × 17 girdi × 30/60/120 FPS adımlarında tarayıcı başına 765 tekrar yapıldı. Su 100 → 0, magma 12 → 0, bir bloktan kısa hareket 6 → 0. Aynı girdinin farklı kare hızlarındaki tekrarları bu sayılara dahil.
- Yerel Node'da 6.000 eşleştirilmiş başlangıcın ilk 100'ü hariç, yön seçimi dahil ilk oyuncu eşitlemesinin ortancası 0,096 → 0,098 ms, yüzde 95 değeri 0,228 → 0,604 ms oldu. Ek hesap yalnız doğuşta yapılıyor. Fiziksel telefon, pil, sıcaklık ve hücresel ağ doğrulanmadı.
- Takımadalar'da 1271808207 tohumunun 5. oyuncusu için kısa rota ve rakiplerin ilk madene erişimi aşağıda incelendi.

### V2 sonrası kontrol — Uzak ilk madenin yanına rakip yerleştirme

`d3019db` sürümünde 1271808207 tohumunda 5. oyuncunun ilk demiri yatayda 7,28 blok ötedeydi. 4. oyuncu aynı demire 1,41 blok uzakta başlıyordu. İki pusula farklı blokları gösterse de 4. oyuncu komşu demire daha erken ulaşabiliyordu.

- Eski sürümde 5. oyuncu için önceki 15,05 saniyelik tünelden daha kısa bir yol bulundu. Kuzeye doğru iki hücrelik geçit açıldı, kol 32 piksel itildi ve üç blok aşağı kazıldı. Mağara boşluğundan son demire erişildi. İstemcinin nişan ve menzil kontrolüyle 8 blok kırıldı, sunucu 2 puan verdi. Taş kazmayla toplam kırma süresi 5,60 saniye. Ayrı tekrarda 4. oyuncu aynı demiri 3,80 saniyelik kazıyla alabildi. Yeni başlangıçta 5. oyuncu demirin üstünde, 5 blok ve 2,90 saniyelik kazıyla 2 puan alıyor. Mobil Chromium ve WebKit emülasyonunda iki rota da tekrarlandı. Süreler blok sertliklerinden hesaplandı. Yürüme, düşme ve nişan alma dahil değil. En kısa yol garantisi yok.
- Sunucu artık yatayda en az 6 blok uzaktaki ilk hedefin 3 bloktan yakınına rakip yerleştiren adayların maliyetine 2 ekliyor. Eşikler oyuncular arası başlangıç mesafesi ve yarısından alındı. Kontrol iki yerleşim sırasını da kapsıyor. Bu bir tercih. Madenler ortak, harita üretimi, istemci ve puan kuralları değişmedi.
- Aynı beş harita × 100 tohum × 12 oyuncuda 45 dünyanın 84 konumu değişti. Bu ölçüte giren başlangıç sayısı harita sırasıyla 11 / 1 / 9 / 16 / 10 iken toplam 47 → 0 oldu. Ek 32 tohum ve 1.920 başlangıçta 14 → 0. Daha küçük mesafe farkları dahil edildiğinde ilk hedefe yatayda daha yakın bir rakibi olanların sayısı ana örnekte 623 → 599. Ortak ilk kazı sütunu, su altında veya 10 bloktan uzakta ilk hedef yok. Yeni test eski sürümde 143324662 tohumunun 12. oyuncusunda hatayı yakaladı.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` geçti. 1.040/1.040 bot puan aldı. Standart 80'er botun harita başına ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 olarak kaldı. Ek 320'şer botta Yeşil Ada 12.196 → 12.225, Volkan Adası 11.202 → 11.202 puan.
- Ayrı üç dakikalık 100 odada bir hareketsiz ev sahibi ve 11 bot denendi. Her iki sürümde 1.100/1.100 bot puan aldı. Harita başına ilk puan ortancaları aynı kaldı. Oda başına en yüksek ve düşük bot puanı farkı ortalama 35,43 → 35,18, toplam puan 36.290 → 36.235 oldu. Takımadalar'da toplam 6.019 → 6.047. 1271808207 ile ayrı bir tekrarda 5. botun ilk puanı 23,52 → 15,12 saniye, tur toplamı 33 → 40 oldu. Botlar kendi rotalarını seçiyor.
- 118.800 ileri hareket denemesinde ilk 1,1 saniyede su veya magma teması olmadı. Hareket, kazma, su, doku, ışık, ses, kısa performans, 12 istemci, 15 yeniden bağlantı ve mobil testler geçti. İlk 20 dünya hariç 480 eşleştirilmiş harita seçiminde yerel sunucu işlem süresi ortancası 3,08 → 3,08 ms, yüzde 95 değeri 6,01 → 6,03 ms. Fiziksel telefon, gerçek oyuncuların puan süreleri ve hücresel ağ doğrulanmadı.
- **Durum** V2 tamamlandı. Sonraki çalışmalarda yalnızca regresyonları ve doğrulanmış eksikleri izle. Kalan mesafe farklarının gerçekten puan kaybına yol açıp açmadığını karşılıklı kazı denemeleriyle incele. Yayınlama yapma.

### V2 sonrası kontrol — Aynı madende son darbenin zamanı

`174510a` sürümünde tam kazı süresini dolduran karenin sonunda ilerleme bazen 1'in çok az altında kalıyordu. İstemci son darbeyi ve kazı isteğini bir kare geciktiriyordu. Artık yalnızca tamamlanma eşiğinde 10⁻¹² düzeyindeki yuvarlama payı hesaba katılıyor. Blok sertlikleri, başlangıçlar, sunucu ve puan kuralları aynı kaldı.

- `feedback.test.cjs` önce çimende 20 FPS'de 10. kareyi kaçırdı. Yeni test 23 blok × 3 kazma × 9 kare hızında ilk geçerli kareyi tam milisaniye cinsinden hesaplıyor. Mobil Chromium ve WebKit emülasyonunda aynı girdilerle geç kırılanlar 110/621 → 0/621, puan verenlerde 34/162 → 0/162. Bir mikrosaniye eksik kazıda istek çıkmadı. Ayrı denemede 20, 30, 60, 90 ve 120 FPS çevresinde kare zamanlarını ±3 ms değiştirip her üçüncü kareyi sabit tuttuk. Elması geç kıran örnekler 236/305 → 0/305.
- Beş haritada 20'şer tohumla iki oyuncu aynı elmasın menziline yerleştirildi. 60 FPS'deki oyuncu 30 FPS'dekinden 10 ms önce başladı. İstemcinin sabit hedefe kazı sürelerine göre istekler yerel oyun modülüne sıralandı. Oyuncu kimlikleri dönüşümlü kullanıldı. İstek zamanları 1.516,67 ve 1.510 ms iken 1.500 ve 1.510 ms oldu. Önce başlayan 0/100 → 100/100 kazandı. Her elmas yalnızca bir kez 12 puan verdi. Ağ gecikmesi eklenmedi.
- İlk pusula hedefi yatayda başka bir oyuncuya daha yakın olan 599/6.000 başlangıçta iki oyuncuyu da aynı madene yönelttik. İkisi de 60 FPS'de, yürümeden, yerçekimi, nişan, menzil ve ortak blok değişimleriyle en fazla 15 saniye kazdı. Her iki sürümde de 154 kez pusulasında o madeni gören, 105 kez en yakın rakip önce bitirdi. 5 denemede aynı karede bitirdiler, 335'inde ikisi de hedefi kıramadı. Başta iki oyuncunun da menzilindeki 42 madende sayılar sırasıyla 14 / 23 / 5 / 0 oldu. Rakibin başka bir pusula hedefini bilerek seçtiği bu deney doğal oyuncu davranışını ölçmüyor.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` geçti. 6.000 başlangıçta ortak ilk hedef yok. 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 olarak kaldı. Botlar kendi kazı sürelerini kullanıyor.
- Hareket, kazma, doku, su, ışık, ses, kısa performans, 12 istemci ve 15 yeniden bağlantı testleri geçti. Mobil Chromium'da WebGL ve CPU, WebKit'te WebGL ile tur, dokunma, sonuçlar ve yeniden başlatma doğrulandı. Fiziksel telefon ve hücresel ağ denenmedi.
- **Durum** V2 tamamlandı. Sonraki kontrolde yalnızca regresyonları ve doğrulanmış eksikleri izle. Aynı madende değişken kare süreleriyle farklı ağ gecikmelerini birlikte dene, istemcinin bitirme zamanı ile sunucuya varış sırasını ayrı ölç. Yayınlama yapma.

### V2 sonrası kontrol — Basış anı ve gecikmeli kazı yarışı

`8e85611` sürümünde kazıya ilk karenin tamamı ekleniyordu. 20 FPS'de bir sonraki kareye 1 ms kala basıldığında taş kazma elması 1.451 ms'de kırabiliyordu. İstemci artık ilk karede yalnızca düğmeye veya fareye basıldıktan sonra geçen süreyi sayıyor. Kare zamanı basıştan önceyse ilerleme bekliyor. Sunucu, puanlar ve süre sınırı değişmedi.

- Mobil Chromium ve WebKit'te dokunma ve fareyle aynı basış tekrarlandı. 20 / 30 / 60 / 120 FPS'de istek zamanı basıştan itibaren 1.451 / 1.467,67 / 1.484,33 / 1.492,67 ms iken dört hızda da 1.501 ms oldu. Bu örnekte 1.500 ms'yi dolduran ilk kare o anda çiziliyor. `mobile.test.cjs` içindeki yeni test eski sürümde iki girişte de erken kırılmayı yakaladı. Son kareyi 49 ms tutunca istek tam 1.500 ms'de çıktı. `feedback.test.cjs` ayrıca basıştan 2 ms önce zaman damgası almış bir kareyi sınadı.
- Beş haritada 20'şer tohum, iki oyuncu, dört tek yönlü gecikme çifti kullanıldı. A, B'den 10 ms önce başladı. Oyuncu kimlikleri dönüşümlü kullanıldı. İki oyuncu aynı elmasın menziline yerleştirildi. Sabit hedefte farklı basış anları ve 20–144 FPS aralığında yedi hızla, kare zamanları ±3 ms değiştirilerek istemcinin kazı komutu ölçüldü. Beklenen varış için basıştan itibaren 1.500 ms'yi dolduran ilk karenin zamanına bağlantı gecikmesi eklendi. Komutlar varış sırasıyla yerel sunucu modülüne verildi.

| A / B gecikmesi (ms) | A önce bitirdi (yeni) | A puanı aldı (yeni) | Beklenenden farklı kazanan (eski → yeni) |
| --- | --- | --- | --- |
| 45 / 45 | 85 / 100 | 85 / 100 | 28 → 0 |
| 120 / 35 | 85 / 100 | 0 / 100 | 0 → 0 |
| 25 / 135 | 85 / 100 | 100 / 100 | 0 → 0 |
| 70 / 52 | 85 / 100 | 20 / 100 | 40 → 0 |

- Her iki sürümde her elmas için tek oyuncuya 12 puan verildi. Dört ağ düzeninde aynı 200 basış tekrarlandı. Erken çıkan istekler 184/200 → 0/200 oldu. Yeni sürümde ağ gecikmesi 165/400 yarışta bitirme sırasını tersine çevirdi. Kural gereği sunucuya ilk ulaşan geçerli istek kazandı.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` geçti. 6.000 başlangıçta ortak ilk hedef yok. 1.040/1.040 bot puan aldı. Harita başına standart 80 botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan olarak kaldı. Botlar istemci düğmesini kullanmıyor.
- Hareket, kazma, doku, ışık, su, ses, kısa performans, 12 istemci, 15 yeniden bağlantı ve mobil testler geçti. Chromium'da WebGL ve CPU, WebKit'te WebGL denendi. Ağ süreleri simüle edildi. Fiziksel telefon ve hücresel ağ doğrulanmadı.
- **Durum** V2 tamamlandı. Sonraki kontrolde yalnızca regresyonları ve doğrulanmış eksikleri izle. Bağlantı kesildiğinde basılı kalan kazının, yeniden bağlantıda parmak kaldırılmadan ilerleyip ilerlemediğini kontrol et. Yayınlama yapma.

### V2 sonrası kontrol — Kısa bağlantı kesintisinde basılı kalan kazma

`8105f2d` sürümünde tarayıcı çevrimiçi kalırken yalnızca oda bağlantısı koparsa basılı kazma, 5,5 saniyelik bekleme eşiğine ulaşmadan geri dönen bağlantıda çalışmayı sürdürüyordu. Ekranın aynı verilerle yeniden çizilmesi de son paket zamanını yeniliyordu.

- Oyun artık odanın bağlantı kesildi uyarısı geldiğinde basılı kontrolleri bırakıyor, kazı ilerlemesini sıfırlıyor ve yeni oyun verisini bekliyor. Eski görünüm tekrar çizilirse bekleme sürüyor. Yeni dokunuşla tekrar kazılabiliyor. Sunucu ve puan kuralları değişmedi.
- Mobil Chromium'da aynı odada her iki sürümle aynı açık cevherin üstüne yerleşildi. Kazı %10'u geçince WebSocket kapatıldı. Parmak basılıyken yeniden bağlantıdan 1,8 saniye sonrasına kadar gözlem yapıldı. Harita sırasıyla tohumlar 272867054 / 1726444093 / 745421716 / 560314095 / 875434865, blok numaraları 7195 / 5217 / 6383 / 13736 / 6581. Basılı kalan kazma 5/5 → 0/5, sunucudaki blok değişikliği 5 → 0. Yeni basış olmadan kazanılan puanlar 12 / 12 / 0 / 12 / 7 iken hepsi sıfıra indi. Kopma süreleri gerçek yerel yeniden bağlanma süresine göre değişti.
- Beş ayrı tohumda bağlantı döndükten sonra yeni dokunuşla 12 / 12 / 7 / 12 / 12 puan alındı. Tur bitiş zamanı değişmedi. `mobile.test.cjs` eski sürümde kopmanın algılanmadığını yakaladı. Yeni kontrol mobil Chromium'da WebGL ve CPU, WebKit'te WebGL ile geçti. Aynı görünümü yeniden çizme, önceki parmağı kaldırma ve yeni basış da sınandı.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` sonuçları önceki sürümle aynı. 6.000 başlangıçta ortak ilk hedef yok. 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplam puanları 3.152 / 3.342 / 2.769 / 3.010 / 2.561. Hareket, kazma, doku, su, ışık, ses, kısa performans, 12 istemci ve 15 yeniden bağlantı testleri geçti.
- **Sınır** Oyun doğrudan soket olayı almıyor. Kısa kopmayı algılamak için yalnızca odanın mevcut bildirimini okuyor. Bildirim metni veya konumu değişirse bu kontrol yeniden sınanmalı. Tarayıcının çevrimdışı olayı ve paket zaman aşımı korunuyor. Fiziksel telefon ve hücresel ağ denenmedi.
- **Durum** V2 tamamlandı. Sonraki kontrolde yalnızca regresyonları ve doğrulanmış eksikleri izle. Kazı isteği gönderildikten sonra sunucu yanıtı gelmeden bağlantı kesilirse blok, pusula ve puanın yeniden bağlantıda tutarlı kaldığını denetle. Yayınlama yapma.

### V2 sonrası kontrol — Kazı isteği veya yanıtı kaybolduğunda maden ve pusula

`575f3f1` sürümünde istemci elması kırılmış gösterdikten sonra istek kaybolursa bağlantı dönse bile blok 3,5 saniyelik bekleme bitene kadar kayıptı. Pusula bu sırada seçtiği komşu madeni tercih edebiliyordu.

- İstemci bağlantı kesintisinde bekleyen değişiklikleri saklıyor. Yeniden bağlanınca önce sunucunun bütün değişiklik sayfalarını uyguluyor, ardından doğrulanmayan blokları oyuncu hareket etmeden geri alıyor. Pusula önceki hedefi güncel konumdan tekrar değerlendiriyor. Kesintisiz oyunda 3,5 saniyelik sınır ve sunucudaki puan kuralları korundu.
- Mobil Chromium'da beş yerel odada iki sürüm aynı elmasla denendi. Harita sırasıyla tohumlar 818887474 / 662455830 / 897492319 / 1546760926 / 1082043953, blok numaraları 4792 / 5454 / 4111 / 6280 / 5548. Testte konum ve nişan sabitlendi, son darbede WebSocket üzerinden çıkan kazı isteği sunucuya iletilmeden bağlantı kapatıldı. Eski sürümde oyun yeniden açıldıktan sonra elmasın görünmesi 2.327 / 1.930 / 2.617 / 2.556 / 2.013 ms daha sürdü. Yeni sürümde 5/5 elmas ilk oynanabilir anda geri geldi, pusula beşinde de aynı hedefi gösterdi. Puan değişmedi.
- Aynı beş elmasta bu kez sunucu kazıyı işledikten sonra değişikliği taşıyan paket kesildi. Yeniden bağlanınca 5/5 elmas kırılmış kaldı, pusula yön değiştirdi, her biri bir defa 12 puan verdi. Tur bitiş zamanı değişmedi. Mobil WebKit'te Yeşil Ada'da 1622249450 tohumuyla iki kayıp türü de doğrulandı.
- `mining.test.cjs` artık önbellekteki görünümü, 3,5 saniyeyi aşan kesintiyi, eşit uzaklıktaki iki elması ve iki sayfaya bölünen 3.002 değişikliği denetliyor. Eksik kömür geri geldi, rakibin aldığı elmas geri gelmedi. `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` sonuçları aynı kaldı. 6.000 başlangıçta ortak hedef yok. 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan.
- Hareket, kazma, doku, su, ışık, ses, kısa performans, 12 istemci ve 15 yeniden bağlantı testleri geçti. Mobil testlerde bazı ilk denemeler oda açılırken zaman aşımına uğradı. Tekrarda Chromium WebGL, Chromium CPU ve WebKit geçti. Fiziksel telefon ve hücresel ağ doğrulanmadı.
- **Durum** V2 tamamlandı. Yalnızca regresyonları ve doğrulanmış eksikleri izle. Sonraki kontrolde bağlantı kesikken rakibin aynı madeni kazıp yerine blok koyduğu durumda geri dönen oyuncunun blok, pusula ve puanını sınamaya öncelik ver. Yayınlama yapma.

### V2 sonrası kontrol — Kesintiden sonra eski dinamit patlaması

`892e657` sürümünde rakip elması kazıp boşluğa dinamit koyduğunda, patlamadan beş saniye sonra bağlanan oyuncu o anda savruluyordu. Aynı konuma normal blok konduğunda blok, pusula ve puanlar doğruydu.

- Sunucu fitil ve patlama zamanını bildiriyor. İstemci bağlantı geri gelirken 450 ms'lik görsel süresi dolmuş patlamanın sesini, parçacıklarını ve savurma etkisini atlıyor. Devam eden fitil kaldığı yerden yanıyor. Aynı pakette patlamış fitil yeniden başlamıyor. Tüm bloklar geldikten sonra son 30 olaydan düşmüş patlamaların ekranda kalan fitilleri de temizleniyor. Kesintisiz oyunda savurma ve puan kuralları korundu.
- İki sürümde beş harita × 20 tohum (194813 + k × 17891231, k=0…19) ve aynı kazı konumları kullanıldı. Denetimli saatte geçmiş patlamadan savrulma 100/100'den 0/100'e, patlama parçacıkları 4.600'den sıfıra indi. 100/100 aktif fitil ve 100/100 anlık patlama çalıştı. İki sürümde de 100/100 normal blok korundu, pusula eski elması bıraktı ve elması çıkaran oyuncu 12, dönen oyuncu 0 puan aldı.
- `mining.test.cjs` artık rakibin koyduğu bloğu, geciken kazıyı, fitilin 800. milisaniyesinde dönüşü, patlamadan beş saniye sonra gelen tek paketi ve arka planda 31 kömür kazısından sonra geçmişten düşen patlamayı denetliyor. 0, 220, 449, 450 ve 5.000 ms gecikmeli zincirleme ve yinelenen olaylar için 10 ek kontrol geçti.
- Yerel iki oyunculu odada mobil tarayıcı emülasyonunda konum sabitlendi ve WebSocket kapatıldı. Önceki sürümle Chromium denemesinde (tohum 410088701, blok 4393) dönüşte dikey hız 9,04 oldu ve fitil ile patlama sesi çaldı. Düzeltmeden sonra Chromium (833436572, 4632) ve WebKit (1559655868, 4445) denemelerinde hız 0 kaldı, eski dinamit sessizdi. İki tarayıcıda da normal blokla tekrarlanan denemede skor 0–12, tur bitiş anı değişmedi.
- Chromium WebGL testi iki kez oda kurulmadan zaman aşımına uğradı. Altışar denemede ilk HTML yüklenince adı giren test 2/6, başlangıç isteklerinin durmasını bekleyen test 6/6 oda açtı. Dört başarısız denemede ad kutusu boştu. Yalnız Blok Adası mobil testinin başlangıç beklemesi değişti. Ortak lobideki davranış ayrıca düzeltilmedi.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ölçümleri iki sürümde aynıydı. 6.000 başlangıçta ortak hedef yok. 1.040/1.040 bot puan aldı. Harita sırasıyla standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan.
- Hareket, darbe, doku, su, ses, ışık, kısa performans, 12 oyuncu ve 15 yeniden bağlantı testleri geçti. Mobil Chromium WebGL, Chromium CPU ve WebKit testleri geçti. Fiziksel telefon, gerçek hücresel ağ ve uzun süreli pil tüketimi doğrulanmadı.
- **Durum** V2 tamamlandı. Yalnızca regresyonları ve doğrulanmış eksikleri izle. Sıradaki kontrolde tur değişimi sırasında bağlantısı kopan oyuncunun önceki adadan kalan etkilerini ve yeni turdaki ilk puanını denetle. Yayınlama yapma.

### V2 sonrası kontrol — Bağlantı kesikken başlayan yeni tur

`135be2b` sürümünde sonuç ve hazırlık ekranlarını kaçıran oyuncu doğrudan yeni turun oyun ekranına dönünce önceki ayarlar penceresi hareketi engelliyordu. Eski turun son 30 saniye uyarısı yeni turda aynı uyarının çıkmasını da önlüyordu.

- İstemci yeni adayı yüklerken eski ödül yazılarını, bildirimleri, parlamayı ve geri sayım durumunu temizliyor. Devam eden yeni tura doğrudan girilirse eski menü kapanıyor, süre ve puan hemen yenileniyor. Aynı turdaki kısa kesintide ayarlar açık kalıyor. Sunucu ve puan kuralları değişmedi.
- Aynı 5 harita × 4 tohum (194814, 18086045, 35977276, 53868507) iki sürümde denendi. Denetimli sunucu saati ve mobil Chromium CPU emülasyonunda hazırlığı atlayan 20 dönüşte menüyü elle kapatmadan oynanabilen durum sayısı 0'dan 20'ye çıktı. Eski puan, bildirim ve parlama 20/20'den 0/20'ye indi. Son 30 saniye uyarısı ve 10. saniye sesi her yeni turda bir kez çalıştı. İki sürümde de eski tohumla gelen kazı işlenmedi ve ilk elmas 20/20 kez 12 puan verdi.
- İki oyunculu yerel odada misafirin WebSocket bağlantısı kesildi. Ev sahibi yeni turu başlattıktan sonra misafir döndü. Önceki Chromium denemesinde 156527666 → 1000182291 geçişinde ayarlar açık kaldı. Düzeltmeden sonra Chromium 695695491 → 782060108 ve WebKit 659653095 → 1049132227 geçişlerinde oyun doğrudan açıldı. Saat uyarısı için süre, kazı için konum ve nişan testte sabitlendi. İki taş temizlendikten sonra Chromium'da dokunma, WebKit'te işaretçi olaylarıyla kazma basılı tutuldu. Her iki oyuncu da misafirin puanını 0'dan 12'ye çıkarken gördü.
- `mobile.test.cjs` artık aynı tura ve sonraki tura dönüşü ayrı denetliyor. Chromium WebGL, Chromium CPU ve WebKit geçti. Hareket, kazma, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` önceki sürümle aynı sonuçları verdi. 6.000 başlangıçta ortak hedef yok. 1.040/1.040 bot puan aldı. Harita sırasıyla standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan.
- **Durum** V2 tamamlandı. Fiziksel telefon, gerçek hücresel ağ ve pil tüketimi doğrulanmadı. Yalnızca regresyonları ve doğrulanmış eksikleri izle. Sonraki kontrolde başlamış bir tura ilk kez giren oyuncunun yanmakta olan dinamiti görebildiğini ve geçmiş patlamalardan etkilenmediğini sına. Yayınlama yapma.

### V2 sonrası kontrol — Devam eden tura girişte dinamit uyarısı

`6296cf6` sürümünde ilk görünümde bütün eski olaylar atlanırken hâlâ yanan fitil de atlanıyordu. Ayrıca 31 kömür buluntusu fitil kaydını son 30 olaydan çıkarabiliyordu. İki sayfalık adada ikinci sayfadaki eski kazma ve yerleştirme sesleri yeniden çalıyordu.

- Blok Adası sunucusu aktif dinamitlerin konum ve ateşlenme zamanlarını tam ada verisine ekliyor. Geç katılan istemci fitili geçen süreye göre gösteriyor. Geçmiş ateşleme sesini, patlamayı veya puan bildirimini baştan oynatmıyor. İlk yüklemenin bütün sayfalarında eski blok sesleri ve parçacıkları kapalı. Patlama ve puan kuralları aynı kaldı.
- Beş haritada 20'şer tohumla (194814 + k × 17891231, k=0…19) aynı kazılar tekrarlandı. Denetimli saatte 800 ms sonra gelen ilk misafirde ve arada 31 kömür kazılıp 1.000 ms sonra gelen ikinci misafirde doğru fitil sayısı toplam 0/200'den 200/200'e çıktı. 200 canlı patlama birer defa işlendi. Patlama sonrası gelen 100 misafirde geçmiş savrulma yoktu. Harita sırasıyla kazıyı yapanların toplamları iki sürümde de 1.312 / 1.290 / 1.315 / 1.369 / 1.284 puandı. `mining.test.cjs` ikinci veri sayfasındaki dinamiti, eski sesleri ve patlamadan sonra katılımı denetliyor.
- WebGL kapalıyken görünür dinamit yüzeyleri artık arazinin önbellekteki görüntüsü üzerinde yanıp sönüyor. `performance.test.cjs` içindeki 22 kontrol geçti. Parlama sırasında ek arazi taraması yapılmadı, duvar arkasında piksel değişmedi. WebGL denemesinde tek aydınlatma çağrısı görüldü ve fitil temizlenince tekrarlanmadı.
- Yerel üç kişilik odalarda ilk misafirin fitili ve ikinci misafirin geçmiş patlamadan etkilenmediği Chromium WebGL (381146692), WebKit (747989426) ve Chromium CPU (505591513) emülasyonlarında doğrulandı. CPU denemesinde oyuncu fitil yanarken oynayabildi. İki WebGL denemesinde patlama yükleme sırasında gerçekleşti. Her telefonda patlamadan önce tepki süresi kalacağı doğrulanmadı.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` aynı sonuçları verdi. 6.000 başlangıçta ortak hedef yok. 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil tarayıcı yapılandırması ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Yalnızca regresyonları ve doğrulanmış eksikleri izle. Sıradaki kontrolde zincirleme patlamadan sonra aynı konuma yeni dinamit yerleştirilirse eski zamanlayıcının yeni fitili etkileyip etkilemediğini denetle. Yayınlama yapma.

### V2 sonrası kontrol — Aynı hücrede yenilenen fitil ve zincir puanı

`235d7f8` sürümünde bir dinamit patladığında aynı hücre için bekleyen ikinci zamanlayıcı çalışmaya devam ediyordu. Hücreye yeni dinamit konursa eski zamanlayıcı bu dinamiti erken patlatabiliyor ve sonraki zincirin puanını önceki oyuncuya verebiliyordu.

- Sunucuda her aktif dinamit için tek zamanlayıcı tutuluyor. Daha erken bir zincir patlaması varsa zamanlayıcı değişiyor. Eşitlikte önce kurulan fitil korunuyor. Eski çağrı beklemede kalmış olsa bile yeni dinamiti ateşleyemiyor. İlk ateşleme zamanı geç katılanlara iletilmeye devam ediyor. Normal süre 1.700 ms, zincir gecikmesi 220 ms ve maden değerleri aynı kaldı.
- Aynı beş harita × 20 tohum (194814 + k × 17891231, k=0…19) × iki yerleştirme sırasıyla denetimli saat kullanıldı. Önceden 100 yeni dinamit 70 ms'de, 100 tanesi 500 ms'de patladı. Düzeltme sonrasında 200/200 tam 1.700 ms sürdü. Sonraki elmasa ulaşan 100 zincirde önceden yanlış oyuncuya giden toplam 2.162 puan doğru oyuncuya yazıldı. Harita sırasıyla 433 / 425 / 416 / 446 / 442 puan. İki oyuncunun toplam puanı değişmedi.
- `mining.test.cjs` her haritada normal fitilin önce, aynı anda veya zincirden sonra bittiği üç durumu denetliyor. Yeniden yerleştirme, kuyrukta kalmış çağrı, geç katılım verisi, tek elmas ödemesi ve zamanlayıcı temizliği doğrulandı. Ayrı bir kontrolde beş haritada aynı tohum, hücre ve saatle yeni tur açıldığında eski çağrı etkisiz kaldı.
- Yerel iki oyunculu Yeşil Ada odalarında konum ve nişan sabitlenerek mobil ekrandaki dinamit düğmesine dokunuldu. Önceki sürümde Chromium WebGL (415050474) 755 ms'de patladı ve 36 puan rakibe gitti. Yeni sürümde Chromium WebGL (823313095), Chromium CPU (428508312) ve WebKit (1765551415) sırasıyla 1.700 / 1.701 / 1.702 ms ölçtü. Yeni zinciri başlatan oyuncu sırasıyla 24 / 24 / 16 puan aldı. Rakibin artışı sıfırdı, iki istemcinin puanları eşleşti.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` sonuçları değişmedi. 6.000 başlangıçta ortak hedef yok, 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil tarayıcı yapılandırması, 12 oyuncu ve 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, gerçek hücresel ağ ve pil tüketimi doğrulanmadı. Yalnızca regresyonları ve doğrulanmış eksikleri izle. Sıradaki kontrolde aynı madene kazma darbesi ve patlama birlikte ulaştığında tek ödeme yapıldığını ve iki oyuncunun pusulasının güncellendiğini denetle. Yayınlama yapma.

### V2 sonrası kontrol — Kazma ve dinamit yarışında puan bildirimi

`5a3455a` ile aynı elmas için kazma ve patlama aynı anda işlendiğinde puan ilk ulaşan oyuncuya bir kez yazıldı. Sorun, patlamadan gelen puanların ve kazma yükseltmesinin üst üste çizilmesiydi. 194814 tohumlu Yeşil Ada'da iki elmas ve dört demir için 320×568 Chromium ekranında yedi yazının 21 çifti de kesişti. Yükseltme yazısı iki kenardan da taştı.

- İstemci, ilk buluntudan itibaren 450 ms içindeki onaylı kişisel puanları ve tür başına adetleri tek satırda gösteriyor. Böylece 220 ms arayla gelen zincir patlamaları da toplanıyor. Yeni bildirim eski etiketi kaldırıyor. Kazma yükseltmesi ipucu alanında kalıyor. Tek buluntunun adı ve değeri korunuyor. Sunucu ve puanlama kuralları değişmedi.
- Önce ve sonra beş haritada 20 tohumla (194814 + k × 17891231, k=0…19) iki işlem sırası denendi. Aynı elmasa sabitlenen pusulalarla 200 denemenin 161'inde çıkan birden fazla yazı sıfıra indi. İkinci ölçümde pusulaların kendiliğinden aynı elması seçtiği konumlar kullanıldı. Burada 141/200 olan çoklu bildirim sayısı 0/200 oldu. İki ölçümde de 200/200 tek ödeme ve 400/400 pusula güncellemesi doğrulandı. İkinci ölçümde iki oyuncunun toplamları harita sırasıyla 1.190 / 1.076 / 1.128 / 1.184 / 1.140 puanda kaldı.
- `feedback.test.cjs` tekrarlanan olayları, ters sırayı, rakibin payını, zincir toplamını ve sonraki bağımsız kazıyı denetliyor. `audio.test.cjs` beş türün 26 puanını tek etikette kontrol ediyor. `mobile.test.cjs` dokuz ekran boyutunda +32, iki elmas, dört demir ve kazma yükseltmesini diğer göstergelerle birlikte ölçüyor. Chromium WebGL, Chromium CPU ve WebKit geçti. Yerel odada konum ve nişan sabitlenerek dinamit düğmesine dokunuldu. Sırasıyla 732331888 / 1433824670 / 7695106 tohumlarında tek etiketteki 36 / 38 / 36 puan sunucu değerleriyle eşleşti.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan. Hareket, kazma, doku, su, ışık, ses, kısa performans, 12 oyuncu ve 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Yalnızca regresyonları ve doğrulanmış eksikleri izle. Sıradaki kontrolde eşzamanlı patlamalar 30 olaylık geçmişi aştığında oyuncunun bildirimi, envanteri ve tur sonu toplamının tutarlılığını ölç. Yayınlama yapma.

### V2 sonrası kontrol — Eşzamanlı patlamalarda eksik puan bildirimi

`a8c9e6b` sürümünde 12 oyuncunun aynı anda dinamit patlatması iki sunucu güncellemesi arasında 44–75 olay üretti. Son 30 olay önceki buluntuların bir kısmını dışarıda bırakınca kişisel puan bildirimi ve kazma yükseltmesi kaybolabiliyordu. Sunucu puanı, kişisel maden sayıları ve tur sonu sıralamasındaki toplamlar doğruydu.

- İstemci olay numaralarında boşluk görünce aynı oyuncunun son geçerli maden sayaçlarıyla yeni sayaçlarını karşılaştırıyor. Bu fark zaten pakette kalan ödülleri içeriyor. Kazma seviyesi de kontrol ediliyor. İlk bağlantıda geçmiş puanlar gösterilmiyor. Parçacık ve konuma bağlı efektler için yalnızca eldeki olaylar kullanılıyor. Sunucu, ağ paketi ve puanlama kuralları değişmedi.
- `EXTRA_SEEDS=1` ile `mining.test.cjs` beş haritada 20 tohum (194814 + k × 17891231, k=0…19) ve 12 ayrı patlama konumuyla aynı senaryoyu tekrarlıyor. 1.200 oyuncu sonucunda kayıp bildirim 562'den 0'a, eksik puan gösterimi 55'ten 0'a, kayıp kazma yükseltmesi 279'dan 0'a indi. Görünen puanların toplamı 12.865'ten 26.770'e çıktı. Gerçek toplam iki sürümde de 26.770 puandı. Harita sırasıyla 5.427 / 5.233 / 5.435 / 6.076 / 4.599 puan. 546 yükseltmenin tamamı bildirildi. `feedback.test.cjs` geç katılma, kısmi kayıt, eski paketin yeniden gelmesi ve yalnız rakibin kazandığı durumları denetliyor.
- 320×568 emülasyonda Oyna ile açılan yerel odalarda bir mobil istemci ve 11 test bağlantısı eşzamanlı dinamit kullandı. Testte konumlar sabitlendi. Kişisel buluntu olaylarının hiçbiri son 30 kayıtta kalmadı. Chromium WebGL (803845727), Chromium CPU (526233450) ve WebKit (245346018) sırasıyla 26 / 30 / 36 puan gösterdi. Bildirim, maden adetleri, puan ve 12 kişilik tur sonu sonuçları eşleşti.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile önceki 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil tarayıcı yapılandırması ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Yalnızca regresyonları ve doğrulanmış eksikleri izle. Sıradaki kontrolde 30 olay sınırında patlama kaydı kaybolursa kaldırılan dinamitin fitilinin ekranda kalıp kalmadığını denetle. Yayınlama yapma.

### V2 sonrası kontrol — Patlama geçmişten düştüğünde fitillerin temizlenmesi

`8fab9d8` sürümünde aynı anda patlayan 12 dinamitin bazı patlama kayıtları son 30 olaydan düşüyordu. Bloklar kaldırıldığı hâlde WebGL boş hücrede yanıp sönen dinamit çizebiliyordu. Aynı yere yeni dinamit koyulduğunda iki fitil görünebiliyor veya yeni fitil eski başlangıç saatini kullanabiliyordu.

- Blok Adası sunucusu oyuncuya gönderilen son olay numarasını izliyor. Olaylar arada kaybolduğunda aktif fitillerin başlangıç saatlerini mevcut `lit` alanında gönderiyor. Boş liste tüm fitillerin söndüğünü bildiriyor. Kayıp bloklar yeniden istendiğinde aktif fitiller de güncelleniyor. Normal artımlı güncellemelerde liste tekrarlanmıyor. İstemci aynı konumda tek fitil tutuyor, eski listeyi yok sayıyor ve tüm blok sayfaları geldikten sonra dinamit kalmayan konumları temizliyor. Patlama zamanları ve puanlama değişmedi.
- Beş haritada 20 tohum (194814 + k × 17891231, k=0…19) ve 12 istemciyle aynı girdiler karşılaştırıldı. 100 turda istemci başına 3–8 eski fitil kalırken düzeltmeyle 1.200 kontrolün tamamında sayı sıfır oldu. Ayrı denemede ilk patlamadan 50 ms sonra aynı hücreye yeniden dinamit kondu. Başlangıç saati 1.200/1.200 kontrolde düzeldi. Güncellemeyi düşürüp eksik blokları yeniden isteme denemesi de geçti.
- `mining.test.cjs` patlamayı, aynı yere yeniden yerleştirmeyi, eksik paketten sonra eşitlemeyi, eski paketin tekrarını ve çok sayfalı geç katılımı denetliyor. 320×568 tarayıcı emülasyonunda sabit zamanlı ölçümde Chromium WebGL'in boş hücre için yaptığı fitil çizimi 1'den 0'a, yeni dinamit için 2'den 1'e indi. WebKit de 0 ve 1 çizim yaptı. Chromium CPU'da fitil listesi doğrulandı.
- Yerel odalarda mobil istemci ve 11 test bağlantısı Oyna ile tura girdi. Chromium WebGL (1076321875), Chromium CPU (1764112371) ve WebKit (1526179119) sırasıyla 7 / 5 / 6 patlama kaydı aldı. Her birinde 12 fitil de temizlendi, kalan dinamit sıfırdı. Puan toplamları 380 / 278 / 346 ile tur sonu sonuçlarına eşitti.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil tarayıcı yapılandırması ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Yalnızca regresyonları ve doğrulanmış eksikleri izle. Sıradaki kontrolde aynı uzaklıktaki oyuncuların yakındaki patlama son 30 olaydan düştüğünde aynı ölçüde savrulup savrulmadığını karşılaştır. Yayınlama yapma.

### V2 sonrası kontrol — Eşzamanlı patlamalarda savrulma adaleti

`253c41d` sürümünde 12 dinamit aynı anda patladığında son 30 olaydan düşen patlamalar yakındaki oyuncuyu savurmuyordu. Geçmişte kalan patlamalar ise bağlantı açıkken 500 ms gecikmeyle bile oyuncuyu hareket ettirebiliyordu.

- Sunucu geçmişten düşen patlamanın sıra numarasını, hücresini ve saatini patlamadan itibaren 450 ms boyunca `impacts` alanında gönderiyor. İstemci sıra atlandığında yalnız görmediği yakın patlamaları tamamlıyor. Mevcut beş blokluk yarıçap ve kuvvet korundu. Bağlantı dönüşündeki 450 ms sınırı her iki listeye de uygulanıyor. İlk katılımda ve tekrar gelen pakette savrulma yok.
- Beş haritada aynı 20 tohumla (194814 + k × 17891231, k=0…19) 100 tur ve 1.200 oyuncu karşılaştırıldı. Mağara duvarlarının etkisini ayırmak için her istemci kendi dinamitinden aynı uzaklıkta, düz zeminde denendi. Savrulmayan oyuncu sayısı harita sırasıyla 110 / 109 / 116 / 114 / 91 iken beşinde de sıfıra indi. 30, 60 ve 120 Hz'de yarım saniye sonunda yatay uzaklık 0,8915 blok, yükselme 0,8644 bloktu. Toplamlar 5.427 / 5.233 / 5.435 / 6.076 / 4.599 puanda kaldı. Yoğun patlama sonrasındaki ilk görünüm başına ortalama 98,4 ek JSON karakteri ölçüldü. Süre dolunca ek alan gönderilmiyor.
- `mining.test.cjs` savrulmayı, tekrar teslimi, ilk katılımı, 449 ve 450 ms sınırını ve puanları denetliyor. 320×568 mobil Chromium WebGL, Chromium CPU ve WebKit'te 194814 tohumunun aynı paketleri kullanıldı. İlk ve son patlama 50 ve 449 ms'de eşit etki yaptı. 450 ve 500 ms'de ikisi de hareket veya patlama efekti üretmedi.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile önceki sürümdeki 22 ölçüm satırı aynen korundu. 6.000 başlangıçta ortak hedef yoktu. 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye. Hareket, kazma, doku, su, ses, ışık, kısa performans, üç mobil yapılandırma ve 12 oyunculu 15 yeniden bağlantı testi geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, gerçek hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde bir oyuncuya iki yönden etki eden yakın patlamaları tek pakette ve tekrarlanan paketlerde karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Karşılıklı patlamalarda aynı paketin zamanı

`74309dc` sürümünde aynı paketteki iki eşzamanlı patlamanın yaşı ayrı hesaplanıyordu. Paket 449 ms gecikmeyle geldiğinde ilk efektin işlenmesi 1 ms sürerse ikinci patlama 450 ms sınırına takılıyordu. Oyuncunun iki yanında eşit mesafedeki dinamitler, olay sırasına göre onu sola veya sağa itiyordu.

- İstemci paketi işlerken sunucu saatini bir kez okuyor. Normal ve geçmişten düşmüş patlamaların yanı sıra fitillerin yaşı da aynı zamana göre hesaplanıyor. 450 ms sınırı, kuvvet, sunucu ve puanlama değişmedi.
- `mining.test.cjs` artık karşılıklı patlamaları iki sırada, normal ve eksik olay geçmişiyle, tekrar teslimde ve 50 / 449 / 450 ms gecikmeyle deniyor. Yeni test önce eski sürümde 449 ms'de başarısız oldu. 320×568 mobil Chromium WebGL, Chromium CPU ve WebKit'te 30 / 60 / 120 Hz adımlarıyla ölçüldü. 449 ms gecikme ve ilk efektte 1 ms işlem süresiyle her yapılandırmada 24 denemenin tamamında yarım saniye sonraki yatay kayma 0,9803 bloktan sıfıra indi. Yükselme 0,3598 blokta kaldı. 450 ms'de iki etki de uygulanmadı.
- Aynı sınır koşulunda beş haritanın her birinde 20 tohum (194814 + k × 17891231, k=0…19) ve 12 ayrı dinamit kullanıldı. Sabit saatle üretilen paketlerde yakındaki patlamanın etkisini kaçıran istemci sayısı harita sırasıyla 110 / 111 / 104 / 106 / 129 iken 1.200 kontrolün tamamı düzeldi. Puan toplamları 5.427 / 5.233 / 5.435 / 6.076 / 4.599 olarak korundu. Bu gecikme deney için seçildi, gerçek ağdaki hata sıklığı ölçülmedi.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` önceki sürümle aynı 22 ölçüm satırını verdi. 6.000 başlangıçta ortak hedef yoktu ve 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil yapılandırma ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Sıradaki kontrolde pusulanın gösterdiği madeni rakip kazdığında, paket kaybı ve yeniden eşitleme sonrasında okun yeni ve geçerli hedefe dönüşünü karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Rakibin kazdığı madene yönelten pusula

`81fe596` sürümünde rakibin kazı güncellemesi kaybolduğunda oyun hareketi durduruyor ama pusula eski madeni göstermeyi sürdürüyordu. Eksik bloklar gelince yön zaten düzeliyordu.

- İstemci bağlantı kesikken veya bloklar eksikken pusulayı gizliyor ve hedef taramasına ara veriyor. Veri tamamlanınca ilk karede geçerli hedefi yeniden hesaplıyor. Önceki hedef hâlâ geçerliyse eşit uzaklıktaki madenler arasında tercih korunuyor. Sunucu, puan ve hedef seçim kuralları değişmedi.
- Beş haritada 20'şer tohumla (194814 + k × 17891231, k=0…19) 12 oyuncunun her birinin ilk hedefini bir rakip kazdı. İstemcilerde bu paket düşürülüp sonraki güncellemeyle eksik bloklar istendi. 30 / 60 / 120 Hz adımlarında 500 ms beklerken eski hedefi gösteren pusula sayısı 1.200'den sıfıra indi. Her iki sürüm de eşitleme sonrasındaki ilk karede 1.200 geçerli yeni hedef buldu. İstemci başına bir istek ve harita sırasıyla 419 / 681 / 577 / 572 / 482 puan korundu.
- `mining.test.cjs` rakibin elması kazdığı kayıp paketi, çok sayfalı eşitlemeyi ve tahmini kazıdan sonraki ilk kareden önce veya sonra kopmayı denetliyor. `mobile.test.cjs` gerçek yerel odada eksik paket sırasında pusulanın görünmediğini ve eşitleme sonrasında döndüğünü doğruluyor. Ayrıca 320×568 Chromium WebGL, Chromium CPU ve WebKit emülasyonunda 18 kontrollü denemede elmas oku bekleme sırasında gizlendi ve ardından 180 derece dönerek demiri gösterdi.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu. 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil yapılandırma ve 12 oyuncuyla 15 yeniden bağlantı testi geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, gerçek hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde rakip menzildeki son madeni kazınca pusulanın sandığa veya “Sinyal yok” durumuna geçişini ve tekrar menzile girince yönü karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Aynı blokta pusula menziline girip çıkma

`512f116` sürümünde rakip son madeni kazdığında sandık veya “Sinyal yok” doğru görünüyordu. Ancak oyuncu aynı blok içinde ilerleyip yeni bir madene 15 blok mesafeye girdiğinde ok yaklaşık 200 ms gecikiyor, kısa geçişlerde maden hiç görünmüyordu. Menzilden çıkışta da eski ok kalıyordu.

- Pusula aynı hücrede hareket ederken gösterdiği hedefin menzilden çıkışını kontrol ediyor. Sandıkta veya sinyal yokken yalnızca son taramada sınırın hemen dışında kalan adayları izliyor. Konum değişmediyse bu kontrolü atlıyor. Menzil 15 blok, sandık önceliği, puanlama ve sunucu aynı kaldı.
- Beş haritada 20'şer tohum (194814 + k × 17891231, k=0…19) tarandı. Son maden kaldırıldıktan sonra aynı hücrede 0,2 blokluk hareketle başka madene erişen 42 konum bulundu. 21'inde sandık, 21'inde “Sinyal yok” görünüyordu. 30 / 60 / 120 Hz'de giriş ve çıkış sırasıyla 7 / 13 / 25 kareden ilk kareye indi. 100 ms'lik geçişte kaçan sinyal sayısı 126'dan sıfıra düştü. Aynı konumlarda değişken kare süreli 5.250 adımda tam taramaya göre yanlış hedef türü veya menzil dışı ok görülen adım sayısı 964'ten sıfıra indi.
- 320×568 Chromium WebGL, Chromium CPU ve WebKit emülasyonunda her yapılandırmada aynı 126 geçişte ok ilk karede göründü ve menzilden çıkınca önceki göstergeye döndü. Hareketsiz 50.400 adımda periyodik tarama sayısı iki sürümde de 2.058 oldu. Bu örnekte en çok 25 sınır adayı tutuldu. `mining.test.cjs` artık tam 15 blok sınırında maden, sandık, sessiz durum ve okun yönünü denetliyor.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, puan toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 oldu. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil yapılandırma ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde kazma tuşu basılıyken rakip hedef bloğu kaldırırsa çatlama ve kazı süresinin arkadaki bloğa aktarılıp aktarılmadığını farklı kare hızlarında karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Rakibin açtığı yüzeyde kazı süresi

`42f2881` sürümünde rakip nişangâhtaki taşı kaldırdığında birikmiş kazı ilerlemesi sıfırlanıyordu. Ancak kazma basılıyken arkadaki bloğa o karenin tamamı sayılıyordu. Değişiklik kareden 1 ms önce geldiğinde 20 Hz'de elmas 49 ms erken kırılabiliyordu.

- İstemci, kazma basılıyken nişangâhtaki blok sunucudan gelen düzenlemeyle değişirse yeni yüzey için süreyi o andan başlatıyor. Güncellemeden önce zaman damgası almış kare ilerleme eklemiyor. Tekrarlanan paketler, aynı blok değeri ve komşu hücre değişiklikleri süreyi kesmiyor. Kazma hızları ve sunucu puanlaması değişmedi.
- Beş haritada 20'şer tohum (194814 + k × 17891231, k=0…19) ve iki oyuncuyla taş arkasındaki elmas denendi. Rakibin kazı paketi kareden 1 ms önce işlendi. 20 / 30 / 60 / 120 Hz'de elmas isteği 1.451 / 1.467,67 / 1.484,33 / 1.492,67 ms yerine 1.501 ms'de, yani 1.500 ms'yi dolduran ilk karede gönderildi. 400 denemede erken istek 400'den, ilk karede çatlama eşiğinin aşılması 200'den sıfıra indi. Her dünyada sunucuya bir kez iletilen elmas isteği 12 puan verdi. Harita başına 240 puan korundu.
- `feedback.test.cjs` dokunma, fare, ilk basış, devam eden kazı, gecikmiş kare, tekrarlanan ve ilgisiz düzenlemeleri denetliyor. 320×568 Chromium WebGL, Chromium CPU ve WebKit'te kontrollü saatle yapılandırma başına 32 denemede erken istek 32'den sıfıra indi. Sekiz malzeme, üç kazma seviyesi, 10–144 Hz arasında yedi hız ve kare içi beş farklı zamanla ek 840 denemede erken istek 606'dan sıfıra indi. Tüm istekler doğru hedefe ilk uygun karede çıktı.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye ve toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil yapılandırma ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde rakibin nişangâh ile maden arasına blok koyması hâlinde yeni bloğun çatlama ve kırılma süresini farklı kare hızlarında karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Kazı sırasında araya konan blok

`b2ea11f` sürümünde rakip elmasın önüne renkli blok koyduğunda yeni hedefe ilk karenin tamamı sayılıyordu. Güncelleme kareden 1 ms önce geldiğinde 20 Hz'de blok için 600 ms dolmadan, 551 ms'de kırma isteği gidiyordu.

- Kazma basılıyken istemci yeni blokların geliş anını sonraki hedef kontrolüne kadar tutuyor. Yalnız nişangâha giren bloğun süresini sınırlıyor. Oyuncu bu sırada bırakıp tekrar basmışsa son basış geçerli. Ek ışın taraması yok. Kazma hızları ve puanlama değişmedi.
- Beş haritada 20'şer tohum (194814 + k × 17891231, k=0…19), iki oyuncu ve 20 / 30 / 60 / 120 Hz ile aynı deneme tekrarlandı. Rakip blok koymadan önce elmas 1,2 saniye kazıldı. Kırma isteği 551 / 567,67 / 584,33 / 592,67 ms'den dört hızda da ilk uygun kareye (601 ms) geldi. 400 denemede erken istek 400'den, ilk 1 ms'de çatlama eşiğini aşan deneme 300'den sıfıra indi. Her dünyada sunucuya bir kez iletilen kazı dizisinde yalnız elmas 12 puan verdi. Harita başına 240 puan korundu.
- `feedback.test.cjs` rakibin blok koymasını ve kaldırmasını, komşu blokları, tekrar gelen paketleri, kuyruktaki kareyi ve yeniden basışı kapsıyor. 10–144 Hz'de üç kazma seviyesi, üç blok rengi, altı farklı kare içi zaman ve iki basış senaryosuyla ek 864 denemede erken istek 312'den sıfıra indi. Geç istek yoktu. 320×568 mobil emülasyonda kontrollü saatle Chromium WebGL, Chromium CPU ve WebKit'in her birinde 32 erken istek sıfıra indi.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı önceki sürümle aynı. 6.000 başlangıçta ortak hedef yoktu, 1.040 botun tamamı puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil yapılandırma ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde oyuncu kazarken parmağını sürükleyip iki bitişik maden arasında hedef değiştirdiğinde çatlama, kırılma süresi ve puanları karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Kazarken iki maden arasında bakışı kaydırma

`fa7d927` sürümünde kazma basılıyken kamerayı diğer madene çevirince eski ilerleme siliniyor ama son karenin tüm süresi yeni madene sayılıyordu. 20 Hz'de nişangâh elmasa kareden 1 ms önce geçtiğinde 50 ms kazı yazılıyor ve kırma isteği 49 ms erken çıkıyordu.

- İstemci, bakış değiştiğinde dokunma zamanını kaydediyor. Yeni hedefte kazı süresini hesaplarken basış, dönüş ve blok güncellemelerinin en sonuncusunu dikkate alıyor. Aynı blokta sürüklemek ilerlemeyi kesmiyor. Kare başına tek harekette mevcut hedef kontrolü yeterli. Aynı kareye birden fazla hareket gelirse ara yönler de kontrol ediliyor. Puanlar ve kazma hızları değişmedi.
- Beş haritada 20'şer tohumla (194814 + k × 17891231, k=0…19) bitişik madenler arasında 20 / 30 / 60 / 120 Hz'de geçiş denendi. İlk maden 600 ms kazıldı, kareden 1 ms önce ikinciye dönüldü. 400 geçişte erken istek 400'den, ilk karede çatlama eşiğini aşan deneme 200'den sıfıra indi. Elmas isteği 1.451 / 1.467,67 / 1.484,33 / 1.492,67 ms yerine dört hızda da 1.501 ms'de çıktı. İlk maden sağlam kaldı. Her dünyada sunucuya tek kazı iletildi. Beş cevher türünden dörder kazıyla harita başına 104 puan korundu.
- `feedback.test.cjs` aynı blokta sürüklemeyi, bitişik madene geçişi, art arda hareketleri ve zaman damgası eski kareleri denetliyor. 10–144 Hz, beş cevher, üç kazma seviyesi, kare içinde beş farklı an ve iki sürükleme biçimiyle 1.200 ek denemede erken istek 718'den sıfıra indi. Geç istek ya da yanlış hedef yoktu. 320×568 mobil Chromium WebGL, Chromium CPU ve WebKit'te kontrollü dokunma olaylarıyla her yapılandırmada 32 erken istek sıfıra indi.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan. Hareket, kazma, doku, su, ışık, ses, kısa performans, üç mobil yapılandırma ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde iki oyuncu aynı madeni hedeflerken birinin son darbesiyle diğerinin pusulasının yeni madene geçişini ve puan bildirimini gecikmeli bağlantıda karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Aynı elması kazarken pusula ve puan bildirimi

`5124d5a` sürümünde iki oyuncu aynı elması kırdığında sunucu yalnızca kazanana 12 puan veriyordu. Pusula ise son darbenin işlendiği karede kırılan elması gösteriyordu. Yeni puan bildirimi göründükten sonra kişisel puan, maden sayısı ve rakibin gördüğü puan farkı 117 ms daha eski kalabiliyordu.

- Pusula artık her karede kazı ve geri alma işlemlerinden sonra çalışıyor. Sunucudan yeni bir buluntu veya olay geçmişinde boşluk gelince ilk karede puanlar ve sıralama yenileniyor. Aynı karede birden çok bildirim gelse de tek yenileme yeterli. Yerel kazı tahmini puan vermiyor. Sunucu ve puanlama kuralları değişmedi.
- Beş haritada 20'şer tohum (194814 + k × 17891231, k=0…19), 20 / 30 / 60 / 120 Hz ve 80 / 190 / 340 / 620 ms gecikmeli yanıtlarla iki oyuncunun son darbeleri karşılaştırıldı. 400 yarışta eski hedefi gösteren oyuncu ekranı 800'den, bildirimle ilk karede uyuşmayan skor tablosu görülen yarış 375'ten sıfıra indi. Her dünyada sunucuya iki kazı iletildi, bir elmas ödülü verildi. Harita başına 240 puan korundu. Kazı olayı geçmişten düşmüş gibi gönderilen 400 ek yanıtta da puanlar ilk karede doğruydu. Tekrar gelen paketler ikinci ödül oluşturmadı.
- `mobile.test.cjs` kontrollü karelerle iki oyuncunun ekranını, elmas kırılınca demire geçişi, onay öncesi sıfır puanı, kazananın bildirimini ve rakibin gördüğü farkı sınadı. Chromium WebGL, Chromium CPU ve WebKit geçti. Hareket, kazma, doku, ışık, su, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri de geçti.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu. 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde bağlantı açıkken sunucunun onaylamadığı kazı geri alındığında pusula ve hedef etiketinin aynı karede doğru bloğu gösterip göstermediğini sına. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Onaylanmayan kazının geri alındığı kare

`33f01e8` sürümünde bağlantı açıkken kazı isteği kaybolursa istemci 3,5 saniyelik bekleme sonunda önce arkadaki bloğa vuruyor, sonra ön bloğu geri getiriyordu. Son darbe bu kareye denk gelirse hedef etiketi arkadaki madeni gösteriyor ve onun için de kazı isteği gidiyordu. Pusula yakındaki geçici hedefi tercih edebiliyordu.

- Geri alma artık hareket ve hedef seçiminden önce işleniyor. Geri gelen blok ve sunucudan gelen değişiklik aynı kazı süresi kuralını kullanıyor. Önceki yüzeyde geçen süre yeni yüzeye aktarılmıyor. Pusula kayıtlı hedefi oyuncunun güncel konumundan yeniden değerlendiriyor. Bekleme süresi ve sunucu puanlaması değişmedi.
- Beş haritada 20'şer tohum (194814 + k × 17891231, k=0…19), art arda duran farklı türde iki maden ve 20 / 30 / 60 / 120 Hz ile aynı son darbe tekrarlandı. 400 denemede arka bloğa giden istek ve yanlış hedef etiketi 400'den, geçici hedefte kalan pusula 340'tan sıfıra indi. Her dünyada 120 Hz koşusunun istekleri yerel oyun sunucusu modülüne iletildi. Arka bloktan kazanılan toplam puan 348'den sıfıra düştü. Öndeki madeni tekrar kazmak 100/100 dünyada başarılı oldu, 141 / 145 / 177 / 174 / 104 puan korundu.
- `mobile.test.cjs` demir geri geldiği anda arkadaki altına istek gitmediğini, kazı ilerlemesini, etiketi, pusulayı ve puanı denetliyor. Chromium WebGL, Chromium CPU ve WebKit geçti. Ek olarak mobil Chromium CPU'da yerel WebSocket bağlantısını açık tutup tek elmas kazı mesajı düşürüldü (tohum 1752718206, hücre 8349, konum sabit). 3.520 ms sonra ilk geri alma karesinde elmas, etiket ve pusula eşleşti, skor 0 kaldı. Yeni basışla 12 puan kazanıldı.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Standart 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplamları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 puan. Hareket, kazma, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi ölçülmedi. Bu düzeltme geri alma karesini kapsıyor. Sıradaki kontrolde ilk kazı onaylanmadan ikinci madenin kazısı bekleme süresi içinde biterse iki işlemin puanlarını ve blok durumunu denetle. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Arka arkaya iki madenin puanı

`6642ee9` sürümünde ilk kazı komutu kaybolduğunda, 3,5 saniyelik bekleme bitmeden ikinci madeni kırmak sunucuda öndeki bloğun arkasından puan kazandırıyordu.

- İstemci son darbeyi gönderirken nişan hattında açılmış görünen, henüz onaylanmamış hücreleri bildiriyor. Sunucu bunlardan biri hâlâ kapalıysa kazıyı işlemiyor. Arayı başka bir oyuncu açmışsa veya hücreye su dolmuşsa kazı geçerli. İlk tahmin geri alındığında ona bağlı tahminler aynı karede geri alınıyor. Yandaki bağımsız kazı beklemeye devam ediyor. Yeni alanı göndermeyen eski istemciler önceki kontrolleri kullanıyor.
- Beş haritada 20'şer tohum (194814 + k × 17891231, k=0…19), farklı türde bitişik madenler ve sırayla 20 / 30 / 60 / 120 Hz kullanıldı. İlk komut düşürülünce kapalı madenin kırıldığı deneme sayısı 100'den sıfıra, kazandırdığı toplam puan 348'den sıfıra indi. İlk zaman aşımı karesinde iki blok da 100/100 dünyada geri geldi. İki komut da ulaşıp onay gecikince her iki sürümde toplam 1.089 puan (216 / 216 / 232 / 253 / 172) ve ikinci madenin kırılmasına kadar ortalama 2,404 saniye ölçüldü.
- Yerel mobil Chromium CPU testinde konum sabitken dokunarak elmas ve arkasındaki kömür kazıldı (tohum 413573938, hücreler 19431 ve 19495). WebSocket açıkken yalnız ilk kazı mesajını düşürünce iki maden de geri geldi, skor 0 kaldı. Yeniden basınca 13 puan kazanıldı. `mining.test.cjs` kapalı yol, geçersiz hücreler ve rakibin yolu açmasını, `mobile.test.cjs` iki kazının birlikte geri alınmasını, bağımsız kazıyı ve pusulayı denetliyor.
- `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Chromium WebGL, Chromium CPU, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde rakip ilk madeni kazıp yerine blok koyarsa arka madenin istemciye ne zaman geri geldiğini ve puanı incele. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Rakibin kapattığı geçidin arkasındaki maden

`a830f01` sürümünde rakip ön madeni kazıp yerine blok koyduğunda sunucu arkadaki kazıya puan vermiyordu. İstemci ise rakibin bloğu görünmesine rağmen arka madeni ve pusula kaydını 3,5 saniyelik zaman aşımına kadar geri getirmiyordu.

- İstemci artık sunucunun tüm değişiklik sayfaları geldikten sonra kazı yolunu kontrol ediyor. Yol kapanmışsa yalnızca o yola bağlı, henüz onaylanmamış kazıları ilk karede geri alıyor. Su, yeniden açılan geçit ve oyuncunun onaysız yerleştirmesi bu işlemi tetiklemiyor. Sunucu ve puan kuralları değişmedi.
- Önceki sürümle aynı iki oyunculu denemeler beş haritada 20'şer tohumla (194814 + k × 17891231, k=0…19) ve sırayla 20 / 30 / 60 / 120 Hz ile çalıştırıldı. Rakibin kazısı ve yerleştirmesi denemelerin yarısında ayrı güncellemelerle geldi. İlk karede eksik kalan maden sayısı 100'den sıfıra, sonrasında ortalama bekleme 3.479 ms'den sıfıra indi. Kapalı geçitte 0 puan, rakibin toplam 741 puanı ve geçit kapanmadan kabul edilen 100 kazının 348 puanı korundu.
- Yerel mobil Chromium CPU testinde dokunarak oynayan istemcinin iki kazı mesajı bekletildi. İkinci oyuncu elması kazıp yerine blok koydu (tohum 135023151, hücreler 18004 ve 18068, konum sabit). Güncellemenin ilk karesinde demir tekrar kayıtlıydı, tahminin yaşı 149 ms, puanlar 0 ve 12 idi. Yolu yeniden açıp demiri kazınca puanlar 2 ve 12 oldu.
- `feedback.test.cjs` bölünmüş güncellemeleri ve geçit durumlarını, `mobile.test.cjs` nişan, pusula, bağımsız kazı ve skoru denetliyor. Chromium WebGL, Chromium CPU, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı değişmedi. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde rakip geçidi kapatıp açarken oyuncu kazmaya basılı tutarsa ilk darbenin doğru bloktan ve doğru zamandan başlayıp başlamadığını incele. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — İki kare arasında kapanıp açılan geçitte kazı

`4e3ee7d` sürümünde kazma basılıyken rakip nişan hattına blok koyup kaldırdığında, kapalı geçidin ekrana çizilip çizilmemesi kazı süresini değiştiriyordu. Aradaki kare atlanırsa elmasın önceki ilerlemesi korunuyor ve kapalı geçen süre de sayılıyordu.

- İstemci geçidin tekrar açılma zamanını bir sonraki hedef kontrolüne kadar saklıyor. Mevcut nişan ışını hedefin önündeki son açılma anını buluyor. Kazı o andan veya daha sonra yapılan yeni basıştan başlıyor. Yandaki ve hedefin arkasındaki düzenlemeler, aynı paketin tekrarı ve hava ile su arasındaki geçişler ilerlemeyi kesmiyor. Ek ışın taraması yok. Sunucu, kazma hızları ve puan kuralları değişmedi.
- Beş haritada 20'şer tohum (194814 + k × 17891231, k=0…19), iki oyuncu ve 20 / 30 / 60 / 120 Hz ile önceki sürümle aynı girdiler denendi. Elmas 1,2 saniye kazıldı, rakip geçidi 85 ms kapattı. Açılıştan 1 ms sonra ilk kare işlendi. Aradaki kare atlandığında erken kazı isteği 400'den sıfıra indi. Açılıştan isteğe süre 251 / 234,33 / 217,67 / 217,67 ms'den dört hızda da 1.501 ms'ye çıktı. Kapalı geçidin çizildiği 400 kontrol denemesi iki sürümde de 1.501 ms sürdü. Her dünyada sunucuya bir kez iletilen kazıyla harita başına 240 puan korundu.
- Beş cevher, üç kazma seviyesi, iki kamera, dört yön ve 10–144 Hz aralığında yedi hızla 3.360 ek denemede erken istek 3.360'tan sıfıra indi. Geç veya yanlış hedefe giden istek yoktu. Yerel iki oyunculu mobil Chromium CPU testinde dokunma basılı tutuldu (tohum 1289330407, elmas 12887, konum sabit). Geçit kapalıyken yedi hedef güncellemesi atlatıldı. Açılıştan sonraki ilk karede ilerleme %54,45'ten %0,45'e indi. Kazı 1.506,6 ms sonra tamamlandı, puanlar 12 ve 0 oldu.
- `feedback.test.cjs` nişan hattını ve süreyi, `mobile.test.cjs` sıradaki karenin açılmadan önce zaman damgası almasını denetliyor. Chromium WebGL, Chromium CPU, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi ölçülmedi. Sıradaki kontrolde kazma basılıyken tarayıcı arka plana alınıp yeniden açıldığında yeni dokunuş olmadan darbe veya puan oluşup oluşmadığını incele. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Sekme gizlendiğinde rakibe görünen kazı

`7c47281` sürümünde sekme gizlendiğinde veya ayarlar açıldığında oyuncunun kendi kazısı duruyordu. Yeni basış olmadan puan kazanılmadı. Ancak konum bildirimleri de durduğu için ikinci oyuncuya gönderilen durumda kazma hareketi açık kalıyordu.

- İstemci son bildirdiği yürüyüş, kazma ve yerleştirme hareketlerini kontroller bırakıldığında tek konum mesajıyla durduruyor. Mesaj ulaşmazsa Blok Adası sunucusu son konumdan 3,5 saniye sonra ilk döngüde bu hareketleri temizliyor. Eşik, sabit oyuncunun yaklaşık 1,5 saniyelik iki olağan bildirim aralığından uzun. Su durumu, konum, bloklar, puan kuralları ve bot hareketleri korunuyor.
- Beş haritada 20'şer tohum (194814 + k × 17891231, k=0…19), 20 / 30 / 60 / 120 Hz, iki oyuncu ve kontrollü görünürlük olayıyla elmas kazısı birinci saniyede kesildi. Rakibe ilk 120 ms kontrolünde kazıyor görünen oyuncu sayısı 100'den sıfıra indi. Son mesajı düşürüp 4,22 saniye sonra yapılan kontrolde de 100'den sıfıra indi. Her iki sürümde 200 dönüşte istemsiz kazı ve puan yoktu. Yeniden basınca 100/100 elmas, harita başına 240 puan alındı.
- Yerel iki oyunculu odada mobil Chromium CPU ve dokunma girdisiyle ikinci istemciye gelen durum ölçüldü. Güncel sürümde görünürlük olayını taklit edince 27 ms, ayarları açınca 69 ms, gerçek sekme geçişinde odak kaybıyla 114 ms sonra hareket durmuştu. Son bildirimi bilerek düşürünce 3.524 ms ölçüldü. Bunlar ayrı yerel örnekler. Sekme geçişi tek başına `document.hidden` değerini değiştirmedi. Gizlenme ayrı olarak emüle edildi.
- `mobile.test.cjs` gizlenme, ayarlar, tekrar eden odak kaybı ve yeni basışı, `mining.test.cjs` kayıp durma mesajını, su durumunu ve konumunu yenileyen oyuncuyu denetliyor. Chromium WebGL, Chromium CPU, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. `EXTRA_SEEDS=1` ve `WIDE_STARTS=1` ile 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı.
- **Durum** V2 tamamlandı. Fiziksel telefon, işletim sisteminin uygulamayı askıya alması, hücresel ağ ve pil tüketimi doğrulanmadı. Sıradaki kontrolde sekme gizliyken süre bittiğinde son puanın, sonuç ekranının ve yeni tur başlangıcının tutarlılığını incele. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Süre dolduğunda kaybolan sonuç ekranı

`6c0969e` sürümünde sonuç mesajı normal ulaştığında son elmasın 12 puanı görünüyordu. Bağlantı açıkken ilk sonuç mesajını bilerek düşürünce sayaç 0:00'da kaldı. Sekmeye dönen oyuncunun `sync` isteği sunucuya ulaştı, ancak tur bitince güncellemeleri gönderen döngü de durmuştu. Ekranı açık kalan oyuncu ise tekrar istemiyordu.

- Sunucu artık aynı turun kayıtlı sonuçlarını gönderiyor. 120 ms içinde gelen istekler tek gönderimde birleşiyor. Yeni ada açıldığında bekleyen gönderim iptal ediliyor. Ekran açıkken sayaç 1,5 saniye sıfırda kalırsa istemci bir kez sonuç istiyor. Puanlar yeniden hesaplanmıyor.
- Yerel mobil Chromium'da iki sürümde de üçer dakikalık turlar kendiliğinden bitti. İlk sonuç mesajını WebSocket üzerinden düşürdük. Önceki sürümde hem açık hem gizli sekmede 6,7 saniyelik gözlem sonunda “Bağlantı bekleniyor” yazıyordu. Yeni sürümde sonuç mesajı gizlenmeyi taklit ettiğimiz sekmeye dönüşten 128 ms, açık sekmede ilk kayıptan 1.892 ms sonra geldi. Bunlar tekil ölçümler. İki ekranda da 12 puan göründü ve yeni tur 3:00'da sıfır puanla başladı.
- `mining.test.cjs` ile beş haritada 20'şer tohumda (194814 + k × 17891231) son milisaniyede elmas kazıldı. Sonucu yeniden alan tur sayısı 0/100'den 100/100'e çıktı. Her haritada toplam 240 puan korundu. Eski tohum, tekrarlanan istekler ve yeniden başlatma da denetlendi. Standart ve geniş testlerde 22 ölçüm satırı iki sürümde aynıydı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı.
- Mobil Chromium WebGL ve CPU ile WebKit testleri geçti. Hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Ek yerel Socket.IO kontrolünde beş haritanın her birinde 12 oyuncu aynı anda sonuç istedi. Her oyuncuya tek ek sonuç geldi, sıralama ve puanlar değişmedi.
- **Durum** V2 tamamlandı. Fiziksel telefon, işletim sisteminin sekmeyi askıya alması, hücresel ağ ve pil ölçülmedi. Sırada ev sahibi yeni adayı açarken hazırlık mesajını kaçıran oyuncunun geri dönüşünü kontrol et. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Yeni adanın hazırlık mesajı ve yükleme onayı

`f27bc4a` sürümünde misafir arka plandayken üç hazırlık mesajını düşürdük. Sekmeye dönünce eski adanın 12 puanlık sonucu ekranda kaldı. Oda sahibi 3,7 saniyelik gözlemin sonunda hâlâ misafiri bekliyordu. Oda sahibinde yalnız ilk hazırlık mesajı kaybolunca sonuç ekranı, yalnız yükleme onayı kaybolunca üç bildirime rağmen “Ada yükleniyor” yazısı 4,6 saniye boyunca kaldı.

- Sekmeye veya ağa dönünce istemci menüde de güncel görünümü istiyor. Oda sahibi “Yeni ada”ya dokunduktan 1,5 saniye sonra hâlâ sonuç ekranındaysa bir kez daha görünümü istiyor. Yeni ada oluşturma komutu tekrarlanmıyor.
- Sunucu hazırlık sırasında eski tohumla gelen yenileme isteğine güncel menüyü gönderiyor. Eski bir yükleme bildirimi oyuncuyu hazır saymıyor. Aynı adanın yükleme onayı kaybolursa yinelenen bildirime cevap veriyor. 120 ms içinde gelen istekler birleşiyor. Yeni harita veya tur başlayınca bekleyen yanıt iptal ediliyor.
- Yerel mobil Chromium CPU testinde aynı kayıplarla misafir dönüşten 338 ms sonra yeni adada sıfır puanla oyuna girdi. Oda sahibinde ilk hazırlık mesajı veya ilk yükleme onayı düşürüldüğünde “Oyna” sırasıyla 1.829 ve 2.042 ms sonra açıldı. Bunlar ayrı yerel ölçümler. İki mesajı art arda düşüren mobil test Chromium WebGL, Chromium CPU ve WebKit'te geçti.
- Beş haritada 20'şer tohumla iki oyunculu testte (194814 + k × 17891231, yeni tohum için +11) hazırlık görünümünü ve yükleme onayını yeniden alabilen denemeler ayrı ayrı 0/100'den 100/100'e çıktı. Testte yeni ada yüklendikten sonra her haritada 20 elmasla 240 puan alındı. Standart ve geniş testlerin 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı.
- Hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Ek Socket.IO denemesinde her haritada bir oyuncunun bağlantısı yeni ada açılırken kesildi. Yeniden katıldıktan sonra 12 eşzamanlı isteğe oyuncu başına tek görünüm geldi. Herkes aynı tohum, süre ve sıfır puanla başladı.
- **Durum** V2 tamamlandı. Fiziksel telefon, gerçek işletim sistemi askıya alma davranışı, hücresel ağ ve pil tüketimi doğrulanmadı. Sırada iki oyuncu hazırlık ekranındayken harita seçimi mesajı kaybolursa doğru haritanın yüklenip yüklenmediğini kontrol et. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Harita seçiminde kayıp ve gecikmiş mesajlar

`40a249b` sürümünde iki mobil Chromium oturumunda Volkan Adası seçildi. İlk komut kaybolduğunda “Oyna” hâlâ etkindi ve iki oyuncu da Yeşil Ada'ya girdi. Yalnızca oda sahibine giden iki veya misafire giden üç hazırlık mesajını düşürdüğümüzde bir ekran Yeşil Ada'da, diğeri Volkan Adası'nda kaldı. Üç denemede de 3,5 saniye sonra seçilen adada ortak tur başlamamıştı.

- İstemci onay gelene kadar eski adayı başlatmıyor. 1,5 saniye sonra aynı seçimi bir kez daha gönderiyor. İkinci yanıt da gelmezse “Tekrar seç” ile haritalar açılabiliyor. Oda sahibi hazırken misafir bekleniyorsa 1,5 saniye sonra bir kez güncel görünümü istiyor. Sunucu önceki tohum veya harita ayarıyla gelen gecikmiş komutun yeni seçimi ve başlatma isteğini değiştirmesini önlüyor.
- Aynı kayıplarla iki oyuncu da Volkan Adası'na aynı tohumla girdi. İlk komut, oda sahibi yanıtı ve misafir yanıtı kayıplarında seçimden iki istemcinin oyuna girmesine kadar sırasıyla 1.923, 2.051 ve 2.020 ms ölçüldü. Bunlar tekil yerel test süreleri. Kayıpsız akışta tek seçim komutu gönderildi, ek eşitleme gerekmedi.
- Beş haritada 20'şer başlangıç tohumu (194814 + k × 17891231) ve iki oyuncuyla, yeni seçimden sonra eski harita komutunu tekrar teslim ettik. Son seçimi ve bekleyen başlatma isteğini koruyan tur sayısı 0/100'den 100/100'e çıktı. Her haritada misafir 20 elmasla 240 puan aldı. Standart ve geniş maden testlerindeki 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı.
- `mobile.test.cjs` iki kayıp sonrası yeniden seçimi, tek tekrarı ve bekleyen misafiri, `room.test.cjs` aynı tohumda Sırayla ve sabit harita geçişini, `mining.test.cjs` geciken komuttan sonra yeni adada puan kazanmayı denetliyor. Mobil Chromium WebGL, Chromium CPU, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Kayıplar yerel testte bilerek oluşturuldu. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Sırada tur süresi değişirken mesaj kaybı olursa iki oyuncunun gördüğü süreyi sunucudaki başlangıç ve bitiş zamanlarıyla karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Kaybolan ve geciken süre seçimi

`ffb622d` sürümünde iki mobil Chromium oturumunda (390 × 844, CPU) 3 dakika seçildi. İlk komutu düşürdüğümüzde “Oyna” etkin kaldı ve iki sayaç da 5 dakikadan başladı. İlk yanıtı yalnızca oda sahibinde veya misafirde düşürdüğümüzde menüler 3,4 saniye sonra hâlâ farklı süreler gösteriyordu. Bu iki durumda tur 3 dakika başladı.

- Harita ve süre aynı onay akışını kullanıyor. Onay gelene kadar “Oyna” kapalı. 1,5 saniye sonra tek tekrar, ikinci kayıpta ilgili menüyü açan “Tekrar seç” var. Sunucu süre seçiminin sırasını ve ada tohumunu denetliyor. Hazır bir misafir varsa değişen süreyi 120 ms sonra bir kez daha bildiriyor. Tur başlayınca bekleyen menü bildirimi iptal oluyor.
- Aynı denemelerde iki ekranın 3 dakikada buluşması, ilk komut kaybında 1.695 ms, oda sahibi veya misafir yanıtı kaybında 131'er ms, kayıpsız akışta 28 ms sürdü. Yalnız ilk komut kaybında iki süre komutu gerekti. Dört turda iki istemcinin başlangıç ve bitiş zamanları aynıydı, her iki sayaç da 3 dakikadan başladı. Bunlar tekil yerel ölçümler.
- Beş haritada 20'şer tohumla (194814 + k × 17891231) 5 → 3 → 5 veya 5 → 3 → 8 seçiminden sonra misafir yüklenirken ilk komutu yeniden teslim ettik. Son süre ve bekleyen başlatma isteğiyle başlayan tur sayısı 0/100'den 100/100'e çıktı. Misafir her haritada 20 elmasla 240 puan aldı. Standart ve geniş maden testlerindeki 22 ölçüm satırı değişmedi. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı.
- `mobile.test.cjs` iki kayıp sonrası yeniden seçimi ve tur saatini, `room.test.cjs` hazır misafirin kaçırdığı süreyi, `mining.test.cjs` eski seçim ve başlatma mesajlarını denetliyor. Mobil Chromium WebGL, Chromium CPU, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Kayıplar yerel testte oluşturuldu. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Sırada misafir yüklenirken “Oyna” veya “İptal” mesajı kaybolduğunda iki ekranın ve sunucunun başlangıç kararını karşılaştır. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Misafir yüklenirken Oyna ve İptal

`801984f` ile iki mobil Chromium oturumunda (390 × 844, CPU) misafirin yükleme bildirimi bekletildi. İlk “Oyna” komutunu düşürdüğümüzde iki oyuncu da hazır olmasına rağmen tur başlamadı. İlk “İptal” kaybolduğunda yüklemeyi tamamlayan misafir turu başlattı. Yalnız oda sahibine dönen yanıtı düşürünce 2,6 saniye sonra iki ekran hâlâ farklı başlatma kararları gösteriyordu.

- İstemci eksik onay için 1,5 saniye sonra aynı isteği bir kez yineliyor. İki kayıptan sonra “Tekrar dene” gösteriyor. Sunucu aynı adadaki eski başlatma ve iptal komutlarını sıra numarasıyla ayırt ediyor. Güncel istemciyle misafir beklenen turlarda son yüklemenin ardından oda sahibinin sekmesi başlatma kararını otomatik doğruluyor. İptale dokunulduğu anda bu doğrulama duruyor. Herkes zaten hazırsa tur tek istekle başlıyor. Sıra numarası göndermeyen eski istemciler önceki akışı kullanıyor.
- Aynı girdilerle ilk “Oyna” veya “İptal” komutu kaybolduğunda iki ekran sırasıyla 1.558 ve 1.586 ms sonra aynı kararı gösterdi. Yalnız oda sahibine giden ilk yanıt kaybolduğunda süreler 130 ve 145 ms oldu. Misafir iptalden 65 ms sonra hazır olduğunda iki oyuncu da menüde kaldı. İki iptali art arda düşürünce tur kendiliğinden başlamadı ve “Tekrar dene” çalıştı. Son yükleme yanıtını veya otomatik başlatma onayını tek tek düşürdüğümüzde iki oyuncu da aynı başlangıç ve bitiş zamanlarıyla oyuna girdi. Bunlar yerel ölçümler.
- Beş haritada 20'şer tohumla (194814 + k × 17891231) eski “Oyna” sonrasında iptali koruyan ve eski “İptal” sonrasında yeni başlatma kararını koruyan denemeler ayrı ayrı 0/100'den 100/100'e çıktı. Misafir her haritada 20 elmasla 240 puan kazandı. Standart ve geniş testlerin 22 ölçüm satırı değişmedi. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Harita sırasıyla 80'er botun toplam puanları 3.152, 3.342, 2.769, 3.010 ve 2.561 oldu.
- `mobile.test.cjs` kayıp komutları ve yeniden denemeyi, `room.test.cjs` yüklemenin iptalden önce ulaşmasını, `mining.test.cjs` gecikmiş komutları, tur saatini ve elmas puanını denetliyor. Mobil Chromium WebGL, Chromium CPU, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Kayıplar yerel testte oluşturuldu. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Sırada misafir yüklenirken oda sahibinin bağlantısı kesildiğinde ve geri geldiğinde istemsiz başlangıç veya kilitli menü olup olmadığını denetle. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Yükleme sırasında oda sahibinin bağlantısı kesilirse

`5e3c151` sürümünde üç oyunculu odada son oyuncu yüklenirken oda sahibinin bağlantısını kestik. Yeni sahibin ekranında ilk sahibin “İptal” düğmesi kaldı. Sıra numarası göndermeyen eski istemcinin başlatma isteğiyle son yüklemede tur kendiliğinden başladı. Güncel mobil Chromium'da diğer iki oyuncu ayrılınca yetkiyi geri alan ilk sahibin sekmesi de eski isteği otomatik onayladı.

- Blok Adası sunucusu hazırlık sırasında oda sahibini izliyor. Yetki değiştiğinde veya sahip yeniden bağlandığında bekleyen başlangıcı kaldırıp eski onayları geçersiz kılıyor. İlk bildirimi kaçıran ekran için menüyü bir kez daha gönderiyor. Yalnızca misafirin ayrılması veya önceki sahibin misafir olarak dönmesi yeni sahibin kararını değiştirmiyor.
- Beş haritada 20'şer tohumla (194814 + k × 17891231) aynı üç deneyi tekrarladık. Yetki devrinde bekleyen isteği temizleme, eski istemcinin son yüklemede kendiliğinden başlamasını önleme ve yetki geri geldiğinde gecikmiş onayı reddetme ayrı ayrı 0/100'den 100/100'e çıktı. Yeni sahibin “Oyna” komutuyla 100/100 tur aynı ada ve süreyle başladı. Geri dönen oyuncu her haritada 20 elmasla 240 puan aldı.
- Mobil Chromium'da iki dokunmatik ekran (390 × 844, CPU) ve bir Socket.IO misafiriyle yetki devri, eski komut biçimi ve ilk sahibin geri dönüşünde tur yeni bir dokunuş bekledi. Yalnız misafir ayrıldığında mevcut başlatma isteği çalıştı. İlk devir bildirimini düşüren ek test bir kez lobi girişinde zaman aşımına uğradı. Aynı giriş süresiyle yapılan tekrar dahil iki deneme geçti.
- `mining.test.cjs` gecikmiş onayı ve elmas puanını, `room.test.cjs` önceki sahibin dönüşü sırasında yeni sahibin başlatma isteğini denetliyor. Standart ve geniş maden testlerinin 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Mobil Chromium WebGL, Chromium CPU, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Sırada devam eden bir turda oda sahibinin maden kazdıktan sonra bağlantısı kesilip geri geldiğinde puanı, kalan süreyi ve dünya değişikliklerini karşılaştır. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Kazıdan sonra oda sahibinin bağlantısı kesilirse

`5d8fbea` sürümünde oda sahibi elmas kazıp kazma düğmesi basılıyken bağlantısını kaybetti. Rakip bu sırada altın kazdı. Puanlar, süre ve kazılmış bloklar doğru kaldı ama rakibin ekranında geri dönen oyuncu ilk güncellemede hâlâ kazma sallıyordu. Yeni konum gelmeyince sunucuda eski hareket 3,5 saniyelik bekleme süresine kadar kalabiliyordu.

- Blok Adası sunucusu oyuncu ayrıldığında ve bağlantısı yenilendiğinde yalnız o oyuncunun yürüme, kazma ve blok koyma hareketlerini durduruyor. Konumu, baktığı yön ve sudaki duruşu korunuyor. Yeniden kazmak için yeni basış gerekiyor.
- Beş haritada aynı 20'şer tohumla (194814 + k × 17891231) 450–2540 ms kesintileri tekrarladık. Eski hareketlerin hem kopuşta hem dönüşte temizlendiği deneme sayısı 0/100'den 100/100'e çıktı. İki sürümde de 100/100 denemede aynı ada, başlangıç ve bitiş zamanı, iki kazı, 12 ve 4 puan korundu. Yeni basışlar çalıştı. Oda sahibi her haritada toplam 240 puan aldı.
- Beş haritada ayrı Socket.IO odalarında ve iki mobil Chromium oturumunda (390 × 844, CPU) rakibe gelen ilk güncellemede eski kazma hareketi 5/5'ten 0/5'e indi. İlk haritada WebGL ile de doğrulandı. Mobil oturumlarda iki ekranın puanları, iki madenin durumu ve sunucudaki tur saatleri eşleşti.
- `mining.test.cjs` bağlantı değişimini ve sudaki duruşu, `room.test.cjs` ilk güncellemeyi ve iki kazının geri yüklenmesini denetliyor. Yeni hareket testi eski sürümde hatayı yakaladı. İki sürümde standart ve geniş maden testlerinin 22 ölçüm satırı aynıydı. 6.000 başlangıçta ortak hedef yoktu. 1.040/1.040 bot puan aldı. Harita sırasıyla 80'er botun ilk puan ortancaları 10,08 / 11,34 / 10,50 / 11,20 / 13,30 saniye, toplam puanları 3.152 / 3.342 / 2.769 / 3.010 / 2.561 oldu.
- Mobil Chromium WebGL ve CPU, WebKit, hareket, darbe, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Sırada dinamit kuran oda sahibinin bağlantısı patlama anında kesikken puanı ve kalan dinamit sayısının dönüşte iki oyuncunun gördüğü dünyayla tutarlılığını denetle. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Bağlantı kesikken dinamit sandık açtığında

`7170519` sürümünde oda sahibinin bağlantısı kopukken patlama sandığı açtı. Dönüşte puan ve envanter doğruydu. Stok 8'den 9'a çıktığında ve zaten 9 iken açılan bir sonraki sandıkta bildirim her defasında 2 dinamit kazanıldığını söylüyordu.

- Sunucu sandık olayına envantere gerçekten eklediği miktarı yazıyor. İstemci aynı paketteki kendi sandıklarını topluyor. Yer kalmadıysa çantanın dolu olduğunu, eksik geçmişte yalnızca kalan sayıyı gösteriyor. Sandık başına 5 puan ve 9 dinamit sınırı korundu.
- Beş haritada 20'şer aynı tohumla (194814 + k × 17891231, k=0…19) oda sahibi dinamit kurdu, bağlantısı kesilince rakibi altın kazdı. Patlamadan 500–2400 ms sonra geri döndü. Dönüşte 1 dinamit ve sonraki sandıkta dolu çanta bildirimleri ayrı ayrı 0/100'den 100/100'e çıktı. İki sürümde de 100/100 turda kazılan bloklar, süre ve puanlar eşleşti. Dönüş anında oda sahibinin harita başına toplamı 511 / 500 / 500 / 500 / 500, rakibin her haritada 80 puandı.
- Yerel mobil Chromium'da (390 × 844) konum ve nişan sabitlenerek dinamit düğmesine dokunuldu. Bağlantı patlama sonrasına kadar kapalı tutuldu. Beş haritada CPU ile ve Yeşil Ada'da WebGL ile iki oyuncunun dünya değişiklikleri ve skorları eşleşti. Dönüşte hatalı bildirim 6/6'dan 0/6'ya indi. Tur sonu kişisel puanı doğrulandı.
- `mining.test.cjs` bağlantı kesintisinde sandık ödülünü, `feedback.test.cjs` toplu, tekrarlı ve eksik olayları denetliyor. Standart ve geniş testlerin 22 ölçüm satırı değişmedi. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Mobil Chromium WebGL ve CPU, WebKit, hareket, darbe, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Sırada rakip aynı sandığı patlama anında kazarsa puan ve dinamit ödülünün yalnızca kazanana bir kez verildiğini denetle. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Aynı sandıkta kazma ve dinamit yarışı

`ecdb16f` sürümünde oda sahibi bir sandıktan 5 puan aldı. İkinci sandığı rakibin dinamiti önce açınca skor 5–5 oldu. Oyun ekranında oda sahibi öndeydi. Arada başka kazı olmadan tur bittiğinde daha fazla blok kıran rakip kazandı. Canlı liste yalnızca puana göre sıralanıyordu.

- Blok Adası sunucusu ilk dört oyuncuyu tur sonundaki kuralla sıralıyor. Puanlar eşitse önce elmas sayısı, sonra kazılan blok sayısı belirleyici. Sonuç ve ödül kuralları aynı kaldı. Sıra yeniden hesaplanana kadar aynı listeyi tüm oyuncular kullanıyor. Konum ve olay dizilerinin sırası değişmiyor. Mobil ekran puan vermeyen kazıyla sıra değiştiğinde de ilk karede yenileniyor. Yardım ekranında eşitlik kuralı açıklandı.
- Beş haritada aynı 20'şer tohumla (194814 + k × 17891231) kazı patlamadan 1 ms önce, aynı anda iki işlem sırasıyla ve 1 ms sonra denendi. Gecikmiş ikinci vuruş da gönderildi. İki sürümde de 400/400 yarışta 5 puan ve 2 dinamit yalnızca sandığı açana bir kez verildi. Her haritada toplam 800 puan kazanıldı. 5–5 biten denemelerde oyun içi liderin sonuçla eşleşmesi 0/200'den 200/200'e çıktı.
- Mobil Chromium'da (390 × 844) Oyna ile başlayan yerel iki oyunculu odalarda konumlar test için ayarlandı. Beş haritada CPU ve Yeşil Ada'da WebGL ile sıralama uyumu 0/6'dan 6/6'ya çıktı. Ek 100 denemede geç katılım, puansız taş kazısı, elmas önceliği ve 12 oyuncunun ilk dördü doğruydu. Bu örnekte sıra bilgisi paket başına 22 bayttı.
- `mining.test.cjs`, `mobile.test.cjs` ve `room.test.cjs` yarış, ekran yenileme ve son sıralamayı denetliyor. Standart ve geniş maden testlerinin 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Hareket, kazma, doku, su, ses, ışık, kısa performans, 12 oyuncuyla 15 yeniden bağlantı, mobil Chromium CPU ve WebKit testleri geçti. Genel Chromium WebGL testi ilk denemede oyun seçiminden önce lobide zaman aşımına uğradı. Aynı test değişiklik yapılmadan tekrarlandığında geçti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Sırada ilk dört değişirken bağlantısı kesilen oyuncunun geri dönüşünde kişisel puanı, sıralamayı ve liderle puan farkını denetle. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Bağlantı döndüğünde sıralama ve kazı bildirimleri

`d0c304a` sürümünde 480 × 320 yatay ekranda rakibin “UzunOyuncuAdı 💎 elmas buldu (+12)” bildirimi yeniden bağlantıda nişangâhın 22 × 14 pikselini kapatıyordu. Düğme boyutu %120 iken envanterle dinamit düğmesi aynı ekranda 5 piksel, 480 × 375'te 23 piksel üst üste biniyordu.

- Bildirim artık ayrılan genişliğe sığıyor. Dar yatay ekranlarda isim üst satırda, kazı ve puan altta. Gerekirse yalnızca isim kısalıyor. Çok kısa ekranlarda bildirimi envanterin üstüne aldım. İpucu alanı da geniş ekranlarda soldaki sıralamaya yer bırakıyor. 431–570 piksel genişlikteki kısa yatay ekranlarda envanteri sola kaydırdım ve düğmelerin üst boyut sınırını ekran genişliğine göre ayarladım. İki ölçüde de %120 ayarında dinamit düğmesiyle envanter arasında 13 piksel kaldı. Chromium emülasyonunda 12 yatay ekran ölçüsünde altı envanter yuvası ve dört eylem düğmesinin merkezlerinde 120/120 isabet kontrolü geçti.
- Yerel altı oyunculu odada Oyna ile başlayan oyuncu altın kazarak 4 puan aldı. Bağlantısı kesikken beş rakip sırasıyla 1–5 elmas kazdı. Konumları test için ayarladım. Mobil Chromium CPU ile beş haritada aynı tohumları iki sürümde karşılaştırdım (1300039956, 84431089, 1624008498, 1324295719, 26068376). İlk dört 60, 48, 36 ve 24 puanla sıralandı. Dönen oyuncunun 4 puanı, 56 puan farkı ve sonuçtaki 6/6 sırası her seferinde doğruydu. Nişangâhı örten bildirim sayısı 5/5'ten 0/5'e düştü. İlk haritada Chromium WebGL ile de doğruladım.
- `mobile.test.cjs` ilk dördün değiştiği paketten sonraki ilk kareyi, bildirimin sınırlarını ve iki yeni yatay ekran ölçüsünü denetliyor. Eski sürümde 480 × 320 testi bildirim taşması, nişangâh ve düğme çakışmasıyla kaldı. Güncel sürümde mobil Chromium CPU, WebGL ve WebKit geçti. Hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- Standart ve geniş maden testlerinin 22 ölçüm satırı değişmedi. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Harita başına 80 botun toplam puanları sırasıyla 3.152, 3.342, 2.769, 3.010 ve 2.561 oldu. İlk puan medyanı haritaya göre 10,08–13,30 saniyeydi.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ ve pil tüketimi doğrulanmadı. Sırada yatay ekranda çentik ve alt sistem çubuğu için güvenli alan ayrıldığında dinamit, envanter ve maden hedefinin görünürlüğünü ve dokunma alanlarını denetle. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Çentik, alt sistem çubuğu ve kazı hedefi

`daf0897` sürümünde %120 düğme boyutuyla 480 × 320 yatay ekranda sağda 44, altta 21 piksel boşluk varken dinamit düğmesinin merkezindeki dokunuş envantere gidiyordu. Soldaki boşluk hem 0 hem 44 pikselken tekrarladım. 320 × 480 dikey ekranda da zümrüdün puanı, kazma bilgisi ve blok koyma düğmesi birbiriyle çakışıyordu.

- Yatay ekranda envanter artık çentik payı çıkarıldıktan sonra yürüyüş alanıyla eylem düğmeleri arasına sığıyor. Kısa ekranlarda madenin puanı, kazma bilgisi, rakip bildirimi ve liderle fark için yer ayırdım. Oyun kuralları, sunucu ve puan hesabı değişmedi.
- Yerel mobil Chromium'da aynı 30 yatay düzende envanter ve dinamit çakışması 12'den 0'a, testte herhangi bir çakışma görülen düzen sayısı 17'den 0'a indi. Dinamit merkezine yapılan dokunuşların 28/30'u komuta ulaşıyordu, şimdi 30/30'u ulaşıyor. Bu ölçümde patlatma yerine komut çağrısını saydım. 30 ek yatay ve 17 dikey denemeyle birlikte 77/77 komut ve 770/770 düğme merkezi doğruydu. Önceden denenen 11 dikey düzenin altısındaki çakışma da giderildi.
- `mobile.test.cjs` sekiz güvenli alan örneğiyle birlikte 19 ekran düzenini, maden etiketini, uzun skorları ve dokunma alanlarını denetliyor. Chromium'da tarayıcının güvenli alan emülasyonunu, WebKit'te oyunun stilinde eşdeğer piksel değerlerini kullandım. Mobil Chromium CPU ve WebGL, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- Beş haritada standart ve geniş tohum serilerinin 22 ölçüm satırı önceki sürümle aynı kaldı. 6.000 başlangıçta ortak hedef yoktu, 1.040/1.040 bot puan aldı. Harita başına 80 botun toplam puanları 3.152, 3.342, 2.769, 3.010 ve 2.561 oldu. İlk puan medyanları 10,08–13,30 saniye arasındaydı.
- **Durum** V2 tamamlandı. Fiziksel cihazda çentik ve sistem hareketleri, pil tüketimi ve hücresel ağ doğrulanmadı. Sırada kazma veya yürüme basılıyken ekran döndüğünde eski dokunuşun takılı kalıp kalmadığını ve hedefin yeni ekranda doğru blokta kaldığını kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Telefonu ters çevirince süren kazı

`b13466d` sürümünde mobil Chromium'da 844 × 390 ekranı 90°'den 270°'ye döndürdüm. Tarayıcı boyut değişikliği ya da dokunma iptali bildirmedi. Yürüme, bakış ve kazma beş haritanın beşinde de etkin kaldı. Yeni `mobile.test.cjs` kontrolü eski sürümde bu noktada zaman aşımına uğradı.

- Oyun artık ekran açısı değişince basılı kontrolleri bırakıyor ve durma bilgisini gönderiyor. Yalnızca adres çubuğu açıldığında veya aynı açı tekrar bildirildiğinde basış sürüyor. Sunucu, hedef seçimi ve puan kuralları değişmedi.
- Aynı beş tohumla iki sürümü yerel sunucuda karşılaştırdım (harita sırasıyla 1300039956, 84431089, 1624008498, 1324295719, 26068376). Yarım dönüşten 320 ms sonra üç kontrolün de takılı kaldığı deneme sayısı 5/5'ten 0/5'e düştü. Ayrı denemelerde oyuncuyu açıkta duran bir cevherin üzerine yerleştirip aşağı bakarak kazıyı başlattım. Dönüşten 1,83 saniye sonra eski basışla kırılan dört elmas ve bir altın artık yerinde kaldı. İstemsiz puan toplamı 52'den 0'a indi. Yatay ve dikey ekranda nişangâh ortadaydı, hedef hücresi ve puan etiketi değişmedi. Yeni basışlarla 52 puan alındı.
- Chromium CPU ve WebGL testleri geçti. Eski tarayıcıların yön olayını Chromium'da ayrıca sınadım. Dönüşten sonra parmakları kaldırmak blok yerleştirmedi ve dinamit tetiklemedi. WebKit ilk denemede lobide zaman aşımına uğradı, tekrarda geçti. Hareket, kazı, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- Standart ve geniş tohum serilerindeki 22 ölçüm satırı önceki sürümle aynı. 6.000 başlangıçta ortak hedef yoktu. Tekrarlanan seriyi bir kez sayınca 1.040/1.040 bot puan aldı. Harita başına 80 botun toplamları 3.152, 3.342, 2.769, 3.010 ve 2.561 puan, ilk puan medyanları 10,08, 11,34, 10,50, 11,20 ve 13,30 saniyeydi.
- **Durum** V2 tamamlandı. Yarım dönüşü Chromium emülasyonunda doğruladım. Fiziksel telefon, pil tüketimi ve hücresel ağ doğrulanmadı. Sırada sistem hareketiyle yalnızca bir parmak iptal edildiğinde diğer parmakların yürüyüş, bakış ve kazı kontrolünü koruduğunu denetle. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Bakış alanında tek temasın iptali

`ff6beb6` sürümünde yürüme, bakış ve kazma parmaklarından birini iptal ettiğim 30 denemede diğer iki kontrol korundu. Ancak bakış alanına ikinci bir parmak eklediğimde sistem ilk bakış temasını iptal ederse kalan parmakla kamera dönmüyordu. Kazma basılıyken oyuncu nişangâhı taştan madene kaydıramıyordu.

- İstemci artık bakış temaslarının son konumlarını saklıyor. Sistem bir teması iptal ettiğinde veya tarayıcı o parmağı izlemeyi bıraktığında kalan parmağın yeni hareketiyle devam ediyor. İki parmakla yapılan hareket ve normal bırakış kamerayı döndürmüyor. Yürüme, kazma, sunucu ve puan kuralları değişmedi.
- Mobil Chromium'da beş haritada aynı girdileri kullandım. Her haritada 10 `pointercancel` ve 10 `lostpointercapture` denemesinde ilk bakış teması kesilince 35 piksellik kaydırmanın doğru işlendiği deneme sayısı toplamda 0/100'den 100/100'e çıktı. İkinci temas kesildiğinde iki sürüm de 100/100 geçti. İptal anında kamera sıçramadı. Chromium dokunma sürücüsüyle dört eşzamanlı parmak ve `releasePointerCapture` denemesinde de 35 pikselin tamamı işlendi.
- Ayrı kazı denemelerinde yerel oyuncuyu açıkta duran cevherin üzerine yerleştirdim. Harita sırasıyla 1300039956, 84431089, 1624008498, 1324295719 ve 26068376 tohumlarında ilk bakış teması iptal edilince kalan parmağı 120 piksel aşağı kaydırdım. Önceki sürüm beşinde de taşı hedefledi ve 0 puan aldı. Yeni sürüm aynı konumlarda dört elmas ve bir altın kazarak 52 puan aldı.
- `mobile.test.cjs` yeni kontrolle eski sürümde 35 yerine 0 piksel ölçerek başarısız oldu. Düzeltilmiş sürümde Chromium CPU, WebGL ve WebKit geçti. Hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri de geçti. Beş haritanın standart ve geniş serilerinde 22 ölçüm satırı değişmedi. 6.000 başlangıçta ortak hedef yoktu. Tekrarlanan seriyi bir kez sayınca 1.040/1.040 bot puan aldı. Harita başına 80 botluk toplamlar 3.152, 3.342, 2.769, 3.010 ve 2.561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2 tamamlandı. Sistem iptali emüle edildi. Fiziksel telefondaki sistem hareketleri, pil ve hücresel ağ doğrulanmadı. Sırada kazma düğmesinden dışarı kaydırıp aynı bloğa tekrar basıldığında kazı ilerlemesini ve darbe zamanını farklı kare hızlarında karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Aynı madende kazmayı bırakıp yeniden basma

`59f878a` sürümünde iki kare arasında düğmeden dışarı kayıp tekrar basınca kazıya verilen ara bazen hiç sayılmıyordu. Arada kare çizildiğindeyse oyun, bırakmadan önceki süreyi de boşta geçirmiş gibi ilerlemeyi azaltabiliyordu.

- İstemci aynı hedefte bırakma anına kadar basılı kalınan süreyi koruyor. İlerlemenin saniyede 3 birim azalması kuralını yalnızca boşta geçen süreye uyguluyor. Dokunma ve fare birlikte kullanıldığında son giriş bırakılınca ara başlıyor. Bırakma anında veya yeni basıştan önceki bir karede kırma isteği gönderilmiyor. Sunucu ve puan hesabı değişmedi.
- `feedback.test.cjs` beş cevher türünü, üç kazma seviyesini ve 10/20/30/60/90/120/144 Hz hızlarını kapsıyor. Bırakma ve tekrar basma zamanları 500–534, 523–561 ve 541–639 ms idi. Bırakmadan önce kırılan bloklar hariç 294 örnekte beklenen kareyi, basılı kalma süresi ve arada kaybedilen ilerlemeden hesapladım. Önceden 89 erken ve 115 geç kırma isteği, yeniden basıştan sonraki ilk darbede de 198 zamanlama hatası vardı. Yeni sürümde iki ölçümde de sapma 0/294 oldu.
- Mobil Chromium'da yerel oyuncuyu açıkta duran madenlerin üzerine yerleştirip 20 Hz karelerle 500 ms kazı ve 34 ms ara denedim. Sırayla 1300039956, 84431089, 1624008498, 1324295719 ve 26068376 tohumlarında elmasların kırılma isteği 1.550'den 1.700 ms'ye, altınınki 1.200'den 1.350 ms'ye geldi. Her iki sürümde de sunucu dört elmasa ve bir altına toplam 52 puan verdi. Ölçülen süreler simüle edilmiş istemci karelerine ait.
- `mobile.test.cjs` düğmeden dışarı kayma, aynı karede yeniden basma ve eski parmağın geç bırakılmasını denetliyor. Chromium CPU ve WebGL, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş seride 22 ölçüm satırı değişmedi. 6.000 başlangıçta ortak hedef yoktu. Aynı seriyi bir kez sayınca 1.040/1.040 bot puan aldı. 80'er botun harita toplamları 3.152, 3.342, 2.769, 3.010 ve 2.561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2 tamamlandı. Fiziksel telefon, pil ve hücresel ağ doğrulanmadı. Sırada kısa kazı arası sırasında rakip hedefi kırıp aynı hücreye blok yerleştirdiğinde eski ilerlemenin yeni bloğa taşınmadığını kontrol et. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Kazı arasındaki rakip hamleleri

`fb39431` sürümünde rakip aynı hücredeki cevheri kırıp yerine blok koyunca eski ilerleme sıfırlanıyordu. Ancak gecikmiş basış yeni blok gelmeden önceki süreyi sayabiliyordu. Rakip kazı arası sırasında nişan hattını kapatıp açtığında da kapalı hâl ekrana çizilmezse elmasın önceki ilerlemesi korunabiliyordu.

- İstemci artık kazı ilerlemesi tamamen silinene kadar rakibin blok değişikliklerini izliyor. Kazıya dönüşte yeniden basış ile hedefin erişilebilir olduğu andan hangisi daha geçse onu esas alıyor. Yandaki ve arkadaki bloklar ilerlemeyi kesmiyor. Mevcut nişan ışını kullanılıyor. Sunucu, puanlar ve kazma hızları değişmedi.
- `feedback.test.cjs` içinde beş cevher, üç kazma seviyesi, dokunma ve fare, 10–144 Hz arasında yedi hız ve sekiz olay sırası denendi. Aynı 1.680 örnekte yanlış ilerleme 840'tan, erken kırma isteği 670'ten sıfıra indi. Geç istek veya yanlış hedef yoktu. `mobile.test.cjs` eski sürümde güncellemeden önce zaman damgası alan karede elmasta %79,33, yeni blokta %5,83 ilerleme ölçtü. Artık ikisi de %0.
- Yerel iki oyunculu karşılaştırmada beş harita, harita başına 20 tohum (194814 + k × 17891231), 20/30/60/120 Hz ve iki paket düzeni kullanıldı. Elmas %80 kazıldığında oyuncu 40 ms ara verdi. Rakip 5. ms'de yolu kapattı ve 90. ms'de açtı. İlk kare açılıştan 1 ms sonra çizildi. İki düzenleme ayrı gelirse erken istek 400/400'den 0/400'e indi. Aynı paketteki 400 deneme de geçti. Açılıştan kırma isteğine kadar geçen süre her iki durumda da 1.501 ms oldu. Sunucu her iki sürümde de harita başına 160 elmasa 1.920 puan verdi.
- Chromium CPU ve WebGL, WebKit, hareket, kazma, doku, su, ses, ışık, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş seride 22 ölçüm satırı aynı kaldı. 6.000 başlangıçta ortak hedef yoktu. Tekrarlanan seriyi bir kez sayınca 1.040/1.040 bot puan aldı.
- **Durum** V2 tamamlandı. Paket sırası ve kare süreleri yerel olarak simüle edildi. Fiziksel telefon, pil tüketimi ve hücresel ağ doğrulanmadı. Sırada kısa kazı arası sırasında kamera aynı kare içinde başka bir madene dönüp geri geldiğinde hedef ve ilerleme tutarlılığını kontrol et. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Kamera aynı karede madenden ayrılıp geri döndüğünde kazı süresi

`5fe8a73` sürümünde kamera iki kare arasında başka bir madene dönüp geri gelirse ilk madenin ilerlemesi korunabiliyordu. %80 kazılmış elmasta 20 Hz'de, bırakıştan 40 ms sonra tekrar basıldığında kırma isteği arada kare çizilirse 1.550 ms, çizilmezse 550 ms sonra gidiyordu.

- İstemci artık kısa kazı arasında da yön değişimlerini izliyor. İlk hareket son karenin hedefini, son hareket normal hedef kontrolünü kullanıyor. Yalnızca ara yönlere ek ışın atılıyor. Başka bir bloğa bakıp dönüşte ilerleme sıfırlanıyor. Aynı blok üzerindeki kaydırmada olağan ara kaybı dışında ilerleme korunuyor. Sunucu, kazma hızı ve ödüller değişmedi.
- `feedback.test.cjs` beş cevher, üç kazma seviyesi, 10–144 Hz arasında yedi hız ve farklı hareket, basış ve kare sıralarını kapsıyor. 4.200 karşılaştırmada 1.680 erken ve 4 geç istek sıfıra indi. Yanlış hedef yoktu. Uzun süredir açık bir sekmede zaman farkları yuvarlandığında son darbe bir kare gecikebiliyordu. Bitişte en fazla 1 nanosaniye farkı yok sayarak 10 saniye, 2 saat ve 4 saatlik yapay saatlerle 1.500 ek denemede gecikmeyi 300'den sıfıra indirdim. Bitişten 1 mikrosaniye önce hiç istek çıkmadı.
- Yerel sunucuda beş harita × 20 tohum (194814 + k × 17891231) × 20/30/60/120 Hz × iki kare düzeni denendi. İkinci oyuncu bitişik cevherlerin önünü açtı. Arada kare çizilmediğinde erken istek 400/400'den 0/400'e indi. Diğer 400 denemede de zamanlama doğruydu. Her iki sürümde her haritada beş cevherden 32'şer kazı toplam 832 puan verdi.
- Mobil Chromium'da elmas → kömür → elmas dönüşünün son hareketi yalnız parmak kalkarken geldi. Yeniden basıştan 16 ms sonraki elmas ilerlemesi 363 ms'den 16 ms'ye düştü. Chromium CPU ve WebGL, WebKit, hareket, kazma, doku, su, aydınlatma, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş seride 22 ölçüm aynı kaldı. 6.000 başlangıçta ortak hedef yoktu. Tekrarlanan seriyi bir kez sayınca 1.040/1.040 bot puan aldı.
- **Durum** V2 tamamlandı. Fiziksel telefon, pil ve hücresel ağ ölçülmedi. Sırada tek karede başka madene bakıp geri döndükten sonra aynı kare bitmeden kazma bırakıldığında son basılı sürenin doğru işlenmesini kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Dönüşten hemen sonra kazmayı bırakma

`27fde7b` sürümünde başka madene bakıp geri döndükten sonra kare çizilmeden kazma bırakılırsa son basılı süre kayboluyordu. İstemci şimdi bekleyen kamera hareketini ve nişan hattındaki değişiklikleri bırakışta da aynı hedef kontrolüyle işliyor. Son geçerli hedefte basılı tutulan süre yalnızca bir kez sayılıyor. Bırakış tek başına kırma isteği göndermiyor. Sunucu, puanlar ve kazma hızları değişmedi.

- `feedback.test.cjs` beş cevher, üç kazma seviyesi, 10–144 Hz arasında yedi hız, beş hareket ve üç kare düzenini ek hareket ve gecikmiş karelerle deniyor. Aynı 6.300 senaryoda tam sürede çıkmayan istek 2.100'den sıfıra indi. Bir mikrosaniye önce kırma veya yanlış hedef yoktu. Menzil dışı hedef, hava, ana kaya, dinamit, magma ve araya girip kaldırılan blok da denetlendi.
- Yerel iki oyunculu denemede beş harita, harita başına 20 tohum (194814 + k × 17891231), 20/30/60/120 Hz ve üç kare düzeni kullanıldı. İkinci oyuncu bitişik cevherlerin önünü açtı. İlk oyuncu kare süresinin %10'unda diğer madene baktı, %25'inde geri döndü, %80'inde bıraktı ve %85'inde yeniden bastı. Geciken istek 800/1.200'den 0/1.200'e indi. Her iki sürümde de harita başına beş cevherin her birinden 48 kazıyla 1.248 puan alındı.
- Mobil Chromium'da elmasa döndükten 30 ms sonra bırakıp 5 ms bekledim. Yeniden 5 ms kazınca ilerleme önceki 5 ms yerine beklenen 12,5 ms oldu. `mobile.test.cjs` Chromium CPU ve WebGL ile WebKit'te geçti. Hareket, kazma, ışık, su, doku, ses, kısa performans ve 12 oyunculu 15 yeniden bağlantı testleri geçti. Standart ve geniş seride 22 ölçüm aynı kaldı. 6.000 başlangıçta ortak hedef yoktu. Yinelenen seri bir kez sayılınca 1.040/1.040 bot puan aldı.
- Yeşil Ada, 643281618 tohumu, 740 × 360 mobil Chromium ve aynı yatay kamera hareketiyle SwiftShader ölçümü yapıldı. 12 saniye ısınma ve 18 saniye ölçümde otomatik kalite iki sürümde de 444 × 216 çizdi. Ortalama 27,6 ve 28,1 FPS, kare aralığının 95. yüzdeliği 64 ve 63,2 ms idi. Güncel sürümde ayrı koşu 26,5 FPS verdi. Bu yazılımsal ölçümde kararlı 30 FPS sağlanmadı.
- **Durum** V2 tamamlandı. Fiziksel telefon, pil tüketimi ve hücresel ağ doğrulanmadı. Sırada ilk basış ve bırakış iki kare arasında kaldığında yeni hedefe yazılan kazı süresini kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — İki kare arasına sığan ilk basış

`ab0d3cc` sürümünde ilk basış ve bırakış arasında kare çizilmezse istemci yeni madeni henüz kazı hedefi olarak kaydetmemiş olabiliyordu. Bu durumda ilk basılı süre kayboluyordu. İstemci artık işlenmemiş basışı bırakırken geçerli hedefi ölçüyor. Bırakış tek başına kırma isteği göndermiyor. Kazma hızı, boşta ilerleme kaybı, sunucu ve puanlar değişmedi.

- `feedback.test.cjs` beş cevher, üç kazma seviyesi, 10–144 Hz arasında yedi hız, dokunma ve fareyle 5.880 senaryoyu kapsıyor. Aynı girdilerle bırakışta yanlış ilerleme 2.100'den, geç kırma isteği 1.680'den sıfıra indi. Bir mikrosaniye erken istek ve yanlış hedef yoktu. İlk basışın arasına kare girmediğinde bırakışta bir hedef kontrolü eklendi. Basış karede işlenmişse bırakışta ek kontrol sayısı sıfır kaldı.
- Yerel iki oyunculu karşılaştırmada beş harita, harita başına 20 tohum (194814 + k × 17891231), 20/30/60/120 Hz ve iki kare düzeni kullanıldı. İkinci oyuncu madenin önünü açtı. İlk oyuncu kare süresinin %10'unda bastı, %80'inde bıraktı, %90'ında tekrar bastı. Araya kare girmeyen 400 denemede gecikme 400'den sıfıra indi. Ara kareli 400 deneme de geçti. İki sürümde de harita başına beş cevherin her birinden 32 kazıyla 832 puan alındı.
- Mobil Chromium'da ilk 35 ms'lik elmas kazısı 0 ms sayılıyordu. 5 ms ara ve 5 ms yeniden basış sonunda 5 ms görünen ilerleme artık beklenen 17,5 ms. Chromium CPU ve WebGL, WebKit, hareket, kazma, ışık, doku, su, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş seride 22 ölçüm değişmedi. 6.000 başlangıçta ortak hedef yoktu. Yinelenen seri bir kez sayılınca 1.040/1.040 bot puan aldı.
- **Durum** V2 tamamlandı. Fiziksel telefon, pil, cihaz FPS'si ve hücresel ağ doğrulanmadı. Sırada bağlantı kesintisiyle çakışan kısa basışın yeniden katılınca başka bir hedefe ilerleme aktarmadığını kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Yeniden bağlanırken gecikmiş kazı basışı

`3294006` kesinti anında basılı olan kazmayı durduruyordu. Ancak tarayıcı eski bir basışı bağlantı döndükten veya eksik bloklar tamamlandıktan sonra iletirse bu basış yeni açılan madende kazı başlatabiliyordu. İstemci artık bu iki durumda son eksik paketin işlendiği zamanı kaydediyor. Oyun alanında ve eylem düğmelerinde daha önce başlayan basışları parmağı yakalamadan eliyor. Normal paketler bu zamanı değiştirmiyor. Kazma süresi, puanlar ve sunucu değişmedi.

- `mobile.test.cjs` eski sürümde hem eksik elmas güncellemesini izleyen fare basışında hem de bağlantı kesikken başlayan dokunuşta hata verdi. Yeni sürümde eski basıştan kalan ilerleme sıfır, yeni basış etkin. Turun tohumu, bitiş zamanı ve 13 puan korundu. Mobil Chromium CPU, WebGL ve WebKit testleri geçti.
- Mobil Chromium CPU emülasyonunda her sürüm için bir kez oda bağlantısı kesilip yeniden kuruldu. Ardından beş haritada 20'şer tohumla (194814 + k × 17891231) farklı türde bitişik iki cevher seçildi. Öndeki kaldırılıp eski basış iletildi, son kareden bir kare süresinin %80'i sonra bırakıldı. Dokunma ve fareyle 20, 30, 60 ve 120 Hz zamanlamalarında arkadaki cevhere yanlış ilerleme yazılan deneme sayısı 800/800'den 0/800'e indi. Ayrı kontrolde kare süresinin %10'unda başlayıp %80'inde biten yeni basışın süresi iki sürümde de 800/800 doğruydu. Gecikme kontrollü üretildi, gerçek ağda görülme sıklığı ölçülmedi.
- Standart ve geniş maden testinde 22 ölçüm aynı kaldı. 6.000 başlangıçta ortak hedef yoktu. Yinelenen seri bir kez sayıldığında 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla toplam puanlar 3152, 3342, 2769, 3010 ve 2561, ilk puan medyanları 10,08–13,30 saniyeydi. Kazma, hareket, doku, su, ışık, ses, kısa performans ve beş haritada 12 oyunculu 15 yeniden bağlantı testi geçti.
- Yeniden bağlandıktan sonra başlatılıp bir sonraki normal oyun paketinin işlendiği kareye kadar bekletilen dokunma ve fare basışları da kabul edildi. İkisinde de kazı başlangıcı olayın zamanıyla eşleşti.
- **Durum** V2 tamamlandı. Fiziksel telefon, hücresel ağ, pil ve cihaz FPS'si doğrulanmadı. Sırada bağlantı kesintisi tur değişimiyle çakıştığında eski basışın yeni turda kazı başlatmadığını kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Tur değişirken yükleme ekranında başlayan basış

`b45a4ab` bağlantı koptuğunda basılı kazmayı durduruyor ve kesinti öncesindeki basışları eliyordu. Ancak bağlantı geldikten sonra hazırlık ekranında veya ilk görüntü çizilirken başlayan basış gecikmeli iletilirse yeni adada kazı başlıyordu. İstemci artık tur başladığında ve devam eden oyunun ilk görüntüsü hazır olduğunda basış zamanını bu sınırlarla karşılaştırıyor. Normal karelerde ve olağan konum paketlerinde sınır değişmiyor. Sunucu, puanlar ve kazma hızı değişmedi.

- İki oyunculu yerel odada misafirin bağlantısı kesilirken oda sahibi turu bitirip haritayı değiştirdi. Mobil Chromium'da önceki turdan kalan basış iki sürümde de iptal edildi. Yeniden bağlanınca ilk görüntüden önce başlayan dokunuş eski WebGL denemesinde blokta %37,5 ilerleme üretmişti. Yeni sürümde ilerleme sıfır kaldı ve ilk yeni basış çalıştı. Hazırlık ekranında dönen misafiri ve kesintisiz tur değişimini de kontrol ettik.
- Mobil Chromium'da kontrollü saatle aynı beş harita ve 20'şer tohum (194814 + k × 17891231) kullanıldı. Hazırlık ekranı ve doğrudan devam eden tura giriş, 20/30/60/120 Hz, dokunma ve fare ile beş cevher sınandı. Çizim maliyeti bu karşılaştırmadan çıkarıldı. Gecikmiş basışın madene ilerleme yazdığı deneme sayısı 1.600/1.600'den 0/1.600'e indi. Kare süresinin %10'unda başlayıp %80'inde biten geçerli basışlar iki sürümde de 1.600/1.600 doğru ölçüldü.
- `mobile.test.cjs` hazırlık ve ilk görüntü sırasındaki basışları ve ardından gelen geçerli basışı denetliyor. Chromium CPU ve WebGL, WebKit, kazma, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş maden testlerinde 22 ölçüm aynıydı. 6.000 başlangıçta ortak hedef yoktu. Yinelenen seri bir kez sayıldığında 1.040/1.040 bot puan aldı. Standart serinin harita başına puanları 3152, 3342, 2769, 3010 ve 2561, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2 tamamlandı. Fiziksel telefonda FPS, pil ve hücresel ağda gecikme sıklığı doğrulanmadı. Sıradaki kontrolde sekme arka plana alınıp geri geldiğinde gecikmiş basışın kazı başlatmadığını sına. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Sekmeye dönünce gecikmiş kazı basışı

`6b2af0a` odak kaybında basılı kazmayı durduruyordu. Ancak tarayıcının sonradan ilettiği eski bir dokunuş yeniden kazı başlatabiliyordu. Ayrıca gizli sekmede yeni basış kabul ediliyordu. İstemci artık kontrolleri sıfırlarken saati kaydediyor. Kazma ve diğer eylem düğmeleri ile oyun alanı, önceki basışları ve sayfa gizliyken iletilen basışları yok sayıyor. Dönüşte yeni bir bekleme süresi yok. Sunucu, kazma süresi ve puanlar değişmedi.

- Mobil Chromium'da ikinci sekmeye geçiş odak kaybı üretti. Tarayıcı sayfayı görünür bildirdiği için gizlenme ve dönüş olaylarını ayrıca taklit ettik. Geçişten önceki zaman damgasıyla dönüşte iletilen dokunuş iki eski sürüm denemesinde de yaklaşık %16,7 ilerleme üretmişti. Yeni sürümde ikisi de sıfır kaldı. İlk yeni basış çalıştı. Ayrı düğme testinde eski basışlar zıplamayı, blok yerleştirmeyi ve dinamiti tetiklemedi.
- Mobil Chromium'da beş haritada 20'şer tohum (194814 + k × 17891231), beş cevher, 20/30/60/120 Hz ve fare ile dokunma kullanıldı. Kontrollü saatle odak kaybından önce başlayan, gizliyken iletilen ve dönüşe kadar bekletilen basışlar ayrı ayrı sınandı. Üç durumda da hatalı ilerleme 800/800'den 0/800'e indi. Kare süresinin %10'unda başlayıp %80'inde biten yeni basışın süresi iki sürümde de 800/800 doğru ölçüldü.
- `mobile.test.cjs` eski sürümde üç durumu da yakaladı. Chromium CPU, WebGL ve WebKit testleri, kazma, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testi geçti. Standart ve geniş seride 22 ölçüm aynı kaldı. 6.000 başlangıçta ortak pusula hedefi yoktu. Yinelenen seri bir kez sayılınca 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2 tamamlandı. Fiziksel cihazda olay sıklığı, FPS, pil ve hücresel ağ doğrulanmadı. Sıradaki kontrolde rakip sekme gizliyken hedefi kazarsa dönüşteki ilk karede pusula ile kazı hedefinin güncelliğini sına. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Sekmeye dönüşte nişandaki madenin görüntüsü

`a0f01d1` sürümünde sekme gizliyken rakip beş uzak bölgede kazı yapıp nişandaki elması aldığında pusula ve etiket hemen altına geçiyordu. WebGL ilk karede hâlâ elması çiziyordu. İstemci artık ilk olarak kaldırılan hedefin bölgesini, ardından yeni hedefin bölgesini yeniliyor. Diğer bölgeler sırayla bekliyor. Oyun sırasında kare başına en çok üç bölge işleniyor ve ilkinden sonra 4 ms sınırı denetleniyor. Gizli sekmede gelen rakip hamleleri dünyayı güncelliyor, ses ve parçacık üretmiyor. Puanlar ve kazı kuralları değişmedi.

- Mobil Chromium WebGL'de beş haritanın her birinde 20 tohum (194814 + k × 17891231) ve beş cevher kullanıldı. Üretilen her dünyada taşın önündeki bir cevhere bakış yolu açıldı ve pusula o cevherle sınırlandı. Gizlilik durumu ile altı kazı aynı girdilerle taklit edildi. Dönüşte eski bölgenin çizim verisini tutan ilk kare sayısı 100/100'den 0/100'e, düşük kalitede biriken parçacık sayısı deneme başına 45'ten 0'a indi. İki sürümde de 100/100 kez nişan taşı gösterdi, pusula eski hedefi bıraktı ve bölge sayısı sınırı korundu.
- 640×360 sahnede nişan çevresindeki 20×20 pikselin ortalama RGB değeri ilk karede eski elmas renginden (124, 140, 135) altına (211, 178, 75) geçti. Kuyruk boşaldığında da aynı altın rengi ölçüldü. Ayrı bölgelere yerleştirilen elmas ve altınla da eşleşme sağlandı. `mobile.test.cjs` eski sürümde 36 yerine 60 köşe çizildiğini yakaladı. Arkada altın ya da boşluk varken yeni sürümde iki durum da geçti.
- Mobil Chromium CPU ve WebGL, WebKit, kazma, hareket, doku, su, ışık, ses, kısa performans ve 12 oyunculu 15 yeniden bağlantı testleri geçti. Standart ve geniş seride 22 ölçüm birebir eşleşti. 6.000 başlangıçta ortak pusula hedefi yoktu. Tekrarlanan seri bir kez sayıldığında 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Hareketli sahnede SwiftShader ile 444×216 çözünürlükte 21,3 FPS ölçüldü (tohum 354729555). Fiziksel telefonda 30/60 FPS, pil ve hücresel ağ doğrulanmadı. İlk bölge süre sınırını aşarsa komşu yüz sonraki kareye kalabilir. Sıradaki kontrolde bölge sınırında art arda kazı ve blok koyma sırasında bu gecikmeyi yavaş karelerde ölç. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Yavaş karede bölge sınırındaki kazı ve yerleştirme

`733a7bd` sürümünde elmas ile arkasındaki altın iki ayrı bölgeye denk geldiğinde ilk bölge 4 ms'yi tüketirse altının ön yüzü bir kare görünmüyordu. Aynı yere blok konduğunda da nişanda gökyüzü görünebiliyordu. Ayrıca oyuncunun kendi son darbesinde pusula altına geçerken nişan etiketi hâlâ elması gösteriyordu.

Bölge kuyruğu ve süre denetimi korundu. WebGL, sırası gelmeyen bölgedeki hedef bloğu aynı doku ve köşe gölgesi hesabıyla tek başına çiziyor. Son darbede hedef, çerçeve ve etiket hemen yenileniyor. Yeni hedefe kazı süresi aktarılmıyor. Sunucu, puanlar ve harita üretimi değişmedi.

- Mobil Chromium WebGL, 640×360, beş haritada 20'şer tohum (194814 + k × 17891231), beş cevher ve dört yatay bakış yönü kullanıldı. Üretilen sınır cevherinin önüne elmas kondu ve bakış yolu açıldı. 50 ms kare aralığı ve bölge başına 5 ms taklit edildi. Nişanın ortasındaki 20×20 pikselin ortalama RGB değeri ilk kare ile kuyruk boşalınca karşılaştırıldı. Üç birimden fazla fark olan kazı sayısı 100/100'den 0/100'e, yerleştirme sayısı 100/100'den 0/100'e indi. Yeni sürümde en büyük fark sıfırdı. İki sürümde de ilk karede yalnızca bir tam bölge yenilendi.
- Ayrı bir sahnede her karede sırayla kazı ve yerleştirme yapıldığında doğru görüntü sayısı 0/100'den 100/100'e çıktı. Geciken kare başına bir ek çizim yapıldı. En büyük geçici veri aktarımı 1.008 bayttı. 100 geçici WebGL tamponu oluşturuldu ve 100'ü de silindi.
- `lighting.test.cjs` eski sürümde boş yüzü, `mobile.test.cjs` son darbedeki gecikmiş etiketi yakaladı. Mobil Chromium CPU, WebGL, WebKit, hareket, kazma, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş serinin 22 ölçümü birebir aynı kaldı. 6.000 başlangıçta ortak pusula hedefi yoktu. Tekrarlı seri bir kez sayıldığında 1.040/1.040 bot puan aldı. Standart seri harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan verdi. İlk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. SwiftShader ile ayrı sunucularda aynı kamera hareketi ve tohumla (1467106182, 444×216) eski, yeni, yeni, eski sırasıyla ikişer 60 kare ölçüldü. Kazısız sahnede merkez piksel örnekleri eşleşti. Piksel okuma dahil ortalama süre eski sürümde 45,56 ms, yeni sürümde 45,73 ms oldu. Fark, tekrarlar arasındaki değişimden küçüktü. Eşzamanlı diğer testlerle çalışan otomatik kalite testi 17,3 FPS verdi. Fiziksel telefonda 30/60 FPS, pil ve hücresel ağ doğrulanmadı. Sıradaki kontrolde suyla dolan kazı deliğinin arkasındaki cevherin görünürlüğünü ve hedef etiketini karşılaştır. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Suyla dolan kazı deliğinde cevher ve çatlaklar

`f19671c` sürümünde suya komşu taş kırıldığında pusula ve etiket doğru cevhere geçiyordu. Fakat köpük, yansıma ve suyun kendi opaklığı birleşince WebGL bazen nişandaki madenin görüntüsünü tamamen kapatıyordu. İstemci artık mevcut hedef araması sırasında görüş çizgisinin sudan geçip geçmediğini de kaydediyor. Erişilebilir hedefin önünde su varsa nişan merkezinde suyun opaklığı en fazla %47 oluyor ve parlak yansımalar azalıyor. Bu etki merkezden uzaklaştıkça kayboluyor. Ek ışın, çizim veya doku örneği gerekmiyor. Kazma, su akışı ve puan kuralları değişmedi.

- Mobil Chromium 640×360 emülasyonunda beş haritada 20'şer tohum (194814 + k × 17891231) ve beş cevher kullanıldı. Üretilen cevhere yatay veya yukarıdan bakış yolu açıldı. Yanında su olan son taş kırıldı. Nişan çevresinde aynı blok taşken ve cevherken ölçülen RGB farkının kareli ortalaması (RMS), kuru sahnedeki farka bölündü. Suyun arkasında renk farkı sıfır olan örnekler 8/100'den 0/100'e indi. Korunan farkın medyanı %22,4'ten %53,0'a çıktı. Kuru ölçümler birebir aynı kaldı. İki sürümde de etiket ve pusula 100/100 doğruydu. CPU çiziminde başlangıç medyanı %52,9'du.
- `lighting.test.cjs` aynı tünelde dört dalga anını sınadı. Önceki Chromium WebGL sürümünde üçünde hem elmas hem çatlak farkı sıfırdı. Yeni sürümde Chromium ve WebKit'te her iki fark da kuru değerin %52,7–53,1'i aralığındaydı. Açık su yansıması korundu. `mobile.test.cjs` su dolarken hedefi, sunucu onayıyla su çekilirken devam eden kazıyı ve tek kazı isteğini denetliyor.
- Chromium CPU ve WebGL, WebKit, kazma, hareket, doku, su, ışık, ses, kısa performans ve 12 oyunculu 15 yeniden bağlantı testleri geçti. Standart ve geniş serilerde 22 ölçüm eşleşti. 6.000 başlangıçta ortak pusula hedefi yoktu. Tekrarlı seri bir kez sayıldığında 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. SwiftShader'da aynı su dolu tünel ve kamera hareketiyle eski, yeni, yeni, eski sırasıyla 60'ar kare ölçüldü. Piksel okuma dahil ortalama süre eski sürümde 26,91 ms, yeni sürümde 26,19 ms oldu. Fark tekrarlar arasındaki değişimden küçüktü. Fiziksel telefonda 30/60 FPS, pil tüketimi ve hücresel ağ doğrulanmadı. Sıradaki kontrolde su altında birden fazla su yüzeyi araya girdiğinde nişan ve çatlak görünürlüğünü ölç. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Aralıklı su katmanlarının ardındaki madenler

`a0f49c2` sürümünde her su yüzeyi ayrı ayrı %47'ye kadar opaktı. Nişanın önünde beş yüzey olduğunda, su altı sisi uygulanmadan önce bile rengin yalnızca %4,2'si kalabiliyordu. CPU çizimi de ilk su hücresinden sonraki hava boşluğunu opaklık hesabına katıyordu. İstemci artık mevcut nişan ışını boyunca çizilen su yüzeylerini sayıyor. WebGL, nişan merkezinde %53 geçirgenliği yüzeyler arasında paylaştırıyor. CPU çiziminde tek seferde uygulanan su katmanının opaklığı hedef blokta en fazla %47 oluyor. Su altı sisi, su akışı, kazma ve puan kuralları aynı kaldı.

- Mobil Chromium 640×360 emülasyonunda beş haritanın her birinde 20 tohum (194814 + k × 17891231) ve beş cevher denendi. Cevhere altı blok mesafede yatay tünel açıldı. Aralıklı üç su hücresi beş yüzey oluşturdu. Nişan çevresinde taş ile cevher, ardından sağlam ve %95 kazılmış cevher arasındaki RGB farkı (RMS) kuru sahneye oranlandı. Kamera su altındayken 50 örnekte WebGL medyanları sırasıyla %3,2 ve %3,3'ten %38,6 ve %39,1'e çıktı. Diğer 50 örnekte ikisi de %4,2'den %53'e çıktı. CPU'da iki ölçüm de su altından bakıldığında yaklaşık %12,5'ten, hava içinden bakıldığında %17'den %53'e yükseldi. Kuru ölçümler değişmedi. Her iki sürümde nişan ve pusula 100/100 eşleşti.
- Takımadalar'da aynı 20 tohumda haritanın ürettiği su hücreleri korunarak yalnızca görüş yolu açıldı. İki veya üç yüzeyin arkasında WebGL medyanı cevher için %24,0'dan %44,9'a, çatlaklar için %20,7'den %38,8'e çıktı. Bunlar kontrollü görüntü ölçümleri. Oynarken bu koşullarla karşılaşma sıklığı ölçülmedi.
- Önceki sürüm tek su sütununun iki yüzünde hem WebGL hem CPU görünürlük testini geçemedi. Yeni sürümde `lighting.test.cjs` ve `feedback.test.cjs` yatay ve dikey geçişleri, su içinden başlayan ışını, tamamen su dolu tüneli ve çatlakları doğruladı. Chromium WebGL, Chromium CPU ve WebKit mobil testleri geçti. CPU testinde ilk deneme oyun seçimi öncesinde zaman aşımına uğradı, tekrarı geçti. Hareket, doku, su, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- Standart ve geniş serilerin 22 ölçümü birebir eşleşti. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Aynı beş yüzeyli tünel ve kamera hareketiyle eski, yeni, yeni, eski sırası ve tersi denendi. Her sürüm ve çizim yolu için 4 × 60 karede ortalama süre, piksel okuması dahil SwiftShader'da 37,45 → 37,00 ms, CPU'da 2,71 → 2,55 ms oldu. Farklar tekrarlar arasındaki değişimden küçüktü. Bunlar yalnızca hedef yenileme ve çizim süreleri. Fiziksel telefonda 30/60 FPS, pil tüketimi ve hücresel ağ doğrulanmadı. Sıradaki kontrolde eğik bakışla su çizgisini geçerken nişan ve çatlak görünürlüğünü ölç. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Eğik bakışta su çizgisini geçiş

`a0c23ac` sürümünde WebGL su altı sisini, ışığı ve renk tonunu kameranın bulunduğu bloğun türüne göre bir anda değiştiriyordu. Dalga en fazla 0,903 blok yüksekliğine çıksa da kamera 1,0 yüksekliğine ulaşana kadar su altında görünüyordu. Ayrıca yüzey kameranın yakınına geldiğinde görüntüden bir anda siliniyordu. Açık suyun üstünde geçiş artık dalga yüksekliği aralığına göre yumuşuyor. Yaklaşan yüzeyin opaklığı çizim kesilmeden önce azalıyor. Su hücresinin üst boşluğundan aşağı bakarken ilk yüzey de geçirgenlik hesabına katılıyor. CPU çiziminde aynı sıçrama görülmedi. CPU, yüzme, su akışı, kazma ve puan kuralları değişmedi.

- Chromium mobil emülasyonunda 640×360 çözünürlükte beş haritada 20'şer tohum (194814 + k × 17891231) denendi. Kıyıda üretilen su ve cevher korundu, görüş yolu açıldı. Kamera aynı cevhere eğik bakarken 12,9999 ve 13,0001 yüksekliklerinde nişan çevresindeki pikseller karşılaştırıldı. Renk farkının (RGB RMS) medyanı sağlam cevherde 21,04'ten 3,01'e, %95 kazılmış cevherde 20,08'den 3,01'e indi. İki ölçüm de 100/100 örnekte iyileşti. Alt konumda cevher ile taş arasındaki farkın medyanı 19,23'ten 31,17'ye, çatlak farkı 12,82'den 22,71'e çıktı. Her iki sürümde nişan ve pusula 100/100 eşleşti.
- `lighting.test.cjs` kesintisiz ve hava boşluklu su içinde üç dalga anında aynı çatlak elması izledi. Eski sürümde başarısız olan test Chromium ve WebKit'te geçti. Chromium'da üst sınırdaki en büyük RGB RMS farkı 18,51 → 0,14 oldu. Su çizgisinde 0,01 blokluk adımlarla ölçülen ortalama renk kanallarındaki en büyük sıçrama 31,25 → 6,35 oldu. WebKit'te yeni değerler 0,27 ve 6,59'du. Chromium'da en yüksek grafik ayarında iki dalga anında üst sınır farkı 26,25–27,92'den 0,04–0,17'ye düştü.
- Beş haritada standart ve geniş serilerin 22 ölçümü önceki sürümle aynıydı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- Chromium CPU, Chromium WebGL ve WebKit mobil testleri geçti. Kazma, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri de geçti. SwiftShader'da aynı su çizgisini geçen kamera hareketiyle eski, yeni, yeni, eski sırası ve tersi denendi. Sürüm başına 4 × 60 karede hedef yenileme, çizim ve piksel okuma ortalaması 32,82 → 33,20 ms oldu. Artış tekrarlar arasındaki değişimden küçüktü.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefonda 30/60 FPS, pil tüketimi ve hücresel ağ doğrulanmadı. Sıradaki kontrolde yüzerken üçüncü kişi kamerasının kıyıdaki bir duvara yaklaşıp uzaklaşması sırasında pusula, nişan ve kazma hedefini karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Yüzerken üçüncü kişi kamerası ve kazma hedefi

`5fcdb48` sürümünde yüzücünün arkasındaki duvar kalkınca kamera geri çekilirken nişan yana kayıyordu. Pusula aynı madeni gösterse de devam eden kazı sıfırlanıyor ve ilk kazma isteği komşu taşa gidebiliyordu. Artık omuz kamerası göz hizasından 3,5 blok ilerideki noktaya bakıyor. Çizim ve hedef seçimi aynı doğrultuyu kullanıyor. Dar yerde kamera göz hizasına dönerken ışın mesafesi gerçek geri çekilme payına göre hesaplanıyor. Birinci kişi görünümü, sunucudaki erişim sınırı ve puan kuralları değişmedi.

- Mobil Chromium'da beş haritanın her birinde 20 tohumla (194814 + k × 17891231) üretilen cevherin önüne sulu bir koridor, yanına taş kondu. Dört yön, 3–5 blok mesafe ve saniyede 30/60/120 adım denendi. Kazıya başladıktan yaklaşık 150 ms sonra arkadaki duvar kaldırıldı. Yatay üçüncü kişi görünümünde ilk isteğin doğru cevhere gitme sayısı 0/100'den 100/100'e çıktı. Dikey görünüm ve birinci kişi her iki sürümde de 100/100 kaldı. Yeni sürümde her örneğin istek süresi birinci kişiyle eşleşti. Bu ölçüm istemci isteklerini sayıyor.
- Takımadalar'da aynı formülle 60 tohumda araziyi değiştirmeden, sudan birinci kişiyle görülen ve 1,5–6,2 blok uzaktaki pusula hedefleri seçildi. Kamera geri çekilirken 16 adım boyunca aynı cevheri nişanda tutan konum sayısı yatayda 495/1448, dikeyde 1175/1448 iken iki yönde de 1448/1448 oldu.
- `mobile.test.cjs` yatayda, dikeyde ve kazı sırasında ekran döndüğünde elmasa tek istek gittiğini denetliyor. `lighting.test.cjs` aynı sahneyi yüzücü açık ve kapalı çizdi. Kamera 1,8 blok gerideyken merkezdeki 10×10 alanda karakterin kapattığı piksel sayısı Chromium'da 100'den sıfıra indi. Yeni sürümde dört uzaklıkta da elmas nişanda kaldı ve en çok iki piksel değişti. WebKit'te aynı sonuç alındı.
- Beş haritanın standart ve geniş serilerindeki 22 ölçüm değişmedi. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- Chromium CPU, Chromium WebGL ve WebKit mobil testleri, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. SwiftShader'da 640×360 çözünürlükte aynı duvar hareketi sürüm başına 4 × 60 karede ölçüldü. Kamera, hedef, karakter, çizim ve piksel okuma ortalaması 28,61 → 28,16 ms oldu. Fark tekrarlar arasındaki değişimden küçüktü.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefonda 30/60 FPS, pil tüketimi ve hücresel ağ doğrulanmadı. Sıradaki kontrolde dar açıklıklarda dik açıyla yukarı veya aşağı bakarken kamera dönüşünü ve nişandaki bloğu karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları takip et. Yayınlama yapma.

### V2 sonrası kontrol — Dar açıklıklarda dik bakışla kazma

`9c24444` sürümünde üçüncü kişi kamerasıyla aşağı bakınca karakter ayak altındaki cevheri örtebiliyordu. Oyuncu yerinde dönerken omuzdan gelen ışın kısa süreliğine yan taşa kayınca kazı baştan başlıyordu. Kamera artık yukarı veya aşağı eğim 0,65 radyanı geçtiğinde göz hizasına yaklaşıyor ve 1,25 radyanda göze ulaşıyor. Duvar mesafesi ayrı hesaplanıyor. Yakın konumda kendi gövdesi yerine oyuncunun elindeki alet görünüyor. Yatay bakışa dönerken kullanıcının kamera seçimi korunuyor. Kazma süresi, puanlar, erişim ve sunucu değişmedi.

- Beş haritanın her birinde 20 tohum (194814 + k × 17891231) ile üretilen cevherler kullanıldı. Mobil Chromium'da tek duvar veya bir blok genişliğinde kuyu hazırlayıp −1,3 ve −1,569 radyan eğimde iki dönüş yönü denendi. 30/60/120 Hz'de 200 kazıda karakterin nişan merkezindeki 10×10 alanın en az yarısını kapattığı başlangıçlar 150'den sıfıra indi. 25 denemede görülen 333–350 ms ek gecikme kalktı. Her iki sürümde 200/200 ilk istek doğru cevhere gitti. Artık tüm istek süreleri aynı koşuldaki birinci kişiyle eşleşiyor.
- Aynı 100 haritada araziye dokunmadan, ayakta durulabilen ve birinci kişide 1,3 radyan eğimle tam dönüşün 64 yönünde aynı cevheri gören konumlar seçildi. Üçüncü kişide hedefin 64 yönde de korunduğu konum sayısı aşağı bakışta 961/1578 → 1578/1578, yukarı bakışta 274/299 → 299/299 oldu.
- `mobile.test.cjs` içindeki yeni kontrol duvar yanında dönerken elmas isteğinin üç hızda da tam 1,5 saniyede çıkmasını sınadı. `lighting.test.cjs` aşağı ve yukarı bakışta oyuncu ve kazma çiziminin nişanı kapatmadığını doğruladı. İkisi de eski sürümde hatayı yakaladı. Chromium CPU, Chromium WebGL ve WebKit mobil testleri, ışık, ses, kazma, darbe, hareket, doku, su, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- Standart ve geniş serilerdeki 22 ölçüm aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarsız 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- Dik bakışta ekranın tamamen dışında kalan bölgeler artık çizime gönderilmiyor. Kamera matrisinin dört yan düzlemine göre her bölgenin tüm yüksekliği ve yapraklar için 0,2 blok hareket payı hesaba katılıyor. Kontrol, 100 blok çizim mesafesinde tüm bölgeleri gönderen sürümle karşılaştırıldı. Beş haritada 640×360 ve 360×640 boyutlarında 100 karenin RGBA değerleri birebir aynıydı. Çizime giren bölge sayısı toplam 6.400'den 2.693'e indi.
- SwiftShader'da 640×360 çözünürlükte Yeşil Ada (194814) üzerinde duvar yanında aynı dönüş ve dik bakış hareketiyle sürüm başına 4 × 60 kare ölçüldü. Kamera, hedef, karakter, çizim ve tek piksel okuma süresi ilk denemede 64,76 → 77,43 ms oldu. Ekran dışı bölgeleri eledikten sonra eski ve son sürüm dönüşümlü tekrarlandı. Ortalamalar 69,13 → 63,21 ms oldu. Bu ölçüm fiziksel cihaz FPS değerini göstermiyor.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefonda 30/60 FPS, pil tüketimi ve hücresel ağ doğrulanmadı. Sıradaki kontrolde üçüncü kişide aynı kareye sığan çoklu kaydırmalarda kazma ilerlemesini, her hareketin ayrı kareye denk geldiği durumla karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları takip et. Yayınlama yapma.

### V2 sonrası kontrol — Üçüncü kişide iki kare arasındaki kısa kaydırmalar

`6cc388d` sürümünde iki çizim arasındaki dokunmalarda nişan yönü değişiyor, ışın hâlâ kameranın eski konumundan çıkıyordu. Parmağını kısa bir mesafe kaydırıp geri getiren oyuncu aynı madeni hedeflerken kazı ilerlemesini kaybedebiliyordu. Artık açı değişmişse o andaki omuz konumu ve duvar engeli çizimle aynı hesapla bulunuyor. Bu ölçüm ekrandaki kamerayı oynatmıyor ve geri çekilme süresini ilerletmiyor. Sunucu, erişim, kazma süresi ve puanlama değişmedi.

- Beş haritada 20'şer tohumla (194814 + k × 17891231) doğal arazide cevheri gören 3.438 konumdan sağa ve sola 14 ve 36 piksel, yukarı ve aşağı 17 piksel kaydırma denendi. Aynı açıda kamerayı zaman geçirmeden güncelleyince bulunan blokla 20.628 karşılaştırmada uyuşmazlık 7.771'den sıfıra indi. Cevherde kalan 16.021 hareketin 5.924'ünde hedef gereksiz yere kayboluyor, hedeften ayrılan 4.607 hareketin 72'sinde eski hedef korunuyordu. İki hata da giderildi.
- Mobil Chromium'da 844×390 ekranda aynı tohumlardan alınan cevherlerle kontrollü koridorlarda %80 ilerlemeden itibaren kazı isteğine kadar geçen süre ölçüldü. 30/60/120 Hz'de tek kareye sığan gidiş dönüş, arada kamera ve hedef güncellenen hareketle karşılaştırıldı. Üçüncü kişide 1.200 çiftin 900'ünde görülen gecikme sıfıra indi. Örneğin 60 Hz'de elmas için 14 piksellik kaydırmadan sonra kalan süre 1.517 ms'den beklenen 300 ms'ye düştü. Birinci kişide her iki sürümde de 1.200 çift eşleşti. Yeni sürümde mobil WebKit'te de 2.400 çiftin tamamı eşleşti. Bu testte dokunma olayları ve zamanlama denetlendi, sunucuya gidecek istek yakalandı.
- `feedback.test.cjs` içindeki yeni test eski sürümde hatayı yakaladı. Basılı tutma ve bırakıp tekrar basma sırasında açık alanda ilerleme korunuyor, mağara duvarı araya girdiğinde sıfırlanıyor. Chromium CPU, WebGL ve WebKit mobil testleri, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- Standart ve geniş serilerdeki 22 ölçüm aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarsız 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- Mobil Chromium'da sürümleri dönüşümlü çalıştırarak ısınma sonrası sürüm başına 16 × 10.000 çağrı ölçüldü. Normal kamera ve hedef hesabının medyanı 1,79 → 1,50 µs, kazı sırasında ara dokunmanınki 0,68 → 1,57 µs oldu. Ek hesap yalnız üçüncü kişide çizimden sonra açı değiştiğinde çalışıyor. Bu ölçüm yalnızca JavaScript süresini kapsıyor.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefonda 30/60 FPS, pil tüketimi ve hücresel ağ doğrulanmadı. Sıradaki kontrolde kazı sırasında kamera görünümünü değiştirip aynı karede parmağı bırakmanın hedefe ve süreye etkisini karşılaştır. Yalnız doğrulanmış eksikleri ve regresyonları takip et. Yayınlama yapma.

### V2 sonrası kontrol — Kazarken kamera görünümünü değiştirme

`9055fe4` sürümünde Kaz ve kamera düğmelerine iki parmakla dokunulduğunda Chromium her iki basış sırasını da algıladı, ancak kamera için `click` üretmedi. Görünüm değişikliği işlendiğinde de sonraki kareden önce parmağı bırakmak eski kamera konumuyla hedef ölçümüne yol açabiliyordu. Kamera artık diğer eylem düğmeleri gibi kendisine basan parmağı izliyor. Dışarı sürükleme veya iptal geçiş yapmıyor. Klavye kısayolu korunuyor. Geçiş anı kazı için kaydediliyor ve kamera zaman ilerletilmeden yeni konuma taşınıyor. Sunucu, kazma süreleri ve puanlar değişmedi.

- Beş haritada 20'şer tohumla (194814 + k × 17891231) doğal arazide 2–5 blok uzaklıktaki cevheri gören 3.504 konum incelendi. %80 ilerlemede kısa ara verip yeniden basma, görünümü değiştirme ve aynı karede bırakma denendi. Mobil Chromium'da üçüncü kişiden birinci kişiye geçerken aynı cevherde ilerleme kaybı 1.757/3.504 → 0/3.504 oldu. Ters yöndeki 3.504 geçişte de kayıp olmadı.
- Aynı tohumlardan beş cevher türüyle hazırlanan kontrollü sahnelerde iki görünüm aynı bloğu veya komşu blokları hedefledi. 844×390 ekranda 30/60/120 Hz için basılı tutma, bırakma ve yeniden basma hareketleri araya kare giren ve girmeyen çiftlerle karşılaştırıldı. Eski sürümde geçişi tetiklemek için `click` gönderildi. Kazı isteği 300 çiftte geç, hedef değişirken 560 çiftte erken çıkıyordu. 60 Hz elmas örneğinde kalan 317 ms yerine 1.517 ms gerekiyordu. Yeni sürümde düğmeye basıp bırakarak Chromium ve WebKit'te ayrı ayrı 3.600/3.600 çiftte ilerleme ve istek süreleri eşleşti. Bu ölçümde olay saatleri denetlendi ve istekler istemcide yakalandı.
- `feedback.test.cjs` eski sürümde hatayı yakaladı. `mobile.test.cjs` tek dokunuşu ve V kısayolunu, Chromium'da ayrıca iki parmağın her iki basış sırasını ve sürükleyerek iptali sınadı. Mobil Chromium CPU ve WebGL, WebKit, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- Standart ve geniş serilerin 22 ölçümü aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarsız 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- Mobil Chromium'da iki sürüm dönüşümlü çalıştırıldı. Isınma sonrası her sürümde 16 × 1.000 tekrarda kamera ve hedef hesabının medyanı 2,10 → 2,25 µs, düğme olayları ve görünüm geçişi dahil 9,90 → 27,85 µs oldu. Ek kamera hesabı yalnızca geçişte yapılıyor. Ölçüm çizim süresini içermiyor.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefonda 30/60 FPS, pil ve hücresel ağ doğrulanmadı. Sıradaki kontrolde kazı ve kamera düğmeleri basılıyken uygulamayı arka plana alıp geri dönünce eski dokunuşların etkisini sına. Yalnız doğrulanmış eksikleri ve regresyonları takip et. Yayınlama yapma.

### V2 sonrası kontrol — Arka plandan dönünce eski dokunuşların yeni kazıya etkisi

`98f0f63` sürümünde Kaz ve kamera düğmeleri basılıyken sekme gizlenince iki düğme de sıfırlandı. Ancak dönüşte tarayıcı aynı dokunma kimliğini yeniden kullandığında eski hareket veya bırakma olayı yeni kazıyı durdurabiliyor, kamerayı çevirebiliyor veya görünümü değiştirebiliyordu. Envanter seçimi ve klavye komutları da gecikmeli işlenebiliyordu. İstemci artık hareket, bırakma, iptal, kamera, envanter, fare tekerleği ve klavye olaylarında da görünürlüğü ve son sıfırlama zamanını denetliyor. Basılı kalmış bir tuşun tekrarı hareket başlatmıyor. Yeni basışa bekleme süresi eklenmedi. Sunucu, kazma süresi ve puanlama değişmedi.

- Chromium'da iki parmağın her iki basış sırası denendi. Görünürlük değişimi taklit edildi. Normal bırakışta yeniden kazma veya kamera değişimi olmadı. Gecikmiş olayları ve kimliklerin yeniden kullanımını kontrollü olarak canlandırdık. Bu sıranın gerçek telefonlarda ne sıklıkla oluştuğu bilinmiyor.
- Beş haritada 20'şer tohumdan (194814 + k × 17891231) sırayla elmas, kömür, altın, demir ve zümrüt seçildi. 844×390 mobil Chromium ve WebKit'te 30/60/120 Hz'de hedefin önünü açarak eski sürümle aynı girdiler denendi. Eski hareket, bırakma, iptal ve dokunma yakalamasının kaybı ayrı ayrı iletildi. Tarayıcı başına aynı kimlikle kesilen yeni kazı sayısı 1.200/1.200 → 0/1.200, istemsiz kamera geçişi 300 → 0 oldu. Farklı kimlikle 300 kontrol iki sürümde de geçti. Son sürümde 1.500/1.500 kazı isteği doğru cevhere beklenen karede çıktı. Bu denemelerde istekler istemcide yakalandı.
- `mobile.test.cjs` içindeki yeni kontrol önceki sürümde başarısız oldu. Güncel sürümde Chromium CPU ve WebGL, WebKit, kazma, hareket, darbe, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş serilerin 22 ölçümü aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarsız 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- Mobil Chromium'da üçüncü kişi görünümünde kazarken beş piksellik gidiş dönüşler ölçüldü. Sürümler dönüşümlü çalıştırıldı. Isınma sonrası sürüm başına 32 × 5.000 harekette olay başına medyan süre 3,05 → 2,65 µs oldu. Sonuçlar örtüşüyor. Ölçüm çizimi içermiyor.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel cihazda 30/60 FPS, pil tüketimi ve hücresel ağ doğrulanmadı. Sıradaki kontrolde elmasın kırılma onayı sekme gizliyken geldiğinde dönüşte puanın ve kazı geri bildiriminin tek kez işlendiğini sına. Yalnız doğrulanmış eksikleri ve regresyonları takip et. Yayınlama yapma.

### V2 sonrası kontrol — Sekme gizliyken onaylanan kazılar

`42bb533` sürümünde sekme gizliyken elmas onayı alındığında 12 puan kaydediliyordu. Bildirim ise 1,5 saniye sonra siliniyordu. İstemci artık dünyayı ve puanı hemen güncelliyor, arka planda onaylanan kişisel buluntuları tür başına sayıyor. İlk oynanabilir karede toplamı bir kez gösteriyor. Eski konumda parıltı veya ekran flaşı üretmiyor. Tur bittiğinde, ada veya oyuncu değiştiğinde bekleyen toplamı temizliyor. Sunucuya, kazma süresine ve puanlama kurallarına dokunulmadı.

- Mobil Chromium ve WebKit'te 844×390 ekranda beş haritanın her birinde 20 tohumla (194814 + k × 17891231) aynı elmas onayı ve tekrar paketleri denendi. Sekme görünürlüğü ve sunucu paketleri taklit edildi. Tarayıcı başına ilk görünür karede gösterilen bildirim 0/100 → 100/100 oldu. İki sürümde de 100/100 kazıda 12 puan göründü. Yeni sürümde tekrarlanan bildirim yoktu.
- Yerel sunucuda ayrı bir kazı isteğiyle 1,75 saniyelik arka plan süresi sınandı. Chromium WebGL'de gizliyken oluşan elmas parçacığı 26 → 0 oldu. Güncel Chromium ve WebKit'te dönüşte +12 etiketi, ses ve titreşim çağrıları birer kez kaydedildi. Chromium'da ayrıca tur sonu, süre sınırı, oyuncu değişimi, ayarlar, eşitleme, ilk kareden önce ikinci ödül ve değişen dinamit stoğu denendi.
- `feedback.test.cjs` ve `mobile.test.cjs` içindeki yeni kontroller eski sürümde hatayı yakaladı. Güncel Chromium CPU ve WebGL, WebKit, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş test çıktıları birebir aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel cihazda sekme askıya alma, titreşim, duyulan ses, FPS, pil ve hücresel ağ doğrulanmadı. Sıradaki kontrolde sekme gizliyken bağlantı da koparsa yeniden katılımda kişisel ödülün kaybolup kaybolmadığını veya yinelenip yinelenmediğini sına. Yalnız doğrulanmış eksikleri ve regresyonları takip et. Yayınlama yapma.

### V2 sonrası kontrol — Bağlantı döndüğünde puan ve ada eşitlemesi

`974fbac` sürümünde sekme gizliyken bağlantı kopup oyuncu eksik bloklar gelmeden dönerse +12 etiketi elmas hâlâ yerindeyken çıkıyordu. Eşitleme 1,5 saniyeyi aşınca oyuncu tekrar kazabildiğinde etiket kaybolmuştu. İstemci artık puanı geldiğinde işliyor ve ada güncellemeleri tamamlanana kadar kişisel buluntuları biriktiriyor. İlk oynanabilir karede toplamı bir kez gösteriyor. Sunucu ve puanlama değişmedi.

- Beş haritada 20'şer sabit tohumla (194814 + k × 17891231) mobil Chromium ve WebKit'te 844×390 ekranda aynı onaylar denendi. Eksik blok paketi ve iki parçalı eşitleme ayrı ayrı canlandırıldı. Her tarayıcıda erken bildirim 200/200 → 0/200, ilk oynanabilir karede yeni bildirim 0/200 → 200/200 oldu. İki sürümde de 200/200 kazıda 12 puan işlendi. Yinelenen paketler ek bildirim üretmedi. Normal oyun ve sekme gizliyken tamamlanan bağlantı için 200/200 kontrol de geçti.
- Yerel sunucuda kazı isteğinden sonra sekme gizlendi, ilk onay düşürüldü ve oyun soketi kapatıldı. Yeniden katılımda blok verisi 1,8 saniye geciktirildi. Önceki Chromium CPU ve WebGL'de bildirim erken silindi. Güncel Chromium CPU, WebGL ve WebKit'te +12 etiketi, ses ve titreşim çağrıları elmas kaldırıldıktan sonra birer kez geldi. Sekme gizliliği ve paket gecikmesi testte canlandırıldı.
- `mobile.test.cjs` içindeki yeni kontrol eski sürümde hatayı yakaladı. Üç mobil tarayıcı yapılandırması, kazma, darbe, hareket, su, doku, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Chromium CPU ilk çalıştırmada oyun seçimine ulaşmadan zaman aşımına uğradı. Aynı test kod değişmeden tekrarında geçti.
- Standart ve geniş serilerin çıktıları birebir eşleşti. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita sırasıyla 3152, 3342, 2769, 3010 ve 2561 puan toplandı. İlk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefonda sekme askıya alma, titreşim, ses, FPS, pil ve hücresel ağ doğrulanmadı. Sıradaki kontrolde yeniden katılım sırasında zincir patlamaları olay geçmişini aşarsa kişisel ödül toplamını ve sandıktan gelen dinamit bilgisini denetle. Yalnız doğrulanmış eksikleri ve regresyonları takip et. Yayınlama yapma.

### V2 sonrası kontrol — Zincir patlamasında sandık ve kazma yükseltmesi

`7a1b815` sürümünde iki dinamit art arda patlayıp aynı güncellemede sandık ve kazma yükseltmesi kazandırdığında yükseltme mesajı dinamit bilgisini gizliyordu. Sandık en değerli buluntuysa aynı ses iki kez tetikleniyordu. İstemci iki bilgiyi tek mesajda gösteriyor ve sandık sesini bir kez çalıyor. Tam geçmişte eklenen miktarı veya dolu çantayı, eksik geçmişte ve bekletilen bildirimde güncel stoku gösteriyor. Sunucu, envanter ve puanlama kuralları değişmedi.

- Beş haritada 20'şer aynı tohumla (194814 + k × 17891231) sunucunun ada üretimi ve zamanlayıcıları kullanılarak sandıkla birlikte demir veya elmas kazma kazandıran 100 zincir denendi. Bağlantısı kesilen oyuncu dönmeden rakip 36 kömür kazdı. Son 30 olayda sandık kalmadı. İki sürümde de kişisel puan farkı 100/100 doğruydu. Harita sırasıyla 398, 442, 542, 568 ve 402 puan kazanıldı. Dinamit bilgisinin gösterimi 0/100 → 100/100, çift sandık sesi çağrısı 34/100 → 0/100 oldu.
- Tam, eksik ve eşitleme sonrasına ertelenmiş olaylar yedi ekran boyutunda mobil Chromium ve WebKit'te tekrarlandı. Tarayıcı başına 2.100/2.100 gösterimde puan, kazma ve dinamit bilgisi doğruydu. Puan etiketinin mesajla çakışması, yatay taşma veya tekrarlanan paketle ikinci bildirim görülmedi.
- İki oyunculu yerel odada beş haritada da ilk oyuncunun soketi patlamadan önce kapatıldı. Rakip 33 kömür kazdıktan sonra yeniden katılımda skorlar eşleşti. Ödül farkları 11, 17, 39, 17 ve 7 puandı. Beşinde de doğru kazma ve kalan iki dinamit tek mesajda gösterildi.
- `feedback.test.cjs` içindeki yeni test eski sürümde hatayı yakaladı. Chromium CPU ve WebGL, WebKit, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş test çıktıları aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita toplamları 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Ses çağrıları ölçüldü. Fiziksel telefonda duyulan ses, FPS, pil ve hücresel ağ doğrulanmadı. Sırada zincirin iki halkası ayrı paketlerde geldiğinde kazma ve sandık bildirimlerinin okunabilirliğini kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Ayrı paketlerde gelen zincir patlamaları

`bb59188` sürümünde ikinci patlama 220 ms sonra gelince ilk mesaj kayboluyordu. İstemci artık aynı 450 ms içinde gruplanan puanlarla birlikte kazma yükseltmesini ve sandıklardan eklenen toplam dinamiti de saklıyor. Bir sandığın kazancı bilinmiyorsa güncel stoku gösteriyor. İkinci mesajda iki bilgi 3,6 saniye için birlikte gösteriliyor. Önceki yükseltmenin sesi tekrarlanmıyor. Puanlama, envanter ve sunucu değişmedi.

- Beş haritada 20'şer aynı tohumla (194814 + k × 17891231) her zincir iki sırada da çalıştırıldı. Sunucu zamanlayıcıları denetimli saatle ilerletildi. İkinci paketten sonra iki bilginin de görünmesi 0/200 → 200/200 oldu. İki sürümde de 200/200 puan farkı doğruydu. Her sıra için harita toplamları 392, 438, 483, 528 ve 368 puandı. Ses çağrıları iki sırada toplam 600 kaldı.
- Aynı paketler mobil Chromium ve WebKit emülasyonunda yedi ekran boyutunda tekrarlandı. İki bilginin birlikte göründüğü örnek sayısı tarayıcı başına 0/1.400 → 1.400/1.400 oldu. Yatay taşma, puan etiketiyle örtüşme ve yinelenen pakette yeni bildirim görülmedi. İki oyunculu yerel odada gerçek zamanlı ayrı paketlerde beş haritada da skorlar eşleşti. Kazançlar 21, 17, 21, 17 ve 7 puandı.
- `feedback.test.cjs` eski sürümde kaybolan mesajı yakaladı. İki sıra, eksik geçmiş, rakip sandığı, üçüncü kazanç ve 451 ms sonra yeni grup testleri geçti. Chromium CPU ve WebGL, WebKit, kazma, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- Standart ve geniş kazma testlerinin çıktıları değişmedi. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita toplamları 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefonda ses, titreşim, FPS, pil ve hücresel ağ doğrulanmadı. Sırada son 30 saniye uyarısıyla aynı anda gelen kazı bildirimlerini kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Son 30 saniyede kazı bildirimleri

`40690db` sürümünde son 30 saniye uyarısı ve kazı ödülleri aynı metin alanına yazılıyordu. Ödül önce gelirse kazma ve dinamit bilgisi siliniyor, diğer sırada süre uyarısı kayboluyordu. Normal geri sayım ve puanlar doğruydu. Artık sayaç 30–27 saniye arasında sarı zeminle vurgulanıyor. İpucu alanı boşsa mevcut süre mesajı da gösteriliyor. Etkin bildirimin zamanlayıcısı, oyun süresi, puanlama ve sunucu değişmedi.

- Beş haritada aynı 20'şer tohumla (194814 + k × 17891231) sunucuya sandık, kazma yükseltmesi ve ikisini birlikte içeren kazılar yaptırıldı. Denetimli saatte harita başına 205 puanlık ödül paketi serisi mobil Chromium ve WebKit'te yedi ekran boyutunda tekrarlandı. Ödülün önce geldiği 1.400 gösterimde ödül metni eskiden siliniyordu. Uyarının önce geldiği veya ödülün eşitlemeye kadar beklediği 2.800 gösterimde süre mesajı kayboluyordu.
- Yeni sürümde 4.200/4.200 gösterimde ödül metni ve vurgulu sayaç birlikte kaldı. İki sürümde de puanlar doğruydu ve paket tekrarı ikinci ödül oluşturmadı. Yatay taşma veya puan etiketiyle örtüşme görülmedi. 320×480, 480×270 ve 844×390 ekran görüntüleri incelendi. Dinamitten uzaklaşma ipucu kendi süresinde kapandı. Vurgu 26 saniyede bitti. Son 10 saniyede aynı saniye için tek ses çağrısı yapıldı.
- `mobile.test.cjs` eski sürümde kaybolan ödülü yakaladı. Yeni sürümde Chromium CPU ve WebGL, WebKit, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş serilerde çıktılar birebir aynıydı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita toplamları 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefonda ses, titreşim, FPS, pil ve hücresel ağ doğrulanmadı. Sırada tur sonuna yakın bağlantı geri geldiğinde süre, kazı puanı ve sonuç ekranının tutarlılığını kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Bağlantı döndüğünde kaybolan tur sonucu

`82e9acf` sürümünde son kazı sunucuda puan aldı. Tur sonu mesajı ve ilk eşitleme yanıtı kaybolunca açık sekme başka sonuç istemedi. Ağa dönen istemci de ilk güncel paketi beklediği için yeniden deneyemedi. İkisinde de sayaç sıfırda kaldı. Artık istemci tur bittiğinde 1,5 saniye bekliyor, ağa veya sekmeye dönüşte ise hemen sonuç istiyor. Yanıt gelmezse 1,5 saniye sonra bir kez daha deniyor. Puanları sunucudan alıyor. Süre, kazı ve puanlama kuralları değişmedi.

- Denetimli saatte beş haritada 20'şer aynı tohumla (194814 + k × 17891231) son milisaniyede kömür, demir, altın, zümrüt veya elmas kazıldı. Harita başına 104 puan korundu. Sunucunun ürettiği paketler mobil Chromium ve WebKit'te tekrarlandı. İki ardışık kayıpta hem açık sekmede hem bağlantı dönüşünde tarayıcı ve senaryo başına doğru kişisel sonuç ve tablo satırı 0/100 → 100/100 oldu. Kayıpsız ve tek kayıplı deneyler 100/100 kaldı. Yanıt geldikten sonra ek istek yoktu. Tüm yanıtlar engellendiğinde istemci iki istekten sonra durdu.
- Yerel mobil Chromium'da üçer dakikalık iki turda son 1,5 saniyede bir elmas kazıldı. Ağ olayları tarayıcıda taklit edildi, ilk sonuç ve dönüşteki ilk yanıt WebSocket üzerinden düşürüldü. Eski sürüm 7,36 saniye sonra hâlâ sıfır puanla bekliyordu. Yeni sürümde yanıt 1,80 saniyede geldi. Dönüşten 2,29 saniye sonra sonuç özetinde ve kişisel satırda 12 puan göründü. Bunlar tekil ölçümlerdir.
- `mobile.test.cjs` eski sürümde eksik ikinci isteği yakaladı. Yeni sürümde Chromium CPU ve WebGL, WebKit, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş serilerin çıktıları aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita toplamları 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel cihaz, hücresel ağ, pil ve cihaz FPS'i doğrulanmadı. Sırada sonuç bekleyen misafirin yeni adaya geçişinde sürenin ve puanın sıfırlandığını kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Yeni turun ilk puanı ve süresi

`0ef9773` sürümünde sonuç bekleyen misafir yeni adayı hazırlıkta yüklediyse ilk oyun paketi göstergeleri yenilemiyordu. Hızlı geçişte önceki turun 12 puanı ve `0:00` sayacı bir sonraki yenilemeye kadar kalabiliyordu. Ayrıca istemcinin saat tahmini başlangıcın birkaç milisaniye gerisindeyken yuvarlama fazladan bir saniye gösteriyordu. Artık ilk oyun paketi panel açılmadan göstergeleri güncelliyor ve normal yenileme aralığını yeniden başlatıyor. Sayaç en erken sunucudaki başlangıç anından hesaplanıyor. Sunucu, tur süresi ve puan kuralları değişmedi.

- Beş haritada 20'şer tohumla (194814 + k × 17891231, yeni ada için +11) 3, 5 ve 8 dakikalık turların sunucu paketlerini mobil Chromium ve WebKit'te tekrarladık. Her tarayıcıda hızlı geçiş, menüde bekleme, doğrudan dönüş ve 3,1 saniye gecikme senaryolarının her birinde ilk pakette doğru sayaç, puan, buluntu, kazma ve sıralama 0/100 → 100/100 oldu. Hızlı geçişte eski puan 100/100 → 0/100, saat 24 ms gerideyken ilk yenilemede fazladan saniye 100/100 → 0/100 oldu. Gecikmeli paket geçen süreyi düşürdü. Eski tur için ek istek çıkmadı. Beş maden türünden kazanılan toplam her haritada 104 puanda kaldı.
- Yerel odalarda iki tarayıcıda toplam 10 tek oyunculu başlangıç ve 10 misafir geçişi ölçüldü. Misafire sonuç ve ilk eşitleme yanıtı iletilmedi. İlk oyun paketinden hemen sonra doğru süre ve puan 0/20 → 20/20 oldu. Bir sonraki animasyon karesinde süreyi bir saniye uzun gösteren başlangıçlar 13/20 → 0/20 oldu. Yeni elmas kazısı her denemede 12 puan getirdi.
- `mobile.test.cjs` eski sürümde kalan puanı ve sayacı yakaladı. Düzeltilen sürümde Chromium CPU ve WebGL, WebKit, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş serilerin çıktıları önceki sürümle birebir aynıydı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita toplamları 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefon, hücresel ağ, pil ve cihaz FPS'i doğrulanmadı. Sırada tur değişirken basılı kalan kazma düğmesinin yeni adada istemsiz kazıya yol açıp açmadığını kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Süre dolduğunda basılı kalan kontroller

`01e1d01` sürümünde basılı kazma yeni adada kendiliğinden kazı başlatmadı. Ancak sonuç paketi geciktiğinde sayaç `0:00` gösterirken kazma düğmesi ve yürüyüş kolu basılı kaldı. Eski kaydırma kamerayı çevirmeye devam etti. Artık sayaç sıfıra indiğinde istemci basılı kontrolleri bir kez bırakıyor ve pusulayı gizliyor. Yarım saniyeyi geçen gecikmelerde “Sonuçlar bekleniyor…” yazıyor. Sonuç veya hazırlık ekranı açıldığı anda yazı kalkıyor. Sunucu, sonuç isteği sayısı, kazı süresi ve puanlama değişmedi.

- Beş haritada 20'şer tohumla (194814 + k × 17891231, yeni ada için +11) ve 3, 5, 8 dakikalık turlarla sunucu paketleri mobil Chromium ve WebKit'te tekrarlandı. Sonuç gelmeden hazırlığa veya doğrudan oyuna geçilen denemelerde sayaç sıfırlandıktan sonra basılı kalan kontroller ve devam eden kamera hareketi tarayıcı başına 200/200 → 0/200 oldu. Zamanında gelen sonuçlarda sorun iki sürümde de 0/100 kaldı. Üç senaryoda da yeni adada istemsiz kazı yoktu, yeni basış 300/300 çalıştı. Son milisaniyede beş maden türünden kazanılan harita başına 104 puan korundu.
- Yerel odada Chromium'un dokunma sürücüsüyle üç parmak basılı tutuldu. Oda sahibi turu bitirdi, istemci sayacı sıfıra getirildi ve ilk iki sonuç paketi atlandı. 124 piksellik kaydırma eski CPU denemesinde kamerayı 0,692 radyan çevirdi. Düzeltmeden sonra CPU ve WebGL'de dönüş sıfırdı. İkisinde de sonuç satırında 12 puan, yeni adada sıfır puan ve etkin pusula görüldü.
- `mobile.test.cjs` önceki sürümde hatayı yakaladı. Yeni sürümde mobil Chromium CPU ve WebGL, WebKit, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş kazı serileri birebir aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita toplamları 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefon, hücresel ağ, pil ve cihaz FPS'i doğrulanmadı. Sırada ayarlar açıkken tur bittiğinde geciken sonuçların ve yeni ada ekranının erişilebilirliğini kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Ayarlar açıkken geciken sonuçlar

`695ce7a` sürümünde süre dolunca ayarlarda “Tur devam ediyor.” yazısı kalıyordu. Sonuç bekleme bildirimi de ayarların üstünü kapatıyordu. Oyun içindeki ayarlar artık tur, eşitleme ve bağlantı durumunu sabit başlıkta tek yerde gösteriyor. Süre bittiğinde başlık hemen değişiyor. Ayarlar kapalıyken kısa gecikmelerde bildirim gösterilmemesi için mevcut yarım saniyelik eşik korunuyor. Durum değişirken ayarlar yeniden oluşturulmuyor. Sunucu, kazma, puanlama ve sonuç istekleri değişmedi.

- 320×480 ile 912×412 arasındaki yedi ekran boyutunda kaydırma alanının başı ve sonu mobil Chromium CPU ve WebKit'te kontrol edildi. Süre dolduktan 800 ms sonra bildirimin ayar satırları veya düğmelerle çakışması 22/28 → 0/28 oldu. Eski tur yazısının menüde kalması 28/28 → 0/28 oldu. Kapat düğmesi erişilebilir kaldı ve kaydırma konumu korundu.
- Beş haritada 20'şer tohumla (194814 + k × 17891231, yeni ada için +11) 3, 5 ve 8 dakikalık turların sunucu paketleri aynı girdilerle tekrarlandı. Her tarayıcıda sonuç gecikince veya tamamen kaçırılınca doğru bekleme yazısı başlıkta 0/200 → 200/200 oldu. Zamanında ve gecikmeli gelen sonuçlarda kişisel puan 200/200 doğruydu. Son milisaniyede beş maden türünden harita başına 104 puan alındı. Üç senaryoda da yeni ada, sıfır puan, pusula ve sonraki 12 puanlık elmas 300/300 doğrulandı.
- Yerel odada iki tarayıcıda da 320×480 ekranda ayarlar kaydırıldı. Tur bitirilip istemci sayacı sıfıra getirildi ve ilk iki sonuç paketi atlandı. Sonuçta 12 puan görüldü. “Yeni ada” ve “Oyna” ile yeni tur başladı. `mobile.test.cjs` eski sürümde hatayı yakaladı. Yeni sürümde Chromium CPU ve WebGL, WebKit, kazma, darbe, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Önceki sürümle birebir aynı standart ve geniş serilerde 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride harita toplamları 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefon, hücresel ağ, cihaz FPS'i ve pil tüketimi doğrulanmadı. Sırada ayarları kapatırken bekleyen bir maden kazısının onayı gelirse puan, bildirim ve pusulanın tutarlılığını kontrol et. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Ayarlarda onaylanan kazı

`ce70686` sürümünde ayarlar açıkken onaylanan kazının bildirimi panelin altında başlıyor ve 1,5 saniye sonra kayboluyordu. İstemci artık puanı ve blok değişikliklerini hemen işliyor. Biriken buluntuların özetini, sesini ve etkinse titreşimi oyuna dönülen ilk kareye saklıyor. Sunucu, puanlama ve pusula kuralları değişmedi.

- Beş haritada 20'şer tohumla (194814 + k × 17891231) ilk pusula hedefinin kazı paketleri mobil Chromium CPU ve WebKit'te tekrarlandı. Bildirimin süresinin dolması taklit edildiğinde her tarayıcıda dönüşte görünen doğru bildirim sayısı 0/100 → 100/100 oldu. Kapatmanın hemen ardından gelen onaylarda iki sürümde de 100/100 bildirim görüldü. Puan ve yeni hedef her iki durumda da doğruydu. Harita başına 23, 63, 48, 47 ve 44 puan kazanıldı. Yeni sürümde tekrarlanan paket ikinci bildirim üretmedi ve ayarlardayken tur biterse 100/100 denemede bekleyen bildirim temizlendi.
- Yerel odada 844×390 ekranla gerçek elmas onayı ayarlar açılana kadar bekletildi. Chromium CPU, WebGL ve WebKit'te 1,82 saniye sonra ayarlar kapatıldığında artık “+12 💎 Elmas!” görüldü. Ses ve titreşim birer kez çağrıldı. Eski sürümde hatayı yakalayan `feedback.test.cjs` ve `mobile.test.cjs` ile kazma, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- Standart ve geniş kazma testlerinin çıktıları değişmedi. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart seride toplamlar 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefon, gerçek ses ve titreşim, hücresel ağ, cihaz FPS'i ve pil tüketimi doğrulanmadı. Sıradaki kontrolde ayarlar açıkken bağlantı kesilip zincirleme patlamanın ödülleri birden fazla pakette geldiğinde bildirim ve dinamit stokunu karşılaştır. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — İki patlama arasında ayarlardan dönüş

`e5f9687` sürümünde kopan bağlantı ayarlar açıkken geri geldiğinde ilk patlama ödülü bekliyordu. Ayarları ikinci patlamadan önce kapatmak ilk bildirimi gösterip grubu siliyordu. Örneğin 21 puanlık zincirin sonunda ekranda yalnızca +16 kalıyor, dinamit bilgisi kayboluyordu. İstemci artık ilk onaydan itibaren aynı 450 ms içinde gelen ödülleri birleştiriyor. Ertelenen sandık için güncel dinamit stokunu koruyor. Sunucu, envanter, puanlama ve kazı kuralları değişmedi.

- Beş haritada 20'şer tohumla (194814 + k × 17891231) iki oyunculu sunucu benzetiminde sandık ve kazma yükseltmesi iki sırada da kazanıldı. İlk patlama sırasında bağlantı kesikti. Yeniden katılım paketinden 100 ms sonra ayarlar kapatıldı, ikinci patlama 220 ms'de geldi. Aynı paketleri mobil Chromium CPU ve WebKit'te tekrarladık. Her tarayıcıda doğru toplamla birlikte iki bilgiyi de gösteren zincir sayısı 0/200 → 200/200 oldu. Ayarlar ilk paketten önce veya ikinci paketten sonra kapatıldığında iki sürümde de 400/400 doğruydu. Puan, stok, pusula ve patlayan bloklar 600/600 doğru kaldı. Tekrarlanan paket yeni bildirim üretmedi. Her sıra için harita kazançları 400, 463, 474, 490 ve 368 puandı.
- Yerel odada beş haritada da ikinci oyuncunun soketi kapatıldı ve ilk patlama sonrası yeniden bağlandı. Gerçek patlamalar 219–222 ms aralıklıydı. Oyuncuların skor tabloları eşleşti. Kazançlar 7, 7, 48, 48 ve 17 puandı. Bu paketleri iki tarayıcıda yeniden oynatınca doğru özet her birinde 0/5 → 5/5 oldu.
- `feedback.test.cjs` eski sürümde hatayı yakaladı. İki sıra, değişen stok, ses ve 451 ms'de ayrı ödül kontrolleri geçti. Mobil Chromium CPU ve WebGL, WebKit, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş kazma çıktıları değişmedi. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart toplamlar 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefon, hücresel ağ, gerçek ses ve titreşim, cihaz FPS'i ve pil tüketimi doğrulanmadı. Sıradaki kontrolde zincirin ilk ödülü ekranda görünürken ayarlar açılıp ikinci ödül beklemeye geçerse puan ve stok özetini sına. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — İki patlama arasında ayarları açma

`7bae09e` sürümünde ilk patlamanın ödülü görünürken ayarlar açılırsa ikinci patlama ilk özeti siliyordu. Örneğin 21 puanlık zincirde dönüşte yalnızca +16 görünüyordu. İstemci artık aynı oyuncunun hem sunucuda hem istemcide 450 ms içinde gerçekleşen patlama ödüllerini dönüşte birlikte gösteriyor. İlk bildirimdeki kazma yükseltmesini ve güncel dinamit stokunu koruyor. Yalnızca bekleyen ödülün sesi ve titreşimi tetikleniyor. Sunucu, puanlama ve stok kuralları değişmedi.

- Beş haritada 20'şer tohumla (194814 + k × 17891231) sandık ve kazma yükseltmesi iki sırada da kazanıldı. Mobil Chromium CPU ve WebKit'te aynı sunucu paketleri denetimli saatle oynatıldı. İlk patlamadan 100 ms sonra ayarlar açıldı. İkinci patlama 220 ms'de gerçekleşti. Dönüşte doğru toplam, kazma ve dinamit bilgisinin birlikte görünmesi her tarayıcıda 0/200 → 200/200 oldu. Ayarları arada kapatma ve kesintisiz oyun denemeleri iki sürümde de 400/400 geçti. Her tarayıcıda 600/600 puan, stok, pusula ve patlayan blok kontrolü geçti. Ses ve titreşim çağrıları aynı kaldı. Tekrarlanan paket yeni bildirim üretmedi. Her sıra için harita kazançları 400, 463, 474, 490 ve 368 puandı.
- Gerçek zamanlı yerel odalarda ilk bildirimden sonra ayarlar açıldı ve ikinci patlamadan 1,8 saniye sonra kapatıldı. Ayrı tohumlarda eski Chromium istemcisi 17 puanın 12'sini gösterdi. Güncel Chromium +9 ve WebKit +33 gösterdi. İkisi de sunucudaki puan farkı ve iki dinamitlik stokla eşleşti.
- `feedback.test.cjs` eski sürümde +7 yerine +2 gösterildiğini yakaladı. Yeni sürümde geç paket, ters sıra, rakip, normal kazı ve ses tekrarı kontrolleri geçti. Mobil Chromium CPU ve WebGL, WebKit, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Standart ve geniş kazma çıktıları birebir aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart toplamlar 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefon, hücresel ağ, gerçek ses ve titreşim, cihaz FPS'i ve pil tüketimi doğrulanmadı. Sıradaki kontrolde aynı anda iki oyuncu dinamit kullandığında son 30 olayın dışına taşan ödülleri ve kişisel stokları karşılaştır. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Eşzamanlı patlamalarda kişisel elmas bildirimi

`275e330` sürümünde aynı pakette her buluntu ve yakın patlama yeni bir titreşim başlatarak önceki deseni kesiyordu. Son 30 olaydan çıkan elmasın parlaması da kayboluyordu. İstemci artık paket başına tek desen seçiyor. Kişisel elmas önce geliyor, onu yakın patlama ve diğer buluntular izliyor. Geçmiş eksikse elmas parlaması ve titreşimi kişisel sayaç farkından geliyor. Konuma bağlı parçacıklar yalnızca görülen olaylarda üretiliyor. Sunucu, puan, stok ve patlama fiziği değişmedi.

- Beş haritada 20'şer tohumla (194814 + k × 17891231) iki oyuncu aynı anda dinamit kullandı. İlk deneyde iki yoğun maden bölgesini seçtik. İkincisinde bir patlamayı sandık yakınına taşıdık. İkisini de ters sırayla tekrarladık. 800 kişisel görünümün 664'ünde geçmiş eksikti. Patlama alanındaki bloklardan hesaplanan puan, kişisel sayaç ve dinamit stoku 800/800 eşleşti. Tek patlama sırası için iki deneyin harita toplamları 3851, 4336, 4075, 4700 ve 3505 puandı.
- Aynı paketler 844×390 mobil Chromium CPU ve WebKit'te yeniden oynatıldı. Her tarayıcıda son titreşim deseni 296 elmas kazanımı için yakında 0 → 296, uzakta 28 → 296 kez doğruydu. Uzakta elmas parlaması 253 → 296 oldu. Yakındaki titreşim çağrıları 11.627 → 800, uzaktakiler 10.553 → 800 oldu. Puan ve stok 800/800, sandık ipucu 212/212 doğru kaldı. Tekrar paketlerinde ikinci bildirim yoktu. Uzakta azaltılmış hareket ve sıfır titreşim ayarında parlama veya titreşim çağrısı olmadı.
- Aynı paketlerle istemci benzetiminde ayarlar açıkken titreşim veren görünüm sayısı 800 → 0 oldu. Dönüşte 800/800 ödül grubu için tek çağrı yapıldı. Eksik geçmişe rağmen 296 elmas deseninin tamamı korundu.
- Eski istemcide `feedback.test.cjs` tek elmas deseni yerine üç çağrı yakaladı. Yeni testler ters sırayı, geçmişten düşen elması, 12 eşzamanlı patlamayı, 449 ve 450 ms sınırlarını ve tekrarı kapsıyor. Standart ve geniş kazma çıktıları önceki sürümle birebir aynı kaldı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart harita toplamları 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi.
- Mobil Chromium CPU ve WebGL, WebKit, geri bildirim, hareket, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti.
- **Durum** V2'nin 13 aşaması tamamlandı. Titreşim API çağrıları ölçüldü. Fiziksel telefon, gerçek titreşim ve ses, cihaz FPS'i, pil tüketimi ve hücresel ağ doğrulanmadı. Sıradaki kontrolde zincirleme patlamada ilk oyuncu ayrıldığında kişisel ödülleri ve kalan oyuncunun pusula hedefini doğrula. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

### V2 sonrası kontrol — Oyuncu hareket ederken ve ayrıldığında yerleştirme

`91d1e9e` sürümünde hedefin merkezine yatayda 0,79 blok uzaktaki oyuncuya istemci “Uzaklaş!” diyordu. Sunucu 0,80 blok sınırı nedeniyle dinamiti reddediyordu. Rakibin çizimdeki ara konumu da boşalan hedefleri kapatabiliyordu. İstemci artık blok önizlemesi ve dinamit için aynı yerleştirme kontrolünü kullanıyor. Rakibin son bildirilen konumunu esas alıyor, ayrılırsa dönüş yerinin korunduğunu açıklıyor. Kendi konumunu gerektiğinde işlemden önce gönderiyor. Sunucu, puanlama ve patlama kuralları değişmedi.

- Beş haritada 20'şer tohumla (194814 + k × 17891231) iki oyuncunun dinamitleri 100, 220 ve 1.000 ms arayla yerleştirildi. İlk oyuncu ilk patlamadan 200 ms önce veya 50 ms sonra ayrıldı. Dönüşte 600/600 zincirde patlama alanından hesaplanan kişisel ödüller, puanlar, stok ve dünya kopyaları eşleşti. Kalan oyuncunun 1.800 pusula kontrolünde hata yoktu. Patlamayla kaybolan 408 hedefin tamamı ilk karede güncellendi. Her zamanlama için harita kazançları 523, 601, 494, 296 ve 258 puandı. Önceki sürümle sonuçlar aynıydı.
- Aynı 100 dünyada yedi sınır ve hareket durumu için sunucu kararlarını 844×390 mobil Chromium CPU ve WebKit'te yeniden oynattık. Her tarayıcıda doğru kararlar dinamitte 100/700 → 700/700, blokta 300/700 → 700/700 oldu. Hatalı uzaklaşma uyarısı 400 → 0, yanlış blok önizlemesi 400 → 0. İki düğmeye de yedi durumda dokunarak gönderilen komutları ayrıca kontrol ettik. Bu sayılar hatayı sınamak için seçilen koşullara ait.
- Konum bildiriminden 90 ms sonra 0,55 bloktan 1,05 bloğa geri çekilince sunucu benzetiminde kabul edilen işlem sayısı 0/200 → 200/200 oldu. Yerel mobil Chromium odasında iki işlem de eski sürümde reddedildi. Yeni sürümde stoklar 24 → 23 blok ve 2 → 1 dinamit olarak doğrulandı. `feedback.test.cjs` konum sırasını, yinelenen konumu, suyu, sessiz önizlemeyi ve engellenen işlemleri denetliyor.
- Standart ve geniş kazma çıktıları birebir aynı. 6.000 başlangıçta ortak ilk hedef yoktu. Tekrarlar hariç 1.040/1.040 bot puan aldı. Standart toplamlar 3152, 3342, 2769, 3010 ve 2561 puan, ilk puan medyanları 10,08–13,30 saniyeydi. Mobil Chromium WebGL, WebKit, hareket, geri bildirim, doku, su, ışık, ses, kısa performans ve 12 oyuncuyla 15 yeniden bağlantı testleri geçti. Chromium CPU testi eşzamanlı testlerde lobi açılırken iki kez zaman aşımına uğradı, aynı kodla ayrı yerel sunucuda geçti.
- **Durum** V2'nin 13 aşaması tamamlandı. Fiziksel telefon, hücresel ağ, cihaz FPS'i, pil tüketimi ve gerçek titreşim doğrulanmadı. Sıradaki kontrolde iki oyuncu aynı boşluğa blok ve dinamit koymayı denediğinde reddedilen tahminin geri alınmasını ve envanteri denetle. Yalnızca doğrulanmış eksikleri ve regresyonları izle. Yayınlama yapma.

## V1 arşivi

İlk dokuz aşama tamamlandı.

1. **Tamamlandı.** Kazma animasyonları, blok çatlama efektleri, parçacıklar ve titreşim.
2. **Tamamlandı.** Mağara aydınlatması, parlayan madenler ve gelişmiş ışıklandırma.
3. **Tamamlandı.** Kamera akıcılığı, zıplama, yürüme ve dokunmatik hassasiyet.
4. **Tamamlandı.** Maden dağılımı ve oyuncular arasındaki rekabet dengesi.
5. **Tamamlandı.** Haritaların görsel detayları ve atmosferi.
6. **Tamamlandı.** Kazma sesleri, mağara yankıları ve çevresel sesler.
7. **Tamamlandı.** Düşük donanımlı telefonlarda kare hızı ve pil optimizasyonu.
8. **Tamamlandı.** Çok oyunculu senkronizasyon ve bağlantı kopması testleri.
9. **Tamamlandı.** Son kalite kontrolleri ve yayına hazırlık. Canlıya yayınlama.

## 6–9. aşamaların başlangıç ölçütleri

531bae2 sürümünün mobil Chromium incelemesinde genel değerlendirme 7/10. Bu puan bir kullanıcı araştırması veya tamamlanma yüzdesi değildir. Dokunma, kaydırma, yakınlaştırma, kazma, hareket ve yerel 12 istemci testleri geçti. Fiziksel cihaz performansı ve gerçek ağ koşulları açık kaldı.

6. **Ses.** Taş, toprak ve maden vuruşlarını karşılaştır. Yüzeyden mağaraya girip çıkarken yankı ve ortam seslerini, sessize almayı ve sekmeye dönüşü test et. Geciken, üst üste binen veya sessiz modda kalan sesleri kontrol et.
7. **Akıcılık.** Beş haritada aynı kamera rotası ve kazma dizisiyle üç dakikalık turlarda kare sürelerinin medyanını ve yüzde 95 değerini ölç. Düşük ayarda 30 FPS hedefi için 33,3 ms sınırını aşan kareleri raporla. Arka plandaki çizim yükünü ve yavaşlama sonrası otomatik çözünürlüğün toparlanmasını incele. Emülasyondan pil ömrü çıkarımı yapma.
8. **Çok oyunculu oyun.** İki oyuncu aynı madeni kazdığında puanın bir kez verildiğini doğrula. Kazma ve tur bitişi sırasında gecikme, kopma ve geri dönüşü sına. Kalan süre, bloklar ve puan tablosunu sunucuyla karşılaştır.
9. **Son kontroller.** Takımadalar ve Sırayla kartlarındaki aynı görseli ayırt edilebilir hâle getir. 320 piksel genişlikte üst düğmelerin ve nişangâhın okunurluğunu incele. Volkan Adası’nda ilk puan gecikmesini farklı tohumlarla tekrar ölç. 20 dünyada 80 botun ilk puan süresinin medyanı 11,62 saniye, yüzde 90 değeri 36,40 saniyeydi. Yeşil Ada’da bu değerler 10,08 ve 16,24 saniyeydi. Botların rota seçimi ile oyuncunun pusula hedefini ayrı incele. Yalnız doğrulanmış sorunları düzelt. Tüm mobil ve puan testlerini tekrarla. Canlıya yayınlama.

## 1. aşama sonuçları

Kazma hareketi, vuruş sesi ve kırıntılar aynı kazma ilerlemesini izliyor. WebGL olmadan da çatlaklar kademeli büyüyor. Destekleyen tarayıcılarda titreşim süresi ayarlanabiliyor. Sıfır değeri titreşimi kapatıyor. Azaltılmış hareket tercihi parçacıkları azaltıyor. Maden ödülü titreşimi sunucu puanı doğruladığında veriliyor.

- `node blok-adasi/feedback.test.cjs` üç kazma seviyesi, dört kare süresi, hedef değişimi, parçacık yönü, azaltılmış hareket ve titreşim kontrollerini geçti.
- `node blok-adasi/mining.test.cjs` beş haritada 1.200 başlangıç, 100 puan kontrolü ve 400 botu kapsadı. Tüm botlar puan aldı.
- Oda testleri ve mobil Chromium, WebKit ve WebGL’siz Chromium testleri geçti. WebGL’siz modda aynı taş yüzeyinin iki çatlama aşaması piksel düzeyinde karşılaştırıldı.
- Gerçek telefonlarda titreşim hissi ve görüntü akıcılığı henüz doğrulanmadı. Son kontrolde tekrar değerlendir.

## 2. aşama sonuçları

Mağara ışığı her iki çizim modunda da tavanın güncel durumuna bağlı. Baş lambasının ışığı bakış yönünde yoğunlaşıyor ve uzaklıkla zayıflıyor. Maden damarlarının renkli yüzeyleri parlıyor, çevredeki taş doğal gölgesini koruyor. Sunucu, puanlar ve harita üretimi değişmedi.

- Önceki WebGL’siz çizimde 4,5 blok uzaktaki aynı taşın açıkta ve tavan altında ölçümü 86 ve 86 idi. Yeni ölçüm 86 ve 74. WebGL’de 104 ve 72. Değerler yüzeydeki her pikselin en yüksek renk kanalının 0–255 aralığındaki medyanıdır.
- `lighting.test.cjs` mobil Chromium, WebKit ve WebGL’siz Chromium’da geçti. Mağarada 2,5 bloktan 6,5 bloğa gidildiğinde taşın ölçümü WebGL’de 104’ten 36’ya, WebGL’siz modda 103’ten 39’a düştü. Beş madenin tümünde damarlar taştan ayrıştı. 20, 60 ve 120 kare/saniye benzetimlerinde bir saniyelik ışık geçişi aynı sonucu verdi.
- Kazma, 12 istemcili oda ve üç mobil tarayıcı yapılandırmasında oynanış testleri geçti. Beş haritada 1.200 başlangıcın tümü maden sinyali aldı. 100 turdaki 400 botun tümü puan kazandı.
- Ölçümler emülasyonda yapıldı. Fiziksel telefon ekranındaki görünürlük ve pil tüketimi henüz doğrulanmadı.

## 3. aşama sonuçları

Yön kolunun merkezinden çıkış kademeli hâle geldi. Koşmaya başlama ve yürümeye dönme eşikleri ayrıldı. Bakış hareketinin ilk iki pikselindeki istemsiz kaymalar filtreleniyor. İptal edilen zıplama komutu beklemede kalmıyor. Basamağa otomatik sıçrama hareket yönünü dikkate alıyor ve havada ikinci itişe izin vermiyor. WebGL kamera sarsıntısı nişan merkezinin çevresinde dönüyor ve geçen süreye göre sönüyor.

- `node blok-adasi/movement.test.cjs` ile 20, 30, 60, 90 ve 120 kare/saniye benzetimlerinde düz zeminde yürüyüş sonrası kayma 0,284–0,290 bloktan 0,149–0,155 bloğa indi. Normal sıçrama yüksekliği 1,405–1,418 blok oldu. Duvar boyunca yürüyüş, kontrolü bırakma, tek basamak, alçak tavan, kenardan geç zıplama ve kamera merkezi kontrolleri geçti.
- Beş ekran boyutunda dokunma kontrolleri, mobil Chromium, WebKit ve WebGL’siz Chromium testleri geçti. Yerel dokunma denemesinde iki sürüklemeyle kömüre nişan alındı. Kazılan kömür canlı puana ve tur sonuna bir puan olarak yansıdı.
- Işık, kazma ve 12 istemcili oda testleri geçti. Beş haritanın her birinde 20 farklı dünyada başlangıç sinyalleri ve puanlar kontrol edildi. 1.200 başlangıcın tümünde maden sinyali vardı ve 400 botun tümü puan aldı.
- Gerçek telefonlarda dokunma gecikmesi ve uzun süreli kare hızı ölçülmedi. Bot verileri insan oyuncuların başarı oranını göstermez.

## 4. aşama sonuçları

Önceki sürümde ilk güvenli ve sinyal alan konum seçiliyordu. Çok oyunculu turda sunucu artık en fazla 12 uygun aday arasında başka bir oyuncunun ilk hedefiyle çakışmayan, 5–8 blok mesafede maden gösteren konumları tercih ediyor. Madenler ortak kalıyor. Üretim kodu, 15 blokluk pusula menzili, puan değerleri ve kazma süreleri değişmedi.

`node blok-adasi/mining.test.cjs` beş haritada yirmişer farklı dünya kullandı. 12 oyunculu 100 turda 1.200 başlangıcın tamamı maden sinyali aldı. Aynı ilk hedefe yönelen ek oyuncu sayısı 103’ten 7’ye, 10 bloktan uzak ilk hedef sayısı 165’ten 45’e düştü. Harita ve tür bazında cevher sayıları aynı kaldı.

| Harita | Tur içi ilk hedef mesafe farkı, ortalama blok | Botların ilk puan süresi, medyan saniye |
|---|---|---|
| Yeşil Ada | 5,36 → 3,29 | 10,08 → 10,08 |
| Çöl Vahası | 6,58 → 4,59 | 11,06 → 10,64 |
| Karlı Dağ | 5,35 → 2,94 | 10,64 → 10,64 |
| Volkan Adası | 5,63 → 3,45 | 11,34 → 11,62 |
| Takımadalar | 5,57 → 4,19 | 12,74 → 13,16 |

İlk puan ayrı bir simülasyonda, hareketsiz oda sahibi ve dört botla ölçüldü. 400 botun tümü puan aldı. Volkan Adası ve Takımadalar’da medyan süre biraz uzadı. Botlar pusuladan bağımsız hedef seçtiği için insan oyuncuların rekabet dengesi ayrıca değerlendirilmelidir.

Ek 250 dünyada (her haritada i=0…49 için test girdisi 706551124 + i × 17371991) 3.000 başlangıcın tamamı sinyal aldı. Aynı hedefe yönelen ek oyuncu sayısı 304’ten 50’ye düştü. Hareket, kazma, oda, mobil Chromium, WebKit ve WebGL’siz mod testleri geçti. Fiziksel telefon testi yapılmadı.

## 5. aşama sonuçları

Beş haritanın sığ ve derin su renkleri ayrıldı. Aynı taş tabanlı havuzun merkezinde WebGL kapalıyken önceden her haritada RGB (77, 139, 161) ölçülüyordu. Şimdi Yeşil Ada, Çöl Vahası, Karlı Dağ, Volkan Adası ve Takımadalar sırasıyla (79, 148, 156), (97, 158, 143), (122, 149, 178), (116, 119, 132) ve (80, 165, 172) verdi. WebGL ile de beş ayrı renk ölçüldü.

Kamera kapalı alandayken kar duruyor. WebGL denemesinde yer altındaki parçacık sayısı 35’ten sıfıra indi. Tavan bloğu kaldırılınca kar geri geldi. Azaltılmış hareket açıkken kar ve volkan kıvılcımları durdu. Suya veya katı bloğa ulaşan parçacıklar siliniyor.

- Mobil Chromium, WebGL’siz Chromium ve WebKit ile ışık, maden görünürlüğü ve mobil oyun testleri geçti. Ara denemede WebKit lobide zaman aşımına uğradı. Son ışık testi WebKit’te iki kez geçti. Fiziksel telefonlarda renk ve performans doğrulanmadı.
- Hareket, kazma ve 12 istemcili oda kontrolleri geçti. Beş haritada yirmişer tohumla 1.200 başlangıcın tamamında sinyal vardı. 400 botun tamamı puan aldı. İlk puan medyanları 10,08–13,16 saniye aralığında kaldı.

## 6. aşama sonuçları

Taşla aynı sesi kullanan beş maden için kısa metalik vuruş eklendi. Toprak, taş ve maden darbelerinin filtre frekansları sırasıyla 700, 2.300 ve 3.100 Hz. Sandığın ahşap sesi korundu. Mağarada gece böceklerinin yerini alçak frekanslı hava akımı aldı. Mağaraya giriş ve çıkış eşikleri ayrıldı.

- Mobil Chromium ve WebKit üzerinde `audio.test.cjs` geçti. Eski sürümde gizli sekmede tek vuruş iki ses başlatıyordu. Artık sıfır. Efektler sıfırlandığında volkan ortamı duruyor, bekleyen seslerin çıkışı ayrılıyor. Sekmeye dönüşte yeni çıkıştan tekrar ses üretiliyor.
- Mağara sınırında tek ortam kaynağı korundu. Mağarada 105 ve 210 ms gecikmeli iki yankı, yüzeyde sıfır yankı ölçüldü. Kıyı ve volkan geçişleri geçti. Testler Web Audio çağrılarını ve benzetilmiş sekme geçişlerini kapsıyor. Gerçek telefon hoparlöründe ses dengesi ve işletim sistemi kesintileri doğrulanmadı.
- Kazma, hareket, 12 istemcili oda, mobil Chromium, WebKit ve WebGL’siz Chromium kontrolleri geçti. Beş haritada yirmişer tohumla 1.200 başlangıçta 1.200 sinyal görüldü. 400 botun tamamı puan aldı. Harita sırasıyla ilk puan medyanları 10,08 / 10,64 / 10,64 / 11,62 / 13,16 saniye oldu.

## 7. aşama sonuçları

WebGL’siz çizimde menü beklemeleri artık kalite ölçümüne katılmıyor. Sürekli yükte hedef piksel sayısı 34.000 → 26.000 → 19.000 basamaklarıyla azalıyor. Yeterli hız sürdüğünde her basamakta en az beş saniye bekleyerek geri yükseliyor. Sekme gizlenince bekleyen kare isteği iptal ediliyor, dönüşte tek döngü başlatılıyor.

`performance.test.cjs` ile kontrollü aralıklarda eski sürüm 900 hızlı kare sonunda 19.000 pikselde kaldı. Yeni sürüm 34.000’e döndü. Tek 900 ms takılma kaliteyi düşürmedi. Gizli sekme benzetiminde 250 ms içindeki döngü çağrısı 16’dan sıfıra indi. İki sürümde de gizliyken çizim yoktu. Dönüşten sonraki 250 ms içinde 15 kare çizildi.

`LONG=1` ile mobil Chromium, WebGL kapalı, düşük ayar, 740 × 360. Beş ayrı oda aynı makinede eşzamanlı çalıştı. Her tur 180 saniye sürdü. Her altı saniyede aynı dönüş, aşağı bakış ve üç saniye kazma dizisi tekrarlandı. Ölçüm oyun döngüsüne girişler arasındaki süreyi gösteriyor.

| Harita | Tohum | Medyan (ms) | Yüzde 95 (ms) | 33,3 ms üzeri / toplam |
|---|---|---:|---:|---:|
| Yeşil Ada | 1748930726 | 16,7 | 20,2 | 35 / 10.720 |
| Çöl Vahası | 1520095372 | 16,7 | 20,1 | 31 / 10.726 |
| Karlı Dağ | 1735836725 | 16,7 | 20,2 | 33 / 10.715 |
| Volkan Adası | 1186049201 | 16,7 | 20,0 | 33 / 10.721 |
| Takımadalar | 1025988650 | 16,7 | 20,2 | 29 / 10.714 |

161 / 53.596 aralık (%0,30) sınırı aştı. Bu turlarda hedef 34.000 pikselde kaldı. Çözünürlük geçişleri ayrı kontrollü testte ölçüldü. Fiziksel telefonun kare hızı, ısınması ve pil tüketimi doğrulanmadı.

Mobil Chromium, WebKit, WebGL’siz Chromium, ses, kazma, hareket ve 12 istemci testleri geçti. Ayrı puan simülasyonunda beş haritada yirmişer farklı tohumla 1.200 başlangıcın tümünde sinyal vardı. 400 botun tümü puan aldı. İlk puan medyanları harita sırasıyla 10,08 / 10,64 / 10,64 / 11,62 / 13,16 saniyeydi.

## 8. aşama sonuçları

Eski sürümde tur sonu zamanlayıcısı geciktiğinde bitiş anında ve 50 ms sonra ulaşan elmas kazısı 12 puan veriyordu. Yanlış harita tohumuyla gönderilen kazı da 12 puan alabiliyor, gecikmiş bir kazı rakibin elmas yerine koyduğu bloğu kırabiliyordu. Sunucu artık hareket ve dünya değişikliklerinde tur tohumunu, kazıda hedef blok türünü ve süreyi doğruluyor. Aynı süre sınırı botlar ve dinamit için de geçerli. İstemci hedef blok değişince kazma ilerlemesini sıfırlıyor. İstemci ve sunucu bu protokolü birlikte kullanmalı.

- `mining.test.cjs` ile kontrollü saatte bitişten 1 ms önce elmas 12 puan, bitiş anında ve 50 ms sonrasında 0 puan verdi. Dinamit, eski tur paketleri ve sonradan yerleştirilen blok kontrolleri geçti. Beş haritada 100 farklı dünyada 1.200 başlangıç sinyal aldı. 400 botun tamamı puan kazandı.
- Yerel `room.test.cjs` üç kez art arda geçti. Aynı elmasa iki bağlantıdan kazı gönderildi. Tek ödül oluştu. Bir oyuncu yokken kazılan kömür geri dönüşte dünya kayıtlarıyla eşleşti. Turun başlangıcı, bitişi, puanlar ve tur bittikten sonra yeniden bağlanan oyuncunun sonuçları doğrulandı. 12 istemcili başlangıçlar da geçti.
- Mobil Chromium, WebKit ve WebGL’siz Chromium ile blok değişimi, süre sınırı ve dokunma kontrolleri geçti. Ek Chromium dokunma denemesinde demir canlı ve final puanına 2 olarak yansıdı. Hareket ve kazma testleri geçti. Fiziksel telefon ve gerçek hücresel ağda paket kaybı ölçülmedi.

## 9. aşama sonuçları

Sırayla kartı önceden Takımadalar görselini tekrarlıyordu. Şimdi beş haritanın önizlemesini ve döngü simgesini gösteriyor. 320 piksel genişlikte üç basamaklı puan kutudan taşıyordu. Üst sıra dört basamakla da kutuya sığıyor. Nişangâhın koyu kenarı güçlendirildi ve beş ekran boyutunda merkez kontrol edildi.

Volkan Adası’nda yüzeydeki oyuncunun pusulası ve sunucunun başlangıç hesabı, aynı menzilde seçenek varsa dikey kazıyı engelleyen magmanın altındaki damarı ikinci plana alıyor. Yalnızca böyle bir hedef kaldıysa sinyal korunuyor. Yer altında bu öncelik uygulanmıyor. Kendi hedefini seçip dikey kazı yapan botlar magma altındaki hedefleri eliyor. Maden dağılımı ve puan değerleri korunuyor.

- Beş haritada 100 dünya ve 1.200 başlangıcın hepsinde maden sinyali vardı. 400 botun tamamı puan aldı. İlk puan medyanları harita sırasıyla 10,08 / 10,64 / 10,64 / 11,20 / 13,16 saniye oldu. Volkan Adası’nda ilk puan süresinin yüzde 90 değeri 36,40 saniyeden 22,40’a indi.
- `EXTRA_SEEDS=1` ile a460906 sürümü ve yeni sürüm aynı girdilerle karşılaştırıldı. Yeşil Ada ve Volkan Adası için ayrı ayrı 80 dünya, 320 başlangıç ve 320 bot kullanıldı. Sunucunun ürettiği tohumlarla Volkan Adası’nda üstü magma ile kaplı ilk pusula hedefleri 10’dan sıfıra indi. Botların ilk puan medyanı 12,88 → 12,32 saniye, yüzde 90 değeri 40,60 → 31,08 saniye oldu. Yeşil Ada’da aynı ölçüler 11,06 ve 18,76 saniyede kaldı. Her iki haritada da tüm botlar puan aldı. Volkan Adası’nda bazı botların gecikmesi sürüyor. Bu süreler insan oyuncuların başarısını ölçmez.
- Mobil Chromium, WebKit, WebGL’siz Chromium, ışık, ses, hareket, kazma, 12 istemcili oda, kopma, yeniden bağlanma ve çözünürlük testleri geçti. Son üçer dakikalık beş turda WebGL’siz Chromium’da ölçülen 53.727 kare aralığının 120’si (%0,22) 33,3 ms’yi aştı. Medyan 16,7 ms, haritalara göre yüzde 95 değeri 19,7–20,0 ms oldu. Oturumlar aynı test makinesini paylaştı.
- Fiziksel telefonlarda dokunma gecikmesi, çentik ve adres çubuğu, hoparlör, ısınma, pil ve hücresel ağ kesintileri doğrulanmadı. Yayın yapılmadı. Sonraki iş, bu sınırlar içinde yalnızca doğrulanmış sorunları ve regresyonları izlemek.

## Sonraki kontrol — zıplarken pusula yönü

Pusula blok sayısını ayaktan, yönü gözden ölçüyordu. Ayak yerden 0,2 blok yukarıdayken bir üst sıradaki hedefi “1 aşağı” gösteriyordu. Yön ve blok sayısı artık ayak seviyesinden hesaplanıyor. Sinyal menzili, hedef seçimi ve puanlar değişmedi.

- Beş haritada 194814 + i × 17891231 (i=0…19) tohumlarıyla 13.160 yüzey konumu tarandı. Bir üst sırayı hedefleyen 589 örnekte yanlış yön sayısı 589’dan sıfıra düştü. Üç ayak yüksekliği ve dört hedef seviyesi için kalıcı test eklendi.
- 1.200 başlangıçta sinyal alındı. Ek tohumlar dahil 1.040 bot puan kazandı. Kazma, hareket, 12 istemcili oda ve mobil Chromium testleri WebGL açık ve kapalı olarak geçti. WebKit ilk denemede lobi düğmesi görünür olmadan tıklamaya çalıştı. Tekrarı geçti. Mobil teste görünürlük beklemesi eklendikten sonra WebKit yine geçti.
- Fiziksel telefon doğrulaması yapılmadı. Sıradaki iş yalnızca regresyonları ve doğrulanmış sorunları izlemek.

## Sonraki kontrol — yürüyüş sırasında çoklu dokunma

Yürüyüş kolu basılıyken aynı alanda başlayan ikinci dokunuş kamera kontrolünü alıyordu. Mobil Chromium’da varsayılan hassasiyette 80 piksel sürükleme ile soldaki ek temas 25,58° dönüşe yol açtı, sağdaki sürükleme 0° kaldı. Ek temas artık bakış kontrolünü almıyor. Tekrarda solda 0°, sağda 25,58° ölçüldü.

- Chromium’da WebGL açık ve kapalı üç parmak testi, WebKit mobil kontrolleri, hareket, kazma ve 12 istemcili oda testleri geçti. Beş haritada yirmişer tohumla 1.200 başlangıcın tümü sinyal aldı. Ek tohumlarla birlikte 1.040 bot puan kazandı.
- Fiziksel telefonda üç parmak davranışı doğrulanmadı. Sonraki çalışmalarda yalnızca regresyonları ve doğrulanmış eksikleri izle.

## Regresyon kontrolü — Aynı konumda art arda kazma ve blok koyma

Elmas kazılıp yerine hemen blok konduğunda iki komut da kaybolursa zaman aşımı boş hücreye dönüyordu (0, beklenen 8). Pusula da elması kaybediyordu. İstemci artık aynı hücrede ilk bekleyen işlemden önceki değeri saklıyor. Yeni test onaysız, yalnız kazmanın onaylandığı ve iki işlemin de onaylandığı durumlarda bloğu ve maden kaydını doğruladı.

- Beş haritada 20'şer tohumla 1.200/1.200 başlangıç sinyal aldı. İlk puana kadar geçen medyan süre haritaya göre 10,08–13,16 saniye oldu. Ek tohumlarla 1.040/1.040 bot puan aldı.
- Kazma, hareket, süre, 12 istemcili oda ve yeniden bağlanma testleri geçti. Mobil Chromium (WebGL açık ve kapalı) ve WebKit geçti. Chromium'da dokunarak kömür kazınca 1 puan göründü.
- Komut kaybı testte taklit edildi. Fiziksel telefon ve gerçek mobil ağ kesintisi doğrulanmadı. Sıradaki çalışmada yalnızca regresyonları ve doğrulanmış eksikleri izle.
