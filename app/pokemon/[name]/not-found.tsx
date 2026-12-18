import Link from "next/link";

export default function NotFound() {
  return (
    <main className="p-6 text-center">
      <h1 className="mb-2 text-3xl font-bold">Pokémon not found</h1>
      <p className="mb-6 opacity-70">That Pokémon doesn&apos;t exist in the Pokédex.</p>
      <Link href="/" className="underline">
        ← Back to the Pokédex
      </Link>
    </main>
  );
};
