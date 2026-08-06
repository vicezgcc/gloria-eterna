import { BENCH_SLOTS } from "../data/formations";
import type { ConditionRarity, Formation, Player, Position } from "../types";
import { generateCondition } from "./conditions";

export interface RarityPlanSlot {
  id: string;
  position: Position | null;
  bench: boolean;
}

const shuffled = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);
const positionKey = (position: Position | null) => position ?? "BENCH";

export const allDraftSlots = (formation: Formation): RarityPlanSlot[] => [
  ...formation.slots.map((slot) => ({ id: slot.id, position: slot.position, bench: false })),
  ...Array.from({ length: BENCH_SLOTS }, (_, index) => ({ id: `bench-${index}`, position: null, bench: true })),
];

const eligibilityByPosition = (
  players: Player[],
  slots: RarityPlanSlot[],
  rarity: ConditionRarity,
) => {
  const emptyIds = new Set<string>();
  const cache = new Map<string, boolean>();
  for (const slot of slots) {
    const key = positionKey(slot.position);
    if (!cache.has(key)) {
      cache.set(key, Boolean(generateCondition(players, slot.position, emptyIds, undefined, false, rarity)));
    }
  }
  return cache;
};

export const createRarityPlan = (players: Player[], formation: Formation): Record<string, ConditionRarity> => {
  const slots = allDraftSlots(formation);
  const plan: Record<string, ConditionRarity> = {};

  const goldEligibility = eligibilityByPosition(players, slots, "ORO");
  const goldEligible = slots.filter((slot) => goldEligibility.get(positionKey(slot.position)));
  const gold = shuffled(goldEligible.filter((slot) => !slot.bench))[0] ?? shuffled(goldEligible)[0];
  if (gold) plan[gold.id] = "ORO";

  const silverEligibility = eligibilityByPosition(players, slots, "PLATA");
  const silverEligible = slots.filter((slot) => slot.id !== gold?.id && silverEligibility.get(positionKey(slot.position)));
  const starterSilver = shuffled(silverEligible.filter((slot) => !slot.bench));
  const benchSilver = shuffled(silverEligible.filter((slot) => slot.bench));
  for (const slot of [...starterSilver, ...benchSilver].slice(0, 3)) plan[slot.id] = "PLATA";

  return plan;
};
