import { cacheLife } from "next/cache";
import { getPokemonList, PokemonSummary } from "./lib/pokeapi";
import PokemonCard from "./components/PokemonCard";

export default async function Page() {
  const data = await getPokemonList(25, 0);

  return (
    <main>
      <h1 className="p-6">Pokédex</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-6">
        {data.map((pokemon: PokemonSummary) => (
          <PokemonCard key={pokemon.id} pokemon={pokemon} />
        ))}
      </div>
    </main>
  );
};