#!/usr/bin/env python3
from __future__ import annotations
import json, math
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
PLAYERS = ROOT / 'src' / 'data' / 'players.json'
ANCHORS = ROOT / 'scripts' / 'rating-anchors.json'
BASELINE = ROOT / 'scripts' / 'rating-baseline-v4.9.1.json'
REPORTS = ROOT / 'reports'
REPORTS.mkdir(exist_ok=True)
REPORT = REPORTS / 'RATING-AUDIT-v4.10.json'
TODAY = '2026-08-06'

# Correcciones editoriales: nivel individual/jerarquía futbolística, no suma mecánica de trofeos.
# Activos: nivel general reciente. Retirados: pico/carrera representativa.
CORRECTIONS = {
# 98-96: cumbre histórica
'Lionel Messi':98,'Pelé':98,'Diego Maradona':98,'Cristiano Ronaldo':98,
'Ronaldo Nazário':97,'Johan Cruyff':97,'Franz Beckenbauer':97,'Zinedine Zidane':97,'Alfredo Di Stéfano':97,
'Ferenc Puskás':96,'Garrincha':96,'Paolo Maldini':96,'Xavi Hernández':96,'Andrés Iniesta':96,'Marco van Basten':96,
'Michel Platini':96,'Eusébio':96,'Lev Yashin':96,'Ronaldinho':96,
# 95-93: leyendas generacionales
'Luka Modrić':95,'Thierry Henry':95,'Franco Baresi':95,'Gerd Müller':95,'Gianluigi Buffon':95,'Iker Casillas':95,
'Manuel Neuer':95,'Lothar Matthäus':95,'Cafú':95,'Roberto Carlos':95,
'Sergio Ramos':94,'Sergio Busquets':94,'Kaká':94,'Rivaldo':94,'Romário':94,'Luís Figo':94,'Karim Benzema':94,
'Fabio Cannavaro':94,'Andrea Pirlo':94,'Alessandro Nesta':94,'Peter Schmeichel':94,'Bobby Charlton':95,'Bobby Moore':94,
'Gordon Banks':94,'Ruud Gullit':94,'Zico':95,'Rivellino':94,'José Nasazzi':94,'Obdulio Varela':94,
'Edwin van der Sar':93,'Francesco Totti':93,'Alessandro Del Piero':93,'Neymar':93,'Luis Suárez':93,
'Robert Lewandowski':93,'Andriy Shevchenko':93,'Carles Puyol':93,'Samuel Eto’o':93,'Toni Kroos':93,
'Frank Rijkaard':93,'Patrick Vieira':93,'Sepp Maier':93,'Stanley Matthews':93,'Sándor Kocsis':93,
'Nílton Santos':93,'Jairzinho':93,'Carlos Alberto Torres':93,
# 92-90: superestrellas / históricos de élite
'Zlatan Ibrahimović':92,'Kylian Mbappé':92,'Mohamed Salah':91,'Kevin De Bruyne':92,'Virgil van Dijk':92,
'Rodri':91,'Erling Haaland':91,'Vinícius Júnior':90,'Ousmane Dembélé':90,'Paolo Rossi':92,
'Raúl González':92,'Dani Alves':92,'Arjen Robben':92,'David Villa':91,'Didier Drogba':91,'Maicon':89,
'Clarence Seedorf':91,'Ángel Di María':90,'Javier Mascherano':90,'Thiago Silva':91,'Pepe':90,'Sadio Mané':90,
'Fernando Torres':89,'Gerard Piqué':91,'Lúcio':90,'Xabi Alonso':91,'Marcel Desailly':92,'Diego Forlán':90,
'David Beckham':91,'Bastian Schweinsteiger':91,'Cesc Fàbregas':91,'Pavel Nedved':92,'Michael Owen':91,
'Wayne Rooney':92,'Oliver Kahn':94,'David Silva':91,'Mesut Özil':90,'Juan Sebastián Verón':90,'Yaya Touré':91,
'Daniele De Rossi':89,'Rui Costa':91,'Robert Pirès':90,'Mauro Silva':90,'Didi':95,'Gilmar Silva Santos':93,
'Javier Zanetti':91,'Frank Lampard':90,'Steven Gerrard':91,'Paul Scholes':90,'John Terry':91,'Rio Ferdinand':90,
'Sergio Agüero':91,'Dennis Bergkamp':91,'Gabriel Batistuta':91,'Hugo Sánchez':91,'Sócrates':91,'Daniel Passarella':92,
'Mario Kempes':91,'Juan Román Riquelme':91,'Fernando Redondo':91,'Teófilo Cubillas':89,'Elías Figueroa':93,
'Óscar Ruggeri':90,'Enzo Francescoli':92,'Ricardo Bochini':92,'Alberto Spencer':92,'Teodoro Fernández':90,
'Hugo Sotil':88,'Leonel Sánchez':91,'Rafael Márquez':92,'Wesley Sneijder':91,'Didier Deschamps':91,
'Gary Lineker':90,'Ian Rush':91,'Denis Law':93,'Oleg Blokhin':92,'Abedi Pelé':91,'Graeme Souness':91,
'Dejan Savićević':91,'George Weah':92,'Alan Shearer':91,'Eric Cantona':90,'Kenny Dalglish':93,'Kevin Keegan':91,
'Raymond Kopa':92,'Just Fontaine':91,'Gunnar Nordahl':91,'Josef Bican':94,'Omar Sívori':92,'José Manuel Moreno':94,
'Adolfo Pedernera':93,'Amadeo Carrizo':92,'Ubaldo Fillol':92,'Héctor Scarone':93,'George Best':94,
'Roberto Baggio':92,'Nemanja Vidić':91,'N’Golo Kanté':91,'Thibaut Courtois':89,
# Activos destacados y casos solicitados
'Jude Bellingham':88,'Nicolás Otamendi':83,'Lamine Yamal':89,'Harry Kane':90,'Florian Wirtz':89,'Jamal Musiala':88,
'Cole Palmer':88,'Raphinha':89,'Khvicha Kvaratskhelia':87,'Heung-min Son':88,'Phil Foden':87,'Rodrygo':86,
'Michael Olise':87,'Omar Marmoush':86,'Bradley Barcola':85,'Serhou Guirassy':85,'Jonathan David':85,
'Bukayo Saka':88,'Lautaro Martínez':88,'Julián Alvarez':87,'Alexis Mac Allister':87,'Federico Valverde':88,
'Antoine Griezmann':88,'Bernardo Silva':88,'Bruno Fernandes':88,'Joshua Kimmich':88,'Rúben Dias':88,
'Achraf Hakimi':88,'Gianluigi Donnarumma':89,'Alessandro Bastoni':88,'Gabriel Magalhães':88,'William Saliba':88,
'Pedri':88,'Vitinha':88,'Martin Ødegaard':87,'Declan Rice':87,'Alexander Isak':87,'Viktor Gyökeres':87,
'Victor Osimhen':87,'Rafael Leão':86,'Luis Díaz':86,'Son Heung-min':88,'Trent Alexander-Arnold':87,
'Andrew Robertson':85,'Alphonso Davies':86,'Theo Hernández':86,'Cristian Romero':86,'Antonio Rüdiger':87,
'Lisandro Martínez':84,'John Stones':85,'Ederson Santana de Moraes':88,'Alisson Becker':89,
'Marc-André ter Stegen':88,'Jan Oblak':88,'Mike Maignan':87,'Diogo Costa':86,'Giorgi Mamardashvili':85,
'Marquinhos':88,'Marcos Aoás Corrêa':88,'Ronald Araújo':86,'Jules Koundé':87,'Joško Gvardiol':87,'Josko Gvardiol':87,'Nuno Mendes':87,
'Federico Dimarco':86,'Bremer':86,'Éder Militão':86,'Jonathan Tah':85,
'Emiliano Martínez':86,'Dani Carvajal':86,'João Cancelo':86,'Matthijs de Ligt':85,'Milan Škriniar':84,
'Christian Eriksen':86,'İlkay Gündoğan':87,'Frenkie de Jong':87,'Gavi':84,'Pau Cubarsí':85,'Nico Williams':86,
'Nicolò Barella':87,'Moisés Caicedo':86,'Bruno Guimarães':86,'Bruno Guimarães Rodrigues Moura':86,'Sandro Tonali':86,'Martín Zubimendi':85,
'João Neves':86,'Warren Zaïre-Emery':84,'Arda Güler':85,'Fermín López':84,'Alejandro Balde':84,
'Xavi Simons':85,'Benjamin Šeško':84,'Kenan Yıldız':84,'Leny Yoro':82,'Estêvão':84,'Jhon Durán':83,
'Désiré Doué':85,'Brahim Díaz':84,'Enzo Fernández':86,'Paulo Dybala':86,'Romelu Lukaku':86,'Roberto Firmino':85,
'Serge Gnabry':85,'Leroy Sané':85,'Pierre-Emerick Aubameyang':86,'Memphis Depay':84,'Christian Pulisic':85,
# Modernos retirados / consolidados
'Alexis Sánchez':89,'Edinson Cavani':87,'Eden Hazard':89,'Gareth Bale':90,'Radamel Falcao':88,'Marcelo':91,
'Keylor Navas':87,'Vincent Kompany':89,'Hugo Lloris':87,'Petr Čech':91,'Claude Makélélé':91,'Ashley Cole':90,
'Patrice Evra':87,'Jordi Alba':87,'Kyle Walker':85,'Gianluca Zambrotta':89,'Casemiro':89,'Raphaël Varane':88,
'Carlos Tevez':89,'James Rodríguez':88,'Olivier Giroud':86,'Sami Khedira':87,'Danilo Luiz da Silva':83,
'Benjamin Pavard':84,'Arturo Vidal':89,'David Luiz':86,'Dida':89,'Ivan Perišić':85,'Pedro Eliezer Rodríguez Ledesma':88,
'Xherdan Shaqiri':84,'Bixente Lizarazu':89,'Christian Karembeu':86,'Georginio Wijnaldum':84,'Jon Dahl Tomasson':86,
'Martín Cáceres':82,'Mateo Kovacic':86,'Roque Júnior':83,'Álvaro Arbeloa':82,'Christian Panucci':86,'Claudio Bravo':85,
'Edgar Davids':90,'Fabien Barthez':87,'Filippo Inzaghi':89,'Júlio César Soares de Espíndola':88,'Kingsley Coman':85,
'Laurent Blanc':90,'Lucas Hernández':84,'Lukas Podolski':85,'Nani':85,'Ricardo Carvalho':88,'Ricardo Quaresma':84,
'Alex Rodrigo Dias da Costa':84,'Chicharito':84,'Deco':90,'Diego Lugano':84,'Diego Ribas da Cunha':85,
'Esteban Cambiasso':89,'Gennaro Gattuso':88,'Henrik Larsson':88,'Jérôme Boateng':87,'Mario Mandžukić':86,
'Marko Arnautovic':81,'Mauricio Isla':82,'Maxwell':84,'Michael Essien':89,'Nicolas Anelka':87,'Philippe Coutinho':86,
'Roque Santa Cruz':83,'Róbson de Souza':87,'Thomas Vermaelen':83,'Víctor Valdés':87,'Walter Samuel':89,'Álvaro Morata':84,
'Andreas Christensen':84,'Benni McCarthy':84,'Blaise Matuidi':86,'Bojan Krkic':80,'Davor Suker':91,
'Fernando Morientes':87,'Ivan Rakitic':88,'Jaap Stam':91,'Marco Materazzi':86,'Ramires':85,'Thiago Motta':86,
'Youri Djorkaeff':88,'Zé Roberto':87,'Andrea Barzagli':88,'Edin Džeko':87,'Gabriel Heinze':84,'Javier Saviola':85,
'Mario Götze':85,'Miralem Pjanić':85,'Nwankwo Kanu':86,'Paul Pogba':87,'Thiago Alcántara':88,'Éric Abidal':87,
'Aldair':90,'Bruno Conti':90,'Carlos Gamarra':88,'Gonzalo Higuaín':88,'Gilberto Silva':88,'Jens Lehmann':87,
'Juan Mata':87,'Juninho Paulista':86,'Mats Hummels':88,'Mauro Camoranesi':86,'Rafael van der Vaart':86,
'Roy Keane':91,'Ryan Giggs':92,'Teddy Sheringham':87,'Wojciech Szczesny':86,'Éver Banega':85,
# Perú y Sudamérica: escala más consistente
'Claudio Pizarro':86,'Paolo Guerrero':86,'Jefferson Farfán':85,'Nolberto Solano':84,'Luis Advíncula':82,
'Yoshimar Yotún':81,'Pedro Gallese':82,'Renato Tapia':81,'Santiago Acasiete':80,'Carlos Zambrano':81,
'César Cueto':86,'Christian Cueva':81,'Héctor Chumpitaz':88,'Juan Carlos Oblitas':84,'Juan Manuel Vargas':82,
'José Luis Chilavert':88,'Carlos Valderrama':88,'Diego Godín':88,'Roberto Ayala':89,'Iván Zamorano':88,
'René Higuita':86,'Óscar Córdoba':86,'Freddy Rincón':86,'Faustino Asprilla':86,'Ariel Ortega':87,
'Marcelo Gallardo':87,'Álex Aguinaga':87,'Juan Pablo Sorín':86,'Diego Milito':88,'Jorge Campos':87,
'Ladislao Mazurkiewicz':90,'Carlos Caszely':88,'Agustín Delgado':84,'Park Ji-sung':86,'Cha Bum-kun':89,
'Mohamed Aboutrika':88,'Kalusha Bwalya':87,'Ali Daei':87,'Hidetoshi Nakata':86,'Roger Milla':89,
# Otros anclajes existentes útiles
'Leandro Paredes':83,'Rodrigo De Paul':85,'Ander Herrera':82,'Franco Armani':82,'Claudio Suárez':87,
'Patrick Kluivert':89,'Pep Guardiola':87,'Peter Shilton':90,'John Barnes':89,'Robbie Fowler':87,'Robert Prosinečki':88,
'Leonardo Nascimento de Araujo':89,'José Paulo Bezerra Maciel Júnior':84,'David Trezeguet':88,'Goran Pandev':84,
'Pepe Reina':85,'John Arne Riise':84,'Giovanni van Bronckhorst':87,'Javi Martínez':85,'Daley Blind':83,
'Seydou Keita':85,'Mikaël Silvestre':83,'Willy Sagnol':87,'Marco Asensio':83,'Raúl Jiménez':83,
'Jonny Evans':83,'Tiago Mendes':84,'Ángel Correa':84,'Edmílson':86,'Eidur Gudjohnsen':84,'Sulley Muntari':83,
'Rafinha':84,
}

players = json.loads(PLAYERS.read_text(encoding='utf-8'))
baseline = json.loads(BASELINE.read_text(encoding='utf-8'))
old_by_id = {p['id']: int(baseline.get(p['id'], p.get('rating',70))) for p in players}
by_name = {p['name']: p for p in players}

# Todo perfil revisado queda anclado; las correcciones editoriales prevalecen.
anchors = {p['name']: old_by_id[p['id']] for p in players if p.get('dataStatus') == 'reviewed'}
anchors.update(CORRECTIONS)

for p in players:
    old = old_by_id[p['id']]
    if p['name'] in anchors:
        new = anchors[p['name']]
        source = 'curated_general'
    else:
        # Compresión por tramos de la antigua fórmula: reduce el sesgo por títulos colectivos
        # sin hundir automáticamente a futbolistas consolidados de 84-89.
        if old <= 83:
            new = 70 + round((old - 70) * 0.64)
        elif old <= 87:
            new = old - 3
        elif old <= 90:
            new = old - 4
        else:
            new = old - 5
        # Ajustes individuales modestos; nunca convierten por sí solos a un jugador en estrella.
        if 'ballon_dor' in p.get('honours', []): new = max(new, 88)
        if p.get('tournamentMvpIn'): new += min(2, len(p['tournamentMvpIn']))
        if p.get('topScorerIn'): new += min(1, len(p['topScorerIn']))
        if p.get('currentSquad'): new += 1
        new = max(70, min(86, new))
        source = 'general_balance_v2'
    p['rating'] = int(new)
    p['ratingSource'] = source
    p['lastReviewed'] = TODAY if old != new or p['name'] in {'Jude Bellingham','Nicolás Otamendi'} else p.get('lastReviewed', TODAY)

# Sincroniza duplicados claros (mismo alias y carrera de clubes muy similar) para evitar dos medias del mismo futbolista.
import unicodedata, re

def norm(value: str) -> str:
    value = ''.join(c for c in unicodedata.normalize('NFD', value) if unicodedata.category(c) != 'Mn').lower()
    return re.sub(r'[^a-z0-9]+', ' ', value).strip()

alias_index = {}
for p in players:
    for value in [p['name'], *p.get('aliases', [])]:
        key = norm(value)
        if len(key) >= 5:
            alias_index.setdefault(key, []).append(p)

synced = set()
for group in alias_index.values():
    if len(group) < 2:
        continue
    for a in group:
        for b in group:
            if a['id'] == b['id']:
                continue
            ca, cb = set(map(norm, a.get('clubs', []))), set(map(norm, b.get('clubs', [])))
            overlap = len(ca & cb) / max(1, min(len(ca), len(cb)))
            if overlap < 0.55:
                continue
            preferred = a if a.get('ratingSource') == 'curated_general' else b if b.get('ratingSource') == 'curated_general' else None
            other = b if preferred is a else a if preferred is b else None
            if preferred and other and other['rating'] != preferred['rating']:
                other['rating'] = preferred['rating']
                other['ratingSource'] = 'duplicate_synced'
                synced.add(other['id'])

# Guardas innegociables solicitadas.
assert by_name['Jude Bellingham']['rating'] == 88
assert by_name['Nicolás Otamendi']['rating'] == 83

PLAYERS.write_text(json.dumps(players, ensure_ascii=False, separators=(',',':')), encoding='utf-8')
ANCHORS.write_text(json.dumps(dict(sorted(anchors.items())), ensure_ascii=False, indent=2), encoding='utf-8')
ratings=[p['rating'] for p in players]
changes=[{'id':p['id'],'name':p['name'],'before':old_by_id[p['id']],'after':p['rating'],'delta':p['rating']-old_by_id[p['id']]} for p in players if old_by_id[p['id']] != p['rating']]
report={
 'version':'4.10.0','players':len(players),'changed':len(changes),'unchanged':len(players)-len(changes),
 'minimum':min(ratings),'maximum':max(ratings),'average':round(sum(ratings)/len(ratings),2),
 'median':sorted(ratings)[len(ratings)//2], 'over82':sum(r>=82 for r in ratings),'over90':sum(r>=90 for r in ratings),
 'distribution':dict(sorted(Counter(ratings).items())),
 'regressions':{'Jude Bellingham':by_name['Jude Bellingham']['rating'],'Nicolás Otamendi':by_name['Nicolás Otamendi']['rating']},
 'largestDrops':sorted(changes,key=lambda x:x['delta'])[:40],
 'largestRises':sorted(changes,key=lambda x:x['delta'],reverse=True)[:40],
 'top100':[{'name':p['name'],'rating':p['rating']} for p in sorted(players,key=lambda x:(-x['rating'],x['name']))[:100]],
 'method':'Activos: nivel general reciente; retirados: pico/carrera. Títulos colectivos son secundarios; anclajes editoriales para figuras conocidas.'
}
REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({k:report[k] for k in ['players','changed','minimum','maximum','average','median','over82','over90','regressions']},ensure_ascii=False,indent=2))
