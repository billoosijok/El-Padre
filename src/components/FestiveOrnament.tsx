import type { CSSProperties } from "react";

import type { FestiveEvent } from "@/config/fetes";

interface OrnamentProps {
  kind: FestiveEvent["theme"]["ornament"];
  className?: string;
  size?: number;
  style?: CSSProperties;
}

/** Snowflake or star motif shared by the festive pages and the booking form. */
export const Ornament = ({ kind, className = "", size, style }: OrnamentProps) => {
  if (kind === "star") {
    return (
      <svg
        aria-hidden="true"
        className={className}
        fill="currentColor"
        height={size}
        style={style}
        viewBox="0 0 48 48"
        width={size}
      >
        <path d="M24 3l5.6 13.4L44 17.6l-11 9.5 3.4 14.2L24 33.8l-12.4 7.5L15 27.1 4 17.6l14.4-1.2z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={1.2}
      style={style}
      viewBox="0 0 48 48"
      width={size}
    >
      {[0, 60, 120].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 24 24)`}>
          <line x1="24" x2="24" y1="2" y2="46" />
          <polyline points="18,8 24,13 30,8" />
          <polyline points="18,40 24,35 30,40" />
        </g>
      ))}
      <circle cx="24" cy="24" r="3" />
    </svg>
  );
};
