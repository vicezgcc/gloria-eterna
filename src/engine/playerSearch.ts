import type { Player } from "../types";
import { normalizeText } from "./normalize";

interface PlayerIndex {
  names: Map<string, Player[]>;
  aliases: Map<string, Player[]>;
  automatic: Map<string, Player[]>;
}

const cache = new WeakMap<Player[], PlayerIndex>();

const add = (index: Map<string, Player[]>, key: string, player: Player) => {
  if (!key) return;
  const current = index.get(key) ?? [];
  current.push(player);
  index.set(key, current);
};

const buildIndex = (players: Player[]): PlayerIndex => {
  const names = new Map<string, Player[]>();
  const aliases = new Map<string, Player[]>();
  const automatic = new Map<string, Player[]>();

  for (const player of players) {
    const full = normalizeText(player.name);
    const parts = full.split(" ").filter(Boolean);
    const last = parts[parts.length - 1] ?? "";

    add(names, full, player);
    for (const alias of player.aliases) add(aliases, normalizeText(alias), player);
    add(automatic, last, player);
    if (parts.length > 1) add(automatic, `${parts[0]} ${last}`, player);
  }

  return { names, aliases, automatic };
};

const unique = (players: Player[]) =>
  Array.from(new Map(players.map((player) => [player.id, player])).values());

export const findPlayers = (players: Player[], query: string) => {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return [];

  let index = cache.get(players);
  if (!index) {
    index = buildIndex(players);
    cache.set(players, index);
  }

  // A full registered name always wins over aliases of namesakes.
  const exactNames = index.names.get(normalizedQuery) ?? [];
  if (exactNames.length > 0) return unique(exactNames);

  const aliasMatches = index.aliases.get(normalizedQuery) ?? [];
  if (aliasMatches.length > 0) return unique(aliasMatches);

  return unique(index.automatic.get(normalizedQuery) ?? []);
};
