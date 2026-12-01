export interface IPokemon {
    id: number;
    name: string;
    sprite: string;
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

export interface IDailyChallengeRecord {
  dateKey: string;
  completed: boolean;
  result: "won" | "lost";
  moves: number;
  timeLeft: number;
  playerName: string;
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
  // player info
  gameId: number;
  playerName: string;
  difficulty: Difficulty;
  generation: PokemonGeneration;
  soundEnabled: boolean;
  gameMode: GameMode;

  // GameState
  gameStatus: GameStatus;
  cards: ICard[];
  flippedCards: string[];
  moves: number;
  matches: number;

  // timer
  timer: number;
  timeLimit: number;

  // flip countdown timer (Feature 5)
  flipTimerRemaining: number;
  flipTimerTotal: number;

  // mid-game shuffle (Feature 1)
  shuffleCountdown: number | null;
  isShuffling: boolean;
  hasDoneHalfwayShuffle: boolean;

  // Loading & errors
  isLoading: boolean;
  error: string | null;

  // Action functions
  setPlayerInfo: (info: IPlayerInfo) => void;
  setSoundEnabled: (enabled: boolean) => void;
  startGame: () => Promise<void>;
  flipCard: (cardId: string) => void;
  decrementTimer: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  shuffleUnmatchedCards: () => void;
  resetGame: () => void;
}