import type { Club, CompetitionId, GameResult, TournamentOutcome, TournamentStats } from "../types";
import type { ResultData } from "./GameBoard";
import { WikiLogo } from "./WikiLogo";

interface ResultScreenProps {
  draftStatus: GameResult;
  tournamentOutcome: TournamentOutcome | null;
  draft: ResultData;
  tournament: TournamentStats;
  club: Club;
  competition: CompetitionId;
  onRestart: () => void;
}

const formatTime = (value: number) => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;

export function ResultScreen({ draftStatus, tournamentOutcome, draft, tournament, club, competition, onRestart }: ResultScreenProps) {
  const champion = tournamentOutcome === "champion";
  const draftLost = draftStatus === "lost";
  const title = champion ? "GLORIA ETERNA" : draftLost ? "EL SUEÑO TERMINA AQUÍ" : "ELIMINADO DEL TORNEO";
  const subtitle = champion
    ? `${club.name} conquista la ${competition === "libertadores" ? "Copa Libertadores" : "Champions League"}.`
    : draftLost
      ? "No completaste el draft con tiempo y vidas disponibles."
      : "La simulación no alcanzó para superar la eliminatoria.";
  const starters = draft.squad.filter((entry) => !entry.slotId.startsWith("bench-")).slice(0, 11);

  return (
    <main className={`result-page ${champion ? "champion-result" : ""} theme-${competition}`}>
      <div className="result-shell">
        <aside className="result-team-panel">
          <div className="result-team-header">
            <WikiLogo title={club.wikiTitle} alt={club.name} className="result-club-crest large" accent={club.accent} />
            <div>
              <small>{competition === "libertadores" ? "COPA LIBERTADORES" : "CHAMPIONS LEAGUE"}</small>
              <h2>{club.name}</h2>
              <p>{champion ? "Plantilla campeona" : "Tu equipo"}</p>
            </div>
          </div>
          <div className="result-team-metrics">
            <div><strong>{draft.selected}</strong><span>JUGADORES</span></div>
            <div><strong>{draft.averageRating.toFixed(1)}</strong><span>MEDIA</span></div>
            <div><strong>{draft.lives}</strong><span>VIDAS</span></div>
          </div>
          <div className="result-team-list">
            <h3>ONCE TITULAR</h3>
            {starters.length ? starters.map((entry) => (
              <div key={entry.slotId} className="result-player-row">
                <span>{entry.position ?? "SUP"}</span>
                <b>{entry.player.name}</b>
                <em>{entry.player.rating}</em>
              </div>
            )) : <p>No se completó una plantilla titular.</p>}
          </div>
        </aside>

        <section className="result-main-panel">
          <div className={`result-icon ${champion ? "won" : "lost"}`}>{champion ? "★" : "×"}</div>
          <small>{champion ? "CAMPEONES" : draftLost ? "FASE DE GRUPOS" : "FIN DEL CAMINO"}</small>
          <h1>{title}</h1>
          <p>{subtitle}</p>

          <div className="result-stats">
            <div><strong>{draft.selected}</strong><span>PLANTILLA</span></div>
            <div><strong>{draft.averageRating.toFixed(1)}</strong><span>MEDIA</span></div>
            <div><strong>{formatTime(draft.timeLeft)}</strong><span>TIEMPO RESTANTE</span></div>
            <div><strong>{draft.lives}</strong><span>VIDAS</span></div>
          </div>

          {!draftLost && (
            <div className="tournament-final-stats">
              <div><b>{tournament.wins}-{tournament.draws}-{tournament.losses}</b><span>G-E-P</span></div>
              <div><b>{tournament.goalsFor}:{tournament.goalsAgainst}</b><span>GOLES</span></div>
              <div><b>{tournament.cleanSheets}</b><span>VALLAS INVICTAS</span></div>
              <div><b>{tournament.injuries + tournament.suspensions}</b><span>BAJAS</span></div>
            </div>
          )}

          {!draftLost && tournament.matches.length > 0 && (
            <div className="road-to-glory">
              <h3>CAMINO AL TÍTULO</h3>
              {tournament.matches.map((match, index) => (
                <p key={`${match.round}-${match.leg}-${index}`}>
                  <span>{match.round.toUpperCase()} · {match.leg === 1 ? "IDA" : "VUELTA"}</span>
                  <b>{club.name} {match.score.user}–{match.score.opponent} {match.opponent.name}</b>
                </p>
              ))}
            </div>
          )}

          <button onClick={onRestart}>VOLVER A EMPEZAR <span>↻</span></button>
        </section>
      </div>
    </main>
  );
}
