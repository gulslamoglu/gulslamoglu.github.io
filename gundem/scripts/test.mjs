import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanUrl } from "./lib/feeds.mjs";
import { slugify } from "./lib/store.mjs";
import { assignOrigins, countOrigins, verifyPost } from "./lib/verify.mjs";

const published = "2026-03-05T09:00:00.000Z";
const sources = assignOrigins([
  { publisher: "BBC", published, text: "The regulator fined Acme €1.91bn on Thursday. It has six months to appeal." },
  { publisher: "CNBC", published, text: "Acme was fined 1.91 billion euros by the regulator. It employs 10,500 people." },
]);
const post = (over = {}) => ({
  title: "Acme'ye ceza", summary: "Acme 1,91 milyar avro ceza aldı.", intro: ["Ceza büyük."],
  sections: [{ heading: "Ne olmuş?", paragraphs: ["BBC'ye göre itiraz için 6 ay var."] }], closing: ["Karar yeni."],
  claims: [
    { statement: "Ceza 1,91 milyar avro", evidence: [{ source: 1, quote: "fined Acme €1.91bn" }, { source: 2, quote: "fined 1.91 billion euros" }] },
    { statement: "6 ay süre", evidence: [{ source: 1, quote: "six months to appeal" }] },
  ],
  ...over,
});

test("doğru yazı geçer, tek kaynaklı bilgi işaretlenir", () => {
  const { problems, claims } = verifyPost(post(), sources);
  assert.deepEqual(problems, []);
  assert.deepEqual(claims.map((claim) => claim.single), [false, true]);
});

test("kaynakta olmayan sayı yakalanır, Türkçe binlik ayırıcı kabul edilir", () => {
  assert.match(verifyPost(post({ closing: ["Ceza 2,5 milyar."] }), sources).problems[0], /2,5/);
  assert.deepEqual(verifyPost(post({ intro: ["10.500 çalışan var."] }), sources).problems, []);
});

test("uydurma alıntı yakalanır", () => {
  const claims = [{ statement: "x", evidence: [{ source: 1, quote: "Acme admitted everything" }] }];
  assert.ok(verifyPost(post({ claims }), sources).problems.some((p) => p.includes("birebir bulunamadı")));
});

test("adı verilmeyen tek kaynaklı bilgi yakalanır", () => {
  assert.ok(verifyPost(post({ sections: [{ heading: "Ne olmuş?", paragraphs: ["İtiraz için 6 ay var."] }] }), sources).problems.some((p) => p.includes("adı verilmeden")));
});

test("aynı ajans metni tek köken sayılır", () => {
  const wire = Array.from({ length: 80 }, (_, i) => `word${i}`).join(" ");
  const copies = assignOrigins([
    { publisher: "France 24", published, text: `Lead. ${wire}` },
    { publisher: "Phys.org", published, text: `Other lead. ${wire}` },
  ]);
  assert.equal(countOrigins(copies), 1);
  // Yalnızca özet veren ajans sayfası, o ajansı kullanan haberle aynı kökendir.
  const brief = { publisher: "Anadolu Ajansı", published, text: wire.split(" ").slice(0, 20).join(" ") };
  assert.equal(countOrigins(assignOrigins([copies[0], brief])), 1);
  assert.equal(countOrigins(sources), 2);
});

test("adres ve kısa ad temizliği", () => {
  assert.equal(cleanUrl("https://a.com/x?utm_source=rss&id=2#top"), "https://a.com/x?id=2");
  assert.equal(cleanUrl("javascript:alert(1)"), null);
  assert.equal(slugify("İngiltere'de Faiz: yüzde 4 ığüşöç"), "ingilterede-faiz-yuzde-4-igusoc");
});

test("kur bülteni okunur, bozuk değer reddedilir", async () => {
  const { parseRates, addBulletin } = await import("./lib/rates.mjs");
  const currency = (code, selling) => `<Currency Kod="${code}"><Unit>1</Unit><ForexBuying>10.5</ForexBuying><ForexSelling>${selling}</ForexSelling></Currency>`;
  const xml = (usd) => `<Tarih_Date Tarih="17.12.2026" Date="12/17/2026">${currency("USD", usd)}${currency("EUR", "60.1")}${currency("GBP", "68.2")}</Tarih_Date>`;
  const bulletin = parseRates(xml("51.3053"));
  assert.equal(bulletin.date, "2026-12-17");
  assert.deepEqual(bulletin.rates.map((rate) => rate.selling), [51.3053, 60.1, 68.2]);
  assert.throws(() => parseRates(xml("")), /USD/);
  const history = addBulletin([{ date: "2026-12-17", rates: [] }, { date: "2026-12-16", rates: [] }], bulletin);
  assert.deepEqual(history.map((item) => item.date), ["2026-12-17", "2026-12-16"]);
  assert.equal(history[0], bulletin);
});

test("maç verisi okunur, istenmeyen ligler ve hatalar ayıklanır", async () => {
  const { parseFixtures } = await import("./lib/sports.mjs");
  const match = (id, league, short, goals, date = "2026-12-13T16:00:00+03:00", elapsed = null) => ({
    fixture: { id, date, status: { short, elapsed } }, league: { id: league },
    teams: { home: { name: `Ev ${id}` }, away: { name: `Dep ${id}` } }, goals,
  });
  const leagues = parseFixtures({ errors: [], response: [
    match(1, 39, "FT", { home: 2, away: 1 }),
    match(2, 203, "NS", { home: null, away: null }, "2026-12-13T20:00:00+03:00"),
    match(3, 203, "2H", { home: 0, away: 0 }, "2026-12-13T17:00:00+03:00", 67),
    match(4, 999, "FT", { home: 9, away: 9 }),
  ] });
  assert.deepEqual(leagues.map((league) => league.name), ["Süper Lig", "İngiltere Premier Lig"]);
  const [live, later] = leagues[0].matches;
  assert.deepEqual([live.state, live.label, live.score], ["live", "67'", [0, 0]]);
  assert.deepEqual([later.state, later.label, later.score], ["scheduled", "20:00", null]);
  assert.deepEqual(leagues[1].matches[0].score, [2, 1]);
  assert.throws(() => parseFixtures({ errors: { plan: "Free plans do not have access" }, response: [] }), /Free plans/);
});

test("tek kaynaklı yazı ancak her bilgi kaynağın adıyla verilirse geçer", () => {
  const one = assignOrigins([{ publisher: "NTV", published, text: "Metro hattı 19 Aralık'ta hizmete giriyor ve ilk ay ücretsiz olacak." }]);
  const draft = (intro) => ({
    title: "Yeni metro", summary: "Hat açılıyor.", intro: [intro], sections: [], closing: [],
    claims: [{ statement: "Hat 19 Aralık'ta açılıyor", evidence: [{ source: 1, quote: "hizmete giriyor ve ilk ay" }] }],
  });
  assert.match(verifyPost(draft("NTV'nin haberine göre hat 19 Aralık'ta açılıyor."), one).problems.join(), /ana bilgisi/);
  assert.deepEqual(verifyPost(draft("NTV'nin haberine göre hat 19 Aralık'ta açılıyor."), one, { singleSource: true }).problems, []);
  assert.match(verifyPost(draft("Hat 19 Aralık'ta açılıyor."), one, { singleSource: true }).problems.join(), /kaynağın adı verilmeden/);
});

test("aynı olayı veren başka yayıncının haberi başlıktan eklenir", async () => {
  const { addSimilar } = await import("./update.mjs");
  const items = [
    { id: 1, publisher: "NTV", title: "İstanbul Havalimanı Avrupa'nın en yoğun havalimanı oldu" },
    { id: 2, publisher: "TRT Haber", title: "İstanbul Havalimanı yine Avrupa'nın en yoğun havalimanı" },
    { id: 3, publisher: "Sözcü", title: "Avrupa'da kar yağışı uçuşları etkiledi" },
    { id: 4, publisher: "NTV", title: "İstanbul Havalimanı Avrupa'nın en yoğunu" },
  ];
  assert.deepEqual(addSimilar({ item_ids: [1], background_ids: [] }, items).item_ids, [1, 2]);
});

test("golcüler skorla tutarsa alınır", async () => {
  const { parseGoals } = await import("./lib/sports.mjs");
  const goal = (team, name, elapsed, detail = "Normal Goal", extra = null) =>
    ({ type: "Goal", detail, team: { id: team }, player: { name }, time: { elapsed, extra } });
  const fixture = (id, score, events) => ({ fixture: { id }, teams: { home: { id: 10 }, away: { id: 20 } }, goals: score, events });
  const goals = parseGoals({ errors: [], response: [
    fixture(1, { home: 2, away: 1 }, [goal(10, "A. Oyuncu", 12), goal(20, "B. Oyuncu", 45, "Penalty", 2), goal(20, "C. Oyuncu", 80, "Own Goal"), goal(20, "D", 90, "Missed Penalty")]),
    fixture(2, { home: 1, away: 0 }, []),
  ] });
  assert.deepEqual(goals.get(1).map((g) => [g.minute, g.player, g.side, g.kind]),
    [["12", "A. Oyuncu", "home", null], ["45+2", "B. Oyuncu", "away", "pen"], ["80", "C. Oyuncu", "home", "og"]]);
  assert.equal(goals.has(2), false);
});
