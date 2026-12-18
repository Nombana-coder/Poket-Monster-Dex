import Link from "next/link";

export default function NotFound() {
  return (
    <main className="animate-rise py-24 text-center">
      <p className="text-6xl font-bold text-accent">404</p>
      <h1 className="mt-2 text-2xl font-bold">Pokémon not found</h1>
      <p className="mt-2 text-ink/60">That Pokémon doesn&apos;t exist in the Pokédex.</p>
      <Link
        href="/"
        className="mt-8 inline-block bg-accent px-8 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:brightness-90"
      >
        Back to the Pokédex
      </Link>
    </main>
  );
};
