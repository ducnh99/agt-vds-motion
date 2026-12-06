import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MOTION_EASINGS, springProgress } from "../animations/presets";
import {
  AnimatedNumber,
  AnimatedText,
  AnimatedTitle,
  CameraZoom,
  Outro,
  SceneTransition,
} from "../components";
import { getThemePalette, SAFE_AREAS, TYPOGRAPHY } from "../config/design-system";

export const SunlightHookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const palette = getThemePalette("space");
  const rayRotation = (frame / fps) * 12;

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CameraZoom fromScale={1} toScale={1.06} durationInFrames={durationInFrames}>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "0 120px 90px",
            gap: 28,
          }}
        >
          {/* Animated 2D Vector Sun */}
          <svg width={210} height={210} viewBox="0 0 210 210">
            <defs>
              <radialGradient id="hook-sun-core" cx="40%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="55%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#EA580C" />
              </radialGradient>
              <radialGradient id="hook-sun-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx={105} cy={105} r={100} fill="url(#hook-sun-glow)" />
            <g transform={`rotate(${rayRotation} 105 105)`}>
              {Array.from({ length: 12 }, (_, idx) => {
                const angle = (idx * 30 * Math.PI) / 180;
                const x1 = 105 + Math.cos(angle) * 62;
                const y1 = 105 + Math.sin(angle) * 62;
                const x2 = 105 + Math.cos(angle) * 86;
                const y2 = 105 + Math.sin(angle) * 86;
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#FDE047"
                    strokeWidth={5}
                    strokeLinecap="round"
                    opacity={0.85}
                  />
                );
              })}
            </g>
            <circle cx={105} cy={105} r={52} fill="url(#hook-sun-core)" />
          </svg>

          <AnimatedTitle
            kicker="KHÁM PHÁ VŨ TRỤ • VẬT LÝ THIÊN VĂN"
            title="Ánh Sáng Từ Mặt Trời"
            subtitle="Mất bao lâu để vượt qua không gian và chạm tới Trái Đất?"
            accentColor={palette.accent}
            titleColor={palette.textPrimary}
            subtitleColor={palette.textSecondary}
            titleSize={72}
            align="center"
          />
        </AbsoluteFill>
      </CameraZoom>
    </SceneTransition>
  );
};

export const SunlightJourneyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const palette = getThemePalette("space");
  const safe = SAFE_AREAS.landscape;

  // Light beam travels smoothly from Sun (x=290) to Earth (x=1360)
  const travelProgress = interpolate(
    frame,
    [18, Math.max(24, durationInFrames - 28)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.standard,
    }
  );

  const sunX = 270;
  const earthX = 1380;
  const beamY = 300;
  const beamStartX = sunX + 122;
  const beamEndX = earthX - 66;
  const photonX = beamStartX + (beamEndX - beamStartX) * travelProgress;

  const elapsedKm = Math.round(travelProgress * 149.6 * 10) / 10;
  const elapsedSec = Math.round(travelProgress * 499);
  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;
  const formattedClock = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const moonAngle = (frame / fps) * 0.9;
  const moonX = earthX + Math.cos(moonAngle) * 96;
  const moonY = beamY + Math.sin(moonAngle) * 44;

  return (
    <SceneTransition
      type="slide-left"
      enterFrames={14}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <CameraZoom fromScale={0.98} toScale={1.03} durationInFrames={durationInFrames}>
        <AbsoluteFill
          style={{
            paddingTop: safe.top - 12,
            paddingLeft: safe.left,
            paddingRight: safe.right,
            paddingBottom: 190,
            justifyContent: "space-between",
          }}
        >
          {/* Top KPI Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 32,
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 44,
                backgroundColor: "rgba(15, 23, 54, 0.78)",
                padding: "18px 32px",
                borderRadius: 16,
                border: `1px solid ${palette.border}`,
              }}
            >
              <AnimatedNumber
                value={149.6}
                decimals={1}
                unit="triệu km"
                label="Khoảng cách trung bình (1 AU)"
                accentColor={palette.accent}
                delayFrames={6}
                durationInFrames={36}
                size="sm"
              />
              <AnimatedNumber
                value={299792}
                unit="km/s"
                label="Vận tốc ánh sáng trong chân không"
                accentColor={palette.primary}
                delayFrames={14}
                durationInFrames={40}
                size="sm"
              />
            </div>

            <div
              style={{
                backgroundColor: "rgba(15, 23, 54, 0.78)",
                padding: "16px 28px",
                borderRadius: 16,
                border: `1px solid ${palette.accent}55`,
                textAlign: "right",
                fontFamily: TYPOGRAPHY.fontFamily.mono,
              }}
            >
              <div style={{ fontSize: 15, color: "#94A3B8", fontFamily: TYPOGRAPHY.fontFamily.body }}>
                Thời gian hành trình
              </div>
              <div style={{ fontSize: 38, fontWeight: 800, color: palette.accent }}>
                {formattedClock}
              </div>
            </div>
          </div>

          {/* Main 2D SVG Sun -> Photon -> Earth Diagram */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <svg width={1660} height={540} viewBox="0 0 1660 540">
              <defs>
                <radialGradient id="journey-sun-core" cx="38%" cy="36%" r="68%">
                  <stop offset="0%" stopColor="#FEF9C3" />
                  <stop offset="48%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#C2410C" />
                </radialGradient>
                <radialGradient id="journey-sun-halo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.55" />
                  <stop offset="60%" stopColor="#F97316" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="journey-earth-grad" cx="32%" cy="30%" r="72%">
                  <stop offset="0%" stopColor="#7DD3FC" />
                  <stop offset="45%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#1E3A8A" />
                </radialGradient>
                <linearGradient
                  id="photon-beam-grad"
                  gradientUnits="userSpaceOnUse"
                  x1={beamStartX}
                  y1={beamY}
                  x2={beamEndX}
                  y2={beamY}
                >
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.45" />
                  <stop offset="70%" stopColor="#FDE047" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
                </linearGradient>
              </defs>

              {/* Dashed trajectory guide */}
              <line
                x1={beamStartX}
                y1={beamY}
                x2={beamEndX}
                y2={beamY}
                stroke="rgba(148, 163, 184, 0.28)"
                strokeWidth={3}
                strokeDasharray="10 10"
              />

              {/* Animated Sunlight Beam (soft outer glow + bright core) */}
              <rect
                x={beamStartX}
                y={beamY - 8}
                width={Math.max(0, photonX - beamStartX)}
                height={16}
                rx={8}
                fill="#FDE047"
                opacity={0.22}
              />
              <rect
                x={beamStartX}
                y={beamY - 3.5}
                width={Math.max(0, photonX - beamStartX)}
                height={7}
                rx={3.5}
                fill="url(#photon-beam-grad)"
              />

              {/* Photon pulse head */}
              <circle cx={photonX} cy={beamY} r={22} fill="#FDE047" opacity={0.28} />
              <circle cx={photonX} cy={beamY} r={11} fill="#FEF9C3" />
              <circle cx={photonX} cy={beamY} r={5} fill="#FFFFFF" />

              {/* Distance label moving with photon */}
              <g transform={`translate(${Math.min(Math.max(photonX, beamStartX + 110), beamEndX - 110)}, ${beamY - 52})`}>
                <rect
                  x={-96}
                  y={-22}
                  width={192}
                  height={36}
                  rx={10}
                  fill="rgba(6, 9, 24, 0.86)"
                  stroke="#FDE047"
                  strokeWidth={1.5}
                />
                <text
                  x={0}
                  y={2}
                  textAnchor="middle"
                  fill="#FEF08A"
                  fontSize={19}
                  fontWeight={700}
                  fontFamily={TYPOGRAPHY.fontFamily.mono}
                >
                  {elapsedKm.toLocaleString("vi-VN", { minimumFractionDigits: 1 })} triệu km
                </text>
              </g>

              {/* Sun */}
              <circle cx={sunX} cy={beamY} r={215} fill="url(#journey-sun-halo)" />
              <circle cx={sunX} cy={beamY} r={112} fill="url(#journey-sun-core)" />
              <text
                x={sunX}
                y={beamY + 158}
                textAnchor="middle"
                fill="#FEF08A"
                fontSize={28}
                fontWeight={800}
                fontFamily={TYPOGRAPHY.fontFamily.heading}
              >
                Mặt Trời
              </text>

              {/* Earth + Atmosphere + Stylized Continents + Orbiting Moon */}
              <ellipse
                cx={earthX}
                cy={beamY}
                rx={96}
                ry={44}
                fill="none"
                stroke="rgba(148,163,184,0.28)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              <circle cx={earthX} cy={beamY} r={66} fill="#38BDF8" opacity={0.18} />
              <circle cx={earthX} cy={beamY} r={52} fill="url(#journey-earth-grad)" />
              {/* Stylized green landmass patches */}
              <path
                d={`M ${earthX - 24} ${beamY - 18} Q ${earthX - 4} ${beamY - 28} ${earthX + 10} ${beamY - 10} Q ${earthX + 2} ${beamY + 6} ${earthX - 18} ${beamY + 2} Z`}
                fill="#34D399"
                opacity={0.78}
              />
              <path
                d={`M ${earthX + 12} ${beamY + 6} Q ${earthX + 30} ${beamY + 2} ${earthX + 32} ${beamY + 22} Q ${earthX + 14} ${beamY + 30} ${earthX + 6} ${beamY + 16} Z`}
                fill="#34D399"
                opacity={0.72}
              />
              {/* Moon */}
              <circle cx={moonX} cy={moonY} r={10} fill="#CBD5E1" />

              <text
                x={earthX}
                y={beamY + 108}
                textAnchor="middle"
                fill="#7DD3FC"
                fontSize={28}
                fontWeight={800}
                fontFamily={TYPOGRAPHY.fontFamily.heading}
              >
                Trái Đất
              </text>
            </svg>

            <div
              style={{
                alignSelf: "flex-end",
                fontFamily: TYPOGRAPHY.fontFamily.body,
                fontSize: 16,
                color: "#94A3B8",
                fontStyle: "italic",
                marginTop: -64,
                marginRight: 16,
              }}
            >
              * Minh họa kích thước Mặt Trời, Trái Đất và khoảng cách không theo tỷ lệ thực tế
            </div>
          </div>
        </AbsoluteFill>
      </CameraZoom>
    </SceneTransition>
  );
};

export const SunlightAnswerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const palette = getThemePalette("space");

  const cardPop = springProgress(frame, fps, 8, "pop");
  const formulaPop = springProgress(frame, fps, 24, "smooth");
  const barProgress = interpolate(frame, [26, Math.max(40, durationInFrames - 36)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.decelerate,
  });

  return (
    <SceneTransition
      type="zoom"
      enterFrames={14}
      exitFrames={12}
      durationInFrames={durationInFrames}
    >
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "48px 110px 150px",
          gap: 32,
        }}
      >
        <AnimatedTitle
          kicker="KẾT QUẢ CHÍNH XÁC"
          title="≈ 8 Phút 20 Giây"
          subtitle="Chính xác trung bình 499 giây (8 phút 19 giây) ở khoảng cách 1 AU"
          accentColor={palette.accent}
          titleColor="#FEF08A"
          subtitleColor={palette.textSecondary}
          titleSize={84}
          align="center"
        />

        {/* Formula & Orbital Variation Card */}
        <div
          style={{
            display: "flex",
            gap: 28,
            opacity: formulaPop,
            transform: `translateY(${interpolate(formulaPop, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(21, 32, 72, 0.85)",
              border: `1px solid ${palette.primary}55`,
              borderRadius: 18,
              padding: "24px 36px",
              minWidth: 520,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: TYPOGRAPHY.fontFamily.body,
                fontSize: 18,
                color: "#94A3B8",
                marginBottom: 8,
              }}
            >
              Công thức tính thời gian truyền ánh sáng
            </div>
            <div
              style={{
                fontFamily: TYPOGRAPHY.fontFamily.mono,
                fontSize: 28,
                fontWeight: 700,
                color: "#F8FAFC",
              }}
            >
              149.597.871 km ÷ 299.792 km/s ≈{" "}
              <span style={{ color: palette.accent }}>499 s</span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "rgba(21, 32, 72, 0.85)",
              border: `1px solid ${palette.accent}55`,
              borderRadius: 18,
              padding: "24px 36px",
              minWidth: 440,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: TYPOGRAPHY.fontFamily.body,
                fontSize: 18,
                color: "#94A3B8",
                marginBottom: 8,
              }}
            >
              Dao động theo quỹ đạo elip trong năm
            </div>
            <div
              style={{
                fontFamily: TYPOGRAPHY.fontFamily.mono,
                fontSize: 28,
                fontWeight: 700,
                color: palette.primary,
              }}
            >
              8p10s (tháng 1) — 8p27s (tháng 7)
            </div>
          </div>
        </div>

        {/* Visual Past-Image Bar */}
        <div
          style={{
            width: 980,
            opacity: cardPop,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: TYPOGRAPHY.fontFamily.body,
              fontSize: 20,
              color: "#CBD5E1",
            }}
          >
            <span>☀️ Tia sáng rời Mặt Trời (00:00)</span>
            <span>🌍 Chạm tới mắt bạn trên Trái Đất (08:20)</span>
          </div>
          <div
            style={{
              height: 14,
              borderRadius: 999,
              backgroundColor: "rgba(148,163,184,0.2)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${barProgress * 100}%`,
                height: "100%",
                borderRadius: 999,
                background: "linear-gradient(90deg, #F59E0B 0%, #FDE047 55%, #38BDF8 100%)",
              }}
            />
          </div>
          <AnimatedText
            text="Mỗi khi nhìn thấy ánh nắng, bạn đang quan sát Mặt Trời của hơn 8 phút trước."
            delayFrames={36}
            align="center"
            fontSize={22}
            color="#94A3B8"
          />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

export const SunlightOutroScene: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  return (
    <SceneTransition
      type="fade"
      enterFrames={12}
      exitFrames={0}
      durationInFrames={durationInFrames}
    >
      <CameraZoom fromScale={1.04} toScale={1} durationInFrames={durationInFrames}>
        <Outro
          title="Vũ Trụ Rộng Lớn Hơn Ta Tưởng"
          callToAction="Khám phá thêm những con số kỳ diệu của khoa học & thiên văn"
          sourceNote="Nguồn khoa học: NASA Science (Sun Facts) • IAU (2012) • NIST CODATA"
          theme="space"
        />
      </CameraZoom>
    </SceneTransition>
  );
};
