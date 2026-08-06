import crypto from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";

const path = new URL("../src/data/players.json", import.meta.url);
const players = JSON.parse(await readFile(path, "utf8"));
const ratings = players.map((player) => Number(player.rating));
const errors = [];
const counts = {};
for (const rating of ratings) counts[rating] = (counts[rating] ?? 0) + 1;

const sorted = [...ratings].sort((a, b) => a - b);
const percentile = (p) => sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))];
const ratingSignature = crypto.createHash("sha256")
  .update(players.slice().sort((a, b) => a.id.localeCompare(b.id)).map((player) => `${player.id}:${player.rating}`).join("\n"))
  .digest("hex");
const byName = new Map(players.map((player) => [player.name, player]));

if (players.length !== 7000) errors.push(`La base tiene ${players.length} jugadores en lugar de 7000.`);
if (ratings.some((rating) => !Number.isInteger(rating))) errors.push("Hay valoraciones no enteras.");
if (Math.min(...ratings) < 70 || Math.max(...ratings) > 99) errors.push("Las valoraciones deben estar entre 70 y 99.");
if (players.some((player) => player.ratingSource === "market_value")) errors.push("Quedan valoraciones basadas directamente en valor de mercado.");
if (players.some((player) => player.ratingSource === "career_balance")) errors.push("Quedan valoraciones de la fórmula antigua basada excesivamente en títulos.");

const over90 = ratings.filter((rating) => rating >= 90).length;
const over90Percent = over90 / ratings.length * 100;
if (over90Percent > 3) errors.push("Demasiados jugadores con 90+: revisar el balance.");

const knownRatings = {
  "Lionel Messi": 98,
  "Cristiano Ronaldo": 98,
  "Jude Bellingham": 88,
  "Nicolás Otamendi": 83,
  "Bukayo Saka": 88,
  "Raphinha": 89,
  "Cole Palmer": 88,
  "Lamine Yamal": 89,
};
for (const [name, expected] of Object.entries(knownRatings)) {
  if (byName.get(name)?.rating !== expected) errors.push(`${name} no conserva la valoración ${expected}.`);
}
if ((byName.get("Jude Bellingham")?.rating ?? 0) <= (byName.get("Nicolás Otamendi")?.rating ?? 0)) {
  errors.push("La jerarquía Bellingham > Otamendi no se conserva.");
}
if ((byName.get("Danilo Luiz da Silva")?.rating ?? 99) > 84) {
  errors.push("Danilo sigue sobrevalorado por títulos colectivos.");
}
if ((byName.get("Olivier Giroud")?.rating ?? 99) > 87) {
  errors.push("Giroud sigue sobrevalorado por títulos colectivos.");
}

const normalize = (value = "") => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const aliasIndex = new Map();
for (const player of players) {
  for (const raw of [player.name, ...(player.aliases ?? [])]) {
    const key = normalize(raw);
    if (key.length < 5) continue;
    if (!aliasIndex.has(key)) aliasIndex.set(key, []);
    aliasIndex.get(key).push(player);
  }
}
const duplicateRatingConflicts = [];
for (const [alias, group] of aliasIndex) {
  if (group.length < 2) continue;
  for (let i = 0; i < group.length; i += 1) {
    for (let j = i + 1; j < group.length; j += 1) {
      const a = group[i], b = group[j];
      const aClubs = new Set((a.clubs ?? []).map(normalize));
      const bClubs = new Set((b.clubs ?? []).map(normalize));
      const overlap = [...aClubs].filter((club) => bClubs.has(club)).length / Math.max(1, Math.min(aClubs.size, bClubs.size));
      if (overlap >= 0.55 && a.rating !== b.rating && [a.ratingSource, b.ratingSource].some((source) => ["curated_general", "duplicate_synced"].includes(source))) duplicateRatingConflicts.push({ alias, left: a.name, right: b.name, leftRating: a.rating, rightRating: b.rating });
    }
  }
}
if (duplicateRatingConflicts.length) errors.push(`Hay ${duplicateRatingConflicts.length} duplicados probables con medias distintas.`);

const report = {
  version: "4.10.0",
  players: players.length,
  minimum: Math.min(...ratings),
  maximum: Math.max(...ratings),
  average: Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2)),
  median: percentile(0.5),
  percentile25: percentile(0.25),
  percentile75: percentile(0.75),
  over82: ratings.filter((rating) => rating >= 82).length,
  over90,
  over90Percent: Number(over90Percent.toFixed(2)),
  curatedGeneral: players.filter((player) => player.ratingSource === "curated_general").length,
  generalBalance: players.filter((player) => player.ratingSource === "general_balance_v2").length,
  duplicateSynced: players.filter((player) => player.ratingSource === "duplicate_synced").length,
  ratingSignature,
  knownRatings,
  duplicateRatingConflicts,
  distribution: counts,
  errors,
};

await mkdir(new URL("../reports/", import.meta.url), { recursive: true });
await writeFile(new URL("../reports/RATING-AUDIT-FINAL.json", import.meta.url), JSON.stringify(report, null, 2), "utf8");
if (errors.length) {
  console.error("Auditoría final de valoraciones fallida:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Valoraciones válidas: ${report.players} · rango ${report.minimum}-${report.maximum} · media ${report.average}`);
console.log(`- ${report.over82} jugadores con 82+; ${report.over90} con 90+ (${report.over90Percent}%)`);
console.log(`- Bellingham 88, Otamendi 83 y duplicados coherentes`);
console.log(`- firma final: ${report.ratingSignature}`);
