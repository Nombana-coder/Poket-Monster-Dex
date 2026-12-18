export const PAGE_SIZE = 25;

export type PokemonSummary = {
    id: number;
    name: string;
    types: string[];
    sprite: string;
};

export async function getPage(page: number) {
    "use cache"

    const offset = (page - 1) * PAGE_SIZE;
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${PAGE_SIZE}&offset=${offset}`);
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

    return {pokemon, totalPages: Math.ceil(list.count / PAGE_SIZE)};
}