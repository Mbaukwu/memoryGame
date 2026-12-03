import { memo, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import winIcon from "../../assets/images/2.svg";
import lostIcon from "../../assets/images/lostIcon2.svg";
import { DIFFICULTY_SETTINGS, GENERATION_CONFIG } from "../../constants/gameConstants";
import { useGameStore } from "../../stores/gameStore";
import { useTrainerStore } from "../../stores/trainerStore";
import {
  MAX_DAILY_ATTEMPTS,
  getDailyAttemptSummary,
} from "../../utils/gameLogic";
import {
  formatDailyShareText,
  formatSecondsToClock,
  getTodayDateKey,
} from "../../utils/gameUtils";
import { soundManager } from "../../utils/soundUtils";
import {
  PokemonDetailModal,
  type SelectedPokedexPokemon,
} from "../Pokedex/PokemonDetailModal";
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

const WIN_3STAR_COPY = [
  {
    title: "Clean Sweep!",
    subtitle: "Lightning memory — you cleared the board in record style.",
  },
  {
    title: "Champion's Run!",
    subtitle: "Sharp eyes, zero hesitation. True Monster Master form.",
  },
  {
    title: "Unstoppable!",
    subtitle: "Every pair locked in before the clock even blinked.",
  },
];

const WIN_STANDARD_COPY = [
  {
    title: "Board Cleared!",
    subtitle: "Every wild pair captured before time ran out.",
  },
  {
    title: "Monsters Caught!",
    subtitle: "Solid recall — your Pokédex just grew stronger.",
  },
  {
    title: "Quest Complete!",
    subtitle: "You outlasted the clock and claimed every match.",
  },
];

const LOSS_COPY = [
  {
    title: "They Slipped Away!",
    subtitle: "The clock hit zero before the final pairs locked in.",
  },
  {
    title: "Out of Time!",
    subtitle: "So close — one sharper flip and that board is yours.",
  },
  {
    title: "Fled Into the Grass!",
    subtitle: "Time ran out this round. Jump back in for a rematch!",
  },
];

export const GameResultModal = memo(() => {
  const gameId = useGameStore((state) => state.gameId);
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
  const [selectedPokemon, setSelectedPokemon] =
    useState<SelectedPokedexPokemon | null>(null);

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
    navigate("/", { replace: true, state: { returnedToSetup: true } });
  }, [isWin, gameMode, seenHints.dailyTeaser, markHintSeen, resetGame, navigate]);

  const handleViewScores = useCallback(() => {
    if (isWin && gameMode === "classic" && !seenHints.dailyTeaser) {
      markHintSeen("dailyTeaser");
    }
    resetGame();
    soundManager.playMenuMusic();
    navigate("/scores", { replace: true });
  }, [isWin, gameMode, seenHints.dailyTeaser, markHintSeen, resetGame, navigate]);

  const todayKey = getTodayDateKey();
  const dailyAttempts = activeProfile?.dailyAttempts;
  const todayDailyRecord = dailyAttempts?.[todayKey];
  const dailySummary = getDailyAttemptSummary(todayDailyRecord, MAX_DAILY_ATTEMPTS);
  const canRetryDaily = gameMode === "daily" && !isWin && !dailySummary.isLocked;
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

  const variantSeed = Math.abs(gameId || moves + matches);
  const outcomePool = isWin
    ? lastRewards?.stars === 3
      ? WIN_3STAR_COPY
      : WIN_STANDARD_COPY
    : LOSS_COPY;
  const outcomeCopy = outcomePool[variantSeed % outcomePool.length];
  const displaySubtitle =
    gameMode === "daily" && !isWin && dailySummary.isLocked
      ? "All 3 daily replays used — a fresh Daily board drops tomorrow."
      : outcomeCopy.subtitle;

  const totalPairs = DIFFICULTY_SETTINGS[difficulty].pairs;
  const remainingPairs = Math.max(0, totalPairs - matches);
  const progressPercent =
    totalPairs > 0 ? Math.min(100, Math.round((matches / totalPairs) * 100)) : 0;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6">
      <div className="relative overflow-hidden bg-[#181326]/95 backdrop-blur-md border-2 border-purple-400/35 rounded-2xl p-6 sm:p-8 max-w-[540px] w-full shadow-[0_14px_45px_rgba(0,0,0,0.68)] max-h-[92dvh] overflow-y-auto space-y-5">
        {/* Victory Confetti */}
        {isWin && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden">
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
        <div className="text-center relative z-10 flex flex-col items-center">
          <div className="mb-3 flex items-center justify-center">
            {isWin ? (
              <img src={winIcon} alt="Win" className="h-24 w-36 object-contain" />
            ) : (
              <img src={lostIcon} alt="Lost" className="h-24 w-36 object-contain" />
            )}
          </div>

          {/* 1-3 Star Rating on Win */}
          {isWin && lastRewards && (
            <div className="flex items-center justify-center gap-2 mb-3">
              {[1, 2, 3].map((starNum) => {
                const earned = starNum <= lastRewards.stars;
                return (
                  <StarIcon
                    key={starNum}
                    size={26}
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
            className={`font-display text-3xl sm:text-[2rem] font-bold tracking-tight leading-tight ${
              isWin ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {outcomeCopy.title}
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-2 max-w-sm leading-relaxed">
            {displaySubtitle}
          </p>
          <p className="text-slate-400 text-xs mt-2.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10">
            {playerName}
            {gameMode === "daily"
              ? ` · Daily (${todayKey})${
                  canRetryDaily
                    ? ` · ${dailySummary.replaysRemaining} ${
                        dailySummary.replaysRemaining === 1 ? "replay" : "replays"
                      } left`
                    : !isWin
                      ? " · Failed (0 replays left)"
                      : ""
                }`
              : ` · ${difficulty.toUpperCase()} / ${GENERATION_CONFIG[generation].label}`}
          </p>
        </div>

        {/* Single-Game Result Breakdown */}
        <div className="bg-[#100c18] border border-white/10 rounded-xl p-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Moves</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-white tabular-nums mt-1">
              {moves}
            </p>
          </div>
          <div className="border-x border-white/10 px-2">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Matches</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-white tabular-nums mt-1">
              {matches}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Time Used</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-[#e2853a] tabular-nums mt-1">
              {formatSecondsToClock(timeUsed)}
            </p>
          </div>
        </div>

        {/* Rewards Panel (XP, Streak, Pokédex & Daily Shiny) */}
        {isWin && lastRewards && (
          <div className="bg-[#100c18] border border-amber-400/25 rounded-xl p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-display font-bold tabular-nums">
                  +{lastRewards.xpEarned} XP
                </span>
                {gameMode === "daily" && (
                  <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-400/30 text-amber-300 font-semibold">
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
              <div className="flex flex-wrap gap-2.5 pt-1">
                {lastRewards.newlyCaughtIds.map((id) => {
                  const mon = pokemonCatalog[id];
                  if (!mon) return null;
                  const isMonShiny = Boolean(
                    activeProfile?.pokedex.shinyIds.includes(id) ||
                      lastRewards.shinyUnlockedId === id
                  );
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        setSelectedPokemon({
                          id,
                          name: mon.name,
                          sprite: mon.sprite,
                          shinySprite: mon.shinySprite,
                          isShinyUnlocked: isMonShiny,
                        })
                      }
                      title={`Inspect ${mon.name} in Pokédex`}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 hover:border-purple-400/50 active:scale-95 text-xs text-slate-200 hover:text-white capitalize transition-all"
                    >
                      <img src={mon.sprite} alt={mon.name} className="w-5 h-5 object-contain" />
                      <span>{mon.name}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {gameMode === "classic" && !seenHints.dailyTeaser && (
              <div className="pt-3 border-t border-white/10 text-xs text-amber-200 flex items-center gap-2.5">
                <SparklesIcon size={14} className="text-amber-300 flex-shrink-0" />
                <span>
                  Daily Challenge unlocked on Home — 24 cards for 2× XP &amp; a guaranteed Shiny!
                </span>
              </div>
            )}

            {gameMode === "daily" && (
              <div className="flex items-center justify-between text-xs pt-3 border-t border-white/10">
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
              <button
                type="button"
                onClick={() =>
                  setSelectedPokemon({
                    id: shinyPokemon.id,
                    name: shinyPokemon.name,
                    sprite: shinyPokemon.sprite,
                    shinySprite: shinyPokemon.shinySprite,
                    isShinyUnlocked: true,
                  })
                }
                title={`Compare Normal vs Shiny ${shinyPokemon.name}`}
                className="w-full text-left flex items-center gap-3.5 pt-3 border-t border-white/10 hover:bg-amber-500/[0.06] rounded-lg px-2 py-1.5 -mx-2 transition-all active:scale-[0.99]"
              >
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
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold uppercase tracking-wide">
                    <SparklesIcon size={14} />
                    <span>Daily Shiny Unlocked</span>
                  </div>
                  <p className="text-white text-sm font-semibold capitalize truncate mt-0.5">
                    #{String(shinyPokemon.id).padStart(3, "0")} {shinyPokemon.name} · Tap to compare
                  </p>
                </div>
              </button>
            )}
          </div>
        )}

        {/* Loss / Try Again Progress Panel */}
        {!isWin && (
          <div className="bg-[#100c18] border border-rose-400/25 rounded-xl p-4 space-y-3.5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold">Board Progress</span>
                <span className="text-rose-300 font-display font-bold tabular-nums">
                  {matches}/{totalPairs} pairs ({progressPercent}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-[#D4742a] to-amber-400 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {gameMode === "daily" ? (
              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">
                    Daily Attempts ({dailySummary.attemptsUsed}/{MAX_DAILY_ATTEMPTS})
                  </span>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: MAX_DAILY_ATTEMPTS }).map((_, idx) => {
                      const isUsed = idx < dailySummary.attemptsUsed;
                      return (
                        <span
                          key={idx}
                          className={`w-2.5 h-2.5 rounded-full border ${
                            isUsed
                              ? "bg-rose-500 border-rose-400"
                              : "bg-amber-400/20 border-amber-400/60"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {canRetryDaily
                    ? `${remainingPairs} ${remainingPairs === 1 ? "pair" : "pairs"} left! The Daily board stays identical — jump right back in.`
                    : "All 3 daily replays used — check back tomorrow for a fresh puzzle."}
                </p>
              </div>
            ) : (
              <div className="pt-3 border-t border-white/10 text-xs text-slate-300 leading-relaxed">
                {remainingPairs <= 3
                  ? `Only ${remainingPairs} ${remainingPairs === 1 ? "pair" : "pairs"} left — you nearly had them! Take another shot.`
                  : "Tip: lock in early matches fast so mid-game shuffles leave fewer cards on the board."}
              </div>
            )}
          </div>
        )}

        {/* Primary & Secondary Action Buttons */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-col sm:flex-row gap-3">
            {canRetryDaily ? (
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 py-3 px-5 bg-gradient-to-r from-[#D4742a] via-[#e5893f] to-[#D4742a] hover:from-[#e07d32] hover:via-[#f09750] hover:to-[#e07d32] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 text-white font-semibold rounded-xl border-b-4 border-[#924a13] ring-1 ring-inset ring-white/20 shadow-[0_8px_22px_-6px_rgba(212,116,42,0.6)] transition-all text-sm"
              >
                Retry Daily ({dailySummary.replaysRemaining} left)
              </button>
            ) : gameMode === "daily" ? (
              <button
                type="button"
                onClick={handleShareDaily}
                className="flex-1 py-3 px-5 bg-gradient-to-r from-[#D4742a] via-[#e5893f] to-[#D4742a] hover:from-[#e07d32] hover:via-[#f09750] hover:to-[#e07d32] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 text-white font-semibold rounded-xl border-b-4 border-[#924a13] ring-1 ring-inset ring-white/20 shadow-[0_8px_22px_-6px_rgba(212,116,42,0.6)] transition-all flex items-center justify-center gap-2 text-sm"
              >
                {copiedShare ? <CheckIcon size={16} /> : <ShareIcon size={16} />}
                <span>{copiedShare ? "Copied Result" : "Share Daily Result"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 py-3 px-5 bg-gradient-to-r from-[#D4742a] via-[#e5893f] to-[#D4742a] hover:from-[#e07d32] hover:via-[#f09750] hover:to-[#e07d32] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 text-white font-semibold rounded-xl border-b-4 border-[#924a13] ring-1 ring-inset ring-white/20 shadow-[0_8px_22px_-6px_rgba(212,116,42,0.6)] transition-all text-sm"
              >
                {isWin ? "Play Again" : "Try Again"}
              </button>
            )}
            <button
              type="button"
              onClick={handleMainMenu}
              className="flex-1 py-3 px-5 bg-white/5 hover:bg-white/15 hover:border-white/30 text-slate-200 hover:text-white active:scale-[0.98] font-semibold rounded-lg border border-white/15 transition-all text-sm"
            >
              Main Menu
            </button>
          </div>

          <button
            type="button"
            onClick={handleViewScores}
            className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-amber-300/90 hover:text-amber-200 hover:bg-amber-500/15 border border-amber-400/20 hover:border-amber-400/45 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <TrophyIcon size={15} />
            <span>View {playerName}&apos;s Scoreboard &amp; Pokédex</span>
          </button>
        </div>
      </div>

      <PokemonDetailModal
        pokemon={selectedPokemon}
        onClose={() => setSelectedPokemon(null)}
      />
    </div>
  );
});

GameResultModal.displayName = "GameResultModal";
