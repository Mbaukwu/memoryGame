import { type Difficulty, type IDifficultyConfig, type PokemonGeneration } from "../types/gameType";

// Game difficulty settings
export const DIFFICULTY_SETTINGS: Record<Difficulty, IDifficultyConfig> = {
  easy: {
    pairs: 12,        // 12 pairs = 24 cards (6x4 desktop / 4x6 mobile)
    cols: 6,
    timeLimit: 180,   // 3 minutes
    flipTimerSeconds: null,
    shuffleMode: "none",
  },
  medium: {
    pairs: 16,        // 16 pairs = 32 cards (8x4 desktop / 4x8 mobile)
    cols: 8,
    timeLimit: 180,   // 3 minutes
    flipTimerSeconds: 6.0,
    shuffleMode: "halfway",
  },
  hard: {
    pairs: 20,        // 20 pairs = 40 cards (8x5 desktop / 5x8 mobile)
    cols: 8,
    timeLimit: 150,   // 2.5 minutes
    flipTimerSeconds: 4.0,
    shuffleMode: "interval",
  },
};

// Generation ID ranges (Feature 6)
export const GENERATION_CONFIG: Record<
  PokemonGeneration,
  { label: string; region: string; minId: number; maxId: number }
> = {
  gen1: { label: "Gen 1", region: "Kanto", minId: 1, maxId: 151 },
  gen2: { label: "Gen 2", region: "Johto", minId: 152, maxId: 251 },
  gen3: { label: "Gen 3", region: "Hoenn", minId: 252, maxId: 386 },
  all: { label: "All Gens", region: "Mixed", minId: 1, maxId: 898 },
};

// API settings
export const POKEMON_API_BASE = "https://pokeapi.co/api/v2";
export const MAX_POKEMON_ID = 898;

export const SHUFFLE_WARNING_SECONDS = 3;
export const HARD_SHUFFLE_INTERVAL_SECONDS = 30;
export const DAILY_CHALLENGE_DIFFICULTY: Difficulty = "easy";
export { MAX_DAILY_REPLAYS, MAX_DAILY_ATTEMPTS } from "../utils/gameLogic";
