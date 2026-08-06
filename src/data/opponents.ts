import type { CompetitionId, HistoricalOpponent, TournamentRoundId } from "../types";

const o = (
  id: string,
  name: string,
  season: string,
  rating: number,
  attack: number,
  midfield: number,
  defense: number,
  formation: string,
  competition: CompetitionId,
  wikiTitle: string,
  accent: string,
): HistoricalOpponent => ({ id, name, season, rating, attack, midfield, defense, formation, competition, wikiTitle, accent });

export const historicalOpponents: HistoricalOpponent[] = [
  o("once-caldas-2004", "Once Caldas", "2004", 81, 79, 81, 84, "4-4-2", "libertadores", "Once Caldas", "#ffffff"),
  o("ldu-2008", "LDU Quito", "2008", 82, 82, 83, 82, "4-2-3-1", "libertadores", "L.D.U. Quito", "#ffffff"),
  o("colo-colo-1991", "Colo-Colo", "1991", 83, 84, 83, 82, "4-3-3", "libertadores", "Colo-Colo", "#ffffff"),
  o("estudiantes-2009", "Estudiantes", "2009", 84, 83, 85, 85, "4-4-2", "libertadores", "Estudiantes de La Plata", "#e11d2e"),
  o("gremio-2017", "Grêmio", "2017", 85, 85, 86, 84, "4-2-3-1", "libertadores", "Grêmio FBPA", "#60a5fa"),
  o("inter-2006", "Internacional", "2006", 85, 85, 85, 86, "4-4-2", "libertadores", "Sport Club Internacional", "#ef4444"),
  o("nacional-1988", "Nacional", "1988", 86, 85, 87, 86, "4-3-1-2", "libertadores", "Club Nacional de Football", "#3b82f6"),
  o("penarol-1987", "Peñarol", "1987", 86, 86, 85, 87, "4-3-3", "libertadores", "Peñarol", "#facc15"),
  o("atletico-nacional-2016", "Atlético Nacional", "2016", 86, 87, 87, 85, "4-2-3-1", "libertadores", "Atlético Nacional", "#22c55e"),
  o("santos-2011", "Santos", "2011", 87, 90, 86, 83, "4-3-3", "libertadores", "Santos FC", "#ffffff"),
  o("river-2015", "River Plate", "2015", 87, 87, 88, 87, "4-3-1-2", "libertadores", "Club Atlético River Plate", "#ffffff"),
  o("palmeiras-2021", "Palmeiras", "2021", 87, 86, 88, 88, "4-2-3-1", "libertadores", "SE Palmeiras", "#16a34a"),
  o("sao-paulo-2005", "São Paulo", "2005", 88, 88, 88, 89, "3-5-2", "libertadores", "São Paulo FC", "#ffffff"),
  o("boca-2000", "Boca Juniors", "2000", 89, 88, 90, 89, "4-3-1-2", "libertadores", "Boca Juniors", "#1d4ed8"),
  o("flamengo-2019", "Flamengo", "2019", 90, 92, 90, 87, "4-2-3-1", "libertadores", "Clube de Regatas do Flamengo", "#ef4444"),
  o("river-1996", "River Plate", "1996", 90, 91, 91, 88, "4-3-1-2", "libertadores", "Club Atlético River Plate", "#ffffff"),

  o("porto-2004", "FC Porto", "2003-04", 82, 81, 84, 84, "4-4-2", "champions", "FC Porto", "#2563eb"),
  o("ajax-2019", "Ajax", "2018-19", 84, 87, 87, 82, "4-3-3", "champions", "AFC Ajax", "#ef4444"),
  o("dortmund-1997", "Borussia Dortmund", "1996-97", 85, 86, 85, 85, "3-5-2", "champions", "Borussia Dortmund", "#facc15"),
  o("chelsea-2012", "Chelsea", "2011-12", 86, 85, 86, 88, "4-2-3-1", "champions", "Chelsea F.C.", "#2563eb"),
  o("liverpool-2005", "Liverpool", "2004-05", 86, 85, 88, 86, "4-4-1-1", "champions", "Liverpool F.C.", "#dc2626"),
  o("inter-2010", "Inter", "2009-10", 88, 88, 89, 89, "4-2-3-1", "champions", "Inter Milan", "#1d4ed8"),
  o("liverpool-2019", "Liverpool", "2018-19", 89, 91, 89, 88, "4-3-3", "champions", "Liverpool F.C.", "#dc2626"),
  o("united-2008", "Manchester United", "2007-08", 90, 92, 90, 89, "4-4-2", "champions", "Manchester United F.C.", "#dc2626"),
  o("milan-2007", "AC Milan", "2006-07", 90, 90, 92, 90, "4-3-2-1", "champions", "AC Milan", "#ef4444"),
  o("psg-2025", "Paris Saint-Germain", "2024-25", 90, 92, 91, 88, "4-3-3", "champions", "Paris Saint-Germain F.C.", "#1e3a8a"),
  o("bayern-2013", "Bayern Múnich", "2012-13", 91, 92, 92, 90, "4-2-3-1", "champions", "FC Bayern Munich", "#dc2626"),
  o("real-2017", "Real Madrid", "2016-17", 92, 94, 92, 90, "4-3-3", "champions", "Real Madrid CF", "#ffffff"),
  o("barca-2011", "Barcelona", "2010-11", 93, 94, 95, 90, "4-3-3", "champions", "FC Barcelona", "#1d4ed8"),
  o("milan-1989", "AC Milan", "1988-89", 93, 93, 94, 93, "4-4-2", "champions", "AC Milan", "#ef4444"),
  o("real-2024", "Real Madrid", "2023-24", 91, 92, 92, 90, "4-3-1-2", "champions", "Real Madrid CF", "#ffffff"),
  o("bayern-2020", "Bayern Múnich", "2019-20", 92, 94, 92, 91, "4-2-3-1", "champions", "FC Bayern Munich", "#dc2626"),
];

const roundRange: Record<TournamentRoundId, [number, number]> = {
  octavos: [81, 86],
  cuartos: [85, 89],
  semifinal: [88, 92],
  final: [90, 94],
};

export function drawOpponent(competition: CompetitionId, round: TournamentRoundId, excluded = new Set<string>()): HistoricalOpponent {
  const [min, max] = roundRange[round];
  const available = historicalOpponents.filter((item) => item.competition === competition && !excluded.has(item.id));
  const preferred = available.filter((item) => item.rating >= min && item.rating <= max);
  const pool = preferred.length ? preferred : available;
  return pool[Math.floor(Math.random() * pool.length)];
}
