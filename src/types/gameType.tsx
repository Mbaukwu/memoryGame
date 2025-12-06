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
export interface PlayerInfo{
    name: string;
    difficulty: Difficulty;
    soundEnabled: boolean
}

export interface SavedScore {
  playerName: string;
  difficulty: string;
    moves: number;
    matches: number
  timeUsed: number;
  date: string;
    result: 'won' | 'lost';
}