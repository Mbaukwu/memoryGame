import { memo } from "react";
import { type CardProps } from "../../types/gameType";
import { BackTileImage } from "../UI/Backtile";

const RING_RADIUS = 13;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const GameCard = memo(
  ({
    card,
    onClick,
    isDisabled,
    flipTimerRemaining = 0,
    flipTimerTotal = 0,
    isShuffling = false,
  }: CardProps) => {
    const isUnclickable = card.isFlipped || card.isMatched || isDisabled;

    const handleCardClick = () => {
      if (isUnclickable) {
        return;
      }
      onClick(card.id);
    };

    const showFlipRing =
      card.isFlipped && !card.isMatched && flipTimerTotal > 0 && flipTimerRemaining > 0;
    const progress = showFlipRing
      ? Math.max(0, Math.min(1, flipTimerRemaining / flipTimerTotal))
      : 0;
    const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

    const ariaLabel = card.isMatched
      ? `${card.pokemon.name}, matched`
      : card.isFlipped
        ? `${card.pokemon.name}, face up`
        : "Hidden Pokémon card";

    return (
      <button
        type="button"
        onClick={handleCardClick}
        disabled={isUnclickable}
        aria-label={ariaLabel}
        className={`
          relative w-full h-full block text-left border-0 bg-transparent p-0 select-none
          focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5893f] rounded-xl
          ${isUnclickable ? "cursor-default" : "cursor-pointer"}
          ${card.isMatched ? "opacity-60" : ""}
          ${card.isMismatched ? "animate-shake" : ""}
          ${isShuffling && !card.isMatched ? "scale-90 blur-[2px] rotate-6 transition-all duration-300" : ""}
          ${
            !card.isFlipped && !card.isMatched && !isShuffling && !isDisabled
              ? "hover:scale-105 hover:brightness-110 transition-transform duration-300"
              : ""
          }
        `}
      >
        {/* perspective wrapper */}
        <div style={{ perspective: "1000px" }} className="w-full h-full">
          {/* flip container */}
          <div
            className={`
              relative w-full h-full transition-transform duration-500 transform-style-3d
              ${card.isMatched ? "shadow-[0_0_15px_rgba(212,116,42,0.7)] rounded-xl" : ""}
              ${card.justMatched ? "animate-match-sparkle" : ""}
              ${card.isFlipped || card.isMatched ? "rotate-y-180" : ""}
            `}
          >
            {/* Card Back */}
            <div className="
              absolute w-full h-full
              backface-hidden
              rounded-xl bg-gradient-to-br from-[#833d04]/60 to-[#2f1135]/40
              border-2 sm:border-4 border-white/20 shadow-xl
              flex items-center justify-center p-1
            ">
              <BackTileImage />
            </div>

            {/* Card Front */}
            <div
              className={`
              absolute w-full h-full
              backface-hidden rotate-y-180
              rounded-xl bg-[#2f1135]/80
              border-2 sm:border-4 ${
                card.isMismatched
                  ? "border-red-500"
                  : card.isMatched
                    ? "border-amber-400/80"
                    : "border-[#7c3b09]"
              } shadow-xl
              flex flex-col items-center justify-center p-0.5 sm:p-2 overflow-hidden
            `}
            >
              {/* Per-Card Flip Countdown Ring */}
              {showFlipRing && (
                <div
                  className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 z-10 flex items-center justify-center"
                  title={`${flipTimerRemaining.toFixed(1)}s left`}
                >
                  <svg className="w-5 h-5 sm:w-7 sm:h-7 md:w-8 md:h-8 -rotate-90" viewBox="0 0 32 32">
                    <circle
                      cx="16"
                      cy="16"
                      r={RING_RADIUS}
                      fill="rgba(0,0,0,0.45)"
                      stroke="rgba(255,255,255,0.2)"
                      strokeWidth="3"
                    />
                    <circle
                      cx="16"
                      cy="16"
                      r={RING_RADIUS}
                      fill="transparent"
                      stroke={progress <= 0.35 ? "#ef4444" : "#f59e0b"}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={dashOffset}
                      style={{ transition: "stroke-dashoffset 100ms linear" }}
                    />
                  </svg>
                  <span className="absolute text-[7px] sm:text-[9px] font-bold text-white">
                    {flipTimerRemaining.toFixed(1)}
                  </span>
                </div>
              )}

              {/* Image container */}
              <div className="w-full flex-1 flex items-center justify-center min-h-0 overflow-hidden">
                <img
                  src={card.pokemon.sprite}
                  alt={card.pokemon.name}
                  className="max-w-[90%] max-h-[90%] object-contain pointer-events-none"
                />
              </div>

              {/* Name */}
              <p className="text-[0.5rem] leading-tight sm:text-[0.65rem] md:text-xs font-bold text-slate-300 capitalize mt-0.5 flex-shrink-0 truncate w-full text-center px-0.5 sm:px-1">
                {card.pokemon.name}
              </p>
            </div>
          </div>
        </div>
      </button>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.card.isFlipped === nextProps.card.isFlipped &&
      prevProps.card.isMatched === nextProps.card.isMatched &&
      prevProps.card.isMismatched === nextProps.card.isMismatched &&
      prevProps.card.justMatched === nextProps.card.justMatched &&
      prevProps.isDisabled === nextProps.isDisabled &&
      prevProps.card.id === nextProps.card.id &&
      prevProps.flipTimerRemaining === nextProps.flipTimerRemaining &&
      prevProps.flipTimerTotal === nextProps.flipTimerTotal &&
      prevProps.isShuffling === nextProps.isShuffling
    );
  }
);
GameCard.displayName = "GameCard";
