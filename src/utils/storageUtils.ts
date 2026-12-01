import {
  type IDailyChallengeRecord,
  type IPlayerSummary,
  type ISavedScore,
  type PokemonGeneration,
} from "../types/gameType";

const storageKeys = {
  playerData: "memoryGame_playerData",
  scores: "memory_scores",
  soundEnabled: "memoryGame_soundEnabled",
  generation: "memoryGame_generation",
  dailyAttempt: "memoryGame_dailyChallenge",
} as const;

export const normalizePlayerKey = (name: string): string => {
  return name.trim().toLowerCase();
};

export const loadPlayerName = (): string => {
  try {
    const savedData = localStorage.getItem(storageKeys.playerData);
    if (!savedData) return "";
    const data = JSON.parse(savedData) as { playerName?: string };
    return data.playerName || "";
  } catch (error) {
    console.log("Failed to load player name:", error);
    return "";
  }
};

export const savePlayerName = (playerName: string): void => {
  try {
    localStorage.setItem(storageKeys.playerData, JSON.stringify({ playerName }));
  } catch (error) {
    console.log("Failed to save player name:", error);
  }
};

export const loadSoundPreference = (): boolean => {
  try {
    const saved = localStorage.getItem(storageKeys.soundEnabled);
    if (saved === null) return true;
    return JSON.parse(saved) !== false;
  } catch {
    return true;
  }
};

export const saveSoundPreference = (enabled: boolean): void => {
  try {
    localStorage.setItem(storageKeys.soundEnabled, JSON.stringify(enabled));
  } catch {
    // Ignore storage errors
  }
};

export const loadGenerationPreference = (): PokemonGeneration => {
  try {
    const saved = localStorage.getItem(storageKeys.generation);
    if (saved === "gen1" || saved === "gen2" || saved === "gen3" || saved === "all") {
      return saved;
    }
    return "gen1";
  } catch {
    return "gen1";
  }
};

export const saveGenerationPreference = (generation: PokemonGeneration): void => {
  try {
    localStorage.setItem(storageKeys.generation, generation);
  } catch {
    // Ignore storage errors
  }
};

export const loadScores = (): ISavedScore[] => {
  try {
    const saved = localStorage.getItem(storageKeys.scores);
    if (!saved) return [];
    const parsed = JSON.parse(saved) as ISavedScore[];
    return parsed.map((score) => ({
      ...score,
      playerKey: score.playerKey || normalizePlayerKey(score.playerName || ""),
    }));
  } catch (error) {
    console.log("Failed to load scores:", error);
    return [];
  }
};

export const loadScoresByPlayer = (playerName?: string): ISavedScore[] => {
  const all = loadScores();
  if (!playerName) return all;
  const targetKey = normalizePlayerKey(playerName);
  return all.filter((s) => (s.playerKey || normalizePlayerKey(s.playerName)) === targetKey);
};

export const getPlayerSummaries = (scores: ISavedScore[]): IPlayerSummary[] => {
  const grouped = new Map<string, ISavedScore[]>();

  for (const score of scores) {
    const key = score.playerKey || normalizePlayerKey(score.playerName || "unknown");
    const list = grouped.get(key) ?? [];
    list.push(score);
    grouped.set(key, list);
  }

  const summaries: IPlayerSummary[] = [];
  grouped.forEach((playerScores, playerKey) => {
    const winsList = playerScores.filter((s) => s.result === "won");
    const lossesList = playerScores.filter((s) => s.result === "lost");
    const totalGames = playerScores.length;
    const wins = winsList.length;
    const losses = lossesList.length;
    const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;

    const bestTime =
      winsList.length > 0 ? Math.min(...winsList.map((s) => s.timeUsed)) : null;
    const fewestMoves =
      winsList.length > 0 ? Math.min(...winsList.map((s) => s.moves)) : null;

    const latestScore = playerScores[playerScores.length - 1];
    summaries.push({
      playerKey,
      displayName: latestScore?.playerName || playerKey,
      wins,
      losses,
      totalGames,
      winRate,
      bestTime,
      fewestMoves,
    });
  });

  return summaries.sort((a, b) => b.wins - a.wins || b.totalGames - a.totalGames);
};

export const saveScore = (score: ISavedScore): void => {
  try {
    const prevScores = loadScores();
    const enriched: ISavedScore = {
      ...score,
      playerKey: normalizePlayerKey(score.playerName),
    };
    const updatedScores = [...prevScores, enriched];
    const recentScores = updatedScores.slice(-100);
    localStorage.setItem(storageKeys.scores, JSON.stringify(recentScores));
  } catch (error) {
    console.log("Failed to save score:", error);
  }
};

export const clearPlayerScores = (playerKey: string): void => {
  try {
    const remaining = loadScores().filter(
      (s) => (s.playerKey || normalizePlayerKey(s.playerName)) !== playerKey
    );
    localStorage.setItem(storageKeys.scores, JSON.stringify(remaining));
  } catch (error) {
    console.error("Failed to clear player scores:", error);
  }
};

export const clearAllScores = (): void => {
  try {
    localStorage.removeItem(storageKeys.scores);
  } catch (error) {
    console.error("Failed to clear scores:", error);
  }
};

export const loadDailyAttempt = (dateKey: string): IDailyChallengeRecord | null => {
  try {
    const saved = localStorage.getItem(storageKeys.dailyAttempt);
    if (!saved) return null;
    const record = JSON.parse(saved) as IDailyChallengeRecord;
    if (record.dateKey !== dateKey) return null;
    return record;
  } catch {
    return null;
  }
};

export const saveDailyAttempt = (record: IDailyChallengeRecord): void => {
  try {
    localStorage.setItem(storageKeys.dailyAttempt, JSON.stringify(record));
  } catch {
    // Ignore storage errors
  }
};
