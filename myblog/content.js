// Sayfadaki yazıları, projeleri ve kişisel bilgileri buradan düzenleyebilirsin.
const PORTFOLIO = {
  defaultTheme: "vibrant",
  profile: {
    name: "Gül İslamoğlu",
    profilePhoto: "./assets/coding-workspace.png",
    profileImageAlt: "Kulaklık takarak kedisiyle birlikte bilgisayarında kod yazan anime tarzı bir karakter",
    role: "Full-stack developer · İş uygulamaları ve web ürünleri",
    intro: "İhlas Pazarlama A.Ş.'de ERP projesi geliştiriyorum. Kişisel projelerimde web ve uygulama teknolojileriyle çalışıyorum.",
    about: "İş süreçlerini daha anlaşılır ve kullanışlı hâle getiren yazılımlar geliştiriyorum. Şu anda İhlas Pazarlama A.Ş.'de bir ERP projesinde çalışıyor; kişisel projelerimde web ve uygulama fikirlerini hayata geçiriyorum.",
    education: "Kocaeli Üniversitesi Bilgisayar Mühendisliği bölümünden mezun",
    current: "İhlas Pazarlama A.Ş.'de ERP projesi geliştiriyorum. Bir yandan da kişisel web ve uygulama fikirlerimi hayata geçiriyorum.",
    contactIntro: "Bir proje, iş birliği için bana ulaşabilirsin.",
    interests: ["Dans", "Müzik", "Spor", "Yeni fikirler"],
    social: [
      { label: "GitHub", url: "https://github.com/gulslamoglu", shortLabel: "@gulslamoglu" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/nazire-g%C3%BCl-islamo%C4%9Flu-4a809321a", shortLabel: "LinkedIn profilim" },
      { label: "E-posta", url: "mailto:gulislamogluu@hotmail.com", shortLabel: "Bana e-posta gönder" }
    ]
  },
  skills: [
    { category: "İş uygulamaları", items: ["C#", ".NET", "Blazor", "SQL"] },
    { category: "Web", items: ["TypeScript", "JavaScript", "React", "Next.js"] },
    { category: "Diğer araçlar", items: ["Python", "Kotlin", "Supabase", "Git"] }
  ],
  projects: [
    {
      name: "IPAS ERP Management System",
      description: "İhlas Pazarlama A.Ş.'de üzerinde çalıştığım ERP yönetim sistemi projesi.",
      category: "İş projesi",
      status: "Şu an üzerinde çalışıyorum",
      stack: ["C#", ".NET", "ERP"],
      url: null
    },
    {
      name: "Aynı Gökyüzünde",
      description: "TypeScript ile geliştirdiğim kişisel uygulama projesi.",
      category: "Kişisel proje",
      status: "Geliştirme aşamasında",
      stack: ["TypeScript"],
      url: null
    },
    {
      name: "Engagement Memories Platform",
      description: "Davetlilerin fotoğraf, video ve ses yükleyebildiği; RSVP ve canlı paylaşım özellikleri olan etkinlik web uygulaması.",
      category: "Web uygulaması",
      status: "Yayında",
      stack: ["Next.js", "TypeScript", "Supabase"],
      url: "https://github.com/gulslamoglu/FatmaOkanEngagements"
    },
    {
      name: "Text Summarization & Graph",
      description: "Metinleri özetleyen ve cümleler arasındaki benzerliği grafik üzerinde gösteren masaüstü uygulaması.",
      category: "Yapay zekâ · NLP",
      status: "GitHub projesi",
      stack: ["Python", "NLTK", "NetworkX"],
      url: "https://github.com/gulslamoglu/text-summarization-and-graph-making-application"
    },
    {
      name: "Petlebi Scraper",
      description: "Ürün bilgilerini kategorilere göre toplayıp JSON ve MySQL'e aktaran web veri çekme projesi.",
      category: "Veri ve otomasyon",
      status: "GitHub projesi",
      stack: ["Python", "Scrapy", "MySQL"],
      url: "https://github.com/gulslamoglu/Scrapy-Ile-Veri-Cekme-Projesi"
    },
    {
      name: "Memory Card Game",
      description: "Üç seviyeli, zamanlayıcılı ve Firebase kimlik doğrulamalı Android hafıza oyunu.",
      category: "Mobil uygulama",
      status: "GitHub projesi",
      stack: ["Kotlin", "Android", "Firebase"],
      url: "https://github.com/gulslamoglu/Memory-Card-Game"
    },
    {
      name: "Nav2 Patrolling Robot",
      description: "Belirlenen noktaları otonom biçimde devriye gezen robot simülasyonu.",
      category: "Robotik",
      status: "GitHub projesi",
      stack: ["ROS 2", "C++", "Gazebo"],
      url: "https://github.com/gulslamoglu/gulslamoglu--Nav2-Project---build-a-Patrolling-Robot"
    }
  ],
  posts: [
    {
      slug: "yapay-zeka-ile-dusunmek",
      category: "Teknoloji",
      date: "24 Kasım 2026",
      readingTime: "3 dk okuma",
      title: "Yapay zekâdan gelen kodu projeye eklemeden önce",
      excerpt: "Bir kod önerisi işe başlatabilir; ama projeye uyup uymadığını anlamak hâlâ geliştiricinin işi.",
      content: [
        { type: "paragraph", text: "Bir hata mesajını açıklatmak, bir kod parçasının ne yaptığını sadeleştirmek ya da aynı işi yapan birkaç yaklaşımı karşılaştırmak için yapay zekâdan yardım alınabiliyor. Bu, özellikle konuya nereden başlayacağını kestiremediğin anlarda işe yarıyor. Yine de ekranda çalışan bir örnek, kullandığın projede doğru çözüm olduğu anlamına gelmiyor." },
        { type: "heading", text: "Önce sorunu tarif etmek" },
        { type: "paragraph", text: "“Bana bunu yap” demek yerine, şu an ne olduğunu ve ne olmasını beklediğini yazmak daha iyi sonuç veriyor. Hata hangi adımda çıkıyor? İlgili kodun görevi ne? Projede zaten kullanılan bir yöntem var mı? Bu bilgileri eklemek cevabı sihirli biçimde kusursuz yapmıyor ama alakasız önerileri azaltıyor." },
        { type: "paragraph", text: "Bir de kapsamı baştan sınırlamak önemli. Yalnızca bir fonksiyon için yardım isterken bütün dosyayı yeniden yazan bir yanıt almak, küçük bir işi gereksiz yere büyütebilir. İstenen değişikliği ve değişmemesi gereken davranışları netleştirmek, incelemeyi de kolaylaştırıyor." },
        { type: "heading", text: "Çalışıyor olması yeterli mi?" },
        { type: "paragraph", text: "Öneriyi projeye almadan önce çevresine bakmak gerekiyor: kullanılan kütüphanenin sürümüyle uyumlu mu, mevcut kodun yaklaşımını bozuyor mu, beklenmeyen bir durumda ne yapıyor? Örnek kod tek başına derlenebilir; ama uygulamadaki veri akışını ya da kullanıcıdan gelen hatalı girdileri hesaba katmayabilir." },
        { type: "paragraph", text: "Bazen yanıt, bilgisayarda yüklü olmayan daha yeni bir kütüphane sürümünü varsayar. Bazen de örnekteki çözüm, projede zaten bulunan bir yardımcı metodu gözden kaçırır. Bu yüzden küçük bir değişiklikte bile çevresindeki dosyalara bakmak ve kullanılan aracın dokümantasyonunu açmak zaman kazandırıyor." },
        { type: "list", items: ["Öneri hangi varsayımlara dayanıyor?", "Mevcut projedeki benzer kodla tutarlı mı?", "Değişiklikten sonra ilgili testleri ve hata durumlarını kontrol ettim mi?"] },
        { type: "heading", text: "Paylaşılan bilgiye dikkat" },
        { type: "paragraph", text: "İş kodu, müşteri bilgisi, erişim anahtarı ya da şirket içinde kalması gereken bir veriyi dışarıdaki bir araca yapıştırmamak gerekiyor. Bir sorunu anlatmak için örnek gerekiyorsa, özel isimleri ve gerçek verileri çıkarıp küçük, bağımsız bir örnek hazırlamak daha güvenli. Hangi araçların kullanılabileceği konusunda iş yerinin kurallarını da kontrol etmek şart." },
        { type: "heading", text: "Son kontrol yine bende" },
        { type: "paragraph", text: "Yapay zekâ hızlı bir açıklama veya başlangıç noktası verebilir; ama çıkan kodun sorumluluğunu alamaz. Bir öneriyi projeye eklemeden önce neden çalıştığını anlamak ve değişikliğin etkisini test etmek gerekiyor. Bu ikisini yapamıyorsam, cevabı kopyalayıp geçmek yerine önce eksik kalan kısmı netleştiriyorum." }
      ]
    },
    {
      slug: "dijital-notlar-ve-merak",
      category: "Üretkenlik",
      date: "12 Ekim 2026",
      readingTime: "3 dk okuma",
      title: "Not uygulamasında düzen kurmak da bir iş",
      excerpt: "Klasörleri ve etiketleri ayarlamak kolay; asıl mesele, aradığın notu ihtiyaç duyduğunda bulabilmek.",
      content: [
        { type: "paragraph", text: "Not uygulamasını açıp klasörleri düzenlemek, etiket seçmek ve renkleri ayarlamak insana bir şeyleri yoluna koyuyormuş hissi veriyor. Sonra aradığın notu bulamayınca o düzenin sana pek yardım etmediğini görüyorsun. Bence iyi bir not sistemi önce gösterişli değil, aranabilir olmalı." },
        { type: "heading", text: "Notu bulmayı kolaylaştır" },
        { type: "paragraph", text: "Başlığa “Fikirler” yazmak yerine, birkaç hafta sonra aratacağın kelimeyi kullanmak işe yarıyor. Not bir hata çözümüyle ilgiliyse kullandığın araç ya da hata mesajından bir parça başlıkta yer alabilir. Bir bağlantıyı kaydediyorsan yanına neden sakladığını da ekle; tek başına URL, çoğu zaman nereden geldiğini hatırlatmaya yetmiyor." },
        { type: "paragraph", text: "Her notun uzun olması gerekmiyor. Bir kod parçasının yanına hangi durumda işe yaradığını, bir makalenin yanına da hangi soruya cevap ararken bulduğunu yazmak yeterli olabilir. Bu küçük bağlam, notu daha sonra yeniden okumayı kolaylaştırıyor." },
        { type: "paragraph", text: "Örneğin bir hata notuna “şu komutu çalıştırınca bu mesaj çıktı, şu ayarı değiştirince düzeldi” diye yazmak, aylar sonra aynı sorunla karşılaşınca çok daha işe yarar. Öğrendiğim bir konuyu kaydederken de yalnızca bağlantıyı saklamak yerine kendi cümlelerimle ne anladığımı eklemeyi tercih ediyorum." },
        { type: "heading", text: "Her şeyi kategorilere ayırmak şart değil" },
        { type: "paragraph", text: "Klasör sayısı arttıkça yeni bir notu nereye koyacağına karar vermek de uzuyor. Birkaç ana başlıkla başlayıp aramayı ve etiketleri destek olarak kullanmak daha pratik. Bir konu gerçekten büyüyüp kendi başına bir alan hâline gelirse o zaman ayrı bir bölüm açılabilir." },
        { type: "heading", text: "Arada temizle, ama takvime bağlama" },
        { type: "paragraph", text: "Artık işine yaramayan taslakları silmek ya da güncelliğini kaybeden bir bağlantıyı işaretlemek düzeni koruyor. Bunu her hafta yapılacak yeni bir göreve çevirmeye gerek yok; aradığın şeyi bulmak zorlaşmaya başladıysa kısa bir temizlik yeter. Sonuçta notların amacı başka bir sistemi yönetmek değil, düşünürken işini kolaylaştırmak." }
      ]
    },
    {
      slug: "webde-kucuk-detaylar",
      category: "Web",
      date: "8 Eylül 2026",
      readingTime: "3 dk okuma",
      title: "Bir web ekranında kullanıcıyı bekletmemek",
      excerpt: "Bir butona bastıktan sonra ne olduğunu anlamak, çoğu zaman ekrana yeni özellik eklemekten daha önemli.",
      content: [
        { type: "paragraph", text: "Bir web ekranında en sevmediğim anlardan biri, bir düğmeye basıp sonra hiçbir şey olup olmadığını anlamaya çalışmak. İstek sunucuya mı gitti, sayfa mı takıldı, yoksa tıklamam mı algılanmadı? Küçük görünen bu belirsizlik, kullanıcıyı aynı düğmeye tekrar tekrar bastırabiliyor." },
        { type: "heading", text: "Ekranın durumunu göster" },
        { type: "paragraph", text: "Bir işlem birkaç saniye sürecekse yüklenme işareti ve kısa bir açıklama beklemeyi daha anlaşılır kılıyor. İşlem tamamlandığında neyin değiştiğini söylemek, hata varsa da kullanıcıya yalnızca “bir şeyler ters gitti” dememek gerekiyor. Mesaj, ne olduğunu ve mümkünse bir sonraki adımın ne olduğunu anlatmalı." },
        { type: "paragraph", text: "Örneğin kaydetme isteği sürerken düğmenin durumunu değiştirmek ve tekrar tıklamayı önlemek, aynı işlemin iki kez gönderilmesini engelleyebilir. İşlem bitince kısa bir onay vermek de kullanıcının sayfayı yenileyip sonucu yeniden aramasına gerek bırakmaz. Bunlar küçük arayüz ayrıntıları gibi görünse de uygulamanın güvenilir hissedilmesine doğrudan etki ediyor." },
        { type: "paragraph", text: "Boş ekranlar da aynı özeni istiyor. Liste henüz dolmadıysa bunun yeni bir hesap olduğu mu, yoksa aramanın sonuç bulamadığı mı belli olmalı. Duruma göre “Henüz kayıt yok” veya “Bu aramayla eşleşen sonuç bulunamadı” gibi kısa bir açıklama ve gerekiyorsa bir eylem sunulabilir." },
        { type: "heading", text: "Tasarım sadece renkten ibaret değil" },
        { type: "paragraph", text: "Butonun gerçekten buton gibi görünmesi, klavyeyle gezerken odağın nerede olduğunun anlaşılması ve metnin küçük ekranda rahat okunması da tasarım kararları. Renk tek başına anlam taşımamalı; örneğin hata durumunu yalnızca kırmızıyla göstermek, o rengi ayırt edemeyen kullanıcıya yeterli bilgi vermiyor." },
        { type: "heading", text: "Bir değişiklikten sonra yeniden dene" },
        { type: "paragraph", text: "Yeni bir arayüzü sadece normal akışta kontrol etmek kolay. Aynı alan boşken, veri yüklenemediğinde, ekrana klavyeyle ulaşırken ve telefonda kullanırken de denemek gerekiyor. Bu kontrollerin her biri ayrı bir özellik eklemekten ibaret değil; mevcut özelliğin farklı koşullarda anlaşılır kalıp kalmadığını gösteriyor." },
        { type: "paragraph", text: "Bir ekranı bitmiş saymadan önce kendime şunu soruyorum: Kullanıcı yaptığı işlemin sonucunu görebiliyor mu? Cevap net değilse, önce o noktayı düzeltmek genellikle yeni bir görsel efekt eklemekten daha faydalı." }
      ]
    }
  ]
};
