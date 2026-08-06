import type { Player, Position } from "../types";

/**
 * El modo normal exige que la posición figure explícitamente en la ficha.
 * El modo híbrido amplía el puesto a la familia táctica que lo contiene.
 * Las familias son simétricas: si dos posiciones comparten familia, la
 * compatibilidad funciona en ambos sentidos.
 */
const HYBRID_GROUPS: readonly (readonly Position[])[] = [
  ["POR"],
  ["DFC", "MCD"],
  ["LD", "MD", "ED"],
  ["LI", "MI", "EI"],
  ["MCD", "MC", "MCO", "MD", "MI"],
  ["MCO", "ED", "EI", "SD", "DC"],
] as const;

export const hybridAcceptedPositions = (position: Position): Position[] => {
  const accepted = new Set<Position>([position]);
  for (const group of HYBRID_GROUPS) {
    if (group.includes(position)) group.forEach((item) => accepted.add(item));
  }
  return [...accepted];
};

export const playerFitsPosition = (player: Player, position: Position, hybrid = false) => {
  if (player.positions.includes(position)) return true;
  if (!hybrid) return false;
  const accepted = new Set(hybridAcceptedPositions(position));
  return player.positions.some((playerPosition) => accepted.has(playerPosition));
};

export const cleanPlayerPositions = (positions: Position[]): Position[] => [...new Set(positions)];
