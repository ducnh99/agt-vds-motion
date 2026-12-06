import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress } from "../animations/presets";

export type BuiltinIconName =
  | "star"
  | "planet"
  | "compass"
  | "atom"
  | "clock"
  | "leaf"
  | "spark";

export interface AnimatedIconProps {
  name?: BuiltinIconName;
  size?: number;
  color?: string;
  delayFrames?: number;
  pulse?: boolean;
  rotateSpeed?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

const renderBuiltinSvg = (name: BuiltinIconName, color: string) => {
  switch (name) {
    case "star":
      return (
        <polygon
          points="24,4 29.8,16.5 43.5,18.2 33.4,27.8 36,41.5 24,34.8 12,41.5 14.6,27.8 4.5,18.2 18.2,16.5"
          fill={color}
        />
      );
    case "planet":
      return (
        <g>
          <circle cx="24" cy="24" r="11" fill={color} />
          <ellipse
            cx="24"
            cy="24"
            rx="20"
            ry="6"
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            transform="rotate(-22 24 24)"
          />
        </g>
      );
    case "compass":
      return (
        <g fill="none" stroke={color} strokeWidth="2.5">
          <circle cx="24" cy="24" r="18" />
          <polygon points="24,11 29,24 24,37 19,24" fill={color} />
        </g>
      );
    case "atom":
      return (
        <g fill="none" stroke={color} strokeWidth="2.2">
          <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(30 24 24)" />
          <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(-30 24 24)" />
          <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(90 24 24)" />
          <circle cx="24" cy="24" r="3.5" fill={color} />
        </g>
      );
    case "clock":
      return (
        <g fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round">
          <circle cx="24" cy="24" r="18" />
          <line x1="24" y1="24" x2="24" y2="13" />
          <line x1="24" y1="24" x2="33" y2="27" />
        </g>
      );
    case "leaf":
      return (
        <path
          d="M10 38 C10 18 24 8 40 8 C40 24 30 38 10 38 Z M10 38 L28 20"
          fill={color}
          fillOpacity={0.25}
          stroke={color}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      );
    case "spark":
    default:
      return (
        <path
          d="M24 4 L28 20 L44 24 L28 28 L24 44 L20 28 L4 24 L20 20 Z"
          fill={color}
        />
      );
  }
};

export const AnimatedIcon: React.FC<AnimatedIconProps> = ({
  name = "spark",
  size = 48,
  color = "#FBBF24",
  delayFrames = 0,
  pulse = false,
  rotateSpeed = 0,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entry = springProgress(frame, fps, delayFrames, "pop");
  const pulseScale = pulse ? 1 + 0.05 * Math.sin((frame / fps) * Math.PI * 2) : 1;
  const rotation = rotateSpeed * frame;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: interpolate(entry, [0, 1], [0, 1]),
        transform: `scale(${entry * pulseScale}) rotate(${rotation}deg)`,
        ...style,
      }}
    >
      {children ?? (
        <svg viewBox="0 0 48 48" width={size} height={size}>
          {renderBuiltinSvg(name, color)}
        </svg>
      )}
    </div>
  );
};
