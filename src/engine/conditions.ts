import type { ConditionRarity, GameCondition, Honour, MajorTournament, Player, Position } from "../types";
import { playerFitsPosition } from "./positions";

type ConditionStyle = "DIRECTA" | "DOBLE" | "ESPECIAL";

interface ConditionTemplate {
  id: string;
  title: string;
  shortTitle: string;
  style: ConditionStyle;
  weight: number;
  predicate: (player: Player) => boolean;
  verified: (player: Player) => boolean;
}

const MIN_ANSWERS = 1;
const bigFive = ["Premier League", "LaLiga", "Serie A", "Bundesliga", "Ligue 1"];
const continentalNationalHonours: Honour[] = ["euro", "copa_america", "afcon"];
const continentalClubHonours: Honour[] = ["champions", "libertadores"];

const nationalityAdjectives: Record<string, string> = {
  Albania: "albanés", Alemania: "alemán", "Alemania Oriental": "alemán oriental", Argelia: "argelino",
  Angola: "angoleño", "Arabia Saudita": "saudí", Argentina: "argentino", Armenia: "armenio",
  Australia: "australiano", Austria: "austriaco", Azerbaiyán: "azerbaiyano", Bélgica: "belga",
  Benín: "beninés", Bolivia: "boliviano", "Bosnia y Herzegovina": "bosnio", Brasil: "brasileño",
  Bulgaria: "búlgaro", "Burkina Faso": "burkinés", Burundi: "burundés", "Cabo Verde": "caboverdiano",
  Camerún: "camerunés", Canadá: "canadiense", Catar: "catarí", Chile: "chileno", China: "chino",
  Chipre: "chipriota", Colombia: "colombiano", Congo: "congoleño", "Corea del Sur": "surcoreano",
  "Costa de Marfil": "marfileño", "Costa Rica": "costarricense", Croacia: "croata", Curazao: "curazoleño",
  Checoslovaquia: "checoslovaco", Dinamarca: "danés", Ecuador: "ecuatoriano", Egipto: "egipcio",
  "El Salvador": "salvadoreño", "Emiratos Árabes Unidos": "emiratí", Escocia: "escocés",
  Eslovaquia: "eslovaco", Eslovenia: "esloveno", España: "español", "Estados Unidos": "estadounidense",
  Estonia: "estonio", Finlandia: "finlandés", Francia: "francés", Gabón: "gabonés", Gales: "galés",
  Gambia: "gambiano", Georgia: "georgiano", Ghana: "ghanés", Grecia: "griego", Guatemala: "guatemalteco",
  Guinea: "guineano", "Guinea-Bisáu": "bisauguineano", "Guinea Ecuatorial": "ecuatoguineano",
  Haití: "haitiano", Honduras: "hondureño", Hungría: "húngaro", India: "indio", Indonesia: "indonesio",
  Inglaterra: "inglés", Irak: "iraquí", Irán: "iraní", Irlanda: "irlandés", "Irlanda del Norte": "norirlandés",
  Islandia: "islandés", Israel: "israelí", Italia: "italiano", Jamaica: "jamaicano", Japón: "japonés",
  Jordania: "jordano", Kazajistán: "kazajo", Kenia: "keniano", Kosovo: "kosovar", Letonia: "letón",
  Líbano: "libanés", Liberia: "liberiano", Libia: "libio", Lituania: "lituano", Luxemburgo: "luxemburgués",
  Macedonia: "macedonio", "Macedonia del Norte": "macedonio", Malí: "maliense", Malta: "maltés",
  Marruecos: "marroquí", Mauritania: "mauritano", México: "mexicano", Moldavia: "moldavo",
  Montenegro: "montenegrino", Mozambique: "mozambiqueño", Nicaragua: "nicaragüense", Níger: "nigerino",
  Nigeria: "nigeriano", Noruega: "noruego", "Nueva Zelanda": "neozelandés", "Países Bajos": "neerlandés",
  Panamá: "panameño", Paraguay: "paraguayo", Perú: "peruano", Polonia: "polaco", Portugal: "portugués",
  "RD del Congo": "congoleño", "República Centroafricana": "centroafricano", "República Checa": "checo",
  "República Dominicana": "dominicano", Rumania: "rumano", Ruanda: "ruandés", Rusia: "ruso",
  Senegal: "senegalés", Serbia: "serbio", "Serbia y Montenegro": "serbomontenegrino", "Sierra Leona": "sierraleonés",
  Siria: "sirio", Sudáfrica: "sudafricano", Sudán: "sudanés", Suecia: "sueco", Suiza: "suizo",
  Surinam: "surinamés", Tailandia: "tailandés", Tanzania: "tanzano", Togo: "togolés",
  "Trinidad y Tobago": "trinitense", Túnez: "tunecino", Turquía: "turco", Ucrania: "ucraniano",
  Uganda: "ugandés", "Unión Soviética": "soviético", Uruguay: "uruguayo", Uzbekistán: "uzbeko",
  Venezuela: "venezolano", Yugoslavia: "yugoslavo", Zambia: "zambiano", Zimbabue: "zimbabuense",
};

const has = (honour: Honour) => (player: Player) => player.honours.includes(honour);
const hasAny = (honours: Honour[]) => (player: Player) => honours.some((honour) => player.honours.includes(honour));
const playedLeague = (league: string) => (player: Player) => player.leagues.includes(league);
const alwaysVerified = () => true;

const capitalize = (value: string) => value.charAt(0).toLocaleUpperCase("es") + value.slice(1);
const nationalityLabel = (country: string) => capitalize(nationalityAdjectives[country] ?? `de ${country}`);

const tournamentLabel = (tournament: MajorTournament) => {
  const labels: Record<MajorTournament, string> = {
    Mundial: "Mundial",
    "Champions League": "Champions League",
    "Copa Libertadores": "Copa Libertadores",
    "Copa América": "Copa América",
    Eurocopa: "Eurocopa",
    "Copa Africana": "Copa Africana",
    "Mundial de Clubes": "Mundial de Clubes",
  };
  return labels[tournament];
};

const rarityFor = (answerCount: number): Pick<GameCondition, "rarity" | "ratingBonus" | "protectsLife"> => {
  if (answerCount <= 5) return { rarity: "ORO", ratingBonus: 3, protectsLife: true };
  if (answerCount <= 10) return { rarity: "PLATA", ratingBonus: 1, protectsLife: true };
  return { rarity: "COMÚN", ratingBonus: 0, protectsLife: false };
};

const nationalHonoursVerified = (player: Player) => {
  if (player.region === "Sudamérica") return player.honours.includes("copa_america") || player.verification.copaAmerica;
  if (player.region === "Europa") return player.honours.includes("euro") || player.verification.euro;
  if (player.region === "África") return player.honours.includes("afcon") || player.verification.afcon;
  return false;
};

const ALLOWED_COUNTRIES = [
  "Argentina", "Brasil", "Chile", "Colombia", "Ecuador", "Perú", "Uruguay",
  "Alemania", "España", "Francia", "Inglaterra", "Italia", "Países Bajos", "Portugal",
] as const;

const directTemplate = (
  id: string,
  title: string,
  shortTitle: string,
  predicate: (player: Player) => boolean,
  verified: (player: Player) => boolean,
  weight = 8,
): ConditionTemplate => ({ id, title, shortTitle, style: "DIRECTA", weight, predicate, verified });

const doubleTemplate = (
  id: string,
  title: string,
  shortTitle: string,
  predicate: (player: Player) => boolean,
  verified: (player: Player) => boolean,
  weight = 3,
): ConditionTemplate => ({ id, title, shortTitle, style: "DOBLE", weight, predicate, verified });

const specialTemplate = (
  id: string,
  title: string,
  shortTitle: string,
  predicate: (player: Player) => boolean,
  verified: (player: Player) => boolean,
  weight = 2,
): ConditionTemplate => ({ id, title, shortTitle, style: "ESPECIAL", weight, predicate, verified });

const regionTemplates: ConditionTemplate[] = [
  directTemplate("region-south-america", "Futbolista sudamericano", "SUDAMERICANO", (player) => player.region === "Sudamérica", alwaysVerified, 5),
  directTemplate("region-europe", "Futbolista europeo", "EUROPEO", (player) => player.region === "Europa", alwaysVerified, 5),
  directTemplate("region-africa", "Futbolista africano", "AFRICANO", (player) => player.region === "África", alwaysVerified, 4),
  directTemplate("region-north-america", "Futbolista norteamericano", "NORTEAMERICANO", (player) => player.region === "Norteamérica", alwaysVerified, 4),
  directTemplate("region-asia", "Futbolista asiático", "ASIÁTICO", (player) => player.region === "Asia", alwaysVerified, 4),
];

const nationalityTemplates = (players: Player[]): ConditionTemplate[] => {
  const available = new Set(players.map((player) => player.nationality));
  return ALLOWED_COUNTRIES
    .filter((country) => available.has(country))
    .map((country) => directTemplate(
      `nationality-${country}`,
      `Nacionalidad: ${country}`,
      nationalityLabel(country).toLocaleUpperCase("es"),
      (player) => player.nationality === country,
      alwaysVerified,
      5,
    ));
};

const leagueTemplates: ConditionTemplate[] = [
  ["premier", "Premier League", "Jugó en la Premier League"],
  ["laliga", "LaLiga", "Jugó en LaLiga"],
  ["serie-a", "Serie A", "Jugó en la Serie A"],
  ["bundesliga", "Bundesliga", "Jugó en la Bundesliga"],
  ["ligue-1", "Ligue 1", "Jugó en la Ligue 1"],
  ["brasileirao", "Brasileirão", "Jugó en el Brasileirão"],
  ["argentina", "Liga Profesional", "Jugó en Argentina"],
  ["portugal", "Primeira Liga", "Jugó en Portugal"],
  ["netherlands", "Eredivisie", "Jugó en Países Bajos"],
  ["mls", "MLS", "Jugó en la MLS"],
  ["mexico", "Liga MX", "Jugó en México"],
  ["uruguay", "Primera División Uruguay", "Jugó en Uruguay"],
].map(([id, league, title]) => directTemplate(
  `league-${id}`,
  title,
  title.toLocaleUpperCase("es"),
  playedLeague(league),
  (player) => playedLeague(league)(player) || player.verification.leagues,
  6,
));

const countryLeagueTemplates = (players: Player[]): ConditionTemplate[] => {
  const combinations: Array<[string, string, string]> = [
    ["Premier League", "premier", "Premier League"],
    ["LaLiga", "laliga", "LaLiga"],
    ["Serie A", "serie-a", "Serie A"],
    ["Bundesliga", "bundesliga", "Bundesliga"],
    ["Ligue 1", "ligue-1", "Ligue 1"],
    ["Liga Profesional", "argentina", "Argentina"],
    ["Brasileirão", "brasileirao", "Brasil"],
    ["Primeira Liga", "portugal", "Portugal"],
  ];
  const available = new Set(players.map((player) => player.nationality));
  return ALLOWED_COUNTRIES
    .filter((country) => available.has(country))
    .flatMap((country) => combinations.map(([league, id, label]) => directTemplate(
      `country-league-${country}-${id}`,
      `${nationalityLabel(country)} que jugó en ${label}`,
      `${nationalityLabel(country).toLocaleUpperCase("es")} + ${label.toLocaleUpperCase("es")}`,
      (player) => player.nationality === country && playedLeague(league)(player),
      (player) => player.nationality === country && (playedLeague(league)(player) || player.verification.leagues),
      3,
    )));
};

const ICONIC_CLUBS = [
  "Real Madrid", "FC Barcelona", "Manchester United", "Manchester City", "Liverpool FC",
  "Arsenal FC", "Chelsea FC", "Bayern Munich", "Borussia Dortmund", "Juventus FC",
  "Inter Milan", "AC Milan", "Paris Saint-Germain", "Ajax Amsterdam", "SL Benfica",
  "FC Porto", "Sporting CP", "CA Boca Juniors", "Club Atlético River Plate", "CR Flamengo",
  "Sociedade Esportiva Palmeiras", "Santos FC", "São Paulo Futebol Clube", "Sport Club Corinthians Paulista",
  "Grêmio Foot-Ball Porto Alegrense", "Sport Club Internacional", "Club Nacional de Football",
  "Club Atlético Peñarol", "Club Atlético Independiente", "Racing Club", "Club Olimpia",
  "Colo-Colo", "Atlético Nacional", "LDU Quito", "Club Universitario de Deportes", "Alianza Lima",
] as const;

const clubTemplates = (players: Player[]): ConditionTemplate[] => {
  const available = new Set(players.flatMap((player) => player.clubs));
  return ICONIC_CLUBS
    .filter((club) => available.has(club))
    .map((club) => directTemplate(
      `club-${club.toLocaleLowerCase("es").replace(/[^a-z0-9]+/g, "-")}`,
      `Jugó en ${club}`,
      `JUGÓ EN ${club.toLocaleUpperCase("es")}`,
      (player) => player.clubs.includes(club),
      (player) => player.clubs.includes(club),
      6,
    ));
};

const achievementTemplates: ConditionTemplate[] = [
  directTemplate("international", "Internacional con su selección", "INTERNACIONAL ABSOLUTO", (player) => player.international, (player) => player.international || player.verification.caps, 9),
  directTemplate("caps-50", "50+ partidos con su selección", "50+ PARTIDOS DE SELECCIÓN", (player) => player.capsTier === "50_PLUS" || player.capsTier === "100_PLUS", (player) => player.capsTier !== "UNDER_50" || player.verification.caps, 9),
  directTemplate("caps-100", "100+ partidos con su selección", "100+ PARTIDOS DE SELECCIÓN", (player) => player.capsTier === "100_PLUS", (player) => player.capsTier === "100_PLUS" || player.verification.caps, 8),
  directTemplate("world-cup", "Campeón del mundo", "CAMPEÓN DEL MUNDO", has("world_cup"), (player) => has("world_cup")(player) || player.verification.worldCup, 9),
  directTemplate("champions", "Campeón de Champions", "CAMPEÓN DE CHAMPIONS", has("champions"), (player) => has("champions")(player) || player.verification.champions, 9),
  directTemplate("libertadores", "Campeón de Libertadores", "CAMPEÓN DE LIBERTADORES", has("libertadores"), (player) => has("libertadores")(player) || player.verification.libertadores, 9),
  directTemplate("copa-america", "Campeón de Copa América", "CAMPEÓN DE COPA AMÉRICA", has("copa_america"), (player) => has("copa_america")(player) || player.verification.copaAmerica, 8),
  directTemplate("euro", "Campeón de Eurocopa", "CAMPEÓN DE EUROCOPA", has("euro"), (player) => has("euro")(player) || player.verification.euro, 8),
  directTemplate("afcon", "Campeón de África", "CAMPEÓN DE ÁFRICA", has("afcon"), (player) => has("afcon")(player) || player.verification.afcon, 7),
  directTemplate("club-world-champion", "Campeón mundial de clubes", "CAMPEÓN MUNDIAL DE CLUBES", (player) => player.clubWorldChampion, (player) => player.clubWorldChampion || player.verification.clubWorldChampion, 7),
  directTemplate("captain-club", "Fue capitán de un club", "CAPITÁN DE CLUB", (player) => player.captainClub, (player) => player.captainClub || player.verification.captainClub, 6),
  directTemplate("captain-national", "Fue capitán de su selección", "CAPITÁN DE SELECCIÓN", (player) => player.captainNational, (player) => player.captainNational || player.verification.captainNational, 6),
  directTemplate("league-champion-two-countries", "Campeón de liga en dos países", "CAMPEÓN EN DOS PAÍSES", (player) => player.leagueChampionCountries.length >= 2, (player) => player.leagueChampionCountries.length >= 2 || player.verification.leagueTitles, 6),
  directTemplate("ballon-dor", "Ganador del Balón de Oro", "BALÓN DE ORO", has("ballon_dor"), (player) => has("ballon_dor")(player) || player.verification.ballonDor, 5),
];

const countryAchievementTemplates = (players: Player[]): ConditionTemplate[] => {
  const available = new Set(players.map((player) => player.nationality));
  const countries = ALLOWED_COUNTRIES.filter((country) => available.has(country));
  const achievements: Array<[string, string, Honour, (player: Player) => boolean]> = [
    ["world-cup", "campeón del mundo", "world_cup", (player) => player.verification.worldCup],
    ["champions", "campeón de Champions", "champions", (player) => player.verification.champions],
    ["libertadores", "campeón de Libertadores", "libertadores", (player) => player.verification.libertadores],
  ];
  return countries.flatMap((country) => achievements.map(([id, label, honour, verification]) => doubleTemplate(
    `country-${id}-${country}`,
    `${nationalityLabel(country)} y ${label}`,
    `${nationalityLabel(country).toLocaleUpperCase("es")} + ${label.toLocaleUpperCase("es")}`,
    (player) => player.nationality === country && has(honour)(player),
    (player) => player.nationality === country && (has(honour)(player) || verification(player)),
    3,
  )));
};

const comboTemplates: ConditionTemplate[] = [
  doubleTemplate("europe-and-south-america", "Jugó en Europa y Sudamérica", "EUROPA + SUDAMÉRICA", (player) => {
    const europe = player.leagues.some((league) => ["Premier League", "LaLiga", "Serie A", "Bundesliga", "Ligue 1", "Primeira Liga", "Eredivisie"].includes(league));
    const southAmerica = player.leagues.some((league) => ["Brasileirão", "Liga Profesional", "Liga 1", "Primera A", "Primera División", "LigaPro", "Primera División Uruguay"].includes(league));
    return europe && southAmerica;
  }, (player) => player.leagues.length > 0 || player.verification.leagues, 4),
  doubleTemplate("three-big-five-leagues", "Jugó en tres grandes ligas", "TRES GRANDES LIGAS", (player) => bigFive.filter((league) => player.leagues.includes(league)).length >= 3, (player) => player.leagues.length > 0 || player.verification.leagues, 3),
  doubleTemplate("continental-national-champion", "Campeón continental con su selección", "CAMPEÓN CONTINENTAL", hasAny(continentalNationalHonours), nationalHonoursVerified, 4),
  doubleTemplate("world-cup-and-champions", "Ganó Mundial y Champions", "MUNDIAL + CHAMPIONS", (player) => has("world_cup")(player) && has("champions")(player), (player) => (has("world_cup")(player) || player.verification.worldCup) && (has("champions")(player) || player.verification.champions), 3),
  doubleTemplate("world-cup-and-libertadores", "Ganó Mundial y Libertadores", "MUNDIAL + LIBERTADORES", (player) => has("world_cup")(player) && has("libertadores")(player), (player) => (has("world_cup")(player) || player.verification.worldCup) && (has("libertadores")(player) || player.verification.libertadores), 3),
  doubleTemplate("champions-and-national-continent", "Ganó Champions y torneo continental", "CHAMPIONS + SELECCIÓN", (player) => has("champions")(player) && hasAny(continentalNationalHonours)(player), (player) => (has("champions")(player) || player.verification.champions) && nationalHonoursVerified(player), 3),
  doubleTemplate("libertadores-and-copa-america", "Ganó Libertadores y Copa América", "LIBERTADORES + COPA AMÉRICA", (player) => has("libertadores")(player) && has("copa_america")(player), (player) => (has("libertadores")(player) || player.verification.libertadores) && (has("copa_america")(player) || player.verification.copaAmerica), 3),
  doubleTemplate("champions-and-libertadores", "Ganó Champions y Libertadores", "CHAMPIONS + LIBERTADORES", (player) => has("champions")(player) && has("libertadores")(player), (player) => (has("champions")(player) || player.verification.champions) && (has("libertadores")(player) || player.verification.libertadores), 2),
  doubleTemplate("centurion-and-national-continent", "100+ partidos y campeón continental", "100+ PARTIDOS + CAMPEÓN", (player) => player.capsTier === "100_PLUS" && hasAny(continentalNationalHonours)(player), (player) => (player.capsTier === "100_PLUS" || player.verification.caps) && nationalHonoursVerified(player), 2),
  doubleTemplate("continental-club-and-country", "Campeón continental de club y selección", "CLUB + SELECCIÓN", (player) => hasAny(continentalClubHonours)(player) && hasAny(continentalNationalHonours)(player), (player) => ((has("champions")(player) || player.verification.champions) || (has("libertadores")(player) || player.verification.libertadores)) && nationalHonoursVerified(player), 2),
];

const tournamentTemplates = (players: Player[]): ConditionTemplate[] => {
  const tournaments = Array.from(new Set(players.flatMap((player) => [...player.topScorerIn, ...player.tournamentMvpIn]))).sort() as MajorTournament[];
  return tournaments.flatMap((tournament) => [
    specialTemplate(`top-scorer-${tournament}`, `Goleador: ${tournamentLabel(tournament)}`, `GOLEADOR · ${tournament.toLocaleUpperCase("es")}`, (player) => player.topScorerIn.includes(tournament), (player) => player.topScorerIn.includes(tournament) || player.verification.topScorerIn.includes(tournament), 2),
    specialTemplate(`mvp-${tournament}`, `MVP: ${tournamentLabel(tournament)}`, `MVP · ${tournament.toLocaleUpperCase("es")}`, (player) => player.tournamentMvpIn.includes(tournament), (player) => player.tournamentMvpIn.includes(tournament) || player.verification.tournamentMvpIn.includes(tournament), 2),
  ]);
};

const specialTemplates: ConditionTemplate[] = [
  specialTemplate("world-cup-final-scorer", "Marcó en una final del Mundial", "GOL EN FINAL DEL MUNDIAL", (player) => player.worldCupFinalGoals > 0, (player) => player.worldCupFinalGoals > 0 || player.verification.worldCupFinalGoals, 2),
  specialTemplate("one-club-man", "Jugó toda su carrera en un club", "ONE-CLUB MAN", (player) => player.oneClubMan, (player) => player.oneClubMan || player.verification.oneClubMan, 2),
];

const styleAllowed = (style: ConditionStyle, rarity: ConditionRarity) => {
  if (rarity === "COMÚN") return style === "DIRECTA";
  if (rarity === "PLATA") return style !== "ESPECIAL";
  return style !== "DOBLE";
};

const weightedChoice = <T extends { template: ConditionTemplate; validPlayers: Player[] }>(pool: T[]): T => {
  const styleBoost: Record<ConditionStyle, number> = { DIRECTA: 1.15, DOBLE: 1.05, ESPECIAL: 1 };
  const spreadBoost = (answers: number) => {
    if (answers > 180) return 0.32;
    if (answers > 120) return 0.48;
    if (answers > 80) return 0.68;
    if (answers >= 16 && answers <= 65) return 1.28;
    return 1;
  };
  const score = (item: T) => {
    const answerBoost = Math.min(2.2, Math.log2(Math.max(2, item.validPlayers.length)) / 3.4);
    return (item.template.weight + answerBoost) * styleBoost[item.template.style] * spreadBoost(item.validPlayers.length);
  };
  const total = pool.reduce((sum, item) => sum + score(item), 0);
  let roll = Math.random() * total;
  for (const item of pool) {
    roll -= score(item);
    if (roll <= 0) return item;
  }
  return pool[pool.length - 1];
};

export const generateCondition = (
  players: Player[],
  position: Position | null,
  usedIds: Set<string>,
  previousConditionId?: string,
  hybrid = false,
  desiredRarity?: ConditionRarity,
  excludedConditionIds: Set<string> = new Set(),
): GameCondition | null => {
  const positionPlayers = players.filter((player) => !usedIds.has(player.id) && (position === null || playerFitsPosition(player, position, hybrid)));
  const templates = [
    ...regionTemplates,
    ...nationalityTemplates(positionPlayers),
    ...leagueTemplates,
    ...countryLeagueTemplates(positionPlayers),
    ...clubTemplates(positionPlayers),
    ...achievementTemplates,
    ...countryAchievementTemplates(positionPlayers),
    ...comboTemplates,
    ...tournamentTemplates(positionPlayers),
    ...specialTemplates,
  ];

  const candidates = templates
    .map((template) => {
      const verifiedPlayers = positionPlayers.filter(template.verified);
      const validPlayers = verifiedPlayers.filter(template.predicate);
      const rarity = rarityFor(validPlayers.length);
      return { template, validPlayers, verifiedPlayers, rarity };
    })
    .filter(({ template, validPlayers, rarity }) =>
      validPlayers.length >= MIN_ANSWERS
      && template.id !== previousConditionId
      && (!desiredRarity || rarity.rarity === desiredRarity)
    );

  if (candidates.length === 0) return null;

  const accessible = candidates.filter((item) => styleAllowed(item.template.style, item.rarity.rarity));
  const uniqueAccessible = accessible.filter((item) => !excludedConditionIds.has(item.template.id));
  const uniqueAny = candidates.filter((item) => !excludedConditionIds.has(item.template.id));
  const pool = uniqueAccessible.length ? uniqueAccessible : accessible.length ? accessible : uniqueAny.length ? uniqueAny : candidates;
  const chosen = weightedChoice(pool);

  return {
    id: chosen.template.id,
    title: chosen.template.title,
    shortTitle: chosen.template.shortTitle,
    style: chosen.template.style,
    ...chosen.rarity,
    validPlayerIds: chosen.validPlayers.map((player) => player.id),
    verifiedPlayerIds: chosen.verifiedPlayers.map((player) => player.id),
    answerCount: chosen.validPlayers.length,
  };
};
