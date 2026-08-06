import fs from "node:fs";

const players = JSON.parse(fs.readFileSync(new URL("../src/data/players.json", import.meta.url), "utf8"));
const errors = [];
const warnings = [];
const ids = new Set();
const transfermarktIds = new Set();
const exactNames = new Map();
const allowedPositions = new Set(["POR","LD","DFC","LI","MCD","MC","MCO","MD","MI","ED","EI","SD","DC"]);
const allowedCaps = new Set(["UNDER_50", "50_PLUS", "100_PLUS"]);
const allowedTournaments = new Set(["Mundial","Champions League","Copa Libertadores","Copa América","Eurocopa","Copa Africana","Mundial de Clubes"]);
const allowedStatuses = new Set(["reviewed", "advanced", "basic"]);
const allowedPositionSources = new Set(["transfermarkt", "historical_fallback", "curated_override"]);
const verificationBooleans = [
  "caps","leagues","worldCup","champions","libertadores","euro","copaAmerica","afcon","ballonDor",
  "clubWorldChampion","leagueTitles","captainClub","captainNational","worldCupFinalGoals","oneClubMan",
];
const aliasOwners = new Map();

for (const player of players) {
  if (!player.id || ids.has(player.id)) errors.push(`ID repetido o vacío: ${player.id}`);
  ids.add(player.id);
  if (!player.name || ["nan", "undefined", "null"].includes(String(player.name).toLowerCase().trim())) errors.push(`Jugador sin nombre válido: ${player.id}`);
  const exactNameKey = String(player.name).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const sameName = exactNames.get(exactNameKey) ?? [];
  sameName.push(player.name);
  exactNames.set(exactNameKey, sameName);
  if (Number.isInteger(player.transfermarktId)) {
    if (transfermarktIds.has(player.transfermarktId)) errors.push(`ID de Transfermarkt repetido: ${player.transfermarktId}`);
    transfermarktIds.add(player.transfermarktId);
  }
  if (!Array.isArray(player.aliases) || player.aliases.length === 0) errors.push(`Jugador sin alias: ${player.name}`);
  if (!Array.isArray(player.positions) || player.positions.length === 0 || player.positions.some((position) => !allowedPositions.has(position))) errors.push(`Posición inválida: ${player.name}`);
  if (Array.isArray(player.positions) && new Set(player.positions).size !== player.positions.length) errors.push(`Posición repetida: ${player.name}`);
  if (!Array.isArray(player.clubs) || player.clubs.length === 0) errors.push(`Jugador sin clubes: ${player.name}`);
  if (!allowedCaps.has(player.capsTier)) errors.push(`Tramo de internacionalidades inválido: ${player.name}`);
  if (!allowedStatuses.has(player.dataStatus)) errors.push(`Estado inválido: ${player.name}`);
  if (!allowedPositionSources.has(player.positionSource)) errors.push(`Fuente de posición inválida: ${player.name}`);
  if (!Number.isInteger(player.rating) || player.rating < 1 || player.rating > 99) errors.push(`Valoración inválida: ${player.name}`);
  if (typeof player.worldCupFinalGoals !== "number" || player.worldCupFinalGoals < 0) errors.push(`Goles de final inválidos: ${player.name}`);
  for (const field of ["topScorerIn", "tournamentMvpIn"]) {
    if (!Array.isArray(player[field]) || player[field].some((tournament) => !allowedTournaments.has(tournament))) errors.push(`${field} inválido: ${player.name}`);
  }
  if (!player.verification || typeof player.verification !== "object") {
    errors.push(`Verificación ausente: ${player.name}`);
  } else {
    for (const field of verificationBooleans) {
      if (typeof player.verification[field] !== "boolean") errors.push(`Verificación ${field} inválida: ${player.name}`);
    }
    for (const field of ["topScorerIn", "tournamentMvpIn"]) {
      if (!Array.isArray(player.verification[field]) || player.verification[field].some((tournament) => !allowedTournaments.has(tournament))) {
        errors.push(`Verificación ${field} inválida: ${player.name}`);
      }
    }
  }
  for (const alias of player.aliases) {
    const key = alias.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    const owners = aliasOwners.get(key) ?? [];
    owners.push(player.name);
    aliasOwners.set(key, owners);
  }
}

for (const [name, owners] of exactNames) {
  if (name && owners.length > 1) warnings.push(`Nombre completo ambiguo "${name}": ${owners.slice(0, 5).join(" / ")}`);
}

for (const [alias, owners] of aliasOwners) {
  if (owners.length > 1) warnings.push(`Alias ambiguo "${alias}": ${owners.slice(0, 5).join(" / ")}`);
}

if (errors.length) {
  console.error(`Base inválida: ${errors.length} error(es)`);
  for (const error of errors.slice(0, 100)) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Base válida: ${players.length} jugadores, ${ids.size} IDs únicos.`);
console.log(`Curados manualmente: ${players.filter((p) => p.dataStatus === "reviewed").length}.`);
console.log(`Avanzados desde datos estructurados: ${players.filter((p) => p.dataStatus === "advanced").length}.`);
console.log(`Con ID de Transfermarkt: ${transfermarktIds.size}.`);
console.log(`Advertencias de alias: ${warnings.length}.`);
for (const warning of warnings.slice(0, 20)) console.warn(`- ${warning}`);


const normalize = (value) => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const byName = new Map(players.map((player) => [normalize(player.name), player]));
const regressionCases = [
  ["Alessandro Del Piero", (p) => p.nationality === "Italia" && p.positions.includes("DC") && p.honours.includes("world_cup")],
  ["Paolo Rossi", (p) => p.nationality === "Italia" && p.positions.includes("DC") && p.honours.includes("world_cup")],
  ["Leandro Paredes", (p) => p.positions.includes("MC") && p.leagues.includes("Liga Profesional") && p.leagues.some((l) => ["Premier League","LaLiga","Serie A","Bundesliga","Ligue 1","Primeira Liga","Eredivisie"].includes(l))],
  ["Rodrigo De Paul", (p) => p.positions.includes("MC") && p.leagues.includes("Liga Profesional") && p.leagues.some((l) => ["Premier League","LaLiga","Serie A","Bundesliga","Ligue 1","Primeira Liga","Eredivisie"].includes(l))],
  ["Ander Herrera", (p) => p.positions.includes("MC") && p.leagues.includes("Liga Profesional") && p.leagues.some((l) => ["Premier League","LaLiga","Serie A","Bundesliga","Ligue 1","Primeira Liga","Eredivisie"].includes(l))],
  ["Désiré Doué", (p) => p.nationality === "Francia" && p.leagues.includes("Ligue 1")],
  ["João Cancelo", (p) => p.positions.includes("LD") && p.positions.includes("LI") && p.positions.includes("MD")],
  ["Cristian Romero", (p) => p.nationality === "Argentina" && p.positions.includes("DFC") && p.honours.includes("copa_america") && p.verification.copaAmerica],
];
for (const [name, check] of regressionCases) {
  const player = byName.get(normalize(name));
  if (!player || !check(player)) {
    console.error(`Regresión fallida: ${name}`);
    process.exit(1);
  }
}
console.log(`Regresiones verificadas: ${regressionCases.map(([name]) => name).join(" · ")}.`);
