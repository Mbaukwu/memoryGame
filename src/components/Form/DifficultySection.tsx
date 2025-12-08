
import {type  UseFormRegister, type FieldErrors } from "react-hook-form";
import { type IPlayerInfo } from "../../types/gameType";
import {DIFFICULTY_SETTINGS } from "../../constants/gameConstants"
import easyImg from "../../src/assets/images/16.svg"
import medImg from "../../src/assets/images/14.svg" 
import hardImg from "../../src/assets/images/pokemon-p2-87.svg" 
interface DifficultySectionProps {
  register: UseFormRegister<IPlayerInfo>;
  errors: FieldErrors<IPlayerInfo>;
  isLoading: boolean;
}

export const DifficultySection = ({register,errors,isLoading}: DifficultySectionProps) => {
    
   

    return (
        <>{/* Difficulty Selection */}
            <div className="space-y-3">
                <label className="text-sm font-semibold text-[#D4742a] flex items-center gap-2">
                    <span>🎯</span> Choose Difficulty
                </label>

                <div className="relative bg-white/5 backdrop-blur-md rounded-2xl p-3 border-2 border-purple-900/30 shadow-xl">
    
                    {/* MOBILE — stacked list, horizontal rows */}
                    <div className="flex flex-col gap-2 md:hidden">
      
                        {/* EASY */}
                        <label className="cursor-pointer group ">
                              <input
                                type="radio"
                                value="easy"
                                {...register("difficulty")}
                                disabled={isLoading}
                                className="peer sr-only"
                            />
                            <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-white/5 border border-purple-900/20  hover:border-green-900 hover:bg-green-700/0 transition-all peer-checked:bg-green-800">
                               

                            <img src={easyImg} className="w-10 h-10" />

                            <div className="flex flex-col">
                                <span className="text-white font-bold text-sm">Easy</span>
                                
                            </div>
                           
                            <div className="flex flex-col">
                              <span className="text-[11px] text-white/60">{DIFFICULTY_SETTINGS.easy.pairs * 2} cards</span>

                                
                            </div>
                           </div>
                        </label>

                        {/* MEDIUM */}
                        <label className="cursor-pointer group ">
                            <input
                                type="radio"
                                value="medium"
                                {...register("difficulty")}
                                disabled={isLoading}
                                className="peer sr-only"
                            />
                            <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-yellow-500/5 border border-yellow-500  hover:border-yellow-700 hover:bg-yellow-700/20 transition-all peer-checked:bg-yellow-700">
                                

                            <img src={medImg} className="w-10 h-10" />
 <div className="flex flex-col">
                                <span className="text-white font-bold text-sm">Medium</span>
                                
                            </div>
                           
                            <div className="flex flex-col">
                              <span className="text-[11px] text-white/60">{DIFFICULTY_SETTINGS.medium.pairs * 2} cards</span>

                                
                            </div>
                            </div>
                        </label>

                        {/* HARD */}
                        <label className="cursor-pointer group ">
                            <input
                                type="radio"
                                value="hard"
                                {...register("difficulty")}
                                disabled={isLoading}
                                className="peer sr-only"
                            />
                            <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-white/5 border border-purple-900/20  hover:border-red-900 hover:bg-red-700/10 transition-all peer-checked:bg-red-900"> <img src={hardImg} className="w-10 h-10" />

                            <div className="flex flex-col">
                                <span className="text-white font-bold text-sm">Hard</span>
                                
                            </div>

                           <div className="flex flex-col">
                                
                                <span className="text-[11px] text-white/60">{DIFFICULTY_SETTINGS.hard.pairs * 2}  cards</span>
                            </div></div>

                           
                        </label>

                    </div>

                    {/* DESKTOP — original 3 column cards */}
                    <div className="hidden md:grid grid-cols-3 gap-3">
                        <label className="relative cursor-pointer group   ">
                            <input type="radio" value="easy" {...register("difficulty")} disabled={isLoading} className="peer sr-only" />
                            <div className="difficulty-card peer-checked:difficulty-easy hover:border-green-500 hover:bg-green-700/10 ">
                                <img src={easyImg} className="w-16 h-16 mx-auto mb-2" />
                                <div className="font-bold text-white text-sm drop-shadow">Easy</div>
                                <div className="text-[10px] text-white/60">{DIFFICULTY_SETTINGS.easy.pairs * 2}  cards</div>
                            </div>
                        </label>

                        <label className="relative cursor-pointer group">
                            <input type="radio" value="medium" {...register("difficulty")} disabled={isLoading} className="peer sr-only" />
                            <div className="difficulty-card peer-checked:difficulty-medium hover:border-yellow-500 hover:bg-yellow-700/10 ">
                                <img src={medImg} className="w-16 h-16 mx-auto mb-2" />
                                <div className="font-bold text-white text-sm drop-shadow">Medium</div>
                                <div className="text-[10px] text-white/60" >{DIFFICULTY_SETTINGS.medium.pairs * 2}  cards</div>
                            </div>
                        </label>

                        <label className="relative cursor-pointer group">
                            <input type="radio" value="hard" {...register("difficulty")} disabled={isLoading} className="peer sr-only" />
                            <div className="difficulty-card peer-checked:difficulty-hard hover:border-red-500 hover:bg-red-700/10  ">
                                <img src={hardImg} className="w-16 h-16 mx-auto mb-2" />
                                <div className="font-bold text-white text-sm drop-shadow">Hard</div>
                                <div className="text-[10px] text-white/60">{DIFFICULTY_SETTINGS.hard.pairs * 2} cards</div>
                            </div>
                        </label>
                    </div>
                </div>

                {/* Errors */}
                {errors.difficulty && (
                    <div className="mt-2 px-4 py-2 bg-red-500/20 backdrop-blur-sm border border-red-400/50 rounded-lg">
                        <p className="text-sm text-white font-medium flex items-center gap-2">
                            <span>⚠️</span>
                            {errors.difficulty.message}
                        </p>
                    </div>
                )}
            </div>
        </>)
}