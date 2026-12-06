import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface PieSlice {
  label: string;
  value: number;
  color: string;
}

export interface PieChartProps {
  slices: PieSlice[];
  size?: number;
  donut?: boolean;
  delayFrames?: number;
  durationInFrames?: number;
  showLegend?: boolean;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const clampedEnd = Math.min(startAngle + 359.99, endAngle);
  const start = polarToCartesian(cx, cy, r, clampedEnd);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = clampedEnd - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    cx,
    cy,
    "L",
    start.x,
    start.y,
    "A",
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    "Z",
  ].join(" ");
}

export const PieChart: React.FC<PieChartProps> = ({
  slices,
  size = 360,
  donut = true,
  delayFrames = 0,
  durationInFrames = 36,
  showLegend = true,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame - delayFrames,
    [0, Math.max(1, durationInFrames)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.decelerate,
    }
  );

  const total = slices.reduce((acc, s) => acc + Math.max(0, s.value), 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.44;
  let runningAngle = 0;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((slice) => {
          const sweep = (slice.value / total) * 360 * progress;
          const startAngle = runningAngle;
          const endAngle = runningAngle + sweep;
          runningAngle = endAngle;
          if (sweep < 0.2) {
            return null;
          }
          return (
            <path
              key={slice.label}
              d={describeArc(cx, cy, r, startAngle, endAngle)}
              fill={slice.color}
              stroke="#0B1221"
              strokeWidth={2}
            />
          );
        })}
        {donut ? <circle cx={cx} cy={cy} r={r * 0.54} fill="#0B1221" /> : null}
      </svg>

      {showLegend ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            fontFamily: TYPOGRAPHY.fontFamily.body,
          }}
        >
          {slices.map((slice) => {
            const pct = ((slice.value / total) * 100).toFixed(1);
            return (
              <div
                key={slice.label}
                style={{ display: "flex", alignItems: "center", gap: 12 }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    backgroundColor: slice.color,
                  }}
                />
                <span style={{ color: "#F8FAFC", fontSize: 20, fontWeight: 600 }}>
                  {slice.label}
                </span>
                <span
                  style={{
                    color: "#94A3B8",
                    fontSize: 18,
                    fontFamily: TYPOGRAPHY.fontFamily.mono,
                  }}
                >
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
