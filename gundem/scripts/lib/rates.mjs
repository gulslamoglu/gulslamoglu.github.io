// Türkiye Cumhuriyet Merkez Bankası'nın günlük gösterge niteliğindeki kur bülteni.
// Anahtar gerektirmez; yapay zekâ kullanılmaz, rakamlar bültenden olduğu gibi alınır.
export const TCMB_URL = "https://www.tcmb.gov.tr/kurlar/today.xml";
export const CURRENCIES = [
  ["USD", "Dolar"],
  ["EUR", "Euro"],
  ["GBP", "Sterlin"],
];

// Bülten tarihi "17.12.2026" biçimindedir.
function bulletinDate(xml) {
  const match = xml.match(/<Tarih_Date[^>]*\bTarih="(\d{2})\.(\d{2})\.(\d{4})"/);
  if (!match) throw new Error("Kur bülteninde tarih bulunamadı.");
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

function field(block, name) {
  const value = block.match(new RegExp(`<${name}>([^<]*)</${name}>`))?.[1]?.trim();
  return value ? Number(value) : NaN;
}

export function parseRates(xml) {
  const date = bulletinDate(xml);
  const rates = CURRENCIES.map(([code, name]) => {
    const block = xml.match(new RegExp(`<Currency[^>]*\\bKod="${code}"[^>]*>([\\s\\S]*?)</Currency>`))?.[1];
    if (!block) throw new Error(`${code} kuru bültende yok.`);
    const unit = field(block, "Unit");
    const buying = field(block, "ForexBuying");
    const selling = field(block, "ForexSelling");
    // Saçma bir değer siteye yazılmasın: sayı değilse ya da sıfırsa dur.
    for (const value of [unit, buying, selling]) {
      if (!Number.isFinite(value) || value <= 0) throw new Error(`${code} kuru okunamadı.`);
    }
    return { code, name, buying: buying / unit, selling: selling / unit };
  });
  return { date, rates };
}

// Yeni bülteni geçmişin başına ekler; aynı tarih varsa yenisiyle değiştirir.
export function addBulletin(history, bulletin, keep = 30) {
  return [bulletin, ...history.filter((item) => item.date !== bulletin.date)]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, keep);
}
