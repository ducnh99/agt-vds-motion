import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { lightSweepIntensity, pathDrawProgress } from "../animations/advanced";
import { MOTION_EASINGS, springProgress } from "../animations/presets";
import {
  CinematicCamera,
  DetailedEarth,
  DetailedSun,
  DocumentaryLabel,
  LightBeamSequence,
  SceneTransition,
  SpaceEnvironment,
} from "../components";
import { TYPOGRAPHY } from "../config/design-system";

/**
 * Scene 1: Establishing shot in deep space — colossal burning Sun framed
 * off-center with animated plasma prominences, volumetric corona, and slow
 * dolly-in camera movement. Minimal whisper-clean title, zero slide cards.
 */
export const DocScene1SunEstablishing: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const titleEntry = springProgress(frame, fps, 14, "smooth");

  return (
    <SceneTransition
      type="fade"
      enterFrames={14}
      exitFrames={14}
      durationInFrames={durationInFrames}
    >
      <AbsoluteFill>
        <SpaceEnvironment driftSpeedX={4} solarEdgeGlow={0.42} earthEdgeGlow={0} seed={101} />
        <CinematicCamera
          shot="dolly-in"
          fromScale={0.96}
          toScale={1.16}
          fromX={0}
          toX={-45}
          originX="68%"
          originY="50%"
          organicDriftPx={4}
          durationInFrames={durationInFrames}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <DetailedSun cx={1280} cy={520} radius={290} flareIntensity={1.25} showRays />
          </svg>
        </CinematicCamera>

        {/* Minimal documentary title (5% text budget, no boxes/cards) */}
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 390,
            opacity: titleEntry,
            transform: `translateY(${interpolate(titleEntry, [0, 1], [24, 0])}px)`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: TYPOGRAPHY.fontFamily.body,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.24em",
              color: "#FDE047",
              textTransform: "uppercase",
              marginBottom: 14,
              opacity: 0.9,
            }}
          >
            KHÁM PHÁ VŨ TRỤ
          </div>
          <div
            style={{
              fontFamily: TYPOGRAPHY.fontFamily.heading,
              fontSize: 66,
              fontWeight: 800,
              lineHeight: 1.1,
              color: "#F8FAFC",
              textShadow: "0 8px 32px rgba(0, 0, 0, 0.7)",
              maxWidth: 640,
            }}
          >
            Ánh Sáng Từ
            <br />
            Mặt Trời
          </div>
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

/**
 * Scene 2: Close-up of the Sun's fiery limb on the left edge erupting a
 * luminous electromagnetic sunlight wave racing into dark space.
 */
export const DocScene2PhotonEruption: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const beamProgress = interpolate(
    frame,
    [10, Math.max(24, durationInFrames - 18)],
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
      <AbsoluteFill>
        <SpaceEnvironment driftSpeedX={28} solarEdgeGlow={0.55} earthEdgeGlow={0} seed={202} />
        <CinematicCamera
          shot="close-up"
          fromScale={1.0}
          toScale={1.1}
          fromX={20}
          toX={-40}
          originX="25%"
          originY="50%"
          organicDriftPx={3}
          durationInFrames={durationInFrames}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {/* Colossal Sun limb cropping on the left edge */}
            <DetailedSun cx={-120} cy={540} radius={490} flareIntensity={1.4} showRays />

            {/* Erupting Golden Light Wave */}
            <LightBeamSequence
              x1={355}
              y1={540}
              x2={1820}
              y2={540}
              progress={beamProgress}
              thickness={14}
              waveAmplitude={22}
              seed={202}
            />

            {/* Minimal speed callout */}
            <DocumentaryLabel
              value="299.792 km/s"
              caption="Vận tốc ánh sáng"
              x={1180}
              y={330}
              delayFrames={32}
              accentColor="#FEF08A"
              pointerTargetX={Math.min(1680, 355 + 1465 * Math.min(0.68, beamProgress))}
              pointerTargetY={525}
            />
          </svg>
        </CinematicCamera>
      </AbsoluteFill>
    </SceneTransition>
  );
};

/**
 * Scene 3: Dynamic tracking shot racing alongside the golden photon stream
 * past distant silhouettes of Mercury and Venus to convey the 149.6M km expanse.
 */
export const DocScene3CosmicExpanse: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.linear,
  });

  // Inner planets sweep right-to-left in midground parallax as light races past them
  const mercuryX = interpolate(progress, [0, 0.55], [1620, -180], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const venusX = interpolate(progress, [0.35, 1], [2020, 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const liveDistance = (progress * 149.6).toLocaleString("vi-VN", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <AbsoluteFill>
        <SpaceEnvironment driftSpeedX={110} solarEdgeGlow={0.22} earthEdgeGlow={0.14} seed={303} />
        <CinematicCamera
          shot="tracking"
          fromScale={1.03}
          toScale={1.03}
          fromX={24}
          toX={-24}
          organicDriftPx={4}
          durationInFrames={durationInFrames}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {/* Distant Mercury silhouette sweeping past */}
            <g opacity={0.58}>
              <circle cx={mercuryX} cy={310} r={34} fill="#78716C" />
              <circle cx={mercuryX - 8} cy={304} r={7} fill="#57534E" />
              <circle cx={mercuryX + 10} cy={320} r={5} fill="#57534E" />
              <text
                x={mercuryX}
                y={368}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize={16}
                fontFamily={TYPOGRAPHY.fontFamily.body}
              >
                Sao Thủy
              </text>
            </g>

            {/* Distant Venus silhouette sweeping past */}
            <g opacity={0.68}>
              <circle cx={venusX} cy={740} r={54} fill="#D97706" />
              <circle cx={venusX - 10} cy={732} r={48} fill="#FBBF24" opacity={0.35} />
              <text
                x={venusX}
                y={822}
                textAnchor="middle"
                fill="#CBD5E1"
                fontSize={17}
                fontFamily={TYPOGRAPHY.fontFamily.body}
              >
                Sao Kim
              </text>
            </g>

            {/* Racing Sunlight Stream */}
            <LightBeamSequence
              x1={-120}
              y1={530}
              x2={1440}
              y2={530}
              progress={0.35 + progress * 0.65}
              thickness={12}
              waveAmplitude={18}
              seed={303}
            />

            {/* Minimal floating distance callout */}
            <DocumentaryLabel
              value={`${liveDistance} triệu km`}
              caption="Khoảng cách trung bình: 149,6 triệu km (1 AU)"
              x={150}
              y={170}
              delayFrames={8}
              accentColor="#7DD3FC"
            />
          </svg>
        </CinematicCamera>
      </AbsoluteFill>
    </SceneTransition>
  );
};

/**
 * Scene 4: Detailed Earth emerges from cosmic shadow with oceans, continents,
 * clouds, and glowing atmosphere — dramatically illuminating as the golden
 * sunlight wave arrives from the left.
 */
export const DocScene4EarthIllumination: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const arrivalFrame = Math.round(durationInFrames * 0.36);
  const beamProgress = interpolate(frame, [0, arrivalFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.decelerate,
  });

  // Earth transitions from shadowed (0.14) to radiant sunlit (1.0) upon light impact
  const sunHit = 0.14 + 0.86 * lightSweepIntensity(frame, arrivalFrame - 6, 32);

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <AbsoluteFill>
        <SpaceEnvironment
          driftSpeedX={12}
          solarEdgeGlow={0.18 + sunHit * 0.22}
          earthEdgeGlow={0.2 + sunHit * 0.28}
          seed={404}
        />
        <CinematicCamera
          shot="dolly-in"
          fromScale={0.96}
          toScale={1.09}
          fromX={-24}
          toX={18}
          originX="64%"
          originY="50%"
          focusPullInPx={6}
          focusPullFrames={16}
          organicDriftPx={3}
          durationInFrames={durationInFrames}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {/* Incoming golden beam hitting Earth's atmosphere */}
            <LightBeamSequence
              x1={-80}
              y1={530}
              x2={990}
              y2={530}
              progress={beamProgress}
              thickness={11}
              waveAmplitude={14}
              seed={404}
            />

            {/* Detailed Multi-Layer Earth */}
            <DetailedEarth
              cx={1220}
              cy={530}
              radius={235}
              sunlightIntensity={sunHit}
              showMoon
              cloudDriftSpeed={12}
            />

            <DocumentaryLabel
              value="Trái Đất"
              caption="Bầu khí quyển & bán cầu ngày bừng sáng"
              x={1520}
              y={230}
              delayFrames={arrivalFrame + 6}
              accentColor="#7DD3FC"
              align="right"
              pointerTargetX={1380}
              pointerTargetY={365}
            />
          </svg>
        </CinematicCamera>
      </AbsoluteFill>
    </SceneTransition>
  );
};

/**
 * Scene 5: Visual time revelation — luminous golden orbital arc sweeping from
 * 00:00 to 08:20 connecting Sun and Earth with a minimal golden "8 phút 20 giây"
 * metric. Zero PowerPoint boxes or paragraphs.
 */
export const DocScene5TimeRevelation: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const arcProgress = pathDrawProgress(frame, 8, Math.max(30, durationInFrames - 42));
  const numberPop = springProgress(frame, fps, 14, "smooth");

  // Quadratic arc from Sun (300, 620) peaking at (960, 290) to Earth (1620, 620)
  const t = arcProgress;
  const x0 = 300;
  const y0 = 620;
  const cx = 960;
  const cy = 240;
  const x1 = 1620;
  const y1 = 620;
  const pulseX = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
  const pulseY = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
  const approxArcLen = 1480;

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <AbsoluteFill>
        <SpaceEnvironment driftSpeedX={6} solarEdgeGlow={0.3} earthEdgeGlow={0.22} seed={505} />
        <CinematicCamera
          shot="wide"
          fromScale={0.98}
          toScale={1.04}
          organicDriftPx={2.5}
          durationInFrames={durationInFrames}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {/* Guide arc */}
            <path
              d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`}
              fill="none"
              stroke="rgba(148,163,184,0.22)"
              strokeWidth={3}
              strokeDasharray="8 10"
            />

            {/* Animated golden time arc */}
            <path
              d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`}
              fill="none"
              stroke="#FDE047"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={`${approxArcLen}`}
              strokeDashoffset={approxArcLen * (1 - arcProgress)}
            />

            {/* Moving golden light marker along the arc */}
            <circle cx={pulseX} cy={pulseY} r={18} fill="#FDE047" opacity={0.32} />
            <circle cx={pulseX} cy={pulseY} r={8} fill="#FFFFFF" />

            {/* Sun (Left) & Earth (Right) */}
            <DetailedSun cx={260} cy={620} radius={115} flareIntensity={0.95} showRays={false} />
            <DetailedEarth cx={1640} cy={620} radius={86} sunlightIntensity={1} showMoon={false} />

            {/* Minimal Time Anchors */}
            <text
              x={260}
              y={785}
              textAnchor="middle"
              fill="#FEF08A"
              fontSize={24}
              fontWeight={700}
              fontFamily={TYPOGRAPHY.fontFamily.mono}
            >
              00:00
            </text>
            <text
              x={1640}
              y={758}
              textAnchor="middle"
              fill="#7DD3FC"
              fontSize={24}
              fontWeight={700}
              fontFamily={TYPOGRAPHY.fontFamily.mono}
            >
              08:20
            </text>

            {/* Minimal Hero Metric (No Card UI, No Paragraph) */}
            <g
              opacity={numberPop}
              transform={`translate(960, ${230 + interpolate(numberPop, [0, 1], [18, 0])})`}
            >
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fill="#FEF08A"
                fontSize={92}
                fontWeight={800}
                fontFamily={TYPOGRAPHY.fontFamily.heading}
              >
                8 phút 20 giây
              </text>
              <text
                x={0}
                y={46}
                textAnchor="middle"
                fill="#CBD5E1"
                fontSize={24}
                fontWeight={500}
                fontFamily={TYPOGRAPHY.fontFamily.mono}
              >
                ≈ 499 giây • 149,6 triệu km ÷ 299.792 km/s
              </text>
            </g>
          </svg>
        </CinematicCamera>
      </AbsoluteFill>
    </SceneTransition>
  );
};

/**
 * Scene 6: Grand wide-angle documentary pullback showing the blazing Sun and
 * sunlit blue Earth suspended in the vast cosmos, with discreet scale
 * disclaimer and scientific source credit.
 */
export const DocScene6WideFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const creditOpacity = interpolate(frame, [16, 36], [0, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneTransition
      type="fade"
      enterFrames={14}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <AbsoluteFill>
        <SpaceEnvironment driftSpeedX={5} solarEdgeGlow={0.32} earthEdgeGlow={0.22} seed={606} />
        <CinematicCamera
          shot="dolly-out"
          fromScale={1.12}
          toScale={0.96}
          organicDriftPx={2}
          durationInFrames={durationInFrames}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <LightBeamSequence
              x1={470}
              y1={510}
              x2={1450}
              y2={510}
              progress={1}
              thickness={5}
              waveAmplitude={7}
              seed={606}
            />
            <DetailedSun cx={350} cy={510} radius={155} flareIntensity={1.05} showRays />
            <DetailedEarth cx={1540} cy={510} radius={92} sunlightIntensity={1} showMoon />
          </svg>
        </CinematicCamera>

        {/* Discreet Documentary Footer: Scale Disclaimer & Scientific References */}
        <div
          style={{
            position: "absolute",
            top: 48,
            left: 88,
            right: 88,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            opacity: creditOpacity,
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: 16,
            color: "#94A3B8",
            pointerEvents: "none",
          }}
        >
          <span>Nguồn khoa học: NASA Science • IAU (2012) • NIST CODATA</span>
          <span style={{ fontStyle: "italic" }}>
            * Minh họa kích thước và khoảng cách không theo tỷ lệ thực tế
          </span>
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};
