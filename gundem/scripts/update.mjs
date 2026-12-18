// Günün sayısını üretir: kaynakları topla → konu seç → metinleri al → yaz → doğrula → kaydet.
import { pathToFileURL } from "node:url";
import { withText } from "./lib/articles.mjs";
import { readFeeds } from "./lib/feeds.mjs";
import { readReferences } from "./lib/references.mjs";
import { readIndex, saveDay, slugify } from "./lib/store.mjs";
import { assignOrigins, bodyOf, countOrigins, verifyBrief, verifyPost } from "./lib/verify.mjs";

// Ücretsiz Gemini hakkı biterse akış o ana kadar hazırlananları kaydeder.
const MAX_NEWS = 10;
const MAX_BRIEFS = 40;
// Blog şimdilik kapalı. Açmak için örneğin [1, 3, 5] yaz: Pazartesi, Çarşamba, Cuma birer yazı.
const BLOG_DAYS = [];
const MAX_SOURCES = 5;
const MAX_BACKGROUND = 2;
const MAX_ATTEMPTS = 3;
const WORDS_PER_MINUTE = 180;

export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });

// Yayıncıları sırayla dolaşır ki sınırlı kontenjan tek yayıncıyla dolmasın.
function pickItems(ids, byId) {
  const groups = Map.groupBy([...new Set(ids)].flatMap((id) => byId.get(id) ?? []), (item) => item.publisher);
  const picked = [];
  for (let round = 0; picked.length < MAX_SOURCES; round += 1) {
    const row = [...groups.values()].flatMap((group) => group[round] ?? []);
    if (!row.length) break;
    picked.push(...row);
  }
  return picked.slice(0, MAX_SOURCES);
}

// Seçicinin kaçırdığı, aynı olayı başka yayıncıdan veren haberleri başlık benzerliğiyle ekler.
const words = (text) => new Set(text.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((word) => word.length >= 4));
export function addSimilar(event, items, max = 4) {
  const chosen = event.item_ids.map((id) => items.find((item) => item.id === id)).filter(Boolean);
  if (!chosen.length) return event;
  const target = words(chosen.map((item) => item.title).join(" "));
  const publishers = new Set(chosen.map((item) => item.publisher));
  const extra = items
    .filter((item) => !publishers.has(item.publisher))
    .map((item) => {
      const own = words(item.title);
      const shared = [...own].filter((word) => target.has(word)).length;
      return { item, shared, score: shared / Math.max(1, Math.min(own.size, target.size)) };
    })
    .filter(({ shared, score }) => shared >= 3 && score >= 0.4)
    .sort((a, b) => b.score - a.score)
    .filter(({ item }) => !publishers.has(item.publisher) && publishers.add(item.publisher))
    .slice(0, max)
    .map(({ item }) => item.id);
  return { ...event, item_ids: [...event.item_ids, ...extra] };
}

async function newsSources(event, byId) {
  const main = await Promise.all(pickItems(event.item_ids, byId).map(withText));
  if (!main.length) return null;
  // Tek bağımsız kaynakta kalan olay da yazılır; her bilgisi kaynağın adıyla verilir ve "Tek kaynak" diye işaretlenir.
  event.single = countOrigins(assignOrigins(main)) < 2;
  const background = event.background_ids.filter((id) => !event.item_ids.includes(id))
    .flatMap((id) => byId.get(id) ?? []).slice(0, MAX_BACKGROUND);
  return assignOrigins([...main, ...await Promise.all(background.map(withText))]);
}

async function blogSources(topic) {
  const sources = assignOrigins(await readReferences(topic.urls, MAX_SOURCES));
  return countOrigins(sources) < 2 ? null : sources;
}

async function createPost(kind, plan, sources, ai) {
  let feedback;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const draft = await ai.write(kind, plan, sources, feedback);
    const { problems, claims } = verifyPost(draft, sources, { singleSource: Boolean(plan.single) });
    // Kod denetiminden geçmeyen taslak için model denetimine para harcama.
    if (!problems.length) problems.push(...await ai.check(draft, sources));
    if (!problems.length) return { ...draft, claims };
    console.log(`  ${attempt}. taslakta ${problems.length} sorun:\n${problems.map((p) => `   - ${p}`).join("\n")}`);
    feedback = { draft, problems };
  }
  return null;
}

// Planları sırayla dener, `max` yazı yayımlanabilir olunca durur.
async function createPosts(kind, plans, max, findSources, ai) {
  const posts = [];
  for (const plan of plans) {
    if (posts.length === max) break;
    console.log(`\n[${kind} / ${plan.category}] ${plan.subject}`);
    try {
      const sources = await findSources(plan);
      if (!sources) { console.log("  Atlandı: kaynak metni alınamadı."); continue; }
      if (plan.single) console.log("  Tek kaynak: her bilgi kaynağın adıyla yazılacak.");
      const post = await createPost(kind, plan, sources, ai);
      if (!post) { console.log("  Atlandı: doğrulamadan geçmedi."); continue; }
      const { title, summary, intro, sections, closing, claims } = post;
      const base = slugify(title);
      posts.push({
        slug: posts.some((other) => other.slug === base) ? `${base}-${posts.length + 1}` : base,
        category: plan.category, title, summary,
        minutes: Math.max(1, Math.round(bodyOf(post).split(/\s+/).length / WORDS_PER_MINUTE)),
        intro, sections, closing, claims,
        ...(plan.single ? { single: true } : {}),
        sources: sources.map((source) => ({
          publisher: source.publisher, title: source.title, url: source.url,
          published: source.published, accessed: source.accessed,
        })),
      });
      console.log(`  Hazır: ${title}`);
    } catch (error) {
      // Bir yazıdaki hata diğerlerini düşürmesin; hiç haber çıkmazsa aşağıda bildirilir.
      console.error(`  Hata: ${error.message}`);
      // Günlük ücretsiz hak bittiyse yeni yazı denemenin anlamı yok.
      if (error.name === "QuotaError") break;
    }
  }
  return posts;
}

// Uzun yazısı olmayan haberler: başlık, bir iki cümle ve kaynaklar.
async function createBriefs(items, byId, news, covered, ai) {
  const used = new Set(news.flatMap((post) => post.sources.map((source) => source.url)));
  const drafts = (await ai.briefs(items, covered))
    .map((brief) => ({ ...brief, items: [...new Set(brief.item_ids)].flatMap((id) => byId.get(id) ?? []) }))
    .filter((brief) => !brief.items.some((item) => used.has(item.url)) && verifyBrief(brief, brief.items));
  const wrong = new Set(await ai.checkBriefs(drafts));
  return drafts.filter((_, index) => !wrong.has(index + 1)).slice(0, MAX_BRIEFS).map(({ category, title, text, items: found }) => ({
    category, title, text,
    // Her yayıncıdan bir bağlantı yeter.
    sources: [...new Map(found.map((item) => [item.publisher, item])).values()]
      .map(({ publisher, title: original, url, published }) => ({ publisher, title: original, url, published })),
  }));
}

const blogCount = (date) => (BLOG_DAYS.includes(new Date(`${date}T12:00:00Z`).getUTCDay()) ? 1 : 0);

export async function buildEdition({ items, ai, date, maxBlog = blogCount(date) }) {
  const past = (await readIndex()).days.filter((day) => day.date !== date);
  const titles = (days, kind) => days.flatMap((day) => day[kind].map((post) => post.title));
  const byId = new Map(items.map((item) => [item.id, item]));

  const events = (await ai.select(items, titles(past.slice(0, 5), "news"))).map((event) => addSimilar(event, items));
  const news = await createPosts("haber", events.map((event) => ({ ...event, subject: event.event })),
    MAX_NEWS, (event) => newsSources(event, byId), ai);
  if (!news.length) throw new Error("Bugün doğrulanmış haber üretilemedi; site son sayıda kaldı.");

  let briefs = [];
  try {
    briefs = await createBriefs(items, byId, news,
      [...news.map((post) => post.title), ...past.slice(0, 3).flatMap((day) => day.briefs ?? [])], ai);
  } catch (error) {
    console.error(`Kısa haberler hazırlanamadı: ${error.message}`);
  }

  let blog = [];
  if (maxBlog) try {
    const topics = await ai.topics(titles(past, "blog"));
    blog = await createPosts("blog", topics.map((topic) => ({ ...topic, subject: topic.topic })), maxBlog, blogSources, ai);
  } catch (error) {
    // Blog konusu çıkmazsa günün haberleri yine yayımlansın.
    console.error(`Blog konuları alınamadı: ${error.message}`);
  }
  await saveDay(date, { news, blog, briefs });
  console.log(`\n${date}: ${news.length} haber, ${briefs.length} kısa haber, ${blog.length} blog yazısı kaydedildi.`);
}

async function main() {
  const date = today();
  const { days } = await readIndex();
  if (days.some((day) => day.date === date) && !process.argv.includes("--force")) {
    console.log(`${date} sayısı zaten var. Yeniden üretmek için --force kullan.`);
    return;
  }
  // Ücretsiz Gemini öncelikli; ücretli Claude yalnızca Gemini anahtarı yoksa kullanılır.
  let ai;
  if (process.env.GEMINI_API_KEY) ai = (await import("./lib/gemini.mjs")).gemini;
  else if (process.env.ANTHROPIC_API_KEY) ai = (await import("./lib/ai.mjs")).claude;
  else throw new Error("GEMINI_API_KEY tanımlı değil. Repo ayarlarında Secrets and variables > Actions altında ekle.");
  const items = await readFeeds();
  console.log(`${items.length} haber toplandı.`);
  await buildEdition({ items, ai, date });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
