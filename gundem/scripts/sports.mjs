// Dünün ve bugünün maçlarını API-Football'dan alıp data/spor.json dosyasına yazar.
// Çalıştırma: npm run sports  (APISPORTS_KEY gerekir; ücretsiz planda günde 100 sorgu, her çalışma 2 sorgu harcar)
import { writeFile } from "node:fs/promises";
import { API_URL, parseFixtures } from "./lib/sports.mjs";

const FILE = new URL("../data/spor.json", import.meta.url);
const dateIn = (offsetDays) => new Date(Date.now() + offsetDays * 86_400_000)
  .toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });

if (!process.env.APISPORTS_KEY) {
  throw new Error("APISPORTS_KEY tanımlı değil. Repo ayarlarında Secrets and variables > Actions altında ekle.");
}

async function request(query) {
  const response = await fetch(`${API_URL}?${query}`, {
    // Anahtar adreste değil başlıkta gider; günlüklere yazılmaz.
    headers: { "x-apisports-key": process.env.APISPORTS_KEY },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`API-Football HTTP ${response.status}`);
  return response.json();
}

const days = [];
for (const date of [dateIn(0), dateIn(-1)]) {
  days.push({ date, leagues: parseFixtures(await request(`date=${date}&timezone=Europe/Istanbul`)) });
}
await writeFile(FILE, `${JSON.stringify({ source: "API-Football", updated: new Date().toISOString(), days }, null, 2)}\n`);
console.log(days.map(({ date, leagues }) => `${date}: ${leagues.reduce((sum, league) => sum + league.matches.length, 0)} maç`).join(", "));
