import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "gloria-functional-"));
const localTsc = path.join(root, "node_modules", ".bin", process.platform === "win32" ? "tsc.cmd" : "tsc");
const tscCommand = fs.existsSync(localTsc) ? localTsc : (process.platform === "win32" ? "tsc.cmd" : "tsc");
const errors = [];
let checksPassed = 0;
const check = (value, label) => {
  if (!value) errors.push(label);
  else checksPassed += 1;
};

const compile = spawnSync(tscCommand, [
  "src/types.ts",
  "src/engine/normalize.ts",
  "src/engine/playerSearch.ts",
  "src/engine/positions.ts",
  "src/engine/conditions.ts",
  "src/engine/draftRules.ts",
  "src/engine/rarityPlan.ts",
  "src/engine/simulation.ts",
  "src/data/formations.ts",
  "src/data/opponents.ts",
  "src/data/clubs.ts",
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
const { findPlayers, formatAmbiguousPlayerChoices } = require(path.join(temp, "engine", "playerSearch.js"));
const { hybridAcceptedPositions, playerFitsPosition } = require(path.join(temp, "engine", "positions.js"));
const { generateCondition } = require(path.join(temp, "engine", "conditions.js"));
const { effectiveRarityForSlot, replacementRarityAfterProtectedFailure, consumesGoldenOpportunity, isConditionSlotLocked } = require(path.join(temp, "engine", "draftRules.js"));
const { createRarityPlan, allDraftSlots } = require(path.join(temp, "engine", "rarityPlan.js"));
const simulation = require(path.join(temp, "engine", "simulation.js"));
const { formations } = require(path.join(temp, "data", "formations.js"));
const { historicalOpponents, drawOpponent } = require(path.join(temp, "data", "opponents.js"));
const { clubs } = require(path.join(temp, "data", "clubs.js"));
const players = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "players.json"), "utf8"));
const byName = (name) => players.find((player) => player.name === name);

// 1) Integridad de base y medias recalibradas.
check(players.length === 7000, "La base mantiene exactamente 7.000 jugadores");
check(new Set(players.map((player) => player.id)).size === players.length, "Todos los IDs son únicos");
const ratingSignature = crypto.createHash("sha256")
  .update(players.slice().sort((a, b) => a.id.localeCompare(b.id)).map((player) => `${player.id}:${player.rating}`).join("\n"))
  .digest("hex");
check(ratingSignature === "7f28dd60939bf4c2bc7882cc1ee1c6ffc59268a3b1e24ca908c6fc31c8491989", "La firma final de valoraciones y reemplazos es estable");
check(Math.min(...players.map((player) => player.rating)) === 71, "La media mínima sigue en 71");
check(Math.max(...players.map((player) => player.rating)) === 98, "La media máxima sigue en 98");
check(players.filter((player) => player.rating >= 90).length === 185, "La base final contiene 185 jugadores con 90+");
for (const [name, rating] of Object.entries({ "João Cancelo": 86, "Eden Hazard": 89, "Kevin De Bruyne": 92, "Jude Bellingham": 88, "Nicolás Otamendi": 83 })) {
  check(byName(name)?.rating === rating, `${name} conserva media ${rating}`);
}

// 2) Casos de regresión, buscador y posiciones.
const regressionPositions = {
  "João Cancelo": ["LD", "LI", "MD"],
  "Alessandro Del Piero": ["SD", "DC", "MCO"],
  "Paolo Rossi": ["DC"],
  "Leandro Paredes": ["MCD", "MC", "MCO"],
  "Rodrigo De Paul": ["MC", "MCD", "MCO", "MD"],
  "Ander Herrera": ["MC", "MCD", "MCO"],
  "Désiré Doué": ["ED", "EI", "MCO", "MC"],
  "Cristian Romero": ["DFC"],
};
for (const [name, expected] of Object.entries({
  "Bernardo Silva": ["MCO", "MC"],
  "Jude Bellingham": ["MCO", "MC"],
  "Joshua Kimmich": ["MCD", "MC"],
  "Sami Khedira": ["MC", "MCD"],
})) {
  const player = byName(name);
  check(Boolean(player), `${name} existe para la revisión de mediocampistas`);
  for (const position of expected) check(player?.positions.includes(position), `${name} acepta ${position}`);
}
for (const name of ["Alfredo Di Stéfano", "Ferenc Puskás", "Lev Yashin", "Zico", "Lamine Yamal", "Gavi", "Victor Osimhen", "Florian Wirtz", "Theo Hernández"]) {
  check(Boolean(byName(name)), `${name} está incluido entre los perfiles de alta selección`);
}
for (const name of ["Wesley Sneijder", "Didier Deschamps", "Gary Lineker", "Gordon Banks", "Ian Rush", "Obdulio Varela", "Teodoro Fernández", "Roger Milla", "Abedi Pelé", "Hidetoshi Nakata", "Ali Daei", "Hugo Sotil", "Rafael Márquez", "Park Ji-sung"]) {
  check(Boolean(byName(name)), `${name} está incluido en la curación v4.7`);
}
for (const name of ["Xavi Simons", "Benjamin Šeško", "Pau Cubarsí", "Nico Williams", "Kenan Yıldız", "Leny Yoro", "Estêvão", "Jhon Durán", "Sepp Maier"]) {
  check(Boolean(byName(name)), `${name} está incluido en la revisión v4.8`);
}
check(!players.some((player) => ["tm-56820", "tm-5641", "tm-28307", "tm-28339", "tm-43960", "tm-5431", "tm-12105", "tm-5664", "tm-5622"].includes(player.id)), "Los nueve perfiles de baja selección fueron sustituidos");
check(players.filter((player) => player.id.startsWith("curated-v47-")).length === 30, "La v4.7 añade 30 perfiles de alta probabilidad de selección");
check(!players.some((player) => ["tm-818082", "tm-1219749", "tm-975128", "tm-253686", "tm-181550"].includes(player.id)), "Los perfiles ambiguos y de relevancia mínima fueron retirados");

for (const [name, expected] of Object.entries(regressionPositions)) {
  const player = byName(name);
  check(Boolean(player), `${name} existe`);
  for (const position of expected) check(player?.positions.includes(position), `${name} acepta ${position}`);
}
for (const [query, expected] of [
  ["joao cancelo", "João Cancelo"], ["desire doue", "Désiré Doué"], ["del piero", "Alessandro Del Piero"],
  ["paredes", "Leandro Paredes"], ["de paul", "Rodrigo De Paul"],
]) {
  const matches = findPlayers(players, query);
  check(matches.length === 1 && matches[0].name === expected, `“${query}” encuentra a ${expected}`);
}
const marceloMatches = findPlayers(players, "Marcelo");
check(marceloMatches.length === 1 && marceloMatches[0].id === "marcelo", "El nombre exacto Marcelo selecciona al lateral brasileño sin ambigüedad");
const marceloGuedesMatches = findPlayers(players, "Marcelo Antonio Guedes Filho");
check(marceloGuedesMatches.length === 1 && marceloGuedesMatches[0].id === "tm-52920", "El nombre completo distingue a Marcelo Antônio Guedes Filho");
const ronaldoChoices = findPlayers(players, "Ronaldo");
const ronaldoLabel = formatAmbiguousPlayerChoices(ronaldoChoices);
check(ronaldoChoices.length > 1 && ronaldoLabel.includes("Portugal") && ronaldoLabel.includes("Brasil"), "Las ambigüedades muestran posición, nacionalidad y club en vez de nombres repetidos");
const positions = ["POR", "LD", "DFC", "LI", "MCD", "MC", "MCO", "MD", "MI", "ED", "EI", "SD", "DC"];
let playerPositionChecks = 0;
let allRegisteredPositionsPass = true;
for (const player of players) for (const position of player.positions) {
  playerPositionChecks += 1;
  if (!playerFitsPosition(player, position, false)) allRegisteredPositionsPass = false;
}
check(allRegisteredPositionsPass, `${playerPositionChecks} posiciones registradas funcionan en modo normal`);
let hybridSymmetric = true;
for (const a of positions) for (const b of positions) {
  if (hybridAcceptedPositions(a).includes(b) !== hybridAcceptedPositions(b).includes(a)) hybridSymmetric = false;
}
check(hybridSymmetric, "Las familias híbridas son simétricas");
check(hybridAcceptedPositions("POR").length === 1, "El portero queda aislado en modo híbrido");

// 3) Regla dorada y plateada como transición funcional pura.
check(effectiveRarityForSlot("ORO", false) === "ORO", "La dorada aparece mientras esté disponible");
check(effectiveRarityForSlot("ORO", true) === "COMÚN", "La dorada perdida no vuelve a aparecer");
check(replacementRarityAfterProtectedFailure("ORO") === "COMÚN", "Un fallo dorado cambia a condición común");
check(replacementRarityAfterProtectedFailure("PLATA") === "PLATA", "Un fallo plateado conserva su rareza protegida");
check(consumesGoldenOpportunity("ORO") && !consumesGoldenOpportunity("PLATA"), "Solo un fallo dorado consume la oportunidad dorada");
check(isConditionSlotLocked("slot-1", true), "Una plaza con condición activa queda bloqueada");
check(!isConditionSlotLocked("slot-1", false) && !isConditionSlotLocked(null, true), "La plaza se libera cuando ya no existe una condición activa");

// 4) Condiciones reales en plazas representativas.
const representativeCases = [
  ["POR", false, "COMÚN"], ["LI", false, "ORO"], ["MC", false, "PLATA"],
  ["MCO", true, "COMÚN"], ["DC", true, "PLATA"], [null, false, "ORO"], [null, false, "COMÚN"],
];
let generatedConditions = 0;
let checkedAnswers = 0;
for (const [position, hybrid, rarity] of representativeCases) {
  const condition = generateCondition(players, position, new Set(), undefined, hybrid, rarity);
  check(Boolean(condition), `Se genera ${rarity} para ${position ?? "SUPLENTE"}${hybrid ? " híbrido" : ""}`);
  if (!condition) continue;
  generatedConditions += 1;
  check(condition.rarity === rarity, `La condición mantiene rareza ${rarity}`);
  check(condition.answerCount === condition.validPlayerIds.length, `Conteo correcto en ${condition.id}`);
  check(condition.validPlayerIds.every((id) => condition.verifiedPlayerIds.includes(id)), `Respuestas verificadas en ${condition.id}`);
  if (rarity === "ORO") check(condition.answerCount <= 5 && condition.ratingBonus === 3 && condition.protectsLife, `Oro correcto en ${condition.id}`);
  if (rarity === "PLATA") check(condition.answerCount >= 6 && condition.answerCount <= 10 && condition.ratingBonus === 1 && condition.protectsLife, `Plata correcta en ${condition.id}`);
  if (rarity === "COMÚN") check(condition.answerCount >= 11 && condition.ratingBonus === 0 && !condition.protectsLife, `Común correcta en ${condition.id}`);
  const answerPlayers = condition.validPlayerIds.map((id) => players.find((player) => player.id === id));
  checkedAnswers += answerPlayers.length;
  check(answerPlayers.every(Boolean), `Todas las respuestas de ${condition.id} existen`);
  if (position) check(answerPlayers.every((player) => playerFitsPosition(player, position, hybrid)), `Todas las respuestas de ${condition.id} encajan en posición`);
}

// 5) Una partida completa real y cuotas de las diez formaciones.
const originalRandom = Math.random;
const seededRandom = (seed) => {
  let state = seed >>> 0;
  return () => ((state = (state * 1664525 + 1013904223) >>> 0) / 4294967296);
};
let formationPlans = 0;
for (const formation of formations) {
  Math.random = seededRandom(formation.id.length * 1009 + 445);
  const plan = createRarityPlan(players, formation);
  check(Object.values(plan).filter((rarity) => rarity === "ORO").length === 1, `${formation.name}: una dorada`);
  check(Object.values(plan).filter((rarity) => rarity === "PLATA").length === 3, `${formation.name}: tres plateadas`);
  formationPlans += 1;
}
const testedFormation = formations.find((item) => item.id === "433-balanced") ?? formations[0];
Math.random = seededRandom(445433);
const plan = createRarityPlan(players, testedFormation);
const used = new Set();
let fullDraftCompleted = true;
for (const slot of allDraftSlots(testedFormation)) {
  const rarity = plan[slot.id] ?? "COMÚN";
  const condition = generateCondition(players, slot.position, used, undefined, false, rarity);
  const answer = condition?.validPlayerIds.find((id) => !used.has(id));
  if (!condition || !answer) {
    fullDraftCompleted = false;
    break;
  }
  used.add(answer);
}
check(fullDraftCompleted && used.size === 16, "Una partida 4-3-3 completa las 16 plazas sin bloquearse");
Math.random = originalRandom;

// 6) Simulación estadística y eventos interactivos.
const formation = testedFormation;
const makeSquad = (target) => {
  const usedIds = new Set();
  return formation.slots.map((slot) => {
    const candidate = players
      .filter((player) => player.positions.includes(slot.position) && !usedIds.has(player.id))
      .sort((a, b) => Math.abs(a.rating - target) - Math.abs(b.rating - target))[0];
    usedIds.add(candidate.id);
    return { slotId: slot.id, position: slot.position, player: candidate, baseRating: candidate.rating, rarityBonus: 0 };
  });
};
const simulationRows = [];
Math.random = seededRandom(450001);
for (const [target, rivalRating] of [[92, 84], [86, 86], [78, 90]]) {
  const squad = makeSquad(target);
  const baseOpponent = historicalOpponents[0];
  const opponent = { ...baseOpponent, rating: rivalRating, attack: rivalRating, midfield: rivalRating, defense: rivalRating };
  let wins = 0;
  let finite = true;
  for (let index = 0; index < 500; index += 1) {
    const result = simulation.simulateNaturalMatch({ squad, formation, opponent, round: "cuartos", home: index % 2 === 0, leg: index % 2 === 0 ? 1 : 2, unavailableIds: new Set() });
    if (result.userGoals > result.opponentGoals) wins += 1;
    if (!Number.isFinite(result.userXg) || !Number.isFinite(result.opponentXg)) finite = false;
  }
  check(finite, `La simulación ${target}/${rivalRating} produce xG válido`);
  simulationRows.push({ target, rivalRating, winRate: wins / 5 });
}
check(simulationRows[0].winRate > simulationRows[1].winRate && simulationRows[1].winRate > simulationRows[2].winRate, "Una mejor plantilla gana más, sin garantizar resultados");
let balancedWins = 0;
let balancedDraws = 0;
let balancedGoals = 0;
const balancedSquad = makeSquad(86);
const balancedBase = historicalOpponents[0];
const balancedOpponent = { ...balancedBase, rating: 86, attack: 86, midfield: 86, defense: 86 };
Math.random = seededRandom(470047);
for (let index = 0; index < 8000; index += 1) {
  const naturalResult = simulation.simulateNaturalMatch({ squad: balancedSquad, formation, opponent: balancedOpponent, round: "cuartos", home: index % 2 === 0, leg: index % 2 === 0 ? 1 : 2, unavailableIds: new Set() });
  let userGoals = naturalResult.userGoals;
  let opponentGoals = naturalResult.opponentGoals;
  for (const chance of simulation.createInteractiveChances(naturalResult.userStrength, naturalResult.opponentStrength, false)) {
    const resolved = simulation.resolveInteractiveChance(chance, Math.floor(Math.random() * 9), naturalResult.userStrength, naturalResult.opponentStrength, index % 2 === 0);
    userGoals += resolved.userGoal;
    opponentGoals += resolved.opponentGoal;
  }
  balancedGoals += userGoals + opponentGoals;
  if (userGoals > opponentGoals) balancedWins += 1;
  else if (userGoals === opponentGoals) balancedDraws += 1;
}
Math.random = originalRandom;
const balancedWinRate = balancedWins / 8000;
const balancedAverageGoals = balancedGoals / 8000;
check(balancedWinRate >= 0.37 && balancedWinRate <= 0.43, "Un cruce equilibrado mantiene una probabilidad de victoria cercana al 40%");
check(balancedAverageGoals >= 2.3 && balancedAverageGoals <= 3.2, "Los partidos producen una cantidad de goles realista");
let regularEventsValid = true;
let extraEventsValid = true;
for (let index = 0; index < 500; index += 1) {
  const regular = simulation.createInteractiveChances(84, 88, false);
  if (regular.length !== 4 || regular.filter((chance) => chance.direction === "attack").length < 2) regularEventsValid = false;
  const extra = simulation.createInteractiveChances(84, 88, true);
  if (extra.length !== 2 || extra.filter((chance) => chance.direction === "attack").length !== 1) extraEventsValid = false;
}
check(regularEventsValid, "500 partidos respetan cuatro eventos y no más ataques en contra");
check(extraEventsValid, "500 prórrogas respetan una ocasión a favor y una en contra");

let probabilityCases = 0;
for (const direction of ["attack", "defend"]) {
  for (const difference of [-10, 0, 10]) {
    for (const home of [false, true]) {
      const chance = { id: `prob-${direction}-${difference}-${home}`, minute: 55, direction, aiZone: 4 };
      const preview = simulation.getInteractiveChanceProbabilities(chance, 85 + difference, 85, home);
      check(preview.successProbability >= 0 && preview.successProbability <= 1, `${direction}: éxito estimado dentro de rango`);
      check(Math.abs(preview.successProbability + preview.failureProbability - 1) < 1e-12, `${direction}: éxito y error suman 100%`);
      for (let zone = 0; zone < 9; zone += 1) {
        const exact = simulation.getInteractiveChanceProbabilities(chance, 85 + difference, 85, home, zone);
        check(exact.successProbability >= 0 && exact.successProbability <= 1, `${direction}: probabilidad exacta válida en zona ${zone + 1}`);
        check(Math.abs(exact.successProbability + exact.failureProbability - 1) < 1e-12, `${direction}: probabilidad exacta suma 100%`);
        probabilityCases += 1;
      }
    }
  }
}

const observedChance = { id: "observed-attack", minute: 70, direction: "attack", aiZone: 4 };
const observedProbability = simulation.getInteractiveChanceProbabilities(observedChance, 88, 86, true, 0).successProbability;
let observedSuccesses = 0;
Math.random = seededRandom(450045);
for (let index = 0; index < 5000; index += 1) {
  observedSuccesses += simulation.resolveInteractiveChance(observedChance, 0, 88, 86, true).userGoal;
}
Math.random = originalRandom;
const observedRate = observedSuccesses / 5000;
check(Math.abs(observedRate - observedProbability) < 0.025, "La frecuencia observada coincide con la probabilidad mostrada");
const scorerChance = { id: "scorer-attack", minute: 77, direction: "attack", aiZone: 0 };
let scorerResult;
Math.random = () => 0;
scorerResult = simulation.resolveInteractiveChance(scorerChance, 1, 90, 80, true, { user: { id: "scorer-id", name: "Goleador de prueba" }, opponent: "Rival de prueba" });
Math.random = originalRandom;
check(scorerResult.event.text.includes("Goleador de prueba") && scorerResult.event.playerId === "scorer-id", "Las oportunidades interactivas muestran al goleador del usuario");
check(historicalOpponents.every((item) => simulation.pickHistoricalScorer(item.id) !== "Delantero rival"), "Los 32 rivales históricos tienen goleadores registrados");

const neutralSquad = makeSquad(86);
const neutralOpponent = historicalOpponents.find((item) => item.competition === "champions") ?? historicalOpponents[0];
const finalHome = simulation.simulateNaturalMatch({ squad: neutralSquad, formation, opponent: neutralOpponent, round: "final", home: true, leg: 1, unavailableIds: new Set() });
const finalAway = simulation.simulateNaturalMatch({ squad: neutralSquad, formation, opponent: neutralOpponent, round: "final", home: false, leg: 1, unavailableIds: new Set() });
check(finalHome.userXg === finalAway.userXg && finalHome.opponentXg === finalAway.opponentXg, "La final es realmente neutral");
let opponentDrawsValid = true;
for (const competition of ["libertadores", "champions"]) for (const round of ["octavos", "cuartos", "semifinal", "final"]) {
  for (let index = 0; index < 50; index += 1) {
    if (drawOpponent(competition, round, new Set())?.competition !== competition) opponentDrawsValid = false;
  }
}
check(opponentDrawsValid, "400 sorteos entregan rivales de la competición correcta");

let diversityPassed = true;
for (const position of ["MC", "MCO", "MCD", "DC", "DFC"]) {
  const ids = new Set();
  Math.random = seededRandom(4700 + position.charCodeAt(0) + position.length);
  for (let index = 0; index < 140; index += 1) {
    const condition = generateCondition(players, position, new Set(), undefined, false, "COMÚN");
    if (condition) ids.add(condition.id);
  }
  if (ids.size < 28) diversityPassed = false;
}
Math.random = originalRandom;
check(diversityPassed, "Las posiciones centrales y ofensivas cuentan con un catálogo amplio de condiciones");

// 7) Cableado de interfaz e imágenes.
const appSource = fs.readFileSync(path.join(root, "src", "App.tsx"), "utf8");
const stylesSource = fs.readFileSync(path.join(root, "src", "styles.css"), "utf8");
const gameSource = fs.readFileSync(path.join(root, "src", "components", "GameBoard.tsx"), "utf8");
const tournamentSource = fs.readFileSync(path.join(root, "src", "components", "TournamentScreen.tsx"), "utf8");
const logoSource = fs.readFileSync(path.join(root, "src", "components", "WikiLogo.tsx"), "utf8");
check(gameSource.includes("const TOTAL_TIME = 300"), "El cronómetro dura cinco minutos");
check(gameSource.includes("lives + 2"), "Cada vida perdida elimina una plaza de suplente");
check(gameSource.includes("finishedRef.current"), "La partida solo termina una vez");
check(gameSource.includes("!condition.verifiedPlayerIds.includes(player.id)"), "Una combinación sin certeza no castiga al usuario");
check(gameSource.includes("Respuesta no penalizada: la condición cambia automáticamente."), "La combinación incierta cambia sin mostrar mensajes técnicos");
check(gameSource.includes("isConditionSlotLocked") && gameSource.includes("Responde la condición activa"), "La interfaz impide cambiar de posición con una condición pendiente");
for (const message of ["¡GOL!", "GOL DEL RIVAL", "¡ATAJADA!", "¡FALLÓ!"]) check(tournamentSource.includes(message), `La simulación muestra ${message}`);
check(tournamentSource.includes("chance-probability"), "La interfaz muestra la probabilidad de cada oportunidad");
check(tournamentSource.includes("ÉXITO") && tournamentSource.includes("ERROR"), "La interfaz separa éxito y error");
check(tournamentSource.includes("ÉXITO APLICADO") && tournamentSource.includes("ERROR APLICADO"), "El resultado muestra la probabilidad realmente aplicada");
const resultSource = fs.readFileSync(path.join(root, "src", "components", "ResultScreen.tsx"), "utf8");
check(resultSource.includes("result-team-panel") && resultSource.includes("ONCE TITULAR"), "La pantalla final coloca el equipo a la izquierda");
check(stylesSource.includes("max-width: 1280px") && stylesSource.includes("result-shell"), "La interfaz general usa un ancho más compacto");
check(gameSource.includes("RECENT_CONDITIONS_KEY") && gameSource.includes("conditionHistoryRef.current.size > 40"), "Las condiciones recientes se rotan entre partidas");
check(simulation.USER_NATURAL_XG_BOOST === 1.15, "La simulación conserva una ventaja moderada para el usuario");
check(tournamentSource.includes("match-clock") && tournamentSource.includes("CRONÓMETRO"), "El torneo muestra un cronómetro de partido");
check(tournamentSource.includes("match-scorers") && tournamentSource.includes("GOLEADORES"), "El torneo muestra los goleadores durante la simulación");
check(appSource.includes("theme-${competition}"), "La competición activa su paleta visual");
check(stylesSource.includes(".theme-libertadores") && stylesSource.includes("#dfb72e"), "Libertadores usa una paleta dorada");
check(stylesSource.includes(".theme-champions") && stylesSource.includes("#184fc4"), "Champions usa una paleta azul");
check(logoSource.includes("api/rest_v1/page/summary"), "Los escudos usan REST Summary");
check(logoSource.includes("claims?.P154"), "Los escudos usan Wikidata P154 como respaldo");
check(logoSource.includes("stable-logos-v3-liverpool"), "La caché final de escudos está renovada");
check(logoSource.includes("state.key === cacheKey"), "El cambio de rival descarta la imagen anterior");
check(logoSource.includes("Escudo del Club Atlético Vélez Sarsfield.svg"), "Vélez usa el escudo corregido");
check(logoSource.includes("Sport Club Corinthians Paulista Logo.png"), "Corinthians usa el escudo corregido");
check(logoSource.includes("Universidad Cesar Vallejo.svg"), "César Vallejo usa el escudo corregido");
check(logoSource.includes("Liverpool FC.svg"), "Liverpool usa el escudo corregido");
check(clubs.find((item) => item.id === "velez")?.wikiTitle === "Club Atlético Vélez Sarsfield", "Vélez usa el artículo canónico");
check(clubs.find((item) => item.id === "cesar-vallejo")?.wikiTitle === "Club Deportivo Universidad César Vallejo", "César Vallejo usa el artículo canónico");
check(clubs.length === 120, "Hay 120 clubes seleccionables");
check(historicalOpponents.length === 32, "Hay 32 rivales históricos");
const clubTitles = new Set(clubs.map((club) => club.wikiTitle));
check(historicalOpponents.every((opponent) => clubTitles.has(opponent.wikiTitle)), "Cada rival usa el título canónico de su club");

const report = {
  version: "4.10.1-final",
  passed: errors.length === 0,
  checksPassed,
  errors,
  data: {
    players: players.length,
    ratingSignature,
    ratings90Plus: players.filter((player) => player.rating >= 90).length,
    playerPositionChecks,
    generatedConditions,
    checkedAnswers,
    formationPlans,
    fullDraftCompleted,
    clubs: clubs.length,
    opponents: historicalOpponents.length,
    probabilityCases,
    observedProbability,
    observedRate,
    balancedWinRate,
    balancedAverageGoals,
  },
  simulation: simulationRows,
};
fs.mkdirSync(path.join(root, "reports"), { recursive: true });
fs.writeFileSync(path.join(root, "reports", "FINAL-VERIFICATION-REPORT-v4.10.1.json"), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(root, "reports", "FINAL-VERIFICATION-REPORT-v4.10.1.md"), `## Verificación final v4.10.1\n\n- Estado: **${report.passed ? "APROBADO" : "FALLIDO"}**\n- Comprobaciones aprobadas: **${checksPassed}**\n- Jugadores: **${players.length}**\n- Posiciones individuales comprobadas: **${playerPositionChecks}**\n- Condiciones representativas generadas: **${generatedConditions}**\n- Respuestas comprobadas: **${checkedAnswers}**\n- Formaciones con cuota 1/3: **${formationPlans}/${formations.length}**\n- Draft completo probado: **${fullDraftCompleted ? "sí" : "no"}**\n- Clubes: **${clubs.length}**\n- Rivales históricos: **${historicalOpponents.length}**\n- Firma final de valoraciones: \`${ratingSignature}\`\n- Casos de probabilidad comprobados: **${probabilityCases}**\n- Probabilidad aplicada comprobada: **${(observedProbability * 100).toFixed(1)}%**\n- Frecuencia observada en 5.000 intentos: **${(observedRate * 100).toFixed(1)}%**\n\n## Simulación\n\n${simulationRows.map((row) => `- Equipo ${row.target} vs rival ${row.rivalRating}: ${row.winRate.toFixed(1)}% de victorias.`).join("\n")}\n\n## Errores\n\n${errors.length ? errors.map((error) => `- ${error}`).join("\n") : "Ninguno."}\n`);

fs.rmSync(temp, { recursive: true, force: true });
if (errors.length) {
  console.error(`Pruebas funcionales fallidas: ${errors.length}`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Pruebas funcionales aprobadas: ${checksPassed} comprobaciones.`);
console.log(`Posiciones: ${playerPositionChecks}; condiciones: ${generatedConditions}; respuestas: ${checkedAnswers}.`);
console.log(`Formaciones: ${formationPlans}/${formations.length}; draft completo: ${fullDraftCompleted ? "sí" : "no"}.`);
console.log(`Probabilidades: ${probabilityCases} casos; observada ${(observedRate * 100).toFixed(1)}% / mostrada ${(observedProbability * 100).toFixed(1)}%.`);
console.table(simulationRows);
