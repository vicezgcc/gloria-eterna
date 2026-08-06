import fs from "node:fs";

const playersUrl = new URL("../src/data/players.json", import.meta.url);
const overrides = JSON.parse(fs.readFileSync(new URL("./position-overrides.json", import.meta.url), "utf8"));
const players = JSON.parse(fs.readFileSync(playersUrl, "utf8"));
const honourFields = {
  worldCup: "world_cup", champions: "champions", libertadores: "libertadores",
  euro: "euro", copaAmerica: "copa_america", afcon: "afcon", ballonDor: "ballon_dor",
};
const unique = (values = []) => [...new Set(values)];
for (const player of players) {
  const transfermarktKey = String(player.transfermarktId ?? "");
  if (transfermarktKey && overrides[transfermarktKey]) {
    player.positions = unique(overrides[transfermarktKey]);
    player.positionSource = "curated_override";
  } else if (player.transfermarktId) {
    player.positions = unique(player.positions);
    player.positionSource = "transfermarkt";
  } else {
    player.positions = unique(player.positions).slice(0, 1);
    player.positionSource = "historical_fallback";
  }
  player.captainClub = Boolean(player.captainClub && player.verification?.captainClub);
  player.captainNational = Boolean(player.captainNational && player.verification?.captainNational);
  player.topScorerIn = unique(player.topScorerIn);
  player.tournamentMvpIn = unique(player.tournamentMvpIn);
  player.oneClubMan = Boolean(player.oneClubMan && player.clubs.length === 1);
  player.verification ??= {};
  for (const [field, honour] of Object.entries(honourFields)) player.verification[field] = player.honours.includes(honour);
  player.verification.captainClub = player.captainClub;
  player.verification.captainNational = player.captainNational;
  player.verification.topScorerIn = [...player.topScorerIn];
  player.verification.tournamentMvpIn = [...player.tournamentMvpIn];
  player.verification.oneClubMan = player.oneClubMan;
  player.verification.clubWorldChampion = Boolean(player.clubWorldChampion);
  player.verification.leagueTitles = player.leagueChampionCountries.length > 0;
  player.verification.worldCupFinalGoals = player.worldCupFinalGoals > 0;
  player.verification.leagues = player.leagues.length > 0;
  player.verification.caps = player.international;
}
fs.writeFileSync(playersUrl, JSON.stringify(players));
console.log(`Política de fuentes aplicada a ${players.length} jugadores.`);
