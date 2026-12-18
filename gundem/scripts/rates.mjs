// Merkez Bankası kur bültenini indirip data/kurlar.json dosyasına yazar.
// Çalıştırma: npm run rates
import { readFile, writeFile } from "node:fs/promises";
import { addBulletin, GOLD_URL, gramGold, parseRates, TCMB_URL } from "./lib/rates.mjs";

const FILE = new URL("../data/kurlar.json", import.meta.url);

async function readHistory() {
  try {
    return JSON.parse(await readFile(FILE, "utf8")).history ?? [];
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

const response = await fetch(TCMB_URL, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`Kur bülteni alınamadı: HTTP ${response.status}`);
const bulletin = parseRates(await response.text());
// Altın alınamazsa kurlar yine kaydedilir.
try {
  const gold = await fetch(GOLD_URL, { signal: AbortSignal.timeout(30_000) });
  if (!gold.ok) throw new Error(`HTTP ${gold.status}`);
  bulletin.rates.push(gramGold(await gold.json(), bulletin.rates.find((rate) => rate.code === "USD").selling));
} catch (error) {
  console.error(`Altın fiyatı alınamadı: ${error.message}`);
}
const history = addBulletin(await readHistory(), bulletin);
await writeFile(FILE, `${JSON.stringify({ source: "TCMB", url: TCMB_URL, gold: GOLD_URL, history }, null, 2)}\n`);
console.log(`${bulletin.date} kurları kaydedildi: ${bulletin.rates.map((rate) => `${rate.code} ${rate.selling}`).join(", ")}`);
