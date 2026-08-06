import { gunzipSync } from "node:zlib";
import { readFile, writeFile, stat, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const PLAYERS_URL = process.env.GLORIA_PLAYERS_URL || "https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data/players.csv.gz";
const PLAYERS_PATH = new URL("../src/data/players.json", import.meta.url);
const CLUBS_PATH = new URL("../src/data/clubs.ts", import.meta.url);
const REPORTS_DIR = new URL("../reports/", import.meta.url);
const META_PATH = new URL("../reports/CURRENT-SQUADS-STATS.json", import.meta.url);
const POSITION_OVERRIDES_PATH = new URL("./position-overrides.json", import.meta.url);
const MAX_CACHE_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const removeMarks = (value = "") => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const normalize = (value = "") => removeMarks(value)
  .toLowerCase()
  .replace(/&/g, " and ")
  .replace(/[^a-z0-9]+/g, " ")
  .trim();

const genericClubWords = new Set([
  "fc", "cf", "ac", "afc", "ca", "sc", "ssc", "rc", "sv", "fk", "club", "clube", "football",
  "futebol", "futbol", "de", "del", "da", "do", "the", "association", "calcio", "esporte", "sport",
]);
const clubKey = (value) => normalize(value).split(" ").filter((token) => !genericClubWords.has(token)).join(" ");

const clubAliases = {
  "sao-paulo": ["sao paulo futebol clube"], "gremio": ["gremio foot ball porto alegrense"],
  "internacional": ["sport club internacional"], "atletico-mineiro": ["clube atletico mineiro"],
  "botafogo": ["botafogo de futebol e regatas"], "river": ["ca river plate"], "boca": ["ca boca juniors"],
  "san-lorenzo": ["ca san lorenzo de almagro"], "velez": ["ca velez sarsfield"],
  "estudiantes": ["club estudiantes de la plata"], "argentinos": ["argentinos juniors"],
  "atletico-nacional": ["atletico nacional"], "america-cali": ["america de cali"],
  "medellin": ["independiente medellin"], "universidad-chile": ["club universidad de chile"],
  "universidad-catolica": ["cd universidad catolica"], "alianza": ["alianza lima"],
  "sporting-cristal": ["sporting cristal"], "nacional": ["club nacional de football"],
  "penarol": ["club atletico penarol"], "liverpool-uru": ["liverpool fc montevideo"],
  "ldu": ["liga deportiva universitaria de quito", "ldu quito"], "barcelona-ecu": ["barcelona sporting club"],
  "independiente-valle": ["independiente del valle"], "liverpool": ["liverpool fc"],
  "man-utd": ["manchester united"], "man-city": ["manchester city"], "tottenham": ["tottenham hotspur"],
  "nottingham": ["nottingham forest"], "newcastle": ["newcastle united"], "leeds": ["leeds united"],
  "barcelona": ["fc barcelona"], "atletico": ["atletico de madrid"], "athletic": ["athletic bilbao", "athletic club"],
  "deportivo": ["deportivo de la coruna", "rc deportivo la coruna"], "celta": ["rc celta de vigo"],
  "milan": ["ac milan"], "inter": ["inter milan", "fc internazionale"], "roma": ["as roma"],
  "bayern": ["bayern munich", "fc bayern munich"], "dortmund": ["borussia dortmund"],
  "leverkusen": ["bayer 04 leverkusen"], "schalke": ["fc schalke 04"], "leipzig": ["rb leipzig"],
  "wolfsburg": ["vfl wolfsburg"], "werder": ["sv werder bremen"], "hamburg": ["hamburger sv"],
  "gladbach": ["borussia monchengladbach"], "psg": ["paris saint germain"],
  "marseille": ["olympique marseille"], "lyon": ["olympique lyon"], "monaco": ["as monaco"],
  "saint-etienne": ["as saint etienne"], "lens": ["rc lens"], "ajax": ["ajax amsterdam", "afc ajax"],
  "psv": ["psv eindhoven"], "az": ["az alkmaar"], "twente": ["fc twente"],
  "benfica": ["sl benfica"], "porto": ["fc porto"], "sporting": ["sporting cp"],
  "braga": ["sc braga"], "boavista": ["boavista fc"],
};

const competitionByLeague = {
  "Premier League": ["GB1"], "LaLiga": ["ES1"], "Serie A": ["IT1"], "Bundesliga": ["L1"],
  "Ligue 1": ["FR1"], "Brasileirão": ["BRA1"], "Liga Profesional": ["AR1N"],
  "Primera A": ["COLP"], "Primera División": ["CLPD"], "Liga 1": ["PERC", "TDeA", "TDeC", "PERF"],
  "Primera División Uruguay": ["URU1"], "LigaPro": ["EC1N"], "Eredivisie": ["NL1"], "Primeira Liga": ["PO1"],
};

const countryEs = {
  Argentina: "Argentina", Brazil: "Brasil", Chile: "Chile", Colombia: "Colombia", Ecuador: "Ecuador",
  Peru: "Perú", Uruguay: "Uruguay", Germany: "Alemania", Spain: "España", France: "Francia",
  England: "Inglaterra", Italy: "Italia", Netherlands: "Países Bajos", Portugal: "Portugal",
  Belgium: "Bélgica", Croatia: "Croacia", Denmark: "Dinamarca", Morocco: "Marruecos", Senegal: "Senegal",
  Serbia: "Serbia", Switzerland: "Suiza", Austria: "Austria", Scotland: "Escocia", Wales: "Gales",
  "United States": "Estados Unidos", Mexico: "México", Canada: "Canadá", Japan: "Japón",
};

const southAmerica = new Set(["Argentina", "Brasil", "Chile", "Colombia", "Ecuador", "Perú", "Uruguay", "Bolivia", "Paraguay", "Venezuela"]);
const europe = new Set(["Alemania", "España", "Francia", "Inglaterra", "Italia", "Países Bajos", "Portugal", "Bélgica", "Croacia", "Dinamarca", "Serbia", "Suiza", "Austria", "Escocia", "Gales"]);
const regionFor = (country) => southAmerica.has(country) ? "Sudamérica" : europe.has(country) ? "Europa" : "Norteamérica";

const positionMap = {
  Goalkeeper: ["POR"], "Centre-Back": ["DFC"], "Left-Back": ["LI"], "Right-Back": ["LD"], Sweeper: ["DFC"],
  "Defensive Midfield": ["MCD", "MC"], "Central Midfield": ["MC", "MCD"], "Attacking Midfield": ["MCO", "MC"],
  "Left Midfield": ["MI", "EI"], "Right Midfield": ["MD", "ED"], "Left Winger": ["EI", "MI"],
  "Right Winger": ["ED", "MD"], "Second Striker": ["SD", "DC", "MCO"], "Centre-Forward": ["DC", "SD"],
  Defender: ["DFC"], Midfield: ["MC"], Attack: ["DC"],
};

const emptyVerification = () => ({
  caps: true, leagues: true, worldCup: false, champions: false, libertadores: false, euro: false,
  copaAmerica: false, afcon: false, ballonDor: false, clubWorldChampion: false, leagueTitles: false,
  captainClub: false, captainNational: false, topScorerIn: [], worldCupFinalGoals: false,
  tournamentMvpIn: [], oneClubMan: false,
});

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(field); field = ""; }
    else if (char === '\n') { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += char;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const headers = rows.shift() ?? [];
  return rows.filter((item) => item.length > 1).map((item) => Object.fromEntries(headers.map((header, index) => [header, item[index] ?? ""])));
}

function marketRating(raw) {
  const value = Number(raw || 0);
  if (!Number.isFinite(value) || value <= 0) return 70;
  const minLog = 5; // €100k
  const maxLog = Math.log10(200_000_000);
  const ratio = Math.max(0, Math.min(1, (Math.log10(Math.max(100_000, value)) - minLog) / (maxLog - minLog)));
  return Math.round(70 + ratio * 19);
}

function parseSelectedClubs(source) {
  const regex = /c\("([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)"/g;
  const result = [];
  for (const match of source.matchAll(regex)) {
    const [, id, name, country, league] = match;
    const aliases = [name, ...(clubAliases[id] ?? [])];
    result.push({ id, name, country, league, competitionIds: competitionByLeague[league] ?? [], keys: aliases.map(clubKey) });
  }
  return result;
}

function matchClub(row, selectedClubs) {
  const rowKey = clubKey(row.current_club_name);
  if (!rowKey) return null;
  const competitionId = row.current_club_domestic_competition_id;
  let best = null;
  let bestScore = 0;
  for (const club of selectedClubs) {
    if (club.competitionIds.length && competitionId && !club.competitionIds.includes(competitionId)) continue;
    for (const key of club.keys) {
      if (!key) continue;
      let score = 0;
      if (rowKey === key) score = 1;
      else if (rowKey.includes(key) || key.includes(rowKey)) score = Math.min(rowKey.length, key.length) / Math.max(rowKey.length, key.length);
      else {
        const a = new Set(rowKey.split(" ")), b = new Set(key.split(" "));
        const intersection = [...a].filter((token) => b.has(token)).length;
        score = intersection / Math.max(a.size, b.size);
      }
      if (score > bestScore) { bestScore = score; best = club; }
    }
  }
  return bestScore >= 0.72 ? best : null;
}

async function shouldSkip() {
  if (!existsSync(META_PATH)) return false;
  try {
    const metadata = JSON.parse(await readFile(META_PATH, "utf8"));
    if (!metadata.updatedAt) return false;
    return Date.now() - new Date(metadata.updatedAt).getTime() < MAX_CACHE_AGE_MS;
  } catch { return false; }
}

async function main() {
  await mkdir(REPORTS_DIR, { recursive: true });
  if (await shouldSkip()) {
    console.log("Planteles actuales: caché vigente.");
    return;
  }
  console.log("Actualizando planteles actuales desde el dataset semanal de Transfermarkt...");
  const response = await fetch(PLAYERS_URL, { headers: { "user-agent": "Gloria-Eterna/3.4" } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const csv = gunzipSync(Buffer.from(await response.arrayBuffer())).toString("utf8");
  const rows = parseCsv(csv);
  const selectedClubs = parseSelectedClubs(await readFile(CLUBS_PATH, "utf8"));
  const currentRows = rows.map((row) => ({ row, club: matchClub(row, selectedClubs) })).filter(({ club }) => club);

  const players = JSON.parse(await readFile(PLAYERS_PATH, "utf8"));
  const positionOverrides = JSON.parse(await readFile(POSITION_OVERRIDES_PATH, "utf8"));
  const byId = new Map(players.filter((player) => player.transfermarktId).map((player) => [Number(player.transfermarktId), player]));
  let added = 0, updated = 0;
  for (const { row, club } of currentRows) {
    const playerId = Number(row.player_id);
    if (!Number.isFinite(playerId)) continue;
    const country = countryEs[row.country_of_citizenship] ?? row.country_of_citizenship ?? "Sin selección";
    const positions = positionMap[row.sub_position] ?? positionMap[row.position] ?? ["MC"];
    const league = club.league;
    const caps = Number(row.international_caps || 0);
    const capsTier = caps >= 100 ? "100_PLUS" : caps >= 50 ? "50_PLUS" : "UNDER_50";
    const rating = marketRating(row.market_value_in_eur);
    const existing = byId.get(playerId);
    if (existing) {
      existing.name = existing.name || row.name;
      existing.nationality = country || existing.nationality;
      existing.region = regionFor(existing.nationality);
      existing.positions = [...new Set([...positions, ...(existing.positions ?? [])])];
      existing.clubs = [...new Set([club.name, row.current_club_name, ...(existing.clubs ?? [])].filter(Boolean))];
      existing.leagues = [...new Set([league, ...(existing.leagues ?? [])].filter(Boolean))];
      existing.international = existing.international || caps > 0;
      existing.capsTier = capsTier !== "UNDER_50" ? capsTier : existing.capsTier;
      existing.currentClub = club.name;
      existing.currentSquad = true;
      if (!["historical_peak", "ea_fc_26", "career_balance"].includes(existing.ratingSource)) {
        existing.rating = rating;
        existing.ratingSource = "balanced_model";
      }
      existing.verification = { ...emptyVerification(), ...(existing.verification ?? {}), caps: true, leagues: true };
      updated += 1;
    } else {
      const aliases = [row.name_in_home_country, removeMarks(row.name)].filter(Boolean);
      const newPlayer = {
        id: `tm-${playerId}`, transfermarktId: playerId, name: row.name, aliases: [...new Set(aliases)],
        nationality: country, region: regionFor(country), positions, clubs: [club.name, row.current_club_name].filter(Boolean),
        leagues: [league], honours: [], international: caps > 0, capsTier, captainClub: false,
        captainNational: false, clubWorldChampion: false, leagueChampionCountries: [], topScorerIn: [],
        worldCupFinalGoals: 0, tournamentMvpIn: [], oneClubMan: false, rating, ratingSource: "market_value",
        currentClub: club.name, currentSquad: true, dataStatus: "advanced", lastReviewed: new Date().toISOString().slice(0, 10),
        verification: emptyVerification(),
      };
      players.push(newPlayer); byId.set(playerId, newPlayer); added += 1;
    }
  }

  for (const player of players) {
    const override = positionOverrides[String(player.transfermarktId ?? "")];
    if (Array.isArray(override) && override.length) {
      player.positions = [...new Set(override)];
      player.lastReviewed = new Date().toISOString().slice(0, 10);
      player.dataStatus = "reviewed";
    }
  }

  await writeFile(PLAYERS_PATH, JSON.stringify(players), "utf8");
  const matchedClubs = new Set(currentRows.map(({ club }) => club.id));
  const stats = {
    updatedAt: new Date().toISOString(), source: PLAYERS_URL, selectedClubs: selectedClubs.length,
    matchedClubs: matchedClubs.size, currentSquadPlayers: currentRows.length, added, updated, totalPlayers: players.length,
  };
  await writeFile(META_PATH, JSON.stringify(stats, null, 2), "utf8");
  console.log(`Planteles actualizados: ${currentRows.length} jugadores de ${matchedClubs.size}/${selectedClubs.length} clubes.`);
}

main().catch((error) => {
  console.warn(`No se pudieron actualizar los planteles (${error.message}). Se usará la base incluida.`);
  process.exitCode = 0;
});
