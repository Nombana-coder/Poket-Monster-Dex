"use server"

import { getPage } from "./lib/pokeapi";

export async function loadMorePokemon(page: number) {
  return getPage(page);
};