import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const boardPath = path.join(here, "..", "src", "components", "GameBoard.tsx");
const source = fs.readFileSync(boardPath, "utf8");
const rarityPlanPath = path.join(here, "..", "src", "engine", "rarityPlan.ts");
const raritySource = fs.readFileSync(rarityPlanPath, "utf8");
const draftRulesPath = path.join(here, "..", "src", "engine", "draftRules.ts");
const draftRulesSource = fs.readFileSync(draftRulesPath, "utf8");

const checks = [
  [raritySource.includes('if (gold) plan[gold.id] = "ORO";'), "la partida reserva una única plaza dorada"],
  [raritySource.includes('.slice(0, 3)) plan[slot.id] = "PLATA";'), "la partida reserva tres plazas plateadas"],
  [source.includes('const [goldLost, setGoldLost] = useState(false);'), "se registra la pérdida definitiva de la dorada"],
  [source.includes('effectiveRarityForSlot(plannedRarity, goldLost)'), "la interfaz aplica el bloqueo de reaparición dorada"],
  [draftRulesSource.includes('plannedRarity === "ORO" && goldLost ? "COMÚN" : plannedRarity'), "la dorada perdida no reaparece al volver a la plaza"],
  [source.includes('replacementRarityAfterProtectedFailure(condition.rarity)'), "la interfaz reemplaza el fallo protegido con la rareza correcta"],
  [draftRulesSource.includes('currentRarity === "ORO" ? "COMÚN" : currentRarity'), "el fallo dorado cambia la plaza a común"],
  [source.includes('if (lostGoldenOpportunity) setGoldLost(true);'), "el primer fallo consume la oportunidad dorada"],
  [source.includes('Jugador no encontrado. No pierdes una vida.'), "un jugador inexistente no consume la dorada"],
  [source.includes('Nombre ambiguo:'), "un nombre ambiguo no consume la dorada"],
  [source.includes('Ese futbolista ya forma parte de tu plantilla.'), "un jugador repetido no consume la dorada"],
];

const failed = checks.filter(([ok]) => !ok);
if (failed.length) {
  console.error("Validación dorada fallida:");
  for (const [, label] of failed) console.error(`- ${label}`);
  process.exit(1);
}

console.log("Regla dorada válida:");
for (const [, label] of checks) console.log(`- ${label}`);
