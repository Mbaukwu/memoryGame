import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { formSchema } from "../../constants/formValidator";
import { useGameStore } from "../../stores/gameStore";
import { type IPlayerInfo } from "../../types/gameType";
import { DifficultySection } from "./DifficultySection";
// import { SoundSection } from "./SoundSection";
import { useNavigate } from "react-router-dom";
import { memo, useCallback } from "react";
import formLogo from "../src/assets/images/49.svg"
export const PlayerForm = memo(() => {
  // store selectors
  const setPlayerInfo = useGameStore((state) => state.setPlayerInfo);
  const startGame = useGameStore((state) => state.startGame);
  const isLoading = useGameStore((state) => state.isLoading);
  // const playerName = useGameStore((state) => state.playerName);
  const navigate = useNavigate();
  // integrating rhf and the validator
  const {
    register,
    handleSubmit,
    // resetField,
    formState: { errors, isSubmitting },
  } = useForm<IPlayerInfo>({
    defaultValues: {
      name: "",
      difficulty: "medium",
      // soundEnabled: true,
    },
    resolver: yupResolver(formSchema),
  });

  // on reset function
  // useEffect(() => {
  //   if (playerName) {
  //     reset((prev) => ({
  //       ...prev,
  //       name: playerName,

  //     }));
  //   }
  // }, [playerName, reset]);
  //
  const handleGameStart = useCallback(
    async (data: IPlayerInfo) => {
      try {
        setPlayerInfo(data);
        await startGame();
        navigate("/game");
        //  resetField("name");
      } catch (error) {
        console.error("Failed to start game:", error);
      }
    },
    [setPlayerInfo, startGame, navigate]
  );
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Card Container */}
        <div className="bg-backdrop-blur-sm max-w-[650px] mx-auto p-7 bg-[#26192a]/80 backdrop-blur-lg rounded-2xl border-2 border-purple-900/20 shadow-lg">
          {/* Header */}
          <div className="text-center mb-8 font-sariaReg">
            <div className="flex justify-center">
              <img src={formLogo} className="w-[130px]" alt="Logo" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#c7732a] to-purple-900 bg-clip-text text-transparent mb-3 font-sariaBold">
              Memory Monsters
            </h1>
            <p className="text-[#D4742a] text-lg">Test your memory and catch 'em all!</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(handleGameStart)} className="space-y-6 font-montserratBold">
            {/* Name Input */}
            <div className="space-y-2">
              <label htmlFor="name" className="block text-base text-[#D4742a]">
                Player Name
              </label>
              <input
                id="name"
                type="text"
                {...register("name")}

             
                disabled={isLoading}
                placeholder="Enter your name"
                className="w-full px-5 py-2 bg-transparent border-2 border-purple-900/30 rounded-[10px] focus:outline-none focus:border-[#7e4214] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-purple-700 text-sm placeholder:text-white/20 shadow-xl font-montserratReg"
                style={{ textShadow: "0 1px 2px rgba(0,0,0,0.2)" }}
              />
              {errors.name && (
                <div className="mt-2 px-4 py-2 inline-block">
                  <p className="text-sm backdrop-blur-md text-red-700 font-medium flex items-center gap-2">
                    <span className="text-md">⚠️</span>
                    {errors.name.message}
                  </p>
                </div>
              )}
            </div>

            {/* Difficulty Section */}
            <DifficultySection register={register} errors={errors} isLoading={isLoading} />

            {/* Sound Section
            <SoundSection register={register} /> */}

            {/*  */}
        
           
            {/* Submit Button */}
            <div className="w-full  text-center">
              
              <button
                type="submit"
                disabled={isLoading || isSubmitting}
                className={`  py-2 px-6 rounded-xl font-bold text-zinc-300 text-base shadow-xl transition-all transform backdrop-blur-md ${
                  isLoading || isSubmitting
                    ? "bg-gray-500/30 cursor-not-allowed border-2 border-gray-400/50 w-72"
                    : "bg-gradient-to-r from-[#D4742a]/15 to-transparent hover:from-purple-700/20  hover:to-[#D4742a]/30 hover:scale-105  hover:shadow-md w-60 hover:shadow-[#D4742a]/20 active:scale-95"
                }`}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-3 ">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <span className="drop-shadow-lg ">Catching Monsters...</span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2 drop-shadow-lg">
                    <span>Start Adventure</span>
                    <span className="w-10 ">
                      <img src="../src/assets/images/pokemon-p2-14.svg" alt="" />
                    </span>
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Footer Note */}
          {/* How to Play Link */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => navigate('/instructions')}
                disabled={isLoading}
                className="text-[#D4742a] hover:text-[#c7732a] underline text-sm font-medium hover:underline-offset-2 transition-colors cursor-pointer bg-transparent border-none p-0"
              >
                📖 Game Instructions
            </button>
             <p className="text-center text-sm text-gray-500 mt-6">Match all pairs before time runs out! ⏱️</p>
            </div>
         
        </div>
      </div>
    </div>
  );
});
