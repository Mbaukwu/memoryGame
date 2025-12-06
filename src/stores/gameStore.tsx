import { create } from "zustand";
import { type ICard, type Difficulty, type GameStatus, type PlayerInfo } from "../types/gameType";
import { DIFFICULTY_SETTINGS } from "../constants/gameConstants";
import { getPokemon } from "../utils/getPokemon";
import { createGameCards, shuffleCards } from "../utils/gameUtils";
import {  loadPlayerName, savePlayerName } from "../utils/storageUtils";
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
  playerName: loadPlayerName(),
  difficulty: "medium",
  gameStatus: "setup",
  cards: [],
  flippedCards: [],
  moves: 0,
  matches: 0,
  timer: 0,
  timeLimit: 150,
  isLoading: false,

  setPlayerInfo: (info) => {
    const { timeLimit } = DIFFICULTY_SETTINGS[info.difficulty];
    // Save name to localStorage
    savePlayerName(info.name);

    set({
      playerName: info.name,
      difficulty: info.difficulty,
      timeLimit: timeLimit,
    });
  },

  //start game
  startGame: async () => {
    const { difficulty, timeLimit } = get();
    const { pairs } = DIFFICULTY_SETTINGS[difficulty];
    
    set({ isLoading: true });
    
    try {
      const pokemonList = await getPokemon(pairs);
      const gameCards = createGameCards(pokemonList);
      const shuffledCards = shuffleCards(gameCards);
      
      set({
        cards: shuffledCards,
        gameStatus: "playing",
        isLoading: false,
        timer: timeLimit,
        moves: 0,
        matches: 0,
      });
    } catch (error) {
      console.log('Error fetching Pokémon:', error);
      set({ isLoading: false });
    }
  },

  // flip the card
  flipCard: (cardId) => {
    const { flippedCards, cards, moves } = get();
    
    // Don't allow more than 2 cards flipping
    if (flippedCards.length >= 2) return;
    
    // Ignore under these conditions
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    // Flip the selected card
    const newFlippedCards = [...flippedCards, cardId];
    const updatedCards = cards.map(c =>
      c.id === cardId ? { ...c, isFlipped: true } : c
    );

    set({
      cards: updatedCards, 
      flippedCards: newFlippedCards,
      moves: newFlippedCards.length === 2 ? moves + 1 : moves
    });

    // If only one card is flipped, do nothing more
    if (newFlippedCards.length < 2) return;

    // Two cards are flipped, check for a match
    const [firstId, secondId] = newFlippedCards;
    const firstCard = updatedCards.find(c => c.id === firstId);
    const secondCard = updatedCards.find(c => c.id === secondId);

    if (firstCard && secondCard && firstCard.pokemonId === secondCard.pokemonId) {
      // Match found
      setTimeout(() => {
        const currentState = get();
        const matchedCards = currentState.cards.map(c =>
          c.id === firstId || c.id === secondId
            ? { ...c, isMatched: true }
            : c
        );
        
        const newMatches = currentState.matches + 1;
        const { pairs } = DIFFICULTY_SETTINGS[currentState.difficulty];
        
        set({
          cards: matchedCards, 
          flippedCards: [], 
          matches: newMatches,
          gameStatus: newMatches === pairs ? 'won' : 'playing'
        });
      }, 600);
    } else {
      // Not a match, flip them back after 1 second
      setTimeout(() => {
        const currentState = get();
        const resetCards = currentState.cards.map(c =>
          c.id === firstId || c.id === secondId
            ? { ...c, isFlipped: false }
            : c
        );
        
        set({
          cards: resetCards,
          flippedCards: []
        });
      }, 1000);
    }
  },

  // decrement timer
  decrementTimer: () => {
    const { timer, gameStatus } = get();

    if (gameStatus !== "playing") return;
    
    const newTimer = timer - 1;
    
    // check if time is up
    if (newTimer <= 0) {
      set({ timer: 0, gameStatus: "lost" });
    } else {
      set({ timer: newTimer });
    }
  },

  // reset game to initial state
  resetGame: () => {
     const { playerName } = get(); // Preserve current name
    set({
      gameStatus: "setup",
      cards: [],
      flippedCards: [],
      moves: 0,
      matches: 0,
      timer: 0,
       playerName: playerName, 
    });
  },
}));