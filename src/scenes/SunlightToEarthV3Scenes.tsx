import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { lightSweepIntensity, pathDrawProgress } from "../animations/advanced";
import { MOTION_EASINGS, springProgress } from "../animations/presets";
import {
  CinematicScene25D,
  DocumentaryLabel,
  LightBeamSequence,
  SceneTransition,
} from "../components";
import { TYPOGRAPHY } from "../config/design-system";

/**
 * Scene 1 — The Sun:
 * Semi-realistic solar granulation, coronal loops, subtle camera dolly-in,
 * warm plasma dust particles, and a whisper-clean documentary title.
 */
export const V3Scene1Sun: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const titlePop = springProgress(frame, fps, 14, "smooth");

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/sunlight-to-earth-v3/scene1-sun-establishing.png"
        shot="dolly-in"
        fromScale={1.0}
        toScale={1.14}
        fromX={0}
        toX={-32}
        originX="66%"
        originY="50%"
        particleColor="#FDE68A"
        particleCount={36}
        particleDriftX={14}
        lightWashColor="rgba(251, 146, 60, 0.35)"
        lightWashOpacity={0.28}
        lightWashPosition="66% 50%"
        seed={1001}
      >
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 390,
            opacity: titlePop,
            transform: `translateY(${interpolate(titlePop, [0, 1], [20, 0])}px)`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: TYPOGRAPHY.fontFamily.body,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.26em",
              color: "#FDE047",
              textTransform: "uppercase",
              marginBottom: 14,
              textShadow: "0 2px 12px rgba(0,0,0,0.8)",
            }}
          >
            KHÁM PHÁ VŨ TRỤ
          </div>
          <div
            style={{
              fontFamily: TYPOGRAPHY.fontFamily.heading,
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.1,
              color: "#FFFFFF",
              textShadow: "0 6px 28px rgba(0, 0, 0, 0.9)",
              maxWidth: 560,
            }}
          >
            Ánh Sáng Từ
            <br />
            Mặt Trời
          </div>
        </div>
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 2 — Light Begins Its Journey:
 * Close-up fiery limb of the Sun erupting volumetric light into space,
 * enhanced with an illustrative light propagation beam & clear scientific note.
 */
export const V3Scene2LightJourney: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const beamProgress = interpolate(
    frame,
    [10, Math.max(24, durationInFrames - 22)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.decelerate,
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
        imageSrc="images/sunlight-to-earth-v3/scene2-sun-limb-eruption.png"
        shot="pan"
        fromScale={1.04}
        toScale={1.12}
        fromX={22}
        toX={-28}
        originX="28%"
        originY="50%"
        particleColor="#FEF08A"
        particleCount={42}
        particleDriftX={-48}
        lightWashColor="rgba(253, 224, 71, 0.32)"
        lightWashOpacity={0.22}
        lightWashPosition="24% 52%"
        seed={2002}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <LightBeamSequence
            x1={660}
            y1={535}
            x2={1820}
            y2={535}
            progress={beamProgress}
            thickness={9}
            waveAmplitude={16}
            seed={2002}
          />
          <DocumentaryLabel
            value="≈ 300.000 km/s"
            caption="Vận tốc ánh sáng trong chân không (299.792 km/s)"
            x={1160}
            y={310}
            delayFrames={24}
            accentColor="#FEF08A"
            pointerTargetX={Math.min(1680, 660 + 1160 * Math.min(0.66, beamProgress))}
            pointerTargetY={525}
          />
        </svg>

        <div
          style={{
            position: "absolute",
            top: 38,
            right: 64,
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: 15,
            fontStyle: "italic",
            color: "rgba(226, 232, 240, 0.72)",
            textShadow: "0 2px 8px rgba(0,0,0,0.9)",
          }}
        >
          * Hiệu ứng chùm tia sáng mang tính minh họa quá trình lan truyền
        </div>
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 3 — Across Space:
 * Vast interplanetary space vista with distant Mercury & Venus, racing light
 * beam and dynamic foreground cosmic dust conveying ~150 million km scale.
 */
export const V3Scene3AcrossSpace: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.standard,
  });

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/sunlight-to-earth-v3/scene3-deep-space-expanse.png"
        shot="tracking"
        fromScale={1.04}
        toScale={1.1}
        fromX={30}
        toX={-30}
        particleColor="#BAE6FD"
        particleCount={48}
        particleDriftX={95}
        lightWashColor="rgba(253, 224, 71, 0.25)"
        lightWashOpacity={0.18}
        lightWashPosition={`${25 + progress * 55}% 50%`}
        seed={3003}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <LightBeamSequence
            x1={-40}
            y1={530}
            x2={1560}
            y2={530}
            progress={0.28 + progress * 0.72}
            thickness={8}
            waveAmplitude={14}
            seed={3003}
          />
          <DocumentaryLabel
            value="≈ 150 triệu km"
            caption="Khoảng cách trung bình 1 AU (149,6 triệu km)"
            x={110}
            y={128}
            delayFrames={10}
            accentColor="#7DD3FC"
          />
        </svg>

        <div
          style={{
            position: "absolute",
            top: 38,
            right: 64,
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: 15,
            fontStyle: "italic",
            color: "rgba(226, 232, 240, 0.72)",
            textShadow: "0 2px 8px rgba(0,0,0,0.9)",
          }}
        >
          * Kích thước và khoảng cách hành tinh không theo tỷ lệ thực tế
        </div>
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 4 — Earth:
 * Hyper-detailed orbital Earth with continents, oceans, swirling clouds,
 * blue atmosphere limb, day-night terminator & cratered Moon — smoothly
 * brightening as the incoming sunlight arrives.
 */
export const V3Scene4Earth: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const arrivalFrame = Math.round(durationInFrames * 0.35);
  const beamProgress = interpolate(frame, [0, arrivalFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.decelerate,
  });
  const glowBoost = lightSweepIntensity(frame, arrivalFrame - 8, 30);

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/sunlight-to-earth-v3/scene4-earth-orbital.png"
        shot="dolly-in"
        fromScale={1.0}
        toScale={1.1}
        fromX={-22}
        toX={14}
        originX="68%"
        originY="50%"
        focusPullInPx={5}
        brightness={0.82 + glowBoost * 0.24}
        contrast={1.06}
        particleColor="#7DD3FC"
        particleCount={30}
        particleDriftX={14}
        lightWashColor="rgba(253, 224, 71, 0.35)"
        lightWashOpacity={0.1 + glowBoost * 0.22}
        lightWashPosition="45% 50%"
        seed={4004}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <LightBeamSequence
            x1={-40}
            y1={535}
            x2={890}
            y2={535}
            progress={beamProgress}
            thickness={8}
            waveAmplitude={11}
            seed={4004}
          />
          <DocumentaryLabel
            value="Trái Đất"
            caption="Khí quyển & ranh giới ngày – đêm"
            x={1820}
            y={128}
            delayFrames={arrivalFrame}
            accentColor="#7DD3FC"
            align="right"
          />
        </svg>
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 5 — Eight Minutes and Twenty Seconds:
 * Semi-realistic Sun & Earth panorama anchored by a delicate golden time arc
 * and only the 3 essential scientific figures (~150 triệu km, ~300.000 km/s, ~8 phút 20 giây).
 */
export const V3Scene5EightMinutes: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const arcProgress = pathDrawProgress(frame, 8, Math.max(30, durationInFrames - 36));
  const heroPop = springProgress(frame, fps, 14, "smooth");

  const x0 = 420;
  const y0 = 540;
  const cx = 960;
  const cy = 270;
  const x1 = 1495;
  const y1 = 540;
  const t = arcProgress;
  const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
  const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
  const approxLen = 1200;

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/sunlight-to-earth-v3/scene6-sun-earth-wide.png"
        shot="wide"
        fromScale={1.0}
        toScale={1.05}
        brightness={0.9}
        particleColor="#FEF08A"
        particleCount={24}
        particleDriftX={8}
        seed={5005}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Subtle guide arc */}
          <path
            d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`}
            fill="none"
            stroke="rgba(226, 232, 240, 0.25)"
            strokeWidth={2.5}
            strokeDasharray="8 10"
          />
          {/* Animated golden time arc */}
          <path
            d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`}
            fill="none"
            stroke="#FDE047"
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={`${approxLen}`}
            strokeDashoffset={approxLen * (1 - arcProgress)}
          />
          <circle cx={px} cy={py} r={16} fill="#FDE047" opacity={0.35} />
          <circle cx={px} cy={py} r={7} fill="#FFFFFF" />

          {/* Hero Time Figure (Clean, No Box/Card) */}
          <g
            opacity={heroPop}
            transform={`translate(960, ${225 + interpolate(heroPop, [0, 1], [16, 0])})`}
          >
            <text
              x={0}
              y={0}
              textAnchor="middle"
              fill="#FEF08A"
              fontSize={86}
              fontWeight={800}
              fontFamily={TYPOGRAPHY.fontFamily.heading}
              style={{ filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.9))" }}
            >
              ≈ 8 phút 20 giây
            </text>
            <text
              x={0}
              y={48}
              textAnchor="middle"
              fill="#E2E8F0"
              fontSize={24}
              fontWeight={600}
              fontFamily={TYPOGRAPHY.fontFamily.mono}
              style={{ filter: "drop-shadow(0 3px 12px rgba(0,0,0,0.95))" }}
            >
              ≈ 150 triệu km  •  ≈ 300.000 km/s  •  ≈ 499 giây
            </text>
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            top: 38,
            right: 64,
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: 15,
            fontStyle: "italic",
            color: "rgba(226, 232, 240, 0.72)",
            textShadow: "0 2px 8px rgba(0,0,0,0.9)",
          }}
        >
          * Minh họa kích thước và khoảng cách không theo tỷ lệ thực tế
        </div>
      </CinematicScene25D>
    </SceneTransition>
  );
};

/**
 * Scene 6 — Ending:
 * Grand wide-angle dolly-out panorama of Sun and Earth suspended across space,
 * with discreet scientific references and scale disclaimer.
 */
export const V3Scene6Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const creditOp = interpolate(frame, [14, 34], [0, 0.88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CinematicScene25D
        imageSrc="images/sunlight-to-earth-v3/scene6-sun-earth-wide.png"
        shot="dolly-out"
        fromScale={1.12}
        toScale={1.0}
        particleColor="#FEF08A"
        particleCount={32}
        particleDriftX={10}
        seed={6006}
      >
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 72,
            right: 72,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            opacity: creditOp,
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: 16,
            color: "#CBD5E1",
            textShadow: "0 2px 10px rgba(0,0,0,0.95)",
            pointerEvents: "none",
          }}
        >
          <span>Nguồn khoa học: NASA Science • IAU (2012) • NIST CODATA</span>
          <span style={{ fontStyle: "italic" }}>
            * Minh họa kích thước và khoảng cách không theo tỷ lệ thực tế
          </span>
        </div>
      </CinematicScene25D>
    </SceneTransition>
  );
};
