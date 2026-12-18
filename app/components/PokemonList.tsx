"use client"

import { useState } from "react";
import PokemonCard from "../components/PokemonCard";
import { loadMorePokemon } from "../actions";
import type { PokemonSummary } from "../lib/pokeapi";

export default function PokemonList({
  initialPokemon,
  totalPages,
}: {
  initialPokemon: PokemonSummary[]
  totalPages: number
}) {
  const [pokemon, setPokemon] = useState(initialPokemon);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const hasMore = page < totalPages;

  async function handleLoadMore() {
    setIsLoading(true)
    try {
      const next = await loadMorePokemon(page + 1)
      setPokemon((prev) => [...prev, ...next.pokemon])
      setPage((p) => p + 1)
    } finally {
      setIsLoading(false)
    };
  };

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {pokemon.map((p) => (
          <PokemonCard key={p.id} pokemon={p} />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={handleLoadMore}
            disabled={isLoading}
            className="rounded-full border px-6 py-2 hover:shadow-lg transition disabled:opacity-50"
          >
            {isLoading ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </>
  );
};