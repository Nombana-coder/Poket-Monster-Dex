const API = "https://pokeapi.co/api/v2";

export type PokemonDetail = {
    id: number;
    name: string;
    category: string | null;    // "Mouse Pokémon"
    description: string | null; // Pokédex entry
    artwork: string | null;
    types: string[];
    height: number;             // metres
    weight: number;             // kilograms
    abilities: { name: string; isHidden: boolean }[];
    stats: { name: string; value: number }[];
};

// Returns null when the Pokémon doesn't exist, so the page can show a 404.
export async function getPokemonDetail(name: string): Promise<PokemonDetail | null> {
    "use cache"

    const res = await fetch(`${API}/pokemon/${encodeURIComponent(name)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`PokeAPI error ${res.status}`);
    const data = await res.json();

    // Description and category live on the species endpoint, not on /pokemon.
    // If it fails, the page still works without them.
    let category: string | null = null;
    let description: string | null = null;
    try {
        const speciesRes = await fetch(data.species.url);
        if (speciesRes.ok) {
            const species = await speciesRes.json();

            category =
                species.genera.find(
                    (g: { language: { name: string } }) => g.language.name === "en"
                )?.genus ?? null;

            const entries = species.flavor_text_entries.filter(
                (e: { language: { name: string } }) => e.language.name === "en"
            );
            // The last entry comes from the most recent game.
            const latest = entries[entries.length - 1];
            // The raw text contains line breaks, form feeds and soft hyphens.
            description = latest
                ? latest.flavor_text.replace(/[\n\f\r\u00ad]/g, " ").replace(/\s+/g, " ")
                : null;
        }
    } catch {
        // keep category and description as null
    }

    return {
        id: data.id,
        name: data.name,
        category,
        description,
        artwork:
            data.sprites.other?.["official-artwork"]?.front_default ??
            data.sprites.other?.home?.front_default ??
            data.sprites.front_default ??
            null,
        types: data.types.map((t: { type: { name: string } }) => t.type.name),
        height: data.height / 10, // API gives decimetres
        weight: data.weight / 10, // API gives hectograms
        abilities: data.abilities.map(
            (a: { ability: { name: string }; is_hidden: boolean }) => ({
                name: a.ability.name,
                isHidden: a.is_hidden,
            })
        ),
        stats: data.stats.map((s: { stat: { name: string }; base_stat: number }) => ({
            name: s.stat.name,
            value: s.base_stat,
        })),
    };
}
