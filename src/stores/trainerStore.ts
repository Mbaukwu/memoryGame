import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DIFFICULTY_SETTINGS, MAX_DAILY_ATTEMPTS } from "../constants/gameConstants";
import {
  type Difficulty,
  type GameMode,
  type ICard,
  type IDailyChallengeRecord,
  type IMatchRewardSummary,
  type IPokemon,
  type ISavedScore,
  type ITrainerProfile,
  type PokemonGeneration,
} from "../types/gameType";
import {
  calculateCaughtPokemonCount,
  calculateWinRewards,
  computeNextDailyStreak,
  createSeededRng,
  getDailyAttemptSummary,
  normalizePlayerKey,
  pickCaughtPokemonRewards,
  pickDailyShinyUnlock,
} from "../utils/gameLogic";
import { soundManager } from "../utils/soundUtils";
import {
  createEmptyProfile,
  migrateLegacyStorage,
  parseTrainerBackup,
  type TrainerBackupPayload,
} from "../utils/storageMigration";

export const TRAINER_STORE_KEY = "memoryMonsters_trainerStore";

interface ISeenHints {
  flipRing: boolean;
  shuffle: boolean;
  dailyTeaser: boolean;
}

interface ITrainerStoreState {
  hasHydrated: boolean;
  hasSeenOnboarding: boolean;
  seenHints: ISeenHints;
  activePlayerKey: string;
  soundEnabled: boolean;
  musicEnabled: boolean;
  selectedGeneration: PokemonGeneration;
  profiles: Record<string, ITrainerProfile>;
  pokemonCatalog: Record<number, IPokemon>;

  setHasHydrated: (hydrated: boolean) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  markHintSeen: (hint: keyof ISeenHints) => void;
  setActiveProfile: (playerName: string) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setMusicEnabled: (enabled: boolean) => void;
  setSelectedGeneration: (generation: PokemonGeneration) => void;
  getActiveProfile: () => ITrainerProfile | null;
  getDailyAttempt: (dateKey: string, playerName?: string) => IDailyChallengeRecord | null;
  recordCompletedMatch: (params: {
    gameId: number;
    difficulty: Difficulty;
    generation: PokemonGeneration;
    gameMode: GameMode;
    result: "won" | "lost";
    moves: number;
    matches: number;
    timeRemaining: number;
    timeLimit: number;
    cards: ICard[];
    dateKey: string;
  }) => IMatchRewardSummary | null;
  clearProfileScores: (playerKey: string) => void;
  clearAllScores: () => void;
  exportBackup: (playerKey?: string) => string;
  importBackup: (rawJson: string) => { ok: boolean; message: string };
}

const initialMigrated = (() => {
  if (typeof window === "undefined") {
    return migrateLegacyStorage(null);
  }
  try {
    if (!window.localStorage.getItem(TRAINER_STORE_KEY)) {
      return migrateLegacyStorage(window.localStorage);
    }
  } catch {
    // Ignore storage access errors
  }
  return migrateLegacyStorage(null);
})();

soundManager.setEnabled(initialMigrated.soundEnabled);

const hasExistingMigratedData =
  Boolean(initialMigrated.activePlayerKey) ||
  Object.keys(initialMigrated.profiles).length > 0;

export const useTrainerStore = create<ITrainerStoreState>()(
  persist(
    (set, get) => ({
      hasHydrated: typeof window === "undefined",
      hasSeenOnboarding: hasExistingMigratedData,
      seenHints: {
        flipRing: false,
        shuffle: false,
        dailyTeaser: false,
      },
      activePlayerKey: initialMigrated.activePlayerKey,
      soundEnabled: initialMigrated.soundEnabled,
      musicEnabled: true,
      selectedGeneration: initialMigrated.selectedGeneration,
      profiles: initialMigrated.profiles,
      pokemonCatalog: {},

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      completeOnboarding: () => set({ hasSeenOnboarding: true }),
      resetOnboarding: () => set({ hasSeenOnboarding: false }),
      markHintSeen: (hint) =>
        set((state) => ({
          seenHints: {
            ...state.seenHints,
            [hint]: true,
          },
        })),

      setActiveProfile: (playerName) => {
        const trimmed = playerName.trim();
        const key = normalizePlayerKey(trimmed);
        if (!key) return;

        set((state) => {
          const existing = state.profiles[key];
          const nextProfile: ITrainerProfile = existing
            ? { ...existing, displayName: trimmed }
            : createEmptyProfile(trimmed);

          return {
            activePlayerKey: key,
            profiles: {
              ...state.profiles,
              [key]: nextProfile,
            },
          };
        });
      },

      setSoundEnabled: (enabled) => {
        soundManager.setSfxEnabled(enabled);
        set({ soundEnabled: enabled });
      },

      setMusicEnabled: (enabled) => {
        soundManager.setMusicEnabled(enabled);
        set({ musicEnabled: enabled });
      },

      setSelectedGeneration: (generation) => {
        set({ selectedGeneration: generation });
      },

      getActiveProfile: () => {
        const { activePlayerKey, profiles } = get();
        if (!activePlayerKey) return null;
        return profiles[activePlayerKey] ?? null;
      },

      getDailyAttempt: (dateKey, playerName) => {
        const { activePlayerKey, profiles } = get();
        const key = playerName ? normalizePlayerKey(playerName) : activePlayerKey;
        if (!key) return null;
        return profiles[key]?.dailyAttempts?.[dateKey] ?? null;
      },

      recordCompletedMatch: (params) => {
        const {
          gameId,
          difficulty,
          generation,
          gameMode,
          result,
          moves,
          matches,
          timeRemaining,
          timeLimit,
          cards,
          dateKey,
        } = params;

        const state = get();
        const key = state.activePlayerKey;
        if (!key) return null;

        const currentProfile = state.profiles[key] ?? createEmptyProfile(key);
        const { pairs } = DIFFICULTY_SETTINGS[difficulty];
        const timeUsed = Math.max(0, timeLimit - timeRemaining);

        let rewardsSummary: IMatchRewardSummary | null = null;
        let nextStreak = currentProfile.dailyStreak;
        let nextXp = currentProfile.xp;
        const caughtSet = new Set(currentProfile.pokedex.caughtIds);
        const shinySet = new Set(currentProfile.pokedex.shinyIds);
        const nextCatalog = { ...state.pokemonCatalog };
        let scoreStars: 1 | 2 | 3 | undefined;
        let scoreXp: number | undefined;

        if (result === "won") {
          const { stars, xpEarned } = calculateWinRewards({
            difficulty,
            gameMode,
            timeRemaining,
            timeLimit,
            moves,
            pairs,
          });
          scoreStars = stars;
          scoreXp = xpEarned;
          nextXp += xpEarned;

          const catchCount = calculateCaughtPokemonCount({
            difficulty,
            timeRemaining,
            timeLimit,
          });

          const newlyCaughtIds = pickCaughtPokemonRewards({
            cards,
            existingCaughtIds: currentProfile.pokedex.caughtIds,
            count: catchCount,
          });
          for (const id of newlyCaughtIds) {
            caughtSet.add(id);
          }
          for (const card of cards) {
            if (caughtSet.has(card.pokemonId)) {
              nextCatalog[card.pokemonId] = card.pokemon;
            }
          }

          let shinyUnlockedId: number | null = null;
          if (gameMode === "daily") {
            nextStreak = computeNextDailyStreak(currentProfile.dailyStreak, dateKey);
            shinyUnlockedId = pickDailyShinyUnlock({
              cards,
              existingShinyIds: currentProfile.pokedex.shinyIds,
              rng: createSeededRng(`shiny-${dateKey}-${key}`),
            });
            if (shinyUnlockedId !== null) {
              shinySet.add(shinyUnlockedId);
              caughtSet.add(shinyUnlockedId);
              const shinyCard = cards.find((c) => c.pokemonId === shinyUnlockedId);
              if (shinyCard) {
                nextCatalog[shinyUnlockedId] = shinyCard.pokemon;
              }
            }
          }

          rewardsSummary = {
            stars,
            xpEarned,
            streakCurrent: nextStreak.current,
            streakBest: nextStreak.best,
            newlyCaughtIds,
            shinyUnlockedId,
          };
        }

        const newScore: ISavedScore = {
          id: gameId || Date.now(),
          playerName: currentProfile.displayName,
          playerKey: key,
          difficulty,
          generation,
          gameMode,
          moves,
          matches: result === "won" ? pairs : matches,
          timeUsed,
          date: new Date().toISOString(),
          result,
          stars: scoreStars,
          xpEarned: scoreXp,
        };

        const nextDailyAttempts = { ...currentProfile.dailyAttempts };
        if (gameMode === "daily") {
          const prevSummary = getDailyAttemptSummary(nextDailyAttempts[dateKey]);
          if (!prevSummary.isLocked) {
            const nextAttemptsUsed = prevSummary.attemptsUsed + 1;
            const isFinished = result === "won" || nextAttemptsUsed >= MAX_DAILY_ATTEMPTS;
            nextDailyAttempts[dateKey] = {
              dateKey,
              completed: isFinished,
              result,
              moves,
              timeLeft: timeRemaining,
              playerName: currentProfile.displayName,
              attemptsUsed: nextAttemptsUsed,
            };
          }
        }

        const updatedProfile: ITrainerProfile = {
          ...currentProfile,
          scores: [...currentProfile.scores, newScore].slice(-100),
          totalWins: currentProfile.totalWins + (result === "won" ? 1 : 0),
          totalLosses: currentProfile.totalLosses + (result === "lost" ? 1 : 0),
          xp: nextXp,
          dailyStreak: nextStreak,
          dailyAttempts: nextDailyAttempts,
          pokedex: {
            caughtIds: Array.from(caughtSet),
            shinyIds: Array.from(shinySet),
          },
        };

        set({
          profiles: {
            ...state.profiles,
            [key]: updatedProfile,
          },
          pokemonCatalog: nextCatalog,
        });

        return rewardsSummary;
      },

      clearProfileScores: (playerKey) => {
        const state = get();
        const profile = state.profiles[playerKey];
        if (!profile) return;

        set({
          profiles: {
            ...state.profiles,
            [playerKey]: {
              ...profile,
              scores: [],
              totalWins: 0,
              totalLosses: 0,
            },
          },
        });
      },

      clearAllScores: () => {
        const state = get();
        const clearedProfiles: Record<string, ITrainerProfile> = {};
        for (const [key, profile] of Object.entries(state.profiles)) {
          clearedProfiles[key] = {
            ...profile,
            scores: [],
            totalWins: 0,
            totalLosses: 0,
          };
        }
        set({ profiles: clearedProfiles });
      },

      exportBackup: (playerKey) => {
        const state = get();
        const profilesToExport: Record<string, ITrainerProfile> =
          playerKey && playerKey !== "all" && state.profiles[playerKey]
            ? { [playerKey]: state.profiles[playerKey] }
            : state.profiles;

        const payload: TrainerBackupPayload = {
          app: "memory-monsters",
          version: 1,
          exportedAt: new Date().toISOString(),
          profiles: profilesToExport,
          pokemonCatalog: state.pokemonCatalog,
        };
        return JSON.stringify(payload, null, 2);
      },

      importBackup: (rawJson) => {
        const result = parseTrainerBackup(rawJson);
        if (!result.ok) {
          return { ok: false, message: result.error };
        }

        const state = get();
        const mergedProfiles: Record<string, ITrainerProfile> = { ...state.profiles };
        let importedCount = 0;

        for (const [key, incoming] of Object.entries(result.payload.profiles)) {
          importedCount += 1;
          const existing = mergedProfiles[key];
          if (!existing) {
            mergedProfiles[key] = incoming;
          } else {
            const seenScoreIds = new Set(existing.scores.map((s) => s.id));
            const combinedScores = [
              ...existing.scores,
              ...incoming.scores.filter((s) => !seenScoreIds.has(s.id)),
            ].slice(-100);

            mergedProfiles[key] = {
              ...existing,
              displayName: incoming.displayName || existing.displayName,
              scores: combinedScores,
              totalWins: Math.max(existing.totalWins, incoming.totalWins),
              totalLosses: Math.max(existing.totalLosses, incoming.totalLosses),
              xp: Math.max(existing.xp, incoming.xp),
              dailyStreak:
                incoming.dailyStreak.best >= existing.dailyStreak.best
                  ? incoming.dailyStreak
                  : existing.dailyStreak,
              dailyAttempts: {
                ...existing.dailyAttempts,
                ...incoming.dailyAttempts,
              },
              pokedex: {
                caughtIds: Array.from(
                  new Set([
                    ...existing.pokedex.caughtIds,
                    ...incoming.pokedex.caughtIds,
                  ])
                ),
                shinyIds: Array.from(
                  new Set([
                    ...existing.pokedex.shinyIds,
                    ...incoming.pokedex.shinyIds,
                  ])
                ),
              },
            };
          }
        }

        const firstImportedKey = Object.keys(result.payload.profiles)[0] || "";
        set({
          activePlayerKey: state.activePlayerKey || firstImportedKey,
          profiles: mergedProfiles,
          pokemonCatalog: {
            ...state.pokemonCatalog,
            ...(result.payload.pokemonCatalog ?? {}),
          },
        });

        return {
          ok: true,
          message: `Imported ${importedCount} trainer profile${importedCount === 1 ? "" : "s"}.`,
        };
      },
    }),
    {
      name: TRAINER_STORE_KEY,
      version: 1,
      partialize: (state) => ({
        hasSeenOnboarding: state.hasSeenOnboarding,
        seenHints: state.seenHints,
        activePlayerKey: state.activePlayerKey,
        soundEnabled: state.soundEnabled,
        musicEnabled: state.musicEnabled,
        selectedGeneration: state.selectedGeneration,
        profiles: state.profiles,
        pokemonCatalog: state.pokemonCatalog,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
          soundManager.setSfxEnabled(state.soundEnabled);
          soundManager.setMusicEnabled(state.musicEnabled ?? true);
        }
      },
    }
  )
);
