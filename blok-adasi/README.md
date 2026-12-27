# Blok Adası

Oyun sunucusunu proje kökünde `npm install` ve `npm start` ile çalıştır. Tarayıcıda `http://localhost:3000/oyun/` adresinden bir oda kurup **Blok Adası** seç. Sunucu `client.js` içeriğini başlarken okur. İstemci değişikliklerinden sonra sunucuyu yeniden başlat.

## Puan yarışı

Süre bitmeden madenleri bulup kazarak en yüksek puanı topla. Kömür 1, demir 2, altın 4, zümrüt 7 ve elmas 12 puan kazandırır. Sandık 5 puan ve envanterde yer varsa iki dinamit verir. Taş, toprak ve odun puan getirmez. Puan eşitliğinde sunucu önce elmas sayısını, ardından kazılan blok sayısını karşılaştırır.

Pusula, 15 blok içinde yakındaki madenlere yönelir. Benzer uzaklıktaki madenler arasında daha değerli olanı seçmeye çalışır. Volkan Adası’nın yüzeyinde, başka bir damar varsa üstü magmayla kaplı hedefi ikinci plana alır. Menzildeki tek maden magma altındaysa sinyali korur. Bu durumda yandan kazmayı dene. Maden kalmadığında yakındaki sandıkları gösterir. Oku yukarı çevirip ilerle. “5 blok · 3 aşağı” hedefin yatayda beş blok ötede, ayak seviyenden üç blok aşağıda olduğunu gösterir. “Altında” yazdığında sağ tarafta parmağını aşağı sürükle ve kazma düğmesini basılı tut. Bir damar kazıldıkça pusula yeni hedef seçer. Tur sonundaki döküm, sunucunun onayladığı puanları gösterir.

## Dünya Fethi kayıtları

Dünya Fethi açıldığında sunucu `blok-adasi/.fetih/` içindeki bölge sahiplerini yükler. Ayrı bir dizin kullanmak için sunucuyu başlatırken `BLOK_ADASI_FETIH_DIR` değişkenini ayarla. Her sunucu için ayrı, yazılabilir bir dizin kullan. Yeniden başlatmada aynı dizini koru. Dosyalar tek bir sunucu sürecindeki odalar arasında paylaşılır.

Oyun yalnızca `frontierBusinesses()` listesinde tanımlı takımların bitmiş fetihlerini saklar. Diğer takımlar o oturumda oynar. Yeniden başlatmada her kale son kayıtlı takımına döner. Takım seçimi ve işletme bağlantısı bir üyelik doğrulaması sağlamaz.

Haritadaki kayıt onayı hem `owners.json` hem de `owners.backup.json` yazıldığında görünür. Ana kayıt bozuksa sağlam yedek kullanılır. İkisi de okunamıyorsa oyun geçici olarak sürer ve dosyalara yazılmaz. Bu durumda sunucuyu durdurup dosyaları ayrı bir yerde koru, bilinen sağlam bir kopyayı geri yükle ve sunucuyu yeniden başlat. İki dosya da aynı diskte olduğu için disk kaybına karşı ayrı yedek gerekir.

`node blok-adasi/territory.test.cjs` kendi geçici dizinlerini kullanır. `front.test.cjs` ve `conquest.test.cjs` için ayrı boş sunucular ve farklı boş kayıt dizinleri kullan. `front.test.cjs` bittikten sonra aynı dizinle test sunucusunu yeniden başlat ve aynı tarayıcı testini `RESTORED=1` ile çalıştır.

## Tur akışı

- Oda sahibi haritayı ve 3, 5 veya 8 dakikalık süreyi seçer. İlk harita Yeşil Ada. Sırayla seçeneği her yeni turda haritayı değiştirir.
- Sunucu başlangıçta ve sonradan katılımlarda diğer oyunculardan yatayda en az altı blok uzakta, maden sinyali alan güvenli bir zemin arar. Önceliği 5–8 blok ötede, üzerinde deniz suyu bulunmayan ve diğer oyuncuların ilk kazı noktalarından ayrı bir hedefe verir. Yüzeyden ilk puana kadar yedi saniyeden fazla kazı gerektiren sütunların önceliği düşer. Uygun nokta bulmak zorlaşırsa arama alanı genişler. Sinyal yoksa diğer oyunculara en uzak güvenli nokta tercih edilir. Madenler ortaktır. Puanı sunucuya süresi içinde ilk geçerli kazı komutu ulaşan oyuncu alır.
- İlk pusula hedefi yatayda en az altı blok uzaktaysa sunucu başka bir oyuncunun bu hedefe üç bloktan yakın başlayacağı yerlerin önceliğini düşürür. Hem yeni oyuncunun hem de daha önce yerleştirilenlerin hedeflerini kontrol eder. Dar adalarda uygun alternatif bulunamazsa bu yerler de kullanılabilir.
- Maden sinyali olan noktalarda sunucu dört yönde iki blok öteye çıkan kuru bir yol arar. İlk adımdan sonra bir blok yana kaymaya izin verir. Basamakta baş mesafesini, suyu ve magmayı kontrol eder. Çıkışı dar noktalar yedekte kalır. İlk bakış yönünü istemci gerçek yürüyüş ve koşu fiziğiyle seçer.
- Her cihaz ilk kareyi çizince o haritanın tohumuyla yüklendi bilgisini gönderir. Oda sahibi Oyna düğmesine dokunduğunda bağlı oyuncuların yüklenmesi beklenir. Bekleme iptal edilebilir. Botlar için tarayıcı gerekmez.
- Ayarlar cihazda saklanır. Maç içinde ayarlar açıldığında ortak süre işlemeye devam eder. İlk kamera birinci kişidir. WebGL modunda göz simgesi görünümü değiştirir.
- Sol alanda sürükleyerek yürü, sağda sürükleyerek bak. Küp düğmesini basılı tutarak önizle, bırakarak yerleştir, dışına sürükleyerek iptal et. Kazma basılı tutulur. Dinamit kendi düğmesinden bırakılır.

## Teknik notlar

İstemciyle sunucunun aynı sürümünü kullan. Sunucu, `pos`, `dig`, `put` ve `tnt` işlemlerinde turun `seed` değerini, kazıda ayrıca hedefteki blok türünü (`expected`) kontrol eder. Önceki sürümden kalan açık tarayıcı sekmelerini yenile. Süre, sunucunun komutu aldığı anda kontrol edilir. Bağlantı geri geldiğinde süre baştan başlamaz.

Sunucu her pakette en fazla 3.000 blok değişikliği gönderir. `e0` paketin başladığı kayıt sırası, `en` dünyadaki toplam değişiklik sayısıdır. Bir paket eksikse istemci `sync` isteğinde turun `seed` değerini ve uyguladığı kayıt sayısını (`from`) gönderir. Bunlar blok değişikliği cinsindendir. Sunucu kalan kayıtları sırayla gönderir. Yeni katılımda veya kayıt sırası geçersizse aktarım baştan başlar. Dünya yetişene kadar hareket ve kazma bekler, tur saati işler.

Yüksek ve Ultra seviyelerinde yönlü gölge haritası ve parlama kullanılır. Su gökyüzünün rengini ve ışık yönünü dalga eğimine göre yansıtır. Donanımsal ışın izleme gerekmez. Otomatik mod kare sürelerine göre çözünürlüğü ve efekt düzeyini ayarlar. WebGL kullanılamazsa aynı dünya daha düşük çözünürlükte Canvas 2D üzerinde ışınlarla çizilir. Bu modda kamera birinci kişiyle sınırlıdır.

Sunucu dosyasında pek çok oyunun kodu tek satırda paketli. Başka bir dal da bu satırı değiştirdiyse birleştirmede güncel satırı koru. Yalnızca eski `window.__BA` betiğini yeni dosya okuma ifadesiyle değiştir. Sunucudaki Blok Adası modülü ve bot kuralı da aynı sürümden gelmeli. Diğer oyunların paketlerini değiştirmeye gerek yok.

## Tekrarlanabilir testler

Sunucu başlatmadan `node blok-adasi/mining.test.cjs` çalıştırılabilir. Test, süre sınırındaki kazılar ve dinamit patlamaları ile önceki turdan kalan komutları da denetler.

- Beş haritada yirmişer farklı dünyada on iki oyuncunun zemini, aralarındaki mesafe ve maden sinyali kontrol edilir. Aynı ilk hedefe yönelen ek oyuncular `sharedTargets` sayacında yer alır. Test ayrıca cevher türlerinin sayılarını, 10 bloktan uzak hedefleri ve tur içinde en uzak ve en yakın ilk hedef arasındaki mesafe farkını ölçer. İki test oyuncusu aynı bloğun yakınına taşınarak puanın bir kez verildiği doğrulanır.
- `WIDE_STARTS=1 node blok-adasi/mining.test.cjs` başlangıç kontrolünü harita başına ayrı 80 dünyada çalıştırır. İki testte de aynı yatay hedefe yönelen ek oyuncular (`sharedColumns`), hedefin üzerinde deniz seviyesinde su bulunması (`flooded`) ve yüzeyden ilk puana kadar katı blokları kırma süresinin yüzde 90 değeri (`digP90`, saniye) izlenir. Bu tahmine yürüme, düşme ve nişan alma dahil değildir.
- Her başlangıçta aynı kamera yönüyle bir saniye düz ilerlenir. Yürüyüş ve tam ileri koşu 60 FPS (`walk`, `sprint`) ve 30 FPS (`walk30`, `sprint30`) zaman adımlarıyla tekrarlanır. `mixed` koşusunda bir uzun kareyi iki normal kare izler. Son konum dahil su ve magma teması, iki bloktan kısa ilerleme ve hedefe yaklaşma sayılır. Kıyıdan düşme riski için 100 ms daha ilerlenir. Bu test telefonun gerçek kare hızını ölçmez.
- Sabit örneklerde bir saniyede klavyeyle bir bloktan, tam ileri koşarak iki bloktan az ilerlenirse test başarısız olur. Önceki sekiz başlangıçta iki hızda da en az iki blok ilerleme aranır. Bunlara yedi dokunma örneği eklenir. Toplam 15 başlangıçta koşu konumu farklı kare hızlarında karşılaştırılır. Gerçek kol hesabıyla 30, 35, 40 ve 43 piksel yürüyüş, koşu etkin durumdayken 40–46 piksel arası yarım piksel aralıklı hareket denenir. Bu kontroller kısmi itişte sıkışmayı, su ve magma temasını yakalar.
- Oyuncunun hareketi ve ilk kamera yönünün denemesi saniyede 120 sabit fizik adımı kullanır. Üç kıyı rotasında 20–144 FPS ve değişken kare süreleriyle aynı girdinin bir saniye sonra aynı konuma ulaştığı sınanır. `movement.test.cjs` ayrıca kamera hareketini, zıplamayı ve sudan çıkışı denetler.
- Her haritada tek oyuncuyla başlayan tura sırayla on bir oyuncu katılır. Mevcut konumların korunması ve yeni oyuncular arasındaki mesafe kontrol edilir.
- Hareketsiz oda sahibi ve dört botla her haritada yirmi adet üç dakikalık tur oynatılır. Saat hızlandırılır. Botlar sunucunun kendi hareket ve kazma kurallarını kullanır. Canlı puanlar, tur sonu toplamları ve toplanan madenler karşılaştırılır. İlk puan zamanı botların 280 milisaniyelik adımlarında ölçülür. Sandıklar puan verdiği için hesaba katılır. Botlar kendi hedeflerini seçer. Bu süreler pusulayı izleyen gerçek oyuncuların başarı oranını ölçmez.

`EXTRA_SEEDS=1 node blok-adasi/mining.test.cjs` ek olarak Yeşil Ada ve Volkan Adası’nda seksener dünyayı karşılaştırır. Pusulanın ilk hedefi ve botların bağımsız rota seçimleri ayrı ölçülür. `node blok-adasi/movement.test.cjs` ve `node blok-adasi/feedback.test.cjs` hareket, kazma ve titreşim kontrollerini sunucusuz çalıştırır.

Aşağıdaki testler için yerel test sunucusunu çalışır durumda tut. Test araçları geliştirme içindir ve sunucunun çalışma bağımlılıklarına eklenmez.

```sh
npm install --no-save --package-lock=false playwright@1.62.1 socket.io-client@4.8.4
npx playwright install chromium webkit
node blok-adasi/room.test.cjs
node blok-adasi/mobile.test.cjs
CPU=1 node blok-adasi/mobile.test.cjs
WEBKIT=1 node blok-adasi/mobile.test.cjs
node blok-adasi/lighting.test.cjs
CPU=1 node blok-adasi/lighting.test.cjs
WEBKIT=1 node blok-adasi/lighting.test.cjs
node blok-adasi/audio.test.cjs
WEBKIT=1 node blok-adasi/audio.test.cjs
node blok-adasi/performance.test.cjs
WEBGL=1 node blok-adasi/performance.test.cjs
LONG=1 node blok-adasi/performance.test.cjs
```

Sistem Chromium tarayıcısını kullanmak için `CHROMIUM_PATH` tanımlanabilir. Testler varsayılan olarak yerel 3000 portuna bağlanır. Farklı bir port için sunucu ve test süreçlerinde aynı `PORT` değerini kullan.

Işık testi, oda sunucusundaki haritayı değiştirmeden tarayıcıda örnek bir tünel çizer. Aynı yüzeyin açıkta, tavan altında ve lambaya farklı uzaklıklardaki piksellerini karşılaştırır. Beş cevher türünün taş zeminden ayrılmasını, tavan açıldığında ortamın aydınlanmasını ve farklı kare sürelerinde geçişin tutarlılığını sınar.

Tarayıcı testleri altı ekran boyutunda menü yerleşimini, beş boyutta oyun düğmelerini, tüm haritaları, turu ve lobiye dönüşü kontrol eder. Chromium ayrıca çoklu dokunmayı, yakınlaştırmayı ve WebGL bağlamı kaybını sınar. Oda testi gerçek Socket.IO istemcileri ile sunucu kurallarını kontrol eder.

`room.test.cjs` beş haritada 12 bağlantıyla aynı elmas için yarışır. Her turda üç bağlantıyı kapatıp aynı oyuncularla yeniden katılır. Bir istemcide dokuz değişikliği atlar, ardından 12 ayrı dünya kopyasını, puanları ve bitiş zamanını karşılaştırır. Kazı komutlarına test içinde 0–225 ms bekleme eklenir. `mining.test.cjs` kontrollü saatle 3.002 değişikliklik aktarımı, `mobile.test.cjs` eksik elmas kaydının tamamlanmasını sınar.

Ses testi Web Audio çağrılarını, yankıyı ve sessize almayı izler. Kısa performans testi otomatik kaliteyi denetimli kare aralıklarıyla sınar. WebGL kapalıyken sabit arazinin yeniden kullanılmasını, hareket eden oyuncuları ve blok yerleştirme önizlemesini tam çizimle piksel ve derinlik düzeyinde karşılaştırır.

`LONG=1` mobil Chromium'da WebGL kapalıyken beş ayrı odada aynı anda üçer dakikalık turlar oynatır. Ölçüm sırasında aynı makinede başka yük testleri çalıştırma. Harita ve tohumla birlikte kare aralıklarını, arazinin kaç kez hesaplandığını (`casts`), çizim süresini (`drawMs`) ve derinlik tamponunun kaç kez değiştiğini (`buffers`) kaydeder. Başlangıç ve bitişte Chromium'un çöp toplama işleminden sonraki JavaScript yığını ve tampon belleği KiB cinsinden raporlanır. Bu ölçümler cihazın toplam belleğini, GPU süresini veya pil tüketimini göstermez.

`WEBGL=1` ile Chromium'un yazılımsal WebGL sürücüsünde otomatik kalite denenir. Kamera yatay eksende döner. İlk 12 saniye geçtikten sonra 18 saniye boyunca 3B tuval boyutları, saniyedeki kare sayısı ve kare aralıkları kaydedilir.

Fiziksel iPhone ve Android cihazlarda Safari, Chrome ve Samsung Internet için ekran çentiği, adres çubuğu, sistem hareketleri, ses, ısınma ve uzun süreli kare hızı ayrıca ölçülmeli.
