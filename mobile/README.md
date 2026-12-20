# VocabTree · iOS ve Android

Mevcut VocabTree web uygulamasını Capacitor ile cihazda çalışan mobil uygulama olarak paketleyen proje. Uygulama kimliği: `tr.vocabtree.app`.

## İlk çalıştırma (Mac)

1. GitHub deposunu indir veya klonla. Mac'te Node.js 22+ ve güncel Xcode kurulu olmalı.
2. Terminalde deponun `mobile` klasörüne gir.
3. `npm ci` çalıştır.
4. `npm run ios` çalıştır. Bu komut yerel web paketini oluşturur, ilk seferde iOS projesini üretir (Swift Package Manager), uygulama ikonunu/açılış ekranını ayarlar ve Xcode'u açar.
5. Xcode'da App hedefi → Signing & Capabilities → kendi Apple hesabının Team'ini seç. Simülatör veya bağlı iPhone'u seçip Run (▶) düğmesine bas. Fiziksel cihazda Developer Mode gerekebilir.

Android için: Android Studio, SDK Platform 36 ve JDK 21 kurulu bir bilgisayarda `npm ci` ve `npm run android`. Android Studio'da emülatör/cihaz seçip Run.

İki platformu birlikte oluşturmak için `npm run platforms`. Sadece web paketini üretmek için `npm run build`; otomatik kontroller için `npm test`.

## Nasıl çalışır?

- Ana kaynağı deponun üst dizinindeki `index.html` dosyasıdır. Web sitesinin yayınlanan dosyaları değişmez.
- Paket her derlemede kaynak kodu alır, Tailwind'i yerel CSS olarak derler, fontları ve simgeyi cihazda saklar. CDN ve web güncelleme denetimi kaldırılır. Uygulama uzak bir sayfaya yönlendirilmez.
- Aynı Supabase hesabını, soru mantığını, öğrenme ağacını, arkadaşlık ve düello sistemini kullanır. Düello ve arkadaşlar internet bağlantısı gerektirir.
- Native dokunsal geri bildirim, kod kopyalama, Android geri tuşu, klavye olayları ve ağ durumu uyarısı eklenir. Android otomatik veri yedeklemesi kapatılır.
- `www/`, `ios/`, `android/` ve `node_modules/` üretilen ve yeniden oluşturulabilen dizinlerdir. Kaynak kod ve bağımlılık kilit dosyası sürüm kontrolündedir.
- Web değiştikten sonra uygulamayı yeniden derlemek ve dağıtmak gerekir; mevcut mağaza kurulumları web sürümüyle kendiliğinden güncellenmez.
- Telefon tarayıcısındaki yerel ağaç/günlük ilerleme ve oturum uygulamaya otomatik taşınmaz. Sunucuda kayıtlı hesap verileri tekrar girişle erişilebilir.

## Mağazaya hazırlık

İlk derleme bir geliştirme/test sürümüdür. Fiziksel iOS/Android testleri, güvenli cihaz oturumu incelemesi, iki cihaz arasında düello ve klavye testi, hesap silme akışı, gizlilik politikası ve mağaza veri beyanları tamamlanmalı. Mağaza imzalama ve gönderimi bu proje tarafından otomatik yapılmaz.

Capacitor dokümantasyonu: https://capacitorjs.com/docs/v8/getting-started/environment-setup
