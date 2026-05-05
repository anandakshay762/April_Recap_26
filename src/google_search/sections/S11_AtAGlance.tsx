import React from "react";
import { interpolate } from "remotion";
import { fontFamily } from "../fonts";
import { fadeSlideUp, countUp, countUpFloat, staggerDelay, easeOutCubic } from "../animations";
import { CrystalGem } from "../components/CrystalGem";
import { StatMiniCard } from "../components/StatMiniCard";
import { RecapPropsV2 } from "../../schema";

const H = 1920;
const ENTER_FRAME = 1650;

interface S11Props { frame: number; p: RecapPropsV2 }

// Stat icons
const PeopleIcon = () => (
  <svg viewBox="0 0 24 24" width={36} height={36}><path fill="#7C3AED" d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
);
const TrendUpIcon = () => (
  <svg viewBox="0 0 24 24" width={36} height={36}><path fill="#16A34A" d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>
);
const BagIcon = () => (
  <svg viewBox="0 0 24 24" width={36} height={36}><path fill="#2563EB" d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h12v12z"/></svg>
);
const StarOutIcon = () => (
  <svg viewBox="0 0 24 24" width={36} height={36}><path fill="#CA8A04" d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>
);
const HeartIcon = () => (
  <svg viewBox="0 0 24 24" width={36} height={36}><path fill="#EF4444" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
);
const ChatIcon = () => (
  <svg viewBox="0 0 24 24" width={36} height={36}><path fill="#7C3AED" d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>
);
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" width={36} height={36}><path fill="#EA580C" d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>
);
const BookmarkIcon = () => (
  <svg viewBox="0 0 24 24" width={36} height={36}><path fill="#0891B2" d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z"/></svg>
);

// Line chart SVG
const LineChart: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const pathLength = 460;
  const drawPct = Math.min(1, Math.max(0, (localFrame - 20) / 60));
  const drawT = 1 - Math.pow(1 - drawPct, 3); // easeOutCubic
  const dashOffset = pathLength * (1 - drawT);

  // Data: engagement rate trending up Apr (%)
  // x: 0,100,200,300,400  y-inverted: 200 total height
  const line = "M 0,130 C 50,115 50,93 100,103 C 150,113 150,68 200,78 C 250,88 250,38 300,48 C 350,40 350,22 400,30";
  const area = `${line} L 400,200 L 0,200 Z`;

  return (
    <svg viewBox="0 0 440 220" width={440} height={220} style={{ overflow: "visible" }}>
      {/* Y-axis labels */}
      {[0, 4, 8, 12].map((v, i) => (
        <text key={i} x={-8} y={200 - (v / 12) * 200 + 5} textAnchor="end"
          fontFamily={fontFamily} fontSize={20} fill="#9CA3AF">{v}%</text>
      ))}
      {/* X-axis labels */}
      {["Mar 31", "Apr 7", "Apr 14", "Apr 21", "Apr 28"].map((l, i) => (
        <text key={i} x={i * 100} y={218} textAnchor="middle"
          fontFamily={fontFamily} fontSize={18} fill="#9CA3AF">{l}</text>
      ))}
      {/* Area fill */}
      <path d={area} fill="rgba(124,58,237,0.08)"/>
      {/* Line */}
      <path
        d={line}
        fill="none" stroke="#7C3AED" strokeWidth={3}
        strokeDasharray={pathLength}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
      />
      {/* Data point circles */}
      {drawPct > 0.9 && (
        <>
          {[[0,130],[100,103],[200,78],[300,48],[400,30]].map(([x,y], i) => (
            <circle key={i} cx={x} cy={y} r={5} fill="#7C3AED"/>
          ))}
        </>
      )}
    </svg>
  );
};

export const S11_AtAGlance: React.FC<S11Props> = ({ frame, p }) => {
  const localFrame = Math.max(0, frame - ENTER_FRAME);

  const headerAnim = fadeSlideUp(localFrame, 0, 20);
  const bannerAnim = {
    opacity: interpolate(localFrame, [8, 33], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    transform: `scale(${interpolate(localFrame, [8, 33], [0.95, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOutCubic })})`,
  };

  // Count-up values
  const engRate = countUpFloat(localFrame, 8.7, 1, 45, 15);

  // Formatted stat values
  const fmtViews = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);

  const CARD_GAP = 20;
  const CARD_W = Math.floor((960 - CARD_GAP * 3) / 4);

  return (
    <div style={{ position: "absolute", top: H * 9, left: 0, width: 1080, height: H, background: "#fff", overflow: "hidden" }}>
      <div style={{ padding: "48px 60px 0" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", ...headerAnim }}>
          <span style={{ fontFamily, fontSize: 80, fontWeight: 800, color: "#202124" }}>At a glance</span>
          <div style={{ border: "1px solid #E8EAED", borderRadius: 20, padding: "12px 28px", display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 32 }}>📅</span>
            <span style={{ fontFamily, fontSize: 36, color: "#6B7280" }}>April 2026 ˅</span>
          </div>
        </div>
        <div style={{ fontFamily, fontSize: 36, color: "#6B7280", marginTop: 12, ...headerAnim }}>
          Your performance overview for April
        </div>

        <div style={{ height: 40 }}/>

        {/* Achievement banner */}
        <div style={{
          background: "linear-gradient(135deg, #EEF0FF 0%, #F0F0FF 100%)",
          borderRadius: 24,
          padding: "48px 48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
          ...bannerAnim,
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "inline-flex", alignItems: "center", background: "#EDE9FE", borderRadius: 20, padding: "8px 20px", marginBottom: 24 }}>
              <span style={{ fontFamily, fontSize: 28, fontWeight: 700, color: "#6D28D9" }}>👑 TOP ACHIEVEMENT</span>
            </div>
            <div style={{ fontFamily, fontSize: 60, fontWeight: 800, color: "#202124", lineHeight: 1.1 }}>
              Top <span style={{ color: "#4F46E5" }}>{p.top_pct}</span> on Topmate
            </div>
            <div style={{ fontFamily, fontSize: 34, color: "#6B7280", maxWidth: 420, marginTop: 16, lineHeight: 1.5 }}>
              You're among the highest performing creators this month.
            </div>
          </div>
          {/* Mini gem — floats */}
          <div style={{ flexShrink: 0, transform: `translateY(${6 * Math.sin((localFrame / 90) * 2 * Math.PI)}px)` }}>
            <CrystalGem width={200} topPct={p.top_pct} localFrame={localFrame}/>
          </div>
        </div>

        <div style={{ height: 40 }}/>

        {/* Stat grid row 1 */}
        <div style={{ display: "flex", gap: CARD_GAP }}>
          <StatMiniCard localFrame={localFrame} delay={staggerDelay(0)} iconBg="#EDE9FE" icon={<PeopleIcon/>}
            label="Total Earnings" value={p.total_earnings} growth="↑ 28.4%"/>
          <StatMiniCard localFrame={localFrame} delay={staggerDelay(1)} iconBg="#DCFCE7" icon={<TrendUpIcon/>}
            label="Total Views" value={fmtViews(p.profile_views)} growth="↑ 22.7%"/>
          <StatMiniCard localFrame={localFrame} delay={staggerDelay(2)} iconBg="#DBEAFE" icon={<BagIcon/>}
            label="Total Orders" value={String(p.total_sessions)} growth="↑ 18.3%"/>
          <StatMiniCard localFrame={localFrame} delay={staggerDelay(3)} iconBg="#FEF9C3" icon={<StarOutIcon/>}
            label="New Followers" value="2,853" growth="↑ 31.6%"/>
        </div>

        <div style={{ height: CARD_GAP }}/>

        {/* Stat grid row 2 */}
        <div style={{ display: "flex", gap: CARD_GAP }}>
          <StatMiniCard localFrame={localFrame} delay={staggerDelay(4)} iconBg="#FFE4E6" icon={<HeartIcon/>}
            label="Likes" value="29.7K" growth="↑ 24.1%"/>
          <StatMiniCard localFrame={localFrame} delay={staggerDelay(5)} iconBg="#EDE9FE" icon={<ChatIcon/>}
            label="Comments" value="3,462" growth="↑ 15.8%"/>
          <StatMiniCard localFrame={localFrame} delay={staggerDelay(6)} iconBg="#FEF3C7" icon={<ShareIcon/>}
            label="Shares" value="1,248" growth="↑ 19.3%"/>
          <StatMiniCard localFrame={localFrame} delay={staggerDelay(7)} iconBg="#CFFAFE" icon={<BookmarkIcon/>}
            label="Saves" value="965" growth="↑ 21.7%"/>
        </div>

        <div style={{ height: 40 }}/>

        {/* Engagement rate section */}
        <div style={{ ...fadeSlideUp(localFrame, 35, 20) }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontFamily, fontSize: 48, fontWeight: 800, color: "#202124", marginBottom: 16 }}>
                Engagement Rate ⓘ
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
                <span style={{ fontFamily, fontSize: 72, fontWeight: 800, color: "#202124" }}>{engRate}%</span>
                <span style={{ fontFamily, fontSize: 40, fontWeight: 700, color: "#7C3AED" }}>↑ 2.1%</span>
                <span style={{ fontFamily, fontSize: 36, color: "#9CA3AF" }}>vs March</span>
              </div>
              <div style={{ marginTop: 16, display: "inline-flex", alignItems: "center", background: "#EDE9FE", borderRadius: 20, padding: "10px 24px" }}>
                <span style={{ fontFamily, fontSize: 28, color: "#6D28D9" }}>✦ Excellent — You're doing great!</span>
              </div>
            </div>
            <LineChart localFrame={localFrame}/>
          </div>
        </div>

        <div style={{ height: 40 }}/>

        {/* Bottom motivational row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", ...fadeSlideUp(localFrame, 45, 20) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, flex: 1 }}>
            <span style={{ fontSize: 64 }}>🚀</span>
            <span style={{ fontFamily, fontSize: 32, color: "#6B7280", lineHeight: 1.5 }}>
              Keep it up! Your consistency and hard work are paying off.{"\n"}Let's aim even higher next month! ✨
            </span>
          </div>
          <div style={{ border: "2px solid #7C3AED", borderRadius: 16, padding: "24px 48px", flexShrink: 0 }}>
            <span style={{ fontFamily, fontSize: 36, fontWeight: 700, color: "#7C3AED" }}>View Insights →</span>
          </div>
        </div>
      </div>
    </div>
  );
};
