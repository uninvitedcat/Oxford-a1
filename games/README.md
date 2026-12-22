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

## v23 — mobil arcade
- Safari/ana ekrana eklenen web uygulaması için visualViewport, safe-area ve kaydırmasız oyun görünümü. Soruların ayrılmış sabit alanı kontrol konumunu değiştirmez.
- 360° analog joystick, aynı anda zıplama veya etkileşim, dokunmatik sürükleme ve seçilmeyen metin. Klavye kontrolleri de korunur.
- Özgün üretilmiş WebP dünya ve nesne atlasları, perspektif yarış yolu, gerçekçi karakterler, bitkiler ve eşyalar; Canvas tabanlı 2.5D, tam bir 3D motor değildir.
- Bitki ve blok zincir bonusları ve kelimeyle kazanılan güçler; çift zıplama/yol noktaları; yarışta ataletsel direksiyon ve enerji; mutfakta istasyon çarpışması, genişleyen sipariş; hazine haritasında ortak hatıra toplama.
- Oda protokolü 23: eski sürümdeki arkadaşların sayfayı yenilemesi gerekir. Konuk komutlarına onay ve yeniden gönderim, yinelenen komutları tek işleme, eski hareketi sıfırlama.
- `node games/test.cjs`: motor, ağ şifreleme ve yeni mekaniklerin testleri.
- `npm install --no-save --no-package-lock playwright`, `npx playwright install chromium webkit`, ardından `node games/mobile-test.cjs` (alternatif `VT_BROWSER=webkit node games/mobile-test.cjs`). Dört mobil ekran boyutu, altı oyun, iki/dört izole tarayıcı istemcisi, sahte oda servisi, davet ve oda kodu, kapanma. Test gerçek kullanıcı veya üretim verisi kullanmaz. Fiziksel iOS Safari/PWA ve gerçek Supabase bağlantısıyla son kullanıcı testi ayrıca gerekir.

## v24 — Kelime Bahçesi
15 original botanical watercolor tiles, seeded shuffled word order, a non-repeating quiz cycle, picture prompts, 155 ms movement/merge animations and swipe recognition during touch movement. Solo has no time limit; friend matches keep the same timed rules. The other five games retain their v23 graphics and gameplay.

## v25 — Kelime Blokları
Botanical cream/sage board, eight matte tile colors, 17 shapes, 48 everyday vocabulary words, a non-repeating quiz cycle, lifted drag with a visible placement preview, snap-back on invalid release, 145 ms placement and 340 ms line clear effects. Solo is untimed, multiplayer is unchanged. Tap-to-place and keyboard controls remain.

## v27 — Forest Adventure
Seven original co-op forest levels with role-specific switches, physical vine gates, a held floor plate and partner release, a drawbridge, simultaneous seals, a moving ferry with passenger transport, rope platforms, and a finale that combines two mechanisms. Single-player uses explicit plate/seal activation. Players must reach the exit together. The shared time budget is 20 minutes, and checkpoint respawns preserve mechanism progress. Smooth accelerated movement, coyote time, buffered and variable-height double jumps, original illustrated environments and characters, bilingual actionable objectives, and synthesized music and effects. Guest movement is predicted locally with host state reconciliation; puzzles and wins remain host-authoritative. Both solo and paired playthroughs are replayed through real movement physics in the engine tests.

## v28 — expanded forest and art direction
Fourteen adventure stages, seven new cooperative maps and puzzles, a thirty-minute shared campaign timer, and distinct warm/cool scene palettes. All six games have coordinated main, secondary, background and status colours; the race and treasure scenes also use original illustrated art. The garden retains its fifteen botanical tiles. The block game retains its lifted placement preview and eight matte colours. Mobile tests check the contrast of the UI colour tokens in addition to geometry, input and room synchronisation. Every adventure stage is traversed with real simulated movement in both game modes.

## v29 — mobile recovery, more playable worlds and learning
- Four selectable race tracks with curved perspective, unique palettes and obstacle types; three treasure maps with alternating key and chest roles. Eight kitchen orders, an additional plating station and multi-step recipes; daily puzzle challenges alongside untimed free play; unlocked adventure stages can be replayed solo.
- Game questions use larger non-repeating pools. Wrong answers are added to the existing account-scoped review memory; game words are always present in the learning catalogue.
- Six new three-stage daily-life lessons, adaptive practice based on recent first-attempt accuracy, rotation between work, travel and kitchen, and local-only active practice time. Duel ratios and 20-second timer are unchanged.
- On mobile, visibility, orientation, pointer cancellation and connectivity events release controls. A room can resume via authenticated membership after refreshing the same tab; host saves a short-lived local checkpoint and remembers recent action IDs. A device change or long outage is not a guaranteed recovery. Existing game sessions must reload to use protocol 29. No database schema change is required.
- Tests traverse all fourteen adventure stages in solo/co-op, each treasure map with 1/2/4 players and all eight kitchen orders via actual movement, plus race tracks, puzzles, four mobile screen sizes and simulated rooms. The browser suite tests host/guest refresh and scene selection; actual physical devices and production-network latency remain manual checks.
