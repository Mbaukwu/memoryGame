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
  TimerIcon,
  TrophyIcon,
} from "../components/UI/Icons";

const DIFFICULTIES: { key: Difficulty; label: string; shuffleDesc: string }[] = [
  { key: "easy", label: "Easy", shuffleDesc: "None" },
  { key: "medium", label: "Medium", shuffleDesc: "Once at halfway (1:30 left)" },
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
                  How to Play
                </h1>
                <p className="text-xs sm:text-sm text-slate-400">
                  Everything you need to know before your first flip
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
            {/* Section 1: Game Modes */}
            <section className="grid md:grid-cols-2 gap-4 lg:gap-6">
              <div className="bg-[#100c18] border border-white/10 rounded-lg p-5">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <PokeballIcon size={17} className="text-[#e5893f]" />
                  <h2 className="font-display text-lg font-bold text-white">
                    Classic Mode
                  </h2>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Type your Trainer name, then freely combine any{" "}
                  <strong className="text-white">Difficulty</strong> with any{" "}
                  <strong className="text-white">Pokémon Generation</strong> — like an{" "}
                  <span className="text-[#e5893f] font-semibold">Easy</span> warm-up
                  with <span className="text-[#e5893f] font-semibold">All Gens</span>, or
                  a <span className="text-[#e5893f] font-semibold">Hard</span> Kanto run.
                  Match every pair on the board before the timer runs out to win!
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
                  Every player faces the exact same{" "}
                  <strong className="text-white">Easy (24-card · All Gens)</strong> puzzle
                  each day. You get your first run plus up to{" "}
                  <strong className="text-amber-300">3 replays</strong> if you run out of
                  time. Win today&apos;s board to earn{" "}
                  <strong className="text-white">2× XP</strong>, extend your{" "}
                  <strong className="text-white">Daily Streak</strong>, unlock a{" "}
                  <strong className="text-amber-300">Shiny Pokémon</strong>, and share your
                  result card!
                </p>
              </div>
            </section>

            {/* Section 2: Catching Pokémon */}
            <section className="bg-[#100c18] border border-emerald-400/25 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <SparklesIcon size={18} className="text-emerald-300" />
                  <h2 className="font-display text-lg font-bold text-white">
                    How Catching Pokémon Works
                  </h2>
                </div>
                <span className="text-xs text-slate-400">
                  Uncaught board Pokémon are always caught first
                </span>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                Clear a round to catch Pokémon from the cards you just matched and add
                them to your <strong className="text-white">Pokédex</strong>. Tougher
                boards and faster clears reward more catches:
              </p>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="rounded-lg bg-emerald-500/[0.06] border border-emerald-400/25 p-3.5">
                  <p className="font-display text-sm font-bold text-emerald-300">
                    Easy · 1 Catch
                  </p>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    Every win catches <strong className="text-white">1 Pokémon</strong>{" "}
                    from the board.
                  </p>
                </div>

                <div className="rounded-lg bg-amber-500/[0.06] border border-amber-400/25 p-3.5">
                  <p className="font-display text-sm font-bold text-amber-300">
                    Medium · 1 or 2 Catches
                  </p>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    Usually catches <strong className="text-white">1 Pokémon</strong>.
                    Finish fast with <strong className="text-white">1:21+ left</strong>{" "}
                    (45% of the clock) to catch <strong className="text-white">2</strong>!
                  </p>
                </div>

                <div className="rounded-lg bg-rose-500/[0.06] border border-rose-400/25 p-3.5">
                  <p className="font-display text-sm font-bold text-rose-300">
                    Hard · 1 to 3 Catches
                  </p>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    Catches <strong className="text-white">2 Pokémon</strong> normally,{" "}
                    <strong className="text-white">3</strong> if you finish with{" "}
                    <strong className="text-white">1:00+ left</strong> (40%+), or{" "}
                    <strong className="text-white">1</strong> if under{" "}
                    <strong className="text-white">0:23</strong> remains.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 3: Difficulty Matrix Table */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Board Sizes &amp; Timers
              </h2>
              <div className="bg-[#100c18] border border-white/10 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-4">Difficulty</th>
                      <th className="py-3 px-4">Cards</th>
                      <th className="py-3 px-4">Clock</th>
                      <th className="py-3 px-4">First-Card Ring</th>
                      <th className="py-3 px-4">Board Shuffles</th>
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
                          <td className="py-3 px-4">
                            {cfg.pairs * 2} cards ({cfg.pairs} pairs)
                          </td>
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

            {/* Section 4: Generation Pools */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Pokémon Generations You Can Hunt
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

            {/* Section 5: In-Game Controls & Progress */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                During a Match &amp; Your Profile
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-[#e5893f] flex-shrink-0">
                    <TimerIcon size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">Flip Countdown Ring</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      On Medium and Hard, opening your first card starts a countdown ring
                      around it. Pick a second card before the ring closes, or your card
                      flips back face-down.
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
                      Watch for the 3-second warning banner — when it finishes, face-down
                      cards swap spots. Pairs you have already matched never move, and
                      shuffles stop once 1 pair is left.
                    </p>
                  </div>
                </div>

                <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-[#e5893f] flex-shrink-0">
                    <PauseIcon size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">
                      Pause, Music &amp; Sound FX
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Need a breather? Hit Pause to freeze both clocks and hide the board.
                      Music and Sound Effects can be toggled separately anytime from the
                      start screen, setup, or top game bar.
                    </p>
                  </div>
                </div>

                <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-purple-300 flex-shrink-0">
                    <TrophyIcon size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">
                      Trainer Profiles, Stars &amp; Saves
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Your Trainer name tracks your personal match history, star ratings
                      (1–3★), Daily streaks, XP score, and caught Pokédex. Use Export /
                      Import Save on the Scores screen to back up your profile anytime.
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
