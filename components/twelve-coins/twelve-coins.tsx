"use client";

// The playable twelve-coin puzzle. The rules live in lib/twelve-coins.ts; this
// file holds the game's state and turns clicks into calls to those rules.

import { useState } from "react";
import Image from "next/image";
import {
  COINS,
  MAX_WEIGHINGS,
  allSuspects,
  coinStatus,
  describeOutcome,
  deviousOutcome,
  narrowSuspects,
  pickRandom,
  predictOutcome,
  sameSuspect,
  type Coin,
  type CoinStatus,
  type Mode,
  type Outcome,
  type Pan,
  type Suspect,
  type Weighing,
  type Weight,
} from "@/lib/twelve-coins";
import { Scale } from "./scale";
// Cut out from the 6-7 meme image, with the white background removed.
import sixSevenGuy from "./six-seven-guy.png";

type Result = {
  guess: Suspect;
  answer: Suspect;
  /** The guess agreed with every weighing. */
  fitsWeighings: boolean;
  /** How many answers still fit the weighings when the guess was made. */
  openPossibilities: number;
};

// Where each coin sits. Index 0 is coin 1; null means the tray.
type Placement = (Pan | null)[];
const EMPTY_PLACEMENT: Placement = COINS.map(() => null);

export function TwelveCoins() {
  const [mode, setMode] = useState<Mode>("normal");
  const [placement, setPlacement] = useState<Placement>(EMPTY_PLACEMENT);
  const [history, setHistory] = useState<Weighing[]>([]);
  const [suspects, setSuspects] = useState<Suspect[]>(allSuspects);
  // Normal mode's counterfeit. Picked at the first weighing rather than on
  // load: Math.random() during render would run once on the server and again
  // in the browser, and the React Compiler lint rules reject impure renders.
  const [secret, setSecret] = useState<Suspect | null>(null);
  const [tilt, setTilt] = useState<Outcome | null>(null);
  const [showDeductions, setShowDeductions] = useState(false);
  const [guessCoin, setGuessCoin] = useState<Coin | null>(null);
  const [guessWeight, setGuessWeight] = useState<Weight>("heavy");
  const [result, setResult] = useState<Result | null>(null);
  // The "6 7" joke. Counts up each time it fires and is used as the overlay's
  // key, so weighing 6 against 7 twice in a row replays the animation.
  // null = not showing.
  const [sixSeven, setSixSeven] = useState<number | null>(null);

  const left = COINS.filter((c) => placement[c - 1] === "left");
  const right = COINS.filter((c) => placement[c - 1] === "right");
  const weighingsLeft = MAX_WEIGHINGS - history.length;
  const gameOver = result !== null;

  const weighBlockedBecause =
    gameOver ? "The game is over. Start a new one to play again." :
    weighingsLeft === 0 ? "No weighings left. Time to give your answer." :
    left.length === 0 || right.length === 0 ? "Put coins on both pans to weigh." :
    left.length !== right.length
      ? `Both pans need the same number of coins (left has ${left.length}, right has ${right.length}).`
      : null;

  function newGame(nextMode: Mode) {
    setMode(nextMode);
    setPlacement(EMPTY_PLACEMENT);
    setHistory([]);
    setSuspects(allSuspects());
    setSecret(null);
    setTilt(null);
    setGuessCoin(null);
    setGuessWeight("heavy");
    setResult(null);
  }

  // Each click moves a coin one step along: tray -> left pan -> right pan -> tray.
  function cycleCoin(coin: Coin) {
    const nextSpot = (p: Pan | null): Pan | null => (p === null ? "left" : p === "left" ? "right" : null);
    setPlacement(placement.map((p, i) => (i === coin - 1 ? nextSpot(p) : p)));
    // Like a real scale, it is level again once the pans are disturbed.
    setTilt(null);
  }

  function clearScale() {
    setPlacement(EMPTY_PLACEMENT);
    setTilt(null);
  }

  function weigh() {
    if (weighBlockedBecause) return;

    let outcome: Outcome;
    if (mode === "normal") {
      const counterfeit = secret ?? pickRandom(allSuspects());
      setSecret(counterfeit);
      outcome = predictOutcome(counterfeit, left, right);
    } else {
      outcome = deviousOutcome(suspects, left, right);
    }

    setSuspects(narrowSuspects(suspects, left, right, outcome));
    setHistory([...history, { left, right, outcome }]);
    setTilt(outcome);

    if (isSixVersusSeven(left, right)) setSixSeven((sixSeven ?? 0) + 1);
  }

  function submitGuess(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (guessCoin === null || gameOver) return;

    const guess: Suspect = { coin: guessCoin, weight: guessWeight };
    const fitsWeighings = suspects.some((s) => sameSuspect(s, guess));

    let answer: Suspect;
    if (mode === "normal") {
      // No weighing yet means nothing was picked; any coin is as likely as any other.
      answer = secret ?? pickRandom(allSuspects());
    } else {
      // Devious mode only commits now. Every remaining suspect is consistent
      // with the weighings shown, so it picks one the player did not say.
      const others = suspects.filter((s) => !sameSuspect(s, guess));
      answer = others.length > 0 ? pickRandom(others) : guess;
    }

    setResult({ guess, answer, fitsWeighings, openPossibilities: suspects.length });
  }

  return (
    <div className="space-y-8">
      {/* Mode and new game */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <fieldset>
          <legend className="text-sm font-medium mb-2">Mode (changing it starts a new game)</legend>
          <div className="flex gap-2">
            {(["normal", "devious"] as const).map((m) => (
              <label
                key={m}
                className="cursor-pointer rounded-md border border-border px-3 py-1.5 text-sm has-[:checked]:border-accent has-[:checked]:bg-accent has-[:checked]:text-accent-fg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
              >
                <input
                  type="radio"
                  name="mode"
                  value={m}
                  checked={mode === m}
                  onChange={() => newGame(m)}
                  className="sr-only"
                />
                {m === "normal" ? "Normal" : "Devious"}
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          onClick={() => newGame(mode)}
          className="rounded-md border border-border px-3 py-1.5 text-sm hover:border-accent"
        >
          New game
        </button>
      </div>
      <p className="text-sm text-muted -mt-4">
        {mode === "normal"
          ? "Normal: the counterfeit is chosen at random before you start. A lucky guess can win."
          : "Devious: the counterfeit isn't chosen until you answer, and every weighing goes the way that helps you least. Only a real strategy wins."}
      </p>

      <div className="relative">
        <Scale left={left} right={right} tilt={tilt} />
        {sixSeven !== null && <SixSevenPopup key={sixSeven} onDone={() => setSixSeven(null)} />}
      </div>

      {/* Coin tray */}
      <section aria-labelledby="tray-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 id="tray-heading" className="font-semibold">Coins</h2>
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={showDeductions}
              onChange={(e) => setShowDeductions(e.target.checked)}
              className="accent-accent"
            />
            Show what the weighings have proven
          </label>
        </div>
        <p className="text-sm text-muted mb-3">
          Click a coin to put it on the left pan, again for the right pan, and a third time to take it off.
        </p>
        <ul className="grid grid-cols-6 sm:grid-cols-12 gap-2">
          {COINS.map((coin) => {
            const on = placement[coin - 1];
            const status = coinStatus(coin, suspects);
            return (
              <li key={coin}>
                <button
                  type="button"
                  onClick={() => cycleCoin(coin)}
                  disabled={gameOver}
                  aria-label={`Coin ${coin}, ${on ? `on the ${on} pan` : "in the tray"}${showDeductions ? `, ${STATUS_TEXT[status].long}` : ""}`}
                  className="group flex w-full flex-col items-center gap-1 rounded-md py-1 disabled:cursor-not-allowed"
                >
                  <span
                    className={`flex size-10 items-center justify-center rounded-full border-2 font-bold transition-opacity group-hover:border-accent ${
                      on ? "opacity-35" : ""
                    } ${showDeductions && status === "genuine" ? "border-dashed" : ""}`}
                    style={{ background: "var(--coin)", borderColor: "var(--coin-edge)", color: "var(--coin-fg)" }}
                  >
                    {coin}
                  </span>
                  <span className="h-4 text-xs font-medium">{on === "left" ? "Left" : on === "right" ? "Right" : ""}</span>
                  {showDeductions && <span className="h-4 text-xs text-muted">{STATUS_TEXT[status].short}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Weigh controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={weigh}
          disabled={weighBlockedBecause !== null}
          className="rounded-md bg-accent px-4 py-2 font-medium text-accent-fg disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Weigh ({weighingsLeft} left)
        </button>
        <button
          type="button"
          onClick={clearScale}
          disabled={gameOver || (left.length === 0 && right.length === 0)}
          className="rounded-md border border-border px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Clear the scale
        </button>
        <p className="text-sm text-muted">{weighBlockedBecause}</p>
      </div>

      {/* History. aria-live announces each new weighing to screen readers. */}
      <section aria-labelledby="history-heading">
        <h2 id="history-heading" className="font-semibold mb-2">Weighings</h2>
        <div aria-live="polite">
          {history.length === 0 ? (
            <p className="text-sm text-muted">None yet.</p>
          ) : (
            <ol className="space-y-1 text-sm">
              {history.map((w, i) => (
                <li key={i}>
                  <span className="text-muted">{i + 1}.</span> {w.left.join(" ")}{" "}
                  <span className="text-muted">vs</span> {w.right.join(" ")}{" "}
                  <span className="text-muted">→</span> <strong>{describeOutcome(w.outcome)}</strong>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {/* Answer */}
      <section aria-labelledby="answer-heading" className="rounded-lg border border-border p-4">
        <h2 id="answer-heading" className="font-semibold mb-3">Your answer</h2>
        {result === null ? (
          <form onSubmit={submitGuess} className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2">
              Coin
              <select
                value={guessCoin ?? ""}
                onChange={(e) => setGuessCoin(e.target.value ? Number(e.target.value) : null)}
                className="rounded-md border border-border bg-surface px-2 py-1.5"
              >
                <option value="">choose…</option>
                {COINS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <fieldset className="flex items-center gap-3">
              <legend className="sr-only">Heavier or lighter</legend>
              {(["heavy", "light"] as const).map((w) => (
                <label key={w} className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name="weight"
                    value={w}
                    checked={guessWeight === w}
                    onChange={() => setGuessWeight(w)}
                    className="accent-accent"
                  />
                  is {w === "heavy" ? "heavier" : "lighter"}
                </label>
              ))}
            </fieldset>
            <button
              type="submit"
              disabled={guessCoin === null}
              className="rounded-md bg-accent px-4 py-2 font-medium text-accent-fg disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Submit answer
            </button>
          </form>
        ) : (
          <ResultMessage result={result} mode={mode} onPlayAgain={() => newGame(mode)} />
        )}
      </section>
    </div>
  );
}

/** Exactly coin 6 on one pan and coin 7 on the other, either way round. */
function isSixVersusSeven(left: Coin[], right: Coin[]): boolean {
  if (left.length !== 1 || right.length !== 1) return false;
  return (left[0] === 6 && right[0] === 7) || (left[0] === 7 && right[0] === 6);
}

/**
 * An in-joke for weighing coin 6 against coin 7. Two things play at once:
 * a big "6 7" pops up over the scale with the digits bobbing like the meme's
 * hand gesture, and the meme's 6-7 guy slides across the bottom of the screen.
 * The weighing itself counts as normal underneath. Both ignore the pointer so
 * they never get in the way, and screen readers skip them (the history list
 * already announces the result). Animations are in globals.css.
 */
function SixSevenPopup({ onDone }: { onDone: () => void }) {
  return (
    <div aria-hidden="true">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="six-seven flex gap-4 text-8xl font-black text-accent sm:text-9xl">
          <span className="six-seven-digit">6</span>
          <span className="six-seven-digit">7</span>
        </div>
      </div>

      {/* Fixed to the viewport so he crosses the whole screen, not just the
          scale. Clipping sideways keeps him from adding a horizontal scrollbar
          while he is off the edge. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 overflow-x-clip">
        <Image
          src={sixSevenGuy}
          alt=""
          // Eager: he starts off-screen, where lazy loading would never fetch him.
          loading="eager"
          className="six-seven-slide block h-[min(40vh,18rem)] w-auto"
          // The slide is the longest animation, so its end removes the overlay.
          onAnimationEnd={onDone}
        />
      </div>
    </div>
  );
}

const STATUS_TEXT: Record<CoinStatus, { short: string; long: string }> = {
  unknown: { short: "?", long: "could be heavier or lighter" },
  "maybe-heavy": { short: "heavy?", long: "can only be heavier" },
  "maybe-light": { short: "light?", long: "can only be lighter" },
  genuine: { short: "genuine", long: "proven genuine" },
};

function ResultMessage({ result, mode, onPlayAgain }: { result: Result; mode: Mode; onPlayAgain: () => void }) {
  const { guess, answer, fitsWeighings, openPossibilities } = result;
  const correct = sameSuspect(guess, answer);
  const answerText = `coin ${answer.coin}, and it was ${answer.weight === "heavy" ? "heavier" : "lighter"}`;

  let title: string;
  let body: string;
  if (correct && openPossibilities === 1) {
    title = "Solved, and proven.";
    body = "Only one answer fit your weighings, so that wasn't a guess.";
  } else if (correct) {
    title = "Correct!";
    body = `But ${openPossibilities} answers still fit your weighings, so part of that was luck. Devious mode takes luck out of it.`;
  } else if (!fitsWeighings) {
    title = "Not quite.";
    body = `It was ${answerText}. Your answer didn't fit the weighings. Look back at the list above to see which one rules it out.`;
  } else if (mode === "devious") {
    title = "Caught by the devious coins.";
    body = `It was ${answerText}. Your answer fit the weighings, but so did ${openPossibilities - 1} other${openPossibilities - 1 === 1 ? "" : "s"}, and devious mode picks one you didn't say.`;
  } else {
    title = "Not this time.";
    body = `It was ${answerText}. ${openPossibilities} answers still fit your weighings, so you had to guess.`;
  }

  return (
    <div role="status" className="space-y-3">
      <p className="text-lg font-semibold">{title}</p>
      <p>{body}</p>
      <button
        type="button"
        onClick={onPlayAgain}
        className="rounded-md bg-accent px-4 py-2 font-medium text-accent-fg"
      >
        Play again
      </button>
    </div>
  );
}
