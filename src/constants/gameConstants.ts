import { type Difficulty,type IDifficultyConfig} from "../types/gameType"; 

// game difficulty settings
export const DIFFICULTY_SETTINGS: Record<Difficulty, IDifficultyConfig> = {
 
  easy: { 
    pairs: 12,         // 12 pairs = 24 cards
    cols: 4,           // 4 columns
    timeLimit: 300     // 5 minutes
  },
  medium: { 
    pairs: 20,         // 20 pairs = 40 cards
    cols: 5,           // 5 columns
    timeLimit: 240     // 4 minutes
  },
  hard: { 
    pairs: 30,         // 30 pairs = 60 cards! 💀
    cols: 6,           // 6 columns
    timeLimit: 180     // 3 minutes - intense!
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
