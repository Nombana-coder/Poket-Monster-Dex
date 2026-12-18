import Image from "next/image";
import Link from "next/link";
import { PokemonSummary } from "../lib/pokeapi";

export default function PokemonCard({ pokemon }: { pokemon: PokemonSummary }) {
    return (
        <Link 
            href = {`/pokemon/${pokemon.name}`}
            className="rounded-xl border p-4 hover:shadow-lg transition"
        >
            <p className="text-sm opacity-60">
                #{pokemon.id.toString().padStart(3, "0")}
            </p>
            {pokemon.sprite ? (
                <Image
                    src={pokemon.sprite}
                    alt={pokemon.name}
                    width={160}
                    height={160}
                />
            ) : (
                <div className="flex h-40 w-40 items-center justify-center text-xs opacity-60">
                    No image
                </div>
            )}
            <h2 className="text-lg font-semibold capitalize">{pokemon.name}</h2>
            <div className="flex gap-2 mt-2">
                {pokemon.types.map((type) => (
                    <span key={type} className="px-2 py-1 rounded-full text-xs">
                        {type}
                    </span>
                ))}
            </div>
        </Link>
    );
};
