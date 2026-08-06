import { readFile, writeFile, mkdir } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const playersPath = new URL("../src/data/players.json", import.meta.url);
const anchorsPath = new URL("./rating-anchors.json", import.meta.url);
const baselinePath = new URL("./rating-baseline-v4.9.1.json", import.meta.url);
const reportsDir = new URL("../reports/", import.meta.url);
const reportPath = new URL("../reports/RATING-AUDIT-v4.10.json", import.meta.url);

const players = JSON.parse(await readFile(playersPath, "utf8"));
const anchors = new Map(Object.entries(JSON.parse(await readFile(anchorsPath, "utf8"))));
const baseline = JSON.parse(await readFile(baselinePath, "utf8"));
const before = new Map(players.map((player) => [player.id, Number(baseline[player.id] ?? player.rating ?? 70)]));

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const normalize = (value = "") => value.normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim();

function generalRating(player, oldRating) {
  if (anchors.has(player.name)) return { rating: Number(anchors.get(player.name)), source: "curated_general" };

  let rating;
  if (oldRating <= 83) rating = 70 + Math.round((oldRating - 70) * 0.64);
  else if (oldRating <= 87) rating = oldRating - 3;
  else if (oldRating <= 90) rating = oldRating - 4;
  else rating = oldRating - 5;

  if ((player.honours ?? []).includes("ballon_dor")) rating = Math.max(rating, 88);
  if ((player.tournamentMvpIn ?? []).length) rating += Math.min(2, player.tournamentMvpIn.length);
  if ((player.topScorerIn ?? []).length) rating += Math.min(1, player.topScorerIn.length);
  if (player.currentSquad) rating += 1;
  return { rating: clamp(Math.round(rating), 70, 86), source: "general_balance_v2" };
}

for (const player of players) {
  const oldRating = before.get(player.id) ?? 70;
  const result = generalRating(player, oldRating);
  player.rating = result.rating;
  player.ratingSource = result.source;
  if (oldRating !== result.rating || ["Jude Bellingham", "Nicolás Otamendi"].includes(player.name)) {
    player.lastReviewed = "2026-08-06";
  }
}

// Igualar duplicados claros: alias idéntico y carrera de clubes sustancialmente coincidente.
const aliasIndex = new Map();
for (const player of players) {
  for (const raw of [player.name, ...(player.aliases ?? [])]) {
    const key = normalize(raw);
    if (key.length < 5) continue;
    if (!aliasIndex.has(key)) aliasIndex.set(key, []);
    aliasIndex.get(key).push(player);
  }
}
for (const group of aliasIndex.values()) {
  if (group.length < 2) continue;
  for (const left of group) {
    for (const right of group) {
      if (left.id === right.id) continue;
      const leftClubs = new Set((left.clubs ?? []).map(normalize));
      const rightClubs = new Set((right.clubs ?? []).map(normalize));
      const overlap = [...leftClubs].filter((club) => rightClubs.has(club)).length / Math.max(1, Math.min(leftClubs.size, rightClubs.size));
      if (overlap < 0.55) continue;
      const preferred = left.ratingSource === "curated_general" ? left : right.ratingSource === "curated_general" ? right : null;
      const other = preferred === left ? right : preferred === right ? left : null;
      if (preferred && other && preferred.rating !== other.rating) {
        other.rating = preferred.rating;
        other.ratingSource = "duplicate_synced";
      }
    }
  }
}

const byName = new Map(players.map((player) => [player.name, player]));
if (byName.get("Jude Bellingham")?.rating !== 88) throw new Error("Jude Bellingham debe conservar 88.");
if (byName.get("Nicolás Otamendi")?.rating !== 83) throw new Error("Nicolás Otamendi debe conservar 83.");

const ratings = players.map((player) => Number(player.rating));
const changes = players
  .filter((player) => before.get(player.id) !== player.rating)
  .map((player) => ({ id: player.id, name: player.name, before: before.get(player.id), after: player.rating, delta: player.rating - before.get(player.id) }));
const distribution = {};
for (const rating of ratings) distribution[rating] = (distribution[rating] ?? 0) + 1;
const report = {
  version: "4.10.0",
  players: players.length,
  changed: changes.length,
  unchanged: players.length - changes.length,
  minimum: Math.min(...ratings),
  maximum: Math.max(...ratings),
  average: Number((ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(2)),
  median: [...ratings].sort((a, b) => a - b)[Math.floor(ratings.length / 2)],
  over82: ratings.filter((rating) => rating >= 82).length,
  over90: ratings.filter((rating) => rating >= 90).length,
  distribution,
  regressions: {
    "Jude Bellingham": byName.get("Jude Bellingham")?.rating,
    "Nicolás Otamendi": byName.get("Nicolás Otamendi")?.rating,
  },
  largestDrops: [...changes].sort((a, b) => a.delta - b.delta).slice(0, 40),
  largestRises: [...changes].sort((a, b) => b.delta - a.delta).slice(0, 40),
  top100: [...players].sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name)).slice(0, 100).map(({ name, rating }) => ({ name, rating })),
  method: "Activos: nivel general reciente; retirados: pico/carrera. Títulos colectivos secundarios y anclajes editoriales para figuras conocidas.",
};

await mkdir(reportsDir, { recursive: true });
await writeFile(playersPath, JSON.stringify(players), "utf8");
await writeFile(reportPath, JSON.stringify(report, null, 2), "utf8");
console.log(`Valoración general v4.10 aplicada a ${players.length} jugadores; ${changes.length} medias cambiaron.`);
console.log(`Bellingham ${report.regressions["Jude Bellingham"]} · Otamendi ${report.regressions["Nicolás Otamendi"]} · media global ${report.average}`);
