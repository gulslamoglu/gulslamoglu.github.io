import { art } from "./art.js";

const ORDER = ["Türkiye", "Dünya", "Ekonomi", "Yeni çıkanlar", "Teknoloji", "Bilim"];
const { THEMES, current, choose } = window.gundemThemes;
const COLORS = {};
// Bölüm renklerini seçili temadan alır.
function useTheme(theme) {
  const [tr, world, economy, fresh, tech, science, history] = theme.cats;
  Object.assign(COLORS, {
    "Türkiye": tr, "Dünya": world, "Ekonomi": economy,
    "Yeni çıkanlar": fresh, "Teknoloji": tech, "Bilim": science,
    "Tarih": history, "Kültür ve sanat": tech, "Günlük hayat": economy,
  });
}
useTheme(THEMES[current()]);
const main = document.querySelector("main");

// Metinler dış kaynaktan beslendiği için HTML olarak değil, düz metin olarak eklenir.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value != null) node.setAttribute(key === "className" ? "class" : key, value);
  }
  node.append(...children.flat(3).filter((child) => child != null));
  return node;
}

async function load(path) {
  const response = await fetch(`./data/${path}`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

// Gün anahtarları saat dilimi kaymasın diye UTC öğleninde okunur.
const dayName = (date, options = { weekday: "long" }) => new Date(`${date}T12:00:00Z`)
  .toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC", ...options });
const sourceDate = (iso, year) => new Date(iso)
  .toLocaleDateString("tr-TR", { day: "numeric", month: "long", year, timeZone: "Europe/Istanbul" });

const tint = (category) => `--c:${COLORS[category] ?? "var(--yellow)"}`;
const tag = (category) => el("span", { className: "tag", style: tint(category) }, category);
const link = (kind, date, post) => `#/${kind}/${date}/${post.slug}`;
const external = (url, text) => el("a", { href: url, target: "_blank", rel: "noopener noreferrer" }, text);
// Blog şimdilik kapalı: menüde, ana sayfada ve arşivde görünmez; eski yazılar silinmedi. Açmak için true yap.
const SHOW_BLOG = false;
const blogEntries = (days) => days.flatMap(({ date, blog }) => blog.map((post) => ({ date, post })));

// Yazının, aynı gün aynı bölümdeki haberler arasındaki sırası; çizimi bu belirler.
const orderOf = (posts, post) => posts.filter(({ category }) => category === post.category).indexOf(post);

const tile = (date, posts, post, level, className) => el("article", { className: `tile ${className}`, style: tint(post.category) },
  art(post.category, orderOf(posts, post)),
  el("div", { className: "tile-text" },
    el("span", { className: "cat" }, post.category),
    el(level, {}, el("a", { href: link("haber", date, post) }, post.title)),
    el("p", {}, post.summary)));

const story = (kind, date, post) => el("li", {}, tag(post.category),
  el("h3", {}, el("a", { href: link(kind, date, post) }, post.title)), el("p", {}, post.summary));

// Merkez Bankası kurları; dosya yoksa ya da okunamazsa kutu hiç gösterilmez.
async function ratesBox() {
  let data;
  try { data = await load("kurlar.json"); } catch { return null; }
  const [latest, previous] = data.history ?? [];
  if (!latest) return null;
  const money = (value) => value.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return el("section", { className: "rates", "aria-label": "Döviz kurları" },
    el("ul", {}, latest.rates.map((rate) => {
      const before = previous?.rates.find((item) => item.code === rate.code);
      const change = before ? (rate.selling / before.selling - 1) * 100 : null;
      const direction = change == null || Math.abs(change) < 0.005 ? "flat" : change > 0 ? "up" : "down";
      const label = change == null ? null
        : `${direction === "up" ? "▲" : direction === "down" ? "▼" : "•"} %${Math.abs(change).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      return el("li", {}, el("span", { className: "rate-name" }, rate.name),
        el("b", {}, `${money(rate.selling)} ₺`),
        label ? el("span", { className: `rate-change ${direction}`, title: "Bir önceki bültene göre" }, label) : null);
    })),
    el("p", {}, `Merkez Bankası döviz satış kuru, ${dayName(latest.date)}. `, external("https://www.tcmb.gov.tr/kurlar/today.xml", "Kaynak")));
}

// Maçlar (API-Football); dosya yoksa spor hiç gösterilmez.
async function loadSports() {
  try { return await load("spor.json"); } catch { return null; }
}
const matchCount = (day) => day.leagues.reduce((sum, league) => sum + league.matches.length, 0);
const matchRow = (match) => el("li", { className: `match ${match.state}` },
  el("span", { className: "match-status" }, match.label),
  el("span", { className: "team home" }, match.home),
  el("b", { className: "match-score" }, match.score ? `${match.score[0]} - ${match.score[1]}` : "-"),
  el("span", { className: "team away" }, match.away),
  match.goals?.length ? el("div", { className: "goals" }, ["home", "away"].map((side) => el("ul", { className: side },
    match.goals.filter((goal) => goal.side === side).map((goal) =>
      el("li", {}, `${goal.minute}${goal.minute ? "' " : ""}${goal.player}${goal.kind === "pen" ? " (P)" : goal.kind === "og" ? " (KK)" : ""}`))))) : null);
const leagueBlock = (league, matches = league.matches) => el("section", { className: "league" },
  el("h3", {}, league.name), el("ul", {}, matches.map(matchRow)));
const updatedAt = (iso) => new Date(iso).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });

// Ana sayfada Dün ve Bugün düğmeleri; her günde en fazla 8 maç, gerisi Spor sayfasında.
function shortList(day) {
  let room = 8;
  return day.leagues.flatMap((league) => {
    if (room <= 0) return [];
    const shown = league.matches.slice(0, room);
    room -= shown.length;
    return [leagueBlock(league, shown)];
  });
}

async function sportsBox() {
  const data = await loadSports();
  if (!data?.days.some((day) => matchCount(day) > 0)) return null;
  const [today, yesterday] = data.days;
  const tabs = [["Dün", yesterday], ["Bugün", today]].filter(([, day]) => day);
  const panels = tabs.map(([, day]) => el("div", { className: "leagues" },
    matchCount(day) ? shortList(day) : el("p", { className: "note" }, "Takip ettiğimiz liglerde maç yok.")));
  // Bugün maç yoksa dün açık gelir.
  const start = matchCount(today) ? tabs.findIndex(([, day]) => day === today) : 0;
  const buttons = tabs.map(([label, day], index) => {
    const button = el("button", { type: "button", className: "day-tab" }, `${label} (${matchCount(day)})`);
    button.addEventListener("click", () => show(index));
    return button;
  });
  function show(at) {
    buttons.forEach((button, index) => button.setAttribute("aria-pressed", String(index === at)));
    panels.forEach((panel, index) => { panel.hidden = index !== at; });
  }
  show(start);
  return el("section", { className: "sports" },
    el("div", { className: "sports-head" }, el("h2", {}, "Maçlar"),
      el("div", { className: "day-tabs", role: "group", "aria-label": "Gün" }, buttons),
      el("a", { className: "button", href: "#/spor" }, "Tüm maçlar")),
    panels);
}

async function sportsPage() {
  const data = await loadSports();
  if (!data) return message("Maç bilgisi henüz yok.");
  return {
    title: "Spor", nav: "spor",
    node: el("div", { className: "wrap sports-page" }, el("h1", {}, "Spor"),
      data.days.map((day, index) => el("section", { className: "sports-day" },
        el("h2", {}, `${index === 0 ? "Bugün" : "Dün"}, ${dayName(day.date, {})}`),
        matchCount(day) ? el("div", { className: "leagues" }, day.leagues.map((league) => leagueBlock(league)))
          : el("p", { className: "note" }, "Takip ettiğimiz liglerde maç yok."))),
      el("p", { className: "sports-note" }, `Süper Lig, Avrupa kupaları ve beş büyük Avrupa ligi. (P) penaltı, (KK) kendi kalesine gol. Kaynak: API-Football. Son güncelleme: ${updatedAt(data.updated)}.`)),
  };
}

async function homePage(requested) {
  const { days } = await load("index.json");
  if (!days.length) return message("Henüz yazı yok.");
  const at = requested ? days.findIndex((day) => day.date === requested) : 0;
  if (at < 0) return notFound();
  const { date } = days[at];
  const { news, briefs = [] } = await load(`days/${date}.json`);
  const [lead, ...rest] = news;
  const blog = SHOW_BLOG ? blogEntries(days.slice(at)).slice(0, 3) : [];
  const [newer, older] = [days[at - 1], days[at + 1]];
  const rates = at === 0 ? await ratesBox() : null;
  const sports = at === 0 ? await sportsBox() : null;
  // Her bölümden iki kısa haber; tamamı Kısa kısa sayfasında.
  const picks = ORDER.flatMap((category) => briefs.filter((brief) => brief.category === category).slice(0, 2));

  // Kayan şerit: başlıklar iki kez dizilir ki döngü kesintisiz görünsün; ikinci kopya ekran okuyuculardan gizlidir.
  const run = (hidden) => el("ul", { "aria-hidden": hidden ? "true" : null }, briefs.slice(0, 12).map((brief) =>
    el("li", { style: tint(brief.category) }, el("a", { href: `#/kisa/${date}/${encodeURIComponent(brief.category)}`, tabindex: hidden ? "-1" : null }, brief.title))));
  const count = (number, label) => el("li", {}, el("b", {}, String(number)), label);

  return {
    title: at === 0 ? "Bugün" : dayName(date), nav: at === 0 ? "" : "arsiv",
    node: el("div", { className: "home" },
      briefs.length ? el("div", { className: "strip" }, el("span", { className: "strip-label" }, "Kısa kısa"),
        el("div", { className: "strip-track" }, el("div", { className: "strip-run" }, run(false), run(true)))) : null,
      el("div", { className: "wrap" },
      el("div", { className: "today" }, el("h1", {}, dayName(date)),
        el("ul", {}, count(news.length, "haber"), briefs.length ? count(briefs.length, "kısa haber") : null, blog.length ? count(blog.length, "blog yazısı") : null)),
      rates,
      el("div", { className: blog.length ? "front" : "front no-blog" },
        tile(date, news, lead, "h2", "lead"),
        el("ul", { className: "stories side" }, rest.slice(0, 4).map((post) => story("haber", date, post))),
        blog.length ? el("section", { className: "from-blog" }, el("h2", {}, el("a", { href: "#/blog" }, "Blogdan")),
          el("ul", { className: "stories" }, blog.map((entry) => story("blog", entry.date, entry.post)))) : null),
      el("div", { className: "tiles" }, rest.slice(4).map((post) => tile(date, news, post, "h3", "small"))),
      sports),
      briefs.length ? el("section", { className: "ticker" }, el("div", { className: "wrap" },
        el("div", { className: "ticker-head" }, el("h2", {}, "Kısa kısa"),
          el("a", { className: "button", href: `#/kisa/${date}` }, `${briefs.length} kısa haberin hepsi`)),
        el("ul", {}, picks.map((brief) => el("li", {}, tag(brief.category),
          el("a", { href: `#/kisa/${date}/${encodeURIComponent(brief.category)}` }, brief.title)))))) : null,
      older || newer ? el("nav", { className: "wrap pager", "aria-label": "Günler" },
        older ? el("a", { href: `#/gun/${older.date}` }, `Önceki gün: ${dayName(older.date)}`) : null,
        newer ? el("a", { href: `#/gun/${newer.date}` }, `Sonraki gün: ${dayName(newer.date)}`) : null) : null),
  };
}

// Solda liste, sağda okuma alanı. Telefonda ikisi ayrı ekrandır.
const split = (className, title, subtitle, list, content) => el("div", { className: `split ${className}` },
  el("aside", { className: "list" },
    el("div", { className: "list-head" }, el("h2", {}, title), el("p", {}, subtitle)), list),
  el("div", { className: "read" }, content));

const reference = (source) => el("li", {}, external(source.url, source.title || source.publisher),
  el("span", {}, source.published
    ? `${source.publisher}, ${sourceDate(source.published, "numeric")}`
    : `${source.publisher}, ${sourceDate(source.accessed, "numeric")} tarihinde okundu`));

function article(kind, date, posts, post, next) {
  const paragraphs = (items) => items.map((text) => el("p", {}, text));
  return el("article", { style: tint(post.category) },
    el("header", { className: "cover" },
      el("div", {},
        el("a", { className: "back", href: kind === "blog" ? "#/blog" : `#/haberler/${date}` }, "Listeye dön"),
        el("p", { className: "cat" }, `${post.category} · ${dayName(date, {})} · ${post.minutes} dk okuma`),
        el("h1", {}, post.title), el("p", { className: "summary" }, post.summary)),
      art(post.category, orderOf(posts, post))),
    el("div", { className: "body" },
      post.single ? el("p", { className: "single-note" }, el("b", {}, "Tek kaynak: "),
        `Bu haberi şimdilik yalnızca ${[...new Set(post.sources.map((source) => source.publisher))][0]} veriyor. Bilgiler kaynağın adıyla aktarıldı; başka kaynaklarca doğrulanmadı.`) : null,
      paragraphs(post.intro),
      post.sections.map(({ heading, paragraphs: items }) => [el("h2", {}, heading), paragraphs(items)]),
      paragraphs(post.closing),
      el("section", { className: "refs" }, el("h2", {}, "Kaynaklar"), el("ul", {}, post.sources.map(reference))),
      next ? el("a", { className: "next", href: link(kind, next.date, next.post) }, el("span", {}, "Sıradaki"), next.post.title) : null));
}

async function readPage(kind, date, slug) {
  const { days } = await load("index.json");
  const isBlog = kind === "blog";
  const day = date ? days.find((item) => item.date === date) : days[0];
  if (!day) return notFound();
  const entries = isBlog ? blogEntries(days) : day.news.map((post) => ({ date: day.date, post }));
  if (!entries.length) return message("Henüz yazı yok.");
  const at = slug ? entries.findIndex((entry) => entry.date === date && entry.post.slug === slug) : 0;
  if (at < 0) return notFound();
  const current = entries[at];
  const full = await load(`days/${current.date}.json`);
  const posts = isBlog ? full.blog : full.news;
  const post = posts.find((item) => item.slug === current.post.slug);
  const list = el("ul", {}, entries.map((entry, index) => el("li", {},
    el("a", { href: link(kind, entry.date, entry.post), style: tint(entry.post.category), "aria-current": index === at ? "true" : null },
      el("span", { className: "cat" }, entry.post.category), el("b", {}, entry.post.title)))));
  return {
    title: slug ? post.title : isBlog ? "Blog" : "Haberler", nav: isBlog ? "blog" : "haberler",
    node: split(slug ? "open" : "", isBlog ? "Blog" : "Haberler", isBlog ? "Gündemden bağımsız, merak edilenler" : dayName(day.date),
      list, article(kind, current.date, posts, post, entries[at + 1] ?? (at ? entries[0] : null))),
  };
}

const briefItem = ({ title, text, sources }) => el("li", {}, el("h3", {}, title), el("p", {}, text),
  el("p", { className: "src" }, sources.length < 2 ? "Tek kaynak: " : "",
    sources.map((source, index) => [index ? ", " : "", external(source.url, source.publisher)]),
    ` · ${sourceDate(sources[0].published)}`));

async function briefsPage(requested, wanted) {
  const { days } = await load("index.json");
  const date = requested ?? days[0]?.date;
  if (!days.some((day) => day.date === date)) return notFound();
  const { briefs = [] } = await load(`days/${date}.json`);
  const groups = ORDER.map((category) => [category, briefs.filter((brief) => brief.category === category)])
    .filter(([, items]) => items.length);
  if (!groups.length) return message("Bu gün için kısa haber yok.");
  const selected = wanted ? decodeURIComponent(wanted) : "Hepsi";
  const option = (category, count, href) => el("li", {},
    el("a", { href, style: tint(category), "aria-current": selected === category ? "true" : null },
      el("b", {}, category), el("span", { className: "count" }, String(count))));
  const list = el("ul", { className: "options" }, option("Hepsi", briefs.length, `#/kisa/${date}`),
    groups.map(([category, items]) => option(category, items.length, `#/kisa/${date}/${encodeURIComponent(category)}`)));
  return {
    title: "Kısa kısa", nav: "kisa",
    node: split("briefs", "Kısa kısa", dayName(date), list,
      groups.filter(([category]) => selected === "Hepsi" || category === selected).map(([category, items]) =>
        el("section", { className: "brief-group", style: tint(category) }, el("h2", {}, category), el("ul", {}, items.map(briefItem))))),
  };
}

async function archivePage() {
  const { days } = await load("index.json");
  return {
    title: "Arşiv", nav: "arsiv",
    node: el("div", { className: "wrap archive" }, el("h1", {}, "Arşiv"), days.map(({ date, news, blog, briefs = [] }) => el("section", {},
      el("h2", {}, el("a", { href: `#/gun/${date}` }, dayName(date, { year: "numeric", weekday: "long" }))),
      el("ul", {},
        news.map((post) => el("li", {}, tag(post.category), el("a", { href: link("haber", date, post) }, post.title))),
        (SHOW_BLOG ? blog : []).map((post) => el("li", {}, tag("Blog"), el("a", { href: link("blog", date, post) }, post.title))),
        briefs.length ? el("li", {}, tag("Kısa kısa"), el("a", { href: `#/kisa/${date}` }, `${briefs.length} kısa haber`)) : null)))),
  };
}

const message = (text) => ({ title: "Gündem", node: el("p", { className: "wrap note" }, text) });
const notFound = () => ({
  title: "Sayfa bulunamadı",
  node: el("div", { className: "wrap note" }, el("h1", {}, "Sayfa bulunamadı"),
    el("p", {}, "Bu adreste bir yazı yok. ", el("a", { href: "#/arsiv" }, "Arşive göz at"), ".")),
});

// Yeni yazı açılınca soldaki liste kaldığı yerde durur, seçili başlık görünür kalır.
function keepListPosition(top) {
  const list = document.querySelector(".list");
  const active = list?.querySelector("[aria-current]");
  if (!active) return;
  list.scrollTop = top;
  const [box, row] = [list.getBoundingClientRect(), active.getBoundingClientRect()];
  if (row.top < box.top || row.bottom > Math.min(box.bottom, innerHeight)) list.scrollTop += row.top - box.top - 120;
}

let latest = 0;
async function render(isNavigation) {
  // "İçeriğe geç" gibi sayfa içi bağlantılar yönlendirme değildir.
  if (location.hash && !location.hash.startsWith("#/")) return;
  const turn = (latest += 1);
  const [view, date, rest] = location.hash.slice(2).split("/");
  let page;
  try {
    if (!view) page = await homePage();
    else if (view === "gun") page = await homePage(date);
    else if (view === "haber" || view === "haberler") page = await readPage("haber", date, rest);
    else if (view === "blog") page = SHOW_BLOG ? await readPage("blog", date, rest) : notFound();
    else if (view === "kisa") page = await briefsPage(date, rest);
    else if (view === "arsiv") page = await archivePage();
    else if (view === "spor") page = await sportsPage();
    else page = notFound();
  } catch (error) {
    console.error(error);
    page = message("Yazılar yüklenemedi. Bağlantını kontrol edip sayfayı yenile.");
  }
  if (turn !== latest) return; // Bu arada başka bir sayfaya geçildi.
  const listTop = document.querySelector(".list")?.scrollTop ?? 0;
  document.title = `${page.title} | Gündem`;
  main.replaceChildren(page.node);
  for (const item of document.querySelectorAll("[data-nav]")) {
    if (item.dataset.nav === page.nav) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  if (isNavigation) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
  keepListPosition(listTop);
}

// Tema seçici: üst menüdeki düğme bir panel açar, seçilen tema hemen uygulanır.
function themePicker() {
  const button = document.querySelector(".theme-button");
  const panel = document.querySelector(".theme-panel");
  const options = Object.entries(THEMES).map(([id, theme]) => {
    const swatches = el("span", { className: "swatches", "aria-hidden": "true" },
      [theme.head, theme.yellow, ...new Set(theme.cats)].slice(0, 5).map((color) => el("i", { style: `background:${color}` })));
    const input = el("input", { type: "radio", name: "tema", value: id });
    input.checked = id === current();
    input.addEventListener("change", () => {
      useTheme(choose(id));
      render(false);
    });
    return el("label", { className: "theme-option" }, input, swatches, el("span", {}, theme.name));
  });
  panel.replaceChildren(el("fieldset", {}, el("legend", {}, "Renk teması"), options));
  const toggle = (open) => {
    button.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
  };
  button.addEventListener("click", () => toggle(panel.hidden));
  addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) { toggle(false); button.focus(); }
  });
}

themePicker();
addEventListener("hashchange", () => render(true));
render(false);
