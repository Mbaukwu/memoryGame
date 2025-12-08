export interface IPokemon {
    id: number;
    name: string;
    sprite: string;
}
export interface ICard{
    id: string;
    
    pokemonId: number;
    pokemon: IPokemon; 
    isFlipped: boolean;
    isMatched: boolean;
}
export type Difficulty = "easy" | "medium" | "hard";

export type GameStatus = 'setup' | 'playing' | 'won' | 'lost';

export interface IDifficultyConfig{
    pairs: number;
    cols: number;
    timeLimit: number;
    
} 
export interface IPlayerInfo{
    name: string;
    difficulty: Difficulty;
    soundEnabled?: boolean
}

export interface ISavedScore {
  id: number;
  playerName: string;
  difficulty: string;
    moves: number;
    matches: number
  timeUsed: number;
  date: string;
    result: 'won' | 'lost';
}

export type CardProps ={
  card: ICard;
  onClick: (cardId: string) => void;
  isDisabled: boolean;
}

export interface IGameState {
  // player info
  playerName: string;
  difficulty: Difficulty;

  //  GameState
  gameStatus: GameStatus;
  cards: ICard[];
  flippedCards: string[];
  moves: number;
  matches: number;
  //timer
  timer: number;
  timeLimit: number;

  //Loading
  isLoading: boolean;

  // Action functions
  setPlayerInfo: (info: IPlayerInfo) => void;
  startGame: () => Promise<void>;
  flipCard: (cardId: string) => void;
  decrementTimer: () => void;
  resetGame: () => void;
}