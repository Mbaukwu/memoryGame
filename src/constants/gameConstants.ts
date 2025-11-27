import { type Difficulty,type IDifficultyConfig} from "../types/gameType"; 

// game difficulty settings
export const DIFFICULTY_SETTINGS: Record<Difficulty, IDifficultyConfig> = {
    easy: {
        pairs: 8,
        cols: 4,
        timeLimit: 240
    },
    medium: {
        pairs: 12,
        cols: 4,
        timeLimit: 180
    },
    hard: {
        pairs: 8,
        cols: 6,
        timeLimit: 150
    }
};

//API settings

export const POKEMON_API_BASE = 'https://pokeapi.co/api/v2';
export const MAX_POKEMON_ID = 150;

// GAME SOUNDS 
export const SOUNDS = {
  flip: '/sounds/flip.mp3',
  match: '/sounds/match.mp3',
  win: '/sounds/win.mp3',
  lose: '/sounds/lose.mp3',
};
