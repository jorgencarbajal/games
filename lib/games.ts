// The list of games shown on the home page. Adding a game = one entry here
// plus a folder under app/ whose name matches `slug`.

export type Game = {
  slug: string;
  title: string;
  /** One or two sentences for the home page card. */
  blurb: string;
};

export const games: Game[] = [
  {
    slug: "twelve-coins",
    title: "The twelve-coin puzzle",
    blurb:
      "Twelve coins, one counterfeit, and a balance scale you can use three times. Find the fake and say whether it's heavier or lighter.",
  },
];

export function getGame(slug: string): Game {
  const game = games.find((g) => g.slug === slug);
  if (!game) throw new Error(`No game with slug "${slug}" in lib/games.ts`);
  return game;
}
