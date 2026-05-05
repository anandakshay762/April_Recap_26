import React from "react";
import { interpolate } from "remotion";
import { fontFamily } from "../fonts";
import { fadeSlideUp } from "../animations";

const EX = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

interface QuickFactCardProps {
  localFrame: number;
  cardBg: string;
  iconBg: string;
  icon: React.ReactNode;
  label: string;
  displayValue: string;
  sublabel: string;
  overviewText: string;
  extraContent?: React.ReactNode;
}

const W = 1080;
const CHROME_H = 180;

const C = {
  tp: "#202124", ts: "#5F6368",
  blue: "#1A0DAB", tabBlue: "#1A73E8",
  border: "#E8EAED",
};

export const QuickFactCard: React.FC<QuickFactCardProps> = ({
  localFrame, cardBg, iconBg, icon, label, displayValue, sublabel, overviewText, extraContent,
}) => {
  const cardAnim = fadeSlideUp(localFrame, 5, 25);
  const ovAnim = fadeSlideUp(localFrame, 40, 20);
  const valueFontSize = interpolate(displayValue.length, [1, 5], [160, 100], EX);

  return (
    <div style={{ width: W, height: 1920, background: "#fff", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }}/>

      {/* Header */}
      <div style={{ padding: "60px 60px 0", flexShrink: 0 }}>
        <div style={{ fontFamily, fontSize: 32, color: C.ts }}>About 8,47,000 results (0.38 seconds)</div>
        <div style={{ height: 1, background: C.border, marginTop: 20 }}/>
        <div style={{ fontFamily, fontSize: 60, fontWeight: 800, color: C.tp, marginTop: 32, marginBottom: 28 }}>Quick facts</div>
      </div>

      {/* Stat card — bordered box */}
      <div style={{ padding: "0 60px", marginTop: 20, flexShrink: 0, ...cardAnim }}>
        <div style={{
          background: cardBg,
          borderRadius: 24,
          padding: "80px 60px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}>
          <div style={{ width: 120, height: 120, borderRadius: "50%", background: iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {icon}
          </div>
          <div style={{ fontFamily, fontSize: 48, fontWeight: 500, color: C.tp, marginTop: 32, textAlign: "center" }}>{label}</div>
          <div style={{ fontFamily, fontSize: valueFontSize, fontWeight: 800, color: C.tp, lineHeight: 1, marginTop: 24, fontFeatureSettings: "'tnum'" }}>
            {displayValue}
          </div>
          <div style={{ fontFamily, fontSize: 36, color: C.ts, marginTop: 20, textAlign: "center" }}>{sublabel}</div>
        </div>
      </div>

      {/* Overview — vertically centered in remaining space */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 60px 60px" }}>
        <div style={{ ...ovAnim }}>
          <div style={{ fontFamily, fontSize: 48, fontWeight: 800, color: C.tp, marginBottom: 20 }}>Overview</div>
          <div style={{ fontFamily, fontSize: 44, color: C.ts, lineHeight: 1.5 }}>{overviewText}</div>
          {extraContent}
        </div>
      </div>
    </div>
  );
};
