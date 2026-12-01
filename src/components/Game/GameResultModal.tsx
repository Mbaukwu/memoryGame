import { memo, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import winIcon from "../../assets/images/2.svg";
import lostIcon from "../../assets/images/lostIcon2.svg";
import { GENERATION_CONFIG } from "../../constants/gameConstants";
import { useGameStore } from "../../stores/gameStore";
import { useTrainerStore } from "../../stores/trainerStore";
import {
  formatDailyShareText,
  formatSecondsToClock,
  getTodayDateKey,
} from "../../utils/gameUtils";
import { CheckIcon, ShareIcon, TrophyIcon } from "../UI/Icons";

const CONFETTI_PIECES = [
  { left: "8%", delay: "0s", color: "bg-amber-400" },
  { left: "18%", delay: "0.2s", color: "bg-emerald-400" },
  { left: "30%", delay: "0.1s", color: "bg-pink-400" },
  { left: "44%", delay: "0.35s", color: "bg-sky-400" },
  { left: "58%", delay: "0.15s", color: "bg-yellow-300" },
  { left: "70%", delay: "0.25s", color: "bg-purple-400" },
  { left: "82%", delay: "0.05s", color: "bg-orange-400" },
  { left: "92%", delay: "0.3s", color: "bg-teal-300" },
];

export const GameResultModal = memo(() => {
  const gameStatus = useGameStore((state) => state.gameStatus);
  const resetGame = useGameStore((state) => state.resetGame);
  const startGame = useGameStore((state) => state.startGame);
  const moves = useGameStore((state) => state.moves);
  const matches = useGameStore((state) => state.matches);
  const timer = useGameStore((state) => state.timer);
  const timeLimit = useGameStore((state) => state.timeLimit);
  const difficulty = useGameStore((state) => state.difficulty);
  const generation = useGameStore((state) => state.generation);
  const gameMode = useGameStore((state) => state.gameMode);

  const activePlayerKey = useTrainerStore((state) => state.activePlayerKey);
  const profiles = useTrainerStore((state) => state.profiles);
  const activeProfile = activePlayerKey ? profiles[activePlayerKey] : undefined;
  const playerName = activeProfile?.displayName || "";

  const navigate = useNavigate();
  const [copiedShare, setCopiedShare] = useState(false);

  const hasGameEnded = gameStatus === "won" || gameStatus === "lost";
  const isWin = gameStatus === "won";
  const timeUsed = Math.max(0, timeLimit - timer);
  const result: "won" | "lost" = isWin ? "won" : "lost";

  const handleRestart = useCallback(async () => {
    resetGame();
    await startGame();
  }, [resetGame, startGame]);

  const handleMainMenu = useCallback(() => {
    resetGame();
    navigate("/");
  }, [resetGame, navigate]);

  const handleViewScores = useCallback(() => {
    resetGame();
    navigate("/scores");
  }, [resetGame, navigate]);

  const dailyAttempts = activeProfile?.dailyAttempts;
  const streakCount = activeProfile?.dailyStreak?.current;

  const handleShareDaily = useCallback(async () => {
    const todayKey = getTodayDateKey();
    const record = dailyAttempts?.[todayKey] ?? {
      dateKey: todayKey,
      completed: true,
      result,
      moves,
      timeLeft: timer,
      playerName,
    };
    try {
      await navigator.clipboard.writeText(formatDailyShareText(record, streakCount));
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }, [dailyAttempts, streakCount, result, moves, timer, playerName]);

  if (!hasGameEnded) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative overflow-hidden bg-[#181326]/88 backdrop-blur-md border-2 border-purple-400/35 rounded-xl p-6 sm:p-8 max-w-[480px] w-full shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
        {/* Victory Confetti */}
        {isWin && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden">
            {CONFETTI_PIECES.map((piece, idx) => (
              <span
                key={idx}
                className={`absolute top-0 w-2.5 h-4 rounded-sm ${piece.color} animate-confetti`}
                style={{ left: piece.left, animationDelay: piece.delay }}
              />
            ))}
          </div>
        )}

        {/* Outcome Header */}
        <div className="text-center mb-6 relative z-10">
          <div className="mb-3 flex items-center justify-center">
            {isWin ? (
              <img src={winIcon} alt="Win" className="h-28 w-40 object-contain" />
            ) : (
              <img src={lostIcon} alt="Lost" className="h-28 w-40 object-contain" />
            )}
          </div>
          <h2
            className={`font-display text-3xl sm:text-4xl font-bold tracking-tight ${
              isWin ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {isWin ? "Victory!" : "Time's Up"}
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            {playerName}
            {gameMode === "daily"
              ? ` · Daily Challenge (${getTodayDateKey()})`
              : ` · ${difficulty.toUpperCase()} / ${GENERATION_CONFIG[generation].label}`}
          </p>
        </div>

        {/* Single-Game Result Breakdown */}
        <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 mb-6 grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Moves</p>
            <p className="font-display text-xl font-bold text-white tabular-nums mt-0.5">
              {moves}
            </p>
          </div>
          <div className="border-x border-white/10">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Matches</p>
            <p className="font-display text-xl font-bold text-white tabular-nums mt-0.5">
              {matches}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Time Used</p>
            <p className="font-display text-xl font-bold text-[#e2853a] tabular-nums mt-0.5">
              {formatSecondsToClock(timeUsed)}
            </p>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mb-3">
          {gameMode === "daily" ? (
            <button
              type="button"
              onClick={handleShareDaily}
              className="flex-1 py-2.5 px-5 bg-[#D4742a] hover:bg-[#df8036] text-white font-semibold rounded-lg border-b-2 border-[#924a13] transition-all flex items-center justify-center gap-2 text-sm"
            >
              {copiedShare ? <CheckIcon size={16} /> : <ShareIcon size={16} />}
              <span>{copiedShare ? "Copied Result" : "Share Daily Result"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRestart}
              className="flex-1 py-2.5 px-5 bg-[#D4742a] hover:bg-[#df8036] text-white font-semibold rounded-lg border-b-2 border-[#924a13] transition-all text-sm"
            >
              Play Again
            </button>
          )}
          <button
            type="button"
            onClick={handleMainMenu}
            className="flex-1 py-2.5 px-5 bg-white/5 hover:bg-white/10 text-slate-200 font-semibold rounded-lg border border-white/15 transition-all text-sm"
          >
            Main Menu
          </button>
        </div>

        {/* Link to dedicated Scores Screen */}
        <button
          type="button"
          onClick={handleViewScores}
          className="w-full py-2 px-4 rounded-lg text-xs font-semibold text-amber-300/90 hover:text-amber-200 hover:bg-amber-500/10 border border-amber-400/20 transition-colors flex items-center justify-center gap-2"
        >
          <TrophyIcon size={15} />
          <span>View {playerName}&apos;s Scoreboard</span>
        </button>
      </div>
    </div>
  );
});

GameResultModal.displayName = "GameResultModal";
