import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress, staggerDelay } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface BarChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface BarChartProps {
  data: BarChartDatum[];
  width?: number;
  height?: number;
  unit?: string;
  delayFrames?: number;
  defaultBarColor?: string;
  textColor?: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  width = 920,
  height = 420,
  unit = "",
  delayFrames = 0,
  defaultBarColor = "#38BDF8",
  textColor = "#F8FAFC",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const paddingBottom = 56;
  const paddingTop = 44;
  const chartHeight = height - paddingBottom - paddingTop;
  const gap = 24;
  const barWidth = Math.max(
    24,
    (width - gap * (data.length + 1)) / Math.max(1, data.length)
  );

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line
        x1={16}
        y1={height - paddingBottom}
        x2={width - 16}
        y2={height - paddingBottom}
        stroke="rgba(148,163,184,0.35)"
        strokeWidth={2}
      />
      {data.map((datum, index) => {
        const progress = springProgress(
          frame,
          fps,
          delayFrames + staggerDelay(index, 5),
          "smooth"
        );
        const targetH = (datum.value / maxVal) * chartHeight;
        const currentH = targetH * progress;
        const x = gap + index * (barWidth + gap);
        const y = height - paddingBottom - currentH;

        return (
          <g key={datum.label}>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={Math.max(0, currentH)}
              rx={8}
              fill={datum.color ?? defaultBarColor}
            />
            <text
              x={x + barWidth / 2}
              y={y - 10}
              textAnchor="middle"
              fill={textColor}
              fontSize={18}
              fontWeight={700}
              fontFamily={TYPOGRAPHY.fontFamily.mono}
              opacity={interpolate(progress, [0.4, 1], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            >
              {datum.value.toLocaleString("vi-VN")}
              {unit ? ` ${unit}` : ""}
            </text>
            <text
              x={x + barWidth / 2}
              y={height - paddingBottom + 30}
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize={18}
              fontWeight={500}
              fontFamily={TYPOGRAPHY.fontFamily.body}
            >
              {datum.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
