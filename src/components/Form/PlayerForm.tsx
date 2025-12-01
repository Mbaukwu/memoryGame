import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { formSchema } from "../../constants/formValidator";
import { useGameStore } from "../../stores/gameStore";
import { type PlayerInfo } from "../../types/gameType";
import { DifficultySection } from "./DifficultySection";
import { SoundSection } from "./SoundSection";
import { useNavigate } from 'react-router-dom';

export const PlayerForm = () => {
  const { setPlayerInfo, startGame, isLoading } = useGameStore();
const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PlayerInfo>({
    defaultValues: {
      name: "",
      difficulty: "medium",
      soundEnabled: true
    },
    resolver: yupResolver(formSchema),
  });

  const handleGameStart = async (data: PlayerInfo) => {
    try {
      setPlayerInfo(data);
      await startGame();
      navigate('/game')
    } catch (error) {
      console.error("Failed to start game:", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Card Container */}
        <div className="bg-backdrop-blur-sm max-w-[650px] mx-auto p-7 bg-[#26192a]/80 backdrop-blur-lg rounded-2xl border-2 border-purple-900/20 shadow-lg">
          
          {/* Header */}
          <div className="text-center mb-8 font-sariaReg">
            <div className="flex justify-center">
              <img src="../src/assets/images/49.svg" className="w-[130px]" alt="Logo" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#c7732a] to-purple-900 bg-clip-text text-transparent mb-3 font-sariaBold">
              Memory Monsters
            </h1>
            <p className="text-[#D4742a] text-lg">
              Test your memory and catch 'em all!
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(handleGameStart)} className="space-y-6 font-montserratBold">
            
            {/* Name Input */}
            <div className="space-y-2">
              <label htmlFor="name" className="block text-md text-[#D4742a]">
                Player Name
              </label>
              <input
                id="name"
                type="text"
                {...register("name")}
                disabled={isLoading}
                placeholder="Enter your name"
                className="w-full px-5 py-2 bg-transparent border-2 border-purple-900/30 rounded-[10px] focus:outline-none focus:border-[#7e4214] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-purple-700 text-lg placeholder:text-white/20 shadow-xl font-montserratReg"
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}
              />
              {errors.name && (
                <div className="mt-2 px-4 py-2 inline-block">
                  <p className="text-sm backdrop-blur-md text-red-700 font-medium flex items-center gap-2">
                    <span className="text-lg">⚠️</span>
                    {errors.name.message}
                  </p>
                </div>
              )}
            </div>

            {/* Difficulty Section */}
            <DifficultySection 
              register={register} 
              errors={errors} 
              isLoading={isLoading} 
            />

            {/* Sound Section */}
            <SoundSection register={register} />

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || isSubmitting}
              className={`w-full py-3 px-6 rounded-2xl font-bold text-white text-base shadow-xl transition-all transform backdrop-blur-md ${
                isLoading || isSubmitting
                  ? "bg-gray-500/30 cursor-not-allowed border-2 border-gray-400/50"
                  : "bg-gradient-to-r from-[#D4742a]/60 to-purple-900/60 border-2 border-[#D4742a]/40 hover:from-[#D4742a]/80 hover:to-purple-900/80 hover:scale-105 hover:shadow-2xl hover:shadow-[#D4742a]/30 active:scale-95"
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-3">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle 
                      className="opacity-25" 
                      cx="12" 
                      cy="12" 
                      r="10" 
                      stroke="currentColor" 
                      strokeWidth="4" 
                      fill="none" 
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span className="drop-shadow-lg">Catching Monsters...</span>
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2 drop-shadow-lg">
                  <span>Start Adventure</span>
                  <span>⚡</span>
                </span>
              )}
            </button>

          </form>

          {/* Footer Note */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Match all pairs before time runs out! ⏱️
          </p>
        </div>
      </div>
    </div>
  );
};