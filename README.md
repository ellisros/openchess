# OpenChess

A modern, client-side chess website by **AltProductions**. Play against Stockfish at seven difficulty levels, entirely in your browser: no backend, no accounts.

## Features

- Full chess rules via [chess.js](https://github.com/jhlywa/chess.js): castling, en passant, promotion (with a picker), check, checkmate, stalemate, threefold repetition, fifty-move rule, insufficient material
- Drag-and-drop and click-to-move, legal-move hints, last-move and check highlights, board flip, captured pieces and material count
- Stockfish 19 (lite, single-threaded WASM) in a Web Worker: seven levels from Beginner to Master, each with its own skill level and search limits (see `src/lib/levels.ts`)
- Undo (safe while the engine is thinking), new game, play as White / Black / Random
- Synthesised sound effects (no audio files), volume and mute
- Settings (difficulty, colour, board theme, piece appearance, sound, animation) saved in `localStorage`

## Stack

Vite · React 19 · TypeScript · Tailwind CSS 4 · chess.js · Stockfish.js · Vitest · GitHub Actions / Pages

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # rules / undo / settings unit tests
```

In dev only, `?moves=e2e4,e7e5,...` preloads a game (useful for testing promotion, mate, etc.).

## Build

```bash
npm run build    # type-checks, then writes dist/
npm run preview
```

The build uses a relative base (`./`), and the engine worker URL is resolved against the page URL, so it works at a domain root or under `/<repo>/` without configuration. The multi-threaded Stockfish builds need COOP/COEP headers, which GitHub Pages cannot send; the single-threaded build used here needs none.

## Deploy (GitHub Pages)

1. Push to `main`.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. `.github/workflows/deploy.yml` runs tests, builds, and publishes `dist/`. The site appears at `https://<user>.github.io/<repo>/`.

## Credits and licences

- Chess pieces: [RhosGFX Vector Chess Pieces](https://rhosgfx.itch.io/vector-chess-pieces), CC0.
- Engine: [Stockfish.js](https://github.com/nmrugg/stockfish.js) (Stockfish 19), GPL-3.0; the license text ships in `public/stockfish/Copying.txt`. Because the engine is distributed with the site, publish OpenChess's own source under a GPL-compatible licence.
- Rules: chess.js, BSD-2-Clause.

## Not in v0.1

Accounts, online multiplayer, ratings, tournaments, puzzles, cloud sync. The game logic (`src/lib/game.ts`), engine wrapper (`src/lib/engine.ts`) and UI are separate modules so these can be added later.
