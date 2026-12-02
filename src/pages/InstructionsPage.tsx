import { memo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DIFFICULTY_SETTINGS, GENERATION_CONFIG } from "../constants/gameConstants";
import { useTrainerStore } from "../stores/trainerStore";
import { type Difficulty, type PokemonGeneration } from "../types/gameType";
import { markPageBooted } from "../utils/bootState";
import { formatSecondsToClock } from "../utils/gameUtils";
import { soundManager } from "../utils/soundUtils";
import Background from "../components/UI/Background";
import {
  ArrowLeftIcon,
  CalendarIcon,
  PauseIcon,
  PokeballIcon,
  ShuffleIcon,
  SparklesIcon,
  StarIcon,
  TimerIcon,
  TrophyIcon,
} from "../components/UI/Icons";

const DIFFICULTIES: { key: Difficulty; label: string; shuffleDesc: string }[] = [
  { key: "easy", label: "Easy", shuffleDesc: "None" },
  { key: "medium", label: "Medium", shuffleDesc: "Once at 50% time left" },
  { key: "hard", label: "Hard", shuffleDesc: "Every 30 seconds" },
];

const GENERATIONS: PokemonGeneration[] = ["gen1", "gen2", "gen3", "all"];

export const InstructionsPage = memo(() => {
  const navigate = useNavigate();
  const resetOnboarding = useTrainerStore((state) => state.resetOnboarding);

  useEffect(() => {
    markPageBooted();
    soundManager.playMenuMusic();
  }, []);

  const handleReplayIntro = () => {
    resetOnboarding();
    navigate("/", { replace: true, state: { replayIntro: true } });
  };

  return (
    <Background>
      <div className="min-h-[100dvh] w-full flex items-center justify-center p-3 sm:p-6">
        <div className="w-full max-w-5xl backdrop-blur-md border border-purple-400/30 rounded-xl shadow-[0_18px_50px_rgba(0,0,0,0.55)] overflow-hidden">
          {/* Header Bar */}
          <header className="px-5 py-4 sm:px-8 bg-[#120e1e]/85 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#D4742a]/15 border border-[#D4742a]/40 flex items-center justify-center text-[#e5893f]">
                <PokeballIcon size={20} />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Field Guide
                </h1>
                <p className="text-xs sm:text-sm text-slate-400">
                  Rules, modes, timers, and scoring reference
                </p>
              </div>
            </div>

            <nav className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={handleReplayIntro}
                className="px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 text-xs sm:text-sm font-medium transition-all"
              >
                Replay Intro
              </button>
              <button
                type="button"
                onClick={() => navigate("/scores", { replace: true })}
                className="px-2.5 py-1.5 rounded-lg text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 active:scale-95 text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-all"
              >
                <TrophyIcon size={15} />
                <span>Scores</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate("/", { replace: true, state: { returnedToSetup: true } })
                }
                className="px-3 py-1.5 rounded-lg bg-[#D4742a]/15 hover:bg-[#D4742a]/25 border border-[#D4742a]/40 hover:border-[#e5893f] text-[#e5893f] hover:text-orange-200 active:scale-95 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all"
              >
                <ArrowLeftIcon size={15} />
                <span>Play Setup</span>
              </button>
            </nav>
          </header>

          {/* Body */}
          <div className="p-5 sm:p-8 space-y-8 bg-[#181326]/75">
            {/* Section 1: Setup & Modes */}
            <section className="grid md:grid-cols-2 gap-4 lg:gap-6">
              <div className="bg-[#100c18] border border-white/10 rounded-lg p-5">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <PokeballIcon size={17} className="text-[#e5893f]" />
                  <h2 className="font-display text-lg font-bold text-white">
                    Classic Mode (Mix &amp; Match)
                  </h2>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Enter a trainer name (2–20 characters; letters, numbers, spaces, and
                  hyphens allowed). <strong className="text-white">Difficulty</strong> and{" "}
                  <strong className="text-white">Pokémon Generation</strong> are independent —
                  combine any board size with any era, such as{" "}
                  <span className="text-[#e5893f] font-semibold">Easy + All Gens</span> or{" "}
                  <span className="text-[#e5893f] font-semibold">Hard + Gen 1</span>.
                </p>
              </div>

              <div className="bg-[#100c18] border border-amber-400/25 rounded-lg p-5">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <CalendarIcon size={17} className="text-amber-300" />
                  <h2 className="font-display text-lg font-bold text-white">
                    Daily Challenge
                  </h2>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  A shared global puzzle seeded by today&apos;s date so everyone plays the
                  exact same Pokémon and layout. Daily mode locks to{" "}
                  <strong className="text-white">Hard (40 cards)</strong> with{" "}
                  <strong className="text-white">All Gens</strong>, gives up to{" "}
                  <strong className="text-amber-300">3 replays</strong> per day if you run
                  out of time, and awards <strong className="text-white">2× XP</strong>, a{" "}
                  <strong className="text-white">Daily Streak</strong>, a guaranteed{" "}
                  <strong className="text-amber-300">Shiny unlock</strong>, and a shareable
                  result badge.
                </p>
              </div>
            </section>

            {/* Section 2: Difficulty Matrix Table */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Difficulty Breakdown
              </h2>
              <div className="bg-[#100c18] border border-white/10 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-4">Tier</th>
                      <th className="py-3 px-4">Board</th>
                      <th className="py-3 px-4">Round Timer</th>
                      <th className="py-3 px-4">Per-Card Flip Ring</th>
                      <th className="py-3 px-4">Mid-Game Shuffle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-200 tabular-nums">
                    {DIFFICULTIES.map((item) => {
                      const cfg = DIFFICULTY_SETTINGS[item.key];
                      return (
                        <tr key={item.key} className="hover:bg-white/[0.02]">
                          <td className="py-3 px-4 font-display font-bold text-white">
                            {item.label}
                          </td>
                          <td className="py-3 px-4">{cfg.pairs * 2} cards ({cfg.pairs} pairs)</td>
                          <td className="py-3 px-4">{formatSecondsToClock(cfg.timeLimit)}</td>
                          <td className="py-3 px-4">
                            {cfg.flipTimerSeconds ? `${cfg.flipTimerSeconds.toFixed(1)}s` : "Off"}
                          </td>
                          <td className="py-3 px-4">{item.shuffleDesc}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 3: Generation Pools */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Pokémon Generation Pools
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {GENERATIONS.map((genKey) => {
                  const g = GENERATION_CONFIG[genKey];
                  const minPad = String(g.minId).padStart(3, "0");
                  const maxPad = String(g.maxId).padStart(3, "0");
                  return (
                    <div
                      key={genKey}
                      className="bg-[#100c18] border border-white/10 rounded-lg px-4 py-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-white text-sm">
                          {g.label}
                        </span>
                        <span className="text-[11px] font-semibold uppercase text-[#e5893f]">
                          {g.region}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 tabular-nums mt-1">
                        Pokédex #{minPad}–{maxPad}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 4: Mechanics, Audio & Rewards */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Gameplay Mechanics &amp; Rewards
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-[#e5893f] flex-shrink-0">
                    <TimerIcon size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">Per-Card Flip Ring</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      On Medium (6s) and Hard (4s), flipping your first card starts a
                      countdown ring. Match a second card before it expires or the open card
                      flips back automatically.
                    </p>
                  </div>
                </div>

                <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-[#e5893f] flex-shrink-0">
                    <ShuffleIcon size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">Mid-Game Shuffles</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      A 3-second warning banner counts down before unmatched cards swap
                      places. Matched pairs stay locked in place, and shuffles stop once
                      only 1 unmatched pair remains.
                    </p>
                  </div>
                </div>

                <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-[#e5893f] flex-shrink-0">
                    <PauseIcon size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">Pause &amp; Audio</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Pausing freezes both timers while masking cards. Music and Sound FX
                      toggle independently on Boot, Setup, or the HUD — reloading asks you
                      to tap Enter so browser audio unlocks reliably.
                    </p>
                  </div>
                </div>

                <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-amber-300 flex-shrink-0">
                    <StarIcon size={18} filled />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">Stars &amp; XP</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Every win awards 1–3★ and XP scaled by your difficulty, move accuracy,
                      and speed left on the clock. Daily Challenge wins double your total
                      XP earned (2×).
                    </p>
                  </div>
                </div>

                <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-amber-300 flex-shrink-0">
                    <SparklesIcon size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">
                      Pokédex Catch Criteria
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Easy catches 1 Pokémon per win. Medium catches 1 (or 2 with 45%+ time
                      left). Hard catches 2 normally, 3 with 40%+ time left, or 1 if under
                      15% remains — uncaught Pokémon are prioritized first!
                    </p>
                  </div>
                </div>

                <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-purple-300 flex-shrink-0">
                    <TrophyIcon size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">
                      Profiles &amp; Save Backups
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Stats, Daily streaks, XP, and Pokédex catches save per Trainer name.
                      Switch players anytime on the Scoreboard or use Export / Import Save
                      to back up progress as JSON.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Background>
  );
});

InstructionsPage.displayName = "InstructionsPage";
