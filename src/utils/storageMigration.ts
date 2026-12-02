import type {
  IDailyChallengeRecord,
  IPokemon,
  ISavedScore,
  ITrainerProfile,
  PokemonGeneration,
} from "../types/gameType.ts";
import { normalizePlayerKey } from "./gameLogic.ts";

export interface TrainerBackupPayload {
  app: "memory-monsters";
  version: 1;
  exportedAt: string;
  profiles: Record<string, ITrainerProfile>;
  pokemonCatalog?: Record<number, IPokemon>;
}

export function parseTrainerBackup(rawJson: string): {
  ok: true;
  payload: TrainerBackupPayload;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<TrainerBackupPayload>;
    if (
      !parsed ||
      parsed.app !== "memory-monsters" ||
      parsed.version !== 1 ||
      !parsed.profiles ||
      typeof parsed.profiles !== "object"
    ) {
      return { ok: false, error: "Invalid Memory Monsters backup file." };
    }

    const sanitizedProfiles: Record<string, ITrainerProfile> = {};
    for (const [key, profile] of Object.entries(parsed.profiles)) {
      if (!profile || typeof profile !== "object" || !profile.displayName) continue;
      const normalizedKey = normalizePlayerKey(profile.playerKey || profile.displayName || key);
      if (!normalizedKey) continue;

      const base = createEmptyProfile(profile.displayName);
      sanitizedProfiles[normalizedKey] = {
        ...base,
        ...profile,
        playerKey: normalizedKey,
        scores: Array.isArray(profile.scores) ? profile.scores.slice(-100) : [],
        dailyStreak: profile.dailyStreak ?? base.dailyStreak,
        dailyAttempts: profile.dailyAttempts ?? {},
        pokedex: {
          caughtIds: Array.isArray(profile.pokedex?.caughtIds)
            ? profile.pokedex.caughtIds
            : [],
          shinyIds: Array.isArray(profile.pokedex?.shinyIds)
            ? profile.pokedex.shinyIds
            : [],
        },
      };
    }

    if (Object.keys(sanitizedProfiles).length === 0) {
      return { ok: false, error: "No valid trainer profiles found in backup." };
    }

    return {
      ok: true,
      payload: {
        app: "memory-monsters",
        version: 1,
        exportedAt: parsed.exportedAt || new Date().toISOString(),
        profiles: sanitizedProfiles,
        pokemonCatalog:
          parsed.pokemonCatalog && typeof parsed.pokemonCatalog === "object"
            ? parsed.pokemonCatalog
            : {},
      },
    };
  } catch {
    return { ok: false, error: "Could not read backup JSON file." };
  }
}

export interface StorageLike {
  getItem: (key: string) => string | null;
}

export const LEGACY_STORAGE_KEYS = {
  playerData: "memoryGame_playerData",
  scores: "memory_scores",
  soundEnabled: "memoryGame_soundEnabled",
  generation: "memoryGame_generation",
  dailyAttempt: "memoryGame_dailyChallenge",
} as const;

export interface MigratedTrainerData {
  activePlayerKey: string;
  soundEnabled: boolean;
  selectedGeneration: PokemonGeneration;
  profiles: Record<string, ITrainerProfile>;
}

export function createEmptyProfile(displayName: string): ITrainerProfile {
  const trimmed = displayName.trim();
  const key = normalizePlayerKey(trimmed);
  return {
    playerKey: key,
    displayName: trimmed || key,
    scores: [],
    totalWins: 0,
    totalLosses: 0,
    xp: 0,
    dailyStreak: {
      current: 0,
      best: 0,
      lastWinDate: null,
    },
    dailyAttempts: {},
    pokedex: {
      caughtIds: [],
      shinyIds: [],
    },
  };
}

export function migrateLegacyStorage(storage: StorageLike | null): MigratedTrainerData {
  const fallback: MigratedTrainerData = {
    activePlayerKey: "",
    soundEnabled: true,
    selectedGeneration: "gen1",
    profiles: {},
  };

  if (!storage) return fallback;

  let activeDisplayName = "";
  try {
    const rawPlayer = storage.getItem(LEGACY_STORAGE_KEYS.playerData);
    if (rawPlayer) {
      const parsed = JSON.parse(rawPlayer) as { playerName?: string };
      if (typeof parsed.playerName === "string") {
        activeDisplayName = parsed.playerName.trim();
      }
    }
  } catch {
    // Ignore malformed legacy playerData
  }

  let soundEnabled = true;
  try {
    const rawSound = storage.getItem(LEGACY_STORAGE_KEYS.soundEnabled);
    if (rawSound !== null) {
      soundEnabled = JSON.parse(rawSound) !== false;
    }
  } catch {
    soundEnabled = true;
  }

  let selectedGeneration: PokemonGeneration = "gen1";
  try {
    const rawGen = storage.getItem(LEGACY_STORAGE_KEYS.generation);
    if (rawGen === "gen1" || rawGen === "gen2" || rawGen === "gen3" || rawGen === "all") {
      selectedGeneration = rawGen;
    }
  } catch {
    selectedGeneration = "gen1";
  }

  const profiles: Record<string, ITrainerProfile> = {};

  if (activeDisplayName) {
    const key = normalizePlayerKey(activeDisplayName);
    profiles[key] = createEmptyProfile(activeDisplayName);
  }

  try {
    const rawScores = storage.getItem(LEGACY_STORAGE_KEYS.scores);
    if (rawScores) {
      const parsedScores = JSON.parse(rawScores) as ISavedScore[];
      if (Array.isArray(parsedScores)) {
        for (const score of parsedScores) {
          const name = (score.playerName || "Trainer").trim();
          const key = normalizePlayerKey(score.playerKey || name);
          if (!key) continue;

          if (!profiles[key]) {
            profiles[key] = createEmptyProfile(name);
          }

          const profile = profiles[key];
          profile.displayName = name;
          profile.scores.push({ ...score, playerKey: key });
          if (score.result === "won") {
            profile.totalWins += 1;
          } else {
            profile.totalLosses += 1;
          }
        }
      }
    }
  } catch {
    // Ignore malformed legacy scores
  }

  try {
    const rawDaily = storage.getItem(LEGACY_STORAGE_KEYS.dailyAttempt);
    if (rawDaily) {
      const daily = JSON.parse(rawDaily) as IDailyChallengeRecord;
      if (daily?.dateKey) {
        const ownerName = (daily.playerName || activeDisplayName || "").trim();
        const ownerKey = normalizePlayerKey(ownerName);
        if (ownerKey) {
          if (!profiles[ownerKey]) {
            profiles[ownerKey] = createEmptyProfile(ownerName);
          }
          profiles[ownerKey].dailyAttempts[daily.dateKey] = daily;
        }
      }
    }
  } catch {
    // Ignore malformed legacy daily record
  }

  return {
    activePlayerKey: activeDisplayName ? normalizePlayerKey(activeDisplayName) : "",
    soundEnabled,
    selectedGeneration,
    profiles,
  };
}
