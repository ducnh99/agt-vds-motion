import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";

export interface IllustrationLayerSpec {
  id: string;
  /** Path relative to public/ (PNG, WebP, or SVG) or custom React SVG element. */
  src?: string;
  node?: React.ReactNode;
  depth?: number;
  opacity?: number;
  blendMode?: React.CSSProperties["mixBlendMode"];
  blurPx?: number;
  dropShadow?: string;
}

export interface LayeredIllustrationProps {
  layers: IllustrationLayerSpec[];
  panX?: number;
  panY?: number;
  style?: React.CSSProperties;
}

/**
 * Composes multi-layer SVG, PNG, or WebP transparent editorial illustrations
 * with deterministic depth parallax, blend modes, and atmospheric shadows.
 */
export const LayeredIllustration: React.FC<LayeredIllustrationProps> = ({
  layers,
  panX = 40,
  panY = 12,
  style,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.standard,
  });

  return (
    <AbsoluteFill style={style}>
      {layers.map((layer) => {
        const depth = layer.depth ?? 1;
        const tx = (progress - 0.5) * panX * depth;
        const ty = (progress - 0.5) * panY * depth;
        const filters = [
          layer.blurPx ? `blur(${layer.blurPx}px)` : "",
          layer.dropShadow ? `drop-shadow(${layer.dropShadow})` : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <AbsoluteFill
            key={layer.id}
            style={{
              opacity: layer.opacity ?? 1,
              mixBlendMode: layer.blendMode,
              transform: `translate3d(${tx}px, ${ty}px, 0)`,
              filter: filters || undefined,
            }}
          >
            {layer.node ??
              (layer.src ? (
                <Img
                  src={staticFile(layer.src)}
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              ) : null)}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
