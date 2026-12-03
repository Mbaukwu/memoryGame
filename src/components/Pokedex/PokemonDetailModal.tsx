import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { IPokemonDetails } from "../../types/gameType";
import { getPokemonDetails } from "../../utils/getPokemon";
import { soundManager } from "../../utils/soundUtils";
import { SparklesIcon, VolumeOnIcon } from "../UI/Icons";

export interface SelectedPokedexPokemon {
  id: number;
  name: string;
  sprite: string;
  shinySprite?: string;
  isShinyUnlocked: boolean;
}

interface PokemonDetailModalProps {
  pokemon: SelectedPokedexPokemon | null;
  onClose: () => void;
}

type SpriteStyle = "official" | "animated" | "pixel";
type ColorCompareMode = "compare" | "normal" | "shiny";

const TYPE_STYLES: Record<string, string> = {
  normal: "bg-slate-500/20 text-slate-200 border-slate-400/40",
  fire: "bg-orange-500/20 text-orange-200 border-orange-400/45",
  water: "bg-sky-500/20 text-sky-200 border-sky-400/45",
  grass: "bg-emerald-500/20 text-emerald-200 border-emerald-400/45",
  electric: "bg-yellow-400/20 text-yellow-200 border-yellow-400/50",
  ice: "bg-cyan-400/20 text-cyan-200 border-cyan-300/45",
  fighting: "bg-red-600/25 text-red-200 border-red-400/45",
  poison: "bg-fuchsia-600/20 text-fuchsia-200 border-fuchsia-400/45",
  ground: "bg-amber-600/25 text-amber-200 border-amber-500/45",
  flying: "bg-indigo-400/20 text-indigo-200 border-indigo-300/45",
  psychic: "bg-pink-500/20 text-pink-200 border-pink-400/45",
  bug: "bg-lime-500/20 text-lime-200 border-lime-400/45",
  rock: "bg-stone-500/25 text-stone-200 border-stone-400/45",
  ghost: "bg-violet-600/25 text-violet-200 border-violet-400/45",
  dragon: "bg-indigo-600/25 text-indigo-200 border-indigo-400/50",
  dark: "bg-zinc-700/45 text-zinc-200 border-zinc-400/40",
  steel: "bg-slate-400/20 text-slate-200 border-slate-300/45",
  fairy: "bg-rose-400/20 text-rose-200 border-rose-300/45",
};

function getStatBarColor(value: number): string {
  if (value >= 110) return "from-emerald-400 to-teal-300";
  if (value >= 80) return "from-[#D4742a] to-amber-400";
  if (value >= 55) return "from-amber-400 to-yellow-300";
  return "from-rose-500 to-orange-400";
}

interface PokemonDetailContentProps {
  pokemon: SelectedPokedexPokemon;
  onClose: () => void;
}

const PokemonDetailContent = memo(
  ({ pokemon, onClose }: PokemonDetailContentProps) => {
    const [details, setDetails] = useState<IPokemonDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [spriteStyle, setSpriteStyle] = useState<SpriteStyle>("official");
    const [colorMode, setColorMode] = useState<ColorCompareMode>("compare");
    const [showBack, setShowBack] = useState(false);
    const [showFemale, setShowFemale] = useState(false);
    const [isPlayingCry, setIsPlayingCry] = useState(false);
    const cryAudioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
      let cancelled = false;

      void getPokemonDetails(pokemon.id)
        .then((result) => {
          if (!cancelled) {
            setDetails(result);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setFetchError(
              err instanceof Error ? err.message : "Failed to load Pokédex details."
            );
          }
        })
        .finally(() => {
          if (!cancelled) {
            setLoading(false);
          }
        });

      return () => {
        cancelled = true;
        if (cryAudioRef.current) {
          cryAudioRef.current.pause();
          cryAudioRef.current = null;
        }
      };
    }, [pokemon.id]);

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onClose();
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    const handlePlayCry = useCallback(() => {
      if (!details?.cryUrl) return;
      void soundManager.unlockAudio();

      if (cryAudioRef.current) {
        cryAudioRef.current.pause();
      }
      const audio = new Audio(details.cryUrl);
      audio.volume = 0.55;
      cryAudioRef.current = audio;
      setIsPlayingCry(true);
      audio.onended = () => setIsPlayingCry(false);
      audio.onerror = () => setIsPlayingCry(false);
      void audio.play().catch(() => {
        setIsPlayingCry(false);
      });
    }, [details]);

    const fallbackOfficialNormal =
      details?.sprites.official.normal ||
      pokemon.sprite ||
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`;
    const fallbackOfficialShiny =
      details?.sprites.official.shiny ||
      pokemon.shinySprite ||
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${pokemon.id}.png`;

    const hasAnimated = Boolean(details?.sprites.animated.normal);
    const hasPixel = Boolean(details?.sprites.pixel.normal);
    const hasPixelBack = Boolean(
      spriteStyle === "pixel" && details?.sprites.pixel.back
    );
    const hasPixelFemale = Boolean(
      spriteStyle === "pixel" && details?.sprites.pixel.female
    );

    const resolveSpriteUrl = (isShinyVariant: boolean): string => {
      if (spriteStyle === "animated" && details?.sprites.animated.normal) {
        return isShinyVariant
          ? details.sprites.animated.shiny || details.sprites.animated.normal
          : details.sprites.animated.normal;
      }

      if (spriteStyle === "pixel" && details?.sprites.pixel.normal) {
        if (showFemale && !showBack && details.sprites.pixel.female) {
          return isShinyVariant
            ? details.sprites.pixel.shinyFemale || details.sprites.pixel.female
            : details.sprites.pixel.female;
        }
        if (showBack && details.sprites.pixel.back) {
          return isShinyVariant
            ? details.sprites.pixel.shinyBack || details.sprites.pixel.back
            : details.sprites.pixel.back;
        }
        return isShinyVariant
          ? details.sprites.pixel.shiny || details.sprites.pixel.normal
          : details.sprites.pixel.normal;
      }

      return isShinyVariant ? fallbackOfficialShiny : fallbackOfficialNormal;
    };

    const normalImg = resolveSpriteUrl(false);
    const shinyImg = resolveSpriteUrl(true);

    return (
      <div
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 lg:p-8"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={`${pokemon.name} Pokédex Entry`}
      >
        <div
          className="relative w-full max-w-4xl bg-[#181326]/95 backdrop-blur-md border-2 border-purple-400/35 rounded-2xl shadow-[0_24px_65px_rgba(0,0,0,0.78)] max-h-[92dvh] overflow-y-auto overflow-x-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Arcade Accent Ribbon */}
          <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-[#e5893f] to-amber-400" />

          {/* Header Bar */}
          <div className="px-4 py-4 sm:px-7 sm:py-5 bg-[#120e1e]/95 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-display font-bold text-[#e5893f] tabular-nums px-2 py-0.5 rounded bg-[#D4742a]/15 border border-[#e5893f]/30">
                  #{String(pokemon.id).padStart(3, "0")}
                </span>
                {details?.generationName && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300">
                    {details.generationName}
                  </span>
                )}
                {pokemon.isShinyUnlocked && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 flex items-center gap-1">
                    <SparklesIcon size={11} />
                    <span>Shiny Unlocked</span>
                  </span>
                )}
                {details?.isLegendary && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-purple-500/20 border border-purple-400/40 text-purple-200">
                    Legendary
                  </span>
                )}
                {details?.isMythical && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-pink-500/20 border border-pink-400/40 text-pink-200">
                    Mythical
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mt-1.5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white capitalize tracking-tight">
                  {details?.name || pokemon.name}
                </h2>
                <span className="text-xs sm:text-sm text-slate-400">
                  {details ? details.genus : "Loading Pokédex entry..."}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0">
              {details?.cryUrl && (
                <button
                  type="button"
                  onClick={handlePlayCry}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 ${isPlayingCry
                      ? "bg-[#D4742a]/30 border-[#e5893f] text-white shadow-[0_0_16px_rgba(229,137,63,0.45)]"
                      : "bg-white/5 hover:bg-white/15 border-white/15 hover:border-white/30 text-slate-200"
                    }`}
                >
                  <VolumeOnIcon size={14} className="text-[#e5893f]" />
                  <span>{isPlayingCry ? "Playing..." : "Play Cry"}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Pokédex entry"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 hover:border-white/30 text-slate-300 hover:text-white active:scale-95 flex items-center justify-center text-lg font-bold transition-all"
              >
                ×
              </button>
            </div>
          </div>

          {/* Responsive Body: 2 Columns on lg+, Clean Single Stack on Mobile/Tablet */}
          <div className="p-4 sm:p-7 space-y-5 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
            {/* LEFT COLUMN: Sprite Showcase + Field Specs */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative overflow-hidden bg-[#100c18] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-56 h-36 rounded-full bg-gradient-to-tr from-purple-600/20 via-[#D4742a]/15 to-amber-400/15 blur-2xl"
                />

                {/* Sprite Style Selector */}
                <div className="relative space-y-2">
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/35 border border-white/10">
                    {(
                      [
                        { key: "official", label: "Card Art", enabled: true },
                        { key: "animated", label: "Animated", enabled: hasAnimated },
                        { key: "pixel", label: "Retro", enabled: hasPixel },
                      ] as { key: SpriteStyle; label: string; enabled: boolean }[]
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        disabled={!opt.enabled}
                        onClick={() => {
                          setSpriteStyle(opt.key);
                          if (opt.key !== "pixel") {
                            setShowBack(false);
                            setShowFemale(false);
                          }
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed ${spriteStyle === opt.key
                            ? "bg-[#D4742a] text-white shadow-sm"
                            : "text-slate-400 hover:text-white hover:bg-white/5"
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Color Mode Tabs */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/35 border border-white/10">
                    {(
                      [
                        { key: "compare", label: "Side by Side" },
                        { key: "normal", label: "Normal" },
                        { key: "shiny", label: "Shiny" },
                      ] as { key: ColorCompareMode; label: string }[]
                    ).map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setColorMode(tab.key)}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-all active:scale-95 ${colorMode === tab.key
                            ? tab.key === "shiny"
                              ? "bg-amber-500/25 text-amber-200 border border-amber-400/40"
                              : "bg-purple-600/40 text-white border border-purple-400/40"
                            : "text-slate-400 hover:text-white hover:bg-white/5"
                          }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sprite Stage */}
                <div
                  className={`relative grid gap-3 ${colorMode === "compare" ? "grid-cols-2" : "grid-cols-1"
                    }`}
                >
                  {(colorMode === "compare" || colorMode === "normal") && (
                    <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 sm:p-4 flex flex-col items-center justify-center min-h-[168px]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Normal
                      </span>
                      <img
                        src={normalImg}
                        alt={pokemon.name}
                        className={`object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.65)] transition-transform duration-300 hover:scale-105 ${colorMode === "compare"
                            ? "h-24 w-24 sm:h-28 sm:w-28"
                            : "h-36 w-36 sm:h-40 sm:w-40"
                          } ${spriteStyle === "pixel" ? "[image-rendering:pixelated]" : ""}`}
                      />
                    </div>
                  )}

                  {(colorMode === "compare" || colorMode === "shiny") && (
                    <div className="rounded-xl bg-amber-500/[0.07] border border-amber-400/30 p-3 sm:p-4 flex flex-col items-center justify-center min-h-[168px]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1 mb-2">
                        <SparklesIcon size={11} />
                        <span>
                          {pokemon.isShinyUnlocked ? "Shiny ★" : "Shiny Preview"}
                        </span>
                      </span>
                      <img
                        src={shinyImg}
                        alt={`${pokemon.name} Shiny`}
                        onError={(e) => {
                          if (e.currentTarget.src !== fallbackOfficialNormal) {
                            e.currentTarget.src = fallbackOfficialNormal;
                          }
                        }}
                        className={`object-contain drop-shadow-[0_8px_18px_rgba(245,158,11,0.25)] transition-transform duration-300 hover:scale-105 ${colorMode === "compare"
                            ? "h-24 w-24 sm:h-28 sm:w-28"
                            : "h-36 w-36 sm:h-40 sm:w-40"
                          } ${spriteStyle === "pixel" ? "[image-rendering:pixelated]" : ""}`}
                      />
                    </div>
                  )}
                </div>

                {/* Extra Sprite Controls + Hint */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
                  <span className="leading-snug">Daily wins unlock Shiny forms</span>

                  <div className="flex items-center gap-1.5">
                    {hasPixelFemale && !showBack && (
                      <button
                        type="button"
                        onClick={() => setShowFemale((prev) => !prev)}
                        className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold active:scale-95 transition-all ${showFemale
                            ? "bg-pink-500/20 border-pink-400/45 text-pink-200"
                            : "bg-white/5 hover:bg-white/15 border-white/15 text-slate-300"
                          }`}
                      >
                        {showFemale ? "♀ Female" : "♂ Default"}
                      </button>
                    )}
                    {hasPixelBack && (
                      <button
                        type="button"
                        onClick={() => setShowBack((prev) => !prev)}
                        className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 font-semibold active:scale-95 transition-all"
                      >
                        {showBack ? "Front" : "Back"}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Measurements & Capture Quick Specs */}
              {details && (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
                  <div className="bg-[#100c18] border border-white/10 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Height
                    </p>
                    <p className="font-display text-base sm:text-lg font-bold text-white tabular-nums mt-0.5">
                      {details.heightMeters} m
                    </p>
                  </div>
                  <div className="bg-[#100c18] border border-white/10 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Weight
                    </p>
                    <p className="font-display text-base sm:text-lg font-bold text-white tabular-nums mt-0.5">
                      {details.weightKg} kg
                    </p>
                  </div>
                  <div className="bg-[#100c18] border border-white/10 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Catch Rate
                    </p>
                    <p className="font-display text-base sm:text-lg font-bold text-emerald-300 tabular-nums mt-0.5">
                      {details.captureRate !== null ? details.captureRate : "—"}
                    </p>
                  </div>
                  <div className="bg-[#100c18] border border-white/10 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Base XP
                    </p>
                    <p className="font-display text-base sm:text-lg font-bold text-amber-300 tabular-nums mt-0.5">
                      {details.baseExperience !== null ? details.baseExperience : "—"}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Types, Multi-Version Lore, Evolution, Abilities, Stats */}
            <div className="lg:col-span-7 space-y-4">
              {fetchError && (
                <div className="rounded-xl bg-rose-500/10 border border-rose-400/30 p-4 text-xs text-rose-200">
                  {fetchError}
                </div>
              )}

              {loading && !details ? (
                <div className="bg-[#100c18] border border-white/10 rounded-2xl py-16 flex flex-col items-center justify-center gap-3 text-slate-300 text-sm">
                  <div className="w-7 h-7 border-2 border-[#D4742a] border-t-transparent rounded-full animate-spin" />
                  <span>Loading Pokédex field notes, evolutions, and stats...</span>
                </div>
              ) : details ? (
                <>
                  {/* Types, Habitat & Egg Groups */}
                  <div className="bg-[#100c18] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {details.types.map((typeName) => (
                          <span
                            key={typeName}
                            className={`px-3 py-1 rounded-lg border text-xs font-bold uppercase tracking-wider ${TYPE_STYLES[typeName] ||
                              "bg-white/10 text-white border-white/20"
                              }`}
                          >
                            {typeName}
                          </span>
                        ))}
                      </div>

                      {details.habitat && (
                        <span className="text-xs text-slate-300 capitalize px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                          Habitat: <strong className="text-white">{details.habitat}</strong>
                        </span>
                      )}
                    </div>

                    {/* Pokédex Entry */}
                    <div className="space-y-2 pt-1">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Pokédex Entry
                      </span>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-white/[0.03] border border-white/10 rounded-xl p-3.5">
                        {details.flavorText}
                      </p>
                    </div>

                    {/* Abilities & Egg Groups */}
                    <div className="grid sm:grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1.5">
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                          Abilities
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {details.abilities.map((ability) => (
                            <span
                              key={ability.name}
                              className={`px-2.5 py-1 rounded-lg border text-xs capitalize ${ability.isHidden
                                  ? "bg-purple-500/15 border-purple-400/35 text-purple-200"
                                  : "bg-white/5 border-white/10 text-slate-200"
                                }`}
                            >
                              {ability.name}
                              {ability.isHidden ? " · Hidden" : ""}
                            </span>
                          ))}
                        </div>
                      </div>

                      {details.eggGroups.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                            Egg Groups
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {details.eggGroups.map((group) => (
                              <span
                                key={group}
                                className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300 capitalize"
                              >
                                {group}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Evolution Line */}
                  {details.evolutionChain.length > 1 && (
                    <div className="bg-[#100c18] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Evolution Line
                      </p>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        {details.evolutionChain.map((stage, idx) => {
                          const isCurrent = stage.id === details.id;
                          return (
                            <div key={stage.id} className="flex items-center gap-2 sm:gap-3">
                              {idx > 0 && (
                                <span className="text-slate-500 font-bold text-sm">→</span>
                              )}
                              <div
                                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border ${isCurrent
                                    ? "bg-[#D4742a]/15 border-[#e5893f]/60 text-white"
                                    : "bg-white/[0.03] border-white/10 text-slate-300"
                                  }`}
                              >
                                <img
                                  src={stage.sprite}
                                  alt={stage.name}
                                  className="w-7 h-7 object-contain"
                                />
                                <span className="text-xs font-semibold capitalize">
                                  {stage.name}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Base Stats */}
                  <div className="bg-[#100c18] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Base Stats
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#D4742a]/15 border border-[#e5893f]/35 text-xs font-display font-bold text-[#e5893f] tabular-nums">
                        Total: {details.baseStatTotal}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {details.stats.map((stat) => {
                        const pct = Math.min(100, Math.round((stat.value / 180) * 100));
                        return (
                          <div key={stat.key} className="flex items-center gap-3 text-xs">
                            <span className="w-14 flex-shrink-0 text-slate-400 font-medium whitespace-nowrap">
                              {stat.label}
                            </span>
                            <span className="w-8 flex-shrink-0 text-right font-display font-bold text-white tabular-nums">
                              {stat.value}
                            </span>
                            <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${getStatBarColor(
                                  stat.value
                                )}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PokemonDetailContent.displayName = "PokemonDetailContent";

export const PokemonDetailModal = memo(
  ({ pokemon, onClose }: PokemonDetailModalProps) => {
    if (!pokemon) return null;
    return <PokemonDetailContent key={pokemon.id} pokemon={pokemon} onClose={onClose} />;
  }
);

PokemonDetailModal.displayName = "PokemonDetailModal";
