import type {
  Formation,
  HistoricalOpponent,
  MatchTimelineEvent,
  Position,
  SquadEntry,
  TournamentRoundId,
} from "../types";

export interface MatchContext {
  squad: SquadEntry[];
  formation: Formation;
  opponent: HistoricalOpponent;
  round: TournamentRoundId;
  home: boolean;
  leg: 1 | 2;
  unavailableIds: Set<string>;
  substitutionBoost?: number;
}

export interface NaturalSimulation {
  userGoals: number;
  opponentGoals: number;
  userStrength: number;
  opponentStrength: number;
  userXg: number;
  opponentXg: number;
  events: MatchTimelineEvent[];
  injuredPlayerId?: string;
  suspendedPlayerId?: string;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const HISTORICAL_SCORERS: Record<string, string[]> = {
  "once-caldas-2004": ["Jhon Viáfara", "Arnulfo Valentierra"],
  "ldu-2008": ["Claudio Bieler", "Joffre Guerrón"],
  "colo-colo-1991": ["Luis Pérez", "Marcelo Barticciotto"],
  "estudiantes-2009": ["Mauro Boselli", "Juan Sebastián Verón"],
  "gremio-2017": ["Luan", "Cícero"],
  "inter-2006": ["Fernandão", "Rafael Sóbis"],
  "nacional-1988": ["Santiago Ostolaza", "Ernesto Vargas"],
  "penarol-1987": ["Diego Aguirre"],
  "atletico-nacional-2016": ["Miguel Borja", "Marlos Moreno"],
  "santos-2011": ["Neymar", "Borges"],
  "river-2015": ["Lucas Alario", "Carlos Sánchez"],
  "palmeiras-2021": ["Deyverson", "Raphael Veiga"],
  "sao-paulo-2005": ["Amoroso", "Mineiro"],
  "boca-2000": ["Martín Palermo", "Juan Román Riquelme"],
  "flamengo-2019": ["Gabriel Barbosa", "Bruno Henrique"],
  "river-1996": ["Hernán Crespo", "Enzo Francescoli"],
  "porto-2004": ["Benni McCarthy", "Carlos Alberto"],
  "ajax-2019": ["Dušan Tadić", "Hakim Ziyech"],
  "dortmund-1997": ["Karl-Heinz Riedle", "Lars Ricken"],
  "chelsea-2012": ["Didier Drogba", "Frank Lampard"],
  "liverpool-2005": ["Steven Gerrard", "Luis García"],
  "inter-2010": ["Diego Milito", "Samuel Eto'o"],
  "liverpool-2019": ["Mohamed Salah", "Sadio Mané", "Divock Origi"],
  "united-2008": ["Cristiano Ronaldo", "Wayne Rooney"],
  "milan-2007": ["Kaká", "Filippo Inzaghi"],
  "psg-2025": ["Ousmane Dembélé", "Désiré Doué", "Khvicha Kvaratskhelia"],
  "bayern-2013": ["Mario Mandžukić", "Arjen Robben"],
  "real-2017": ["Cristiano Ronaldo", "Karim Benzema"],
  "barca-2011": ["Lionel Messi", "David Villa", "Pedro"],
  "milan-1989": ["Marco van Basten", "Ruud Gullit"],
  "real-2024": ["Vinícius Júnior", "Rodrygo", "Joselu"],
  "bayern-2020": ["Robert Lewandowski", "Serge Gnabry", "Kingsley Coman"],
};

export const pickHistoricalScorer = (opponentId: string) => {
  const pool = HISTORICAL_SCORERS[opponentId] ?? [];
  return pool[Math.floor(Math.random() * pool.length)] ?? "Delantero rival";
};

const pickUserScorer = (lineup: SquadEntry[]) => {
  const attackers = lineup.filter((entry) => ["att", "mid"].includes(positionGroup(entry.position)));
  return attackers[Math.floor(Math.random() * Math.max(1, attackers.length))] ?? lineup[Math.floor(Math.random() * Math.max(1, lineup.length))];
};

// Mantiene la ventaja de accesibilidad introducida en v4.6, pero con marcadores más bajos.
export const USER_NATURAL_XG_BOOST = 1.15;

function poisson(lambda: number): number {
  const threshold = Math.exp(-lambda);
  let product = 1;
  let count = 0;
  do {
    count += 1;
    product *= Math.random();
  } while (product > threshold && count < 8);
  return count - 1;
}

const positionGroup = (position: Position | null) => {
  if (position === "POR") return "gk";
  if (["LD", "LI", "DFC"].includes(position ?? "")) return "def";
  if (["MCD", "MC", "MCO", "MD", "MI"].includes(position ?? "")) return "mid";
  return "att";
};

export function splitSquad(squad: SquadEntry[]) {
  return {
    starters: squad.filter((entry) => !entry.slotId.startsWith("bench-")),
    bench: squad.filter((entry) => entry.slotId.startsWith("bench-")),
  };
}

export function effectiveLineup(squad: SquadEntry[], unavailableIds: Set<string>) {
  const { starters, bench } = splitSquad(squad);
  const availableBench = bench.filter((entry) => !unavailableIds.has(entry.player.id));
  const used = new Set<string>();
  return starters.map((entry) => {
    if (!unavailableIds.has(entry.player.id)) return entry;
    const replacement = availableBench
      .filter((candidate) => !used.has(candidate.player.id))
      .sort((a, b) => b.player.rating - a.player.rating)[0];
    if (!replacement) return { ...entry, player: { ...entry.player, rating: Math.max(60, entry.player.rating - 8) } };
    used.add(replacement.player.id);
    return { ...replacement, slotId: entry.slotId, position: entry.position };
  });
}

function formationModifier(formation: Formation) {
  if (formation.id.includes("433")) return { attack: 0.3, midfield: 0.18, defense: -0.06 };
  if (["4231", "4222"].includes(formation.id)) return { attack: 0.12, midfield: 0.28, defense: 0.12 };
  if (["352", "343"].includes(formation.id)) return { attack: 0.28, midfield: 0.08, defense: -0.22 };
  if (formation.id === "532") return { attack: -0.15, midfield: 0.08, defense: 0.38 };
  return { attack: 0.08, midfield: 0.12, defense: 0.08 };
}

function lineupMetrics(lineup: SquadEntry[]) {
  const groups = { gk: [] as number[], def: [] as number[], mid: [] as number[], att: [] as number[] };
  for (const entry of lineup) groups[positionGroup(entry.position)].push(entry.player.rating);
  const avg = (values: number[], fallback = 70) => values.length ? values.reduce((a, b) => a + b, 0) / values.length : fallback;
  return {
    overall: avg(lineup.map((entry) => entry.player.rating)),
    goalkeeper: avg(groups.gk),
    defense: avg(groups.def),
    midfield: avg(groups.mid),
    attack: avg(groups.att),
  };
}

function stagePressure(round: TournamentRoundId) {
  if (round === "final") return 0.14;
  if (round === "semifinal") return 0.1;
  if (round === "cuartos") return 0.05;
  return 0.02;
}

export function simulateNaturalMatch(context: MatchContext): NaturalSimulation {
  const lineup = effectiveLineup(context.squad, context.unavailableIds);
  const metrics = lineupMetrics(lineup);
  const modifier = formationModifier(context.formation);
  const homeBoost = context.round === "final" ? 0 : context.home ? 0.18 : -0.05;
  const pressure = stagePressure(context.round);
  const legFatigue = context.leg === 2 ? 0.1 : 0;
  const substitutionBoost = context.substitutionBoost ?? 0;

  const userAttack = metrics.attack * 0.45 + metrics.midfield * 0.35 + metrics.overall * 0.2 + modifier.attack + substitutionBoost;
  const userDefense = metrics.defense * 0.48 + metrics.goalkeeper * 0.32 + metrics.midfield * 0.2 + modifier.defense;
  const opponentAttack = context.opponent.attack * 0.5 + context.opponent.midfield * 0.3 + context.opponent.rating * 0.2;
  const opponentDefense = context.opponent.defense * 0.5 + context.opponent.midfield * 0.3 + context.opponent.rating * 0.2;

  const userXg = clamp((0.82 + (userAttack - opponentDefense) * 0.035 + homeBoost - pressure - legFatigue) * USER_NATURAL_XG_BOOST, 0.18, 2.2);
  const opponentXg = clamp(0.78 + (opponentAttack - userDefense) * 0.035 - homeBoost + pressure * 0.55 + legFatigue, 0.18, 2.05);
  const userGoals = poisson(userXg);
  const opponentGoals = poisson(opponentXg);

  const events: MatchTimelineEvent[] = [];
  const goalMinutes = (count: number, side: "user" | "opponent") => {
    for (let i = 0; i < count; i += 1) {
      const scorer = side === "user" ? pickUserScorer(lineup) : null;
      const opponentScorer = side === "opponent" ? pickHistoricalScorer(context.opponent.id) : null;
      events.push({
        minute: 8 + Math.floor(Math.random() * 79),
        type: "goal",
        side,
        playerId: side === "user" ? scorer?.player.id : undefined,
        text: side === "user" && scorer
          ? `Gol de ${scorer.player.name}.`
          : `Gol de ${opponentScorer} para ${context.opponent.name}.`,
      });
    }
  };
  goalMinutes(userGoals, "user");
  goalMinutes(opponentGoals, "opponent");

  let injuredPlayerId: string | undefined;
  let suspendedPlayerId: string | undefined;
  const available = lineup.filter((entry) => !context.unavailableIds.has(entry.player.id));
  if (available.length && Math.random() < 0.1) {
    const victim = available[Math.floor(Math.random() * available.length)];
    injuredPlayerId = victim.player.id;
    events.push({ minute: 20 + Math.floor(Math.random() * 62), type: "injury", side: "user", playerId: victim.player.id, text: `${victim.player.name} abandona el campo lesionado.` });
  }
  if (available.length && Math.random() < 0.05) {
    const booked = available[Math.floor(Math.random() * available.length)];
    suspendedPlayerId = booked.player.id;
    events.push({ minute: 25 + Math.floor(Math.random() * 60), type: "red", side: "user", playerId: booked.player.id, text: `${booked.player.name} es expulsado y queda suspendido.` });
  } else if (Math.random() < 0.28) {
    events.push({ minute: 10 + Math.floor(Math.random() * 75), type: "yellow", side: Math.random() < 0.5 ? "user" : "opponent", text: "Tarjeta amarilla tras una entrada tardía." });
  }
  if (Math.random() < 0.12) {
    events.push({ minute: 15 + Math.floor(Math.random() * 72), type: "var", side: "neutral", text: Math.random() < 0.5 ? "El VAR anula un gol por fuera de juego." : "El VAR confirma la decisión del árbitro." });
  }
  events.sort((a, b) => a.minute - b.minute);

  return {
    userGoals,
    opponentGoals,
    userStrength: metrics.overall,
    opponentStrength: context.opponent.rating,
    userXg,
    opponentXg,
    events,
    injuredPlayerId,
    suspendedPlayerId,
  };
}

export type InteractiveDirection = "attack" | "defend";

export interface InteractiveChance {
  id: string;
  minute: number;
  direction: InteractiveDirection;
  aiZone: number;
}

export interface InteractiveProbability {
  successProbability: number;
  failureProbability: number;
}

export function createInteractiveChances(userStrength: number, opponentStrength: number, extraTime = false): InteractiveChance[] {
  const count = extraTime ? 2 : 4;
  let attacking = extraTime ? 1 : userStrength >= opponentStrength + 3 ? 3 : 2;
  attacking = Math.max(Math.ceil(count / 2), Math.min(count, attacking));
  const directions: InteractiveDirection[] = [
    ...Array.from({ length: attacking }, () => "attack" as const),
    ...Array.from({ length: count - attacking }, () => "defend" as const),
  ].sort(() => Math.random() - 0.5);
  return directions.map((direction, index) => ({
    id: `${extraTime ? "et" : "reg"}-${index}-${Math.random().toString(36).slice(2)}`,
    minute: extraTime ? 94 + index * 12 + Math.floor(Math.random() * 6) : 12 + index * 21 + Math.floor(Math.random() * 7),
    direction,
    aiZone: Math.floor(Math.random() * 9),
  }));
}

export function getInteractiveChanceProbabilities(
  chance: InteractiveChance,
  userStrength: number,
  opponentStrength: number,
  home: boolean,
  chosenZone?: number,
): InteractiveProbability {
  const difference = userStrength - opponentStrength;

  if (chance.direction === "attack") {
    const probabilityFor = (sameZone: boolean) =>
      clamp((sameZone ? 0.08 : 0.29) + difference * 0.009 + (home ? 0.02 : 0), 0.04, 0.52);
    const successProbability = chosenZone === undefined
      ? (probabilityFor(true) + probabilityFor(false) * 8) / 9
      : probabilityFor(chosenZone === chance.aiZone);
    return {
      successProbability,
      failureProbability: 1 - successProbability,
    };
  }

  const probabilityFor = (sameZone: boolean) =>
    clamp((sameZone ? 0.9 : 0.67) + difference * 0.006 + (home ? 0.015 : 0), 0.48, 0.94);
  const successProbability = chosenZone === undefined
    ? (probabilityFor(true) + probabilityFor(false) * 8) / 9
    : probabilityFor(chosenZone === chance.aiZone);
  return {
    successProbability,
    failureProbability: 1 - successProbability,
  };
}

export interface InteractiveScorers {
  user?: { id: string; name: string };
  opponent?: string;
}

export function resolveInteractiveChance(
  chance: InteractiveChance,
  chosenZone: number,
  userStrength: number,
  opponentStrength: number,
  home: boolean,
  scorers: InteractiveScorers = {},
) {
  const probabilities = getInteractiveChanceProbabilities(
    chance,
    userStrength,
    opponentStrength,
    home,
    chosenZone,
  );

  if (chance.direction === "attack") {
    const sameZone = chosenZone === chance.aiZone;
    const goal = Math.random() < probabilities.successProbability;
    return {
      userGoal: goal ? 1 : 0,
      opponentGoal: 0,
      ...probabilities,
      event: {
        minute: chance.minute,
        type: goal ? "goal" as const : sameZone ? "save" as const : "miss" as const,
        side: "user" as const,
        playerId: goal ? scorers.user?.id : undefined,
        text: goal
          ? `¡Gol de ${scorers.user?.name ?? "tu equipo"}! Elegiste el sector correcto.`
          : sameZone ? "El arquero adivina el remate." : "El remate se va desviado.",
      },
    };
  }

  const saved = Math.random() < probabilities.successProbability;
  return {
    userGoal: 0,
    opponentGoal: saved ? 0 : 1,
    ...probabilities,
    event: {
      minute: chance.minute,
      type: saved ? "save" as const : "goal" as const,
      side: saved ? "user" as const : "opponent" as const,
      text: saved
        ? "¡Atajada! Cubriste la zona del disparo."
        : `Gol de ${scorers.opponent ?? "un atacante rival"}: el remate encontró el espacio.`,
    },
  };
}

export function matchOutcome(user: number, opponent: number) {
  return user > opponent ? "win" : user < opponent ? "loss" : "draw";
}
