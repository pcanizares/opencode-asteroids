# AGENTS.md

## Project
- Static HTML5 Canvas Asteroids clone (no bundler, no dependencies, no package manager).
- Files: `index.html` (shell + 800x600 canvas + loads script), `game.js` (all game logic), `favicon.svg`, `README.md`.

## Run / verify
- No build, lint, typecheck, or test commands are configured.
- Run locally by opening `index.html` in a browser, or serve the folder (README example: `npx serve .` then `http://localhost:3000`).
- Verification is manual in-browser (movement, shooting, collisions, respawn, game over/restart with Space).

## Code structure (`game.js`)
- Single plain-JS file (strict mode) using globals + classes: `Bullet`, `Asteroid`, `Ship`, `Particle`.
- Canvas/constants: `W=800`, `H=600`; canvas element id is `canvas`.
- Input: `keys`/`justPressed` keyed by `KeyboardEvent.code` (`ArrowLeft/Right/Up`, `Space`); `pressed(code)` is one-shot (consumed on read). Arrow/Space default scroll is prevented on keydown.
- Game state is module-level: `ship, bullets, asteroids, particles, score, lives, level, state, deadTimer`.
- State machine: `state` is `'playing' | 'dead' | 'gameover'`; main loop is `update(dt)` + `draw()` via `requestAnimationFrame`.
- Core behaviors to preserve when editing: toroidal wrap (`wrap()`), circle-distance collisions (`dist()`), asteroid split (`Asteroid.split()`), invincible respawn blink, level advance when no asteroids remain.
- Asteroid tuning is table-driven by size 3/2/1 (`RADII`, `SPEEDS`, `POINTS`).

## Gotchas
- `README.md` currently mentions "power-ups" and a "shooting star" asteroid; `game.js` does not implement these. Treat README as rough description—trust code for actual behavior.
- UI text is mixed Spanish/English in code (`SCORE`/`NIVEL` labels, `GAME OVER` / `PUNTAJE` overlay); keep changes consistent with existing in-game wording.
- No CI/workflows or agent-instruction files were present when this file was created.
