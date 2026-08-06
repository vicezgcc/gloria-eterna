import { useState } from "react";
import { SetupWizard } from "./components/SetupWizard";
import { GameBoard, type ResultData } from "./components/GameBoard";
import { TournamentScreen } from "./components/TournamentScreen";
import { ResultScreen } from "./components/ResultScreen";
import { clubs } from "./data/clubs";
import { formations } from "./data/formations";
import type { Club, CompetitionId, Formation, GameResult, TournamentOutcome, TournamentStats } from "./types";
import "./styles.css";

type Screen = "setup" | "game" | "tournament" | "result";

const emptyResult: ResultData = {
  selected: 0, accuracy: 0, attempts: 0, timeLeft: 0, lives: 0,
  averageRating: 0, benchCapacity: 0, squad: [],
};

const emptyTournament: TournamentStats = {
  matches: [], wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0,
  cleanSheets: 0, injuries: 0, suspensions: 0, topScorer: "—", bestPlayer: "—",
};

export default function App() {
  const [screen, setScreen] = useState<Screen>("setup");
  const [competition, setCompetition] = useState<CompetitionId>("libertadores");
  const [club, setClub] = useState<Club>(clubs.find((item) => item.id === "flamengo") ?? clubs[0]);
  const [formation, setFormation] = useState<Formation>(formations[0]);
  const [draftResult, setDraftResult] = useState<ResultData>(emptyResult);
  const [draftStatus, setDraftStatus] = useState<GameResult>("playing");
  const [tournamentOutcome, setTournamentOutcome] = useState<TournamentOutcome | null>(null);
  const [tournamentStats, setTournamentStats] = useState<TournamentStats>(emptyTournament);
  const [gameKey, setGameKey] = useState(0);

  const changeCompetition = (next: CompetitionId) => {
    setCompetition(next);
    const firstClub = clubs.find((item) => item.competitions.includes(next));
    if (firstClub) setClub(firstClub);
  };

  const finishDraft = (result: GameResult, data: ResultData) => {
    setDraftStatus(result);
    setDraftResult(data);
    if (result === "won") setScreen("tournament");
    else setScreen("result");
  };

  const finishTournament = (outcome: TournamentOutcome, stats: TournamentStats) => {
    setTournamentOutcome(outcome);
    setTournamentStats(stats);
    setScreen("result");
    if (outcome === "champion") {
      try {
        const previous = Number(localStorage.getItem("gloria-eterna-best") ?? 0);
        if (draftResult.timeLeft > previous) localStorage.setItem("gloria-eterna-best", String(draftResult.timeLeft));
      } catch {
        // La celebración no debe fallar si el navegador bloquea localStorage.
      }
    }
  };

  const restart = () => {
    setDraftStatus("playing");
    setDraftResult(emptyResult);
    setTournamentOutcome(null);
    setTournamentStats(emptyTournament);
    setGameKey((value) => value + 1);
    setScreen("setup");
  };

  if (screen === "game") {
    return <div className={`app-shell theme-${competition}`}><GameBoard competition={competition} club={club} formation={formation} onFinish={finishDraft} onExit={restart} /></div>;
  }

  if (screen === "tournament") {
    return <div className={`app-shell theme-${competition}`}><TournamentScreen competition={competition} club={club} formation={formation} squad={draftResult.squad} lives={draftResult.lives} onFinish={finishTournament} /></div>;
  }

  if (screen === "result") {
    return <div className={`app-shell theme-${competition}`}><ResultScreen draftStatus={draftStatus} tournamentOutcome={tournamentOutcome} draft={draftResult} tournament={tournamentStats} club={club} competition={competition} onRestart={restart} /></div>;
  }

  return <div className={`app-shell theme-${competition}`}><SetupWizard competition={competition} club={club} formation={formation} onCompetitionChange={changeCompetition} onClubChange={setClub} onFormationChange={setFormation} onStart={() => setScreen("game")} /></div>;
}
