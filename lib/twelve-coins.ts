// Game logic for the twelve-coin puzzle.
//
// The puzzle: twelve coins look identical, but one is counterfeit and is
// either heavier or lighter than the rest — you don't know which. Using a
// balance scale at most three times, find the counterfeit AND say whether it
// is heavier or lighter.
//
// Everything here is plain TypeScript with no React, so the rules can be read
// (and tested) without the UI around them.
//
// The central idea is the *suspect list*. A suspect is one possible answer,
// such as "coin 7, heavy". There are 24 at the start (12 coins x 2 weights).
// Each weighing has three possible outcomes, and every suspect predicts exactly
// one of them, so after a weighing we keep only the suspects that predicted
// what actually happened. 3 weighings x 3 outcomes = 27 >= 24, which is why
// three weighings can be enough — but only if every weighing splits the
// suspects evenly.

export const COIN_COUNT = 12;
export const MAX_WEIGHINGS = 3;

/** Coins are numbered 1 to 12, the way they are labelled on screen. */
export type Coin = number;
export type Weight = "heavy" | "light";
export type Suspect = { coin: Coin; weight: Weight };

export type Pan = "left" | "right";
export type Outcome = "left-down" | "right-down" | "balanced";

/**
 * normal  — the counterfeit is picked at random before the first weighing.
 * devious — nothing is picked up front. Each weighing gets whichever outcome
 *           leaves the most suspects alive, so a lucky guess never wins. The
 *           answers stay honest: some coin always fits every result shown.
 */
export type Mode = "normal" | "devious";

export type Weighing = { left: Coin[]; right: Coin[]; outcome: Outcome };

export const COINS: Coin[] = Array.from({ length: COIN_COUNT }, (_, i) => i + 1);

export function allSuspects(): Suspect[] {
  return COINS.flatMap((coin): Suspect[] => [
    { coin, weight: "heavy" },
    { coin, weight: "light" },
  ]);
}

export function sameSuspect(a: Suspect, b: Suspect): boolean {
  return a.coin === b.coin && a.weight === b.weight;
}

/** What the scale would do if `suspect` were the true answer. */
export function predictOutcome(suspect: Suspect, left: Coin[], right: Coin[]): Outcome {
  // A heavy coin pulls its own pan down; a light coin lets the other pan drop.
  if (left.includes(suspect.coin)) {
    return suspect.weight === "heavy" ? "left-down" : "right-down";
  }
  if (right.includes(suspect.coin)) {
    return suspect.weight === "heavy" ? "right-down" : "left-down";
  }
  // The counterfeit is off the scale, so both pans hold only genuine coins.
  return "balanced";
}

/** Keep only the suspects that would have produced `outcome`. */
export function narrowSuspects(
  suspects: Suspect[],
  left: Coin[],
  right: Coin[],
  outcome: Outcome,
): Suspect[] {
  return suspects.filter((s) => predictOutcome(s, left, right) === outcome);
}

/**
 * Devious mode's answer to a weighing: the outcome that keeps the most
 * suspects alive. Ties are broken at random so the same weighing does not
 * always get the same answer.
 */
export function deviousOutcome(suspects: Suspect[], left: Coin[], right: Coin[]): Outcome {
  const counts: Record<Outcome, number> = { "left-down": 0, "right-down": 0, balanced: 0 };
  for (const s of suspects) counts[predictOutcome(s, left, right)]++;

  const most = Math.max(...Object.values(counts));
  const tied = (Object.keys(counts) as Outcome[]).filter((o) => counts[o] === most);
  return pickRandom(tied);
}

/**
 * What the weighings so far have proven about one coin. Used for the optional
 * "show deductions" marks.
 */
export type CoinStatus = "unknown" | "maybe-heavy" | "maybe-light" | "genuine";

export function coinStatus(coin: Coin, suspects: Suspect[]): CoinStatus {
  const canBeHeavy = suspects.some((s) => s.coin === coin && s.weight === "heavy");
  const canBeLight = suspects.some((s) => s.coin === coin && s.weight === "light");
  if (canBeHeavy && canBeLight) return "unknown";
  if (canBeHeavy) return "maybe-heavy";
  if (canBeLight) return "maybe-light";
  return "genuine";
}

export function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function describeOutcome(outcome: Outcome): string {
  switch (outcome) {
    case "left-down":
      return "left side went down";
    case "right-down":
      return "right side went down";
    case "balanced":
      return "balanced";
  }
}
