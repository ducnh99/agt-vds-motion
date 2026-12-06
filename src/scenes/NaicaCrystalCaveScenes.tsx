import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { pathDrawProgress } from "../animations/advanced";
import { MOTION_EASINGS, springProgress } from "../animations/presets";
import {
  CinematicScene25D,
  CountryHighlight,
  DocumentaryLabel,
  SceneTransition,
  WorldMap,
} from "../components";
import { TYPOGRAPHY } from "../config/design-system";

const DiscreetBadge: React.FC<{ text: string; position?: "top-right" | "top-left" }> = ({
  text,
  position = "top-right",
}) => (
  <div
    style={{
      position: "absolute",
      top: 34,
      right: position === "top-right" ? 56 : undefined,
      left: position === "top-left" ? 56 : undefined,
      fontFamily: TYPOGRAPHY.fontFamily.body,
      fontSize: 14,
      fontStyle: "italic",
      color: "rgba(226, 232, 240, 0.78)",
      textShadow: "0 2px 8px rgba(0, 0, 0, 0.95)",
      pointerEvents: "none",
    }}
  >
    {text}
  </div>
);

/**
 * Scene 1 — Hook: Colossal translucent selenite crystal palace emerging from subterranean darkness.
 */
export const NaicaScene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const entry = springProgress(frame, fps, 12, "smooth");

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/ep01-naica-crystal-cave/scene1-hook-crystals.png"
        shot="dolly-in"
        fromScale={1.0}
        toScale={1.13}
        particleColor="#FEF3C7"
        particleCount={38}
        particleDriftX={10}
        lightWashColor="rgba(251, 191, 36, 0.28)"
        lightWashOpacity={0.22}
        lightWashPosition="58% 45%"
        seed={1101}
      >
        <div
          style={{
            position: "absolute",
            left: 88,
            top: 340,
            opacity: entry,
            transform: `translateY(${interpolate(entry, [0, 1], [22, 0])}px)`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: TYPOGRAPHY.fontFamily.body,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.24em",
              color: "#FDE047",
              textTransform: "uppercase",
              marginBottom: 14,
              textShadow: "0 2px 12px rgba(0,0,0,0.95)",
            }}
          >
            NHỮNG ĐỊA ĐIỂM KỲ LẠ • TẬP 01
          </div>
          <div
            style={{
              fontFamily: TYPOGRAPHY.fontFamily.heading,
              fontSize: 66,
              fontWeight: 800,
              lineHeight: 1.08,
              color: "#FFFFFF",
              textShadow: "0 6px 28px rgba(0, 0, 0, 0.92)",
              maxWidth: 680,
            }}
          >
            Hang Pha Lê
            <br />
            Naica
          </div>
        </div>
        <DiscreetBadge text="* Minh họa tái dựng khoa học (AI)" />
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 2 — Location: Real NASA/ASTER Public Domain satellite imagery of Naica Mine
 * combined with an animated D3-geo Mexico map inset highlighting Chihuahua.
 */
export const NaicaScene2Location: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const pulse = 1 + 0.35 * Math.sin((frame / fps) * Math.PI * 2.2);
  const mapEntry = springProgress(frame, fps, 8, "snappy");

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/ep01-naica-crystal-cave/real-naica-aster-nasa-16x9.jpg"
        shot="top-down"
        fromScale={1.04}
        toScale={1.18}
        brightness={0.82}
        contrast={1.08}
        particleCount={0}
        seed={1102}
      >
        {/* Subtle D3-geo Mexico locator inset (top-left) */}
        <div
          style={{
            position: "absolute",
            top: 44,
            left: 56,
            width: 390,
            height: 215,
            borderRadius: 14,
            overflow: "hidden",
            backgroundColor: "rgba(6, 15, 28, 0.78)",
            border: "1px solid rgba(148, 163, 184, 0.32)",
            boxShadow: "0 12px 32px rgba(0,0,0,0.65)",
            opacity: mapEntry,
            transform: `translateY(${interpolate(mapEntry, [0, 1], [16, 0])}px)`,
          }}
        >
          <WorldMap
            width={390}
            height={215}
            projectionType="naturalEarth"
            oceanColor="#071526"
            landColor="#1E3A5F"
            borderColor="#335C81"
          >
            {(projection) => (
              <CountryHighlight
                countryId="484"
                projection={projection}
                color="#F59E0B"
                strokeColor="#FEF08A"
                label="Mexico"
                delayFrames={6}
              />
            )}
          </WorldMap>
        </div>

        {/* Target reticle over Naica Mine */}
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <circle
            cx={960}
            cy={520}
            r={34 * pulse}
            fill="none"
            stroke="#FDE047"
            strokeWidth={2.5}
            opacity={0.75}
          />
          <circle cx={960} cy={520} r={8} fill="#FDE047" />
          <DocumentaryLabel
            value="Naica, Chihuahua"
            caption="27,8°B • 105,5°T • Phát hiện năm 2000"
            x={1060}
            y={430}
            delayFrames={16}
            accentColor="#FEF08A"
            pointerTargetX={968}
            pointerTargetY={516}
          />
        </svg>

        <DiscreetBadge text="Ảnh vệ tinh thật: NASA/ASTER (Public Domain)" />
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 3 — Descent Underground: Animated 2.5D geological cross-section descending
 * from the Chihuahuan Desert down 300 meters through limestone to the crystal chamber.
 */
export const NaicaScene3Descent: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const descent = interpolate(
    frame,
    [10, Math.max(24, durationInFrames - 20)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.dramatic,
    }
  );
  const currentDepth = Math.round(descent * 300);
  const gaugeTop = 180;
  const gaugeBottom = 780;
  const markerY = gaugeTop + (gaugeBottom - gaugeTop) * descent;

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/ep01-naica-crystal-cave/scene3-geological-shaft.png"
        shot="pan"
        fromScale={1.08}
        toScale={1.16}
        fromY={44}
        toY={-48}
        particleColor="#FB923C"
        particleCount={28}
        particleDriftX={6}
        lightWashColor="rgba(234, 88, 12, 0.34)"
        lightWashOpacity={0.18 + descent * 0.16}
        lightWashPosition="50% 92%"
        seed={1103}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Vertical animated depth gauge on right */}
          <line
            x1={1760}
            y1={gaugeTop}
            x2={1760}
            y2={gaugeBottom}
            stroke="rgba(226,232,240,0.3)"
            strokeWidth={3}
          />
          <line
            x1={1760}
            y1={gaugeTop}
            x2={1760}
            y2={markerY}
            stroke="#F59E0B"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <circle cx={1760} cy={markerY} r={10} fill="#FEF08A" />
          <text
            x={1736}
            y={markerY + 8}
            textAnchor="end"
            fill="#FEF08A"
            fontSize={34}
            fontWeight={800}
            fontFamily={TYPOGRAPHY.fontFamily.mono}
            style={{ filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.95))" }}
          >
            -{currentDepth} m
          </text>

          <DocumentaryLabel
            value="Tầng đá vôi"
            caption="Độ sâu ~300 m dưới lòng đất"
            x={92}
            y={180}
            delayFrames={18}
            accentColor="#E2E8F0"
          />
          <DocumentaryLabel
            value="Khối magma ngầm"
            caption="Nguồn nhiệt sâu bên dưới"
            x={92}
            y={760}
            delayFrames={52}
            accentColor="#FB923C"
          />
        </svg>

        <DiscreetBadge text="* Mặt cắt địa chất minh họa khoa học — không theo tỷ lệ thực tế" />
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 4 — Giant Crystals Revealed: Panoramic push across translucent selenite beams.
 */
export const NaicaScene4Crystals: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/ep01-naica-crystal-cave/scene4-giant-crystals.png"
        shot="pan"
        fromScale={1.04}
        toScale={1.12}
        fromX={26}
        toX={-26}
        particleColor="#FEF9C3"
        particleCount={36}
        particleDriftX={18}
        lightWashColor="rgba(254, 240, 138, 0.25)"
        lightWashOpacity={0.2}
        lightWashPosition="45% 42%"
        seed={1104}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <DocumentaryLabel
            value="Selenite"
            caption="Thạch cao tự nhiên (CaSO₄·2H₂O)"
            x={92}
            y={110}
            delayFrames={16}
            accentColor="#FEF08A"
          />
        </svg>
        <DiscreetBadge text="* Minh họa tái dựng khoa học (AI)" />
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 5 — Human Scale Comparison: Tiny explorer beside 11-12m selenite beams with clean SVG measurement line.
 */
export const NaicaScene5Scale: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const rulerDraw = pathDrawProgress(frame, 14, 42);

  const rx1 = 225;
  const ry1 = 945;
  const rx2 = 885;
  const ry2 = 85;
  const len = Math.hypot(rx2 - rx1, ry2 - ry1);

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/ep01-naica-crystal-cave/scene5-human-scale.png"
        shot="dolly-out"
        fromScale={1.12}
        toScale={1.02}
        particleColor="#FDE68A"
        particleCount={28}
        particleDriftX={10}
        seed={1105}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Thin scientific measurement span along the giant crystal */}
          <line
            x1={rx1}
            y1={ry1}
            x2={rx2}
            y2={ry2}
            stroke="#FDE047"
            strokeWidth={3}
            strokeDasharray={`${len}`}
            strokeDashoffset={len * (1 - rulerDraw)}
            opacity={0.85}
          />
          <circle cx={rx1} cy={ry1} r={6} fill="#FDE047" opacity={rulerDraw} />
          <circle cx={rx2} cy={ry2} r={6} fill="#FDE047" opacity={rulerDraw} />

          <DocumentaryLabel
            value="11 – 12 m"
            caption="Đường kính > 1 m • Nặng tới ~55 tấn"
            x={92}
            y={128}
            delayFrames={18}
            accentColor="#FEF08A"
          />
        </svg>
        <DiscreetBadge text="* Minh họa so sánh kích thước (AI)" />
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 6 — Extreme Environment: Oppressive 58°C heat & near-100% humidity steam haze.
 */
export const NaicaScene6Environment: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const heatProgress = interpolate(frame, [10, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.decelerate,
  });
  const temp = Math.round(25 + heatProgress * 33); // 25 -> 58°C
  const hum = Math.round(50 + heatProgress * 49); // 50 -> 99%

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/ep01-naica-crystal-cave/scene6-extreme-environment.png"
        shot="close-up"
        fromScale={1.02}
        toScale={1.13}
        particleColor="#FDBA74"
        particleCount={44}
        particleDriftX={-12}
        lightWashColor="rgba(234, 88, 12, 0.36)"
        lightWashOpacity={0.28}
        lightWashPosition="50% 60%"
        seed={1106}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <DocumentaryLabel
            value={`${temp} °C`}
            caption="Nhiệt độ không khí tối đa"
            x={96}
            y={140}
            delayFrames={8}
            accentColor="#FB923C"
          />
          <DocumentaryLabel
            value={`${hum}%`}
            caption="Độ ẩm gần bão hòa (90–99%)"
            x={96}
            y={260}
            delayFrames={20}
            accentColor="#7DD3FC"
          />
        </svg>
        <DiscreetBadge text="* Minh họa môi trường hang Naica (AI)" />
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 7 — Crystal Formation Process: Submerged hydrothermal cavern with animated crystal growth overlay.
 */
export const NaicaScene7Formation: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const growth = interpolate(
    frame,
    [12, Math.max(30, durationInFrames - 22)],
    [0.12, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.standard,
    }
  );

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/ep01-naica-crystal-cave/scene7-hydrothermal-growth.png"
        shot="dolly-in"
        fromScale={1.0}
        toScale={1.1}
        fromY={18}
        toY={-18}
        particleColor="#5EEAD4"
        particleCount={48}
        particleDriftX={-16}
        lightWashColor="rgba(20, 184, 166, 0.28)"
        lightWashOpacity={0.22}
        lightWashPosition="50% 45%"
        seed={1107}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Animated translucent crystal growth schematic overlay (bottom-right) */}
          <g transform="translate(1540, 760)" opacity={0.86}>
            <polygon
              points={`0,0 -22,${-170 * growth} 0,${-210 * growth} 22,${-170 * growth}`}
              fill="rgba(254, 240, 138, 0.28)"
              stroke="#FEF08A"
              strokeWidth={2}
            />
            <polygon
              points={`42,0 24,${-125 * growth} 42,${-155 * growth} 60,${-125 * growth}`}
              fill="rgba(125, 211, 252, 0.24)"
              stroke="#7DD3FC"
              strokeWidth={1.8}
            />
            <polygon
              points={`-42,0 -58,${-110 * growth} -42,${-135 * growth} -26,${-110 * growth}`}
              fill="rgba(254, 240, 138, 0.22)"
              stroke="#FDE047"
              strokeWidth={1.8}
            />
            <text
              x={0}
              y={32}
              textAnchor="middle"
              fill="#E2E8F0"
              fontSize={16}
              fontWeight={600}
              fontFamily={TYPOGRAPHY.fontFamily.mono}
            >
              +{Math.round(growth * 500)}.000 năm
            </text>
          </g>

          <DocumentaryLabel
            value="54 – 58 °C"
            caption="Nước thủy nhiệt giàu thạch cao ổn định"
            x={96}
            y={132}
            delayFrames={12}
            accentColor="#5EEAD4"
          />
        </svg>
        <DiscreetBadge text="* Minh họa quá trình kết tinh thủy nhiệt (AI)" />
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 8 — Grand Finale: Sweeping wide dolly-out across the Crystal Cathedral with scientific citations.
 */
export const NaicaScene8Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const creditOp = interpolate(frame, [16, 36], [0, 0.88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={14}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/ep01-naica-crystal-cave/scene8-finale-cathedral.png"
        shot="dolly-out"
        fromScale={1.12}
        toScale={1.0}
        particleColor="#FEF08A"
        particleCount={36}
        particleDriftX={10}
        lightWashColor="rgba(251, 191, 36, 0.25)"
        lightWashOpacity={0.2}
        lightWashPosition="50% 45%"
        seed={1108}
      >
        <div
          style={{
            position: "absolute",
            top: 38,
            left: 64,
            right: 64,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            opacity: creditOp,
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: 15,
            color: "#CBD5E1",
            textShadow: "0 2px 10px rgba(0,0,0,0.95)",
            pointerEvents: "none",
          }}
        >
          <span>Nguồn: García-Ruiz et al. (Geology 2007, PNAS 2011) • NASA/ASTER</span>
          <span style={{ fontStyle: "italic" }}>
            Ảnh vệ tinh NASA (tư liệu thật) • Cảnh hang động (minh họa tái dựng AI)
          </span>
        </div>
      </CinematicScene25D>
    </SceneTransition>
  );
};
