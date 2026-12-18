import { parseDexRange, type PokemonFilters } from "./filters";

export const PAGE_SIZE = 25;

const API = "https://pokeapi.co/api/v2";

// Ids above this are alternate forms (megas, regional forms...), not Pokédex entries.
const FIRST_FORM_ID = 10000;

export type PokemonSummary = {
    id: number;
    name: string;
    types: string[];
    sprite: string | null;
};

type IndexEntry = { id: number; name: string };

// "https://pokeapi.co/api/v2/pokemon/25/" -> 25
function idFromUrl(url: string): number {
    return Number(url.split("/").filter(Boolean).pop());
}

// One request for every name + id, so name and range filters need no per-Pokémon requests.
async function getPokemonIndex(): Promise<IndexEntry[]> {
    "use cache"

    const res = await fetch(`${API}/pokemon?limit=100000`);
    if (!res.ok) throw new Error(`PokeAPI error ${res.status}`);
    const data = await res.json();

    return data.results
        .map((p: { name: string; url: string }) => ({ id: idFromUrl(p.url), name: p.name }))
        .filter((p: IndexEntry) => p.id < FIRST_FORM_ID)
        .sort((a: IndexEntry, b: IndexEntry) => a.id - b.id);
}

// One request per type: the ids of every Pokémon having that type.
async function getIdsByType(type: string): Promise<number[]> {
    "use cache"

    const res = await fetch(`${API}/type/${type}`);
    if (!res.ok) throw new Error(`PokeAPI error ${res.status}`);
    const data = await res.json();

    return data.pokemon.map((entry: { pokemon: { url: string } }) =>
        idFromUrl(entry.pokemon.url)
    );
}

// Details for one Pokémon. Cached per id, so it is reused across every filter combination.
async function getPokemonSummary(id: number): Promise<PokemonSummary> {
    "use cache"

    const res = await fetch(`${API}/pokemon/${id}`);
    if (!res.ok) throw new Error(`PokeAPI error ${res.status}`);
    const data = await res.json();

    return {
        id: data.id,
        name: data.name,
        types: data.types.map((t: { type: { name: string } }) => t.type.name),
        sprite:
            data.sprites.other?.home?.front_default ??
            data.sprites.other?.["official-artwork"]?.front_default ??
            data.sprites.front_default ??
            null,
    };
}

export async function searchPokemon(filters: PokemonFilters, page: number) {
    const index = await getPokemonIndex();

    // PokeAPI names are lowercase with hyphens: "mr mime" must match "mr-mime".
    const query = filters.name.trim().toLowerCase().replace(/\s+/g, "-");
    const range = parseDexRange(filters.dex);

    let matches = index;

    if (query) {
        matches = matches.filter((p) => p.name.includes(query));
    }

    if (range) {
        matches = matches.filter(
            (p) =>
                (range.min === undefined || p.id >= range.min) &&
                (range.max === undefined || p.id <= range.max)
        );
    }

    if (filters.types.length > 0) {
        const idsPerType = await Promise.all(filters.types.map(getIdsByType));
        // Any selected type matches. For "must have ALL selected types", use:
        // matches = matches.filter((p) => idsPerType.every((ids) => ids.includes(p.id)));
        const allowed = new Set(idsPerType.flat());
        matches = matches.filter((p) => allowed.has(p.id));
    }

    const start = (page - 1) * PAGE_SIZE;
    const slice = matches.slice(start, start + PAGE_SIZE);
    const pokemon = await Promise.all(slice.map((p) => getPokemonSummary(p.id)));

    return {
        pokemon,
        total: matches.length,
        hasMore: start + PAGE_SIZE < matches.length,
    };
}
