"use server"

import { searchPokemon } from "./lib/pokeapi";
import { POKEMON_TYPES, type PokemonFilters } from "./lib/filters";

// Server Actions are public endpoints: never trust what the client sends.
export async function searchPokemonAction(filters: PokemonFilters, page: number) {
  const safeFilters: PokemonFilters = {
    name: String(filters?.name ?? "").slice(0, 50),
    types: (Array.isArray(filters?.types) ? filters.types : []).filter((t) =>
      POKEMON_TYPES.includes(t)
    ),
    dex: String(filters?.dex ?? "").slice(0, 20),
  };
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;

  return searchPokemon(safeFilters, safePage);
};
