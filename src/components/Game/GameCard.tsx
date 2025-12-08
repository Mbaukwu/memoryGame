
import { memo } from 'react';
import { type CardProps } from '../../types/gameType';
import { BackTileImage } from '../UI/Backtile';


export const GameCard = memo(({ card, onClick, isDisabled }: CardProps) => {
  // 
  const handleCardClick = () => {
    if (card.isFlipped || card.isMatched || isDisabled) {
      return;
    }
    onClick(card.id);
  };

  return (
    <div
      onClick={handleCardClick}
      className={`
        relative w-full h-full cursor-pointer 
        ${card.isMatched ? "opacity-50" : ""}
        ${!card.isFlipped && !card.isMatched ? "hover:scale-105 hover:brightness-110 transition-transform duration-300" : ""}
      `}
    >
      {/* perspective wrapper */}
      <div style={{ perspective: "1000px" }} className="w-full h-full">
        {/* flip container */}
        <div
          className={`
            relative w-full h-full transition-transform duration-500 transform-style-3d
            ${card.isMatched ? "shadow-[0_0_15px_rgba(212,116,42,0.7)]" : ""}
            ${card.isFlipped || card.isMatched ? "rotate-y-180" : ""}
          `}

        >
          {/* back */}
          <div className="
            absolute w-full h-full 
            backface-hidden 
            rounded-xl bg-gradient-to-br from-[#833d04]/60 to-[#2f1135]/40
            border-4 border-white/20 shadow-xl 
            flex items-center justify-center
          ">
            <BackTileImage  />
          </div>

          {/* Card Front*/}
          <div className="
            absolute w-full h-full 
            backface-hidden rotate-y-180 
            rounded-xl bg-[#2f1135]/60 
            border-4 border-[#7c3b09] shadow-xl 
            flex flex-col items-center justify-center p-1 sm:p-2 md:p-3
          ">
            {/* Image container  */}
            <div className="w-full flex-1 flex items-center justify-center min-h-0">
              <img
                src={card.pokemon.sprite}
                alt={card.pokemon.name}
                className="w-[95%] h-[95%] object-contain pointer-events-none"
              />
            </div>
            {/* Name */}
            <p className="text-[0.55rem] xs:text-[0.6rem] sm:text-[0.65rem] md:text-xs lg:text-sm font-bold text-slate-400 capitalize mt-0.5 sm:mt-1 flex-shrink-0 truncate w-full text-center px-1">
              {card.pokemon.name}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison: Only re-render if these specific values change
  return (
    prevProps.card.isFlipped === nextProps.card.isFlipped &&
    prevProps.card.isMatched === nextProps.card.isMatched &&
    prevProps.isDisabled === nextProps.isDisabled &&
    prevProps.card.id === nextProps.card.id
  );
})
GameCard.displayName = 'GameCard'