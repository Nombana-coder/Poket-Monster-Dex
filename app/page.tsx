import PokemonList from "./components/PokemonList";
import { searchPokemon } from "./lib/pokeapi";
import { EMPTY_FILTERS } from "./lib/filters";

export default async function Page() {
  const { pokemon, total, hasMore } = await searchPokemon(EMPTY_FILTERS, 1);

  return (
    <main className="p-6">
      <h1 className="text-3xl font-bold mb-6">Pokédex</h1>
      <PokemonList
        initialPokemon={pokemon}
        initialTotal={total}
        initialHasMore={hasMore}
      />
    </main>
  );
};
