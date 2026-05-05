import React from "react";
import { interpolate } from "remotion";
import Lottie from "lottie-react";
import trophyAnimation from "../../../public/Trophy_Badge_award_Animation.json";
import { fontFamily } from "../fonts";
import { fadeSlideUp, scalePop } from "../animations";
import { CompositionProps } from "../../schema";

const H = 1920;
const CHROME_H = 180;
const ENTER_FRAME = 960;
const C = { tp: "#202124", ts: "#5F6368", border: "#E8EAED" };

interface S10Props { frame: number; p: CompositionProps }

export const S10_Recognition: React.FC<S10Props> = ({ frame, p }) => {
  const localFrame = Math.max(0, frame - ENTER_FRAME);

  const headerAnim = fadeSlideUp(localFrame, 0, 20);
  const cardAnim = scalePop(localFrame, 8, 30);
  const bottomAnim = fadeSlideUp(localFrame, 45, 20);

  return (
    <div style={{ position: "absolute", top: H * 8, left: 0, width: 1080, height: H, background: "#fff", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }}/>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "32px 60px 0" }}>
        <div style={{ flexShrink: 0, ...headerAnim }}>
          <div style={{ fontFamily, fontSize: 60, fontWeight: 800, color: C.tp, marginBottom: 12 }}>Recognition</div>
          <div style={{ fontFamily, fontSize: 36, color: C.ts }}>Your achievement on Topmate this April</div>
        </div>

        <div style={{ height: 32, flexShrink: 0 }}/>

        {/* Achievement card — dark purple bg with trophy animation */}
        <div style={{
          borderRadius: 24,
          overflow: "hidden",
          background: "#c47cff",
          width: 960,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "48px 40px",
          flexShrink: 0,
          ...cardAnim,
        }}>
          <Lottie
            animationData={trophyAnimation}
            loop={true}
            autoplay={true}
            style={{ width: 360, height: 360 }}
          />

          <div style={{ height: 32 }}/>
          <div style={{ fontFamily, fontSize: 64, fontWeight: 800, color: "#fff", textAlign: "center" }}>
            Top <span style={{ color: "#FBBF24" }}>{p.top_pct}</span> on Topmate
          </div>
          <div style={{ fontFamily, fontSize: 36, color: "rgba(255,255,255,0.8)", textAlign: "center", maxWidth: 700, marginTop: 16, lineHeight: 1.5 }}>
            You're among the highest performing creators this month
          </div>
        </div>

        {/* Overview — centered in remaining space */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingBottom: 40 }}>
          <div style={{ ...bottomAnim }}>
            <div style={{ fontFamily, fontSize: 48, fontWeight: 800, color: C.tp, marginBottom: 16 }}>Overview</div>
            <div style={{ fontFamily, fontSize: 40, color: C.ts, lineHeight: 1.5 }}>
              An incredible milestone! Your impact, consistency and dedication set you apart.
            </div>
            <div style={{ marginTop: 32, height: 80, background: "#F8F9FA", borderRadius: 16, display: "flex", alignItems: "center", padding: "0 32px", gap: 20 }}>
              <span style={{ fontSize: 44 }}>💜</span>
              <span style={{ fontFamily, fontSize: 32, color: C.ts }}>Keep inspiring. The best is yet to come! ✨</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
