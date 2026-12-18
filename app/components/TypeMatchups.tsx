import { getTypeMatchups } from "../lib/pokemon-detail";

export default async function TypeMatchups({ types }: { types: string[] }) {
  const matchups = await getTypeMatchups(types);

  const groups = [
    { label: "Takes 4× damage from", types: matchups.x4 },
    { label: "Takes 2× damage from", types: matchups.x2 },
    { label: "Takes ½× damage from", types: matchups.half },
    { label: "Takes ¼× damage from", types: matchups.quarter },
    { label: "Immune to (0×)", types: matchups.immune },
  ].filter((g) => g.types.length > 0);

  if (groups.length === 0) {
    return <p className="text-sm opacity-60">No special matchups.</p>;
  }

  return (
    <dl className="space-y-3">
      {groups.map((group) => (
        <div key={group.label}>
          <dt className="text-sm opacity-60">{group.label}</dt>
          <dd className="flex flex-wrap gap-2 pt-1">
            {group.types.map((type) => (
              <span
                key={type}
                className="rounded-full border px-3 py-1 text-sm capitalize"
              >
                {type}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
};
