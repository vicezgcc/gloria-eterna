#!/usr/bin/env python3
from __future__ import annotations

import json
import math
import os
import re
import unicodedata
from collections import defaultdict, Counter
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = Path(os.environ.get('GLORIA_DATA_DIR', ROOT / 'raw-data'))
TARGET_COUNT = 7000
TODAY = '2026-08-05'

PROFILES = DATA_DIR / 'player_profiles.csv'
NATIONAL = DATA_DIR / 'player_national_performances.csv'
PERFORMANCES = DATA_DIR / 'player_performances.csv'
TEAM_SEASONS = DATA_DIR / 'team_competitions_seasons.csv'
TRANSFER_HISTORY = DATA_DIR / 'transfer_history.csv'
WC_SQUADS = DATA_DIR / 'wc_squads.csv'
WC_TOURNAMENTS = DATA_DIR / 'wc_tournaments.csv'
WC_GOALS = DATA_DIR / 'wc_goals.csv'
WC_AWARDS = DATA_DIR / 'wc_award_winners.csv'
OUTPUT = ROOT / 'src/data/players.json'
CURATED = ROOT / 'scripts/players-curated.json'
POSITION_OVERRIDES = ROOT / 'scripts/position-overrides.json'

MAJOR_TOURNAMENTS = [
    'Mundial', 'Champions League', 'Copa Libertadores', 'Copa América',
    'Eurocopa', 'Copa Africana', 'Mundial de Clubes'
]

LEAGUE_BY_COMPETITION = {
    'GB1': 'Premier League',
    'ES1': 'LaLiga',
    'IT1': 'Serie A',
    'L1': 'Bundesliga',
    'FR1': 'Ligue 1',
    'BRA1': 'Brasileirão',
    'AR1N': 'Liga Profesional',
    'PO1': 'Primeira Liga',
    'NL1': 'Eredivisie',
    'PERC': 'Liga 1',
    'TDeA': 'Liga 1',
    'TDeC': 'Liga 1',
    'PERF': 'Liga 1',
    'COLP': 'Primera A',
    'CLPD': 'Primera División',
    'EC1N': 'LigaPro',
    'URU1': 'Primera División Uruguay',
    'MEXA': 'Liga MX',
    'MLS1': 'MLS',
}

TARGET_COMPETITIONS = set(LEAGUE_BY_COMPETITION) | {'CL', 'CLI', 'KLUB', 'WEPO', 'FIC1'}

POSITION_MAP = {
    'Goalkeeper': ['POR'],
    'Defender - Centre-Back': ['DFC'],
    'Defender - Sweeper': ['DFC'],
    'Defender - Right-Back': ['LD'],
    'Defender - Left-Back': ['LI'],
    'Defender': ['DFC'],
    'Midfield - Defensive Midfield': ['MCD'],
    'Midfield - Central Midfield': ['MC'],
    'Midfield - Attacking Midfield': ['MCO'],
    'Midfield - Right Midfield': ['MD'],
    'Midfield - Left Midfield': ['MI'],
    'Midfield': ['MC'],
    'Attack - Right Winger': ['ED'],
    'Attack - Left Winger': ['EI'],
    'Attack - Second Striker': ['SD'],
    'Attack - Centre-Forward': ['DC'],
    'Attack': ['DC'],
}

COUNTRY_ES = {
    'Albania':'Albania','Algeria':'Argelia','Angola':'Angola','Argentina':'Argentina','Armenia':'Armenia',
    'Australia':'Australia','Austria':'Austria','Azerbaijan':'Azerbaiyán','Belgium':'Bélgica','Benin':'Benín',
    'Bolivia':'Bolivia','Bosnia-Herzegovina':'Bosnia y Herzegovina','Bosnia and Herzegovina':'Bosnia y Herzegovina',
    'Brazil':'Brasil','Bulgaria':'Bulgaria','Burkina Faso':'Burkina Faso','Burundi':'Burundi','Cameroon':'Camerún',
    'Canada':'Canadá','Cape Verde':'Cabo Verde','Central African Republic':'República Centroafricana','Chile':'Chile',
    'China':'China','Colombia':'Colombia','Congo':'Congo','Congo DR':'RD del Congo','DR Congo':'RD del Congo',
    'Costa Rica':'Costa Rica','Croatia':'Croacia','Curacao':'Curazao','Curaçao':'Curazao','Cyprus':'Chipre',
    'Czech Republic':'República Checa','Czechia':'República Checa','Denmark':'Dinamarca','Dominican Republic':'República Dominicana',
    'Ecuador':'Ecuador','Egypt':'Egipto','El Salvador':'El Salvador','England':'Inglaterra','Equatorial Guinea':'Guinea Ecuatorial',
    'Estonia':'Estonia','Finland':'Finlandia','France':'Francia','Gabon':'Gabón','Gambia':'Gambia','Georgia':'Georgia',
    'Germany':'Alemania','Ghana':'Ghana','Greece':'Grecia','Guatemala':'Guatemala','Guinea':'Guinea','Guinea-Bissau':'Guinea-Bisáu',
    'Haiti':'Haití','Honduras':'Honduras','Hungary':'Hungría','Iceland':'Islandia','India':'India','Indonesia':'Indonesia',
    'Iran':'Irán','Iraq':'Irak','Ireland':'Irlanda','Israel':'Israel','Italy':'Italia','Ivory Coast':'Costa de Marfil',
    "Cote d'Ivoire":'Costa de Marfil','Jamaica':'Jamaica','Japan':'Japón','Jordan':'Jordania','Kazakhstan':'Kazajistán',
    'Kenya':'Kenia','Korea, South':'Corea del Sur','South Korea':'Corea del Sur','Kosovo':'Kosovo','Latvia':'Letonia',
    'Lebanon':'Líbano','Liberia':'Liberia','Libya':'Libia','Lithuania':'Lituania','Luxembourg':'Luxemburgo',
    'Mali':'Malí','Malta':'Malta','Martinique':'Martinica','Mauritania':'Mauritania','Mexico':'México','Moldova':'Moldavia',
    'Montenegro':'Montenegro','Morocco':'Marruecos','Mozambique':'Mozambique','Netherlands':'Países Bajos','New Zealand':'Nueva Zelanda',
    'Nicaragua':'Nicaragua','Niger':'Níger','Nigeria':'Nigeria','North Macedonia':'Macedonia del Norte','Northern Ireland':'Irlanda del Norte',
    'Norway':'Noruega','Panama':'Panamá','Paraguay':'Paraguay','Peru':'Perú','Poland':'Polonia','Portugal':'Portugal',
    'Qatar':'Catar','Romania':'Rumania','Russia':'Rusia','Rwanda':'Ruanda','Saudi Arabia':'Arabia Saudita','Scotland':'Escocia',
    'Senegal':'Senegal','Serbia':'Serbia','Serbia-Montenegro':'Serbia y Montenegro','Sierra Leone':'Sierra Leona',
    'Slovakia':'Eslovaquia','Slovenia':'Eslovenia','South Africa':'Sudáfrica','Spain':'España','Sudan':'Sudán',
    'Suriname':'Surinam','Sweden':'Suecia','Switzerland':'Suiza','Syria':'Siria','Tanzania':'Tanzania','Thailand':'Tailandia',
    'Togo':'Togo','Trinidad and Tobago':'Trinidad y Tobago','Tunisia':'Túnez','Türkiye':'Turquía','Turkey':'Turquía',
    'Uganda':'Uganda','Ukraine':'Ucrania','United Arab Emirates':'Emiratos Árabes Unidos','United States':'Estados Unidos',
    'Uruguay':'Uruguay','Uzbekistan':'Uzbekistán','Venezuela':'Venezuela','Wales':'Gales','Zambia':'Zambia','Zimbabwe':'Zimbabue',
    'West Germany':'Alemania','Soviet Union':'Unión Soviética','Czechoslovakia':'Checoslovaquia','Yugoslavia':'Yugoslavia',
    'East Germany':'Alemania Oriental',
}

EUROPE = {
    'Albania','Alemania','Alemania Oriental','Andorra','Armenia','Austria','Azerbaiyán','Bélgica','Bielorrusia','Bosnia y Herzegovina',
    'Bulgaria','Checoslovaquia','Chipre','Croacia','Dinamarca','Escocia','Eslovaquia','Eslovenia','España','Estonia','Finlandia',
    'Francia','Gales','Georgia','Grecia','Hungría','Inglaterra','Irlanda','Irlanda del Norte','Islandia','Israel','Italia',
    'Kazajistán','Kosovo','Letonia','Liechtenstein','Lituania','Luxemburgo','Macedonia del Norte','Malta','Moldavia','Montenegro',
    'Noruega','Países Bajos','Polonia','Portugal','República Checa','Rumania','Rusia','San Marino','Serbia','Serbia y Montenegro',
    'Suecia','Suiza','Turquía','Ucrania','Unión Soviética','Yugoslavia'
}
SOUTH_AMERICA = {'Argentina','Bolivia','Brasil','Chile','Colombia','Ecuador','Paraguay','Perú','Uruguay','Venezuela'}
NORTH_AMERICA = {'Canadá','Costa Rica','Cuba','Curazao','El Salvador','Estados Unidos','Guatemala','Haití','Honduras','Jamaica','México','Nicaragua','Panamá','República Dominicana','Trinidad y Tobago'}
AFRICA = {'Argelia','Angola','Benín','Burkina Faso','Burundi','Cabo Verde','Camerún','Congo','Costa de Marfil','Egipto','Gabón','Gambia','Ghana','Guinea','Guinea-Bisáu','Guinea Ecuatorial','Kenia','Liberia','Libia','Malí','Marruecos','Mauritania','Mozambique','Níger','Nigeria','RD del Congo','República Centroafricana','Ruanda','Senegal','Sierra Leona','Sudáfrica','Sudán','Tanzania','Togo','Túnez','Uganda','Zambia','Zimbabue'}

# Winner dictionaries cover all seasons available in the downloaded competition-performance files.
CHAMPIONS_WINNERS = {
    '92/93':'Olympique Marseille','93/94':'AC Milan','94/95':'Ajax Amsterdam','95/96':'Juventus FC',
    '96/97':'Borussia Dortmund','97/98':'Real Madrid','98/99':'Manchester United','99/00':'Real Madrid',
    '00/01':'Bayern Munich','01/02':'Real Madrid','02/03':'AC Milan','03/04':'FC Porto','04/05':'Liverpool FC',
    '05/06':'FC Barcelona','06/07':'AC Milan','07/08':'Manchester United','08/09':'FC Barcelona',
    '09/10':'Inter Milan','10/11':'FC Barcelona','11/12':'Chelsea FC','12/13':'Bayern Munich',
    '13/14':'Real Madrid','14/15':'FC Barcelona','15/16':'Real Madrid','16/17':'Real Madrid','17/18':'Real Madrid',
    '18/19':'Liverpool FC','19/20':'Bayern Munich','20/21':'Chelsea FC','21/22':'Real Madrid',
    '22/23':'Manchester City','23/24':'Real Madrid','24/25':'Paris Saint-Germain',
}
LIBERTADORES_WINNERS = {
    '1991':'CSD Colo-Colo',
    '1992':'São Paulo Futebol Clube','1993':'São Paulo Futebol Clube','1994':'CA Vélez Sarsfield',
    '1995':'Grêmio Foot-Ball Porto Alegrense','1996':'CA River Plate','1997':'Cruzeiro Esporte Clube',
    '1998':'Clube de Regatas Vasco da Gama','1999':'Sociedade Esportiva Palmeiras','2000':'CA Boca Juniors',
    '2001':'CA Boca Juniors','2002':'Olimpia Asunción','2003':'CA Boca Juniors','2004':'Once Caldas',
    '2005':'São Paulo Futebol Clube','2006':'Sport Club Internacional','2007':'CA Boca Juniors',
    '2008':'LDU Quito','2009':'Club Estudiantes de La Plata','2010':'Sport Club Internacional','2011':'Santos FC',
    '2012':'Sport Club Corinthians Paulista','2013':'Clube Atlético Mineiro','2014':'CA San Lorenzo de Almagro',
    '2015':'CA River Plate','2016':'Atlético Nacional','2017':'Grêmio Foot-Ball Porto Alegrense',
    '2018':'CA River Plate','2019':'CR Flamengo','2020':'Sociedade Esportiva Palmeiras',
    '2021':'Sociedade Esportiva Palmeiras','2022':'CR Flamengo','2023':'Fluminense Football Club',
    '2024':'Botafogo de Futebol e Regatas',
}
INTERCONTINENTAL_WINNERS = {
    '1989':'AC Milan','1990':'AC Milan','1992':'São Paulo Futebol Clube',
    '1993':'São Paulo Futebol Clube','1994':'CA Vélez Sarsfield','1995':'Ajax Amsterdam','1996':'Juventus FC',
    '1997':'Borussia Dortmund','1998':'Real Madrid','1999':'Manchester United','2000':'CA Boca Juniors',
    '2001':'Bayern Munich','2002':'Real Madrid','2003':'CA Boca Juniors','2004':'FC Porto',
}
CLUB_WORLD_WINNERS = {
    '2000':'Sport Club Corinthians Paulista','2006':'São Paulo Futebol Clube','2007':'Sport Club Internacional',
    '2008':'AC Milan','2009':'Manchester United','2010':'FC Barcelona','2011':'Inter Milan','2012':'FC Barcelona',
    '2013':'Sport Club Corinthians Paulista','2014':'Bayern Munich','2015':'Real Madrid','2016':'FC Barcelona',
    '2017':'Real Madrid','2018':'Real Madrid','2019':'Real Madrid','2020':'Liverpool FC','2021':'Bayern Munich',
    '2022':'Chelsea FC','2023':'Real Madrid','2024':'Manchester City','2025':'Chelsea FC',
}
FIFA_INTERCONTINENTAL_WINNERS = {'24/25':'Real Madrid'}


BALLON_DOR_IDENTITIES = [
    ('Stanley Matthews', 1915), ('Alfredo Di Stéfano', 1926), ('Raymond Kopa', 1931),
    ('Luis Suárez', 1935), ('Omar Sívori', 1935), ('Josef Masopust', 1931), ('Lev Yashin', 1929),
    ('Denis Law', 1940), ('Eusébio', 1942), ('Bobby Charlton', 1937), ('Flórián Albert', 1941),
    ('George Best', 1946), ('Gianni Rivera', 1943), ('Gerd Müller', 1945), ('Johan Cruyff', 1947),
    ('Franz Beckenbauer', 1945), ('Oleg Blokhin', 1952), ('Allan Simonsen', 1952),
    ('Kevin Keegan', 1951), ('Karl-Heinz Rummenigge', 1955), ('Paolo Rossi', 1956),
    ('Michel Platini', 1955), ('Igor Belanov', 1960), ('Ruud Gullit', 1962),
    ('Marco van Basten', 1964), ('Lothar Matthäus', 1961), ('Jean-Pierre Papin', 1963),
    ('Roberto Baggio', 1967), ('Hristo Stoichkov', 1966), ('George Weah', 1966),
    ('Matthias Sammer', 1967), ('Ronaldo', 1976), ('Zinedine Zidane', 1972), ('Rivaldo', 1972),
    ('Luís Figo', 1972), ('Michael Owen', 1979), ('Pavel Nedvěd', 1972),
    ('Andriy Shevchenko', 1976), ('Ronaldinho', 1980), ('Fabio Cannavaro', 1973),
    ('Kaká', 1982), ('Cristiano Ronaldo', 1985), ('Lionel Messi', 1987), ('Luka Modrić', 1985),
    ('Karim Benzema', 1987), ('Rodri', 1996), ('Ousmane Dembélé', 1997),
]

BALLON_DOR_WINNERS = {
    'Stanley Matthews','Alfredo Di Stéfano','Raymond Kopa','Luis Suárez','Omar Sívori','Josef Masopust',
    'Lev Yashin','Denis Law','Eusébio','Bobby Charlton','Flórián Albert','George Best','Gianni Rivera','Gerd Müller',
    'Johan Cruyff','Franz Beckenbauer','Oleg Blokhin','Allan Simonsen','Kevin Keegan','Karl-Heinz Rummenigge',
    'Paolo Rossi','Michel Platini','Igor Belanov','Ruud Gullit','Marco van Basten','Lothar Matthäus','Jean-Pierre Papin',
    'Roberto Baggio','Hristo Stoichkov','George Weah','Matthias Sammer','Ronaldo','Zinedine Zidane','Rivaldo','Luís Figo',
    'Michael Owen','Pavel Nedvěd','Andriy Shevchenko','Ronaldinho','Fabio Cannavaro','Kaká','Cristiano Ronaldo',
    'Lionel Messi','Luka Modrić','Karim Benzema','Rodri','Ousmane Dembélé'
}

SENIOR_CLUB_EXCLUDE = re.compile(r'(?i)(\bu[- ]?\d{2}\b|under[- ]?\d{2}|youth|juvenil|junioren|reserves?|academy|primavera|\bii\b|\bb\b$|sub[- ]?\d{2}|retired|without club|career break|unknown|free agent|not assigned)')


def normalize(value: object) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return ''
    text = str(value)
    text = re.sub(r'\s*\(\d+\)\s*$', '', text)
    text = unicodedata.normalize('NFD', text.lower())
    text = ''.join(ch for ch in text if unicodedata.category(ch) != 'Mn')
    text = re.sub(r"[^a-z0-9 ]+", ' ', text)
    return re.sub(r'\s+', ' ', text).strip()


def slugify(value: str) -> str:
    return normalize(value).replace(' ', '-')


def first_citizenship(value: object) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return 'Desconocido'
    text = re.sub(r'\s{2,}', '|', str(value).strip())
    first = text.split('|')[0].strip()
    return COUNTRY_ES.get(first, first)


def country_es(value: object) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return 'Desconocido'
    return COUNTRY_ES.get(str(value).strip(), str(value).strip())


def region_for(country: str) -> str:
    if country in SOUTH_AMERICA: return 'Sudamérica'
    if country in EUROPE: return 'Europa'
    if country in AFRICA: return 'África'
    if country in NORTH_AMERICA: return 'Norteamérica'
    return 'Asia'


def season_start(value: object) -> int | None:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return None
    s = str(value).strip()
    if re.fullmatch(r'\d{4}', s): return int(s)
    m = re.match(r'(\d{2})/(\d{2})', s)
    if m:
        y = int(m.group(1))
        return 1900 + y if y >= 70 else 2000 + y
    m = re.search(r'(19\d{2}|20\d{2})', s)
    return int(m.group(1)) if m else None


def clean_club(name: object) -> str | None:
    if name is None or (isinstance(name, float) and math.isnan(name)): return None
    value = re.sub(r'\s*\(\d+\)\s*$', '', str(name)).strip()
    if not value or SENIOR_CLUB_EXCLUDE.search(value): return None
    return value


def full_wc_name(given: object, family: object) -> str:
    g = '' if pd.isna(given) or str(given).lower() == 'not applicable' else str(given).strip()
    f = '' if pd.isna(family) else str(family).strip()
    return f if not g else f'{g} {f}'.strip()


def verification_all() -> dict:
    return {
        'caps': True, 'leagues': True, 'worldCup': True, 'champions': True, 'libertadores': True,
        'euro': True, 'copaAmerica': True, 'afcon': True, 'ballonDor': True,
        'clubWorldChampion': True, 'leagueTitles': True, 'captainClub': True,
        'captainNational': True, 'topScorerIn': MAJOR_TOURNAMENTS.copy(),
        'worldCupFinalGoals': True, 'tournamentMvpIn': MAJOR_TOURNAMENTS.copy(), 'oneClubMan': True,
    }


def main() -> None:
    curated = json.loads(CURATED.read_text(encoding='utf-8'))
    position_overrides = json.loads(POSITION_OVERRIDES.read_text(encoding='utf-8')) if POSITION_OVERRIDES.exists() else {}
    print(f'Curados de partida: {len(curated)}')

    profiles = pd.read_csv(PROFILES, low_memory=False)
    profiles = profiles[profiles['player_name'].notna()].copy()
    profiles['display_name'] = profiles['player_name'].astype(str).str.replace(r'\s*\(\d+\)\s*$', '', regex=True).str.strip()
    profiles['name_norm'] = profiles['display_name'].map(normalize)
    profiles['home_norm'] = profiles['name_in_home_country'].map(normalize)
    profiles['birth_year'] = pd.to_datetime(profiles['date_of_birth'], errors='coerce').dt.year
    profiles['base_country'] = profiles['citizenship'].map(first_citizenship)
    profiles = profiles[profiles['position'].isin(POSITION_MAP) & profiles['name_norm'].ne('')].copy()
    profile_ids = set(profiles['player_id'].astype(int))

    # National records and a weighted team-to-country dictionary.
    nat = pd.read_csv(NATIONAL)
    nat = nat[nat['player_id'].isin(profile_ids)].copy()
    nat = nat.merge(profiles[['player_id','base_country']], on='player_id', how='left')
    nat['weight'] = nat['matches'].fillna(0).clip(lower=1)
    team_country_weight: dict[int, Counter] = defaultdict(Counter)
    for row in nat[['team_id','base_country','weight']].itertuples(index=False):
        team_country_weight[int(row.team_id)][row.base_country] += int(row.weight)
    team_country = {team: counts.most_common(1)[0][0] for team, counts in team_country_weight.items()}
    nat['mapped_country'] = nat['team_id'].map(team_country)
    nat = nat.sort_values(['player_id','matches'], ascending=[True,False])
    nat_best = nat.groupby('player_id', as_index=False).first()[['player_id','matches','mapped_country']]
    nat_best['matches'] = nat_best['matches'].fillna(0).astype(int)
    caps_map = dict(zip(nat_best.player_id.astype(int), nat_best.matches.astype(int)))
    national_country_map = dict(zip(nat_best.player_id.astype(int), nat_best.mapped_country))

    # Aggregate performance data.
    player_total_apps: Counter = Counter()
    player_major_apps: Counter = Counter()
    player_total_goals: Counter = Counter()
    club_apps: dict[int, Counter] = defaultdict(Counter)
    leagues_by_player: dict[int, set[str]] = defaultdict(set)
    rows_for_honours = []

    usecols = ['player_id','season_name','competition_id','competition_name','team_id','team_name','nb_in_group','nb_on_pitch','goals']
    for chunk in pd.read_csv(PERFORMANCES, usecols=usecols, chunksize=200_000):
        chunk['player_id'] = chunk['player_id'].astype(int)
        chunk['nb_on_pitch'] = chunk['nb_on_pitch'].fillna(0).astype(int)
        chunk['nb_in_group'] = chunk['nb_in_group'].fillna(0).astype(int)
        chunk['goals'] = chunk['goals'].fillna(0).astype(float)
        for pid, value in chunk.groupby('player_id')['nb_on_pitch'].sum().items(): player_total_apps[int(pid)] += int(value)
        for pid, value in chunk.groupby('player_id')['goals'].sum().items(): player_total_goals[int(pid)] += int(value)
        major = chunk[chunk['competition_id'].isin(TARGET_COMPETITIONS)]
        for pid, value in major.groupby('player_id')['nb_on_pitch'].sum().items(): player_major_apps[int(pid)] += int(value)
        played = chunk[chunk['nb_on_pitch'] > 0]
        club_totals = played.groupby(['player_id','team_name'], dropna=True, as_index=False)['nb_on_pitch'].sum()
        for row in club_totals.itertuples(index=False):
            club = clean_club(row.team_name)
            if club: club_apps[int(row.player_id)][club] += int(row.nb_on_pitch)
        league_rows = played[played['competition_id'].isin(LEAGUE_BY_COMPETITION)][['player_id','competition_id']].drop_duplicates()
        for row in league_rows.itertuples(index=False):
            leagues_by_player[int(row.player_id)].add(LEAGUE_BY_COMPETITION[row.competition_id])
        relevant = chunk[chunk['competition_id'].isin({'CL','CLI','KLUB','WEPO','FIC1'} | set(LEAGUE_BY_COMPETITION))]
        rows_for_honours.append(relevant)

    transfer_clubs: dict[int, list[str]] = {}

    honour_perf = pd.concat(rows_for_honours, ignore_index=True)
    honour_perf['season_key'] = honour_perf['season_name'].astype(str)
    honour_perf['season_start'] = honour_perf['season_name'].map(season_start)
    honour_perf['team_norm'] = honour_perf['team_name'].map(normalize)
    honour_perf['in_squad'] = honour_perf['nb_in_group'].fillna(0).gt(0) | honour_perf['nb_on_pitch'].fillna(0).gt(0)

    # Exact winner team IDs per competition/season.
    def winner_pairs(competition_id: str, mapping: dict[str,str]) -> set[tuple[int,str]]:
        pairs: set[tuple[int,str]] = set()
        for season, expected in mapping.items():
            subset = honour_perf[(honour_perf.competition_id == competition_id) & (honour_perf.season_key == season)]
            expected_norm = normalize(expected)
            teams = subset[['team_id','team_name','team_norm']].drop_duplicates()
            exact = teams[teams.team_norm.eq(expected_norm)]
            if exact.empty:
                exact = teams[teams.team_norm.str.contains(expected_norm, regex=False, na=False) | teams.team_norm.map(lambda x: x in expected_norm if x else False)]
            if exact.empty:
                print(f'ADVERTENCIA: no se encontró ganador {competition_id} {season}: {expected}')
                continue
            row = exact.iloc[0]
            pairs.add((int(row.team_id), season))
        return pairs

    cl_pairs = winner_pairs('CL', CHAMPIONS_WINNERS)
    cli_pairs = winner_pairs('CLI', LIBERTADORES_WINNERS)
    wepo_pairs = winner_pairs('WEPO', INTERCONTINENTAL_WINNERS)
    klub_pairs = winner_pairs('KLUB', CLUB_WORLD_WINNERS)
    fic_pairs = winner_pairs('FIC1', FIFA_INTERCONTINENTAL_WINNERS)

    champions_players: set[int] = set()
    libertadores_players: set[int] = set()
    club_world_players: set[int] = set()
    for row in honour_perf[honour_perf.in_squad][['player_id','competition_id','team_id','season_key']].itertuples(index=False):
        key = (int(row.team_id), str(row.season_key))
        pid = int(row.player_id)
        if row.competition_id == 'CL' and key in cl_pairs: champions_players.add(pid)
        if row.competition_id == 'CLI' and key in cli_pairs: libertadores_players.add(pid)
        if (row.competition_id == 'WEPO' and key in wepo_pairs) or (row.competition_id == 'KLUB' and key in klub_pairs) or (row.competition_id == 'FIC1' and key in fic_pairs):
            club_world_players.add(pid)

    # Tournament top scorers (edition leaders) from complete performance tables.
    top_scorer: dict[int, set[str]] = defaultdict(set)
    for cid, label in [('CL','Champions League'),('CLI','Copa Libertadores')]:
        data = honour_perf[honour_perf.competition_id.eq(cid)]
        totals = data.groupby(['season_key','player_id'], as_index=False)['goals'].sum()
        for season, group in totals.groupby('season_key'):
            max_goals = group['goals'].max()
            if max_goals <= 0: continue
            for pid in group[group.goals.eq(max_goals)].player_id:
                top_scorer[int(pid)].add(label)

    # Domestic league champion countries.
    team_seasons = pd.read_csv(TEAM_SEASONS, usecols=['club_id','competition_id','season_id','season_rank'])
    completed = team_seasons[
        team_seasons['competition_id'].isin(LEAGUE_BY_COMPETITION) &
        team_seasons['season_rank'].eq(1) & team_seasons['season_id'].le(2024)
    ]
    champion_team_seasons = set((int(r.club_id), str(r.competition_id), int(r.season_id)) for r in completed.itertuples(index=False))
    league_country = {
        'GB1':'Inglaterra','ES1':'España','IT1':'Italia','L1':'Alemania','FR1':'Francia','BRA1':'Brasil','AR1N':'Argentina',
        'PO1':'Portugal','NL1':'Países Bajos','PERC':'Perú','TDeA':'Perú','TDeC':'Perú','PERF':'Perú','COLP':'Colombia',
        'CLPD':'Chile','EC1N':'Ecuador','URU1':'Uruguay','MEXA':'México','MLS1':'Estados Unidos'
    }
    league_titles: dict[int, set[str]] = defaultdict(set)
    for row in honour_perf[honour_perf.in_squad][['player_id','competition_id','team_id','season_start']].dropna().itertuples(index=False):
        key = (int(row.team_id), str(row.competition_id), int(row.season_start))
        if key in champion_team_seasons:
            country = league_country.get(str(row.competition_id))
            if country: league_titles[int(row.player_id)].add(country)

    # Conservative one-club candidates are derived only from actual senior appearances.

    # World Cup database: exact-name enrichment and bonuses.
    wc_tournaments = pd.read_csv(WC_TOURNAMENTS)
    wc_tournaments = wc_tournaments[wc_tournaments.tournament_name.str.contains("Men's", na=False)]
    wc_squads = pd.read_csv(WC_SQUADS)
    wc_squads = wc_squads[wc_squads.tournament_name.str.contains("Men's", na=False)].copy()
    wc_squads['full_name'] = [full_wc_name(g,f) for g,f in zip(wc_squads.given_name, wc_squads.family_name)]
    wc_squads['name_norm'] = wc_squads.full_name.map(normalize)
    wc_squads['country_es'] = wc_squads.team_name.map(country_es)

    # Profile candidate-name index.
    candidate_to_ids: dict[str,list[int]] = defaultdict(list)
    for row in profiles[['player_id','display_name','name_in_home_country','player_slug']].itertuples(index=False):
        pid = int(row.player_id)
        candidates = {normalize(row.display_name), normalize(row.name_in_home_country), normalize(str(row.player_slug).replace('-', ' '))}
        for candidate in candidates:
            if candidate: candidate_to_ids[candidate].append(pid)

    profile_country = {int(r.player_id): national_country_map.get(int(r.player_id), r.base_country) for r in profiles[['player_id','base_country']].itertuples(index=False)}
    profile_birth_year = {int(r.player_id): (int(r.birth_year) if not pd.isna(r.birth_year) else None) for r in profiles[['player_id','birth_year']].itertuples(index=False)}
    base_score = {
        int(pid): player_total_apps[int(pid)] + 2.2*player_major_apps[int(pid)] + 4.0*caps_map.get(int(pid),0) + 0.35*player_total_goals[int(pid)]
        for pid in profiles.player_id.astype(int)
    }

    def match_wc(name_norm: str, country: str) -> int | None:
        candidates = candidate_to_ids.get(name_norm, [])
        if not candidates: return None
        same_country = [pid for pid in candidates if profile_country.get(pid) == country]
        pool = same_country or candidates
        return max(pool, key=lambda pid: base_score.get(pid,0)) if pool else None

    wc_profile_for_player_id: dict[str,int] = {}
    wc_participants: set[int] = set()
    for row in wc_squads[['player_id','name_norm','country_es']].drop_duplicates().itertuples(index=False):
        pid = match_wc(row.name_norm, row.country_es)
        if pid is not None:
            wc_profile_for_player_id[str(row.player_id)] = pid
            wc_participants.add(pid)

    world_cup_winners: set[int] = set()
    for tournament in wc_tournaments.itertuples(index=False):
        winner = country_es(tournament.winner)
        squad = wc_squads[(wc_squads.tournament_id == tournament.tournament_id) & (wc_squads.country_es == winner)]
        for wc_pid in squad.player_id.astype(str):
            pid = wc_profile_for_player_id.get(wc_pid)
            if pid is not None: world_cup_winners.add(pid)

    wc_goals = pd.read_csv(WC_GOALS)
    wc_goals = wc_goals[wc_goals.tournament_name.str.contains("Men's", na=False)].copy()
    wc_final_goals: Counter = Counter()
    for row in wc_goals[(wc_goals.stage_name.str.lower() == 'final') & (wc_goals.own_goal.eq(0))].itertuples(index=False):
        pid = wc_profile_for_player_id.get(str(row.player_id))
        if pid is None:
            pid = match_wc(normalize(full_wc_name(row.given_name,row.family_name)), country_es(row.player_team_name))
        if pid is not None: wc_final_goals[pid] += 1

    wc_awards = pd.read_csv(WC_AWARDS)
    wc_awards = wc_awards[wc_awards.tournament_name.str.contains("Men's", na=False)].copy()
    wc_mvp: set[int] = set()
    wc_top: set[int] = set()
    for row in wc_awards.itertuples(index=False):
        pid = wc_profile_for_player_id.get(str(row.player_id))
        if pid is None:
            pid = match_wc(normalize(full_wc_name(row.given_name,row.family_name)), country_es(row.team_name))
        if pid is None: continue
        if row.award_name == 'Golden Ball': wc_mvp.add(pid)
        if row.award_name == 'Golden Boot': wc_top.add(pid)

    # Ballon d'Or identities are matched by exact normalized name and birth year,
    # preventing false positives for namesakes such as Ronaldo, Kaká or Luis Suárez.
    ballon_players: set[int] = set()
    for winner_name, winner_birth_year in BALLON_DOR_IDENTITIES:
        candidates = candidate_to_ids.get(normalize(winner_name), [])
        exact = [pid for pid in candidates if profile_birth_year.get(pid) == winner_birth_year]
        if exact:
            ballon_players.add(max(exact, key=lambda pid: base_score.get(pid, 0)))

    # Ranking. Preserve curated names and all positively enriched special players where possible.
    curated_norms = set()
    for player in curated:
        curated_norms.add(normalize(player['name']))
        curated_norms.update(normalize(a) for a in player.get('aliases',[]))

    special_ids = champions_players | libertadores_players | club_world_players | world_cup_winners | set(wc_final_goals) | wc_mvp | wc_top | ballon_players

    # Match histories are incomplete for some retired stars. Read transfer history
    # only for enriched players without appearance-based club records.
    transfer_needed = {pid for pid in special_ids if not club_apps.get(pid)}
    transfer_events: dict[int, list[tuple[str, str]]] = defaultdict(list)
    if transfer_needed:
        transfer_cols = ['player_id', 'transfer_date', 'from_team_name', 'to_team_name']
        for chunk in pd.read_csv(TRANSFER_HISTORY, usecols=transfer_cols, chunksize=300_000, low_memory=False):
            subset = chunk[chunk['player_id'].isin(transfer_needed)]
            for row in subset.itertuples(index=False):
                pid = int(row.player_id)
                date = '' if pd.isna(row.transfer_date) else str(row.transfer_date)
                for raw_club in (row.from_team_name, row.to_team_name):
                    club = clean_club(raw_club)
                    if club:
                        transfer_events[pid].append((date, club))
        for pid, events in transfer_events.items():
            ordered: list[str] = []
            seen_clubs: set[str] = set()
            for _, club in sorted(events, key=lambda item: item[0]):
                key = normalize(club)
                if key and key not in seen_clubs:
                    ordered.append(club)
                    seen_clubs.add(key)
            transfer_clubs[pid] = ordered
    scores = []
    for row in profiles.itertuples(index=False):
        pid = int(row.player_id)
        clubs = club_apps.get(pid, Counter()).copy()
        if not clubs and transfer_clubs.get(pid):
            clubs = Counter({club: 1 for club in transfer_clubs[pid]})
        if not clubs and clean_club(row.current_club_name):
            clubs = Counter({clean_club(row.current_club_name):1})
        if not clubs: continue
        caps = caps_map.get(pid,0)
        score = base_score.get(pid,0)
        if pid in special_ids: score += 5000
        if row.name_norm in curated_norms or row.home_norm in curated_norms: score += 10000
        if pid in champions_players or pid in libertadores_players: score += 400
        if pid in world_cup_winners: score += 800
        if pid in top_scorer or pid in wc_top: score += 250
        if caps >= 100: score += 600
        elif caps >= 50: score += 250
        scores.append((score,pid))
    scores.sort(reverse=True)

    # Link curated entries only when identity is strong enough. The link is used
    # to avoid duplicate versions of the same person; curated facts remain untouched.
    curated_to_pid: dict[int,int] = {}
    matched_profile_ids: set[int] = set()

    def club_overlap_score(pid: int, curated_clubs: list[str]) -> int:
        generated_clubs = [normalize(name) for name in club_apps.get(pid, Counter())]
        generated_clubs.extend(normalize(name) for name in transfer_clubs.get(pid, []))
        score = 0
        for curated_club in map(normalize, curated_clubs):
            if not curated_club:
                continue
            for generated_club in generated_clubs:
                if curated_club == generated_club or curated_club in generated_club or generated_club in curated_club:
                    score += 1
                    break
        return score

    for index, player in enumerate(curated):
        exact_name = normalize(player['name'])
        candidates: set[int] = set(candidate_to_ids.get(exact_name, []))
        # Aliases are allowed only as candidate generators; club overlap and country
        # must still confirm the identity, which prevents short-name false matches.
        for alias in player.get('aliases', []):
            candidates.update(candidate_to_ids.get(normalize(alias), []))
        same_country = [pid for pid in candidates if profile_country.get(pid) == player.get('nationality')]
        pool = same_country
        if not pool:
            continue
        ranked = sorted(
            pool,
            key=lambda pid: (club_overlap_score(pid, player.get('clubs', [])), base_score.get(pid, 0)),
            reverse=True,
        )
        chosen = ranked[0]
        overlap = club_overlap_score(chosen, player.get('clubs', []))
        token_count = len(exact_name.split())
        exact_candidates = [pid for pid in candidate_to_ids.get(exact_name, []) if profile_country.get(pid) == player.get('nationality')]
        # Mononyms/aliases are accepted only when club history confirms identity.
        strong = overlap > 0 or (token_count >= 2 and len(exact_candidates) == 1)
        if strong:
            curated_to_pid[index] = chosen
            matched_profile_ids.add(chosen)

    selected_ids: list[int] = []
    seen = set(matched_profile_ids)
    selected_ids.extend(matched_profile_ids)
    for score,pid in scores:
        if pid in seen: continue
        selected_ids.append(pid); seen.add(pid)
        if len(selected_ids) >= TARGET_COUNT - sum(1 for i in range(len(curated)) if i not in curated_to_pid): break

    selected_set = set(selected_ids)
    profile_by_id = profiles.set_index('player_id')
    selected_display_counts = Counter(normalize(profile_by_id.loc[pid].display_name) for pid in selected_ids)
    curated_display_norms = {normalize(player['name']) for player in curated}

    def make_generated(pid: int) -> dict:
        row = profile_by_id.loc[pid]
        short_name = str(row.display_name).strip()
        home = '' if pd.isna(row.name_in_home_country) else str(row.name_in_home_country).strip()
        short_norm = normalize(short_name)
        home_is_useful = bool(home and normalize(home) != short_norm and len(home) <= 80 and len(normalize(home).split()) >= 2)
        # Expand exact duplicate/ambiguous display names to the player's full legal name.
        name = home if home_is_useful and (selected_display_counts[short_norm] > 1 or short_norm in curated_display_norms) else short_name
        positions = position_overrides.get(str(pid), POSITION_MAP.get(row.position, ['MC']))
        country = national_country_map.get(pid) or row.base_country
        clubs_counter = club_apps.get(pid, Counter()).copy()
        clubs = [club_name for club_name, _ in clubs_counter.most_common(12)]
        seen_clubs = {normalize(club_name) for club_name in clubs}
        for transfer_club in transfer_clubs.get(pid, []):
            key = normalize(transfer_club)
            if key and key not in seen_clubs:
                clubs.append(transfer_club)
                seen_clubs.add(key)
            if len(clubs) >= 15:
                break
        if not clubs:
            current = clean_club(row.current_club_name)
            if current: clubs.append(current)
        leagues = sorted(leagues_by_player.get(pid,set()))
        caps = caps_map.get(pid,0)
        caps_tier = '100_PLUS' if caps >= 100 else ('50_PLUS' if caps >= 50 else 'UNDER_50')
        honours = []
        if pid in world_cup_winners: honours.append('world_cup')
        if pid in champions_players: honours.append('champions')
        if pid in libertadores_players: honours.append('libertadores')
        if pid in ballon_players: honours.append('ballon_dor')
        top = set(top_scorer.get(pid,set()))
        if pid in wc_top: top.add('Mundial')
        mvp = {'Mundial'} if pid in wc_mvp else set()
        birth_year = int(row.birth_year) if not pd.isna(row.birth_year) else None
        actual_clubs = {normalize(c) for c in clubs_counter if c}
        retired_or_old = str(row.current_club_name) == 'Retired' or not pd.isna(row.date_of_death) or (birth_year is not None and birth_year <= 1988)
        one_club_checked = bool(birth_year is not None and birth_year >= 1980 and retired_or_old and player_total_apps[pid] >= 150)
        one_club = bool(one_club_checked and len(actual_clubs) == 1)
        aliases = []
        if short_name and normalize(short_name) != normalize(name): aliases.append(short_name)
        if home and normalize(home) != normalize(name) and len(home) <= 80: aliases.append(home)
        # Useful unaccented spelling without adding ambiguous surnames; the search engine already handles surname matching.
        ascii_name = unicodedata.normalize('NFKD',name).encode('ascii','ignore').decode('ascii')
        if ascii_name and ascii_name != name: aliases.append(ascii_name)
        aliases = list(dict.fromkeys(a for a in aliases if a)) or [name]
        modern_cl = birth_year is not None and birth_year >= 1975
        modern_cli = birth_year is not None and birth_year >= 1970
        verification = {
            'caps': True,
            'leagues': True,
            'worldCup': pid in wc_participants or pid in world_cup_winners,
            'champions': modern_cl or pid in champions_players,
            'libertadores': modern_cli or pid in libertadores_players,
            'euro': False,
            'copaAmerica': False,
            'afcon': False,
            'ballonDor': True,
            'clubWorldChampion': modern_cli or pid in club_world_players,
            'leagueTitles': modern_cl or bool(league_titles.get(pid)),
            'captainClub': False,
            'captainNational': False,
            'topScorerIn': [t for t in ['Mundial','Champions League','Copa Libertadores'] if (t == 'Mundial' or (t == 'Champions League' and modern_cl) or (t == 'Copa Libertadores' and modern_cli))],
            'worldCupFinalGoals': True,
            'tournamentMvpIn': ['Mundial'],
            'oneClubMan': one_club_checked,
        }
        return {
            'id': f'tm-{pid}',
            'transfermarktId': pid,
            'name': name,
            'aliases': aliases,
            'nationality': country,
            'region': region_for(country),
            'positions': positions,
            'clubs': clubs,
            'leagues': leagues,
            'honours': honours,
            'international': caps > 0,
            'capsTier': caps_tier,
            'captainClub': False,
            'captainNational': False,
            'clubWorldChampion': pid in club_world_players,
            'leagueChampionCountries': sorted(league_titles.get(pid,set())),
            'topScorerIn': sorted(top),
            'worldCupFinalGoals': int(wc_final_goals.get(pid,0)),
            'tournamentMvpIn': sorted(mvp),
            'oneClubMan': one_club,
            'dataStatus': 'advanced',
            'lastReviewed': TODAY,
            'verification': verification,
        }

    generated_by_pid = {pid:make_generated(pid) for pid in selected_ids}
    result = []
    used_pids = set()

    for index, old in enumerate(curated):
        player = dict(old)
        matched_pid = curated_to_pid.get(index)
        if matched_pid is not None:
            used_pids.add(matched_pid)
            player['transfermarktId'] = matched_pid
            override = position_overrides.get(str(matched_pid))
            if override:
                player['positions'] = override
        player['dataStatus'] = 'reviewed'
        player['lastReviewed'] = TODAY
        player['verification'] = verification_all()
        result.append(player)

    for pid in selected_ids:
        if pid not in used_pids:
            result.append(generated_by_pid[pid])

    # De-duplicate normalized display names only when they are the same person ID; namesakes remain and search reports ambiguity.
    # Fill exact target count from score ranking if unmatched curated reduced the total.
    if len(result) < TARGET_COUNT:
        for _,pid in scores:
            if pid in selected_set or pid in used_pids: continue
            result.append(make_generated(pid)); selected_set.add(pid)
            if len(result) >= TARGET_COUNT: break
    result = result[:TARGET_COUNT]

    # Stable order: reviewed first, then by relevance score/name.
    curated_ids = {p['id'] for p in curated}
    result.sort(key=lambda p: (0 if p['id'] in curated_ids else 1, -base_score.get(p.get('transfermarktId',-1),0), normalize(p['name'])))

    OUTPUT.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf-8')

    stats = {
        'players': len(result),
        'reviewed': sum(p['dataStatus']=='reviewed' for p in result),
        'advanced': sum(p['dataStatus']=='advanced' for p in result),
        'with_transfermarkt_id': sum('transfermarktId' in p for p in result),
        'champions_winners': sum('champions' in p['honours'] for p in result),
        'libertadores_winners': sum('libertadores' in p['honours'] for p in result),
        'world_cup_winners': sum('world_cup' in p['honours'] for p in result),
        'caps_50_plus': sum(p['capsTier'] in ('50_PLUS','100_PLUS') for p in result),
        'caps_100_plus': sum(p['capsTier']=='100_PLUS' for p in result),
        'one_club_men': sum(p['oneClubMan'] for p in result),
        'file_mb': round(OUTPUT.stat().st_size/1024/1024,2),
    }
    (ROOT/'reports').mkdir(exist_ok=True)
    (ROOT/'reports'/'DATABASE-STATS.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps(stats,ensure_ascii=False,indent=2))

if __name__ == '__main__':
    main()
