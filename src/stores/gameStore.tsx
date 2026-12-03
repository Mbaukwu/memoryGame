import { create } from "zustand";
import {
  DAILY_CHALLENGE_DIFFICULTY,
  DIFFICULTY_SETTINGS,
  GENERATION_CONFIG,
  HARD_SHUFFLE_INTERVAL_SECONDS,
  SHUFFLE_WARNING_SECONDS,
} from "../constants/gameConstants";
import { type IGameState } from "../types/gameType";
import {
  areCardsMatching,
  createGameCards,
  createSeededRng,
  shuffleCards,
  shuffleUnmatchedOnly,
} from "../utils/gameLogic";
import { getTodayDateKey } from "../utils/gameUtils";
import { getPokemon } from "../utils/getPokemon";
import { soundManager } from "../utils/soundUtils";
import { useTrainerStore } from "./trainerStore";

let matchTimeoutId: ReturnType<typeof setTimeout> | null = null;
let shakeTimeoutId: ReturnType<typeof setTimeout> | null = null;
let mismatchTimeoutId: ReturnType<typeof setTimeout> | null = null;
let shuffleEndTimeoutId: ReturnType<typeof setTimeout> | null = null;
let sparkleTimeoutId: ReturnType<typeof setTimeout> | null = null;
let flipCountdownIntervalId: ReturnType<typeof setInterval> | null = null;

function clearFlipCountdown(): void {
  if (flipCountdownIntervalId !== null) {
    clearInterval(flipCountdownIntervalId);
    flipCountdownIntervalId = null;
  }
}

function clearAllPendingTimers(): void {
  clearFlipCountdown();
  if (matchTimeoutId !== null) {
    clearTimeout(matchTimeoutId);
    matchTimeoutId = null;
  }
  if (shakeTimeoutId !== null) {
    clearTimeout(shakeTimeoutId);
    shakeTimeoutId = null;
  }
  if (mismatchTimeoutId !== null) {
    clearTimeout(mismatchTimeoutId);
    mismatchTimeoutId = null;
  }
  if (shuffleEndTimeoutId !== null) {
    clearTimeout(shuffleEndTimeoutId);
    shuffleEndTimeoutId = null;
  }
  if (sparkleTimeoutId !== null) {
    clearTimeout(sparkleTimeoutId);
    sparkleTimeoutId = null;
  }
}

export const useGameStore = create<IGameState>((set, get) => ({
  gameId: 0,
  difficulty: "medium",
  generation: useTrainerStore.getState().selectedGeneration,
  gameMode: "classic",

  gameStatus: "setup",
  cards: [],
  flippedCards: [],
  moves: 0,
  matches: 0,
  timer: 0,
  timeLimit: DIFFICULTY_SETTINGS.medium.timeLimit,

  flipTimerRemaining: 0,
  flipTimerTotal: 0,

  shuffleCountdown: null,
  isShuffling: false,
  hasDoneHalfwayShuffle: false,

  isLoading: false,
  error: null,
  lastRewards: null,

  configureGame: ({ difficulty, generation, gameMode }) => {
    clearAllPendingTimers();
    const isDaily = gameMode === "daily";
    const effectiveDifficulty = isDaily ? DAILY_CHALLENGE_DIFFICULTY : difficulty;
    const effectiveGeneration = isDaily ? "all" : generation;
    const { timeLimit } = DIFFICULTY_SETTINGS[effectiveDifficulty];

    set({
      difficulty: effectiveDifficulty,
      generation: effectiveGeneration,
      gameMode: isDaily ? "daily" : "classic",
      timeLimit,
      gameStatus: "setup",
      cards: [],
      flippedCards: [],
      moves: 0,
      matches: 0,
      timer: timeLimit,
      flipTimerRemaining: 0,
      flipTimerTotal: 0,
      shuffleCountdown: null,
      isShuffling: false,
      hasDoneHalfwayShuffle: false,
      error: null,
      lastRewards: null,
    });
  },

  startGame: async () => {
    if (get().isLoading) return;

    clearAllPendingTimers();

    const { difficulty, generation, gameMode } = get();
    const { pairs, timeLimit } = DIFFICULTY_SETTINGS[difficulty];
    const isDaily = gameMode === "daily";

    set({
      isLoading: true,
      error: null,
      gameStatus: "setup",
      cards: [],
      flippedCards: [],
      moves: 0,
      matches: 0,
      flipTimerRemaining: 0,
      flipTimerTotal: 0,
      shuffleCountdown: null,
      isShuffling: false,
      hasDoneHalfwayShuffle: false,
      lastRewards: null,
    });

    try {
      const genConfig = isDaily ? GENERATION_CONFIG.all : GENERATION_CONFIG[generation];
      const rng = isDaily
        ? createSeededRng(`memory-monsters-${getTodayDateKey()}`)
        : Math.random;

      const pokemonList = await getPokemon(pairs, {
        minId: genConfig.minId,
        maxId: genConfig.maxId,
        rng,
      });

      const gameCards = createGameCards(pokemonList);
      const shuffledCards = shuffleCards(gameCards, rng);

      set({
        gameId: Date.now(),
        cards: shuffledCards,
        gameStatus: "playing",
        isLoading: false,
        timer: timeLimit,
        timeLimit,
        moves: 0,
        matches: 0,
        flippedCards: [],
        error: null,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load Pokémon cards.";
      console.error("Error fetching Pokémon:", error);
      set({ isLoading: false, error: message });
    }
  },

  flipCard: (cardId) => {
    const { flippedCards, cards, moves, gameStatus, isShuffling, difficulty } = get();

    if (gameStatus !== "playing" || isShuffling) return;
    if (flippedCards.length >= 2) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    soundManager.playFlip();

    const newFlippedCards = [...flippedCards, cardId];
    const updatedCards = cards.map((c) =>
      c.id === cardId ? { ...c, isFlipped: true, isMismatched: false } : c
    );

    set({
      cards: updatedCards,
      flippedCards: newFlippedCards,
      moves: newFlippedCards.length === 2 ? moves + 1 : moves,
    });

    // Card 1 flipped: start per-card flip countdown if enabled for this difficulty
    if (newFlippedCards.length === 1) {
      const flipLimit = DIFFICULTY_SETTINGS[difficulty].flipTimerSeconds;
      clearFlipCountdown();

      if (flipLimit !== null) {
        set({
          flipTimerTotal: flipLimit,
          flipTimerRemaining: flipLimit,
        });

        flipCountdownIntervalId = setInterval(() => {
          const current = get();
          if (current.gameStatus !== "playing") return;
          if (current.flippedCards.length !== 1 || current.flippedCards[0] !== cardId) {
            clearFlipCountdown();
            return;
          }

          const nextRemaining = Math.max(
            0,
            Number((current.flipTimerRemaining - 0.1).toFixed(1))
          );

          if (nextRemaining <= 0) {
            clearFlipCountdown();
            soundManager.playTimeoutFlip();
            set({
              cards: current.cards.map((c) =>
                c.id === cardId ? { ...c, isFlipped: false } : c
              ),
              flippedCards: [],
              flipTimerRemaining: 0,
              flipTimerTotal: 0,
            });
          } else {
            set({ flipTimerRemaining: nextRemaining });
          }
        }, 100);
      }
      return;
    }

    // Card 2 flipped: cancel flip countdown immediately
    clearFlipCountdown();
    set({ flipTimerRemaining: 0, flipTimerTotal: 0 });

    const [firstId, secondId] = newFlippedCards;
    const firstCard = updatedCards.find((c) => c.id === firstId);
    const secondCard = updatedCards.find((c) => c.id === secondId);

    if (areCardsMatching(firstCard, secondCard)) {
      matchTimeoutId = setTimeout(() => {
        matchTimeoutId = null;
        const currentState = get();
        const matchedCards = currentState.cards.map((c) =>
          c.id === firstId || c.id === secondId
            ? { ...c, isMatched: true, justMatched: true }
            : c
        );

        const newMatches = currentState.matches + 1;
        const { pairs } = DIFFICULTY_SETTINGS[currentState.difficulty];
        const didWin = newMatches === pairs;

        let rewards = currentState.lastRewards;
        if (didWin) {
          clearAllPendingTimers();
          soundManager.playVictory();
          rewards = useTrainerStore.getState().recordCompletedMatch({
            gameId: currentState.gameId,
            difficulty: currentState.difficulty,
            generation: currentState.generation,
            gameMode: currentState.gameMode,
            result: "won",
            moves: currentState.moves,
            matches: newMatches,
            timeRemaining: currentState.timer,
            timeLimit: currentState.timeLimit,
            cards: matchedCards,
            dateKey: getTodayDateKey(),
          });
        } else {
          soundManager.playMatch();
          sparkleTimeoutId = setTimeout(() => {
            sparkleTimeoutId = null;
            set((state) => ({
              cards: state.cards.map((c) =>
                c.id === firstId || c.id === secondId ? { ...c, justMatched: false } : c
              ),
            }));
          }, 650);
        }

        set({
          cards: matchedCards,
          flippedCards: [],
          matches: newMatches,
          shuffleCountdown: didWin ? null : currentState.shuffleCountdown,
          gameStatus: didWin ? "won" : currentState.gameStatus,
          lastRewards: rewards,
        });
      }, 450);
    } else {
      shakeTimeoutId = setTimeout(() => {
        shakeTimeoutId = null;
        soundManager.playMismatch();
        set((state) => ({
          cards: state.cards.map((c) =>
            c.id === firstId || c.id === secondId ? { ...c, isMismatched: true } : c
          ),
        }));
      }, 380);

      mismatchTimeoutId = setTimeout(() => {
        mismatchTimeoutId = null;
        set((state) => ({
          cards: state.cards.map((c) =>
            c.id === firstId || c.id === secondId
              ? { ...c, isFlipped: false, isMismatched: false }
              : c
          ),
          flippedCards: [],
        }));
      }, 950);
    }
  },

  shuffleUnmatchedCards: () => {
    const state = get();
    if (state.gameStatus !== "playing") return;

    clearFlipCountdown();
    if (shakeTimeoutId !== null) {
      clearTimeout(shakeTimeoutId);
      shakeTimeoutId = null;
    }
    if (mismatchTimeoutId !== null) {
      clearTimeout(mismatchTimeoutId);
      mismatchTimeoutId = null;
    }

    const nextCards = shuffleUnmatchedOnly(state.cards);
    if (nextCards === state.cards) return;

    soundManager.playShuffleExecute();

    set({
      cards: nextCards,
      flippedCards: [],
      flipTimerRemaining: 0,
      flipTimerTotal: 0,
      shuffleCountdown: null,
      isShuffling: true,
    });

    if (shuffleEndTimeoutId !== null) {
      clearTimeout(shuffleEndTimeoutId);
    }
    shuffleEndTimeoutId = setTimeout(() => {
      shuffleEndTimeoutId = null;
      set({ isShuffling: false });
    }, 450);
  },

  decrementTimer: () => {
    const state = get();
    if (state.gameStatus !== "playing") return;

    const newTimer = state.timer - 1;

    if (newTimer <= 0) {
      clearAllPendingTimers();
      soundManager.playGameOver();
      useTrainerStore.getState().recordCompletedMatch({
        gameId: state.gameId,
        difficulty: state.difficulty,
        generation: state.generation,
        gameMode: state.gameMode,
        result: "lost",
        moves: state.moves,
        matches: state.matches,
        timeRemaining: 0,
        timeLimit: state.timeLimit,
        cards: state.cards,
        dateKey: getTodayDateKey(),
      });
      set({
        timer: 0,
        gameStatus: "lost",
        shuffleCountdown: null,
        flipTimerRemaining: 0,
        flipTimerTotal: 0,
      });
      return;
    }

    const { shuffleMode, pairs } = DIFFICULTY_SETTINGS[state.difficulty];
    const hasEnoughUnmatched = pairs - state.matches >= 2;

    if (hasEnoughUnmatched && shuffleMode === "halfway" && !state.hasDoneHalfwayShuffle) {
      const halfwayTime = Math.floor(state.timeLimit / 2);
      if (newTimer <= halfwayTime) {
        set({ timer: newTimer, hasDoneHalfwayShuffle: true, shuffleCountdown: null });
        get().shuffleUnmatchedCards();
        return;
      }
      if (newTimer <= halfwayTime + SHUFFLE_WARNING_SECONDS) {
        soundManager.playShuffleWarning();
        set({ timer: newTimer, shuffleCountdown: newTimer - halfwayTime });
        return;
      }
    } else if (hasEnoughUnmatched && shuffleMode === "interval") {
      const remainder = newTimer % HARD_SHUFFLE_INTERVAL_SECONDS;
      if (remainder === 0 && newTimer < state.timeLimit) {
        set({ timer: newTimer, shuffleCountdown: null });
        get().shuffleUnmatchedCards();
        return;
      }
      if (
        remainder > 0 &&
        remainder <= SHUFFLE_WARNING_SECONDS &&
        newTimer > SHUFFLE_WARNING_SECONDS
      ) {
        soundManager.playShuffleWarning();
        set({ timer: newTimer, shuffleCountdown: remainder });
        return;
      }
    }

    set({ timer: newTimer, shuffleCountdown: null });
  },

  pauseGame: () => {
    if (get().gameStatus !== "playing") return;
    set({ gameStatus: "paused" });
  },

  resumeGame: () => {
    if (get().gameStatus !== "paused") return;
    set({ gameStatus: "playing" });
  },

  resetGame: () => {
    clearAllPendingTimers();
    const { difficulty, generation, gameMode } = get();
    const { timeLimit } = DIFFICULTY_SETTINGS[difficulty];

    set({
      gameStatus: "setup",
      cards: [],
      flippedCards: [],
      moves: 0,
      matches: 0,
      timer: timeLimit,
      timeLimit,
      flipTimerRemaining: 0,
      flipTimerTotal: 0,
      shuffleCountdown: null,
      isShuffling: false,
      hasDoneHalfwayShuffle: false,
      isLoading: false,
      error: null,
      lastRewards: null,
      difficulty,
      generation,
      gameMode,
    });
  },
}));
