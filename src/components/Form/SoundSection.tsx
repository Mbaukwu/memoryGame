import type { UseFormRegister } from "react-hook-form";
import type { IPlayerInfo } from "../../types/gameType";
import { useTrainerStore } from "../../stores/trainerStore";
import { soundManager } from "../../utils/soundUtils";
import { MusicIcon, VolumeOnIcon } from "../UI/Icons";

interface SoundSectionProps {
  register: UseFormRegister<IPlayerInfo>;
  isLoading?: boolean;
}

export const SoundSection = ({ register, isLoading }: SoundSectionProps) => {
  const setMusicEnabled = useTrainerStore((state) => state.setMusicEnabled);
  const setSoundEnabled = useTrainerStore((state) => state.setSoundEnabled);

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {/* Music Toggle */}
      <label className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#110d1b]/90 hover:bg-[#171226] rounded-lg border border-white/10 hover:border-white/25 cursor-pointer active:scale-[0.98] transition-all">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-purple-300 flex-shrink-0">
            <MusicIcon size={15} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">Music</p>
            <p className="text-[11px] text-slate-400 truncate">BGM</p>
          </div>
        </div>

        <span className="relative inline-block flex-shrink-0">
          <input
            type="checkbox"
            {...register("musicEnabled", {
              onChange: (e) => {
                void soundManager.unlockAudio();
                setMusicEnabled(Boolean(e.target.checked));
              },
            })}
            disabled={isLoading}
            className="peer sr-only"
          />
          <div className="w-10 h-5 rounded-md bg-slate-800 border border-white/15 peer-checked:bg-[#D4742a] peer-checked:border-[#e5893f] transition-colors duration-200" />
          <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-[3px] shadow peer-checked:translate-x-5 transition-transform duration-200" />
        </span>
      </label>

      {/* Sound Effects Toggle */}
      <label className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#110d1b]/90 hover:bg-[#171226] rounded-lg border border-white/10 hover:border-white/25 cursor-pointer active:scale-[0.98] transition-all">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-[#e5893f] flex-shrink-0">
            <VolumeOnIcon size={15} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">Sound FX</p>
            <p className="text-[11px] text-slate-400 truncate">Effects</p>
          </div>
        </div>

        <span className="relative inline-block flex-shrink-0">
          <input
            type="checkbox"
            {...register("soundEnabled", {
              onChange: (e) => {
                void soundManager.unlockAudio();
                setSoundEnabled(Boolean(e.target.checked));
              },
            })}
            disabled={isLoading}
            className="peer sr-only"
          />
          <div className="w-10 h-5 rounded-md bg-slate-800 border border-white/15 peer-checked:bg-[#D4742a] peer-checked:border-[#e5893f] transition-colors duration-200" />
          <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-[3px] shadow peer-checked:translate-x-5 transition-transform duration-200" />
        </span>
      </label>
    </div>
  );
};
