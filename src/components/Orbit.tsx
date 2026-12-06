import React from "react";

export interface OrbitProps {
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
  strokeColor?: string;
  strokeWidth?: number;
  opacity?: number;
  dashed?: boolean;
}

export const Orbit: React.FC<OrbitProps> = ({
  cx,
  cy,
  rx,
  ry = rx,
  strokeColor = "#94A3B8",
  strokeWidth = 1.5,
  opacity = 0.32,
  dashed = false,
}) => {
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="none"
      stroke={strokeColor}
      strokeWidth={strokeWidth}
      strokeDasharray={dashed ? "6 6" : undefined}
      opacity={opacity}
    />
  );
};
