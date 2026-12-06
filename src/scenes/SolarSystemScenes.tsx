import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  AnimatedNumber,
  AnimatedTitle,
  CameraZoom,
  DistanceComparison,
  Intro,
  Outro,
  ParallaxLayer,
  SceneTransition,
  SizeComparison,
  SolarSystem,
} from "../components";
import { getThemePalette, SAFE_AREAS } from "../config/design-system";

export const SolarIntroScene: React.FC = () => {
  return (
    <SceneTransition type="fade" enterFrames={14} exitFrames={14} durationInFrames={90}>
      <CameraZoom fromScale={1} toScale={1.07} durationInFrames={90}>
        <ParallaxLayer depth={1.1} panX={30}>
          <Intro
            kicker="KHÁM PHÁ VŨ TRỤ"
            title="HỆ MẶT TRỜI"
            subtitle="Hành trình qua 8 hành tinh quay quanh ngôi sao trung tâm của chúng ta"
            theme="space"
            icon="planet"
          />
        </ParallaxLayer>
      </CameraZoom>
    </SceneTransition>
  );
};

export const SolarOrbitsScene: React.FC = () => {
  const { width, height } = useVideoConfig();
  const palette = getThemePalette("space");
  const isPortrait = height > width;
  const safe = isPortrait ? SAFE_AREAS.portrait : SAFE_AREAS.landscape;

  return (
    <SceneTransition type="zoom" enterFrames={15} exitFrames={15} durationInFrames={135}>
      <AbsoluteFill>
        {/* Top-left KPI overlay */}
        <div
          style={{
            position: "absolute",
            top: isPortrait ? 110 : safe.top - 20,
            left: safe.left,
            display: "flex",
            gap: 44,
            zIndex: 10,
            backgroundColor: "rgba(15, 23, 54, 0.72)",
            padding: "16px 28px",
            borderRadius: 16,
            border: `1px solid ${palette.border}`,
          }}
        >
          <AnimatedNumber
            value={8}
            unit="hành tinh"
            label="Quỹ đạo quanh Mặt Trời"
            accentColor={palette.accent}
            delayFrames={6}
            durationInFrames={24}
            size="sm"
          />
          <AnimatedNumber
            value={4.6}
            decimals={1}
            unit="tỷ năm"
            label="Tuổi Hệ Mặt Trời"
            accentColor={palette.primary}
            delayFrames={12}
            durationInFrames={28}
            size="sm"
          />
        </div>

        {/* Center Solar System with smooth zoom */}
        <CameraZoom fromScale={isPortrait ? 0.65 : 0.94} toScale={isPortrait ? 0.74 : 1.08} durationInFrames={135}>
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              paddingBottom: isPortrait ? 80 : 40,
            }}
          >
            <SolarSystem
              width={1520}
              height={820}
              speedMultiplier={1.35}
              showLabels={!isPortrait}
              showScaleDisclaimer
            />
          </AbsoluteFill>
        </CameraZoom>
      </AbsoluteFill>
    </SceneTransition>
  );
};

export const SolarScaleScene: React.FC = () => {
  const { width, height } = useVideoConfig();
  const palette = getThemePalette("space");
  const isPortrait = height > width;

  return (
    <SceneTransition type="slide-up" enterFrames={14} exitFrames={12} durationInFrames={80}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isPortrait ? "140px 48px 260px" : "48px 96px 130px",
          gap: isPortrait ? 40 : 30,
        }}
      >
        <AnimatedTitle
          kicker="KÍCH THƯỚC & KHOẢNG CÁCH"
          title="Sự Chênh Lệch Khổng Lồ"
          titleSize={isPortrait ? 44 : 50}
          accentColor={palette.accent}
          showAccentBar={false}
        />

        <SizeComparison
          items={[
            {
              label: "Trái Đất",
              diameterKm: 12742,
              color: "#38BDF8",
              subtitle: "1× đường kính",
            },
            {
              label: "Sao Thổ",
              diameterKm: 116460,
              color: "#FDE68A",
              subtitle: "~9,1× Trái Đất",
            },
            {
              label: "Sao Mộc",
              diameterKm: 139820,
              color: "#E7B98A",
              subtitle: "~11× Trái Đất",
            },
          ]}
          maxVisualRadius={isPortrait ? 78 : 95}
          useSqrtScale
          scaleDisclaimer="Kích thước hiển thị theo thang căn bậc hai để dễ quan sát"
        />

        <DistanceComparison
          fromLabel="Mặt Trời"
          toLabel="Trái Đất"
          distanceText="~149,6 triệu km (1 AU)"
          subtitle="Ánh sáng mất khoảng 8 phút 20 giây để đi từ Mặt Trời tới Trái Đất"
          width={isPortrait ? 920 : 1060}
          delayFrames={10}
          durationInFrames={34}
        />
      </AbsoluteFill>
    </SceneTransition>
  );
};

export const SolarOutroScene: React.FC = () => {
  return (
    <SceneTransition type="fade" enterFrames={12} exitFrames={0} durationInFrames={55}>
      <CameraZoom fromScale={1.04} toScale={1} durationInFrames={55}>
        <Outro
          title="Vũ Trụ Vẫn Còn Nhiều Bí Ẩn"
          callToAction="Đón xem các tập khám phá khoa học & thiên văn tiếp theo"
          sourceNote="Nguồn dữ liệu khoa học: NASA Science — Solar System Facts"
          theme="space"
        />
      </CameraZoom>
    </SceneTransition>
  );
};
