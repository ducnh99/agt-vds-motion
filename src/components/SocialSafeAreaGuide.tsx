import React from "react";
import { AbsoluteFill } from "remotion";
import { useResponsiveLayout } from "../config/responsive";

/**
 * Development & QA-ONLY Social Media Safe Area Overlay (TikTok / YouTube Shorts / Facebook Reels).
 * NEVER rendered in final exported videos — only enabled via explicit preview prop `showSafeAreaGuide`.
 */
export const SocialSafeAreaGuide: React.FC = () => {
  const { width, height, safeArea, isPortrait } = useResponsiveLayout();
  if (!isPortrait) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Top platform UI zone (180px) */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: safeArea.top,
          backgroundColor: "rgba(239, 68, 68, 0.22)",
          borderBottom: "2px dashed rgba(248, 113, 113, 0.85)",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          paddingBottom: 12,
          color: "#FECACA",
          fontSize: 22,
          fontWeight: 700,
          fontFamily: "sans-serif",
        }}
      >
        TOP PLATFORM UI ZONE (180px)
      </div>

      {/* Bottom caption / account / nav zone (420px) */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: safeArea.bottom,
          backgroundColor: "rgba(239, 68, 68, 0.22)",
          borderTop: "2px dashed rgba(248, 113, 113, 0.85)",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "flex-start",
          padding: "20px 32px",
          color: "#FECACA",
          fontSize: 22,
          fontWeight: 700,
          fontFamily: "sans-serif",
        }}
      >
        BOTTOM CAPTION / ACCOUNT / NAV ZONE (420px)
      </div>

      {/* Right interaction buttons zone (180px) */}
      <div
        style={{
          position: "absolute",
          top: safeArea.top,
          bottom: safeArea.bottom,
          right: 0,
          width: safeArea.right,
          backgroundColor: "rgba(245, 158, 11, 0.18)",
          borderLeft: "2px dashed rgba(251, 191, 36, 0.85)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 36,
          paddingBottom: 60,
        }}
      >
        {["Avatar", "Like", "Comment", "Save", "Share"].map((btn) => (
          <div
            key={btn}
            style={{
              width: 76,
              height: 76,
              borderRadius: 38,
              border: "2px solid rgba(253, 224, 71, 0.85)",
              backgroundColor: "rgba(0,0,0,0.4)",
              color: "#FEF08A",
              fontSize: 16,
              fontWeight: 700,
              fontFamily: "sans-serif",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {btn}
          </div>
        ))}
      </div>

      {/* Safe Area inner green frame */}
      <div
        style={{
          position: "absolute",
          top: safeArea.top,
          left: safeArea.left,
          width: width - safeArea.left - safeArea.right,
          height: height - safeArea.top - safeArea.bottom,
          border: "2px solid rgba(34, 197, 94, 0.9)",
        }}
      />
    </AbsoluteFill>
  );
};
