API Nedir:
iki yazılımın birbiriyle konuşmasını sağlayan köprü.

Caching Nedir ve Neden Önemlidir:
-Sık kullanılan verilerin tekrar çekilmek yerine geçici depolama alanında saklanması .
-Hız kazandırır ve kaynak tasarrufu sağlar.

Rate Limiter Nedir ve Neden Önemlidir?
-istemcinin belirli bir zaman dilimi içinde sunucuya gönderebileği istek sayısını kısıtlar.
-Sistemin çökmesini sağlar , güvenlik duvarı oluşturur, maliyeti azaltır.


 GitHub Activity CLI

Bu proje, Node.js kullanılarak geliştirilmiş bir komut satırı uygulamasıdır (CLI). Belirtilen bir GitHub kullanıcısının son etkinliklerini GitHub API'si üzerinden çeker ve terminalde listeler.

 Uygulamanın Çalışma Mantığı

Uygulama, çalıştırıldığında şu adımları takip eder:


1.  Girdi Kontrolü:Kullanıcıdan komut satırı argümanı olarak bir GitHub kullanıcı adı alınır.

2.  Önbellek (Cache) Kontrolü:
    Uygulama önce yerel diskteki `cache.json` dosyasını okur.
    Eğer aranan kullanıcıya ait veri varsa ve bu veri son 5 dakika içinde kaydedilmişse, internete çıkmadan veri dosyadan getirilir.

3.  API İsteği (Fetch):
    Eğer önbellekte veri yoksa veya veri eskiyse (5 dakikadan eski), GitHub API'sine (`https://api.github.com/users/:username/events`) istek gönderilir.
4.  Hata Yönetimi:
    API'den gelen yanıtlar kontrol edilir. Kullanıcı bulunamazsa (404) veya API limiti aşılmışsa (403) kullanıcıya anlamlı hata mesajları gösterilir.

5.  Veriyi Kaydetme:
    API'den başarıyla çekilen veri, bir sonraki sorguda kullanılmak üzere `cache.json` dosyasına tarih bilgisiyle birlikte kaydedilir.

6.  Görüntüleme:
    Sonuçlar filtrelenir ve kullanıcının yaptığı son etkinlikler (Push, Fork, Create vb.) terminalde okunaklı bir formatta listelenir.