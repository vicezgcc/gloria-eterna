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

    // Un alias idéntico al nombre oficial no aporta información y puede crear
    // resultados duplicados si en el futuro se combinan índices de búsqueda.
    for (const alias of player.aliases) {
      const normalizedAlias = normalizeText(alias);
      if (normalizedAlias !== full) add(aliases, normalizedAlias, player);
    }

    add(automatic, last, player);
    if (parts.length > 1) add(automatic, `${parts[0]} ${last}`, player);
  }

  return { names, aliases, automatic };
};

const statusPriority: Record<Player["dataStatus"], number> = {
  reviewed: 3,
  advanced: 2,
  basic: 1,
};

const uniqueAndStable = (players: Player[]) =>
  Array.from(new Map(players.map((player) => [player.id, player])).values())
    .sort((a, b) =>
      statusPriority[b.dataStatus] - statusPriority[a.dataStatus]
      || b.rating - a.rating
      || a.name.localeCompare(b.name, "es")
      || a.id.localeCompare(b.id));

export const findPlayers = (players: Player[], query: string) => {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return [];

  let index = cache.get(players);
  if (!index) {
    index = buildIndex(players);
    cache.set(players, index);
  }

  // Prioridad absoluta: si el usuario escribe exactamente el nombre mostrado
  // en la ficha, nunca debe competir con los alias de otros futbolistas.
  const exactNames = uniqueAndStable(index.names.get(normalizedQuery) ?? []);
  if (exactNames.length > 0) return exactNames;

  const aliasMatches = uniqueAndStable(index.aliases.get(normalizedQuery) ?? []);
  if (aliasMatches.length > 0) return aliasMatches;

  return uniqueAndStable(index.automatic.get(normalizedQuery) ?? []);
};

export const playerChoiceLabel = (player: Player) => {
  const positions = player.positions.join("/");
  const club = player.currentClub ?? player.clubs[0];
  const details = [positions, player.nationality, club].filter(Boolean).join(" · ");
  return details ? `${player.name} (${details})` : player.name;
};

export const formatAmbiguousPlayerChoices = (players: Player[], limit = 4) => {
  const matches = uniqueAndStable(players);
  const visible = matches.slice(0, limit).map(playerChoiceLabel);
  const remaining = matches.length - visible.length;
  return remaining > 0 ? `${visible.join(" / ")} / +${remaining} opciones` : visible.join(" / ");
};
