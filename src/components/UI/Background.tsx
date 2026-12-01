import { type CSSProperties } from "react";
import styles from "../../styles/Background.module.css";

interface FloatingSquare {
  left: string;
  size: number;
  delay: string;
  duration: string;
  tint: "white" | "amber" | "purple";
}

const TINT_STYLES: Record<FloatingSquare["tint"], { bg: string; border: string }> = {
  white: {
    bg: "rgba(255, 255, 255, 0.07)",
    border: "rgba(255, 255, 255, 0.22)",
  },
  amber: {
    bg: "rgba(212, 116, 42, 0.13)",
    border: "rgba(229, 137, 63, 0.42)",
  },
  purple: {
    bg: "rgba(168, 85, 247, 0.14)",
    border: "rgba(192, 132, 252, 0.42)",
  },
};

const TINTS: FloatingSquare["tint"][] = ["white", "amber", "purple", "white"];

// 38 floating squares spread across the viewport (reduced by 10 from 48 for smoother rendering)
const FLOATING_SQUARES: FloatingSquare[] = Array.from({ length: 38 }, (_, idx) => {
  const leftPct = ((idx * 19 + 3) % 96) + 1;
  const size = 16 + ((idx * 23) % 116); // 16px - 131px
  const durationSec = 12 + ((idx * 7) % 24); // 12s - 35s
  const delaySec = idx % 2 === 0 ? -((idx * 3) % durationSec) : (idx * 2) % 12;

  return {
    left: `${leftPct}%`,
    size,
    delay: `${delaySec}s`,
    duration: `${durationSec}s`,
    tint: TINTS[idx % TINTS.length],
  };
});

const Background = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className={styles.area}>
      <ul className={styles.cubes} aria-hidden="true">
        {FLOATING_SQUARES.map((square, i) => {
          const colors = TINT_STYLES[square.tint];
          const style: CSSProperties = {
            left: square.left,
            width: `${square.size}px`,
            height: `${square.size}px`,
            animationDelay: square.delay,
            animationDuration: square.duration,
            background: colors.bg,
            borderColor: colors.border,
          };
          return <li key={i} style={style} />;
        })}
      </ul>

      {/* Render Everything inside the Background here */}
      <div className={styles.content}>{children}</div>
    </div>
  );
};

export default Background;
