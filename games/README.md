# VocabTree oyunları

Altı özgün, Canvas tabanlı oyun. Kullanıcı hesabı ve özel arkadaşlık listesi mevcut uygulamadan alınır.

| Oyun | Mod | Kontrol |
| --- | --- | --- |
| Kelime Bahçesi | Solo / 2 kişi | Kaydırma veya oklar |
| Kelime Blokları | Solo / 2 kişi | Parça seç, kareye dokun veya sürükle. R ile döndür |
| Orman Macerası | Solo / 2 kişi | Oklar / WASD, Space, E; mobil hareket ve kullan düğmeleri |
| VocabRace | Solo / 2–4 kişi | Sol/sağ, hız/fren, kelimeyle turbo |
| Forest Kitchen | Solo / 2–4 kişi | Hareket, istasyonun yanında E/Kullan |
| Hazine Avı | Solo / 2–4 kişi | Hareket, ipucuna uygun yerde E/Ara |

Oyun motoru deterministik bir tohumla başlar. Çevrimiçi turda oda sahibi simülasyonu çalıştırır ve diğer katılımcılar hareketlerini gönderir. Oluşturulan oda ve kabul edilmiş arkadaşlara davet işlemleri, mevcut düellodan izole edilen Supabase RPC'si ile yönetilir. Odaya katılım için mevcut oturum gerekir. Oda kimliği tahmin edilemez ve mesajlar oda üyelerine verilen AES-GCM anahtarıyla şifrelenir. Mevcut Realtime politikaları değişmez. Dünya durumu ve puanlar geçicidir; hileye dayanıklı küresel sıralama kullanılmaz. Yapraklar mevcut yerel bilgi ağacı mantığı ile tur sonunda eklenir.

Test: `node games/test.cjs`. Bu test oyun kuralları, deterministik başlangıç, iş birliği, süre sonu, çizim ve şifreli mesajlaşmayı simüle eder. Fiziksel telefonlarda ve iki gerçek hesapla gerçek ağ gecikmesi ayrıca denenmelidir.
