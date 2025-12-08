

import { useGameStore } from "../../stores/gameStore";
import { useNavigate } from "react-router-dom";
import winIcon from "../../assets/images/2.svg";
import lostIcon from "../../assets/images/lostIcon2.svg";
import type { ISavedScore } from "../../types/gameType";
import { useEffect, useMemo, useRef, useCallback, memo } from "react";
import { ScoreSection } from "./ScoreSection";
import { saveScore, clearAllScores } from "../../utils/storageUtils";

export const GameResultModal = memo(() => {
  // STORE SELECTORS
  const playerName = useGameStore((state) => state.playerName);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const resetGame = useGameStore((state) => state.resetGame);
  const startGame = useGameStore((state) => state.startGame);
  const moves = useGameStore((state) => state.moves);
  const matches = useGameStore((state) => state.matches);
  const timer = useGameStore((state) => state.timer);
  const timeLimit = useGameStore((state) => state.timeLimit);
  const difficulty = useGameStore((state) => state.difficulty);

  const navigate = useNavigate();

  // Prevent duplicate score saves
  const scoreSavedRef = useRef<boolean>(false);
// 
  const savedScoreIdRef = useRef<number | null>(null);

  // Derived values
  const hasGameEnded = gameStatus === 'won' || gameStatus === 'lost';
  const isWin = gameStatus === "won";
  const timeUsed = timeLimit - timer;
  const result: "won" | "lost" = isWin ? "won" : "lost";

  //  Save score with proper ID generation
  useEffect(() => {
    if (hasGameEnded && !scoreSavedRef.current) {
      
      const scoreId = Date.now();
      
      const score: ISavedScore = {
        id: scoreId,
        playerName,
        difficulty,
        moves,
        matches,
        result,
        timeUsed,
        date: new Date().toISOString(),
      };

      saveScore(score);
      scoreSavedRef.current = true;
      savedScoreIdRef.current = scoreId; // Store the ID
      
      console.log('Score saved with ID:', scoreId);
    }

    // Reset when game restarts
    if (gameStatus === 'playing') {
      scoreSavedRef.current = false;
      savedScoreIdRef.current = null;
    }
  }, [hasGameEnded, playerName, difficulty, moves, matches, result, timeUsed, gameStatus]);

 // Current score uses saved ID
  const currentScore = useMemo<ISavedScore>(() => ({
    id: savedScoreIdRef.current || Date.now(), // Use saved ID or fallback
    playerName,
    difficulty,
    moves,
    matches,
    result,
    timeUsed,
    date: new Date().toISOString(),
  }), [playerName, difficulty, moves, matches, result, timeUsed]);

  // Format time display
  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Restart game
  const handleRestart = useCallback(async () => {
    resetGame();
    await startGame();
  }, [resetGame, startGame]);

  // Return to main menu
  const handleMainMenu = useCallback(() => {
    resetGame();
    navigate('/');
  }, [resetGame, navigate]);

  // ✅ FIX: Clear scores (will trigger ScoreSection re-render via key change)
  const handleClearScores = useCallback(() => {
    clearAllScores();
    console.log('Scores cleared');
  }, []);

  if (!hasGameEnded) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gradient-to-br from-[#26192a] to-[#1a0d1f] border-4 border-purple-900/50 rounded-3xl p-6 sm:p-8 md:p-10 max-w-[700px] w-full shadow-2xl animate-in fade-in zoom-in duration-300">
        
        {/* Icon section */}
        <div className="text-center mb-6">
          <div className="mb-4 flex items-center justify-center p-8">
            {isWin ? (
              <img src={winIcon} alt="Win" className="h-40 w-56 object-contain" />
            ) : (
              <img src={lostIcon} alt="Lost" className="h-40 w-50 object-contain" />
            )}
          </div>
          <h2 className={`text-3xl sm:text-4xl font-bold ${isWin ? "text-green-500" : "text-red-500"} drop-shadow-lg`}>
            {isWin ? "You Won!" : "Time's Up!"}
          </h2>
        </div>

        {/* Stats section: win only */}
        {isWin && (
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 mb-6 space-y-2">
            <div className="flex justify-between text-white">
              <span className="text-white/60">Difficulty:</span>
              <span className="font-bold capitalize text-[#D4742a]">{difficulty}</span>
            </div>
            <div className="flex justify-between text-white">
              <span className="text-white/60">Moves:</span>
              <span className="font-bold">{moves}</span>
            </div>
            <div className="flex justify-between text-white">
              <span className="text-white/60">Matches:</span>
              <span className="font-bold">{matches}</span>
            </div>
            <div className="flex justify-between text-white">
              <span className="text-white/60">Time Used:</span>
              <span className="font-bold">{formatTime(timeUsed)}</span>
            </div>
          </div>
        )}

        {/* Lost message */}
        {!isWin && (
          <p className="text-white/80 text-center mb-6">
            Better luck next time! Keep practicing to improve your memory.
          </p>
        )}

        {/* Recent Scores */}
        <ScoreSection
          currentScore={currentScore}
          difficulty={difficulty}
          formatTime={formatTime}
          onClearScores={handleClearScores}
        />

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleRestart}
            className="flex-1 py-3 px-6 bg-gradient-to-r from-[#D4742a] to-[#c7732a] hover:from-[#D4742a]/80 hover:to-[#c7732a]/80 text-white font-bold rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            Play Again
          </button>
          <button
            onClick={handleMainMenu}
            className="flex-1 py-3 px-6 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border-2 border-white/30 transition-all"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
});

GameResultModal.displayName = 'GameResultModal';