import { readFile, writeFile } from "node:fs/promises";

const path = new URL("../src/data/players.json", import.meta.url);
const players = JSON.parse(await readFile(path, "utf8"));

const BIG_FIVE = new Set(["Premier League", "LaLiga", "Serie A", "Bundesliga", "Ligue 1"]);
const ELITE = new Set([
  "Real Madrid", "Real Madrid CF", "FC Barcelona", "Barcelona", "Bayern Múnich", "Bayern Munich", "FC Bayern Munich",
  "Manchester City", "Manchester United", "Liverpool", "Liverpool FC", "Chelsea", "Arsenal", "Paris Saint-Germain",
  "Paris Saint-Germain F.C.", "PSG", "Juventus", "Juventus FC", "AC Milan", "Milan", "Inter", "Inter Milan",
  "Internazionale", "Atlético de Madrid", "Borussia Dortmund", "Ajax", "AFC Ajax", "Benfica", "SL Benfica",
  "FC Porto", "Porto", "Boca Juniors", "River Plate", "Flamengo", "Palmeiras", "Santos", "São Paulo",
  "São Paulo FC", "Grêmio", "Internacional",
]);
const STRONG = new Set([
  "Tottenham Hotspur", "Napoli", "SSC Napoli", "Roma", "AS Roma", "Lazio", "Atalanta BC", "Valencia CF",
  "Sevilla FC", "Villarreal CF", "Athletic Bilbao", "Real Sociedad", "Bayer Leverkusen", "RB Leipzig",
  "Schalke 04", "Olympique Lyon", "Olympique de Marseille", "AS Monaco", "PSV Eindhoven", "Feyenoord",
  "Sporting CP", "Sporting Lisbon", "Atlético Nacional", "Peñarol", "Nacional", "LDU Quito", "Colo-Colo",
  "Estudiantes de La Plata", "Cruzeiro", "Atlético Mineiro", "Corinthians", "Botafogo",
]);
const anchors = new Map(Object.entries({
  "Lionel Messi":98,"Pelé":98,"Diego Maradona":98,"Cristiano Ronaldo":98,"Ronaldo Nazário":97,"Johan Cruyff":97,
  "Zinedine Zidane":97,"Franz Beckenbauer":97,"Ronaldinho":96,"Paolo Maldini":96,"Xavi Hernández":96,"Andrés Iniesta":96,
  "Marco van Basten":96,"Michel Platini":96,"Alfredo Di Stéfano":96,"Garrincha":96,"Ferenc Puskás":96,"Eusébio":96,
  "Lev Yashin":96,"Luka Modrić":95,"Thierry Henry":95,"Franco Baresi":95,"Cafú":95,"Roberto Carlos":95,
  "Gerd Müller":95,"Manuel Neuer":95,"Gianluigi Buffon":95,"Iker Casillas":95,"Sergio Ramos":95,"Lothar Matthäus":95,
  "Sergio Busquets":94,"Kaká":94,"Rivaldo":94,"Romário":94,"Luís Figo":94,"Karim Benzema":94,"Philipp Lahm":94,
  "Fabio Cannavaro":94,"Andrea Pirlo":94,"Alessandro Nesta":94,"Peter Schmeichel":94,"Edwin van der Sar":93,
  "Francesco Totti":93,"Alessandro Del Piero":93,"Neymar":93,"Luis Suárez":93,"Robert Lewandowski":93,
  "Zlatan Ibrahimović":92,"Kylian Mbappé":92,"Mohamed Salah":92,"Kevin De Bruyne":92,"Virgil van Dijk":92,
  "Paolo Rossi":92,"Rodri":91,"Erling Haaland":91,"Ousmane Dembélé":90,"Vinícius Júnior":90,
  "Eden Hazard":89,"João Cancelo":86,"Cristian Romero":86,"Rodrigo De Paul":86,"Claudio Pizarro":86,
  "Leandro Paredes":84,"Désiré Doué":84,"Ander Herrera":83,"Yoshimar Yotún":82,
}));

const hasAny = (values, set) => values.some((value) => set.has(value));
function ratingFor(player) {
  if (anchors.has(player.name)) return anchors.get(player.name);
  let score = 70;
  if (player.international) score += 2;
  if (player.capsTier === "50_PLUS") score += 2;
  if (player.capsTier === "100_PLUS") score += 4;
  const leagues = player.leagues ?? [];
  score += Math.min(3, leagues.filter((league) => BIG_FIVE.has(league)).length);
  score += Math.min(1, Math.max(0, Math.floor((leagues.length - 1) / 3)));
  const clubs = player.clubs ?? [];
  const eliteCount = clubs.filter((club) => ELITE.has(club)).length;
  if (eliteCount) score += 3 + Math.min(1, eliteCount - 1);
  else if (clubs.some((club) => STRONG.has(club))) score += 2;
  const honours = new Set(player.honours ?? []);
  if (honours.has("ballon_dor")) score += 5;
  if (honours.has("world_cup")) score += 4;
  if (honours.has("champions")) score += 3;
  if (honours.has("libertadores")) score += 3;
  if (hasAny(["copa_america", "euro", "afcon"], honours)) score += 2;
  if (player.clubWorldChampion) score += 1;
  score += Math.min(3, (player.leagueChampionCountries ?? []).length);
  score += Math.min(3, 2 * (player.tournamentMvpIn ?? []).length);
  score += Math.min(2, (player.topScorerIn ?? []).length);
  if (player.captainNational) score += 1;
  if (player.captainClub) score += 1;
  if (player.oneClubMan) score += 1;
  if (player.dataStatus === "reviewed") score += 2;
  else if (player.dataStatus === "advanced") score += 1;
  if (player.capsTier === "100_PLUS") score = Math.max(score, 82);
  if (player.dataStatus === "reviewed") score = Math.max(score, 80);
  if (eliteCount && ["50_PLUS", "100_PLUS"].includes(player.capsTier)) score = Math.max(score, 83);
  if (honours.has("champions") || honours.has("libertadores")) score = Math.max(score, 82);
  if (honours.has("world_cup")) score = Math.max(score, 85);
  if (honours.has("ballon_dor")) score = Math.max(score, 90);
  return Math.max(70, Math.min(93, Math.round(score)));
}

for (const player of players) {
  player.rating = ratingFor(player);
  player.ratingSource = "career_balance";
}
await writeFile(path, JSON.stringify(players), "utf8");
console.log(`Balance de carrera aplicado a ${players.length} jugadores.`);
