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
import { soundManager } from "../../utils/soundUtils";
import {
  CheckIcon,
  FlameIcon,
  ShareIcon,
  SparklesIcon,
  StarIcon,
  TrophyIcon,
} from "../UI/Icons";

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
  const lastRewards = useGameStore((state) => state.lastRewards);

  const activePlayerKey = useTrainerStore((state) => state.activePlayerKey);
  const profiles = useTrainerStore((state) => state.profiles);
  const pokemonCatalog = useTrainerStore((state) => state.pokemonCatalog);
  const seenHints = useTrainerStore((state) => state.seenHints);
  const markHintSeen = useTrainerStore((state) => state.markHintSeen);
  const activeProfile = activePlayerKey ? profiles[activePlayerKey] : undefined;
  const playerName = activeProfile?.displayName || "";

  const navigate = useNavigate();
  const [copiedShare, setCopiedShare] = useState(false);

  const hasGameEnded = gameStatus === "won" || gameStatus === "lost";
  const isWin = gameStatus === "won";
  const timeUsed = Math.max(0, timeLimit - timer);
  const result: "won" | "lost" = isWin ? "won" : "lost";

  const handleRestart = useCallback(async () => {
    if (isWin && gameMode === "classic" && !seenHints.dailyTeaser) {
      markHintSeen("dailyTeaser");
    }
    resetGame();
    await startGame();
  }, [isWin, gameMode, seenHints.dailyTeaser, markHintSeen, resetGame, startGame]);

  const handleMainMenu = useCallback(() => {
    if (isWin && gameMode === "classic" && !seenHints.dailyTeaser) {
      markHintSeen("dailyTeaser");
    }
    resetGame();
    soundManager.playMenuMusic();
    navigate("/");
  }, [isWin, gameMode, seenHints.dailyTeaser, markHintSeen, resetGame, navigate]);

  const handleViewScores = useCallback(() => {
    if (isWin && gameMode === "classic" && !seenHints.dailyTeaser) {
      markHintSeen("dailyTeaser");
    }
    resetGame();
    soundManager.playMenuMusic();
    navigate("/scores", { replace: true });
  }, [isWin, gameMode, seenHints.dailyTeaser, markHintSeen, resetGame, navigate]);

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

  const shinyPokemon =
    lastRewards?.shinyUnlockedId !== null && lastRewards?.shinyUnlockedId !== undefined
      ? pokemonCatalog[lastRewards.shinyUnlockedId]
      : undefined;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative overflow-hidden bg-[#181326]/92 backdrop-blur-md border-2 border-purple-400/35 rounded-xl p-6 sm:p-7 max-w-[500px] w-full shadow-[0_12px_40px_rgba(0,0,0,0.65)] max-h-[92dvh] overflow-y-auto">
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
        <div className="text-center mb-4 relative z-10">
          <div className="mb-2 flex items-center justify-center">
            {isWin ? (
              <img src={winIcon} alt="Win" className="h-24 w-36 object-contain" />
            ) : (
              <img src={lostIcon} alt="Lost" className="h-24 w-36 object-contain" />
            )}
          </div>

          {/* 1-3 Star Rating on Win */}
          {isWin && lastRewards && (
            <div className="flex items-center justify-center gap-1.5 mb-2">
              {[1, 2, 3].map((starNum) => {
                const earned = starNum <= lastRewards.stars;
                return (
                  <StarIcon
                    key={starNum}
                    size={24}
                    filled={earned}
                    className={
                      earned ? "text-amber-400 drop-shadow" : "text-slate-600"
                    }
                  />
                );
              })}
            </div>
          )}

          <h2
            className={`font-display text-3xl font-bold tracking-tight ${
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
        <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5 mb-4 grid grid-cols-3 gap-3 text-center">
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

        {/* Phase B Rewards Panel (XP, Streak, Pokédex & Daily Shiny) */}
        {isWin && lastRewards && (
          <div className="bg-[#100c18] border border-amber-400/25 rounded-lg p-3.5 mb-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-display font-bold tabular-nums">
                  +{lastRewards.xpEarned} XP
                </span>
                {gameMode === "daily" && (
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-amber-300 font-semibold">
                    2× Daily Bonus
                  </span>
                )}
              </div>

              <span className="text-slate-300 font-medium">
                {lastRewards.newlyCaughtIds.length > 0
                  ? `+${lastRewards.newlyCaughtIds.length} Caught`
                  : "All Board Pokémon Caught"}
              </span>
            </div>

            {lastRewards.newlyCaughtIds.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {lastRewards.newlyCaughtIds.map((id) => {
                  const mon = pokemonCatalog[id];
                  if (!mon) return null;
                  return (
                    <div
                      key={id}
                      className="flex items-center gap-1.5 px-2 py-1 rounded bg-white/5 border border-white/10 text-xs text-slate-200 capitalize"
                    >
                      <img src={mon.sprite} alt={mon.name} className="w-5 h-5 object-contain" />
                      <span>{mon.name}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {gameMode === "classic" && !seenHints.dailyTeaser && (
              <div className="pt-2 border-t border-white/10 text-xs text-amber-200 flex items-center gap-2">
                <SparklesIcon size={14} className="text-amber-300 flex-shrink-0" />
                <span>
                  Daily Challenge unlocked on Home — 40 cards for 2× XP &amp; a guaranteed Shiny!
                </span>
              </div>
            )}

            {gameMode === "daily" && (
              <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
                <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
                  <FlameIcon size={15} />
                  <span>{lastRewards.streakCurrent}-Day Win Streak</span>
                </span>
                <span className="text-slate-400 tabular-nums">
                  Best: {lastRewards.streakBest}d
                </span>
              </div>
            )}

            {shinyPokemon && (
              <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <div className="w-12 h-12 rounded-lg bg-amber-500/10 border border-amber-400/35 p-1 flex items-center justify-center flex-shrink-0">
                  <img
                    src={shinyPokemon.shinySprite || shinyPokemon.sprite}
                    alt={`${shinyPokemon.name} Shiny`}
                    onError={(e) => {
                      if (e.currentTarget.src !== shinyPokemon.sprite) {
                        e.currentTarget.src = shinyPokemon.sprite;
                      }
                    }}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold uppercase tracking-wide">
                    <SparklesIcon size={14} />
                    <span>Daily Shiny Unlocked</span>
                  </div>
                  <p className="text-white text-sm font-semibold capitalize truncate">
                    #{String(shinyPokemon.id).padStart(3, "0")} {shinyPokemon.name}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mb-3">
          {gameMode === "daily" ? (
            <button
              type="button"
              onClick={handleShareDaily}
              className="flex-1 py-2.5 px-5 bg-[#D4742a] hover:bg-[#e5893f] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 text-white font-semibold rounded-lg border-b-2 border-[#924a13] shadow-md transition-all flex items-center justify-center gap-2 text-sm"
            >
              {copiedShare ? <CheckIcon size={16} /> : <ShareIcon size={16} />}
              <span>{copiedShare ? "Copied Result" : "Share Daily Result"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRestart}
              className="flex-1 py-2.5 px-5 bg-[#D4742a] hover:bg-[#e5893f] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 text-white font-semibold rounded-lg border-b-2 border-[#924a13] shadow-md transition-all text-sm"
            >
              Play Again
            </button>
          )}
          <button
            type="button"
            onClick={handleMainMenu}
            className="flex-1 py-2.5 px-5 bg-white/5 hover:bg-white/15 hover:border-white/30 text-slate-200 hover:text-white active:scale-[0.98] font-semibold rounded-lg border border-white/15 transition-all text-sm"
          >
            Main Menu
          </button>
        </div>

        {/* Link to dedicated Scores Screen */}
        <button
          type="button"
          onClick={handleViewScores}
          className="w-full py-2 px-4 rounded-lg text-xs font-semibold text-amber-300/90 hover:text-amber-200 hover:bg-amber-500/15 border border-amber-400/20 hover:border-amber-400/45 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <TrophyIcon size={15} />
          <span>View {playerName}&apos;s Scoreboard &amp; Pokédex</span>
        </button>
      </div>
    </div>
  );
});

GameResultModal.displayName = "GameResultModal";
