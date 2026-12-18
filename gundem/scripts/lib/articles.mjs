// Sayfaların tam metnini çıkarır; alınamazsa eldeki özetle yetinir.
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import { clean, USER_AGENT } from "./feeds.mjs";

const MAX_CHARS = 20_000;

export async function withText(item) {
  let article = "";
  let { title } = item;
  try {
    const response = await fetch(item.url, {
      headers: { "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { document } = parseHTML(await response.text());
    const parsed = new Readability(document).parse();
    // Etiketleri boşlukla ayır ki bitişik paragraflar birleşmesin.
    article = decode(clean(parsed?.content));
    title ||= clean(parsed?.title);
  } catch (error) {
    console.warn(`! Sayfa metni alınamadı (${item.publisher}): ${error.message}`);
  }
  // Sınır aşılırsa modele verilen metin ile doğrulamada kullanılan metin yine aynıdır.
  return { ...item, title, text: `${title}\n${item.summary}\n${article.slice(0, MAX_CHARS)}`.trim() };
}

function decode(html) {
  return parseHTML(`<p>${html}</p>`).document.querySelector("p")?.textContent ?? "";
}
