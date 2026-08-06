import fs from "node:fs";

const players = JSON.parse(fs.readFileSync(new URL("../src/data/players.json", import.meta.url), "utf8"));
const overrides = JSON.parse(fs.readFileSync(new URL("./position-overrides.json", import.meta.url), "utf8"));
const allowed = new Set(["POR","LD","DFC","LI","MCD","MC","MCO","MD","MI","ED","EI","SD","DC"]);
const groups = [
  ["POR"],
  ["DFC", "MCD"],
  ["LD", "MD", "ED"],
  ["LI", "MI", "EI"],
  ["MCD", "MC", "MCO", "MD", "MI"],
  ["MCO", "ED", "EI", "SD", "DC"],
];

const errors = [];
const counts = Object.fromEntries([...allowed].map((position) => [position, 0]));
let multiPosition = 0;
let reviewed = 0;
for (const player of players) {
  if (!Array.isArray(player.positions) || player.positions.length === 0) {
    errors.push(`${player.name}: sin posiciones`);
    continue;
  }
  if (new Set(player.positions).size !== player.positions.length) errors.push(`${player.name}: posiciones repetidas`);
  for (const position of player.positions) {
    if (!allowed.has(position)) errors.push(`${player.name}: posición inválida ${position}`);
    else counts[position] += 1;
  }
  if (player.positions.length > 1) multiPosition += 1;
  if (player.dataStatus === "reviewed") reviewed += 1;
}

for (const [id, expected] of Object.entries(overrides)) {
  const player = players.find((item) => String(item.transfermarktId ?? "") === id);
  if (!player) {
    errors.push(`Override sin jugador: ${id}`);
    continue;
  }
  if (expected.some((position) => !player.positions.includes(position))) {
    errors.push(`${player.name}: no aplicó override ${expected.join("/")}`);
  }
}

// Las familias del modo híbrido deben ser simétricas.
for (const group of groups) {
  for (const a of group) {
    for (const b of group) {
      const groupsA = groups.filter((item) => item.includes(a)).flat();
      const groupsB = groups.filter((item) => item.includes(b)).flat();
      if (groupsA.includes(b) !== groupsB.includes(a)) errors.push(`Familia híbrida asimétrica: ${a}/${b}`);
    }
  }
}

const report = {
  auditedAt: new Date().toISOString(),
  players: players.length,
  structurallyValid: errors.length === 0,
  reviewedProfiles: reviewed,
  multiPositionProfiles: multiPosition,
  singlePositionProfiles: players.length - multiPosition,
  countsByPosition: counts,
  manualOverrides: Object.keys(overrides).length,
  note: "La auditoría comprueba estructura, consistencia y overrides. No sustituye una revisión biográfica manual de cada futbolista.",
  errors,
};
fs.mkdirSync(new URL("../reports/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../reports/POSITION-AUDIT.json", import.meta.url), JSON.stringify(report, null, 2));
if (errors.length) {
  console.error(`Auditoría de posiciones fallida: ${errors.length} error(es).`);
  for (const error of errors.slice(0, 50)) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Posiciones válidas: ${players.length} jugadores; ${multiPosition} con más de una posición.`);
console.log(`Overrides manuales aplicados: ${Object.keys(overrides).length}.`);
