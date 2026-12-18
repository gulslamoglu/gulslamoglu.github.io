# Gündem

Her gün üç bölüm üreten Türkçe statik site: en fazla 10 uzun haber (Türkiye, dünya, yeni çıkanlar, teknoloji, bilim, ekonomi), en fazla 45 kısa haber (Kısa kısa) ve haberlerden bağımsız en fazla 2 genel kültür yazısı (Blog). Bütün yazılar kaynaklıdır. Sunucu yoktur: GitHub Actions içeriği JSON olarak repoya yazar, GitHub Pages yayınlar.

Adres: https://gulslamoglu.github.io/gundem/

## Klasör yapısı

```
.github/workflows/gundem.yml   Günlük iş akışı (GitHub yalnızca repo kökünde arar)
.github/workflows/gundem-kurlar.yml   Hafta içi kur güncellemesi (anahtar gerekmez)
gundem/
  index.html, styles.css, app.js   Arayüz
  themes.js                        Renk temaları (ziyaretçi üst menüdeki Tema düğmesiyle seçer)
  art.js                           Bölüm çizimleri
  data/index.json                  Arşiv dizini
  data/days/YYYY-AA-GG.json        Günlük sayılar
  data/kurlar.json                 Merkez Bankası kurları (son 30 bülten)
  scripts/rates.mjs, lib/rates.mjs Kur bültenini indirme ve okuma
  scripts/update.mjs               Akışın tamamı
  scripts/lib/feeds.mjs            RSS kaynakları ve okuyucu
  scripts/lib/articles.mjs         Sayfa metnini çıkarma
  scripts/lib/references.mjs       Blog yazılarında kullanılabilen başvuru siteleri
  scripts/lib/prompts.mjs          Yazım kuralları, haber seçimi, kısa haberler, blog konusu, denetim
  scripts/lib/gemini.mjs           Ücretsiz Gemini bağlantısı (varsayılan)
  scripts/lib/ai.mjs               Ücretli Claude bağlantısı (isteğe bağlı)
  scripts/lib/verify.mjs           Kodla doğruluk kontrolü
  scripts/lib/store.mjs            JSON kaydı
  scripts/test.mjs                 Testler
```

## Kurulum

Yazılar Google'ın ücretsiz Gemini planıyla hazırlanır; para ödenmez.

1. https://aistudio.google.com adresinde Google hesabınla giriş yap ve **Get API key** ile ücretsiz bir anahtar oluştur. Faturalandırma (billing) açma; açmazsan ücretsiz planda kalırsın.
2. GitHub'da repo → **Settings → Secrets and variables → Actions → New repository secret**. Ad: `GEMINI_API_KEY`, değer: anahtar.
3. **Actions → Gündem günlük güncelleme → Run workflow** ile dene. Bugünün sayısı varsa `force` kutusunu işaretle.

Anahtar koda, siteye veya tarayıcıya girmez; yalnızca GitHub Actions içindeki üretim adımında kullanılır. Anahtar yoksa iş akışı hata verir, site son sayıyla yayında kalır.

Yazıları `gemini-flash-latest`, seçim ve denetimi `gemini-flash-lite-latest` yapar. Google model adlarını değiştirirse aynı sayfadaki **Variables** sekmesine `GEMINI_MODEL` ve `GEMINI_HELPER_MODEL` ekle. Hangi modellerin ücretsiz olduğu ve günlük sınırlar AI Studio'da görünür.

İstersen ücretli Claude da kullanılabilir: `GEMINI_API_KEY` yoksa `ANTHROPIC_API_KEY` aranır (model için `CLAUDE_MODEL`).

## Maliyet ve sınırlar

Gemini ücretsiz planında ödeme yok, ama günlük istek sınırı var. Bu yüzden her gün 6 uzun haber, en fazla 25 kısa haber ve Pazartesi, Çarşamba, Cuma birer blog yazısı hazırlanır (`scripts/update.mjs` başındaki sayılar). Sınıra takılınca akış bekleyip tekrar dener; günlük hak biterse o ana kadar hazırlananları kaydeder. Ücretsiz planda Google gönderilen metinleri modellerini geliştirmek için kullanabilir; gönderilen yalnızca herkese açık haber metinleridir.

Kurlar ücretsizdir: Merkez Bankası bülteninden (`https://www.tcmb.gov.tr/kurlar/today.xml`) olduğu gibi alınır, yapay zekâ kullanılmaz. Hafta içi 16.17’de güncellenir; elle çalıştırmak için `npm run rates`.

## Doğruluk nasıl korunuyor?

1. Her uzun yazı en az iki bağımsız yayıncı ister. Blog yazıları yalnızca `references.mjs` içindeki sitelere dayanır; Wikipedia tek başına yetmez. Metinleri büyük oranda aynı olan haberler (ajans kopyası) tek kaynak sayılır.
2. Yazar model yalnızca kaynak metinlerini kullanır ve her bilgi için birebir alıntı verir.
3. Kod, alıntıları kaynakta harfi harfine arar; yazıdaki her sayının kaynaklarda geçtiğini kontrol eder. Ana bilgi iki bağımsız kaynak ister. Tek kaynaklı bilgide yayıncı adı aranır.
4. Ayrı bir model çağrısı yazıyı cümle cümle kaynaklarla karşılaştırır.
5. Sorun varsa yazı en fazla iki kez düzeltilir. Hâlâ sorunluysa yayımlanmaz.

Kısa haberler haberin tamamından değil, yayıncıların başlık ve özetlerinden yazılır. Kod sayıları karşılaştırır, ayrı bir model çağrısı hatalı olanları eler. Tek yayıncıda bulunanlar sitede "Tek kaynak" diye işaretlenir.

Bu kontroller hata olasılığını düşürür, sıfırlamaz. Kaynakların hepsi yanılıyorsa yazı da yanılır.

## Yazı düzeltme veya silme

`data/days/` altındaki ilgili günü düzenle. Yazıyı silersen aynı kaydı `data/index.json` içinden de çıkar. Haberler `news`, kısa haberler `briefs`, blog yazıları `blog` listesindedir.

## Yerelde çalıştırma

```
npm ci
npm test
npx http-server .. -p 8080      # http://localhost:8080/gundem/
npm run update -- --force       # ANTHROPIC_API_KEY ortam değişkeni gerekir
```
