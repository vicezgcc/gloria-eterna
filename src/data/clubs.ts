import type { Club, Competition, CompetitionId } from "../types";

export const competitions: Competition[] = [
  {
    id: "libertadores",
    name: "LIBERTADORES",
    eyebrow: "LA GLORIA DE UN CONTINENTE",
    description: "Pasión, historia y noches imposibles.",
    wikiTitle: "Copa Libertadores",
    color: "coral",
  },
  {
    id: "champions",
    name: "CHAMPIONS LEAGUE",
    eyebrow: "DONDE NACEN LAS LEYENDAS",
    description: "La élite europea, bajo las estrellas.",
    wikiTitle: "UEFA Champions League",
    color: "blue",
  },
];

const c = (
  id: string,
  name: string,
  country: string,
  league: string,
  competition: CompetitionId,
  wikiTitle: string,
  accent: string,
): Club => ({ id, name, country, league, competitions: [competition], wikiTitle, accent });

export const clubs: Club[] = [
  // LIBERTADORES — BRASIL (10)
  c("flamengo", "Flamengo", "Brasil", "Brasileirão", "libertadores", "Clube de Regatas do Flamengo", "#d3262f"),
  c("palmeiras", "Palmeiras", "Brasil", "Brasileirão", "libertadores", "SE Palmeiras", "#127a43"),
  c("corinthians", "Corinthians", "Brasil", "Brasileirão", "libertadores", "Sport Club Corinthians Paulista", "#222222"),
  c("sao-paulo", "São Paulo", "Brasil", "Brasileirão", "libertadores", "São Paulo FC", "#e1373d"),
  c("santos", "Santos", "Brasil", "Brasileirão", "libertadores", "Santos FC", "#111111"),
  c("gremio", "Grêmio", "Brasil", "Brasileirão", "libertadores", "Grêmio FBPA", "#4b9bd5"),
  c("internacional", "Internacional", "Brasil", "Brasileirão", "libertadores", "Sport Club Internacional", "#d71920"),
  c("atletico-mineiro", "Atlético Mineiro", "Brasil", "Brasileirão", "libertadores", "Clube Atlético Mineiro", "#111111"),
  c("cruzeiro", "Cruzeiro", "Brasil", "Brasileirão", "libertadores", "Cruzeiro Esporte Clube", "#1e4ea1"),
  c("botafogo", "Botafogo", "Brasil", "Brasileirão", "libertadores", "Botafogo de Futebol e Regatas", "#111111"),

  // ARGENTINA (10)
  c("river", "River Plate", "Argentina", "Primera División", "libertadores", "Club Atlético River Plate", "#e72f3a"),
  c("boca", "Boca Juniors", "Argentina", "Primera División", "libertadores", "Boca Juniors", "#1f3d8f"),
  c("independiente", "Independiente", "Argentina", "Primera División", "libertadores", "Club Atlético Independiente", "#d6222a"),
  c("racing", "Racing Club", "Argentina", "Primera División", "libertadores", "Racing Club de Avellaneda", "#60a7dc"),
  c("san-lorenzo", "San Lorenzo", "Argentina", "Primera División", "libertadores", "San Lorenzo de Almagro", "#244b9b"),
  c("velez", "Vélez Sarsfield", "Argentina", "Primera División", "libertadores", "Club Atlético Vélez Sarsfield", "#2e64b5"),
  c("estudiantes", "Estudiantes", "Argentina", "Primera División", "libertadores", "Estudiantes de La Plata", "#d92736"),
  c("newells", "Newell's Old Boys", "Argentina", "Primera División", "libertadores", "Newell's Old Boys", "#c62828"),
  c("rosario-central", "Rosario Central", "Argentina", "Primera División", "libertadores", "Rosario Central", "#f3c613"),
  c("argentinos", "Argentinos Juniors", "Argentina", "Primera División", "libertadores", "Argentinos Juniors", "#d6232a"),

  // COLOMBIA (10)
  c("atletico-nacional", "Atlético Nacional", "Colombia", "Primera A", "libertadores", "Atlético Nacional", "#17964b"),
  c("millonarios", "Millonarios", "Colombia", "Primera A", "libertadores", "Millonarios F.C.", "#1f5aa8"),
  c("america-cali", "América de Cali", "Colombia", "Primera A", "libertadores", "América de Cali", "#d21f26"),
  c("deportivo-cali", "Deportivo Cali", "Colombia", "Primera A", "libertadores", "Deportivo Cali", "#159447"),
  c("junior", "Junior", "Colombia", "Primera A", "libertadores", "Atlético Junior", "#d5272f"),
  c("santa-fe", "Santa Fe", "Colombia", "Primera A", "libertadores", "Independiente Santa Fe", "#d32732"),
  c("medellin", "Independiente Medellín", "Colombia", "Primera A", "libertadores", "Independiente Medellín", "#c9202f"),
  c("once-caldas", "Once Caldas", "Colombia", "Primera A", "libertadores", "Once Caldas", "#f3f3f3"),
  c("tolima", "Deportes Tolima", "Colombia", "Primera A", "libertadores", "Deportes Tolima", "#8f1d25"),
  c("pereira", "Deportivo Pereira", "Colombia", "Primera A", "libertadores", "Deportivo Pereira", "#d1282f"),

  // CHILE (10)
  c("colo-colo", "Colo-Colo", "Chile", "Primera División", "libertadores", "Colo-Colo", "#111111"),
  c("universidad-chile", "Universidad de Chile", "Chile", "Primera División", "libertadores", "Club Universidad de Chile", "#224d99"),
  c("universidad-catolica", "Universidad Católica", "Chile", "Primera División", "libertadores", "Club Deportivo Universidad Católica", "#2f6eb6"),
  c("cobreloa", "Cobreloa", "Chile", "Primera División", "libertadores", "C.D. Cobreloa", "#e97c24"),
  c("union-espanola", "Unión Española", "Chile", "Primera División", "libertadores", "Unión Española", "#d72631"),
  c("palestino", "Palestino", "Chile", "Primera División", "libertadores", "Club Deportivo Palestino", "#2b9a52"),
  c("huachipato", "Huachipato", "Chile", "Primera División", "libertadores", "Huachipato FC", "#265ba8"),
  c("everton-chile", "Everton", "Chile", "Primera División", "libertadores", "Everton de Viña del Mar", "#1d4b99"),
  c("audax", "Audax Italiano", "Chile", "Primera División", "libertadores", "Audax Italiano", "#2b8d51"),
  c("ohiggins", "O'Higgins", "Chile", "Primera División", "libertadores", "O'Higgins F.C.", "#55aee6"),

  // PERÚ (10)
  c("universitario", "Universitario", "Perú", "Liga 1", "libertadores", "Club Universitario de Deportes", "#8b1f24"),
  c("alianza", "Alianza Lima", "Perú", "Liga 1", "libertadores", "Alianza Lima", "#1d3f8c"),
  c("sporting-cristal", "Sporting Cristal", "Perú", "Liga 1", "libertadores", "Sporting Cristal", "#55b9e8"),
  c("melgar", "Melgar", "Perú", "Liga 1", "libertadores", "FBC Melgar", "#c8232c"),
  c("cienciano", "Cienciano", "Perú", "Liga 1", "libertadores", "Cienciano", "#d22731"),
  c("sport-boys", "Sport Boys", "Perú", "Liga 1", "libertadores", "Sport Boys", "#e7799a"),
  c("municipal", "Deportivo Municipal", "Perú", "Liga 1", "libertadores", "Deportivo Municipal", "#273c87"),
  c("juan-aurich", "Juan Aurich", "Perú", "Liga 1", "libertadores", "Juan Aurich", "#d8232d"),
  c("cesar-vallejo", "César Vallejo", "Perú", "Liga 1", "libertadores", "Club Deportivo Universidad César Vallejo", "#ee6a27"),
  c("cusco", "Cusco FC", "Perú", "Liga 1", "libertadores", "Cusco FC", "#d4a91f"),

  // URUGUAY (5)
  c("nacional", "Nacional", "Uruguay", "Primera División", "libertadores", "Club Nacional de Football", "#2a5db0"),
  c("penarol", "Peñarol", "Uruguay", "Primera División", "libertadores", "Peñarol", "#e1b916"),
  c("defensor", "Defensor Sporting", "Uruguay", "Primera División", "libertadores", "Defensor Sporting", "#6f2a8e"),
  c("danubio", "Danubio", "Uruguay", "Primera División", "libertadores", "Danubio F.C.", "#222222"),
  c("liverpool-uru", "Liverpool", "Uruguay", "Primera División", "libertadores", "Liverpool F.C. (Montevideo)", "#1f4e9b"),

  // ECUADOR (5)
  c("ldu", "LDU Quito", "Ecuador", "LigaPro", "libertadores", "L.D.U. Quito", "#b6262f"),
  c("barcelona-ecu", "Barcelona SC", "Ecuador", "LigaPro", "libertadores", "Barcelona S.C.", "#f3c900"),
  c("emelec", "Emelec", "Ecuador", "LigaPro", "libertadores", "C.S. Emelec", "#2576c3"),
  c("independiente-valle", "Independiente del Valle", "Ecuador", "LigaPro", "libertadores", "Independiente del Valle", "#1d64ad"),
  c("el-nacional", "El Nacional", "Ecuador", "LigaPro", "libertadores", "C.D. El Nacional", "#d82932"),

  // CHAMPIONS — INGLATERRA (10)
  c("liverpool", "Liverpool", "Inglaterra", "Premier League", "champions", "Liverpool F.C.", "#c8102e"),
  c("man-utd", "Manchester United", "Inglaterra", "Premier League", "champions", "Manchester United F.C.", "#da291c"),
  c("man-city", "Manchester City", "Inglaterra", "Premier League", "champions", "Manchester City F.C.", "#6cabdd"),
  c("arsenal", "Arsenal", "Inglaterra", "Premier League", "champions", "Arsenal F.C.", "#d71920"),
  c("chelsea", "Chelsea", "Inglaterra", "Premier League", "champions", "Chelsea F.C.", "#034694"),
  c("tottenham", "Tottenham", "Inglaterra", "Premier League", "champions", "Tottenham Hotspur F.C.", "#142b5f"),
  c("aston-villa", "Aston Villa", "Inglaterra", "Premier League", "champions", "Aston Villa F.C.", "#7a003c"),
  c("nottingham", "Nottingham Forest", "Inglaterra", "Premier League", "champions", "Nottingham Forest F.C.", "#dd0000"),
  c("newcastle", "Newcastle United", "Inglaterra", "Premier League", "champions", "Newcastle United F.C.", "#111111"),
  c("leeds", "Leeds United", "Inglaterra", "Premier League", "champions", "Leeds United F.C.", "#1d428a"),

  // ESPAÑA (10)
  c("real-madrid", "Real Madrid", "España", "LaLiga", "champions", "Real Madrid CF", "#c9b56d"),
  c("barcelona", "Barcelona", "España", "LaLiga", "champions", "FC Barcelona", "#274aa7"),
  c("atletico", "Atlético de Madrid", "España", "LaLiga", "champions", "Atlético Madrid", "#d92736"),
  c("sevilla", "Sevilla", "España", "LaLiga", "champions", "Sevilla FC", "#d92736"),
  c("valencia", "Valencia", "España", "LaLiga", "champions", "Valencia CF", "#e2a400"),
  c("villarreal", "Villarreal", "España", "LaLiga", "champions", "Villarreal CF", "#f2d21e"),
  c("athletic", "Athletic Club", "España", "LaLiga", "champions", "Athletic Bilbao", "#d52b35"),
  c("real-sociedad", "Real Sociedad", "España", "LaLiga", "champions", "Real Sociedad", "#2d76bd"),
  c("deportivo", "Deportivo La Coruña", "España", "LaLiga", "champions", "Deportivo de La Coruña", "#1b5fac"),
  c("celta", "Celta de Vigo", "España", "LaLiga", "champions", "Celta Vigo", "#78b9e6"),

  // ITALIA (10)
  c("juventus", "Juventus", "Italia", "Serie A", "champions", "Juventus FC", "#111111"),
  c("milan", "Milan", "Italia", "Serie A", "champions", "AC Milan", "#c71f2d"),
  c("inter", "Inter", "Italia", "Serie A", "champions", "Inter Milan", "#2060ad"),
  c("roma", "Roma", "Italia", "Serie A", "champions", "AS Roma", "#9b1c31"),
  c("napoli", "Napoli", "Italia", "Serie A", "champions", "SSC Napoli", "#3d9ee3"),
  c("lazio", "Lazio", "Italia", "Serie A", "champions", "SS Lazio", "#78bce7"),
  c("atalanta", "Atalanta", "Italia", "Serie A", "champions", "Atalanta BC", "#2763aa"),
  c("fiorentina", "Fiorentina", "Italia", "Serie A", "champions", "ACF Fiorentina", "#6f2da8"),
  c("sampdoria", "Sampdoria", "Italia", "Serie A", "champions", "UC Sampdoria", "#2c67ad"),
  c("parma", "Parma", "Italia", "Serie A", "champions", "Parma Calcio 1913", "#f1d22a"),

  // ALEMANIA (10)
  c("bayern", "Bayern Múnich", "Alemania", "Bundesliga", "champions", "FC Bayern Munich", "#d71920"),
  c("dortmund", "Borussia Dortmund", "Alemania", "Bundesliga", "champions", "Borussia Dortmund", "#f6d518"),
  c("leverkusen", "Bayer Leverkusen", "Alemania", "Bundesliga", "champions", "Bayer 04 Leverkusen", "#d7212f"),
  c("schalke", "Schalke 04", "Alemania", "Bundesliga", "champions", "FC Schalke 04", "#1d5aa6"),
  c("leipzig", "RB Leipzig", "Alemania", "Bundesliga", "champions", "RB Leipzig", "#d31e3f"),
  c("wolfsburg", "Wolfsburgo", "Alemania", "Bundesliga", "champions", "VfL Wolfsburg", "#61a60e"),
  c("stuttgart", "Stuttgart", "Alemania", "Bundesliga", "champions", "VfB Stuttgart", "#d91e2b"),
  c("werder", "Werder Bremen", "Alemania", "Bundesliga", "champions", "SV Werder Bremen", "#168a4d"),
  c("hamburg", "Hamburgo", "Alemania", "Bundesliga", "champions", "Hamburger SV", "#1d4d99"),
  c("gladbach", "Borussia Mönchengladbach", "Alemania", "Bundesliga", "champions", "Borussia Mönchengladbach", "#111111"),

  // FRANCIA (10)
  c("psg", "PSG", "Francia", "Ligue 1", "champions", "Paris Saint-Germain F.C.", "#123274"),
  c("marseille", "Olympique de Marsella", "Francia", "Ligue 1", "champions", "Olympique de Marseille", "#54b7e9"),
  c("lyon", "Olympique de Lyon", "Francia", "Ligue 1", "champions", "Olympique Lyonnais", "#1c4a91"),
  c("monaco", "Mónaco", "Francia", "Ligue 1", "champions", "AS Monaco FC", "#d62735"),
  c("lille", "Lille", "Francia", "Ligue 1", "champions", "Lille OSC", "#d12b39"),
  c("bordeaux", "Bordeaux", "Francia", "Ligue 1", "champions", "FC Girondins de Bordeaux", "#1d3b75"),
  c("nantes", "Nantes", "Francia", "Ligue 1", "champions", "FC Nantes", "#f4db1f"),
  c("saint-etienne", "Saint-Étienne", "Francia", "Ligue 1", "champions", "AS Saint-Étienne", "#159347"),
  c("lens", "Lens", "Francia", "Ligue 1", "champions", "RC Lens", "#e0b51d"),
  c("montpellier", "Montpellier", "Francia", "Ligue 1", "champions", "Montpellier HSC", "#e56a22"),

  // PAÍSES BAJOS (5)
  c("ajax", "Ajax", "Países Bajos", "Eredivisie", "champions", "AFC Ajax", "#d2122e"),
  c("psv", "PSV Eindhoven", "Países Bajos", "Eredivisie", "champions", "PSV Eindhoven", "#d71a28"),
  c("feyenoord", "Feyenoord", "Países Bajos", "Eredivisie", "champions", "Feyenoord", "#d41f2a"),
  c("az", "AZ Alkmaar", "Países Bajos", "Eredivisie", "champions", "AZ Alkmaar", "#d51f2a"),
  c("twente", "Twente", "Países Bajos", "Eredivisie", "champions", "FC Twente", "#d21f26"),

  // PORTUGAL (5)
  c("benfica", "Benfica", "Portugal", "Primeira Liga", "champions", "S.L. Benfica", "#d51f2a"),
  c("porto", "Porto", "Portugal", "Primeira Liga", "champions", "FC Porto", "#1e5bab"),
  c("sporting", "Sporting CP", "Portugal", "Primeira Liga", "champions", "Sporting CP", "#16854a"),
  c("braga", "Braga", "Portugal", "Primeira Liga", "champions", "S.C. Braga", "#d72632"),
  c("boavista", "Boavista", "Portugal", "Primeira Liga", "champions", "Boavista F.C.", "#111111"),
];

export const countriesByCompetition = (competition: CompetitionId) =>
  Array.from(new Set(clubs.filter((club) => club.competitions.includes(competition)).map((club) => club.country)));
