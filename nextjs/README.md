# Escape The Maze (Next.js)

Next.js (App Router + TypeScript) port of the vanilla HTML/CSS/JS **Escape The Maze** game analyzed from `C:\Users\Student\Desktop\Escapegame`.

## Improvements Applied
- **Responsive grid sizing:** Uses CSS custom properties (`--cols`, `--cell-size`, `--cell-gap`) so the maze fits cleanly on narrow mobile screens (`<= 480px`). Level 3 (15 columns) renders at `15×22 + 14×2 + 16 = 374px` wide.
- **Case-insensitive WASD + Arrow keys + `Escape`:** Normalizes `event.key.toLowerCase()` so Caps Lock / Shift don't break movement.
- **In-game notice banner:** Replaces blocking `window.alert()` when trying to exit before collecting all keys.
- **Pause overlay & retry level:** Adds a visual pause overlay and a **RETRY LEVEL** button alongside **RESTART** / **PLAY AGAIN**.
- **Clean code & accessibility:** Removes unused `trapPositions`, applies `.floor` styling to floor cells, adds `aria-label`s to directional buttons, and shows keys as `collected/total`.

## Structure
- `src/app/layout.tsx` — Root layout and page metadata
- `src/app/page.tsx` — Entry page rendering `<EscapeGame />`
- `src/app/globals.css` — Theme, responsive CSS grid maze, pause overlay, and notice styles
- `src/components/EscapeGame.tsx` — Interactive game component (`"use client"`)
- `src/lib/levels.ts` — Level definitions (`LEVELS`) and `parseLevelMap()`

## Running Locally
```bash
npm install
npm run dev
```
