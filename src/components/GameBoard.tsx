import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import playersData from "../data/players.json";
import { BENCH_SLOTS } from "../data/formations";
import { generateCondition } from "../engine/conditions";
import { consumesGoldenOpportunity, effectiveRarityForSlot, isConditionSlotLocked, replacementRarityAfterProtectedFailure } from "../engine/draftRules";
import { findPlayers, formatAmbiguousPlayerChoices } from "../engine/playerSearch";
import { hybridAcceptedPositions, playerFitsPosition } from "../engine/positions";
import { createRarityPlan } from "../engine/rarityPlan";
import type { Club, CompetitionId, ConditionRarity, Formation, GameCondition, GameResult, Player, Position, SquadEntry } from "../types";
import { WikiLogo } from "./WikiLogo";

const players = playersData as Player[];
const TOTAL_TIME = 300;
const RECENT_CONDITIONS_KEY = "gloria-eterna-recent-conditions-v47";

const loadRecentConditions = () => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(RECENT_CONDITIONS_KEY) ?? "[]");
    return new Set<string>(Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : []);
  } catch {
    return new Set<string>();
  }
};

interface GameBoardProps {
  competition: CompetitionId;
  club: Club;
  formation: Formation;
  onFinish: (result: GameResult, data: ResultData) => void;
  onExit: () => void;
}

export interface ResultData {
  selected: number;
  accuracy: number;
  attempts: number;
  timeLeft: number;
  lives: number;
  averageRating: number;
  benchCapacity: number;
  squad: SquadEntry[];
}

interface ActiveSlot {
  id: string;
  position: Position | null;
  bench: boolean;
}

const formatTime = (value: number) => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;


const rarityClass = (condition: GameCondition | null) => {
  if (!condition) return "rarity-common";
  if (condition.rarity === "ORO") return "rarity-gold";
  if (condition.rarity === "PLATA") return "rarity-silver";
  return "rarity-common";
};

const rarityDescription = (condition: GameCondition | null) => {
  if (!condition) return "RETO EN ESPERA";
  if (condition.rarity === "ORO") return "ORO · +3 · SI FALLAS, SE PIERDE";
  if (condition.rarity === "PLATA") return "PLATA · +1 · FALLO SIN PÉRDIDA DE VIDA";
  return "COMÚN · SIN BONIFICACIÓN";
};

export function GameBoard({ competition, club, formation, onFinish, onExit }: GameBoardProps) {
  const [squad, setSquad] = useState<SquadEntry[]>([]);
  const [activeSlot, setActiveSlot] = useState<ActiveSlot | null>(null);
  const [condition, setCondition] = useState<GameCondition | null>(null);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("Selecciona una posición para recibir una condición.");
  const [messageType, setMessageType] = useState<"neutral" | "ok" | "error">("neutral");
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [attempts, setAttempts] = useState(0);
  const [jokerChange, setJokerChange] = useState(true);
  const [jokerHint, setJokerHint] = useState(true);
  const [jokerHybrid, setJokerHybrid] = useState(true);
  const [hybridActive, setHybridActive] = useState(false);
  const [hint, setHint] = useState("");
  const [rarityPlan] = useState<Record<string, ConditionRarity>>(() => createRarityPlan(players, formation));
  const [goldLost, setGoldLost] = useState(false);
  const finishedRef = useRef(false);
  const conditionHistoryRef = useRef<Set<string>>(loadRecentConditions());
  const inputRef = useRef<HTMLInputElement>(null);

  const benchCapacity = Math.max(0, Math.min(BENCH_SLOTS, lives + 2));
  const targetPlayers = formation.slots.length + benchCapacity;
  const usedIds = useMemo(() => new Set(squad.map((entry) => entry.player.id)), [squad]);
  const accuracy = attempts ? (squad.length / attempts) * 100 : 100;
  const averageRating = squad.length ? squad.reduce((sum, entry) => sum + entry.player.rating, 0) / squad.length : 0;
  const progress = (timeLeft / TOTAL_TIME) * 100;

  const finish = (result: GameResult, remaining = timeLeft, remainingLives = lives, currentSquad = squad, currentAttempts = attempts) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const currentAccuracy = currentAttempts ? (currentSquad.length / currentAttempts) * 100 : 100;
    onFinish(result, {
      selected: currentSquad.length,
      accuracy: currentAccuracy,
      attempts: currentAttempts,
      timeLeft: remaining,
      lives: remainingLives,
      averageRating: currentSquad.length ? currentSquad.reduce((sum, entry) => sum + entry.player.rating, 0) / currentSquad.length : 0,
      benchCapacity: Math.max(0, Math.min(BENCH_SLOTS, remainingLives + 2)),
      squad: currentSquad,
    });
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (timeLeft === 0) finish("lost", 0, lives, squad, attempts);
  }, [timeLeft]);

  useEffect(() => {
    if (lives === 0) finish("lost", timeLeft, 0, squad, attempts);
  }, [lives]);

  useEffect(() => {
    if (lives > 0 && squad.length === targetPlayers) finish("won", timeLeft, lives, squad, attempts);
  }, [squad, targetPlayers]);

  useEffect(() => {
    if (activeSlot?.bench) {
      const index = Number(activeSlot.id.replace("bench-", ""));
      if (index >= benchCapacity) {
        setActiveSlot(null);
        setCondition(null);
        setQuery("");
        setMessage("Perdiste una plaza de suplente. Selecciona otra plaza disponible.");
      }
    }
  }, [benchCapacity]);

  useEffect(() => {
    if (!condition) return;
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [condition?.id]);

  const rememberCondition = (next: GameCondition | null) => {
    if (next) {
      conditionHistoryRef.current.add(next.id);
      while (conditionHistoryRef.current.size > 40) {
        const oldest = conditionHistoryRef.current.values().next().value as string | undefined;
        if (!oldest) break;
        conditionHistoryRef.current.delete(oldest);
      }
      try {
        window.localStorage.setItem(RECENT_CONDITIONS_KEY, JSON.stringify([...conditionHistoryRef.current]));
      } catch {
        // La variedad de la partida actual sigue funcionando sin almacenamiento.
      }
    }
    return next;
  };

  const requestCondition = (
    position: Position | null,
    previousConditionId: string | undefined,
    hybrid: boolean,
    rarity: ConditionRarity,
  ) => rememberCondition(generateCondition(
    players,
    position,
    usedIds,
    previousConditionId,
    hybrid,
    rarity,
    conditionHistoryRef.current,
  ));

  const selectSlot = (slot: ActiveSlot) => {
    if (isConditionSlotLocked(activeSlot?.id ?? null, Boolean(condition))) {
      setMessage(activeSlot?.id === slot.id
        ? "Esta posición y su condición están bloqueadas hasta que respondas."
        : "Responde la condición activa antes de seleccionar otra posición.");
      setMessageType("neutral");
      window.requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }
    if (squad.some((entry) => entry.slotId === slot.id)) return;
    if (slot.bench && Number(slot.id.replace("bench-", "")) >= benchCapacity) return;
    const plannedRarity = rarityPlan[slot.id] ?? "COMÚN";
    const desiredRarity = effectiveRarityForSlot(plannedRarity, goldLost);
    const nextCondition = requestCondition(slot.position, undefined, false, desiredRarity);
    if (!nextCondition) {
      setActiveSlot(null);
      setCondition(null);
      setMessage(`No hay una condición ${desiredRarity.toLowerCase()} compatible para esta plaza. Prueba otra.`);
      setMessageType("error");
      return;
    }
    setActiveSlot(slot);
    setHybridActive(false);
    setHint("");
    setCondition(nextCondition);
    setMessage(slot.bench ? "Suplente: cualquier posición es válida." : `Busca un jugador para ${slot.position}.`);
    setMessageType("neutral");
    setQuery("");
  };

  const loseLife = (text: string) => {
    const nextLives = Math.max(0, lives - 1);
    const nextCapacity = Math.max(0, Math.min(BENCH_SLOTS, nextLives + 2));
    setLives(nextLives);
    setSquad((current) => {
      const starters = current.filter((entry) => !entry.slotId.startsWith("bench-"));
      const keptBench = current
        .filter((entry) => entry.slotId.startsWith("bench-"))
        .slice(0, nextCapacity)
        .map((entry, index) => ({ ...entry, slotId: `bench-${index}` }));
      return [...starters, ...keptBench];
    });
    setMessage(`${text} Pierdes una vida y una plaza de suplente.`);
    setMessageType("error");
  };

  const changeProtectedCondition = (text: string) => {
    if (!activeSlot || !condition) return;

    const lostGoldenOpportunity = consumesGoldenOpportunity(condition.rarity);
    const replacementRarity = replacementRarityAfterProtectedFailure(condition.rarity);
    const next = requestCondition(activeSlot.position, condition.id, hybridActive, replacementRarity)
      ?? requestCondition(activeSlot.position, undefined, hybridActive, replacementRarity);

    if (lostGoldenOpportunity) setGoldLost(true);
    setCondition(next ?? null);
    setHint("");
    setQuery("");

    if (lostGoldenOpportunity) {
      setMessage(next
        ? `${text} No pierdes vida, pero la condición dorada se pierde y no volverá a salir. Continúas con una condición común.`
        : `${text} No pierdes vida, pero la condición dorada se pierde y no volverá a salir.`);
    } else {
      setMessage(next ? `${text} No pierdes vida: la condición cambia automáticamente.` : `${text} No pierdes vida.`);
    }
    setMessageType("neutral");
  };

  const changeUnresolvedCondition = () => {
    if (!activeSlot || !condition) return;
    const next = requestCondition(activeSlot.position, condition.id, hybridActive, condition.rarity)
      ?? requestCondition(activeSlot.position, undefined, hybridActive, condition.rarity);
    setCondition(next ?? condition);
    setHint("");
    setQuery("");
    setMessage(next
      ? "Respuesta no penalizada: la condición cambia automáticamente."
      : "Respuesta no penalizada. Prueba con otro futbolista.");
    setMessageType("neutral");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!activeSlot || !condition || !query.trim()) return;

    const matches = findPlayers(players, query);
    if (matches.length === 0) {
      setMessage("Jugador no encontrado. No pierdes una vida.");
      setMessageType("error");
      return;
    }
    if (matches.length > 1) {
      setMessage(`Nombre ambiguo: ${formatAmbiguousPlayerChoices(matches)}. Escribe el nombre completo.`);
      setMessageType("error");
      return;
    }

    const player = matches[0];
    if (usedIds.has(player.id)) {
      setMessage("Ese futbolista ya forma parte de tu plantilla.");
      setMessageType("error");
      return;
    }

    if (!activeSlot.bench && activeSlot.position && !playerFitsPosition(player, activeSlot.position, hybridActive)) {
      setAttempts((value) => value + 1);
      const text = `${player.name} no está registrado para ${activeSlot.position}${hybridActive ? " ni para una posición de la familia híbrida" : ""}.`;
      if (condition.protectsLife) changeProtectedCondition(text);
      else loseLife(text);
      return;
    }

    if (!condition.verifiedPlayerIds.includes(player.id)) {
      changeUnresolvedCondition();
      return;
    }

    if (!condition.validPlayerIds.includes(player.id)) {
      setAttempts((value) => value + 1);
      const text = `${player.name} no cumple: ${condition.shortTitle}.`;
      if (condition.protectsLife) changeProtectedCondition(text);
      else loseLife(text);
      return;
    }

    const finalRating = Math.min(99, player.rating + condition.ratingBonus);
    const selectedPlayer: Player = finalRating === player.rating ? player : { ...player, rating: finalRating };
    const entry: SquadEntry = {
      slotId: activeSlot.id,
      position: activeSlot.position,
      player: selectedPlayer,
      baseRating: player.rating,
      rarityBonus: condition.ratingBonus,
    };
    setAttempts((value) => value + 1);
    setSquad((current) => [...current, entry]);
    const bonusText = condition.ratingBonus ? ` Bonificación ${condition.rarity.toLowerCase()}: ${player.rating} → ${finalRating}.` : "";
    setMessage(`${player.name} entra en el equipo.${bonusText}`);
    setMessageType("ok");
    setActiveSlot(null);
    setCondition(null);
    setQuery("");
    setHint("");
    setHybridActive(false);
  };

  const changeCondition = () => {
    if (!activeSlot || !condition || !jokerChange) return;
    const next = requestCondition(activeSlot.position, condition.id, hybridActive, condition.rarity);
    if (!next) return;
    setCondition(next);
    setJokerChange(false);
    setHint("");
    setMessage("Condición cambiada. Este comodín ya fue utilizado.");
    setMessageType("neutral");
  };

  const revealHint = () => {
    if (!condition || !jokerHint) return;
    const valid = players.find((player) => condition.validPlayerIds.includes(player.id));
    if (!valid) return;
    setHint(`PISTA: una respuesta válida jugó en ${valid.clubs[0] ?? "un club registrado"}.`);
    setJokerHint(false);
  };

  const activateHybrid = () => {
    if (!activeSlot || activeSlot.bench || !activeSlot.position || !jokerHybrid) return;
    const next = condition ? requestCondition(activeSlot.position, condition.id, true, condition.rarity) : null;
    if (!next) return;
    setHybridActive(true);
    setCondition(next);
    setJokerHybrid(false);
    setMessage(`Híbrido activado: ${hybridAcceptedPositions(activeSlot.position).join(" / ")}.`);
    setMessageType("neutral");
  };

  const entryFor = (slotId: string) => squad.find((entry) => entry.slotId === slotId);
  const benchEntries = squad.filter((entry) => entry.slotId.startsWith("bench-"));

  return (
    <main className={`game-page theme-${competition}`}>
      <header className="game-header">
        <div className="game-club">
          <WikiLogo title={club.wikiTitle} alt={`Escudo de ${club.name}`} className="club-crest small" accent={club.accent} />
          <div><small>{competition === "libertadores" ? "LIBERTADORES" : "CHAMPIONS LEAGUE"}</small><strong>{club.name}</strong></div>
        </div>
        <div className="game-time"><small>TIEMPO PARA ARMAR</small><strong>{formatTime(timeLeft)}</strong><i><span style={{ width: `${progress}%` }} /></i></div>
        <div className="game-count"><small>PLANTILLA</small><strong>{squad.length}<span>/{targetPlayers}</span></strong></div>
      </header>

      <div className="game-layout">
        <aside className="game-sidebar">
          <section>
            <h3>VIDAS</h3><p>Cada fallo común elimina una vida y un suplente.</p>
            <div className="hearts">{[0, 1, 2].map((heart) => <span key={heart} className={heart < lives ? "alive" : "dead"}>♥</span>)}</div>
            <p className="bench-loss-note">Suplentes disponibles: <b>{benchCapacity}</b> de 5</p>
          </section>
          <section>
            <h3>COMODINES</h3><p>Un uso por partida.</p>
            <button disabled={!jokerChange || !activeSlot} onClick={changeCondition}><b>↻</b><span>CAMBIAR<small>Nueva condición</small></span><em>{jokerChange ? "GRATIS" : "USADO"}</em></button>
            <button disabled={!jokerHint || !condition} onClick={revealHint}><b>?</b><span>PISTA<small>Revela un club</small></span><em>{jokerHint ? "1" : "0"}</em></button>
            <button disabled={!jokerHybrid || !activeSlot || activeSlot?.bench} onClick={activateHybrid}><b>✦</b><span>HÍBRIDO<small>Misma familia</small></span><em>{jokerHybrid ? "1" : "0"}</em></button>
          </section>
          <section className="average-box"><h3>VALORACIÓN</h3><strong>{averageRating ? averageRating.toFixed(1) : "—"}</strong><div><span style={{ width: `${averageRating}%` }} /></div><p>Promedio actual.</p></section>
          <section className="average-box"><h3>PRECISIÓN</h3><strong>{accuracy.toFixed(0)}%</strong><div><span style={{ width: `${Math.max(0, Math.min(100, accuracy))}%` }} /></div><p>{squad.length} aciertos en {attempts} intentos.</p></section>
          <button className="exit-game" onClick={onExit}>SALIR DE LA PARTIDA</button>
        </aside>

        <section className="squad-board">
          <div className="squad-heading"><div><small>ONCE TITULAR</small><h2>{formation.name}</h2></div><span>{activeSlot ? (activeSlot.bench ? "Suplente general" : `Posición: ${activeSlot.position}`) : "Selecciona una plaza"}</span></div>
          <div className="pitch">
            <div className="pitch-lines"><i className="center-line" /><i className="center-circle" /><i className="area top" /><i className="area bottom" /></div>
            {formation.slots.map((slot) => {
              const entry = entryFor(slot.id);
              const active = activeSlot?.id === slot.id;
              return <button key={slot.id} className={`player-slot ${entry ? "filled" : ""} ${active ? "active" : ""}`} style={{ left: `${slot.x}%`, top: `${slot.y}%` }} onClick={() => selectSlot({ id: slot.id, position: slot.position, bench: false })}>
                {entry ? <><strong className="player-rating">{entry.player.rating}</strong><span>{entry.player.name}</span><small>{slot.position}{entry.rarityBonus ? ` · +${entry.rarityBonus}` : ""}</small></> : <><strong>+</strong><small>{slot.position}</small></>}
              </button>;
            })}
          </div>
          <div className="bench">
            <div className="bench-title"><h3>BANCO GENERAL</h3><span>{benchEntries.length}/{benchCapacity} disponibles</span></div>
            <div className="bench-grid">
              {Array.from({ length: BENCH_SLOTS }, (_, index) => {
                const id = `bench-${index}`;
                const entry = entryFor(id);
                const active = activeSlot?.id === id;
                const lost = index >= benchCapacity;
                return <button key={id} disabled={lost} className={`${entry ? "filled" : ""} ${active ? "active" : ""} ${lost ? "lost-bench" : ""}`} onClick={() => selectSlot({ id, position: null, bench: true })}>
                  {lost ? <><strong>×</strong><span>PERDIDO</span></> : entry ? <><strong className="player-rating">{entry.player.rating}</strong><span>{entry.player.name}</span></> : <><strong>+</strong><span>SUPLENTE</span></>}
                </button>;
              })}
            </div>
          </div>
        </section>

        <aside className="condition-panel">
          <div className={`condition-top ${rarityClass(condition)}`}><span>◆</span><div><small>RETO RÁPIDO</small><strong>{activeSlot?.bench ? "SUPLENTE · SIN POSICIÓN" : `POSICIÓN · ${activeSlot?.position ?? "—"}`}</strong></div><em>{condition?.rarity ?? "—"}</em></div>
          <div className="condition-body">
            <small>{condition ? `RETO ${condition.style}` : "RETO EN ESPERA"}</small>
            <h2>{condition?.title ?? "SELECCIONA UNA PLAZA VACÍA PARA RECIBIR EL RETO"}</h2>
            <div className="condition-meta"><span>{rarityDescription(condition)}</span><span>{condition ? `${condition.answerCount} RESPUESTAS REGISTRADAS` : "1 ORO · 3 PLATA POR PARTIDA"}</span><span>ESCRIBE Y PRESIONA ENTER</span></div>
            <form onSubmit={submit}><label>ESCRIBE UN JUGADOR</label><div><input ref={inputRef} value={query} onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)} disabled={!condition} autoComplete="off" placeholder={condition ? "Nombre o apellido" : "Selecciona una plaza"} /><button disabled={!condition}>→</button></div></form>
            <p className={`game-message ${messageType}`}>{message}</p>
            {hint && <p className="hint-message">{hint}</p>}
            {hybridActive && activeSlot?.position && <p className="hybrid-message">HÍBRIDO: {hybridAcceptedPositions(activeSlot.position).join(" / ")}</p>}
          </div>
          <footer><span>SUPLENTES SIN POSICIÓN FIJA</span><span>BASE: {players.length} JUGADORES</span></footer>
        </aside>
      </div>
    </main>
  );
}
