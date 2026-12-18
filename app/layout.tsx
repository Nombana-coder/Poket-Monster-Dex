import "./globals.css"
import Link from "next/link"

export const metadata = {
  title: "Pokédex",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="bg-accent text-white">
          <div className="mx-auto flex max-w-6xl items-center px-4 py-4">
            <Link
              href="/"
              className="text-xl font-bold tracking-tight transition-opacity hover:opacity-80"
            >
              Pokédex
            </Link>
          </div>
        </header>
        <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
      </body>
    </html>
  )
}
