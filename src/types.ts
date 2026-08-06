export type CompetitionId = "libertadores" | "champions";

export type Position =
  | "POR"
  | "LD"
  | "DFC"
  | "LI"
  | "MCD"
  | "MC"
  | "MCO"
  | "MD"
  | "MI"
  | "ED"
  | "EI"
  | "SD"
  | "DC";

export type Region =
  | "Sudamérica"
  | "Europa"
  | "África"
  | "Norteamérica"
  | "Asia";

export type Honour =
  | "world_cup"
  | "champions"
  | "libertadores"
  | "euro"
  | "copa_america"
  | "afcon"
  | "ballon_dor";

export type CapsTier = "UNDER_50" | "50_PLUS" | "100_PLUS";

export type MajorTournament =
  | "Mundial"
  | "Champions League"
  | "Copa Libertadores"
  | "Copa América"
  | "Eurocopa"
  | "Copa Africana"
  | "Mundial de Clubes";

export interface PlayerVerification {
  caps: boolean;
  leagues: boolean;
  worldCup: boolean;
  champions: boolean;
  libertadores: boolean;
  euro: boolean;
  copaAmerica: boolean;
  afcon: boolean;
  ballonDor: boolean;
  clubWorldChampion: boolean;
  leagueTitles: boolean;
  captainClub: boolean;
  captainNational: boolean;
  topScorerIn: MajorTournament[];
  worldCupFinalGoals: boolean;
  tournamentMvpIn: MajorTournament[];
  oneClubMan: boolean;
}

export interface Player {
  id: string;
  transfermarktId?: number;
  name: string;
  aliases: string[];
  nationality: string;
  region: Region;
  positions: Position[];
  positionSource?: "transfermarkt" | "historical_fallback" | "curated_override";
  clubs: string[];
  leagues: string[];
  honours: Honour[];
  international: boolean;
  capsTier: CapsTier;
  captainClub: boolean;
  captainNational: boolean;
  clubWorldChampion: boolean;
  leagueChampionCountries: string[];
  topScorerIn: MajorTournament[];
  worldCupFinalGoals: number;
  tournamentMvpIn: MajorTournament[];
  oneClubMan: boolean;
  rating: number;
  ratingSource?: "ea_fc_26" | "balanced_model" | "historical_peak" | "curated" | "market_value" | "historical" | "career_balance" | "curated_general" | "general_balance_v2" | "duplicate_synced";
  currentClub?: string | null;
  currentSquad?: boolean;
  dataStatus: "reviewed" | "advanced" | "basic";
  lastReviewed?: string;
  verification: PlayerVerification;
}

export interface Club {
  id: string;
  name: string;
  country: string;
  league: string;
  competitions: CompetitionId[];
  wikiTitle: string;
  accent: string;
}

export interface Competition {
  id: CompetitionId;
  name: string;
  eyebrow: string;
  description: string;
  wikiTitle: string;
  color: string;
}

export interface FormationSlot {
  id: string;
  position: Position;
  x: number;
  y: number;
}

export interface Formation {
  id: string;
  name: string;
  summary: string;
  slots: FormationSlot[];
}

export type ConditionRarity = "COMÚN" | "PLATA" | "ORO";

export interface GameCondition {
  id: string;
  title: string;
  shortTitle: string;
  style: "DIRECTA" | "DOBLE" | "ESPECIAL";
  rarity: ConditionRarity;
  ratingBonus: number;
  protectsLife: boolean;
  validPlayerIds: string[];
  verifiedPlayerIds: string[];
  answerCount: number;
}

export interface SquadEntry {
  slotId: string;
  position: Position | null;
  player: Player;
  baseRating: number;
  rarityBonus: number;
}

export type GameResult = "playing" | "won" | "lost";

export type TournamentRoundId = "octavos" | "cuartos" | "semifinal" | "final";

export interface HistoricalOpponent {
  id: string;
  name: string;
  season: string;
  rating: number;
  attack: number;
  midfield: number;
  defense: number;
  formation: string;
  competition: CompetitionId;
  wikiTitle: string;
  accent: string;
}

export type MatchEventType =
  | "goal"
  | "miss"
  | "save"
  | "yellow"
  | "red"
  | "injury"
  | "var"
  | "penalty"
  | "substitution"
  | "info";

export interface MatchTimelineEvent {
  minute: number;
  type: MatchEventType;
  text: string;
  side: "user" | "opponent" | "neutral";
  playerId?: string;
}

export interface MatchScore {
  user: number;
  opponent: number;
}

export interface PlayedMatch {
  round: TournamentRoundId;
  leg: 1 | 2;
  opponent: HistoricalOpponent;
  home: boolean;
  score: MatchScore;
  afterExtraTime?: boolean;
  decidedOnPenalties?: boolean;
  userWonPenalties?: boolean;
  events: MatchTimelineEvent[];
}

export interface TournamentStats {
  matches: PlayedMatch[];
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  cleanSheets: number;
  injuries: number;
  suspensions: number;
  topScorer: string;
  bestPlayer: string;
}

export type TournamentOutcome = "champion" | "eliminated";
