// Günlük sayıları ve site dizinini JSON olarak saklar.
import { mkdir, readFile, writeFile } from "node:fs/promises";

const DATA = new URL("../../data/", import.meta.url);
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

export async function readIndex() {
  try {
    return JSON.parse(await readFile(new URL("index.json", DATA), "utf8"));
  } catch (error) {
    // Yalnızca dosya yoksa boş başla; bozuk dosyanın üzerine yazıp arşivi silme.
    if (error.code === "ENOENT") return { days: [] };
    throw error;
  }
}

export function slugify(title) {
  const map = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
  return title.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, (c) => map[c])
    .normalize("NFKD").replace(/['’\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-")
    .replace(/^(.{0,70})-.*$/, (all, head) => (all.length > 70 ? head : all)).replace(/^-|-$/g, "");
}

// Dizin, listelerde gösterilen alanları taşır; yazının tamamı gün dosyasındadır.
const listed = ({ slug, category, title, summary, minutes }) => ({ slug, category, title, summary, minutes });

export async function saveDay(date, { news, blog, briefs = [] }) {
  await mkdir(new URL("days/", DATA), { recursive: true });
  await writeFile(new URL(`days/${date}.json`, DATA), json({ date, generatedAt: new Date().toISOString(), news, blog, briefs }));
  const index = await readIndex();
  const days = index.days.filter((day) => day.date !== date);
  days.push({ date, news: news.map(listed), blog: blog.map(listed), briefs: briefs.map(({ title }) => title) });
  days.sort((a, b) => b.date.localeCompare(a.date));
  await writeFile(new URL("index.json", DATA), json({ days }));
}
