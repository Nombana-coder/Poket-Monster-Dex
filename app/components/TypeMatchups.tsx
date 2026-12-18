import { getTypeMatchups } from "../lib/pokemon-detail";

export default async function TypeMatchups({ types }: { types: string[] }) {
  const matchups = await getTypeMatchups(types);

  // Weaknesses are highlighted in red, everything else stays neutral.
  const groups = [
    { label: "Takes 4× damage from", types: matchups.x4, weak: true },
    { label: "Takes 2× damage from", types: matchups.x2, weak: true },
    { label: "Takes ½× damage from", types: matchups.half, weak: false },
    { label: "Takes ¼× damage from", types: matchups.quarter, weak: false },
    { label: "Immune to (0×)", types: matchups.immune, weak: false },
  ].filter((g) => g.types.length > 0);

  if (groups.length === 0) {
    return <p className="text-sm text-ink/50">No special matchups.</p>;
  }

  return (
    <dl className="space-y-4">
      {groups.map((group) => (
        <div key={group.label}>
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink/50">
            {group.label}
          </dt>
          <dd className="flex flex-wrap gap-2 pt-2">
            {group.types.map((type) => (
              <span
                key={type}
                className={`px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
                  group.weak ? "bg-accent text-white" : "bg-ink/10"
                }`}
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
