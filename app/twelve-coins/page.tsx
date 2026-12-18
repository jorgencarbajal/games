import type { Metadata } from "next";
import { getGame } from "@/lib/games";
import { TwelveCoins } from "@/components/twelve-coins/twelve-coins";

// The page itself is a Server Component and is prerendered at build time.
// Only <TwelveCoins /> runs in the browser.

const game = getGame("twelve-coins");

export const metadata: Metadata = {
  title: game.title,
  description: game.blurb,
};

export default function TwelveCoinsPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{game.title}</h1>
      <div className="mt-3 space-y-2 text-muted">
        <p>
          Twelve coins look identical, but one is counterfeit. It is either heavier or lighter than
          the others, and you don&apos;t know which.
        </p>
        <p>
          You have a balance scale and may use it <strong className="text-fg">three times</strong>.
          Each weighing tells you only which side goes down, or that the two sides balance. Find the
          counterfeit coin <em>and</em> say whether it is heavier or lighter.
        </p>
      </div>

      <div className="mt-10">
        <TwelveCoins />
      </div>
    </>
  );
}
