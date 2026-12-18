import { cacheLife } from "next/cache";
import { getPage, PokemonSummary } from "./lib/pokeapi";
import PokemonCard from "./components/PokemonCard";
import { PAGE_SIZE } from "./lib/pokeapi";
import { Suspense } from "react";
import Pagination from "./components/Pagination";

async function PokemonGrid(
  {
    searchParams,
  }: {
    searchParams: Promise<{page?: string}>
  }
)
{
  const { page } = await searchParams;
  const current = Math.max(1, Number(page) || 1);
  const { pokemon, totalPages } = await getPage(current);

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {pokemon.map((p) => (
          <PokemonCard key={p.id} pokemon={p} />
        ))}
      </div>

      <Pagination current={current} totalPages={totalPages} />
    </>
  )
}
export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
})
{
  return (
    <main>
      <h1 className="p-6">Pokédex</h1>
      <Suspense fallback={<p>Loading ...</p>}>
        <PokemonGrid searchParams={searchParams} />
      </Suspense>
    </main>
  );
};