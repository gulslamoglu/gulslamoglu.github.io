# Gül İslamoğlu — kişisel site

Site statik HTML, CSS ve JavaScript ile hazırlanmıştır; GitHub Pages üzerinde `/myblog/` yolunda çalışabilir.

## İçerik ekleme ve düzenleme

Günlük içerik değişiklikleri için yalnızca [`content.js`](./content.js) dosyasını düzenle:

- `profile`: tanıtım, eğitim bilgisi, şu an ne yaptığın, ilgi alanları ve iletişim bağlantıları.
- Profil görseli `assets/coding-workspace.png` konumundadır. Görseli değiştirmek için yeni dosyanı `assets` klasörüne ekleyip `profilePhoto` değerini ve erişilebilir açıklama olan `profileImageAlt` değerini düzenle.
- `skills`: alan başlıkları altında listelenen teknoloji ve araçlar. Her grup `category` ve `items` alanlarından oluşur; örneğin `{ category: "Web", items: ["TypeScript", "React"] }`.
- `projects`: yeni proje eklemek için listenin sonuna bir nesne ekle. `name`, `description`, `category`, `status`, `stack` ve `url` alanlarını doldur. Paylaşılabilir bir sayfa yoksa `url: null` kullan.
- `posts`: yeni yazı eklemek için `slug`, `title`, `date`, `category`, `readingTime`, `excerpt` ve `content` alanlarıyla bir nesne ekle. `content` blokları `paragraph`, `heading`, `quote` veya `list` olabilir.

Örnek proje:

```js
{
  name: "Yeni Projem",
  description: "Ne yaptığını kısaca anlat.",
  category: "Web uygulaması",
  status: "Geliştirme aşamasında",
  stack: ["TypeScript", "React"],
  url: "https://github.com/kullanici/proje"
}
```

Üst menüden dört görünüm seçebilirsin: **Canlı**, **Sıcak editoryal**, **Kıyı** ve **Narenciye**. Açılışta kullanılan görünümü `content.js` içindeki `defaultTheme` belirler: `vibrant`, `creative`, `lagoon` veya `citrus`. Proje listesinin ilk öğesi öne çıkan proje olarak gösterilir. Bölümler kaydırdıkça animasyonla görünür; cihazda hareket azaltma tercihi açıksa animasyonlar devre dışı kalır.
