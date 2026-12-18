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

// Highest possible base stat, used to size the bars.
const MAX_STAT = 255;

const SECTION_TITLE = "mb-3 text-xl font-bold";
const FALLBACK = "animate-pulse text-sm text-ink/50";

async function PokemonDetailView({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const pokemon = await getPokemonDetail(name.toLowerCase());

  if (!pokemon) notFound();

  const totalStats = pokemon.stats.reduce((sum, s) => sum + s.value, 0);

  return (
    <article className="animate-rise mx-auto max-w-3xl">
      <header className="mb-8">
        <p className="text-sm font-semibold text-accent">
          #{pokemon.id.toString().padStart(3, "0")}
        </p>
        <h1 className="text-4xl font-bold capitalize tracking-tight sm:text-5xl">
          {pokemon.name.replace(/-/g, " ")}
        </h1>
        {pokemon.category && <p className="mt-1 text-ink/60">{pokemon.category}</p>}
        <div className="mt-4 flex gap-2">
          {pokemon.types.map((type) => (
            <span
              key={type}
              className="bg-ink/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide"
            >
              {type}
            </span>
          ))}
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex items-center justify-center bg-surface p-6">
          {pokemon.artwork ? (
            <Image
              src={pokemon.artwork}
              alt={pokemon.name}
              width={400}
              height={400}
              priority
              className="h-auto w-full max-w-sm"
            />
          ) : (
            <p className="py-24 text-sm text-ink/50">No image</p>
          )}
        </div>

        <div className="space-y-4">
          {pokemon.description && (
            <p className="leading-relaxed text-ink/80">{pokemon.description}</p>
          )}

          <dl className="grid grid-cols-2 gap-5 bg-surface p-5">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink/50">
                Height
              </dt>
              <dd className="text-lg font-bold">{pokemon.height} m</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink/50">
                Weight
              </dt>
              <dd className="text-lg font-bold">{pokemon.weight} kg</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink/50">
                Abilities
              </dt>
              <dd className="flex flex-wrap gap-2 pt-2">
                {pokemon.abilities.map((a) => (
                  <span
                    key={a.name}
                    className="bg-ink/10 px-3 py-1 text-sm capitalize"
                  >
                    {a.name.replace(/-/g, " ")}
                    {a.isHidden && <span className="text-ink/50"> (hidden)</span>}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-10" aria-labelledby="stats-title">
        <h2 id="stats-title" className={SECTION_TITLE}>
          Base stats
        </h2>
        <ul className="space-y-3 bg-surface p-5">
          {pokemon.stats.map((s, i) => (
            <li key={s.name} className="flex items-center gap-3 text-sm">
              <span className="w-20 shrink-0 text-xs font-semibold uppercase tracking-wide text-ink/60">
                {STAT_LABELS[s.name] ?? s.name}
              </span>
              <span className="w-10 shrink-0 text-right font-bold">{s.value}</span>
              <div className="h-2 flex-1 bg-ink/10">
                <div
                  className="animate-grow h-2 bg-accent"
                  style={{
                    width: `${Math.min(100, (s.value / MAX_STAT) * 100)}%`,
                    animationDelay: `${i * 70}ms`,
                  }}
                />
              </div>
            </li>
          ))}
          <li className="flex items-center gap-3 border-t border-ink/10 pt-3 text-sm">
            <span className="w-20 shrink-0 text-xs font-semibold uppercase tracking-wide text-ink/60">
              Total
            </span>
            <span className="w-10 shrink-0 text-right font-bold">{totalStats}</span>
          </li>
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="matchups-title">
        <h2 id="matchups-title" className={SECTION_TITLE}>
          Type matchups
        </h2>
        <div className="bg-surface p-5">
          <Suspense fallback={<p className={FALLBACK}>Loading matchups...</p>}>
            <TypeMatchups types={pokemon.types} />
          </Suspense>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="evolution-title">
        <h2 id="evolution-title" className={SECTION_TITLE}>
          Evolutions
        </h2>
        <div className="bg-surface p-5">
          {pokemon.evolutionChainId ? (
            <Suspense fallback={<p className={FALLBACK}>Loading evolutions...</p>}>
              <EvolutionChain
                chainId={pokemon.evolutionChainId}
                currentId={pokemon.id}
              />
            </Suspense>
          ) : (
            <p className="text-sm text-ink/50">No evolution data available.</p>
          )}
        </div>
      </section>
    </article>
  );
}

export default function Page({ params }: { params: Promise<{ name: string }> }) {
  return (
    <main>
      <Link
        href="/"
        className="mb-6 inline-block text-sm font-semibold text-ink/60 transition-colors hover:text-accent"
      >
        ← Back to the Pokédex
      </Link>
      {/* params is only known at request time, so it must be read inside Suspense */}
      <Suspense fallback={<p className={FALLBACK}>Loading Pokémon...</p>}>
        <PokemonDetailView params={params} />
      </Suspense>
    </main>
  );
};
