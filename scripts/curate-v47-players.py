import json
from pathlib import Path

PLAYERS_PATH = Path(__file__).resolve().parents[1] / "src" / "data" / "players.json"
players = json.loads(PLAYERS_PATH.read_text(encoding="utf-8"))

remove_ids = {
    "tm-818082", "tm-4611", "tm-53786", "tm-1219749", "tm-1221317",
    "tm-19015", "tm-17318", "tm-197342", "tm-1243053", "tm-4630",
    "tm-19249", "tm-4609", "tm-1097826", "tm-975128", "tm-6771",
    "tm-63356", "tm-33236", "tm-12629", "tm-14222", "tm-253686",
    "tm-67925", "tm-265396", "tm-181550", "tm-333807", "tm-387925",
    "tm-742091", "tm-137192", "tm-7780", "tm-4445", "tm-22642",
}


def verification(*, international=False, honours=(), captain_club=False, captain_national=False,
                 club_world=False, league_titles=False, top_scorer=(), final_goals=0,
                 mvp=(), one_club=False, leagues=True):
    honours = set(honours)
    return {
        "caps": bool(international),
        "leagues": bool(leagues),
        "worldCup": "world_cup" in honours,
        "champions": "champions" in honours,
        "libertadores": "libertadores" in honours,
        "euro": "euro" in honours,
        "copaAmerica": "copa_america" in honours,
        "afcon": "afcon" in honours,
        "ballonDor": "ballon_dor" in honours,
        "clubWorldChampion": bool(club_world),
        "leagueTitles": bool(league_titles),
        "captainClub": bool(captain_club),
        "captainNational": bool(captain_national),
        "topScorerIn": list(top_scorer),
        "worldCupFinalGoals": bool(final_goals),
        "tournamentMvpIn": list(mvp),
        "oneClubMan": bool(one_club),
    }


def p(id_, name, aliases, nationality, region, position, clubs, leagues, rating,
      honours=(), international=True, caps="50_PLUS", captain_club=False,
      captain_national=False, club_world=False, league_countries=(), top_scorer=(),
      final_goals=0, mvp=(), one_club=False):
    return {
        "id": f"curated-v47-{id_}",
        "name": name,
        "aliases": aliases,
        "nationality": nationality,
        "region": region,
        "positions": [position],
        "clubs": clubs,
        "leagues": leagues,
        "honours": list(honours),
        "international": international,
        "capsTier": caps,
        "captainClub": captain_club,
        "captainNational": captain_national,
        "clubWorldChampion": club_world,
        "leagueChampionCountries": list(league_countries),
        "topScorerIn": list(top_scorer),
        "worldCupFinalGoals": final_goals,
        "tournamentMvpIn": list(mvp),
        "oneClubMan": one_club,
        "dataStatus": "reviewed",
        "lastReviewed": "2026-08-05",
        "verification": verification(
            international=international,
            honours=honours,
            captain_club=captain_club,
            captain_national=captain_national,
            club_world=club_world,
            league_titles=bool(league_countries),
            top_scorer=top_scorer,
            final_goals=final_goals,
            mvp=mvp,
            one_club=one_club,
            leagues=bool(leagues),
        ),
        "rating": rating,
        "ratingSource": "career_balance",
        "currentClub": None,
        "currentSquad": False,
        "positionSource": "historical_fallback",
    }

new_players = [
    p("wesley-sneijder", "Wesley Sneijder", ["Sneijder", "Wesley Sneijder"], "Países Bajos", "Europa", "MCO",
      ["Ajax Amsterdam", "Real Madrid", "Inter Milan", "Galatasaray", "OGC Nice", "Al-Gharafa"],
      ["Eredivisie", "LaLiga", "Serie A", "Süper Lig", "Ligue 1"], 91,
      honours=("champions",), caps="100_PLUS", club_world=True, league_countries=("Países Bajos", "España", "Italia", "Turquía")),
    p("patrick-kluivert", "Patrick Kluivert", ["Kluivert", "Patrick Kluivert"], "Países Bajos", "Europa", "DC",
      ["Ajax Amsterdam", "AC Milan", "FC Barcelona", "Newcastle United", "Valencia CF", "PSV Eindhoven"],
      ["Eredivisie", "Serie A", "LaLiga", "Premier League"], 89,
      honours=("champions",), caps="50_PLUS", club_world=True, league_countries=("Países Bajos", "España")),
    p("didier-deschamps", "Didier Deschamps", ["Deschamps", "Didier Deschamps"], "Francia", "Europa", "MCD",
      ["FC Nantes", "Olympique Marseille", "Juventus FC", "Chelsea FC", "Valencia CF"],
      ["Ligue 1", "Serie A", "Premier League", "LaLiga"], 91,
      honours=("world_cup", "euro", "champions"), caps="100_PLUS", captain_national=True, club_world=True,
      league_countries=("Francia", "Italia")),
    p("pep-guardiola", "Pep Guardiola", ["Guardiola", "Pep Guardiola", "Josep Guardiola"], "España", "Europa", "MCD",
      ["FC Barcelona", "Brescia Calcio", "AS Roma", "Al-Ahli", "Dorados de Sinaloa"],
      ["LaLiga", "Serie A", "Liga MX"], 88,
      honours=("champions",), caps="UNDER_50", captain_club=True, league_countries=("España",)),
    p("gary-lineker", "Gary Lineker", ["Lineker", "Gary Lineker"], "Inglaterra", "Europa", "DC",
      ["Leicester City", "Everton FC", "FC Barcelona", "Tottenham Hotspur", "Nagoya Grampus"],
      ["Premier League", "LaLiga", "J1 League"], 90, caps="50_PLUS", top_scorer=("Mundial",)),
    p("peter-shilton", "Peter Shilton", ["Shilton", "Peter Shilton"], "Inglaterra", "Europa", "POR",
      ["Leicester City", "Stoke City", "Nottingham Forest", "Southampton FC", "Derby County"],
      ["Premier League"], 90, honours=("champions",), caps="100_PLUS", league_countries=("Inglaterra",)),
    p("gordon-banks", "Gordon Banks", ["Banks", "Gordon Banks"], "Inglaterra", "Europa", "POR",
      ["Chesterfield FC", "Leicester City", "Stoke City"], ["Premier League"], 94,
      honours=("world_cup",), caps="50_PLUS"),
    p("ian-rush", "Ian Rush", ["Rush", "Ian Rush"], "Gales", "Europa", "DC",
      ["Chester City", "Liverpool FC", "Juventus FC", "Leeds United", "Newcastle United"],
      ["Premier League", "Serie A"], 91, honours=("champions",), caps="50_PLUS", league_countries=("Inglaterra",)),
    p("john-barnes", "John Barnes", ["Barnes", "John Barnes"], "Inglaterra", "Europa", "EI",
      ["Watford FC", "Liverpool FC", "Newcastle United", "Charlton Athletic"], ["Premier League"], 89,
      caps="50_PLUS", league_countries=("Inglaterra",)),
    p("denis-law", "Denis Law", ["Law", "Denis Law"], "Escocia", "Europa", "DC",
      ["Huddersfield Town", "Manchester City", "Torino FC", "Manchester United"],
      ["Premier League", "Serie A"], 93, honours=("ballon_dor",), caps="50_PLUS", league_countries=("Inglaterra",)),
    p("oleg-blokhin", "Oleg Blokhin", ["Blokhin", "Oleg Blokhin"], "Ucrania", "Europa", "EI",
      ["Dynamo Kyiv", "Vorwärts Steyr", "Aris Limassol"], ["Soviet Top League", "Austrian Bundesliga"], 92,
      honours=("ballon_dor",), caps="100_PLUS", captain_national=True, league_countries=("Unión Soviética",)),
    p("obdulio-varela", "Obdulio Varela", ["Varela", "Obdulio Varela", "El Negro Jefe"], "Uruguay", "Sudamérica", "MCD",
      ["Deportivo Juventud", "Montevideo Wanderers", "Club Atlético Peñarol"], ["Primera División Uruguay"], 94,
      honours=("world_cup",), caps="UNDER_50", captain_national=True, league_countries=("Uruguay",)),
    p("teodoro-fernandez", "Teodoro Fernández", ["Lolo Fernández", "Teodoro Fernández", "Lolo"], "Perú", "Sudamérica", "DC",
      ["Club Universitario de Deportes"], ["Liga 1"], 92, honours=("copa_america",), caps="UNDER_50",
      captain_club=True, league_countries=("Perú",), top_scorer=("Copa América",), one_club=True),
    p("roger-milla", "Roger Milla", ["Milla", "Roger Milla"], "Camerún", "África", "DC",
      ["Léopard Douala", "Tonnerre Yaoundé", "AS Monaco", "SC Bastia", "AS Saint-Étienne", "Montpellier HSC"],
      ["Ligue 1"], 90, honours=("afcon",), caps="100_PLUS", top_scorer=("Copa Africana",)),
    p("abedi-pele", "Abedi Pelé", ["Abedi Pelé", "Abedi Ayew", "Abedi"], "Ghana", "África", "MCO",
      ["Real Tamale United", "Al Sadd", "Olympique Marseille", "LOSC Lille", "Olympique Lyon", "Torino FC", "1860 Munich"],
      ["Ligue 1", "Serie A", "Bundesliga"], 91, honours=("afcon", "champions"), caps="50_PLUS",
      captain_national=True, league_countries=("Francia",), mvp=("Copa Africana",)),
    p("hidetoshi-nakata", "Hidetoshi Nakata", ["Nakata", "Hidetoshi Nakata"], "Japón", "Asia", "MCO",
      ["Bellmare Hiratsuka", "Perugia Calcio", "AS Roma", "Parma Calcio", "Bologna FC 1909", "ACF Fiorentina", "Bolton Wanderers"],
      ["J1 League", "Serie A", "Premier League"], 87, caps="50_PLUS", league_countries=("Italia",)),
    p("ali-daei", "Ali Daei", ["Daei", "Ali Daei"], "Irán", "Asia", "DC",
      ["Persepolis FC", "Arminia Bielefeld", "Bayern Munich", "Hertha BSC", "Al-Shabab"],
      ["Persian Gulf Pro League", "Bundesliga"], 88, caps="100_PLUS", captain_national=True, league_countries=("Alemania",)),
    p("hugo-sotil", "Hugo Sotil", ["Sotil", "Hugo Sotil", "Cholo Sotil"], "Perú", "Sudamérica", "SD",
      ["Deportivo Municipal", "FC Barcelona", "Alianza Lima", "Independiente Medellín"],
      ["Liga 1", "LaLiga", "Primera A"], 90, honours=("copa_america",), caps="50_PLUS", league_countries=("España", "Perú")),
    p("graeme-souness", "Graeme Souness", ["Souness", "Graeme Souness"], "Escocia", "Europa", "MCD",
      ["Middlesbrough FC", "Liverpool FC", "UC Sampdoria", "Rangers FC"], ["Premier League", "Serie A", "Scottish Premiership"], 91,
      honours=("champions",), caps="50_PLUS", captain_club=True, captain_national=True, league_countries=("Inglaterra", "Escocia")),
    p("robbie-fowler", "Robbie Fowler", ["Fowler", "Robbie Fowler"], "Inglaterra", "Europa", "DC",
      ["Liverpool FC", "Leeds United", "Manchester City", "Cardiff City", "Blackburn Rovers"], ["Premier League"], 87,
      caps="UNDER_50", league_countries=("Inglaterra",)),
    p("robert-prosinecki", "Robert Prosinečki", ["Prosinečki", "Prosinecki", "Robert Prosinečki"], "Croacia", "Europa", "MCO",
      ["Red Star Belgrade", "Real Madrid", "Real Oviedo", "FC Barcelona", "Sevilla FC", "Dinamo Zagreb", "Portsmouth FC"],
      ["LaLiga", "Premier League"], 89, honours=("champions",), caps="50_PLUS", club_world=True, league_countries=("Yugoslavia", "España", "Croacia")),
    p("dejan-savicevic", "Dejan Savićević", ["Savićević", "Savicevic", "Dejan Savićević"], "Montenegro", "Europa", "MCO",
      ["Budućnost Podgorica", "Red Star Belgrade", "AC Milan", "Rapid Wien"], ["Serie A", "Austrian Bundesliga"], 91,
      honours=("champions",), caps="50_PLUS", club_world=True, league_countries=("Yugoslavia", "Italia")),
    p("carlos-caszely", "Carlos Caszely", ["Caszely", "Carlos Caszely", "Rey del Metro Cuadrado"], "Chile", "Sudamérica", "DC",
      ["Colo-Colo", "Levante UD", "RCD Espanyol Barcelona", "Barcelona SC"], ["Primera División", "LaLiga", "LigaPro"], 89,
      caps="50_PLUS", league_countries=("Chile",), top_scorer=("Copa Libertadores",)),
    p("leonel-sanchez", "Leonel Sánchez", ["Leonel Sánchez", "Leonel Sanchez"], "Chile", "Sudamérica", "EI",
      ["Universidad de Chile", "Colo-Colo", "Palestino"], ["Primera División"], 91,
      caps="50_PLUS", top_scorer=("Mundial",)),
    p("agustin-delgado", "Agustín Delgado", ["Tin Delgado", "Agustín Delgado", "Agustin Delgado"], "Ecuador", "Sudamérica", "DC",
      ["El Nacional", "Barcelona SC", "Cruz Azul", "Necaxa", "Southampton FC", "Aucas", "LDU Quito"],
      ["LigaPro", "Liga MX", "Premier League"], 85, caps="50_PLUS", league_countries=("Ecuador", "México")),
    p("rafael-marquez", "Rafael Márquez", ["Rafa Márquez", "Rafael Márquez", "Rafael Marquez"], "México", "Norteamérica", "DFC",
      ["Atlas Guadalajara", "AS Monaco", "FC Barcelona", "New York Red Bulls", "Club León FC", "Hellas Verona"],
      ["Liga MX", "Ligue 1", "LaLiga", "MLS", "Serie A"], 92, honours=("champions",), caps="100_PLUS",
      captain_national=True, club_world=True, league_countries=("Francia", "España", "México")),
    p("park-ji-sung", "Park Ji-sung", ["Park Ji-sung", "Ji-sung Park", "Park"], "Corea del Sur", "Asia", "MC",
      ["Kyoto Purple Sanga", "PSV Eindhoven", "Manchester United", "Queens Park Rangers"],
      ["J1 League", "Eredivisie", "Premier League"], 88, honours=("champions",), caps="100_PLUS",
      captain_national=True, club_world=True, league_countries=("Países Bajos", "Inglaterra")),
    p("cha-bum-kun", "Cha Bum-kun", ["Cha Bum-kun", "Cha Bum-kun", "Cha"], "Corea del Sur", "Asia", "DC",
      ["Darmstadt 98", "Eintracht Frankfurt", "Bayer 04 Leverkusen"], ["Bundesliga"], 89,
      caps="100_PLUS", captain_national=True),
    p("mohamed-aboutrika", "Mohamed Aboutrika", ["Aboutrika", "Mohamed Aboutrika"], "Egipto", "África", "MCO",
      ["Tersana SC", "Al Ahly SC", "Baniyas Club"], ["Egyptian Premier League"], 89,
      honours=("afcon",), caps="100_PLUS", captain_club=True, league_countries=("Egipto",), top_scorer=("Mundial de Clubes",)),
    p("kalusha-bwalya", "Kalusha Bwalya", ["Kalusha", "Kalusha Bwalya"], "Zambia", "África", "MCO",
      ["Mufulira Blackpool", "Cercle Brugge", "PSV Eindhoven", "Club América", "Necaxa", "Al-Wahda"],
      ["Belgian Pro League", "Eredivisie", "Liga MX"], 88, caps="50_PLUS", captain_national=True,
      mvp=("Copa Africana",)),
]

existing_ids = {player["id"] for player in players}
existing_names = {player["name"].casefold() for player in players}
for new_player in new_players:
    if new_player["id"] in existing_ids:
        raise SystemExit(f"ID already exists: {new_player['id']}")
    if new_player["name"].casefold() in existing_names:
        raise SystemExit(f"Name already exists: {new_player['name']}")

remaining = [player for player in players if player["id"] not in remove_ids]
if len(players) - len(remaining) != len(remove_ids):
    missing = sorted(remove_ids - {player["id"] for player in players})
    raise SystemExit(f"Removal mismatch; missing IDs: {missing}")
if len(new_players) != len(remove_ids):
    raise SystemExit("Replacement count mismatch")

result = remaining + new_players
if len(result) != 7000:
    raise SystemExit(f"Expected 7000 players, got {len(result)}")

PLAYERS_PATH.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Replaced {len(remove_ids)} low-relevance profiles with {len(new_players)} curated likely selections.")
