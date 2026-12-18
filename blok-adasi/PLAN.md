# Blok Adası geliştirme planı

Sıradaki çalışma 6. aşama. Kazma seslerini, mağara yankılarını ve çevresel ses geçişlerini mobil tarayıcıda sınayarak doğrulanmış eksikleri gider.

1. **Tamamlandı.** Kazma animasyonları, blok çatlama efektleri, parçacıklar ve titreşim.
2. **Tamamlandı.** Mağara aydınlatması, parlayan madenler ve gelişmiş ışıklandırma.
3. **Tamamlandı.** Kamera akıcılığı, zıplama, yürüme ve dokunmatik hassasiyet.
4. **Tamamlandı.** Maden dağılımı ve oyuncular arasındaki rekabet dengesi.
5. **Tamamlandı.** Haritaların görsel detayları ve atmosferi.
6. Kazma sesleri, mağara yankıları ve çevresel sesler.
7. Düşük donanımlı telefonlarda kare hızı ve pil optimizasyonu.
8. Çok oyunculu senkronizasyon ve bağlantı kopması testleri.
9. Son kalite kontrolleri ve yayına hazırlık. Canlıya yayınlama.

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

Her aşamadan sonra bu dosyaya ölçümleri, açık kalan konuları ve sıradaki işi ekle. Dokuzuncu aşamadan sonra düzenli kalite kontrollerini sürdür. Canlı siteyi ve diğer oyunları değiştirme.
