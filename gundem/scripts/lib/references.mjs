// Blog yazılarında kullanılabilecek başvuru siteleri. Başka adresler okunmaz.
import { withText } from "./articles.mjs";
import { cleanUrl } from "./feeds.mjs";

// Alan adı → yayıncı adı. Alt alan adları da kapsanır (en.wikipedia.org gibi).
export const REFERENCES = {
  "wikipedia.org": "Wikipedia",
  "islamansiklopedisi.org.tr": "TDV İslam Ansiklopedisi",
  "evrimagaci.org": "Evrim Ağacı",
  "nasa.gov": "NASA",
  "esa.int": "Avrupa Uzay Ajansı",
  "noaa.gov": "ABD Okyanus ve Atmosfer Dairesi (NOAA)",
  "metoffice.gov.uk": "İngiltere Meteoroloji Dairesi",
  "rmg.co.uk": "Greenwich Kraliyet Müzeleri",
  "nps.gov": "ABD Ulusal Park Servisi",
  "nobelprize.org": "Nobel Vakfı",
  "ich.unesco.org": "UNESCO",
  "nationalgallery.org.uk": "Londra Ulusal Galerisi",
  "scientificamerican.com": "Scientific American",
  "worldbank.org": "Dünya Bankası",
};

// Bundan kısa metin, konuyu anlatan bir sayfa değil menü veya hata sayfasıdır.
const MIN_CHARS = 1_000;

function reference(value) {
  const url = cleanUrl(value);
  if (!url) return [];
  const { hostname } = new URL(url);
  const domain = Object.keys(REFERENCES).find((name) => hostname === name || hostname.endsWith(`.${name}`));
  return domain ? [{ publisher: REFERENCES[domain], title: "", summary: "", url }] : [];
}

export async function readReferences(urls, max) {
  const unique = [...new Map(urls.flatMap(reference).map((item) => [item.url, item])).values()];
  const pages = await Promise.all(unique.map(withText));
  return pages.filter((page) => page.text.length >= MIN_CHARS).slice(0, max)
    .map((page) => ({ ...page, accessed: new Date().toISOString() }));
}
