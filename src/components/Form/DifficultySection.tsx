import { type FieldErrors, type UseFormRegister } from "react-hook-form";
import { DIFFICULTY_SETTINGS } from "../../constants/gameConstants";
import { type Difficulty, type IPlayerInfo } from "../../types/gameType";
import { formatSecondsToClock } from "../../utils/gameUtils";
import { AlertIcon, GridMatrixIcon } from "../UI/Icons";

interface DifficultySectionProps {
  register: UseFormRegister<IPlayerInfo>;
  errors: FieldErrors<IPlayerInfo>;
  isLoading: boolean;
  isLocked?: boolean;
}

const DIFFICULTY_META: {
  key: Difficulty;
  label: string;
  image: string;
  gridCols: number;
  gridRows: number;
  accentChecked: string;
  accentHover: string;
  badgeText: string;
}[] = [
  {
    key: "easy",
    label: "Easy",
    image: "/images/16.svg",
    gridCols: 4,
    gridRows: 3,
    accentChecked:
      "peer-checked:border-emerald-400 peer-checked:bg-emerald-950/40 peer-checked:shadow-[0_4px_0_rgba(16,185,129,0.35)]",
    accentHover: "hover:border-emerald-500/60",
    badgeText: "No flip timer",
  },
  {
    key: "medium",
    label: "Medium",
    image: "/images/14.svg",
    gridCols: 4,
    gridRows: 4,
    accentChecked:
      "peer-checked:border-amber-400 peer-checked:bg-amber-950/35 peer-checked:shadow-[0_4px_0_rgba(245,158,11,0.35)]",
    accentHover: "hover:border-amber-500/60",
    badgeText: "6s flip · 1 shuffle",
  },
  {
    key: "hard",
    label: "Hard",
    image: "/images/pokemon-p2-87.svg",
    gridCols: 5,
    gridRows: 4,
    accentChecked:
      "peer-checked:border-rose-400 peer-checked:bg-rose-950/40 peer-checked:shadow-[0_4px_0_rgba(244,63,94,0.35)]",
    accentHover: "hover:border-rose-500/60",
    badgeText: "4s flip · 30s shuffle",
  },
];

export const DifficultySection = ({
  register,
  errors,
  isLoading,
  isLocked = false,
}: DifficultySectionProps) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Difficulty
        </label>
        {isLocked && (
          <span className="text-[11px] font-medium text-amber-300">
            Locked to Easy for Daily Challenge
          </span>
        )}
      </div>

      <div
        className={`grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4 ${
          isLocked ? "opacity-50 pointer-events-none" : ""
        }`}
      >
        {DIFFICULTY_META.map((item) => {
          const cfg = DIFFICULTY_SETTINGS[item.key];
          return (
            <label key={item.key} className="cursor-pointer block">
              <input
                type="radio"
                value={item.key}
                {...register("difficulty")}
                disabled={isLoading || isLocked}
                className="peer sr-only"
              />

              <div
                className={`h-full rounded-lg bg-[#110d1b]/90 hover:bg-[#171226] border-2 border-white/10 p-3.5 sm:p-4 transition-all hover:-translate-y-0.5 active:translate-y-0 flex sm:flex-col items-center sm:items-stretch justify-between gap-3 ${item.accentHover} ${item.accentChecked}`}
              >
                {/* Top row: artwork + grid diagram */}
                <div className="flex items-center sm:justify-between gap-3 w-auto sm:w-full">
                  <img
                    src={item.image}
                    alt={item.label}
                    className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
                  />
                  <div className="hidden sm:flex items-center justify-center p-1.5 rounded bg-white/5 text-slate-300">
                    <GridMatrixIcon cols={item.gridCols} rows={item.gridRows} />
                  </div>
                </div>

                {/* Label & Specs */}
                <div className="flex-1 sm:flex-none text-left">
                  <div className="font-display text-base sm:text-lg font-bold text-white leading-tight">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-400 tabular-nums mt-0.5">
                    {cfg.pairs * 2} cards · {formatSecondsToClock(cfg.timeLimit)}
                  </div>
                </div>

                {/* Rule tag */}
                <div className="text-[11px] font-medium text-slate-300/90 sm:pt-2 sm:border-t sm:border-white/10 whitespace-nowrap">
                  {item.badgeText}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      {errors.difficulty && (
        <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5">
          <AlertIcon size={14} />
          <span>{errors.difficulty.message}</span>
        </p>
      )}
    </div>
  );
};
