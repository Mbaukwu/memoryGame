# Memory Monsters — Current State & Rewards System Proposal

> **Prepared for:** Team Review  
> **Branch:** `game-update-implementation`  
> **App Stack:** React 19 · TypeScript · Vite · Zustand · React Hook Form + Yup · Tailwind CSS

---

## 1. Current State of the Project

### Implemented Routes & Screens
| Route | Page | Purpose |
| :--- | :--- | :--- |
| `/` | `HomePage` (`PlayerForm.tsx`) | Trainer setup console: Mode switch (`Classic` vs. `Daily Challenge`), Trainer Name input, Difficulty cards, Pokémon Generation selector, Sound toggle, and navigation to Scoreboard & Field Guide. |
| `/game` | `GamePage` | Main gameplay screen with route guard (redirects to `/` if no trainer name), stats HUD (`GameStats`), adaptive card grid (`GameBoard`), per-card flip timer ring (`GameCard`), Pause overlay, and single-game result modal (`GameResultModal`). |
| `/scores` | `ScoresPage` | Per-trainer Scoreboard displaying Wins, Losses, Win Rate %, Best Time, Fewest Moves, trainer profile tabs (`All Trainers` + individual players), difficulty filters, and match history. |
| `/instructions` | `InstructionsPage` | Structured Field Guide explaining Classic Mode, Daily Challenge, Difficulty breakdown table, Generation Pokédex ranges, Flip Ring, Shuffles, Pause, and Sound controls. |

---

### Core Gameplay & Technical Features Implemented

1. **Difficulty Tiers & Card Counts** (`src/constants/gameConstants.ts`, `src/components/Game/GameBoard.tsx`)
   - **Easy:** 24 cards (12 pairs) · `6×4` desktop / `4×6` mobile · `3:00` timer · No flip timer · No shuffles
   - **Medium:** 32 cards (16 pairs) · `8×4` desktop / `4×8` mobile · `3:00` timer · `6.0s` per-card flip countdown · 1 mid-game shuffle at 50% time remaining
   - **Hard:** 40 cards (20 pairs) · `8×5` desktop / `5×8` mobile · `2:30` timer · `4.0s` per-card flip countdown · Mid-game shuffle every 30 seconds
   - **Mid-Game Shuffle Protection:** Displays a 3-second warning banner (`SHUFFLE IN 3... 2... 1...`), shuffles only unmatched cards, and keeps matched pairs locked in place.

2. **Pokémon Generation Filter** (`src/components/Form/GenerationSection.tsx`)
   - Independent from Difficulty — players can mix any Difficulty with any Generation (e.g., **Easy + All Gens**):
     - **Gen 1 (Kanto):** `#001–151` (original classics)
     - **Gen 2 (Johto):** `#152–251`
     - **Gen 3 (Hoenn):** `#252–386`
     - **All Gens (Mixed):** `#001–898`

3. **Seeded Daily Challenge Mode** (`src/utils/gameUtils.tsx`, `src/stores/gameStore.tsx`)
   - Uses a deterministic Mulberry32 PRNG seeded by today's local date (`memory-monsters-YYYY-MM-DD`) so every player gets the exact same Pokémon and initial grid layout.
   - Locked to **Hard** (`40` cards, `2:30`) + **All Gens**.
   - Limits counted attempts to 1 per day and provides a one-click clipboard share summary.

4. **Performance, Audio & Stability**
   - **Parallel PokéAPI + 2-Tier Cache** (`src/utils/getPokemon.ts`): Pre-generates unique IDs, fetches concurrently with `Promise.allSettled`, uses official artwork URLs, and caches results in memory + `sessionStorage`.
   - **Web Audio Synth SFX** (`src/utils/soundUtils.ts`): Zero-dependency synthesized audio for card flips, matches, mismatches, flip-timeout, shuffle warnings, victory, and game over.
   - **Visual Polish:** Mismatch shake, match sparkle pulse, victory confetti, and 38 GPU-composited floating background squares (`Background.tsx`, `Background.module.css`).
   - **Clean Build & Lint:** `npm run lint` and `npm run build` pass with 0 errors and 0 warnings.

---

## 2. State Persistence: Zustand + `localStorage` Together

Currently, game state lives in Zustand (`src/stores/gameStore.tsx`), while persistence (player name, sound preference, generation, daily attempt, and scores) is handled through manual `localStorage` helper functions (`src/utils/storageUtils.ts`).

- **Why `localStorage` is still needed:** Zustand state lives in **RAM**, so refreshing the page or closing the browser wipes it. `localStorage` writes to browser **disk**, so scores, streaks, and unlocks survive refreshes.
- **Recommended Upgrade:** Use **Zustand's built-in `persist` middleware** (`zustand/middleware`).
  - All state (`playerProfiles`, `scores`, `streaks`, `caughtPokemon`, `unlockedCardBacks`, `preferences`) lives cleanly in one Zustand store (`useTrainerStore` / `useGameStore`).
  - Zustand automatically saves and rehydrates that state to `localStorage` in the background, eliminating manual `getItem`/`setItem`/`JSON.parse` calls across components.

---

## 3. Proposed Unified Reward & Progression System

All five of the following reward mechanics can run **100% client-side** (no backend required) and tie directly into the **"catch 'em all"** Pokémon theme — with extra incentives for completing the **Daily Challenge**:

### A. Daily Challenge Win Streaks
- Track `currentDailyStreak`, `bestDailyStreak`, and `lastDailyWinDate` per trainer profile.
- Display the active streak badge (`e.g. 5-Day Streak`) on the Home Daily Challenge tab, `/scores`, and inside the copied Daily Share card.

### B. Trainer Pokédex ("Caught Monsters") & Daily Shiny Rewards
- Every Pokémon pair matched in a **won** round gets added to that trainer's personal Pokédex (`caughtIds`) in the persisted Zustand store.
- **Daily Challenge Bonus:** Winning the Daily Challenge guarantees unlocking a **Shiny Pokémon** (`official-artwork/shiny/${id}.png` from PokéAPI) in their Pokédex — something Classic games do not award automatically.
- Add a **Pokédex / Collection** view (tab on `/scores`) showing `Caught: X / 898` with silhouettes for uncaught Pokémon and Shiny badges for Daily unlocks.

### C. Achievement Badges & Trainer Ranks
- Automatically evaluate and unlock badges per trainer on match completion (and announce newly unlocked badges on the Victory modal):
  - **First Catch:** Win your first game
  - **Daily Victor:** Win a Daily Challenge
  - **3-Day Streak / 7-Day Streak:** Win consecutive Daily Challenges
  - **Speed Clear:** Win with `60s+` remaining on the clock
  - **Sharp Memory:** Win with high move efficiency (low wasted flips)
  - **Master Collector:** Catch 25 / 100 / 250 unique Pokémon
- **Trainer Rank Progression:** *Rookie → Ace Trainer → Gym Leader → Elite Four → Champion* based on total XP and wins.

### D. Unlockable Card Backs (Cosmetic Equipment)
- Let players equip unlocked card-back themes from the Home setup screen:
  - **Classic Tile:** Unlocked by default
  - **Gold Champion:** Unlocked by winning 1 Daily Challenge
  - **Violet Prism:** Unlocked at a 3-day Daily streak or 10 total wins
  - **Master Crest:** Unlocked at 50+ unique Pokémon caught

### E. Star Rating (1–3 Stars) & XP Score Formula
- Compute a numeric **Points / XP** score and **1–3 Star** rating after each victory based on Difficulty, Time Remaining, and Move Accuracy.
- **Daily Challenge Multiplier:** Award **2× XP** on Daily Challenge wins.

---

## 4. Suggested Next Implementation Order

1. **Migrate persistence to Zustand `persist`** (`useTrainerStore`) so per-player profiles, scores, streaks, Pokédex entries, badges, and cosmetics live cleanly in Zustand.
2. **Add XP + 1–3 Star calculation & Badges** and surface newly earned rewards directly inside `GameResultModal`.
3. **Add Daily Streak + Guaranteed Shiny Daily Unlock** and wire Shiny artwork URLs.
4. **Add Pokédex Collection & Cosmetics selector** (Card Backs + clearer Generation labels like `Kanto · Original 151`).
5. **Add Shareable Result Card** — visual match/Daily share card image/graphic alongside clipboard text sharing.
6. **Add Supabase Sync & Global Daily Leaderboards** (powering XP ranks & cross-device profiles).
7. *(Optional)* Swap custom SVG wrappers in `src/components/UI/Icons.tsx` to `lucide-react` after running `npm install lucide-react`.
