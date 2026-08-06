import { useMemo, useState } from "react";
import { drawOpponent } from "../data/opponents";
import {
  createInteractiveChances,
  getInteractiveChanceProbabilities,
  matchOutcome,
  pickHistoricalScorer,
  resolveInteractiveChance,
  simulateNaturalMatch,
  splitSquad,
  type InteractiveChance,
  type NaturalSimulation,
} from "../engine/simulation";
import type {
  Club,
  CompetitionId,
  Formation,
  HistoricalOpponent,
  MatchScore,
  MatchTimelineEvent,
  PlayedMatch,
  SquadEntry,
  TournamentOutcome,
  TournamentRoundId,
  TournamentStats,
} from "../types";
import { WikiLogo } from "./WikiLogo";

interface TournamentScreenProps {
  competition: CompetitionId;
  club: Club;
  formation: Formation;
  squad: SquadEntry[];
  lives: number;
  onFinish: (outcome: TournamentOutcome, stats: TournamentStats) => void;
}

type Phase = "preview" | "events" | "cooling" | "summary" | "penalties";

type ChanceFeedback = {
  kind: "goal" | "save" | "miss";
  title: string;
  text: string;
  successProbability: number;
  failureProbability: number;
};

const rounds: Array<{ id: TournamentRoundId; name: string; legs: 1 | 2 }> = [
  { id: "octavos", name: "OCTAVOS DE FINAL", legs: 2 },
  { id: "cuartos", name: "CUARTOS DE FINAL", legs: 2 },
  { id: "semifinal", name: "SEMIFINAL", legs: 2 },
  { id: "final", name: "FINAL", legs: 1 },
];

const emptyStats = (): TournamentStats => ({
  matches: [], wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0,
  cleanSheets: 0, injuries: 0, suspensions: 0, topScorer: "—", bestPlayer: "—",
});

function aiMove(board: Array<"X" | "O" | null>) {
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const find = (mark: "X" | "O") => {
    for (const line of wins) {
      const marks = line.filter((index) => board[index] === mark).length;
      const empty = line.find((index) => board[index] === null);
      if (marks === 2 && empty !== undefined) return empty;
    }
    return -1;
  };
  const win = find("O"); if (win >= 0) return win;
  const block = find("X"); if (block >= 0) return block;
  if (board[4] === null) return 4;
  const free = board.map((value, index) => value === null ? index : -1).filter((index) => index >= 0);
  return free[Math.floor(Math.random() * free.length)] ?? -1;
}

function winner(board: Array<"X" | "O" | null>) {
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a,b,c] of wins) if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  return board.every(Boolean) ? "draw" : null;
}

export function TournamentScreen({ competition, club, formation, squad, lives, onFinish }: TournamentScreenProps) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [leg, setLeg] = useState<1 | 2>(1);
  const [usedOpponents, setUsedOpponents] = useState<Set<string>>(new Set());
  const [opponent, setOpponent] = useState<HistoricalOpponent>(() => drawOpponent(competition, "octavos"));
  const [phase, setPhase] = useState<Phase>("preview");
  const [natural, setNatural] = useState<NaturalSimulation | null>(null);
  const [chances, setChances] = useState<InteractiveChance[]>([]);
  const [chanceIndex, setChanceIndex] = useState(0);
  const [score, setScore] = useState<MatchScore>({ user: 0, opponent: 0 });
  const [timeline, setTimeline] = useState<MatchTimelineEvent[]>([]);
  const [aggregate, setAggregate] = useState<MatchScore>({ user: 0, opponent: 0 });
  const [stats, setStats] = useState<TournamentStats>(emptyStats);
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());
  const [nextUnavailable, setNextUnavailable] = useState<Set<string>>(new Set());
  const [coolingDone, setCoolingDone] = useState(false);
  const [selectedSubs, setSelectedSubs] = useState<Set<string>>(new Set());
  const [extraTime, setExtraTime] = useState(false);
  const [penaltyBoard, setPenaltyBoard] = useState<Array<"X" | "O" | null>>(Array(9).fill(null));
  const [message, setMessage] = useState("El draft fue la fase de grupos. Ahora empieza el torneo.");
  const [chanceFeedback, setChanceFeedback] = useState<ChanceFeedback | null>(null);
  const [pendingChanceIndex, setPendingChanceIndex] = useState<number | null>(null);

  const round = rounds[roundIndex];
  const { starters, bench } = useMemo(() => splitSquad(squad), [squad]);
  const availableBench = bench.filter((entry) => !unavailable.has(entry.player.id));
  const startingAverage = starters.reduce((sum, entry) => sum + entry.player.rating, 0) / Math.max(1, starters.length);
  const home = round.id === "final" ? false : leg === 1 ? startingAverage > 89 : startingAverage <= 89;
  const activeChance = chances[chanceIndex];
  const activeProbability = activeChance && natural
    ? getInteractiveChanceProbabilities(
        activeChance,
        natural.userStrength + selectedSubs.size * 0.22,
        natural.opponentStrength,
        home,
      )
    : null;
  const totalAggregate = { user: aggregate.user + score.user, opponent: aggregate.opponent + score.opponent };
  const goalScorers = timeline.filter((event) => event.type === "goal");
  const matchMinute = phase === "preview"
    ? 0
    : phase === "cooling"
      ? 60
      : phase === "summary"
        ? (extraTime ? 120 : 90)
        : phase === "penalties"
          ? 120
          : activeChance?.minute ?? 1;

  const startMatch = () => {
    const sim = simulateNaturalMatch({ squad, formation, opponent, round: round.id, home, leg, unavailableIds: unavailable });
    const nextMissing = new Set<string>();
    if (sim.injuredPlayerId) nextMissing.add(sim.injuredPlayerId);
    if (sim.suspendedPlayerId) nextMissing.add(sim.suspendedPlayerId);
    setNextUnavailable(nextMissing);
    setNatural(sim);
    setScore({ user: sim.userGoals, opponent: sim.opponentGoals });
    setTimeline(sim.events);
    setChances(createInteractiveChances(sim.userStrength, sim.opponentStrength));
    setChanceIndex(0);
    setCoolingDone(false);
    setSelectedSubs(new Set());
    setExtraTime(false);
    setChanceFeedback(null);
    setPendingChanceIndex(null);
    setPhase("events");
    setMessage("La simulación natural ya está corriendo. Resuelve las oportunidades interactivas.");
  };

  const resolveZone = (zone: number) => {
    if (!activeChance || !natural || chanceFeedback) return;
    const boost = selectedSubs.size * 0.22;
    const scorerPool = starters.filter((entry) => !["POR", "LD", "LI", "DFC"].includes(entry.position ?? ""));
    const scorer = scorerPool[Math.floor(Math.random() * Math.max(1, scorerPool.length))] ?? starters[0];
    const result = resolveInteractiveChance(
      activeChance,
      zone,
      natural.userStrength + boost,
      natural.opponentStrength,
      home,
      {
        user: scorer ? { id: scorer.player.id, name: scorer.player.name } : undefined,
        opponent: pickHistoricalScorer(opponent.id),
      },
    );
    setScore((current) => ({ user: current.user + result.userGoal, opponent: current.opponent + result.opponentGoal }));
    setTimeline((current) => [...current, result.event].sort((a, b) => a.minute - b.minute));
    const title = result.event.type === "goal"
      ? (result.userGoal ? "¡GOL!" : "GOL DEL RIVAL")
      : result.event.type === "save"
        ? "¡ATAJADA!"
        : "¡FALLÓ!";
    setChanceFeedback({
      kind: result.event.type === "goal" ? "goal" : result.event.type === "save" ? "save" : "miss",
      title,
      text: result.event.text,
      successProbability: result.successProbability,
      failureProbability: result.failureProbability,
    });
    setPendingChanceIndex(chanceIndex + 1);
    setMessage(result.event.text);
  };

  const continueAfterChance = () => {
    if (pendingChanceIndex === null) return;
    const nextIndex = pendingChanceIndex;
    setChanceFeedback(null);
    setPendingChanceIndex(null);
    if (!extraTime && nextIndex === 2 && !coolingDone && availableBench.length) {
      setChanceIndex(nextIndex);
      setPhase("cooling");
      setMessage("Cooling break: puedes realizar hasta tres cambios.");
      return;
    }
    if (nextIndex >= chances.length) {
      setPhase("summary");
    } else {
      setChanceIndex(nextIndex);
      setMessage("Siguiente oportunidad del partido.");
    }
  };

  const toggleSub = (id: string) => {
    setSelectedSubs((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else if (next.size < 3) next.add(id);
      return next;
    });
  };

  const continueAfterCooling = () => {
    setCoolingDone(true);
    if (selectedSubs.size) {
      setTimeline((current) => [...current, { minute: 60, type: "substitution", side: "user", text: `${selectedSubs.size} cambio${selectedSubs.size > 1 ? "s" : ""} realizado${selectedSubs.size > 1 ? "s" : ""} en el cooling break.` }]);
    }
    setPhase("events");
  };

  const recordMatch = (
    finalScore: MatchScore,
    options?: { afterExtraTime?: boolean; decidedOnPenalties?: boolean; userWonPenalties?: boolean },
  ) => {
    const played: PlayedMatch = {
      round: round.id,
      leg,
      opponent,
      home,
      score: finalScore,
      events: timeline,
      ...options,
    };
    const outcome = matchOutcome(finalScore.user, finalScore.opponent);
    const nextStats: TournamentStats = {
      ...stats,
      matches: [...stats.matches, played],
      wins: stats.wins + (outcome === "win" ? 1 : 0),
      draws: stats.draws + (outcome === "draw" ? 1 : 0),
      losses: stats.losses + (outcome === "loss" ? 1 : 0),
      goalsFor: stats.goalsFor + finalScore.user,
      goalsAgainst: stats.goalsAgainst + finalScore.opponent,
      cleanSheets: stats.cleanSheets + (finalScore.opponent === 0 ? 1 : 0),
      injuries: stats.injuries + (natural?.injuredPlayerId ? 1 : 0),
      suspensions: stats.suspensions + (natural?.suspendedPlayerId ? 1 : 0),
    };
    setStats(nextStats);
    return nextStats;
  };

  const finishTournamentWithStats = (wonRound: boolean, nextStats: TournamentStats, penaltyDecision?: boolean) => {
    const best = starters.slice().sort((a,b) => b.player.rating-a.player.rating)[0]?.player.name ?? "—";
    const scorerCounts = new Map<string, number>();
    for (const match of nextStats.matches) for (const event of match.events) {
      if (event.type === "goal" && event.side === "user" && event.playerId) scorerCounts.set(event.playerId, (scorerCounts.get(event.playerId) ?? 0) + 1);
    }
    const scorerId = [...scorerCounts.entries()].sort((a,b) => b[1]-a[1])[0]?.[0];
    const topScorer = squad.find((entry) => entry.player.id === scorerId)?.player.name ?? best;
    const completedStats = { ...nextStats, bestPlayer: best, topScorer };
    if (!wonRound) {
      onFinish("eliminated", completedStats);
      return;
    }
    if (round.id === "final") {
      onFinish("champion", completedStats);
      return;
    }
    const nextRoundIndex = roundIndex + 1;
    const nextRound = rounds[nextRoundIndex];
    const excluded = new Set(usedOpponents); excluded.add(opponent.id);
    setUsedOpponents(excluded);
    setRoundIndex(nextRoundIndex);
    setLeg(1);
    setOpponent(drawOpponent(competition, nextRound.id, excluded));
    setAggregate({ user: 0, opponent: 0 });
    setScore({ user: 0, opponent: 0 });
    setTimeline([]);
    setUnavailable(nextUnavailable);
    setPhase("preview");
    setMessage(penaltyDecision ? "Clasificación por penales. El siguiente rival ya espera." : "Clasificación conseguida. La dificultad aumenta.");
  };

  const continueFromSummary = () => {
    const combined = { user: aggregate.user + score.user, opponent: aggregate.opponent + score.opponent };
    if (round.legs === 2 && leg === 1) {
      recordMatch(score);
      setAggregate(combined);
      setLeg(2);
      setScore({ user: 0, opponent: 0 });
      setTimeline([]);
      setUnavailable(nextUnavailable);
      setPhase("preview");
      setMessage("Partido de vuelta. La localía se invierte y el cansancio aumenta.");
      return;
    }
    if (combined.user === combined.opponent && !extraTime) {
      const extra = createInteractiveChances(natural?.userStrength ?? startingAverage, natural?.opponentStrength ?? opponent.rating, true);
      setChances(extra);
      setChanceIndex(0);
      setExtraTime(true);
      setPhase("events");
      setMessage("Empate global: prórroga con una ocasión a favor y una en contra.");
      return;
    }
    if (combined.user === combined.opponent && extraTime) {
      setPenaltyBoard(Array(9).fill(null));
      setPhase("penalties");
      setMessage("La eliminatoria se decide en una tanda representada por tres en raya.");
      return;
    }
    const nextStats = recordMatch(score, extraTime ? { afterExtraTime: true } : undefined);
    finishTournamentWithStats(combined.user > combined.opponent, nextStats);
  };

  const playPenalty = (index: number) => {
    if (penaltyBoard[index] || winner(penaltyBoard)) return;
    const board = [...penaltyBoard]; board[index] = "X";
    let result = winner(board);
    if (!result) {
      const ai = aiMove(board); if (ai >= 0) board[ai] = "O";
      result = winner(board);
    }
    setPenaltyBoard(board);
    if (result) {
      const userWon = result === "X";
      const nextStats = recordMatch(score, { afterExtraTime: true, decidedOnPenalties: true, userWonPenalties: userWon });
      window.setTimeout(() => finishTournamentWithStats(userWon, nextStats, true), 500);
    }
  };

  return (
    <main className={`tournament-page theme-${competition}`}>
      <header className="tournament-header">
        <div className="game-club"><WikiLogo title={club.wikiTitle} alt={club.name} className="club-crest small" accent={club.accent} /><div><small>{competition === "libertadores" ? "COPA LIBERTADORES" : "CHAMPIONS LEAGUE"}</small><strong>{club.name}</strong></div></div>
        <div className="round-title"><small>TORNEO ELIMINATORIO</small><strong>{round.name}</strong><span>{round.legs === 2 ? `PARTIDO ${leg} DE 2` : "SEDE NEUTRAL"}</span></div>
        <div className="aggregate-box"><small>GLOBAL</small><strong>{totalAggregate.user} — {totalAggregate.opponent}</strong></div>
      </header>

      <div className="tournament-layout">
        <aside className="bracket-panel">
          <h3>CAMINO A LA GLORIA</h3>
          {rounds.map((item, index) => <div key={item.id} className={`bracket-round ${index < roundIndex ? "passed" : index === roundIndex ? "active" : ""}`}><span>{index < roundIndex ? "✓" : index + 1}</span><div><b>{item.name}</b><small>{item.legs === 2 ? "IDA Y VUELTA" : "PARTIDO ÚNICO"}</small></div></div>)}
          <section className="tournament-squad-summary"><h4>TU EQUIPO</h4><strong>{startingAverage.toFixed(1)}</strong><span>MEDIA TITULAR</span><p>{bench.length} suplentes · {lives} vidas conservadas</p></section>
        </aside>

        <section className="match-center">
          <div className="match-teams">
            <div><WikiLogo title={club.wikiTitle} alt={club.name} className="match-crest" accent={club.accent} /><strong>{club.name}</strong><small>{home ? "LOCAL" : round.id === "final" ? "NEUTRAL" : "VISITANTE"}</small></div>
            <div className="match-score"><small>{phase === "preview" ? "PRÓXIMO PARTIDO" : "MARCADOR"}</small><strong>{score.user} <span>—</span> {score.opponent}</strong><em>{round.name}</em><div className="match-clock"><small>CRONÓMETRO</small><b>{matchMinute}'</b></div></div>
            <div><WikiLogo key={opponent.id} title={opponent.wikiTitle} alt={opponent.name} className="match-crest" accent={opponent.accent} /><strong>{opponent.name}</strong><small>{opponent.season} · {opponent.rating}</small></div>
          </div>

          {goalScorers.length > 0 && (
            <div className="match-scorers" aria-label="Goleadores del partido">
              <strong>GOLEADORES</strong>
              <div>{goalScorers.map((event, index) => <span key={`${event.minute}-${index}`}><b>{event.minute}'</b> {event.text}</span>)}</div>
            </div>
          )}

          <p className="tournament-message">{message}</p>

          {phase === "preview" && <div className="match-preview-card"><h2>{opponent.name} {opponent.season}</h2><p>{opponent.formation} · ataque {opponent.attack} · medio {opponent.midfield} · defensa {opponent.defense}</p><button onClick={startMatch}>JUGAR PARTIDO</button><small>La media aumenta tus probabilidades, pero ningún resultado está predeterminado.</small></div>}

          {phase === "events" && activeChance && <div className="interactive-event"><div className={`event-direction ${activeChance.direction}`}><small>MINUTO {activeChance.minute}</small><h2>{activeChance.direction === "attack" ? "OPORTUNIDAD A FAVOR" : "ATAQUE DEL RIVAL"}</h2><p>{activeChance.direction === "attack" ? "Elige dónde rematar." : "Elige la zona que cubrirá tu arquero."}</p>{activeProbability && !chanceFeedback && <div className="chance-probability" aria-label="Probabilidad estimada"><span><small>ÉXITO ESTIMADO</small><b>{Math.round(activeProbability.successProbability * 100)}%</b></span><span><small>ERROR ESTIMADO</small><b>{Math.round(activeProbability.failureProbability * 100)}%</b></span></div>}</div>{chanceFeedback ? <div className={`chance-feedback ${chanceFeedback.kind}`}><strong>{chanceFeedback.title}</strong><p>{chanceFeedback.text}</p><div className="chance-probability applied"><span><small>ÉXITO APLICADO</small><b>{Math.round(chanceFeedback.successProbability * 100)}%</b></span><span><small>ERROR APLICADO</small><b>{Math.round(chanceFeedback.failureProbability * 100)}%</b></span></div><button onClick={continueAfterChance}>CONTINUAR</button></div> : <div className="goal-grid">{Array.from({ length: 9 }, (_, zone) => <button key={zone} onClick={() => resolveZone(zone)} aria-label={`Zona ${zone + 1}`}><span>{zone + 1}</span></button>)}</div>}<small>EVENTO {chanceIndex + 1} DE {chances.length}</small></div>}

          {phase === "cooling" && <div className="cooling-card"><small>MINUTO 60</small><h2>COOLING BREAK</h2><p>Elige hasta tres suplentes. El banco es general: no hay restricción de posición.</p><div className="sub-grid">{availableBench.map((entry) => <button key={entry.player.id} className={selectedSubs.has(entry.player.id) ? "selected" : ""} onClick={() => toggleSub(entry.player.id)}><b>{entry.player.rating}</b><span>{entry.player.name}</span></button>)}</div><button className="continue-match" onClick={continueAfterCooling}>CONTINUAR CON {selectedSubs.size} CAMBIO{selectedSubs.size === 1 ? "" : "S"}</button></div>}

          {phase === "summary" && <div className="match-summary"><h2>FINAL DEL PARTIDO</h2><strong>{club.name} {score.user} — {score.opponent} {opponent.name}</strong><div className="xg-row"><span>xG {natural?.userXg.toFixed(2) ?? "—"}</span><span>xG {natural?.opponentXg.toFixed(2) ?? "—"}</span></div><button onClick={continueFromSummary}>{round.legs === 2 && leg === 1 ? "JUGAR LA VUELTA" : "CONTINUAR"}</button></div>}

          {phase === "penalties" && <div className="penalty-card"><h2>TANDA DE PENALES</h2><p>Gana el tres en raya. El empate cuenta como derrota.</p><div className="tic-grid">{penaltyBoard.map((cell, index) => <button key={index} onClick={() => playPenalty(index)}>{cell}</button>)}</div></div>}
        </section>

        <aside className="timeline-panel"><h3>MINUTO A MINUTO</h3>{timeline.length ? timeline.map((event, index) => <div key={`${event.minute}-${index}`} className={`timeline-event ${event.side}`}><b>{event.minute}'</b><span>{event.text}</span></div>) : <p>El partido todavía no comenzó.</p>}</aside>
      </div>
    </main>
  );
}
