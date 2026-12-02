import { yupResolver } from "@hookform/resolvers/yup";
import { memo, useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { formSchema } from "../../constants/formValidator";
import { useGameStore } from "../../stores/gameStore";
import { useTrainerStore } from "../../stores/trainerStore";
import { type GameMode, type IPlayerInfo } from "../../types/gameType";
import {
  MAX_DAILY_ATTEMPTS,
  getDailyAttemptSummary,
} from "../../utils/gameLogic";
import { soundManager } from "../../utils/soundUtils";
import {
  formatDailyShareText,
  formatSecondsToClock,
  getTodayDateKey,
} from "../../utils/gameUtils";
import {
  AlertIcon,
  BookIcon,
  CalendarIcon,
  CheckIcon,
  FlameIcon,
  PokeballIcon,
  ShareIcon,
  SparklesIcon,
  TrainerIcon,
  TrophyIcon,
} from "../UI/Icons";
import { DifficultySection } from "./DifficultySection";
import { GenerationSection } from "./GenerationSection";
import { SoundSection } from "./SoundSection";

export const PlayerForm = memo(() => {
  const configureGame = useGameStore((state) => state.configureGame);
  const difficulty = useGameStore((state) => state.difficulty);
  const isLoading = useGameStore((state) => state.isLoading);

  const activePlayerKey = useTrainerStore((state) => state.activePlayerKey);
  const profiles = useTrainerStore((state) => state.profiles);
  const selectedGeneration = useTrainerStore((state) => state.selectedGeneration);
  const soundEnabled = useTrainerStore((state) => state.soundEnabled);
  const musicEnabled = useTrainerStore((state) => state.musicEnabled);
  const setActiveProfile = useTrainerStore((state) => state.setActiveProfile);
  const setSelectedGeneration = useTrainerStore((state) => state.setSelectedGeneration);
  const setSoundEnabled = useTrainerStore((state) => state.setSoundEnabled);
  const setMusicEnabled = useTrainerStore((state) => state.setMusicEnabled);

  const activeProfile = activePlayerKey ? profiles[activePlayerKey] : undefined;
  const playerName = activeProfile?.displayName || "";

  const navigate = useNavigate();
  const [selectedMode, setSelectedMode] = useState<GameMode>("classic");
  const [copiedDaily, setCopiedDaily] = useState(false);

  useEffect(() => {
    soundManager.playMenuMusic();
  }, []);

  const todayKey = getTodayDateKey();

  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<IPlayerInfo>({
    defaultValues: {
      name: playerName,
      difficulty: difficulty || "medium",
      generation: selectedGeneration || "gen1",
      soundEnabled: soundEnabled ?? true,
      musicEnabled: musicEnabled ?? true,
    },
    resolver: yupResolver(formSchema),
  });

  const watchedName = useWatch({ control, name: "name" });
  const watchedProfileKey = (watchedName || "").trim().toLowerCase();
  const watchedProfile = watchedProfileKey ? profiles[watchedProfileKey] : activeProfile;
  const todayDailyAttempt = watchedProfile?.dailyAttempts?.[todayKey] ?? null;
  const dailyStatus = getDailyAttemptSummary(todayDailyAttempt, MAX_DAILY_ATTEMPTS);

  const handleClassicStart = useCallback(
    (data: IPlayerInfo) => {
      void soundManager.unlockAudio();
      setActiveProfile(data.name);
      setSoundEnabled(data.soundEnabled);
      setMusicEnabled(data.musicEnabled);
      setSelectedGeneration(data.generation);
      soundManager.playGameMusic();
      configureGame({
        difficulty: data.difficulty,
        generation: data.generation,
        gameMode: "classic",
      });
      navigate("/game");
    },
    [
      setActiveProfile,
      setSoundEnabled,
      setMusicEnabled,
      setSelectedGeneration,
      configureGame,
      navigate,
    ]
  );

  const handleDailyStart = useCallback(async () => {
    const isNameValid = await trigger("name");
    if (!isNameValid) return;

    void soundManager.unlockAudio();
    const values = getValues();
    setActiveProfile(values.name);
    setSoundEnabled(values.soundEnabled);
    setMusicEnabled(values.musicEnabled);
    soundManager.playGameMusic();
    configureGame({
      difficulty: "hard",
      generation: "all",
      gameMode: "daily",
    });
    navigate("/game");
  }, [
    trigger,
    getValues,
    setActiveProfile,
    setSoundEnabled,
    setMusicEnabled,
    configureGame,
    navigate,
  ]);

  const handleFormSubmit = useCallback(
    (data: IPlayerInfo) => {
      if (selectedMode === "daily") {
        void handleDailyStart();
        return;
      }
      handleClassicStart(data);
    },
    [selectedMode, handleDailyStart, handleClassicStart]
  );

  const handleCopyDailyBadge = useCallback(async () => {
    if (!todayDailyAttempt) return;
    try {
      await navigator.clipboard.writeText(formatDailyShareText(todayDailyAttempt));
      setCopiedDaily(true);
      setTimeout(() => setCopiedDaily(false), 2000);
    } catch {
      // Clipboard API may be unavailable in insecure contexts
    }
  }, [todayDailyAttempt]);

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden flex items-center justify-center p-3 sm:p-5 lg:p-8">
      <div className="w-full max-w-2xl lg:max-w-5xl xl:max-w-6xl backdrop-blur-md border border-purple-400/30 rounded-xl shadow-[0_18px_50px_rgba(0,0,0,0.55)] overflow-hidden">
        {/* Top Console Header */}
        <header className="px-5 py-5 sm:px-7 sm:py-5 lg:px-10 lg:py-6 bg-[#120e1e]/85 border-b border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-3 sm:gap-4 lg:gap-5">
            <div className="w-20 h-20 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-xl bg-white/[0.04] border border-white/10 p-2 flex items-center justify-center flex-shrink-0">
              <img
                src="/images/49.svg"
                className="w-full h-full object-contain"
                alt="Memory Monsters Logo"
              />
            </div>
            <div>
              <h1 className="font-sairaBold text-3xl sm:text-4xl lg:text-[2.6rem] font-bold bg-gradient-to-r from-[#e5893f] via-[#D4742a] to-purple-400 bg-clip-text text-transparent leading-tight">
                Memory Monsters
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Test your memory. Catch monsters. Beat the clock.
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={() => navigate("/instructions")}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/15 active:scale-95 text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              <BookIcon size={15} />
              <span>How to Play</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/scores")}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-lg text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 border border-transparent hover:border-amber-400/25 active:scale-95 text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              <TrophyIcon size={15} />
              <span>Scores</span>
            </button>
          </nav>
        </header>

        {/* Main Setup Form */}
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="bg-[#181326]/75 p-5 sm:p-7 lg:px-10 lg:py-10 space-y-6 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-10 lg:items-start"
        >
          {/* Left Column: Mode Switch, Trainer Name, Audio, Primary Action */}
          <div className="space-y-5 lg:space-y-6 lg:col-span-5">
            {/* Segmented Mode Selector */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Game Mode
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#110d1b]/90 border border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedMode("classic")}
                  className={`py-2 px-3 rounded-md text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${selectedMode === "classic"
                      ? "bg-[#D4742a] hover:bg-[#e07d32] text-white shadow-sm"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                >
                  <PokeballIcon size={15} />
                  <span>Classic</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMode("daily")}
                  className={`py-2 px-3 rounded-md text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${selectedMode === "daily"
                      ? "bg-amber-500/25 hover:bg-amber-500/35 text-amber-200 border border-amber-400/40"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                >
                  <CalendarIcon size={15} />
                  <span>Daily Challenge</span>
                </button>
              </div>
              {watchedProfile && (watchedProfile.dailyStreak.current > 0 || watchedProfile.xp > 0) && (
                <div className="flex items-center justify-between text-[11px] text-slate-300 px-1 pt-0.5 tabular-nums">
                  <span className="flex items-center gap-1 text-amber-300 font-semibold">
                    <FlameIcon size={13} />
                    <span>{watchedProfile.dailyStreak.current}d streak</span>
                  </span>
                  <span>
                    {watchedProfile.xp} XP · {watchedProfile.pokedex.caughtIds.length} caught
                  </span>
                </div>
              )}
            </div>

            {/* Trainer Name Input */}
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5"
              >
                <TrainerIcon size={14} className="text-[#e5893f]" />
                <span>Trainer Name</span>
              </label>
              <input
                id="name"
                type="text"
                {...register("name")}
                disabled={isLoading}
                placeholder="Enter trainer name (e.g. Ash)"
                className="w-full px-4 py-2.5 bg-[#110d1b]/90 border border-white/15 rounded-lg focus:outline-none focus:border-[#D4742a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm placeholder:text-slate-400"
              />
              {errors.name && (
                <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5">
                  <AlertIcon size={14} />
                  <span>{errors.name.message}</span>
                </p>
              )}
            </div>

            {/* Sound Toggle */}
            <SoundSection register={register} isLoading={isLoading} />

            {/* Daily Status / Submit Action */}
            {selectedMode === "daily" && dailyStatus.isLocked && todayDailyAttempt ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-400/30 text-xs text-amber-100 flex items-center justify-between gap-2">
                  <span>
                    Today&apos;s Daily ({todayKey}):{" "}
                    <strong className="uppercase">{todayDailyAttempt.result}</strong> ·{" "}
                    {todayDailyAttempt.moves} moves ·{" "}
                    {formatSecondsToClock(todayDailyAttempt.timeLeft)} left
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyDailyBadge}
                  className="w-full py-3 px-5 rounded-lg font-display font-bold text-sm sm:text-base text-white bg-[#D4742a] hover:bg-[#e5893f] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 border-b-4 border-[#8f4710] shadow-lg shadow-black/30 transition-all flex items-center justify-center gap-2"
                >
                  {copiedDaily ? <CheckIcon size={17} /> : <ShareIcon size={17} />}
                  <span>{copiedDaily ? "Copied to Clipboard" : "Share Daily Result"}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedMode === "daily" && (
                  <div className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200 flex items-center gap-2">
                    <SparklesIcon size={14} className="flex-shrink-0" />
                    <span>
                      {dailyStatus.attemptsUsed > 0
                        ? `Last try timed out — ${dailyStatus.replaysRemaining} ${
                            dailyStatus.replaysRemaining === 1 ? "replay" : "replays"
                          } left today!`
                        : "Win today's Hard puzzle for 2× XP, streak + Shiny unlock (3 replays max)."}
                    </span>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={isLoading || isSubmitting}
                  className={`w-full py-3 px-5 rounded-lg font-display font-bold text-base text-white transition-all flex items-center justify-center gap-2.5 ${isLoading || isSubmitting
                      ? "bg-slate-700 cursor-not-allowed border-b-4 border-slate-900 text-slate-300"
                      : "bg-[#D4742a] hover:bg-[#e5893f] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 border-b-4 border-[#8f4710] shadow-lg shadow-black/30 hover:shadow-[0_10px_24px_-6px_rgba(212,116,42,0.55)]"
                    }`}
                >
                  <span>
                    {selectedMode === "daily"
                      ? dailyStatus.attemptsUsed > 0
                        ? `Retry Daily (${dailyStatus.replaysRemaining} left)`
                        : "Play Daily Challenge"
                      : "Start Adventure"}
                  </span>
                  <img src="/images/pokemon-p2-14.svg" alt="" className="w-6 h-6" />
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Difficulty + Generation Selectors */}
          <div className="space-y-6 lg:space-y-7 lg:col-span-7">
            <DifficultySection
              register={register}
              errors={errors}
              isLoading={isLoading}
              isLocked={selectedMode === "daily"}
            />

            <GenerationSection
              register={register}
              errors={errors}
              isLoading={isLoading}
              isLocked={selectedMode === "daily"}
            />
          </div>
        </form>
      </div>
    </div>
  );
});
PlayerForm.displayName = "PlayerForm";
