import { create } from "zustand";
import { type ICard, type Difficulty, type GameStatus, type PlayerInfo } from "../types/gameType";
import { DIFFICULTY_SETTINGS } from "../constants/gameConstants";
import { getPokemon } from "../utils/getPokemon";
import { createGameCards, shuffleCards } from "../utils/gameUtils";

interface IGameState {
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
  setPlayerInfo: (info: PlayerInfo) => void;
  startGame: () => Promise<void>;
  flipCard: (cardId: string) => void;
  decrementTimer: () => void;
  resetGame: () => void;
}

export const useGameStore = create<IGameState>((set, get) => ({
  // initial state values
  playerName: "",
  difficulty: "medium",
  gameStatus: "setup",
  cards: [],
  flippedCards: [],
  moves: 0,
  matches: 0,
  timer: 0,
  timeLimit: 180,
  isLoading: false,

  setPlayerInfo: (info) => {
    const { timeLimit } = DIFFICULTY_SETTINGS[info.difficulty];
    set({
      playerName: info.name,
      difficulty: info.difficulty,
      timeLimit: timeLimit,
    });
  },

  //start game
  startGame: async () => {
    const { difficulty, timeLimit } = get();
    const { pairs } = DIFFICULTY_SETTINGS[difficulty]
    
    set({ isLoading: true })
    try {
      const pokemonList = await getPokemon(pairs)
      const gameCards = createGameCards(pokemonList);
      const shuffledCards = shuffleCards(gameCards);
      
      set({
        cards: shuffledCards,
        gameStatus: "playing",
        isLoading: false,
        timer: timeLimit,
        moves: 0,
        matches: 0,

      })
    } catch (error) {

    console.error('Error fetching Pokémon:', error);
         set({ isLoading: false })
    }

    console.log("Starting Game...");
    
  },

  // flip the card
  flipCard: (cardId) => {
    console.log("Flipping Card:", cardId);
  },
  // decrement timer
  decrementTimer: () => {
    const { timer, gameStatus } = get();

    if (gameStatus !== "playing") return;
    const newTimer = timer - 1;
    // check if time is up
    if (newTimer <=0 ) {
      set({ timer: 0, gameStatus: "lost" });
    } else {
      set({ timer: newTimer });
    }
  },
  // reset game to initial state
  resetGame: () => {
    const {timeLimit} = get()
    set({
      gameStatus: "setup",
      cards: [],
      flippedCards: [],
      moves: 0,
      matches: 0,
      timer: timeLimit,
      playerName: "",
    });
  },
}));
