import type { UseFormRegister } from "react-hook-form";
import type { IPlayerInfo } from "../../types/gameType";
import { VolumeOnIcon } from "../UI/Icons";

interface SoundSectionProps {
  register: UseFormRegister<IPlayerInfo>;
  isLoading?: boolean;
}

export const SoundSection = ({ register, isLoading }: SoundSectionProps) => {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-[#110d1b]/90 rounded-lg border border-white/10">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-[#e5893f]">
          <VolumeOnIcon size={17} />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Sound Effects</p>
          <p className="text-xs text-slate-400">Synth audio feedback</p>
        </div>
      </div>

      <label className="relative inline-block cursor-pointer">
        <input
          type="checkbox"
          {...register("soundEnabled")}
          disabled={isLoading}
          className="peer sr-only"
        />

        {/* Toggle Track */}
        <div className="w-12 h-6 rounded-md bg-slate-800 border border-white/15 peer-checked:bg-[#D4742a] peer-checked:border-[#e5893f] transition-colors duration-200" />

        {/* Toggle Thumb */}
        <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-[4px] shadow peer-checked:translate-x-6 transition-transform duration-200" />
      </label>
    </div>
  );
};
