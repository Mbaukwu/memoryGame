import { type FieldErrors, type UseFormRegister } from "react-hook-form";
import { GENERATION_CONFIG } from "../../constants/gameConstants";
import { type IPlayerInfo, type PokemonGeneration } from "../../types/gameType";
import { AlertIcon, PokeballIcon } from "../UI/Icons";

interface GenerationSectionProps {
  register: UseFormRegister<IPlayerInfo>;
  errors: FieldErrors<IPlayerInfo>;
  isLoading: boolean;
  isLocked?: boolean;
}

const GENERATION_KEYS: PokemonGeneration[] = ["gen1", "gen2", "gen3", "all"];

export const GenerationSection = ({
  register,
  errors,
  isLoading,
  isLocked = false,
}: GenerationSectionProps) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <PokeballIcon size={14} className="text-[#e5893f]" />
          <span>Pokémon Generation</span>
        </label>
        {isLocked && (
          <span className="text-[11px] font-medium text-amber-300">
            All Gens active in Daily Challenge
          </span>
        )}
      </div>

      <div
        className={`grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-3.5 ${
          isLocked ? "opacity-50 pointer-events-none" : ""
        }`}
      >
        {GENERATION_KEYS.map((genKey) => {
          const config = GENERATION_CONFIG[genKey];
          const minPad = String(config.minId).padStart(3, "0");
          const maxPad = String(config.maxId).padStart(3, "0");

          return (
            <label key={genKey} className="cursor-pointer block">
              <input
                type="radio"
                value={genKey}
                {...register("generation")}
                disabled={isLoading || isLocked}
                className="peer sr-only"
              />
              <div className="rounded-lg bg-[#110d1b]/90 hover:bg-[#171226] border-2 border-white/10 px-3.5 py-3 transition-all hover:-translate-y-0.5 active:translate-y-0 hover:border-[#D4742a]/60 peer-checked:border-[#D4742a] peer-checked:bg-[#D4742a]/15 peer-checked:shadow-[0_3px_0_rgba(212,116,42,0.45)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-white whitespace-nowrap">
                    {config.label}
                  </span>
                  <span className="text-[10px] font-semibold text-[#e5893f] uppercase tracking-wide">
                    {config.region}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums mt-1 whitespace-nowrap">
                  #{minPad}–{maxPad}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      {errors.generation && (
        <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5">
          <AlertIcon size={14} />
          <span>{errors.generation.message}</span>
        </p>
      )}
    </div>
  );
};
