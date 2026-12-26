import Link from "next/link";
import { games } from "@/lib/games";

export default function Home() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Games</h1>
      <p className="mt-3 text-muted">
        Puzzles I find interesting and couldn&apos;t find a good place to play online.
      </p>

      <ul className="mt-8 space-y-4">
        {games.map((game) => (
          <li key={game.slug}>
            <Link
              href={game.href ?? `/${game.slug}`}
              className="block rounded-lg border border-border p-5 hover:border-accent"
            >
              <h2 className="text-lg font-semibold">{game.title}</h2>
              <p className="mt-1 text-muted">{game.blurb}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
