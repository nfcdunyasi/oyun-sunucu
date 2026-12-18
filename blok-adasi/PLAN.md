# Blok Adası geliştirme planı

Sıradaki çalışma 4. aşama. Beş haritada maden dağılımını, ilk puana ulaşma süresini ve oyuncuların başlangıç avantajlarını karşılaştır. Puan, kazma süresi ve harita üretimi kurallarını koru.

1. **Tamamlandı.** Kazma animasyonları, blok çatlama efektleri, parçacıklar ve titreşim.
2. **Tamamlandı.** Mağara aydınlatması, parlayan madenler ve gelişmiş ışıklandırma.
3. **Tamamlandı.** Kamera akıcılığı, zıplama, yürüme ve dokunmatik hassasiyet.
4. Maden dağılımı ve oyuncular arasındaki rekabet dengesi.
5. Haritaların görsel detayları ve atmosferi.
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

Her aşamadan sonra bu dosyaya ölçümleri, açık kalan konuları ve sıradaki işi ekle. Dokuzuncu aşamadan sonra düzenli kalite kontrollerini sürdür. Canlı siteyi ve diğer oyunları değiştirme.
