import type { PlayerInfo } from '../../types/gameType';
import type { UseFormRegister } from 'react-hook-form';

interface SoundSectionProps {
  register: UseFormRegister<PlayerInfo>;
}

export const SoundSection = ({ register }: SoundSectionProps) => {
  return (
    <div className="flex items-center justify-between py-3 px-4 bg-white/5 backdrop-blur-md rounded-xl border-2 border-purple-900/30">
      <div className="flex items-center gap-3">
        <span className="text-2xl">🔊</span>
        <div>
          <p className="text-[#D4742a] font-semibold text-sm">Sound Effects</p>
          <p className="text-white/60 text-xs">Enable game sounds</p>
        </div>
      </div>

      <label className="relative inline-block cursor-pointer">
        <input
          type="checkbox"
          defaultChecked={true}
          {...register("soundEnabled")}
          className="peer sr-only"
        />
        
        {/* Toggle Track */}
        <div className="w-14 h-7 rounded-full bg-purple-900/30 peer-checked:bg-gradient-to-r peer-checked:from-purple-700 peer-checked:to-[#c7732a]/60 transition-all duration-300 shadow-inner" />
        
        {/* Toggle Thumb */}
        <div className="absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-lg peer-checked:translate-x-7 transition-transform duration-300" />
      </label>
    </div>
  );
};