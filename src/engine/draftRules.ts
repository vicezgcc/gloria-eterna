import type { ConditionRarity } from "../types";

export const effectiveRarityForSlot = (
  plannedRarity: ConditionRarity,
  goldLost: boolean,
): ConditionRarity => plannedRarity === "ORO" && goldLost ? "COMÚN" : plannedRarity;

export const replacementRarityAfterProtectedFailure = (
  currentRarity: ConditionRarity,
): ConditionRarity => currentRarity === "ORO" ? "COMÚN" : currentRarity;

export const consumesGoldenOpportunity = (currentRarity: ConditionRarity) => currentRarity === "ORO";

export const isConditionSlotLocked = (activeSlotId: string | null, hasCondition: boolean) => Boolean(activeSlotId && hasCondition);
