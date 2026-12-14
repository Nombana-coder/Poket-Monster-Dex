import { cacheLife } from "next/cache"

export default async function Page() {
  "use cache"
  
  const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=20")
  const data = await res.json()

  return (
    <main>
      <h1>Pokédex</h1>
      <ul>
        {data.results.map((p: { name: string }) => (
          <li key={p.name}>{p.name}</li>
        ))}
      </ul>
    </main>
  )
}