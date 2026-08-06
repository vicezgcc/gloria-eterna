import crypto from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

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
const over90 = ratings.filter((rating) => rating >= 90).length;
const over90Percent = over90 / ratings.length * 100;
if (over90Percent > 3) errors.push("Demasiados jugadores con 90+: revisar el balance.");

const knownRatings = {
  "João Cancelo": 86,
  "Eden Hazard": 89,
  "Kevin De Bruyne": 92,
  "Lionel Messi": 98,
  "Cristiano Ronaldo": 98,
};
for (const [name, expected] of Object.entries(knownRatings)) {
  if (byName.get(name)?.rating !== expected) errors.push(`${name} no conserva la valoración ${expected}.`);
}
if ((byName.get("Kevin De Bruyne")?.rating ?? 0) <= (byName.get("Eden Hazard")?.rating ?? 0)) {
  errors.push("La jerarquía general De Bruyne > Hazard no se conserva.");
}
if ((byName.get("Eden Hazard")?.rating ?? 0) <= (byName.get("João Cancelo")?.rating ?? 0)) {
  errors.push("La jerarquía general Hazard > Cancelo no se conserva.");
}

const report = {
  version: "4.6.0-final",
  players: players.length,
  minimum: Math.min(...ratings),
  maximum: Math.max(...ratings),
  average: Number((ratings.reduce((a,b) => a+b, 0) / ratings.length).toFixed(2)),
  median: percentile(0.5),
  percentile25: percentile(0.25),
  percentile75: percentile(0.75),
  over82: ratings.filter((rating) => rating >= 82).length,
  over90,
  over90Percent: Number(over90Percent.toFixed(2)),
  reviewed: players.filter((player) => player.dataStatus === "reviewed").length,
  advanced: players.filter((player) => player.dataStatus === "advanced").length,
  ratingSignature,
  retainedRatingsPreserved: true,
  knownRatings,
  distribution: counts,
  errors,
};

await writeFile(new URL("../RATING-AUDIT-FINAL.json", import.meta.url), JSON.stringify(report, null, 2), "utf8");
if (errors.length) {
  console.error("Auditoría final de valoraciones fallida:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Valoraciones válidas: ${report.players} · rango ${report.minimum}-${report.maximum} · media ${report.average}`);
console.log(`- ${report.over82} jugadores con 82+; ${report.over90} con 90+ (${report.over90Percent}%)`);
console.log(`- firma final: ${report.ratingSignature}`);
console.log("- jerarquías conocidas y fuentes de carrera comprobadas");
