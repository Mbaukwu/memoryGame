# Memory Monsters

A fast-paced Pokémon memory-matching arcade game built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Zustand**, powered by [PokéAPI](https://pokeapi.co/).

## Features

- **Classic Mode (Mix & Match):** Combine any **Difficulty** (`Easy`, `Medium`, `Hard`) with any **Pokémon Generation** (`Gen 1` `#001–151`, `Gen 2` `#152–251`, `Gen 3` `#252–386`, or `All Gens` `#001–898`).
- **Daily Challenge:** A shared date-seeded **Hard (40-card · All Gens)** board every day with up to **3 replays** if you time out, **2× XP**, **Daily Win Streaks**, and a guaranteed **Shiny Pokémon** unlock.
- **Difficulty Mechanics:**
  - **Easy:** 24 cards (`6×4` desktop / `4×6` mobile), `3:00` clock, no flip timer, no shuffles.
  - **Medium:** 32 cards (`8×4` / `4×8`), `3:00` clock, **6.0s** per-card flip countdown ring, one mid-game shuffle at 50% time left (`1:30`).
  - **Hard:** 40 cards (`8×5` / `5×8`), `2:30` clock, **4.0s** per-card flip countdown ring, shuffles every 30s (with a 3s warning; pauses when only 1 pair remains).
- **Pokédex Catching & Speed Rewards:**
  - **Easy:** Catches `1` uncaught-first Pokémon per win.
  - **Medium:** Catches `1` Pokémon normally, or `2` with `>= 45%` time left (`1:21+`).
  - **Hard:** Catches `2` normally, `3` with `>= 40%` time left (`1:00+`), or `1` if `< 15%` remains.
- **Audio Engine (`public/sounds/`):** Custom menu & gameplay soundtracks (`bgm-menu.mp3`, `bgm-game.mp3`) plus custom SFX (`flip.mp3`, `victory.mp3`, `gameover.mp3`) with automatic Web Audio synth fallback, pause/result ducking, and independent persisted **Music** & **Sound FX** toggles.
- **Trainer Scoreboard, Pokédex & Save Backups (`/scores`):** Per-player match history, win rate, best times, Total XP, Daily streaks, interactive Pokédex with Shiny filter, and `.json` save Export / Import.

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local Vite dev server |
| `npm test` | Run unit tests (`tests/*.test.ts` via Node `--experimental-strip-types`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run build` | Type-check (`tsc -b`) and create production bundle in `dist/` |
| `npm run preview` | Preview the production build locally |

## Project Structure

```text
public/
  images/                  # Starter Pokémon SVGs preloaded on boot
  sounds/                  # bgm-menu.mp3, bgm-game.mp3, flip.mp3, victory.mp3, gameover.mp3
src/
  components/
    Form/                  # Setup console (PlayerForm, DifficultySection, GenerationSection, SoundSection)
    Game/                  # GameBoard, GameCard, GameStats HUD, GameResultModal
    Onboarding/            # BootScreen (Tap to Enter) & interactive 2x2 OnboardingScreen
    UI/                    # Custom SVG icons, card back tile, animated background
  constants/               # Difficulty configs, generation ID ranges, Yup form validation
  pages/                   # HomePage (/), GamePage (/game), ScoresPage (/scores), InstructionsPage (/instructions)
  stores/                  # gameStore.ts (round state) & trainerStore.ts (persisted profiles & Pokédex)
  utils/                   # gameLogic.ts, storageMigration.ts, getPokemon.ts, soundUtils.ts, bootState.ts
tests/
  gameLogic.test.ts        # Unit tests for deterministic RNG, shuffles, Daily streaks, catch rules & backups
```

## Roadmap / Upcoming

- [ ] **Shareable Result Card** — visual shareable card export/preview for wins and Daily Challenges.
- [ ] **Trainer Ranks (XP Progression) & Achievement Badges** — use accumulated XP to climb Trainer ranks (*Rookie → Ace Trainer → Gym Leader → Elite Four → Champion*) and unlock rewards/card backs.
- [ ] **Supabase Integration** — cloud profile sync and global Daily Challenge leaderboards.

