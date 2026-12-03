export interface IPokemon {
  id: number;
  name: string;
  sprite: string;
  shinySprite?: string;
}

export interface IPokemonDetails {
  id: number;
  name: string;
  types: string[];
  heightMeters: number;
  weightKg: number;
  baseExperience: number | null;
  captureRate: number | null;
  abilities: { name: string; isHidden: boolean }[];
  stats: { key: string; label: string; value: number }[];
  baseStatTotal: number;
  cryUrl: string | null;
  genus: string;
  flavorText: string;
  flavorEntries: { version: string; text: string }[];
  generationName: string;
  habitat: string | null;
  eggGroups: string[];
  evolutionChain: { id: number; name: string; sprite: string }[];
  isLegendary: boolean;
  isMythical: boolean;
  sprites: {
    official: { normal: string; shiny: string };
    home: { normal: string | null; shiny: string | null };
    animated: { normal: string | null; shiny: string | null };
    dreamWorld: { normal: string | null };
    pixel: {
      normal: string | null;
      back: string | null;
      shiny: string | null;
      shinyBack: string | null;
      female: string | null;
      shinyFemale: string | null;
    };
  };
}

export type Difficulty = "easy" | "medium" | "hard";

export type PokemonGeneration = "gen1" | "gen2" | "gen3" | "all";

export type GameMode = "classic" | "daily";

export type GameStatus = "setup" | "playing" | "paused" | "won" | "lost";

export interface IDifficultyConfig {
  pairs: number;
  cols: number;
  timeLimit: number;
  flipTimerSeconds: number | null;
  shuffleMode: "none" | "halfway" | "interval";
}

export interface ICard {
  id: string;
  pokemonId: number;
  pokemon: IPokemon;
  isFlipped: boolean;
  isMatched: boolean;
  isMismatched?: boolean;
  justMatched?: boolean;
}

export interface IPlayerInfo {
  name: string;
  difficulty: Difficulty;
  generation: PokemonGeneration;
  soundEnabled: boolean;
  musicEnabled: boolean;
  gameMode?: GameMode;
}

export interface ISavedScore {
  id: number;
  playerName: string;
  playerKey?: string;
  difficulty: string;
  generation?: PokemonGeneration;
  gameMode?: GameMode;
  moves: number;
  matches: number;
  timeUsed: number;
  date: string;
  result: "won" | "lost";
  stars?: 1 | 2 | 3;
  xpEarned?: number;
}

export interface IDailyChallengeRecord {
  dateKey: string;
  completed: boolean;
  result: "won" | "lost";
  moves: number;
  timeLeft: number;
  playerName: string;
  attemptsUsed?: number;
}

export interface IDailyStreak {
  current: number;
  best: number;
  lastWinDate: string | null;
}

export interface IPokedexProgress {
  caughtIds: number[];
  shinyIds: number[];
}

export interface ITrainerProfile {
  playerKey: string;
  displayName: string;
  scores: ISavedScore[];
  totalWins: number;
  totalLosses: number;
  xp: number;
  dailyStreak: IDailyStreak;
  dailyAttempts: Record<string, IDailyChallengeRecord>;
  pokedex: IPokedexProgress;
}

export interface IMatchRewardSummary {
  stars: 1 | 2 | 3;
  xpEarned: number;
  streakCurrent: number;
  streakBest: number;
  newlyCaughtIds: number[];
  shinyUnlockedId: number | null;
}

export interface IPlayerSummary {
  playerKey: string;
  displayName: string;
  wins: number;
  losses: number;
  totalGames: number;
  winRate: number;
  bestTime: number | null;
  fewestMoves: number | null;
}

export type CardProps = {
  card: ICard;
  onClick: (cardId: string) => void;
  isDisabled: boolean;
  flipTimerRemaining?: number;
  flipTimerTotal?: number;
  isShuffling?: boolean;
};

export interface IGameState {
  gameId: number;
  difficulty: Difficulty;
  generation: PokemonGeneration;
  gameMode: GameMode;

  gameStatus: GameStatus;
  cards: ICard[];
  flippedCards: string[];
  moves: number;
  matches: number;

  timer: number;
  timeLimit: number;

  flipTimerRemaining: number;
  flipTimerTotal: number;

  shuffleCountdown: number | null;
  isShuffling: boolean;
  hasDoneHalfwayShuffle: boolean;

  isLoading: boolean;
  error: string | null;
  lastRewards: IMatchRewardSummary | null;

  configureGame: (config: {
    difficulty: Difficulty;
    generation: PokemonGeneration;
    gameMode: GameMode;
  }) => void;
  startGame: () => Promise<void>;
  flipCard: (cardId: string) => void;
  decrementTimer: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  shuffleUnmatchedCards: () => void;
  resetGame: () => void;
}
