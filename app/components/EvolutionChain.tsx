import Image from "next/image";
import Link from "next/link";
import { getEvolutionChain, type EvolutionNode } from "../lib/pokemon-detail";

const ARTWORK_URL =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";

function Stage({ node, currentId }: { node: EvolutionNode; currentId: number }) {
  const isCurrent = node.id === currentId;

  return (
    <Link
      href={`/pokemon/${node.id}`}
      className={`flex w-28 shrink-0 flex-col items-center rounded-xl border p-2 text-center transition hover:shadow-lg ${
        isCurrent ? "border-2 border-blue-500" : ""
      }`}
    >
      <Image
        src={`${ARTWORK_URL}/${node.id}.png`}
        alt={node.name}
        width={96}
        height={96}
      />
      <span className="text-xs opacity-60">
        #{node.id.toString().padStart(3, "0")}
      </span>
      <span className="text-sm font-semibold capitalize">
        {node.name.replace(/-/g, " ")}
      </span>
    </Link>
  );
}

function Branch({ node, currentId }: { node: EvolutionNode; currentId: number }) {
  return (
    <div className="flex items-center gap-3">
      <Stage node={node} currentId={currentId} />

      {node.children.length > 0 && (
        <div className="flex flex-col gap-3">
          {node.children.map((child) => (
            <div key={child.id} className="flex items-center gap-3">
              <div className="flex w-28 shrink-0 flex-col items-center text-center text-xs opacity-70">
                <span aria-hidden="true">→</span>
                <span>{child.condition || "Evolves"}</span>
              </div>
              <Branch node={child} currentId={currentId} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default async function EvolutionChain({
  chainId,
  currentId,
}: {
  chainId: number
  currentId: number
}) {
  const root = await getEvolutionChain(chainId);

  if (root.children.length === 0) {
    return <p className="text-sm opacity-60">This Pokémon does not evolve.</p>;
  }

  return (
    <div className="overflow-x-auto pb-2">
      <Branch node={root} currentId={currentId} />
    </div>
  );
};
