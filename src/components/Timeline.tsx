import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EASINGS, springProgress, staggerDelay } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface TimelineEvent {
  year: string;
  title: string;
  description?: string;
  highlighted?: boolean;
}

export interface TimelineProps {
  events: TimelineEvent[];
  delayFrames?: number;
  accentColor?: string;
  lineColor?: string;
  textColor?: string;
  width?: number;
}

export const Timeline: React.FC<TimelineProps> = ({
  events,
  delayFrames = 0,
  accentColor = "#EAB308",
  lineColor = "#64748B",
  textColor = "#F8FAFC",
  width = 1480,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lineProgress = interpolate(
    frame - delayFrames,
    [0, 30],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.decelerate,
    }
  );

  return (
    <div
      style={{
        width,
        position: "relative",
        paddingTop: 40,
        paddingBottom: 40,
        fontFamily: TYPOGRAPHY.fontFamily.body,
      }}
    >
      {/* Horizontal axis */}
      <div
        style={{
          position: "relative",
          height: 4,
          backgroundColor: `${lineColor}44`,
          borderRadius: 999,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${lineProgress * 100}%`,
            height: "100%",
            backgroundColor: accentColor,
          }}
        />
      </div>

      {/* Nodes */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: -13,
          gap: 24,
        }}
      >
        {events.map((event, index) => {
          const entry = springProgress(
            frame,
            fps,
            delayFrames + 8 + staggerDelay(index, 8),
            "snappy"
          );
          return (
            <div
              key={`${event.year}-${index}`}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                opacity: entry,
                transform: `translateY(${interpolate(entry, [0, 1], [18, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: event.highlighted ? 24 : 18,
                  height: event.highlighted ? 24 : 18,
                  borderRadius: "50%",
                  backgroundColor: event.highlighted ? accentColor : "#0F172A",
                  border: `3px solid ${accentColor}`,
                  boxShadow: event.highlighted ? `0 0 18px ${accentColor}99` : "none",
                }}
              />
              <div
                style={{
                  marginTop: 16,
                  fontSize: 22,
                  fontWeight: TYPOGRAPHY.weight.bold,
                  color: accentColor,
                  fontFamily: TYPOGRAPHY.fontFamily.mono,
                }}
              >
                {event.year}
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontSize: 22,
                  fontWeight: TYPOGRAPHY.weight.semibold,
                  color: textColor,
                }}
              >
                {event.title}
              </div>
              {event.description ? (
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 17,
                    color: "#CBD5E1",
                    lineHeight: 1.4,
                    maxWidth: 260,
                  }}
                >
                  {event.description}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};
