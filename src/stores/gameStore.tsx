import { create } from "zustand";
import {
  DIFFICULTY_SETTINGS,
  GENERATION_CONFIG,
  HARD_SHUFFLE_INTERVAL_SECONDS,
  SHUFFLE_WARNING_SECONDS,
} from "../constants/gameConstants";
import { type ICard, type IGameState } from "../types/gameType";
import {
  createGameCards,
  createSeededRng,
  getTodayDateKey,
  shuffleCards,
} from "../utils/gameUtils";
import { getPokemon } from "../utils/getPokemon";
import { soundManager } from "../utils/soundUtils";
import {
  loadDailyAttempt,
  loadGenerationPreference,
  loadPlayerName,
  loadSoundPreference,
  saveDailyAttempt,
  saveGenerationPreference,
  savePlayerName,
  saveScore,
  saveSoundPreference,
} from "../utils/storageUtils";

const initialSoundEnabled = loadSoundPreference();
soundManager.setEnabled(initialSoundEnabled);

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

function persistEndGameScore(state: IGameState, result: "won" | "lost", timeLeft: number): void {
  const timeUsed = Math.max(0, state.timeLimit - timeLeft);

  saveScore({
    id: state.gameId,
    playerName: state.playerName,
    difficulty: state.difficulty,
    generation: state.generation,
    gameMode: state.gameMode,
    moves: state.moves,
    matches: result === "won" ? DIFFICULTY_SETTINGS[state.difficulty].pairs : state.matches,
    result,
    timeUsed,
    date: new Date().toISOString(),
  });

  if (state.gameMode === "daily") {
    const todayKey = getTodayDateKey();
    if (!loadDailyAttempt(todayKey)) {
      saveDailyAttempt({
        dateKey: todayKey,
        completed: true,
        result,
        moves: state.moves,
        timeLeft,
        playerName: state.playerName,
      });
    }
  }
}

export const useGameStore = create<IGameState>((set, get) => ({
  gameId: 0,
  playerName: loadPlayerName(),
  difficulty: "medium",
  generation: loadGenerationPreference(),
  soundEnabled: initialSoundEnabled,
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

  setPlayerInfo: (info) => {
    clearAllPendingTimers();
    const isDaily = info.gameMode === "daily";
    const effectiveDifficulty = isDaily ? "hard" : info.difficulty;
    const effectiveGeneration = isDaily ? "all" : info.generation;
    const { timeLimit } = DIFFICULTY_SETTINGS[effectiveDifficulty];

    savePlayerName(info.name.trim());
    saveSoundPreference(info.soundEnabled);
    if (!isDaily) {
      saveGenerationPreference(effectiveGeneration);
    }
    soundManager.setEnabled(info.soundEnabled);

    set({
      playerName: info.name.trim(),
      difficulty: effectiveDifficulty,
      generation: effectiveGeneration,
      soundEnabled: info.soundEnabled,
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
    });
  },

  setSoundEnabled: (enabled) => {
    saveSoundPreference(enabled);
    soundManager.setEnabled(enabled);
    set({ soundEnabled: enabled });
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
    });

    try {
      const genConfig = isDaily ? GENERATION_CONFIG.all : GENERATION_CONFIG[generation];
      const rng = isDaily ? createSeededRng(`memory-monsters-${getTodayDateKey()}`) : Math.random;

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
      const message = error instanceof Error ? error.message : "Failed to load Pokémon cards.";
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

    if (firstCard && secondCard && firstCard.pokemonId === secondCard.pokemonId) {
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

        if (didWin) {
          clearAllPendingTimers();
          soundManager.playVictory();
          persistEndGameScore(currentState, "won", currentState.timer);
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
        });
      }, 450);
    } else {
      // Trigger mismatch shake before flipping back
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

    const unmatchedIndices: number[] = [];
    const unmatchedCards: ICard[] = [];

    state.cards.forEach((card, index) => {
      if (!card.isMatched) {
        unmatchedIndices.push(index);
        unmatchedCards.push({
          ...card,
          isFlipped: false,
          isMismatched: false,
        });
      }
    });

    if (unmatchedCards.length < 4) return;

    const shuffledUnmatched = shuffleCards(unmatchedCards);
    const nextCards = [...state.cards];
    unmatchedIndices.forEach((boardIndex, idx) => {
      nextCards[boardIndex] = shuffledUnmatched[idx];
    });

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
      persistEndGameScore(state, "lost", 0);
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
    const { playerName, difficulty, generation, soundEnabled, gameMode } = get();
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
      playerName,
      difficulty,
      generation,
      soundEnabled,
      gameMode,
    });
  },
}));
