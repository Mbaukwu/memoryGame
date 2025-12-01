export interface IPokemon {
    id: number;
    name: string;
    sprite: string;
}
export interface ICard{
    id: string;
    pokemonId: number;
    sprite: string;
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