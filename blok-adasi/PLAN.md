# Blok Adası geliştirme planı

Dokuz aşama tamamlandı. Sonraki çalışmalarda yalnızca önceki sürümlere göre bozulan davranışları ve doğrulanmış eksikleri takip et. Planı baştan başlatma. Canlıya yayınlama.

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
