import { POKEMON_TYPES } from "./filters";

const API = "https://pokeapi.co/api/v2";

export type PokemonDetail = {
    id: number;
    name: string;
    category: string | null;
    description: string | null;
    artwork: string | null;
    types: string[];
    height: number;
    weight: number;
    abilities: { name: string; isHidden: boolean }[];
    stats: { name: string; value: number }[];
    evolutionChainId: number | null;
};

function idFromUrl(url: string): number {
    return Number(url.split("/").filter(Boolean).pop());
}

function titleCase(s: string): string {
    return s
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
}

export async function getPokemonDetail(name: string): Promise<PokemonDetail | null> {
    "use cache"

    const res = await fetch(`${API}/pokemon/${encodeURIComponent(name)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`PokeAPI error ${res.status}`);
    const data = await res.json();

    let category: string | null = null;
    let description: string | null = null;
    let evolutionChainId: number | null = null;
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
            const latest = entries[entries.length - 1];
            description = latest
                ? latest.flavor_text.replace(/[\n\f\r\u00ad]/g, " ").replace(/\s+/g, " ")
                : null;

            evolutionChainId = species.evolution_chain?.url
                ? idFromUrl(species.evolution_chain.url)
                : null;
        }
    } catch {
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
        height: data.height / 10,
        weight: data.weight / 10,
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
        evolutionChainId,
    };
}

export type TypeMatchups = {
    x4: string[];
    x2: string[];
    half: string[];
    quarter: string[];
    immune: string[];
};

async function getTypeRelations(type: string) {
    "use cache"

    const res = await fetch(`${API}/type/${encodeURIComponent(type)}`);
    if (!res.ok) throw new Error(`PokeAPI error ${res.status}`);
    const data = await res.json();
    const names = (list: { name: string }[]) => list.map((t) => t.name);

    return {
        doubleFrom: names(data.damage_relations.double_damage_from) as string[],
        halfFrom: names(data.damage_relations.half_damage_from) as string[],
        noFrom: names(data.damage_relations.no_damage_from) as string[],
    };
}

export async function getTypeMatchups(types: string[]): Promise<TypeMatchups> {
    const relations = await Promise.all(types.map(getTypeRelations));
    const result: TypeMatchups = { x4: [], x2: [], half: [], quarter: [], immune: [] };

    for (const attacker of POKEMON_TYPES) {
        let multiplier = 1;
        for (const rel of relations) {
            if (rel.noFrom.includes(attacker)) multiplier *= 0;
            else if (rel.doubleFrom.includes(attacker)) multiplier *= 2;
            else if (rel.halfFrom.includes(attacker)) multiplier *= 0.5;
        }

        if (multiplier === 0) result.immune.push(attacker);
        else if (multiplier === 4) result.x4.push(attacker);
        else if (multiplier === 2) result.x2.push(attacker);
        else if (multiplier === 0.5) result.half.push(attacker);
        else if (multiplier === 0.25) result.quarter.push(attacker);
    }

    return result;
}

export type EvolutionNode = {
    id: number;
    name: string;
    condition: string;
    children: EvolutionNode[];
};

type ApiNamed = { name: string } | null;

type ApiEvolutionDetail = {
    trigger: ApiNamed;
    min_level: number | null;
    item: ApiNamed;
    held_item: ApiNamed;
    known_move: ApiNamed;
    known_move_type: ApiNamed;
    min_happiness: number | null;
    min_affection: number | null;
    min_beauty: number | null;
    time_of_day: string;
    location: ApiNamed;
    gender: number | null;
    needs_overworld_rain: boolean;
    party_species: ApiNamed;
    party_type: ApiNamed;
    trade_species: ApiNamed;
    turn_upside_down: boolean;
    relative_physical_stats: number | null;
};

type ApiChainLink = {
    species: { name: string; url: string };
    evolution_details: ApiEvolutionDetail[];
    evolves_to: ApiChainLink[];
};

function describeEvolution(d: ApiEvolutionDetail): string {
    let main: string;
    switch (d.trigger?.name) {
        case "level-up":
            main = d.min_level ? `Level ${d.min_level}` : "Level up";
            break;
        case "trade":
            main = "Trade";
            break;
        case "use-item":
            main = d.item ? `Use ${titleCase(d.item.name)}` : "Use an item";
            break;
        default:
            main = d.trigger ? titleCase(d.trigger.name) : "";
    }

    const extras: string[] = [];
    if (d.held_item) extras.push(`holding ${titleCase(d.held_item.name)}`);
    if (d.known_move) extras.push(`knowing ${titleCase(d.known_move.name)}`);
    if (d.known_move_type) extras.push(`knowing a ${titleCase(d.known_move_type.name)}-type move`);
    if (d.min_happiness) extras.push("with high friendship");
    if (d.min_affection) extras.push("with high affection");
    if (d.min_beauty) extras.push("with high beauty");
    if (d.time_of_day) extras.push(`during the ${d.time_of_day}`);
    if (d.location) extras.push(`at ${titleCase(d.location.name)}`);
    if (d.gender === 1) extras.push("if female");
    if (d.gender === 2) extras.push("if male");
    if (d.needs_overworld_rain) extras.push("while it rains");
    if (d.party_species) extras.push(`with ${titleCase(d.party_species.name)} in the party`);
    if (d.party_type) extras.push(`with a ${titleCase(d.party_type.name)}-type in the party`);
    if (d.trade_species) extras.push(`for ${titleCase(d.trade_species.name)}`);
    if (d.turn_upside_down) extras.push("holding the console upside down");
    if (d.relative_physical_stats === 1) extras.push("if Attack > Defense");
    if (d.relative_physical_stats === -1) extras.push("if Defense > Attack");
    if (d.relative_physical_stats === 0) extras.push("if Attack = Defense");

    return [main, ...extras].filter(Boolean).join(", ");
}

function buildNode(link: ApiChainLink): EvolutionNode {
    const conditions = Array.from(
        new Set(link.evolution_details.map(describeEvolution).filter(Boolean))
    );

    return {
        id: idFromUrl(link.species.url),
        name: link.species.name,
        condition: conditions.join(" or "),
        children: link.evolves_to.map(buildNode),
    };
}

export async function getEvolutionChain(chainId: number): Promise<EvolutionNode> {
    "use cache"

    const res = await fetch(`${API}/evolution-chain/${chainId}`);
    if (!res.ok) throw new Error(`PokeAPI error ${res.status}`);
    const data = await res.json();

    return buildNode(data.chain);
}
