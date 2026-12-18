// RSS kaynaklarını okur ve ortak bir haber biçimine çevirir.
import Parser from "rss-parser";

export const USER_AGENT = "Mozilla/5.0 (compatible; GundemDigest/1.0)";

// `publisher` bağımsızlık ölçütüdür: aynı yayıncının iki akışı tek kaynak sayılır.
export const FEEDS = [
  // Dünya
  ["BBC", "https://feeds.bbci.co.uk/news/world/rss.xml"],
  ["BBC", "https://feeds.bbci.co.uk/news/business/rss.xml"],
  ["BBC", "https://feeds.bbci.co.uk/news/technology/rss.xml"],
  ["BBC", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"],
  ["BBC", "https://feeds.bbci.co.uk/turkce/rss.xml"],
  ["DW", "https://rss.dw.com/rdf/rss-en-all"],
  ["DW", "https://rss.dw.com/rdf/rss-tur-all"],
  ["NPR", "https://feeds.npr.org/1004/rss.xml"],
  ["NPR", "https://feeds.npr.org/1006/rss.xml"],
  ["NPR", "https://feeds.npr.org/1019/rss.xml"],
  ["Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml"],
  ["France 24", "https://www.france24.com/en/rss"],
  ["Anadolu Ajansı", "https://www.aa.com.tr/tr/rss/default?cat=guncel"],
  ["Anadolu Ajansı", "https://www.aa.com.tr/tr/rss/default?cat=ekonomi"],
  ["Anadolu Ajansı", "https://www.aa.com.tr/tr/rss/default?cat=bilim-teknoloji"],
  // Türkiye
  ["TRT Haber", "https://www.trthaber.com/manset_articles.rss"],
  ["TRT Haber", "https://www.trthaber.com/ekonomi_articles.rss"],
  ["TRT Haber", "https://www.trthaber.com/bilim_teknoloji_articles.rss"],
  ["NTV", "https://www.ntv.com.tr/turkiye.rss"],
  ["NTV", "https://www.ntv.com.tr/yasam.rss"],
  ["NTV", "https://www.ntv.com.tr/saglik.rss"],
  ["Habertürk", "https://www.haberturk.com/rss"],
  ["Cumhuriyet", "https://www.cumhuriyet.com.tr/rss/son_dakika.xml"],
  ["Sözcü", "https://www.sozcu.com.tr/feeds-rss-category-sozcu"],
  ["Bloomberg HT", "https://www.bloomberght.com/rss"],
  // Ekonomi
  ["CNBC", "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114"],
  ["CNBC", "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=19854910"],
  ["CNBC", "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=20910258"],
  // Teknoloji
  ["Ars Technica", "https://feeds.arstechnica.com/arstechnica/index"],
  ["The Verge", "https://www.theverge.com/rss/index.xml"],
  ["TechCrunch", "https://techcrunch.com/feed/"],
  ["Wired", "https://www.wired.com/feed/rss"],
  ["The Register", "https://www.theregister.com/headlines.atom"],
  ["Engadget", "https://www.engadget.com/rss.xml"],
  ["Webrazzi", "https://webrazzi.com/feed/"],
  // Yeni uygulama, ürün ve özellikler
  ["9to5Google", "https://9to5google.com/feed/"],
  ["MacRumors", "https://feeds.macrumors.com/MacRumors-All"],
  ["Android Authority", "https://www.androidauthority.com/feed/"],
  ["Gizmodo", "https://gizmodo.com/feed"],
  ["The Decoder", "https://the-decoder.com/feed/"],
  ["ShiftDelete", "https://shiftdelete.net/feed"],
  ["DonanımHaber", "https://www.donanimhaber.com/rss/tum/"],
  // Bilim
  ["Evrim Ağacı", "https://evrimagaci.org/rss.xml"],
  ["Space.com", "https://www.space.com/feeds/all"],
  ["Nature", "https://www.nature.com/nature.rss"],
  ["Phys.org", "https://phys.org/rss-feed/"],
  // Birincil (resmî) kaynaklar
  ["Google", "https://blog.google/rss/"],
  ["Apple", "https://www.apple.com/newsroom/rss-feed.rss"],
  ["OpenAI", "https://openai.com/news/rss.xml"],
  ["Meta", "https://about.fb.com/news/feed/"],
  ["Spotify", "https://newsroom.spotify.com/feed/"],
  ["NASA", "https://www.nasa.gov/news-release/feed/"],
  ["Avrupa Merkez Bankası", "https://www.ecb.europa.eu/rss/press.html"],
  ["ABD Merkez Bankası (Fed)", "https://www.federalreserve.gov/feeds/press_all.xml"],
  ["Avrupa Komisyonu", "https://ec.europa.eu/commission/presscorner/api/rss?language=en&pagesize=50"],
].map(([publisher, url]) => ({ publisher, url }));

const parser = new Parser({ customFields: { item: ["dc:date", "description"] } });

export const clean = (value) =>
  String(value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

// İzleme parametrelerini atar; aynı haberin kopyalarını tek adreste toplar.
export function cleanUrl(value) {
  try {
    const url = new URL(String(value).trim());
    if (!/^https?:$/.test(url.protocol)) return null;
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|at_|ftag|ns_|maca$)/i.test(key)) url.searchParams.delete(key);
    }
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

async function readFeed({ publisher, url }, since, now) {
  const response = await fetch(url, {
    headers: { "user-agent": USER_AGENT },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const feed = await parser.parseString(await response.text());
  return feed.items.flatMap((item) => {
    const published = Date.parse(item.isoDate ?? item.pubDate ?? item["dc:date"] ?? "");
    const link = cleanUrl(item.link);
    const title = clean(item.title);
    // Tarihi veya bağlantısı olmayan haber kaynak gösterilemeyeceği için alınmaz.
    if (!link || !title || !(published >= since && published <= now + 3_600_000)) return [];
    return [{
      publisher, title, url: link,
      published: new Date(published).toISOString(),
      summary: clean(item.contentSnippet ?? item.description ?? item.summary).slice(0, 500),
    }];
  });
}

export async function readFeeds({ hours = 36, now = Date.now() } = {}) {
  const since = now - hours * 3_600_000;
  const results = await Promise.allSettled(FEEDS.map((feed) => readFeed(feed, since, now)));
  const byUrl = new Map();
  results.forEach((result, index) => {
    const feed = FEEDS[index];
    if (result.status === "rejected") {
      console.warn(`! ${feed.publisher} okunamadı (${feed.url}): ${result.reason.message}`);
      return;
    }
    for (const item of result.value) if (!byUrl.has(item.url)) byUrl.set(item.url, item);
  });
  return [...byUrl.values()]
    .sort((a, b) => b.published.localeCompare(a.published))
    .map((item, index) => ({ id: index + 1, ...item }));
}
