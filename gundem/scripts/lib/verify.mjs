// Modelden bağımsız, kodla yapılan doğruluk kontrolleri.

export const normalize = (text) =>
  String(text).normalize("NFKC").replace(/[\u200b-\u200d\ufeff\u00ad]/g, "")
    .replace(/[‘’‚′]/g, "'").replace(/[“”„″«»]/g, '"').replace(/[‐-―−]/g, "-")
    .replace(/\s+/g, " ").trim().toLocaleLowerCase("en");

// --- Kaynak bağımsızlığı -------------------------------------------------
// Aynı ajans metnini basan iki site iki ayrı doğrulama sayılmaz.
const SHINGLE = 8;

function shingles(text) {
  const words = normalize(text).match(/[\p{L}\p{N}]+/gu) ?? [];
  const set = new Set();
  for (let i = 0; i + SHINGLE <= words.length; i += 1) set.add(words.slice(i, i + SHINGLE).join(" "));
  return set;
}

export function sameOrigin(a, b) {
  if (a.publisher === b.publisher) return true;
  const [small, large] = [shingles(a.text), shingles(b.text)].sort((x, y) => x.size - y.size);
  // Birkaç kelimelik metinde oran anlamlı değildir.
  if (small.size < 5) return false;
  let shared = 0;
  for (const shingle of small) if (large.has(shingle)) shared += 1;
  return shared / small.size > 0.3;
}

// Her kaynağa bir köken numarası verir; aynı numara = aynı köken.
export function assignOrigins(sources) {
  const origins = sources.map((_, index) => index);
  for (let i = 0; i < sources.length; i += 1) {
    for (let j = 0; j < i; j += 1) {
      if (origins[i] !== origins[j] && sameOrigin(sources[i], sources[j])) {
        const [from, to] = [origins[i], origins[j]];
        origins.forEach((origin, k) => { if (origin === from) origins[k] = to; });
      }
    }
  }
  return sources.map((source, index) => ({ ...source, origin: origins[index] }));
}

export const countOrigins = (sources) => new Set(sources.map((source) => source.origin)).size;

// --- Sayılar -------------------------------------------------------------
const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10,
  yirmi: 20, otuz: 30, kırk: 40, elli: 50,
};

// "1.500" Türkçede bin beş yüz, İngilizcede bir buçuktur: iki okuma da tutulur.
function readings(token) {
  const values = new Set();
  if (/^\d{1,3}([.,]\d{3})+$/.test(token)) values.add(Number(token.replace(/[.,]/g, "")));
  const parts = token.split(/[.,]/);
  if (parts.length === 1) values.add(Number(token));
  else if (parts.length === 2) values.add(Number(parts.join(".")));
  else values.add(Number(`${parts.slice(0, -1).join("")}.${parts.at(-1)}`));
  return values;
}

const numberTokens = (text) => String(text).match(/\d+(?:[.,]\d+)*/g) ?? [];

function knownNumbers(sources) {
  const known = new Set();
  for (const { text, published } of sources) {
    for (const token of numberTokens(text)) for (const value of readings(token)) known.add(value);
    for (const word of normalize(text).match(/\p{L}+/gu) ?? []) {
      if (Object.hasOwn(NUMBER_WORDS, word)) known.add(NUMBER_WORDS[word]);
    }
    if (!published) continue; // Başvuru sayfalarının yayın tarihi yoktur.
    const day = new Date(published).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
    const [y, , d] = day.split("-");
    known.add(Number(y)).add(Number(d));
  }
  return known;
}

/**
 * Kısa haberler başlık ve özetlerden yazılır. Kaynağı bulunmayan veya kaynakta
 * geçmeyen bir sayı içeren haber yayımlanmaz.
 */
export function verifyBrief({ title, text }, items) {
  const known = knownNumbers(items.map((item) => ({ ...item, text: `${item.title} ${item.summary}` })));
  return items.length > 0
    && numberTokens(`${title} ${text}`).every((token) => [...readings(token)].some((value) => known.has(value)));
}

// --- Yazının tamamı ------------------------------------------------------
const names = (publisher) => [publisher, publisher.match(/\(([^)]+)\)/)?.[1], publisher.replace(/\s*\(.*\)/, "")].filter(Boolean);

// Yazının okurun gördüğü bütün metni.
export const bodyOf = (post) => [
  post.title, post.summary, ...post.intro,
  ...post.sections.flatMap(({ heading, paragraphs }) => [heading, ...paragraphs]),
  ...post.closing,
].join("\n");

/**
 * `post.claims[].evidence[].source`, 1'den başlayan kaynak sırasıdır.
 * Dönen `problems` boş değilse yazı yayımlanmaz.
 */
export function verifyPost(post, sources, { singleSource = false } = {}) {
  const problems = [];
  const body = bodyOf(post);
  const texts = sources.map((source) => normalize(source.text));

  const known = knownNumbers(sources);
  for (const token of new Set(numberTokens(body))) {
    if (![...readings(token)].some((value) => known.has(value))) {
      problems.push(`"${token}" sayısı kaynakların hiçbirinde geçmiyor.`);
    }
  }

  const claims = post.claims.map((claim) => {
    const valid = claim.evidence.filter(({ source, quote }) => {
      const wanted = normalize(quote);
      const ok = wanted.split(" ").length >= 3 && texts[source - 1]?.includes(wanted);
      if (!ok) problems.push(`Alıntı ${source}. kaynakta birebir bulunamadı: "${quote}"`);
      return ok;
    });
    const used = [...new Set(valid.map(({ source }) => source))].sort((a, b) => a - b);
    const single = countOrigins(used.map((n) => sources[n - 1])) < 2;
    if (used.length && single && !used.some((n) => names(sources[n - 1].publisher).some((name) => body.includes(name)))) {
      problems.push(`Tek kaynağa dayanan bilgi, kaynağın adı verilmeden yazılmış: "${claim.statement}"`);
    }
    if (!used.length) problems.push(`Kanıtı olmayan bilgi: "${claim.statement}"`);
    return { statement: claim.statement, sources: used, single };
  });

  // Tek kaynaklı yazıda her bilgi zaten kaynağın adıyla yazılmak zorunda (yukarıdaki kontrol).
  if (!claims.length) problems.push("Yazıda doğrulanmış bilgi yok.");
  else if (!singleSource && claims[0].single) {
    problems.push("Yazının ana bilgisi (ilk madde) en az iki bağımsız kaynakla doğrulanmalı.");
  }
  return { problems, claims };
}
