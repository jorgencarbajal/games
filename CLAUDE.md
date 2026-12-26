@AGENTS.md

# games.jorgecarbajal.dev

Browser puzzles and games Jorge finds interesting and wants to share with
friends and family. Started because there was no good place online to play the
twelve-coin balance-scale puzzle.

A separate app from the portfolio site (`jorgecarbajal.dev`, its own repo), on
the same stack and served from the same home machine ("kepler") through the
same Cloudflare Tunnel.

## How Jorge is working on this

Same as the main site: he plans to read the code through himself later. Favour
code that reads clearly over clever code, and keep comments that explain *why*.
Game rules live in plain TypeScript under `lib/`, kept apart from React, so
they can be read on their own.

## Stack

Next.js 16.5 (App Router), TypeScript, React 19, Tailwind CSS 4 (CSS-first
config, no `tailwind.config.js`). npm. Every page is prerendered; games run
entirely in the browser. No database, no server-side state.

## Layout

```
lib/games.ts                  list of games shown on the home page
lib/<game>.ts                 one game's rules, no React
components/<game>/            that game's UI ("use client")
app/<slug>/page.tsx           the game's page: title, rules text, metadata
deploy/                       reference copies of files that live outside this repo
```

Adding a game = an entry in `lib/games.ts` + `app/<slug>/page.tsx` + its
logic and components.

## Galaxy

`galaxy.jorgecarbajal.dev` is this same app. `public/galaxy.html` is one
self-contained page (WebGL, no React, no outside files), and a host-based
rewrite in `next.config.ts` serves it at `/` on that hostname. The tunnel needs
an ingress rule sending the hostname to port 3002.

## Twelve coins

- The rules track a **suspect list**: 24 possible answers (coin x heavy/light),
  narrowed after each weighing to those that predict the observed outcome.
  The optional "show what the weighings have proven" marks are derived from it.
- **Normal** mode picks the counterfeit at the first weighing (not at render,
  because `Math.random()` during render differs between server and browser and
  the React Compiler lint rules reject it).
- **Devious** mode never picks one. Each weighing returns the outcome that
  keeps the most suspects alive, and a guess is answered with a different
  remaining suspect if one exists. Every result shown stays consistent with
  some real coin, so it is hard but honest.
- Pans must hold equal numbers of coins. With identical coins an unequal
  weighing tells you nothing useful, so it is not allowed.

## Conventions

- Colour tokens are CSS variables in `app/globals.css`, exposed to Tailwind via
  `@theme` (`text-muted`, `bg-accent`, ...). No theme toggle: dark mode follows
  `prefers-color-scheme`, so there is one dark block to keep up to date.
- **Never `text-white` on `bg-accent`**: use `text-accent-fg`. The dark accent
  is a light red (same palette as the main site).
- The scale is one SVG so the pans stay attached to the beam at every width.
  Its `aria-label` describes the current state; the history list is
  `aria-live` so screen readers hear each result.

## Local development

```bash
npm run dev            # localhost:3000
npm run build && npx next start -H 127.0.0.1 -p 3002   # production check
npm run lint
```

## Deploying (on kepler)

`./deploy/deploy.sh`: pull, `npm ci` if the lockfile changed, build, restart
`games.service`.

## Infrastructure (outside this repo)

**Jorge makes all changes to files outside this project himself.** Reference
copies live in `deploy/`.

| Live file | Reference copy |
|---|---|
| `/etc/systemd/system/games.service` | `deploy/games.service` |
| `/etc/cloudflared/config.yml` | in the **website** repo: `deploy/cloudflared-config.yml` (one tunnel serves both) |

`games.service` runs `next start -H 127.0.0.1 -p 3002`. The `-H` keeps it off
the LAN; only cloudflared reaches it. Service user is `gamesite` because
Ubuntu already has a `games` system user.
