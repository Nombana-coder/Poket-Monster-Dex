import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPokemonDetail } from "../../lib/pokemon-detail";
import TypeMatchups from "../../components/TypeMatchups";
import EvolutionChain from "../../components/EvolutionChain";

const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

const MAX_STAT = 255;

async function PokemonDetailView({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const pokemon = await getPokemonDetail(name.toLowerCase());

  if (!pokemon) notFound();

  const totalStats = pokemon.stats.reduce((sum, s) => sum + s.value, 0);

  return (
    <article className="mx-auto max-w-3xl">
      <header className="mb-6">
        <p className="text-sm opacity-60">
          #{pokemon.id.toString().padStart(3, "0")}
        </p>
        <h1 className="text-4xl font-bold capitalize">
          {pokemon.name.replace(/-/g, " ")}
        </h1>
        {pokemon.category && <p className="opacity-70">{pokemon.category}</p>}
        <div className="mt-3 flex gap-2">
          {pokemon.types.map((type) => (
            <span
              key={type}
              className="rounded-full border px-3 py-1 text-sm capitalize"
            >
              {type}
            </span>
          ))}
        </div>
      </header>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="flex items-center justify-center rounded-xl border p-4">
          {pokemon.artwork ? (
            <Image
              src={pokemon.artwork}
              alt={pokemon.name}
              width={400}
              height={400}
              priority
            />
          ) : (
            <p className="py-24 text-sm opacity-60">No image</p>
          )}
        </div>

        <div className="space-y-6">
          {pokemon.description && <p>{pokemon.description}</p>}

          <dl className="grid grid-cols-2 gap-4 rounded-xl border p-4">
            <div>
              <dt className="text-sm opacity-60">Height</dt>
              <dd className="font-semibold">{pokemon.height} m</dd>
            </div>
            <div>
              <dt className="text-sm opacity-60">Weight</dt>
              <dd className="font-semibold">{pokemon.weight} kg</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-sm opacity-60">Abilities</dt>
              <dd className="flex flex-wrap gap-2 pt-1">
                {pokemon.abilities.map((a) => (
                  <span
                    key={a.name}
                    className="rounded-full border px-3 py-1 text-sm capitalize"
                  >
                    {a.name.replace(/-/g, " ")}
                    {a.isHidden && <span className="opacity-60"> (hidden)</span>}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-8" aria-labelledby="stats-title">
        <h2 id="stats-title" className="mb-3 text-xl font-semibold">
          Base stats
        </h2>
        <ul className="space-y-2">
          {pokemon.stats.map((s) => (
            <li key={s.name} className="flex items-center gap-3 text-sm">
              <span className="w-20 shrink-0 opacity-70">
                {STAT_LABELS[s.name] ?? s.name}
              </span>
              <span className="w-10 shrink-0 text-right font-semibold">
                {s.value}
              </span>
              <div className="h-2 flex-1 rounded-full bg-gray-500/20">
                <div
                  className="h-2 rounded-full bg-blue-500"
                  style={{ width: `${Math.min(100, (s.value / MAX_STAT) * 100)}%` }}
                />
              </div>
            </li>
          ))}
          <li className="flex items-center gap-3 border-t pt-2 text-sm">
            <span className="w-20 shrink-0 opacity-70">Total</span>
            <span className="w-10 shrink-0 text-right font-semibold">
              {totalStats}
            </span>
          </li>
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="matchups-title">
        <h2 id="matchups-title" className="mb-3 text-xl font-semibold">
          Type matchups
        </h2>
        <Suspense fallback={<p className="text-sm opacity-60">Loading matchups...</p>}>
          <TypeMatchups types={pokemon.types} />
        </Suspense>
      </section>

      <section className="mt-8" aria-labelledby="evolution-title">
        <h2 id="evolution-title" className="mb-3 text-xl font-semibold">
          Evolutions
        </h2>
        {pokemon.evolutionChainId ? (
          <Suspense fallback={<p className="text-sm opacity-60">Loading evolutions...</p>}>
            <EvolutionChain
              chainId={pokemon.evolutionChainId}
              currentId={pokemon.id}
            />
          </Suspense>
        ) : (
          <p className="text-sm opacity-60">No evolution data available.</p>
        )}
      </section>
    </article>
  );
}

export default function Page({ params }: { params: Promise<{ name: string }> }) {
  return (
    <main className="p-6">
      <Link href="/" className="mb-6 inline-block text-sm underline">
        ← Back to the Pokédex
      </Link>
      {/* params is only known at request time, so it must be read inside Suspense */}
      <Suspense fallback={<p className="opacity-60">Loading Pokémon...</p>}>
        <PokemonDetailView params={params} />
      </Suspense>
    </main>
  );
};
