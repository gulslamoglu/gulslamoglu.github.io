// API-Football (api-sports.io) maç verisini sitenin kullandığı biçime çevirir.
// Skorlar servisten olduğu gibi alınır; yapay zekâ kullanılmaz.
export const API_URL = "https://v3.football.api-sports.io/fixtures";

// Sırası sitedeki sırasıdır. Numaralar API-Football'un lig numaralarıdır.
export const LEAGUES = [
  [203, "Süper Lig"],
  [2, "Şampiyonlar Ligi"],
  [3, "Avrupa Ligi"],
  [848, "Konferans Ligi"],
  [39, "İngiltere Premier Lig"],
  [140, "İspanya La Liga"],
  [135, "İtalya Serie A"],
  [78, "Almanya Bundesliga"],
  [61, "Fransa Ligue 1"],
];

const LIVE = new Set(["1H", "2H", "ET", "BT", "P", "LIVE"]);
const FINISHED = { FT: "Bitti", AET: "Uzatmalarda bitti", PEN: "Penaltılarla bitti", AWD: "Hükmen", WO: "Hükmen" };
const OTHER = { HT: "Devre arası", PST: "Ertelendi", CANC: "İptal", ABD: "Yarıda kaldı", SUSP: "Durduruldu", INT: "Durduruldu", TBD: "Saati belli değil" };

// Maçın durumu: "finished", "live", "scheduled" ya da "other"; yanında ekranda görünecek kısa yazı.
export function matchState({ short, elapsed }, kickoff) {
  if (FINISHED[short]) return { state: "finished", label: FINISHED[short] };
  if (LIVE.has(short)) return { state: "live", label: elapsed ? `${elapsed}'` : "Canlı" };
  if (OTHER[short]) return { state: short === "HT" ? "live" : "other", label: OTHER[short] };
  const time = new Date(kickoff).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
  return { state: "scheduled", label: time };
}

// Servis hata verdiğinde de 200 döndürür; hata `errors` alanındadır.
export function parseFixtures(body) {
  const errors = body?.errors && Object.values(body.errors).filter(Boolean);
  if (errors?.length) throw new Error(`API-Football: ${errors.join("; ")}`);
  if (!Array.isArray(body?.response)) throw new Error("API-Football yanıtı beklenen biçimde değil.");
  const names = new Map(LEAGUES);
  const leagues = new Map();
  for (const { fixture, league, teams, goals } of body.response) {
    if (!names.has(league?.id)) continue;
    const { state, label } = matchState(fixture.status ?? {}, fixture.date);
    const score = state === "scheduled" || goals?.home == null || goals?.away == null ? null : [goals.home, goals.away];
    if (!leagues.has(league.id)) leagues.set(league.id, []);
    leagues.get(league.id).push({
      id: fixture.id, kickoff: fixture.date, state, label,
      home: teams.home.name, away: teams.away.name, score,
    });
  }
  return LEAGUES.filter(([id]) => leagues.has(id)).map(([id, name]) => ({
    id, name, matches: leagues.get(id).sort((a, b) => a.kickoff.localeCompare(b.kickoff) || a.id - b.id),
  }));
}

// Maç ayrıntısından golleri çıkarır. Gol sayısı skorla tutmazsa (servis henüz güncellemediyse) o maç atlanır.
export function parseGoals(body) {
  const errors = body?.errors && Object.values(body.errors).filter(Boolean);
  if (errors?.length) throw new Error(`API-Football: ${errors.join("; ")}`);
  const result = new Map();
  for (const { fixture, teams, goals: score, events = [] } of body?.response ?? []) {
    const goals = events
      .filter((event) => event.type === "Goal" && event.detail !== "Missed Penalty" && event.player?.name)
      .map((event) => ({
        minute: event.time?.extra ? `${event.time.elapsed}+${event.time.extra}` : String(event.time?.elapsed ?? ""),
        player: event.player.name,
        side: event.team?.id === teams?.home?.id ? "home" : "away",
        kind: event.detail === "Penalty" ? "pen" : event.detail === "Own Goal" ? "og" : null,
      }));
    // Kendi kalesine gol, servise göre golü atan oyuncunun ya da golden yararlanan takımın hanesine yazılabilir;
    // iki okumadan skorla tutan kullanılır, hiçbiri tutmazsa golcüler gösterilmez.
    const flip = (goal) => (goal.kind === "og" ? { ...goal, side: goal.side === "home" ? "away" : "home" } : goal);
    for (const reading of [goals, goals.map(flip)]) {
      const home = reading.filter((goal) => goal.side === "home").length;
      if (home === score?.home && reading.length - home === score?.away) { result.set(fixture.id, reading); break; }
    }
  }
  return result;
}
