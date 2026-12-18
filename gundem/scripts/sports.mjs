// Dünün ve bugünün maçlarını, golcüleriyle birlikte API-Football'dan alıp data/spor.json dosyasına yazar.
// Çalıştırma: npm run sports  (APISPORTS_KEY gerekir; ücretsiz planda günde 100 sorgu)
// Her çalışma 2 sorgu (dün ve bugün) + golcüler için skoru değişen maçlar başına 20'de 1 sorgu harcar.
import { readFile, writeFile } from "node:fs/promises";
import { API_URL, parseFixtures, parseGoals } from "./lib/sports.mjs";

const FILE = new URL("../data/spor.json", import.meta.url);
const dateIn = (offsetDays) => new Date(Date.now() + offsetDays * 86_400_000)
  .toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });

async function request(query) {
  const response = await fetch(`${API_URL}?${query}`, {
    // Anahtar adreste değil başlıkta gider; günlüklere yazılmaz.
    headers: { "x-apisports-key": process.env.APISPORTS_KEY },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`API-Football HTTP ${response.status}`);
  return response.json();
}

async function previousGoals() {
  try {
    const { days } = JSON.parse(await readFile(FILE, "utf8"));
    const matches = days.flatMap((day) => day.leagues.flatMap((league) => league.matches));
    return new Map(matches.filter((match) => match.goals).map((match) => [match.id, match]));
  } catch (error) {
    if (error.code === "ENOENT") return new Map();
    throw error;
  }
}

if (!process.env.APISPORTS_KEY) {
  throw new Error("APISPORTS_KEY tanımlı değil. Repo ayarlarında Secrets and variables > Actions altında ekle.");
}
const before = await previousGoals();
const days = [];
for (const date of [dateIn(0), dateIn(-1)]) {
  days.push({ date, leagues: parseFixtures(await request(`date=${date}&timezone=Europe/Istanbul`)) });
}

// Golcüler: önceki çalışmadan aynı skorla kalan maçlarınki yeniden sorulmaz.
const matches = days.flatMap((day) => day.leagues.flatMap((league) => league.matches));
const needed = [];
for (const match of matches) {
  const old = before.get(match.id);
  if (!match.score || match.score[0] + match.score[1] === 0) continue;
  if (old && String(old.score) === String(match.score)) match.goals = old.goals;
  else needed.push(match);
}
let asked = 0;
try {
  for (let start = 0; start < needed.length; start += 20) {
    const batch = needed.slice(start, start + 20);
    const goals = parseGoals(await request(`ids=${batch.map((match) => match.id).join("-")}`));
    asked += 1;
    for (const match of batch) if (goals.has(match.id)) match.goals = goals.get(match.id);
  }
} catch (error) {
  // Golcüler alınamazsa skorlar yine yayımlanır.
  console.error(`Golcüler alınamadı: ${error.message}`);
}

await writeFile(FILE, `${JSON.stringify({ source: "API-Football", updated: new Date().toISOString(), days }, null, 2)}\n`);
console.log(days.map(({ date, leagues }) => `${date}: ${leagues.reduce((sum, league) => sum + league.matches.length, 0)} maç`).join(", ")
  + `; golcüler için ${asked} sorgu, ${matches.filter((match) => match.goals).length} maçın golcüsü var`);
