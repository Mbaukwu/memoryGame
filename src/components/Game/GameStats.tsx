import { memo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { DIFFICULTY_SETTINGS, GENERATION_CONFIG } from "../../constants/gameConstants";
import { useGameStore } from "../../stores/gameStore";
import { useTrainerStore } from "../../stores/trainerStore";
import { formatSecondsToClock } from "../../utils/gameUtils";
import { soundManager } from "../../utils/soundUtils";
import {
  CalendarIcon,
  MusicIcon,
  PauseIcon,
  PlayIcon,
  TrainerIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from "../UI/Icons";

export const GameStats = memo(() => {
  const navigate = useNavigate();
  const timer = useGameStore((state) => state.timer);
  const moves = useGameStore((state) => state.moves);
  const matches = useGameStore((state) => state.matches);
  const difficulty = useGameStore((state) => state.difficulty);
  const generation = useGameStore((state) => state.generation);
  const gameMode = useGameStore((state) => state.gameMode);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const timeLimit = useGameStore((state) => state.timeLimit);
  const pauseGame = useGameStore((state) => state.pauseGame);
  const resumeGame = useGameStore((state) => state.resumeGame);
  const resetGame = useGameStore((state) => state.resetGame);

  const soundEnabled = useTrainerStore((state) => state.soundEnabled);
  const musicEnabled = useTrainerStore((state) => state.musicEnabled);
  const setSoundEnabled = useTrainerStore((state) => state.setSoundEnabled);
  const setMusicEnabled = useTrainerStore((state) => state.setMusicEnabled);
  const activePlayerKey = useTrainerStore((state) => state.activePlayerKey);
  const profiles = useTrainerStore((state) => state.profiles);
  const playerName = activePlayerKey ? profiles[activePlayerKey]?.displayName || "" : "";

  const { pairs } = DIFFICULTY_SETTINGS[difficulty];
  const genLabel = GENERATION_CONFIG[generation]?.label ?? "Gen 1";

  const timerColor =
    timer / timeLimit > 0.5
      ? "text-emerald-400"
      : timer / timeLimit > 0.25
        ? "text-amber-400"
        : "text-rose-500";

  const handleQuit = useCallback(() => {
    resetGame();
    soundManager.playMenuMusic();
    navigate("/", { replace: true, state: { returnedToSetup: true } });
  }, [resetGame, navigate]);

  const handleTogglePause = useCallback(() => {
    if (gameStatus === "playing") {
      pauseGame();
    } else if (gameStatus === "paused") {
      resumeGame();
    }
  }, [gameStatus, pauseGame, resumeGame]);

  const handleToggleMusic = useCallback(() => {
    void soundManager.unlockAudio();
    setMusicEnabled(!musicEnabled);
  }, [setMusicEnabled, musicEnabled]);

  const handleToggleSound = useCallback(() => {
    void soundManager.unlockAudio();
    setSoundEnabled(!soundEnabled);
  }, [setSoundEnabled, soundEnabled]);

  const canPause = gameStatus === "playing" || gameStatus === "paused";

  return (
    <div className="w-full max-w-6xl bg-[#181326]/85 backdrop-blur-md rounded-xl border border-purple-400/30 p-3 sm:p-4 md:px-6 shadow-xl flex-shrink-0 font-semibold">
      {/* Desktop Layout: Single Row */}
      <div className="hidden md:flex justify-between items-center gap-4">
        {/* Player Name */}
        <div className="text-left min-w-[140px]">
          <p className="text-slate-400 text-[11px] uppercase tracking-wider flex gap-1.5 items-center">
            <TrainerIcon size={13} className="text-[#e5893f]" />
            <span>Trainer</span>
          </p>
          <p className="font-display text-white font-bold text-lg capitalize truncate mt-0.5">
            {playerName}
          </p>
        </div>

        {/* Timer */}
        <div className="flex items-center justify-center flex-1">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Time Left</p>
            <p className={`font-display text-3xl font-bold tabular-nums ${timerColor}`}>
              {formatSecondsToClock(timer)}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 items-center">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Moves</p>
            <p className="font-display font-bold text-xl text-white tabular-nums">{moves}</p>
          </div>
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Matches</p>
            <p className="font-display font-bold text-xl text-white tabular-nums">
              {matches}/{pairs}
            </p>
          </div>
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Mode</p>
            <p className="text-[#e5893f] font-bold text-sm capitalize flex items-center gap-1 mt-0.5">
              {gameMode === "daily" ? (
                <>
                  <CalendarIcon size={14} />
                  <span>Daily (Easy)</span>
                </>
              ) : (
                <span>
                  {difficulty} · {genLabel}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleMusic}
            title={musicEnabled ? "Mute music" : "Unmute music"}
            aria-label={musicEnabled ? "Mute music" : "Unmute music"}
            className={`p-2.5 rounded-lg border transition-all active:scale-95 ${
              musicEnabled
                ? "bg-purple-500/20 hover:bg-purple-500/35 text-purple-200 border-purple-400/40 hover:border-purple-300"
                : "bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white border-white/15 hover:border-white/30"
            }`}
          >
            <MusicIcon size={17} />
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            title={soundEnabled ? "Mute sound effects" : "Unmute sound effects"}
            aria-label={soundEnabled ? "Mute sound effects" : "Unmute sound effects"}
            className={`p-2.5 rounded-lg border transition-all active:scale-95 ${
              soundEnabled
                ? "bg-[#D4742a]/20 hover:bg-[#D4742a]/35 text-[#f0a56b] border-[#e5893f]/40 hover:border-[#e5893f]"
                : "bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white border-white/15 hover:border-white/30"
            }`}
          >
            {soundEnabled ? <VolumeOnIcon size={17} /> : <VolumeOffIcon size={17} />}
          </button>

          {canPause && (
            <button
              type="button"
              onClick={handleTogglePause}
              className="px-3.5 py-2 bg-purple-600/25 hover:bg-purple-600/45 text-white rounded-lg border border-purple-400/40 hover:border-purple-300 active:scale-95 transition-all font-semibold text-sm whitespace-nowrap flex items-center gap-1.5"
            >
              {gameStatus === "paused" ? <PlayIcon size={15} /> : <PauseIcon size={15} />}
              <span>{gameStatus === "paused" ? "Resume" : "Pause"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleQuit}
            className="px-4 py-2 bg-rose-500/15 hover:bg-rose-500/35 text-rose-200 hover:text-white rounded-lg border border-rose-400/40 hover:border-rose-300 active:scale-95 transition-all font-semibold text-sm whitespace-nowrap"
          >
            Quit
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Layout: Stacked */}
      <div className="md:hidden space-y-2">
        <div className="flex justify-between items-center gap-2">
          <div className="min-w-0">
            <p className="text-slate-400 text-[10px] uppercase tracking-wider">Trainer</p>
            <p className="font-display text-white font-bold text-sm sm:text-base capitalize truncate max-w-[120px] sm:max-w-[160px]">
              {playerName}
            </p>
          </div>

          <div className="text-center min-w-0">
            <p className="text-[#e5893f] text-xs capitalize truncate">
              {gameMode === "daily" ? "Daily" : `${difficulty} · ${genLabel}`}
            </p>
          </div>

          <div className="text-right flex-shrink-0">
            <p className="text-slate-400 text-[10px] uppercase tracking-wider">Time</p>
            <p className={`font-display text-lg sm:text-xl font-bold tabular-nums ${timerColor}`}>
              {formatSecondsToClock(timer)}
            </p>
          </div>
        </div>

        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-4 tabular-nums">
            <div>
              <span className="text-slate-400 text-[10px] uppercase mr-1">Moves</span>
              <span className="font-display text-white font-bold text-sm">{moves}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase mr-1">Matches</span>
              <span className="font-display text-white font-bold text-sm">
                {matches}/{pairs}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMusic}
              aria-label={musicEnabled ? "Mute music" : "Unmute music"}
              className={`p-1.5 rounded-md border transition-all active:scale-95 ${
                musicEnabled
                  ? "bg-purple-500/20 hover:bg-purple-500/35 text-purple-200 border-purple-400/40"
                  : "bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white border-white/15"
              }`}
            >
              <MusicIcon size={15} />
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? "Mute sound effects" : "Unmute sound effects"}
              className={`p-1.5 rounded-md border transition-all active:scale-95 ${
                soundEnabled
                  ? "bg-[#D4742a]/20 hover:bg-[#D4742a]/35 text-[#f0a56b] border-[#e5893f]/40"
                  : "bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white border-white/15"
              }`}
            >
              {soundEnabled ? <VolumeOnIcon size={15} /> : <VolumeOffIcon size={15} />}
            </button>
            {canPause && (
              <button
                type="button"
                onClick={handleTogglePause}
                aria-label={gameStatus === "paused" ? "Resume game" : "Pause game"}
                className="p-1.5 bg-purple-600/30 hover:bg-purple-600/50 text-white rounded-md border border-purple-400/40 active:scale-95 transition-all"
              >
                {gameStatus === "paused" ? <PlayIcon size={15} /> : <PauseIcon size={15} />}
              </button>
            )}
            <button
              type="button"
              onClick={handleQuit}
              className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 hover:text-white rounded-md border border-rose-400/40 active:scale-95 transition-all font-semibold text-xs"
            >
              Quit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});
GameStats.displayName = "GameStats";
