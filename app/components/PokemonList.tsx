"use client"

import { useEffect, useRef, useState } from "react";
import PokemonCard from "../components/PokemonCard";
import { searchPokemonAction } from "../actions";
import type { PokemonSummary } from "../lib/pokeapi";
import {
  EMPTY_FILTERS,
  POKEMON_TYPES,
  parseDexRange,
  type PokemonFilters,
} from "../lib/filters";

const LABEL = "text-xs font-semibold uppercase tracking-wider text-ink/60";
const INPUT =
  "bg-ink/5 px-3 py-2 text-sm text-ink transition-shadow placeholder:text-ink/40 focus:outline-none focus:shadow-[inset_0_-2px_0_var(--accent)]";

export default function PokemonList({
  initialPokemon,
  initialTotal,
  initialHasMore,
}: {
  initialPokemon: PokemonSummary[]
  initialTotal: number
  initialHasMore: boolean
}) {
  const [filters, setFilters] = useState<PokemonFilters>(EMPTY_FILTERS);
  const [pokemon, setPokemon] = useState(initialPokemon);
  const [total, setTotal] = useState(initialTotal);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(1);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Used to ignore answers of outdated requests (e.g. the user kept typing).
  const requestId = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const hasActiveFilters =
    filters.name !== "" || filters.types.length > 0 || filters.dex !== "";
  const dexInvalid = filters.dex.trim() !== "" && parseDexRange(filters.dex) === null;

  async function runSearch(next: PokemonFilters) {
    const id = ++requestId.current;
    setHasError(false);
    try {
      const result = await searchPokemonAction(next, 1);
      if (id !== requestId.current) return;
      setPokemon(result.pokemon);
      setTotal(result.total);
      setHasMore(result.hasMore);
      setPage(1);
    } catch {
      if (id === requestId.current) setHasError(true);
    } finally {
      if (id === requestId.current) setIsSearching(false);
    }
  }

  // Updates the inputs right away, runs the search after `delay` ms.
  function updateFilters(patch: Partial<PokemonFilters>, delay = 300) {
    const next = { ...filters, ...patch };
    setFilters(next);
    setIsSearching(true);

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => runSearch(next), delay);
  }

  function toggleType(type: string) {
    const types = filters.types.includes(type)
      ? filters.types.filter((t) => t !== type)
      : [...filters.types, type];
    updateFilters({ types }, 0);
  }

  async function handleLoadMore() {
    const id = requestId.current;
    setIsLoadingMore(true);
    setHasError(false);
    try {
      const next = await searchPokemonAction(filters, page + 1);
      if (id !== requestId.current) return;
      setPokemon((prev) => [...prev, ...next.pokemon]);
      setHasMore(next.hasMore);
      setPage((p) => p + 1);
    } catch {
      setHasError(true);
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <>
      <section className="mb-8 space-y-5 bg-surface p-4 sm:p-6" aria-label="Filters">
        <div className="flex flex-wrap gap-4">
          <label className={`flex flex-col gap-1.5 ${LABEL}`}>
            Name
            <input
              type="search"
              value={filters.name}
              onChange={(e) => updateFilters({ name: e.target.value })}
              placeholder="e.g. char"
              className={`${INPUT} font-normal normal-case tracking-normal`}
            />
          </label>

          <label className={`flex flex-col gap-1.5 ${LABEL}`}>
            Dex number
            <input
              type="text"
              value={filters.dex}
              onChange={(e) => updateFilters({ dex: e.target.value })}
              placeholder="25 or 1-151"
              aria-invalid={dexInvalid}
              className={`${INPUT} font-normal normal-case tracking-normal ${
                dexInvalid ? "shadow-[inset_0_-2px_0_var(--accent)]" : ""
              }`}
            />
            {dexInvalid && (
              <span className="text-xs font-normal normal-case tracking-normal text-accent">
                Use a number (25) or a range (1-151)
              </span>
            )}
          </label>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Types">
          {POKEMON_TYPES.map((type) => {
            const active = filters.types.includes(type);
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                onClick={() => toggleType(type)}
                className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
                  active
                    ? "bg-accent text-white"
                    : "bg-ink/5 hover:bg-ink/10"
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-sm">
          <span className="text-ink/60" aria-live="polite">
            {isSearching ? "Searching..." : `${total} Pokémon`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => updateFilters(EMPTY_FILTERS, 0)}
              className="font-semibold text-accent transition-opacity hover:opacity-70"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {hasError && (
        <p className="mb-4 text-sm text-accent">
          Something went wrong while loading Pokémon. Please try again.
        </p>
      )}

      {pokemon.length === 0 && !isSearching ? (
        <p className="py-16 text-center text-ink/50">No Pokémon match these filters.</p>
      ) : (
        <div
          className={`grid grid-cols-2 gap-3 transition-opacity duration-200 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 ${
            isSearching ? "opacity-50" : ""
          }`}
        >
          {pokemon.map((p, i) => (
            <div
              key={p.id}
              className="animate-rise h-full"
              style={{ animationDelay: `${(i % 12) * 30}ms` }}
            >
              <PokemonCard pokemon={p} />
            </div>
          ))}
        </div>
      )}

      {hasMore && !isSearching && (
        <div className="mt-10 flex justify-center">
          <button
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="bg-accent px-10 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:brightness-90 disabled:opacity-50"
          >
            {isLoadingMore ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </>
  );
};
