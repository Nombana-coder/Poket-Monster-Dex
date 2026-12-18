import Image from "next/image";
import Link from "next/link";
import { PokemonSummary } from "../lib/pokeapi";

export default function PokemonCard({ pokemon }: { pokemon: PokemonSummary }) {
    return (
        <Link
            href={`/pokemon/${pokemon.name}`}
            className="group flex h-full flex-col bg-surface transition-colors hover:bg-ink/5"
        >
            <div className="flex flex-1 flex-col p-4">
                <p className="text-xs font-semibold text-accent">
                    #{pokemon.id.toString().padStart(3, "0")}
                </p>
                {pokemon.sprite ? (
                    <Image
                        src={pokemon.sprite}
                        alt={pokemon.name}
                        width={160}
                        height={160}
                        className="mx-auto my-2 h-auto w-full max-w-36 transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="mx-auto my-2 flex aspect-square w-full max-w-36 items-center justify-center bg-ink/5 text-xs text-ink/50">
                        No image
                    </div>
                )}
                <h2 className="mt-auto text-base font-bold capitalize">{pokemon.name}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {pokemon.types.map((type) => (
                        <span
                            key={type}
                            className="bg-ink/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
                        >
                            {type}
                        </span>
                    ))}
                </div>
            </div>
            {/* Red bar that slides in on hover */}
            <span
                aria-hidden="true"
                className="block h-1 origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100"
            />
        </Link>
    );
};
