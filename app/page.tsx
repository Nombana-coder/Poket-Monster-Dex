import PokemonList from "./components/PokemonList";
import { searchPokemon } from "./lib/pokeapi";
import { EMPTY_FILTERS } from "./lib/filters";

export default async function Page() {
  const { pokemon, total, hasMore } = await searchPokemon(EMPTY_FILTERS, 1);

  return (
    <main>
      <h1 className="sr-only">Pokédex</h1>
      <PokemonList
        initialPokemon={pokemon}
        initialTotal={total}
        initialHasMore={hasMore}
      />
    </main>
  );
};
