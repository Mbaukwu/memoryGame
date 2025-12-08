import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import Background from '../components/UI/Background';


// INSTRUCTIONS PAGE COMPONENT 

export const InstructionsPage = memo(() => {
  const navigate = useNavigate();

  // RENDER: Instructions UI
  return (
    <Background>
      <div className="flex-1 w-full flex items-center justify-center p-4 overflow-y-auto">
      
        {/* Main Content Card */}
      
        <div className="w-full max-w-[700px] bg-white/5 backdrop-blur-md border-2 border-white/25 rounded-3xl p-8 shadow-2xl">
          
          
          {/* Header Section */}
          
          <div className="text-center mb-8">
            <h1 className="text-5xl font-black text-white mb-3">
              📖 How to Play
            </h1>
            <p className="text-white/70 text-lg">
              Master the art of memory matching!
            </p>
          </div>

         
          {/* Game Overview */}
    
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              🎯 Game Overview
            </h2>
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <p className="text-white/90 text-md ">
                Memory Monsters is a classic card-matching game featuring Pokémon! 
                Your goal is to find all matching pairs of Pokémon cards before time runs out. 
                Test your memory, improve your concentration, and catch 'em all!
              </p>
            </div>
          </section>

        
          {/* How to Play Section */}
        
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              🎮 How to Play
            </h2>
            <div className="space-y-4">
              {/* Step 1 */}
              <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-2xl p-6 border border-white/10">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#D4742a] rounded-full flex items-center justify-center text-white font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h3 className="text-md font-bold text-white mb-2">Enter Your Name</h3>
                    <p className="text-white/80 text-sm">
                      Start by entering your player name on the home screen. Your scores will be saved under this name.
                    </p>
                  </div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-gradient-to-r from-blue-600/20 to-cyan-600/20 rounded-2xl p-6 border border-white/10">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#D4742a] rounded-full flex items-center justify-center text-white font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h3 className="text-md font-bold text-white mb-2">Choose Difficulty</h3>
                    <p className="text-white/80 mb-3 text-sm">
                      Select your challenge level. Each difficulty has different card counts and time limits:
                    </p>
                    <ul className="space-y-2 text-white/70 text-sm">
                      <li className="flex items-center gap-2">
                        <span className="text-green-400">●</span>
                        <strong className="text-white">Easy:</strong> 8 pairs (16 cards) - 3 minutes
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-yellow-400">●</span>
                        <strong className="text-white">Medium:</strong> 12 pairs (24 cards) - 2.5 minutes
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-red-400">●</span>
                        <strong className="text-white">Hard:</strong> 16 pairs (32 cards) - 2 minutes
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-gradient-to-r from-cyan-600/20 to-teal-600/20 rounded-2xl p-6 border border-white/10">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#D4742a] rounded-full flex items-center justify-center text-white font-bold text-sm">
                    3
                  </div>
                  <div>
                    <h3 className="text-md font-bold text-white mb-2">Find Matching Pairs</h3>
                    <p className="text-white/80 mb-3 text-sm">
                      Click on cards to flip them over. Try to remember where each Pokémon is located!
                    </p>
                    <ul className="space-y-2 text-white/70 text-sm">
                      <li className="flex items-center gap-2">
                        <span className="text-white">✓</span>
                        Click a card to reveal the Pokémon
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-white">✓</span>
                        Click another card to find its match
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-white">✓</span>
                        If they match, they stay flipped!
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-white">✓</span>
                        If they don't match, they flip back after a moment
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Step 4 */}
              <div className="bg-gradient-to-r from-teal-600/20 to-green-600/20 rounded-2xl p-6 border border-white/10">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#D4742a] rounded-full flex items-center justify-center text-white font-bold text-sm">
                    4
                  </div>
                  <div>
                    <h3 className="text-md font-bold text-white mb-2">Win Before Time Runs Out!</h3>
                    <p className="text-white/80 text-sm">
                      Match all pairs before the timer hits zero to win. Your score is based on time used and number of moves!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

        
          {/* Game Rules Section */}
        
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              📋 Game Rules
            </h2>
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <span className="text-xl">⏱️</span>
                <div>
                  <p className="text-white font-semibold">Time Limit</p>
                  <p className="text-white/70">Each difficulty has a countdown timer. Match all pairs before it reaches zero!</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <span className="text-xl">🎯</span>
                <div>
                  <p className="text-white font-semibold">Moves Count</p>
                  <p className="text-white/70">Every pair of cards you flip counts as one move. Fewer moves = better score!</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <span className="text-xl">🔒</span>
                <div>
                  <p className="text-white font-semibold">Two Cards Only</p>
                  <p className="text-white/70">You can only flip two cards at a time. Wait for them to flip back before clicking more cards.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <span className="text-xl">✨</span>
                <div>
                  <p className="text-white font-semibold">Matched Cards</p>
                  <p className="text-white/70">When you find a match, those cards stay face-up and can't be clicked again.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <span className="text-xl">🏆</span>
                <div>
                  <p className="text-white font-semibold">Winning</p>
                  <p className="text-white/70">Find all matching pairs before time runs out to win. Your score will be saved to the leaderboard!</p>
                </div>
              </div>
            </div>
          </section>

      
          {/* Tips Section */}
      
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              💡 Pro Tips
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 rounded-2xl p-5 border border-white/10">
                <p className="text-white font-semibold mb-2">🧠 Focus & Concentration</p>
                <p className="text-white/70 text-sm">
                  Pay close attention to each card's location. Visual memory is key!
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-pink-600/20 to-rose-600/20 rounded-2xl p-5 border border-white/10">
                <p className="text-white font-semibold mb-2">📍 Create Patterns</p>
                <p className="text-white/70 text-sm">
                  Try to remember cards by their position on the grid (e.g., "top left corner").
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 rounded-2xl p-5 border border-white/10">
                <p className="text-white font-semibold mb-2">⚡ Start Simple</p>
                <p className="text-white/70 text-sm">
                  Begin with Easy mode to learn the game, then challenge yourself with harder levels!
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-emerald-600/20 to-teal-600/20 rounded-2xl p-5 border border-white/10">
                <p className="text-white font-semibold mb-2">🎯 Minimize Moves</p>
                <p className="text-white/70 text-sm">
                  The fewer moves you make, the better your score. Think before you click!
                </p>
              </div>
            </div>
          </section>

          {/* Scoring Section */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              🏅 Scoring System
            </h2>
            <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-2xl p-6 border border-white/10 text-sm">
              <p className="text-white/90 mb-4">
                Your final score is determined by two factors:
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#D4742a] rounded-full flex items-center justify-center text-white font-bold">
                    ⏱
                  </div>
                  <p className="text-white/80">
                    <strong className="text-white">Time Used:</strong> Complete the game faster for better scores
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#D4742a] rounded-full flex items-center justify-center text-white font-bold">
                    🎯
                  </div>
                  <p className="text-white/80">
                    <strong className="text-white">Total Moves:</strong> Fewer moves means a better score
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-white/20">
                <p className="text-white/70 text-sm">
                  💾 Your best scores are automatically saved to the leaderboard for each difficulty level!
                </p>
              </div>
            </div>
          </section>

         
          {/* Action Buttons */}
         
          <div className="flex flex-col sm:flex-row gap-4 w-full items-center justify-center">
            <button
              onClick={() => navigate('/')}
              className="flex-1 py-3 px-6 bg-gradient-to-r from-[#D4742a] to-[#c7732a] hover:from-[#D4742a]/80 hover:to-[#c7732a]/80 text-white font-bold rounded-xl transition-all transform hover:scale-105 shadow-lg max-w-[300px]"
            >
              Start Playing 🎮
            </button>
            {/* <button
              onClick={() => navigate('/scores')}
              className="flex-1 py-4 px-6 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border-2 border-white/30 transition-all"
            >
              View Leaderboard 🏆
            </button> */}
          </div>

        </div>
      </div>
    </Background>
  );
});

InstructionsPage.displayName = 'InstructionsPage';