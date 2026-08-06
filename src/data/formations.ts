import type { Formation, FormationSlot, Position } from "../types";

const slot = (id: string, position: Position, x: number, y: number): FormationSlot => ({ id, position, x, y });

const backFour = [
  slot("li", "LI", 18, 74),
  slot("dfc-1", "DFC", 40, 78),
  slot("dfc-2", "DFC", 60, 78),
  slot("ld", "LD", 82, 74),
];

export const formations: Formation[] = [
  {
    id: "433-balanced",
    name: "4-3-3 equilibrado",
    summary: "3 MC",
    slots: [
      slot("por", "POR", 50, 92), ...backFour,
      slot("mc-1", "MC", 30, 52), slot("mc-2", "MC", 50, 48), slot("mc-3", "MC", 70, 52),
      slot("ei", "EI", 20, 24), slot("dc", "DC", 50, 16), slot("ed", "ED", 80, 24),
    ],
  },
  {
    id: "433-attacking",
    name: "4-3-3 ofensivo",
    summary: "2 MC · 1 MCO",
    slots: [
      slot("por", "POR", 50, 92), ...backFour,
      slot("mc-1", "MC", 38, 56), slot("mc-2", "MC", 62, 56), slot("mco", "MCO", 50, 38),
      slot("ei", "EI", 20, 22), slot("dc", "DC", 50, 15), slot("ed", "ED", 80, 22),
    ],
  },
  {
    id: "433-defensive",
    name: "4-3-3 defensivo",
    summary: "2 MCD · 1 MC",
    slots: [
      slot("por", "POR", 50, 92), ...backFour,
      slot("mcd-1", "MCD", 38, 60), slot("mcd-2", "MCD", 62, 60), slot("mc", "MC", 50, 42),
      slot("ei", "EI", 20, 22), slot("dc", "DC", 50, 15), slot("ed", "ED", 80, 22),
    ],
  },
  {
    id: "442",
    name: "4-4-2 normal",
    summary: "MI · 2 MC · MD",
    slots: [
      slot("por", "POR", 50, 92), ...backFour,
      slot("mi", "MI", 18, 48), slot("mc-1", "MC", 40, 53), slot("mc-2", "MC", 60, 53), slot("md", "MD", 82, 48),
      slot("dc-1", "DC", 40, 17), slot("dc-2", "DC", 60, 17),
    ],
  },
  {
    id: "4231",
    name: "4-2-3-1",
    summary: "2 MCD · 1 MCO",
    slots: [
      slot("por", "POR", 50, 92), ...backFour,
      slot("mcd-1", "MCD", 40, 60), slot("mcd-2", "MCD", 60, 60),
      slot("mi", "MI", 20, 39), slot("mco", "MCO", 50, 36), slot("md", "MD", 80, 39),
      slot("dc", "DC", 50, 14),
    ],
  },
  {
    id: "4312",
    name: "4-3-1-2",
    summary: "3 MC · 1 MCO",
    slots: [
      slot("por", "POR", 50, 92), ...backFour,
      slot("mc-1", "MC", 30, 57), slot("mc-2", "MC", 50, 52), slot("mc-3", "MC", 70, 57),
      slot("mco", "MCO", 50, 34), slot("dc-1", "DC", 40, 15), slot("dc-2", "DC", 60, 15),
    ],
  },
  {
    id: "343",
    name: "3-4-3",
    summary: "MI · 2 MC · MD",
    slots: [
      slot("por", "POR", 50, 92),
      slot("dfc-1", "DFC", 28, 76), slot("dfc-2", "DFC", 50, 80), slot("dfc-3", "DFC", 72, 76),
      slot("mi", "MI", 18, 52), slot("mc-1", "MC", 40, 55), slot("mc-2", "MC", 60, 55), slot("md", "MD", 82, 52),
      slot("ei", "EI", 20, 22), slot("dc", "DC", 50, 15), slot("ed", "ED", 80, 22),
    ],
  },
  {
    id: "352",
    name: "3-5-2",
    summary: "2 CARRILEROS · 3 MC",
    slots: [
      slot("por", "POR", 50, 92),
      slot("dfc-1", "DFC", 28, 76), slot("dfc-2", "DFC", 50, 80), slot("dfc-3", "DFC", 72, 76),
      slot("mi", "MI", 15, 49), slot("mc-1", "MC", 34, 55), slot("mc-2", "MC", 50, 48), slot("mc-3", "MC", 66, 55), slot("md", "MD", 85, 49),
      slot("dc-1", "DC", 40, 17), slot("dc-2", "DC", 60, 17),
    ],
  },
  {
    id: "4222",
    name: "4-2-2-2",
    summary: "2 MCD · 2 MCO",
    slots: [
      slot("por", "POR", 50, 92), ...backFour,
      slot("mcd-1", "MCD", 40, 60), slot("mcd-2", "MCD", 60, 60),
      slot("mco-1", "MCO", 34, 37), slot("mco-2", "MCO", 66, 37),
      slot("dc-1", "DC", 40, 15), slot("dc-2", "DC", 60, 15),
    ],
  },
  {
    id: "532",
    name: "5-3-2",
    summary: "3 DFC · 3 MC",
    slots: [
      slot("por", "POR", 50, 92),
      slot("li", "LI", 12, 72), slot("dfc-1", "DFC", 32, 78), slot("dfc-2", "DFC", 50, 82), slot("dfc-3", "DFC", 68, 78), slot("ld", "LD", 88, 72),
      slot("mc-1", "MC", 30, 50), slot("mc-2", "MC", 50, 45), slot("mc-3", "MC", 70, 50),
      slot("dc-1", "DC", 40, 16), slot("dc-2", "DC", 60, 16),
    ],
  },
];

export const BENCH_SLOTS = 5;
