import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "gloria-accessible-"));
const localTsc = path.join(root, "node_modules", ".bin", process.platform === "win32" ? "tsc.cmd" : "tsc");
const tscCommand = fs.existsSync(localTsc) ? localTsc : (process.platform === "win32" ? "tsc.cmd" : "tsc");
const compile = spawnSync(tscCommand, [
  "src/types.ts",
  "src/engine/positions.ts",
  "src/engine/conditions.ts",
  "src/engine/rarityPlan.ts",
  "src/data/formations.ts",
  "--target", "ES2020",
  "--module", "commonjs",
  "--moduleResolution", "node",
  "--outDir", temp,
  "--skipLibCheck",
  "--esModuleInterop",
], { cwd: root, encoding: "utf8" });

if (compile.status !== 0) {
  console.error(compile.stdout);
  console.error(compile.stderr);
  process.exit(1);
}

fs.writeFileSync(path.join(temp, "package.json"), '{"type":"commonjs"}');
const require = createRequire(import.meta.url);
const { generateCondition } = require(path.join(temp, "engine", "conditions.js"));
const { createRarityPlan, allDraftSlots } = require(path.join(temp, "engine", "rarityPlan.js"));
const { formations } = require(path.join(temp, "data", "formations.js"));
const players = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "players.json"), "utf8"));
const positions = ["POR", "LD", "DFC", "LI", "MCD", "MC", "MCO", "MD", "MI", "ED", "EI", "SD", "DC", null];
const errors = [];
const check = (ok, label) => { if (!ok) errors.push(label); };

const samples = { "COMÚN": [], "PLATA": [], "ORO": [] };
for (const rarity of Object.keys(samples)) {
  for (const position of positions) {
    for (let run = 0; run < 8; run += 1) {
      const condition = generateCondition(players, position, new Set(), undefined, false, rarity);
      check(Boolean(condition), `No se genera ${rarity} para ${position ?? "SUPLENTE"}`);
      if (!condition) continue;
      samples[rarity].push(condition);
      check(condition.title.length <= 42, `Título largo: ${condition.title}`);
      check(condition.validPlayerIds.length === condition.answerCount, `Conteo incorrecto en ${condition.id}`);
      check(condition.validPlayerIds.every((id) => condition.verifiedPlayerIds.includes(id)), `Respuesta no verificada en ${condition.id}`);
    }
  }
}

check(samples["COMÚN"].every((item) => item.style === "DIRECTA"), "Las comunes deben ser siempre directas");
check(samples["PLATA"].filter((item) => item.style === "DIRECTA").length / samples["PLATA"].length >= 0.65, "Al menos 65% de las plateadas deben ser directas");
check(samples["ORO"].every((item) => item.style !== "DOBLE"), "Las doradas no deben usar retos dobles cuando hay alternativas accesibles");

let completedDrafts = 0;
let uniqueDrafts = 0;
for (const formation of formations) {
  for (let run = 0; run < 3; run += 1) {
    const plan = createRarityPlan(players, formation);
    check(Object.values(plan).filter((rarity) => rarity === "ORO").length === 1, `${formation.name}: cuota de oro incorrecta`);
    check(Object.values(plan).filter((rarity) => rarity === "PLATA").length === 3, `${formation.name}: cuota de plata incorrecta`);
    const usedPlayers = new Set();
    const seenConditions = new Set();
    let complete = true;
    for (const slot of allDraftSlots(formation)) {
      const rarity = plan[slot.id] ?? "COMÚN";
      const condition = generateCondition(players, slot.position, usedPlayers, undefined, false, rarity, seenConditions);
      const answer = condition?.validPlayerIds.find((id) => !usedPlayers.has(id));
      if (!condition || !answer) { complete = false; break; }
      seenConditions.add(condition.id);
      usedPlayers.add(answer);
    }
    if (complete && usedPlayers.size === 16) completedDrafts += 1;
    if (complete && seenConditions.size === 16) uniqueDrafts += 1;
  }
}

check(completedDrafts === formations.length * 3, "Todos los drafts de prueba deben completarse");
check(uniqueDrafts === formations.length * 3, "Las 16 condiciones de cada draft deben ser distintas");

fs.rmSync(temp, { recursive: true, force: true });
if (errors.length) {
  console.error("Prueba de condiciones accesibles fallida:");
  for (const error of [...new Set(errors)]) console.error(`- ${error}`);
  process.exit(1);
}

const summary = {
  commonDirect: 100,
  silverDirect: Math.round(samples["PLATA"].filter((item) => item.style === "DIRECTA").length / samples["PLATA"].length * 100),
  goldDirectOrSpecial: 100,
  completedDrafts,
  uniqueDrafts,
  samples: Object.fromEntries(Object.entries(samples).map(([rarity, items]) => [rarity, items.length])),
};
fs.mkdirSync(path.join(root, "reports"), { recursive: true });
fs.writeFileSync(path.join(root, "reports", "ACCESSIBLE-CONDITIONS-REPORT-v4.10.1.json"), JSON.stringify(summary, null, 2));
console.log("Condiciones accesibles aprobadas:");
console.log(`- comunes directas: ${summary.commonDirect}%`);
console.log(`- plateadas directas: ${summary.silverDirect}%`);
console.log("- doradas: retos directos o especiales, sin combinaciones dobles");
console.log(`- drafts completos y sin condiciones repetidas: ${completedDrafts}/${formations.length * 3}`);
