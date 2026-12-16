export type PokemonSummary = {
    id: number;
    name: string;
    types: string[];
    sprite: string;
};

export async function getPokemonList(limit = 20, offset = 0) {
    "use cache"

    const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`);
    const list = await res.json();
    const pokemon: PokemonSummary[] = await Promise.all(
        list.results.map(async (p: { name: string; url: string }) => {
            const res = await fetch(p.url);
            const data = await res.json();
            return {
                id: data.id,
                name: data.name,
                types: data.types.map((t: { type: { name: string } }) => t.type.name),
                sprite: data.sprites.other.home.front_default,
            };
        })
    );

    return pokemon;
}