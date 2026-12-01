import { type ICard, type IDailyChallengeRecord, type IPokemon } from "../types/gameType";

export const createGameCards = (pokemonList: IPokemon[]): ICard[] => {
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
};

// Fisher-Yates shuffle supporting optional deterministic PRNG
export function shuffleCards<T>(cards: T[], rng: () => number = Math.random): T[] {
  const shuffled = [...cards];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

// Local calendar YYYY-MM-DD key
export function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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

export function formatSecondsToClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatDailyShareText(record: IDailyChallengeRecord): string {
  const [year, month, day] = record.dateKey.split("-").map(Number);
  const dateObj = new Date(year, (month || 1) - 1, day || 1);
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const url = typeof window !== "undefined" ? window.location.origin : "";
  const statusLine =
    record.result === "won"
      ? `⭐ Won in ${record.moves} moves | ${formatSecondsToClock(record.timeLeft)} left`
      : `⏱️ Time's up after ${record.moves} moves`;

  return [
    `🧠 Memory Monsters Daily — ${formattedDate}`,
    statusLine,
    `🏆 Can you beat my score? ${url}`,
  ].join("\n");
}
