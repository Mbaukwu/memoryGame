import type {
  Difficulty,
  GameMode,
  ICard,
  IDailyChallengeRecord,
  IDailyStreak,
  IPokemon,
} from "../types/gameType.ts";

export const MAX_DAILY_REPLAYS = 3;
export const MAX_DAILY_ATTEMPTS = 1 + MAX_DAILY_REPLAYS;

export function normalizePlayerKey(name: string): string {
  return name.trim().toLowerCase();
}

export function createGameCards(pokemonList: IPokemon[]): ICard[] {
  const gameCards: ICard[] = [];

  pokemonList.forEach((pokemon) => {
    gameCards.push(
      {
        id: `${pokemon.id}-a`,
        pokemonId: pokemon.id,
        pokemon,
        isFlipped: false,
        isMatched: false,
      },
      {
        id: `${pokemon.id}-b`,
        pokemonId: pokemon.id,
        pokemon,
        isFlipped: false,
        isMatched: false,
      }
    );
  });

  return gameCards;
}

// Fisher-Yates shuffle supporting optional deterministic PRNG
export function shuffleCards<T>(cards: T[], rng: () => number = Math.random): T[] {
  const shuffled = [...cards];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export function shuffleUnmatchedOnly(
  cards: ICard[],
  rng: () => number = Math.random
): ICard[] {
  const unmatchedIndices: number[] = [];
  const unmatchedCards: ICard[] = [];

  cards.forEach((card, index) => {
    if (!card.isMatched) {
      unmatchedIndices.push(index);
      unmatchedCards.push({
        ...card,
        isFlipped: false,
        isMismatched: false,
      });
    }
  });

  if (unmatchedCards.length < 4) {
    return cards;
  }

  const shuffledUnmatched = shuffleCards(unmatchedCards, rng);
  const nextCards = [...cards];
  unmatchedIndices.forEach((boardIndex, idx) => {
    nextCards[boardIndex] = shuffledUnmatched[idx];
  });

  return nextCards;
}

export function areCardsMatching(
  first: ICard | undefined,
  second: ICard | undefined
): boolean {
  if (!first || !second) return false;
  if (first.id === second.id) return false;
  return first.pokemonId === second.pokemonId;
}

export function hashStringToSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Mulberry32 deterministic PRNG
export function createSeededRng(seedInput: string): () => number {
  let state = hashStringToSeed(seedInput);
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Parses YYYY-MM-DD into UTC day number so DST transitions never cause off-by-one errors
export function parseDateKeyToUtcDays(dateKey: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const ms = Date.UTC(year, month - 1, day);
  return Math.floor(ms / 86_400_000);
}

export function computeNextDailyStreak(
  prev: IDailyStreak,
  todayDateKey: string
): IDailyStreak {
  if (prev.lastWinDate === todayDateKey) {
    return prev;
  }

  const todayDays = parseDateKeyToUtcDays(todayDateKey);
  const lastWinDays = prev.lastWinDate ? parseDateKeyToUtcDays(prev.lastWinDate) : null;

  const isConsecutive =
    todayDays !== null && lastWinDays !== null && todayDays - lastWinDays === 1;

  const nextCurrent = isConsecutive ? prev.current + 1 : 1;
  const nextBest = Math.max(prev.best, nextCurrent);

  return {
    current: nextCurrent,
    best: nextBest,
    lastWinDate: todayDateKey,
  };
}

const BASE_XP_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 100,
  medium: 160,
  hard: 240,
};

export function calculateWinRewards(params: {
  difficulty: Difficulty;
  gameMode: GameMode;
  timeRemaining: number;
  timeLimit: number;
  moves: number;
  pairs: number;
}): { stars: 1 | 2 | 3; xpEarned: number } {
  const { difficulty, gameMode, timeRemaining, timeLimit, moves, pairs } = params;

  const safeLimit = Math.max(1, timeLimit);
  const timeRatio = Math.max(0, Math.min(1, timeRemaining / safeLimit));
  const accuracy = pairs > 0 ? Math.min(1, pairs / Math.max(moves, pairs)) : 0;

  let stars: 1 | 2 | 3 = 1;
  if (accuracy >= 0.72 && timeRatio >= 0.35) {
    stars = 3;
  } else if (accuracy >= 0.5 || timeRatio >= 0.2) {
    stars = 2;
  }

  const baseXp = BASE_XP_BY_DIFFICULTY[difficulty];
  const timeBonus = Math.round(timeRatio * 100);
  const accuracyBonus = Math.round(accuracy * 80);
  const multiplier = gameMode === "daily" ? 2 : 1;

  return {
    stars,
    xpEarned: (baseXp + timeBonus + accuracyBonus) * multiplier,
  };
}

export function pickDailyShinyUnlock(params: {
  cards: ICard[];
  existingShinyIds: number[];
  rng?: () => number;
}): number | null {
  const { cards, existingShinyIds, rng = Math.random } = params;
  if (cards.length === 0) return null;

  const uniqueIds = Array.from(new Set(cards.map((c) => c.pokemonId)));
  const existingSet = new Set(existingShinyIds);
  const unowned = uniqueIds.filter((id) => !existingSet.has(id));

  const pool = unowned.length > 0 ? unowned : uniqueIds;
  const idx = Math.floor(rng() * pool.length);
  return pool[idx] ?? pool[0] ?? null;
}

// Difficulty + speed-based catch count:
// Easy: always 1; Medium: usually 1 (2 only on >= 45% time left);
// Hard: usually 2 (3 on >= 40% time left, 1 if < 15% time left).
export function calculateCaughtPokemonCount(params: {
  difficulty: Difficulty;
  timeRemaining: number;
  timeLimit: number;
}): 1 | 2 | 3 {
  const { difficulty, timeRemaining, timeLimit } = params;
  if (difficulty === "easy") {
    return 1;
  }

  const safeLimit = Math.max(1, timeLimit);
  const timeRatio = Math.max(0, Math.min(1, timeRemaining / safeLimit));

  if (difficulty === "medium") {
    return timeRatio >= 0.45 ? 2 : 1;
  }

  if (timeRatio >= 0.4) return 3;
  if (timeRatio < 0.15) return 1;
  return 2;
}

// Prioritize uncaught Pokémon from the completed board up to the earned catch count
export function pickCaughtPokemonRewards(params: {
  cards: ICard[];
  existingCaughtIds: number[];
  count: number;
  rng?: () => number;
}): number[] {
  const { cards, existingCaughtIds, count, rng = Math.random } = params;
  if (cards.length === 0 || count <= 0) return [];

  const uniqueIds = Array.from(new Set(cards.map((c) => c.pokemonId)));
  const existingSet = new Set(existingCaughtIds);
  const uncaught = uniqueIds.filter((id) => !existingSet.has(id));

  if (uncaught.length === 0) return [];

  const shuffledUncaught = shuffleCards(uncaught, rng);
  return shuffledUncaught.slice(0, Math.min(count, shuffledUncaught.length));
}

export function getDailyAttemptSummary(
  record: IDailyChallengeRecord | null | undefined,
  maxAttempts: number = MAX_DAILY_ATTEMPTS
): {
  attemptsUsed: number;
  replaysRemaining: number;
  isLocked: boolean;
} {
  if (!record) {
    return {
      attemptsUsed: 0,
      replaysRemaining: Math.max(0, maxAttempts - 1),
      isLocked: false,
    };
  }

  const attemptsUsed =
    typeof record.attemptsUsed === "number"
      ? record.attemptsUsed
      : record.completed
        ? maxAttempts
        : 1;

  const isLocked = record.result === "won" || attemptsUsed >= maxAttempts;
  const replaysRemaining = isLocked ? 0 : Math.max(0, maxAttempts - attemptsUsed);

  return {
    attemptsUsed,
    replaysRemaining,
    isLocked,
  };
}
