export const POKEMON_TYPES: readonly string[] = [
    "normal", "fire", "water", "electric", "grass", "ice",
    "fighting", "poison", "ground", "flying", "psychic", "bug",
    "rock", "ghost", "dragon", "dark", "steel", "fairy",
];

export type PokemonFilters = {
    name: string;
    types: string[];
    dex: string;
};

export const EMPTY_FILTERS: PokemonFilters = { name: "", types: [], dex: "" };

export type DexRange = { min?: number; max?: number };

export function parseDexRange(input: string): DexRange | null {
    const match = input.trim().match(/^(\d+)?\s*(?:[-–]\s*(\d+)?)?$/);
    if (!match) return null;

    const hasDash = /[-–]/.test(input);
    const first = match[1] !== undefined ? Number(match[1]) : undefined;
    const second = match[2] !== undefined ? Number(match[2]) : undefined;

    if (first === undefined && second === undefined) return null;

    let min = first;
    let max = hasDash ? second : first;

    if (min !== undefined && max !== undefined && min > max) {
        [min, max] = [max, min];
    }

    return { min, max };
}
