import React from "react";

interface WaveTextProps {
  text: string;
  className?: string;
  letterClassName?: string;
  delayStepMs?: number;
  durationMs?: number;
  gradient?: boolean;
}

/**
 * WaveText renders high-clarity static typography with optional brand gradient styling.
 * The motion typography has been made static per user preference for maximum readability.
 */
export const WaveText: React.FC<WaveTextProps> = ({
  text,
  className = "",
  gradient = false,
}) => {
  return (
    <span
      className={`inline-block font-inherit ${
        gradient ? "wave-text-gradient" : ""
      } ${className}`}
      aria-label={text}
    >
      {text}
    </span>
  );
};

interface WaveBarsProps {
  className?: string;
  bars?: number;
}

/**
 * WaveBars renders a subtle static connection indicator.
 */
export const WaveBars: React.FC<WaveBarsProps> = ({
  className = "",
  bars = 4,
}) => {
  return (
    <span className={`inline-flex items-center gap-1 h-3.5 ${className}`} aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className="w-1 bg-[#1d75f2] dark:bg-[#00d2ff] rounded-full opacity-80"
          style={{
            height: `${40 + ((i % 3) * 25)}%`,
          }}
        />
      ))}
    </span>
  );
};

export default WaveText;
