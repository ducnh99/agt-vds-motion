import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface LineChartPoint {
  label: string;
  value: number;
}

export interface LineChartProps {
  data: LineChartPoint[];
  width?: number;
  height?: number;
  lineColor?: string;
  fillColor?: string;
  delayFrames?: number;
  durationInFrames?: number;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  width = 920,
  height = 420,
  lineColor = "#2DD4BF",
  fillColor = "rgba(45, 212, 191, 0.14)",
  delayFrames = 0,
  durationInFrames = 40,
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

  if (data.length < 2) {
    return null;
  }

  const padX = 56;
  const padTop = 36;
  const padBottom = 52;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const minVal = Math.min(...data.map((d) => d.value));
  const maxVal = Math.max(...data.map((d) => d.value));
  const range = Math.max(1, maxVal - minVal);

  const coords = data.map((d, i) => ({
    x: padX + (i / (data.length - 1)) * innerW,
    y: padTop + innerH - ((d.value - minVal) / range) * innerH,
    ...d,
  }));

  const pathD = coords
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${height - padBottom} L ${coords[0].x} ${height - padBottom} Z`;
  const clipWidth = padX + innerW * progress;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <clipPath id="vds-line-chart-clip">
          <rect x={0} y={0} width={clipWidth} height={height} />
        </clipPath>
      </defs>

      <line
        x1={padX}
        y1={height - padBottom}
        x2={width - padX}
        y2={height - padBottom}
        stroke="rgba(148,163,184,0.35)"
        strokeWidth={2}
      />

      <g clipPath="url(#vds-line-chart-clip)">
        <path d={areaD} fill={fillColor} />
        <path
          d={pathD}
          fill="none"
          stroke={lineColor}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((pt) => (
          <circle
            key={pt.label}
            cx={pt.x}
            cy={pt.y}
            r={6}
            fill="#0F172A"
            stroke={lineColor}
            strokeWidth={3}
          />
        ))}
      </g>

      {coords.map((pt) => (
        <text
          key={`lbl-${pt.label}`}
          x={pt.x}
          y={height - padBottom + 28}
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize={16}
          fontFamily={TYPOGRAPHY.fontFamily.body}
        >
          {pt.label}
        </text>
      ))}
    </svg>
  );
};
