import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "gloria-conditions-"));
const localTsc = path.join(root, "node_modules", ".bin", process.platform === "win32" ? "tsc.cmd" : "tsc");
const tscCommand = fs.existsSync(localTsc) ? localTsc : (process.platform === "win32" ? "tsc.cmd" : "tsc");

const compile = spawnSync(tscCommand, [
  "src/types.ts",
  "src/engine/positions.ts",
  "src/engine/conditions.ts",
  "src/data/formations.ts",
  "--target", "ES2020",
  "--module", "commonjs",
  "--moduleResolution", "node",
  "--outDir", temp,
  "--skipLibCheck",
  "--esModuleInterop",
  "--noEmitOnError", "false",
], { cwd: root, encoding: "utf8" });

if (compile.status !== 0) {
  console.error("No se pudo compilar el motor para la validación de condiciones.");
  console.error(compile.stdout);
  console.error(compile.stderr);
  process.exit(1);
}

fs.writeFileSync(path.join(temp, "package.json"), '{"type":"commonjs"}');
const require = createRequire(import.meta.url);
const { generateCondition } = require(path.join(temp, "engine", "conditions.js"));
const { formations, BENCH_SLOTS } = require(path.join(temp, "data", "formations.js"));
const players = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "players.json"), "utf8"));
const playerIds = new Set(players.map((player) => player.id));
const positions = ["POR", "LD", "DFC", "LI", "MCD", "MC", "MCO", "MD", "MI", "ED", "EI", "SD", "DC", null];
const errors = [];
let generated = 0;
let checkedAnswers = 0;

const checkCondition = (condition, requestedRarity, usedIds = new Set()) => {
  if (!condition) return;
  generated += 1;
  if (requestedRarity && condition.rarity !== requestedRarity) errors.push(`Rareza solicitada ${requestedRarity}, recibida ${condition.rarity}.`);
  if (condition.answerCount !== condition.validPlayerIds.length) errors.push(`Conteo incorrecto en ${condition.id}.`);
  if (new Set(condition.validPlayerIds).size !== condition.validPlayerIds.length) errors.push(`Respuestas duplicadas en ${condition.id}.`);
  if (condition.validPlayerIds.some((id) => !playerIds.has(id))) errors.push(`Respuesta inexistente en ${condition.id}.`);
  if (condition.validPlayerIds.some((id) => usedIds.has(id))) errors.push(`Jugador ya usado reaparece en ${condition.id}.`);
  if (condition.validPlayerIds.some((id) => !condition.verifiedPlayerIds.includes(id))) errors.push(`Respuesta no verificada en ${condition.id}.`);
  if (condition.rarity === "ORO" && !(condition.answerCount >= 1 && condition.answerCount <= 5 && condition.ratingBonus === 3 && condition.protectsLife)) errors.push(`Regla de oro incorrecta en ${condition.id}.`);
  if (condition.rarity === "PLATA" && !(condition.answerCount >= 6 && condition.answerCount <= 10 && condition.ratingBonus === 1 && condition.protectsLife)) errors.push(`Regla de plata incorrecta en ${condition.id}.`);
  if (condition.rarity === "COMÚN" && !(condition.answerCount >= 11 && condition.ratingBonus === 0 && !condition.protectsLife)) errors.push(`Regla común incorrecta en ${condition.id}.`);
  checkedAnswers += condition.validPlayerIds.length;
};

const availability = new Map();

for (const position of positions) {
  for (const hybrid of position === null ? [false] : [false, true]) {
    const usedIds = new Set(players.slice(0, 3).map((player) => player.id));
    const condition = generateCondition(players, position, usedIds, undefined, hybrid);
    if (!condition) errors.push(`No se generó condición para ${position ?? "SUPLENTE"}${hybrid ? " híbrido" : ""}.`);
    checkCondition(condition, undefined, usedIds);

    for (const rarity of ["ORO", "PLATA", "COMÚN"]) {
      const rarityCondition = generateCondition(players, position, new Set(), undefined, hybrid, rarity);
      availability.set(`${position ?? "BENCH"}|${hybrid}|${rarity}`, Boolean(rarityCondition));
      checkCondition(rarityCondition, rarity);
    }
  }
}

for (const formation of formations) {
  const slots = [
    ...formation.slots.map((slot) => ({ id: slot.id, position: slot.position, bench: false })),
    ...Array.from({ length: BENCH_SLOTS }, (_, index) => ({ id: `bench-${index}`, position: null, bench: true })),
  ];
  const goldEligible = slots.filter((slot) => availability.get(`${slot.position ?? "BENCH"}|false|ORO`));
  if (!goldEligible.length) errors.push(`${formation.name} no tiene plaza elegible para la dorada.`);
  const selectedGold = goldEligible.find((slot) => !slot.bench) ?? goldEligible[0];
  const silverEligible = slots.filter((slot) => slot.id !== selectedGold?.id && availability.get(`${slot.position ?? "BENCH"}|false|PLATA`));
  if (silverEligible.length < 3) errors.push(`${formation.name} solo tiene ${silverEligible.length} plazas elegibles para plata.`);
}

fs.rmSync(temp, { recursive: true, force: true });

if (errors.length) {
  console.error("Validación funcional de condiciones fallida:");
  for (const error of [...new Set(errors)].slice(0, 100)) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Validación funcional de condiciones aprobada:");
console.log(`- ${positions.length} tipos de plaza probados en modo normal e híbrido`);
console.log(`- ${formations.length} formaciones con 1 dorada y 3 plateadas posibles`);
console.log(`- ${generated} condiciones generadas y ${checkedAnswers} respuestas comprobadas`);
console.log("- ninguna respuesta usada, inexistente, duplicada o no verificada fue aceptada");
