import { type Difficulty,type IDifficultyConfig} from "../types/gameType"; 

// game difficulty settings
export const DIFFICULTY_SETTINGS: Record<Difficulty, IDifficultyConfig> = {
 
  easy: { 
    pairs: 8,         // 8 pairs = 16 cards
    cols: 4,           // 4 columns
    timeLimit: 180     // 3 minutes
  },
  medium: { 
    pairs: 12,         // 12 pairs = 24 cards
    cols: 4,           // 4 columns
    timeLimit: 150     // 2.5 minutes
  },
  hard: { 
    pairs: 16,         // 16 pairs = 32 cards! 
    cols: 4,          // 4 columns
    timeLimit: 120     // 2 minutes - intense!
  }
};
//API settings

export const POKEMON_API_BASE = 'https://pokeapi.co/api/v2';
export const MAX_POKEMON_ID = 150;

// // GAME SOUNDS 
// export const SOUNDS = {
//   flip: '/sounds/flip.mp3',
//   match: '/sounds/match.mp3',
//   win: '/sounds/win.mp3',
//   lose: '/sounds/lose.mp3',
// };
 