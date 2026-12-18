import PokemonList from "./components/PokemonList";
import { getPage } from "./lib/pokeapi";

export default async function Page() {
  const { pokemon, totalPages } = await getPage(1);

  return (
    <main className="p-6">
      <h1 className="text-3xl font-bold mb-6">Pokédex</h1>
      <PokemonList initialPokemon={pokemon} totalPages={totalPages} />
    </main>
  );
};