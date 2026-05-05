import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { RecapProps } from "../schema";
import { AutoFitText } from "../components/AutoFitText";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "700", "800", "900"],
});

const CURRENT_MONTH = "April";
const CURRENT_YEAR = "2026";

// ─── Canvas & chrome dims ─────────────────────────────────────────────────────
const W = 1080;
const H = 1920;
const STATUS_H = 60;
const ADDRESS_H = 110;
const PROG_H = 4;
const CHROME_H = STATUS_H + ADDRESS_H + PROG_H; // 174
const COMPACT_SEARCH_H = 100;
// Content area starts at CHROME_H + COMPACT_SEARCH_H = 274px from canvas top

// ─── Color tokens ─────────────────────────────────────────────────────────────
const C = {
  blue:     "#4285F4",
  red:      "#EA4335",
  yellow:   "#FBBC04",
  green:    "#34A853",
  tp:       "#202124",
  ts:       "#5F6368",
  border:   "#DFE1E5",
  bg:       "#FFFFFF",
  bgGray:   "#F8F9FA",
  bgChrome: "#F1F3F4",
  star:     "#FBBC04",
} as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const EX = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const lerp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], EX);

const easeOutCubic = (t: number) =>
  1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

const countUp = (frame: number, startFrame: number, target: number, dur = 60): number =>
  easeOutCubic(lerp(frame, startFrame, startFrame + dur)) * target;

// Material Design standard easing — cubic-bezier(0.4,0,0.2,1)
const mdEasing = (t: number): number => {
  const cx = 1.2, bx = -0.6, ax = 0.4;
  const cy = 0, by = 0, ay = 1;
  let t2 = t;
  for (let i = 0; i < 8; i++) {
    const x2 = ((ax * t2 + bx) * t2 + cx) * t2 - t;
    const dx = (3 * ax * t2 + 2 * bx) * t2 + cx;
    if (Math.abs(x2) < 1e-6 || dx === 0) break;
    t2 -= x2 / dx;
  }
  return ((ay * t2 + by) * t2 + cy) * t2;
};

// Piecewise scroll: each transition window uses mdEasing
const getScrollY = (frame: number): number => {
  const transitions: [number, number, number, number][] = [
    [100, 120,    0,  1920],
    [250, 270, 1920,  3840],
    [370, 390, 3840,  5760],
    [490, 510, 5760,  7680],
    [610, 630, 7680,  9600],
    [790, 810, 9600, 11520],
  ];
  for (const [s, e, from, to] of transitions) {
    if (frame >= s && frame <= e) {
      return interpolate(frame, [s, e], [from, to], { ...EX, easing: mdEasing });
    }
  }
  if (frame < 100)  return 0;
  if (frame < 250)  return 1920;
  if (frame < 370)  return 3840;
  if (frame < 490)  return 5760;
  if (frame < 610)  return 7680;
  if (frame < 790)  return 9600;
  return 11520;
};

// Progress bar pct — resets each scene
const getProgressPct = (frame: number): number => {
  if (frame < 100) return lerp(frame, 0,   100, 0, 100);
  if (frame < 120) return 100;
  if (frame < 250) return lerp(frame, 120, 250, 0, 100);
  if (frame < 270) return 100;
  if (frame < 370) return lerp(frame, 270, 370, 0, 100);
  if (frame < 390) return 100;
  if (frame < 490) return lerp(frame, 390, 490, 0, 100);
  if (frame < 510) return 100;
  if (frame < 610) return lerp(frame, 510, 610, 0, 100);
  if (frame < 630) return 100;
  if (frame < 790) return lerp(frame, 630, 790, 0, 100);
  if (frame < 810) return 100;
  return lerp(frame, 810, 990, 0, 100);
};

// ─── Icons ────────────────────────────────────────────────────────────────────
const SignalIcon: React.FC = () => (
  <svg viewBox="0 0 20 16" width={30} height={24}>
    <rect x={0}  y={11} width={4} height={5}  rx={1} fill={C.tp} />
    <rect x={5}  y={8}  width={4} height={8}  rx={1} fill={C.tp} />
    <rect x={10} y={4}  width={4} height={12} rx={1} fill={C.tp} />
    <rect x={15} y={0}  width={4} height={16} rx={1} fill={C.tp} />
  </svg>
);

const WifiIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width={30} height={30}>
    <path fill="none" stroke={C.tp} strokeWidth={2} strokeLinecap="round" d="M1.5 8.5C5.5 4.5 10.5 3 12 3s6.5 1.5 10.5 5.5" />
    <path fill="none" stroke={C.tp} strokeWidth={2} strokeLinecap="round" d="M4.5 11.5C7 9 10 8 12 8s5 1 7.5 3.5" />
    <path fill="none" stroke={C.tp} strokeWidth={2} strokeLinecap="round" d="M7.5 14.5C9 13 10.5 12.5 12 12.5s3 .5 4.5 2" />
    <circle cx={12} cy={18} r={1.5} fill={C.tp} />
  </svg>
);

const BatteryIcon: React.FC = () => (
  <svg viewBox="0 0 28 14" width={38} height={18}>
    <rect x={0}    y={1}   width={24} height={12} rx={2} fill="none" stroke={C.tp} strokeWidth={1.5} />
    <rect x={24.5} y={4}   width={3}  height={6}  rx={1} fill={C.tp} />
    <rect x={1.5}  y={2.5} width={6}  height={9}  rx={1} fill={C.tp} />
  </svg>
);

const LockSVG: React.FC = () => (
  <svg viewBox="0 0 24 24" width={30} height={30}>
    <path fill={C.ts} d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
  </svg>
);

const MagnifyingGlass: React.FC<{ size?: number; color?: string }> = ({ size = 36, color = C.ts }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill={color} d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
  </svg>
);

const MicSVG: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill={C.blue} d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.87 6.43 6.5 6.93V21h1v-3.07C16.13 17.43 19 14.53 19 11h-2z" />
  </svg>
);

const LensSVG: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill={C.red} d="M9.5 6.5v3h-3v-3h3M11 5H5v6h6V5zm-1.5 9.5v3h-3v-3h3M11 13H5v6h6v-6zm6.5-6.5v3h-3v-3h3M19 5h-6v6h6V5zm-6 8h1.5v1.5H13V13zm1.5 1.5H16V16h-1.5v-1.5zM16 13h1.5v1.5H16V13zm-3 3h1.5v1.5H13V16zm1.5 1.5H16V19h-1.5v-1.5zM16 16h1.5v1.5H16V16zm1.5-1.5H19V16h-1.5v-1.5zM19 13h-1.5v1.5H19V13z" />
  </svg>
);

const DotsMenu: React.FC = () => (
  <svg viewBox="0 0 24 24" width={36} height={36}>
    <circle cx={12} cy={5}  r={2} fill={C.ts} />
    <circle cx={12} cy={12} r={2} fill={C.ts} />
    <circle cx={12} cy={19} r={2} fill={C.ts} />
  </svg>
);

// ─── Mobile Chrome (fixed overlay) ───────────────────────────────────────────
const MobileChrome: React.FC<{ frame: number }> = ({ frame }) => {
  const pct = getProgressPct(frame);
  return (
    <div style={{
      position: "absolute", top: 0, left: 0, width: W,
      zIndex: 100, background: C.bg,
    }}>
      <div style={{
        height: STATUS_H, background: C.bg,
        display: "flex", alignItems: "center",
        justifyContent: "space-between", padding: "0 40px",
      }}>
        <span style={{
          fontFamily, fontSize: 32, fontWeight: 700, color: C.tp,
          fontFeatureSettings: "'tnum'",
        }}>9:41</span>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <SignalIcon /><WifiIcon /><BatteryIcon />
        </div>
      </div>

      <div style={{
        height: ADDRESS_H, background: C.bgChrome,
        display: "flex", alignItems: "center",
        padding: "0 24px", gap: 16,
      }}>
        <div style={{
          flex: 1, height: 72, background: C.bg,
          borderRadius: 36, border: `1px solid ${C.border}`,
          display: "flex", alignItems: "center",
          justifyContent: "center", gap: 12, padding: "0 28px",
        }}>
          <LockSVG />
          <span style={{ fontFamily, fontSize: 28, color: C.tp, fontWeight: 500 }}>
            google.com
          </span>
        </div>
        <DotsMenu />
      </div>

      <div style={{ height: PROG_H, background: C.border }}>
        <div style={{ height: PROG_H, width: `${pct}%`, background: C.blue }} />
      </div>
    </div>
  );
};

// ─── Compact search bar (reused in scenes 2–5) ───────────────────────────────
const CompactSearch: React.FC<{ query: string }> = ({ query }) => (
  <div style={{
    height: COMPACT_SEARCH_H, background: C.bg,
    borderBottom: `1px solid ${C.border}`,
    display: "flex", alignItems: "center",
    padding: "0 28px", gap: 14, flexShrink: 0,
  }}>
    <div style={{
      flex: 1, height: 72, background: C.bg,
      border: `1px solid ${C.border}`, borderRadius: 36,
      display: "flex", alignItems: "center",
      padding: "0 28px", gap: 16,
      boxShadow: "0 1px 6px rgba(32,33,36,0.22)",
    }}>
      <MagnifyingGlass size={32} />
      <span style={{ fontFamily, fontSize: 28, color: C.tp, flex: 1 }}>{query}</span>
      <MicSVG size={30} /><LensSVG size={30} />
    </div>
  </div>
);

// ─── Scene 1 — Search opening (frames 0–120) ──────────────────────────────────
const Scene1: React.FC<{ frame: number; p: RecapProps }> = ({ frame }) => {
  const QUERY = `My ${CURRENT_MONTH} Month Recap '${CURRENT_YEAR.slice(2)}`;
  const typingEnd = 10 + QUERY.length * 3;

  const logoOpacity = lerp(frame, 0, 18);
  const charsVisible = Math.floor(interpolate(frame, [10, typingEnd], [0, QUERY.length], EX));
  const displayText = QUERY.slice(0, charsVisible);
  const typingDone = charsVisible >= QUERY.length;
  const cursorVisible = Math.floor(frame / 18) % 2 === 0;
  const showDropdown = charsVisible >= 3;

  const focused = frame >= 88;
  const shakeX = frame >= 90 && frame <= 96
    ? interpolate(frame, [90, 91, 92, 93, 94, 95, 96], [0, 7, -7, 5, -4, 2, 0], EX)
    : 0;

  const suggestions = [
    QUERY,
    `My ${CURRENT_MONTH} recap topmate`,
    `topmate ${CURRENT_MONTH} ${CURRENT_YEAR} recap`,
  ];

  return (
    <div style={{
      position: "absolute", top: 0, left: 0,
      width: W, height: H, background: C.bg,
      display: "flex", flexDirection: "column",
      alignItems: "center",
    }}>
      <div style={{ marginTop: 440, opacity: logoOpacity }}>
        <Img src={staticFile("Google_2015_logo.svg")} style={{ width: 480, height: "auto" }} />
      </div>

      <div style={{
        position: "relative", marginTop: 60, width: 940,
        transform: `translateX(${shakeX}px)`,
      }}>
        <div style={{
          background: C.bg,
          border: `${focused ? 2 : 1}px solid ${focused ? C.blue : C.border}`,
          borderRadius: showDropdown ? "65px 65px 0 0" : 65,
          height: 130,
          display: "flex", alignItems: "center",
          padding: "0 40px", gap: 24,
          boxShadow: focused
            ? "0 1px 6px rgba(32,33,36,0.28), 0 0 0 3px rgba(66,133,244,0.2)"
            : "0 1px 6px rgba(32,33,36,0.28)",
        }}>
          <MagnifyingGlass size={40} />
          <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
            <span style={{
              fontFamily, fontSize: 38, fontWeight: 400, color: C.tp,
              fontFeatureSettings: "'tnum'",
            }}>{displayText}</span>
            {!typingDone && (
              <div style={{
                width: 3, height: 46, background: C.tp,
                opacity: cursorVisible ? 1 : 0, marginLeft: 2,
              }} />
            )}
          </div>
          {charsVisible > 0 && (
            <span style={{ fontSize: 34, color: C.ts }}>✕</span>
          )}
          <div style={{ width: 1, height: 52, background: C.border }} />
          <MicSVG size={38} /><LensSVG size={38} />
        </div>

        {showDropdown && (
          <div style={{
            background: C.bg,
            borderRadius: "0 0 40px 40px",
            border: `1px solid ${C.border}`,
            borderTop: "none",
            boxShadow: "0 6px 16px rgba(0,0,0,0.1)",
          }}>
            {suggestions.map((s, i) => (
              <div key={i} style={{
                height: 104, padding: "0 40px",
                display: "flex", alignItems: "center", gap: 28,
                background: i === 0 && typingDone ? C.bgGray : "transparent",
                borderBottom: i < 2 ? `1px solid ${C.border}` : "none",
              }}>
                <MagnifyingGlass size={28} color={C.ts} />
                <span style={{ fontFamily, fontSize: 30, color: C.tp }}>{s}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{
        display: "flex", gap: 20, marginTop: 44,
        opacity: lerp(frame, 6, 22),
      }}>
        {["Google Search", "I'm Feeling Lucky"].map((label) => (
          <div key={label} style={{
            borderRadius: 8, background: C.bgGray,
            border: `1px solid ${C.bgGray}`,
            padding: "20px 44px",
            fontSize: 28, fontFamily, color: C.tp, fontWeight: 500,
          }}>{label}</div>
        ))}
      </div>
    </div>
  );
};

// ─── Scene 2 — Knowledge panel (frames 120–270) ───────────────────────────────
const Scene2: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const QUERY = `My ${CURRENT_MONTH} Month Recap '${CURRENT_YEAR.slice(2)}`;
  const cardOpacity = lerp(frame, 120, 140);
  const cardScale = interpolate(frame, [120, 140], [0.95, 1], EX);
  const metaOpacity = lerp(frame, 124, 144);

  const isLongName = p.user_name.length > 20;
  const nameBaseFontSize = isLongName ? 72 : 96;
  const designationOffsetY = isLongName ? 30 : 0;

  return (
    <div style={{
      position: "absolute", top: H, left: 0,
      width: W, height: H, background: C.bgGray,
      display: "flex", flexDirection: "column",
    }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }} />
      <CompactSearch query={QUERY} />

      <div style={{ flexShrink: 0, opacity: metaOpacity }}>
        <div style={{ padding: "14px 28px 8px" }}>
          <span style={{ fontFamily, fontSize: 24, color: C.ts }}>
            About 8,47,000 results &nbsp;(0.38 seconds)
          </span>
        </div>
        <div style={{
          height: 68, background: C.bg,
          borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center",
          padding: "0 24px", gap: 14,
        }}>
          {["All", "Images", "Videos", "News", "Maps"].map((chip, i) => (
            <div key={chip} style={{
              borderRadius: 50, padding: "8px 26px",
              fontSize: 24, fontFamily,
              color: i === 0 ? C.blue : C.ts,
              border: `1px solid ${i === 0 ? C.blue : C.border}`,
            }}>{chip}</div>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, padding: "20px 28px", overflow: "visible" }}>
        <div style={{
          background: C.bg, borderRadius: 28,
          border: `1px solid ${C.border}`,
          padding: "48px 44px 80px",
          opacity: cardOpacity,
          transform: `scale(${cardScale})`,
          display: "flex", flexDirection: "column", alignItems: "center",
        }}>
          <Img src={p.profile_pic_url} style={{
            width: 420, height: 420, borderRadius: "50%",
            border: `3px solid ${C.border}`, objectFit: "cover",
          }} />

          <div style={{ marginTop: 28 }}>
            <AutoFitText
              maxWidth={916}
              baseFontSize={nameBaseFontSize}
              style={{ fontFamily, fontWeight: 800, color: C.tp, textAlign: "center", lineHeight: 1.1 }}
            >
              {p.user_name}
            </AutoFitText>
          </div>

          <div style={{ marginTop: 10 + designationOffsetY }}>
            <AutoFitText
              maxWidth={916}
              baseFontSize={44}
              style={{ fontFamily, color: C.ts, textAlign: "center" }}
            >
              {p.designation}
            </AutoFitText>
          </div>

          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            marginTop: 16 + designationOffsetY, background: C.bgGray,
            borderRadius: 40, padding: "18px 44px",
          }}>
            <Img src={staticFile("topmate-dark.svg")} style={{ width: 40, height: 40, objectFit: "contain" }} />
            <AutoFitText
              maxWidth={820}
              baseFontSize={44}
              style={{ fontFamily, color: C.ts }}
            >
              {p.topmate_link}
            </AutoFitText>
          </div>

          <div style={{ marginTop: 180 + designationOffsetY }}>
            <AutoFitText
              maxWidth={880}
              baseFontSize={36}
              minFontSize={24}
              maxHeight={120}
              style={{
                fontFamily,
                color: C.ts,
                textAlign: "center",
                fontStyle: "italic",
                lineHeight: 1.4,
              }}
            >
              {p.user_bio}
            </AutoFitText>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Scene 3 — Hero stat: month sessions (frames 270–390) ────────────────────
// Hero number center: canvas y=900 → content y=626
// Label center:       canvas y=1140 → content y=866
// Badge center:       canvas y=1240 → content y=966
const Scene3: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const QUERY = `My ${CURRENT_MONTH} Month Recap '${CURRENT_YEAR.slice(2)}`;
  const count = Math.round(countUp(frame, 270, p.month_sessions, 60));
  const labelOpacity = lerp(frame, 282, 302);
  const labelY       = lerp(frame, 282, 302, 28, 0);
  const badgeOpacity = lerp(frame, 330, 346);
  const badgeY       = lerp(frame, 330, 346, 28, 0);
  const sign = p.pct_lastmonth >= 0 ? "+" : "";

  return (
    <div style={{
      position: "absolute", top: H * 2, left: 0,
      width: W, height: H, background: C.bgGray,
      display: "flex", flexDirection: "column",
    }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }} />
      <CompactSearch query={QUERY} />

      <div style={{ flex: 1, position: "relative" }}>
        {/* Hero number — center at canvas y=900 */}
        <div style={{
          position: "absolute", top: 626, left: 60, right: 60,
          display: "flex", justifyContent: "center",
          transform: "translateY(-50%)",
        }}>
          <AutoFitText
            maxWidth={960}
            baseFontSize={480}
            minFontSize={200}
            style={{
              fontFamily, fontWeight: 900, color: C.tp,
              lineHeight: 1, fontFeatureSettings: "'tnum'",
              letterSpacing: -10, textAlign: "center",
            }}
          >
            {String(count)}
          </AutoFitText>
        </div>

        {/* Label — center at canvas y=1140 */}
        <div style={{
          position: "absolute", top: 866, left: 0, right: 0,
          display: "flex", justifyContent: "center",
          opacity: labelOpacity,
          transform: `translateY(calc(-50% + ${labelY}px))`,
        }}>
          <span style={{ fontFamily, fontSize: 48, fontWeight: 400, color: C.ts }}>
            Sessions this month
          </span>
        </div>

        {/* Badge — center at canvas y=1240 */}
        <div style={{
          position: "absolute", top: 966, left: 0, right: 0,
          display: "flex", justifyContent: "center",
          opacity: badgeOpacity,
          transform: `translateY(calc(-50% + ${badgeY}px))`,
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 14,
            background: "#E8F5E9", borderRadius: 60, padding: "18px 40px",
          }}>
            <span style={{ fontSize: 38, color: C.green }}>{p.pct_lastmonth >= 0 ? "↑" : "↓"}</span>
            <span style={{ fontFamily, fontSize: 34, fontWeight: 700, color: C.green }}>
              {sign}{p.pct_lastmonth}% vs March
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Scene 4 — Hero stat: total sessions + trend chart (frames 390–510) ──────
// Hero number center: canvas y=900 → content y=626
// Label center:       canvas y=1140 → content y=866
// Chart top:          canvas y=1240 → content y=966
const Scene4: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const QUERY = `My ${CURRENT_MONTH} Month Recap '${CURRENT_YEAR.slice(2)}`;
  const count = Math.round(countUp(frame, 390, p.total_sessions, 60));
  const labelOpacity = lerp(frame, 402, 422);
  const labelY       = lerp(frame, 402, 422, 28, 0);
  const chartOpacity = lerp(frame, 452, 466);
  const chartY       = lerp(frame, 452, 466, 20, 0);

  const CHART_START = 455;
  const bars = [
    { label: "Jan", pct: p.pct_jan, color: C.blue,  active: false },
    { label: "Feb", pct: p.pct_feb, color: C.blue,  active: false },
    { label: "Mar", pct: p.pct_mar, color: C.blue,  active: false },
    { label: CURRENT_MONTH.slice(0, 3), pct: p.pct_apr, color: C.green, active: true },
  ];
  const maxValue = Math.max(100, p.pct_jan, p.pct_feb, p.pct_mar, p.pct_apr);
  const computeBarHeight = (pct: number): number => {
    if (pct <= 0) return 8;
    return Math.min((pct / maxValue) * 200, 200);
  };

  return (
    <div style={{
      position: "absolute", top: H * 3, left: 0,
      width: W, height: H, background: C.bgGray,
      display: "flex", flexDirection: "column",
    }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }} />
      <CompactSearch query={QUERY} />

      <div style={{ flex: 1, position: "relative" }}>
        {/* Hero number — center at canvas y=900 */}
        <div style={{
          position: "absolute", top: 626, left: 60, right: 60,
          display: "flex", justifyContent: "center",
          transform: "translateY(-50%)",
        }}>
          <AutoFitText
            maxWidth={960}
            baseFontSize={480}
            minFontSize={200}
            style={{
              fontFamily, fontWeight: 900, color: C.tp,
              lineHeight: 1, fontFeatureSettings: "'tnum'",
              letterSpacing: -8, textAlign: "center",
            }}
          >
            {String(count)}
          </AutoFitText>
        </div>

        {/* Label — center at canvas y=1140 */}
        <div style={{
          position: "absolute", top: 866, left: 0, right: 0,
          display: "flex", justifyContent: "center",
          opacity: labelOpacity,
          transform: `translateY(calc(-50% + ${labelY}px))`,
        }}>
          <span style={{ fontFamily, fontSize: 44, fontWeight: 400, color: C.ts }}>
            Total sessions all-time
          </span>
        </div>

        {/* Trend chart — top at canvas y=1240 */}
        <div style={{
          position: "absolute", top: 966, left: 52, right: 52,
          opacity: chartOpacity,
          transform: `translateY(${chartY}px)`,
        }}>
          <div style={{
            background: C.bg, borderRadius: 24,
            padding: "36px 40px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
            maxHeight: 380, overflow: "hidden",
          }}>
            <div style={{ fontFamily, fontSize: 28, fontWeight: 600, color: C.tp, marginBottom: 28 }}>
              Your Bookings Trend
            </div>
            <div style={{ display: "flex", gap: 20, alignItems: "flex-end", height: 240 }}>
              {bars.map(({ label, pct, color, active }, i) => {
                const barStart = CHART_START + i * 4;
                const barH = lerp(frame, barStart, barStart + 8, 0, computeBarHeight(pct));
                const pctOp = lerp(frame, barStart + 12, barStart + 18);
                return (
                  <div key={label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                    <div style={{
                      fontFamily, fontSize: 24, color: active ? C.green : C.blue,
                      fontWeight: 600, opacity: pctOp,
                    }}>{pct}%</div>
                    <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                      <div style={{
                        width: "100%", height: Math.max(0, barH),
                        background: color,
                        borderRadius: "10px 10px 0 0",
                        opacity: active ? 1 : 0.65,
                      }} />
                    </div>
                    <div style={{
                      fontFamily, fontSize: 26, color: C.ts,
                      fontWeight: active ? 700 : 400,
                    }}>{label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Scene 4b — Profile Views + Most Viewed Service (frames 510–630) ─────────
// Hero number center: canvas y=900 → content y=626
// Label center:       canvas y=1140 → content y=866
// Badge center:       canvas y=1240 → content y=966
// Card top:           canvas y=1424 → content y=1150
const Scene4b: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const QUERY = `My ${CURRENT_MONTH} Month Recap '${CURRENT_YEAR.slice(2)}`;

  const rawCount = countUp(frame, 520, p.profile_views, 60);
  const displayCount = Math.round(rawCount).toLocaleString("en-US");

  const labelOpacity = lerp(frame, 532, 552);
  const labelY       = lerp(frame, 532, 552, 28, 0);
  const badgeOpacity = lerp(frame, 590, 602);

  const cardOpacity = lerp(frame, 528, 544);
  const cardY       = lerp(frame, 528, 544, 24, 0);

  const barWidth = lerp(frame, 560, 572) * 100;

  const isLongServiceName = p.most_viewed_service.name.length > 27;
  const serviceNameSize = isLongServiceName ? 44 : 56;
  const subtitleOffsetY = isLongServiceName ? 60 : 0;

  return (
    <div style={{
      position: "absolute", top: H * 4, left: 0,
      width: W, height: H, background: C.bgGray,
      display: "flex", flexDirection: "column",
    }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }} />
      <CompactSearch query={QUERY} />

      <div style={{ flex: 1, position: "relative" }}>
        {/* Hero number — center at canvas y=900 */}
        <div style={{
          position: "absolute", top: 626, left: 60, right: 60,
          display: "flex", justifyContent: "center",
          transform: "translateY(-50%)",
        }}>
          <AutoFitText
            maxWidth={960}
            baseFontSize={360}
            minFontSize={180}
            style={{
              fontFamily, fontWeight: 900, color: C.tp,
              lineHeight: 1, fontFeatureSettings: "'tnum'",
              letterSpacing: -8, textAlign: "center",
            }}
          >
            {displayCount}
          </AutoFitText>
        </div>

        {/* Label — center at canvas y=1140 */}
        <div style={{
          position: "absolute", top: 866, left: 0, right: 0,
          display: "flex", justifyContent: "center",
          opacity: labelOpacity,
          transform: `translateY(calc(-50% + ${labelY}px))`,
        }}>
          <span style={{ fontFamily, fontSize: 48, fontWeight: 400, color: C.ts }}>
            Profile views
          </span>
        </div>

        {/* Trending badge — center at canvas y=1240 */}
        <div style={{
          position: "absolute", top: 966, left: 0, right: 0,
          display: "flex", justifyContent: "center", alignItems: "center", gap: 10,
          opacity: badgeOpacity,
          transform: "translateY(-50%)",
        }}>
          <span style={{ fontSize: 32, color: C.green }}>↑</span>
          <span style={{ fontFamily, fontSize: 32, fontWeight: 400, color: C.green }}>
            Trending in Career Coaching
          </span>
        </div>

        {/* Most Viewed Service card — top at canvas y=1424 */}
        <div style={{
          position: "absolute", top: 1150, left: 40, right: 40,
          background: C.bg,
          borderRadius: 24, border: `1px solid ${C.border}`,
          padding: "36px 40px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
          opacity: cardOpacity,
          transform: `translateY(${cardY}px)`,
        }}>
          <div style={{
            fontFamily, fontSize: 28, fontWeight: 600, color: C.ts,
            letterSpacing: "0.1em",
            textTransform: "uppercase" as const,
            marginBottom: 16,
          }}>Most Viewed Service</div>

          <AutoFitText
            maxWidth={940}
            baseFontSize={serviceNameSize}
            maxHeight={isLongServiceName ? 120 : undefined}
            style={{ fontFamily, fontWeight: 700, color: C.tp, lineHeight: 1.15, marginBottom: 12 }}
          >
            {p.most_viewed_service.name}
          </AutoFitText>

          <div style={{ fontFamily, fontSize: 36, color: C.ts, marginBottom: 32, marginTop: subtitleOffsetY }}>
            {p.most_viewed_service.duration} · {p.most_viewed_service.price}
          </div>

          <div style={{ height: 32, background: C.bgGray, borderRadius: 16, overflow: "hidden" }}>
            <div style={{
              height: "100%",
              width: `${barWidth}%`,
              background: C.green,
              borderRadius: 16,
            }} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Scene 5 — Rating reveal (frames 630–790) ─────────────────────────────────
// Header:        canvas y≈340 (content y=66)
// Rating center: canvas y=900 → content y=626
// Reviews:       canvas y=1220 → content y=946
// Badge:         canvas y=1320 → content y=1046
const Scene5: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const QUERY = `My ${CURRENT_MONTH} Month Recap '${CURRENT_YEAR.slice(2)}`;
  const ratingVal = easeOutCubic(lerp(frame, 630, 680)) * p.rating;
  const ratingDisplay = ratingVal.toFixed(1);
  const badgeScale = spring({ frame: frame - 682, fps: 30, config: { damping: 14, stiffness: 100 } });

  return (
    <div style={{
      position: "absolute", top: H * 5, left: 0,
      width: W, height: H, background: C.bgGray,
      display: "flex", flexDirection: "column",
    }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }} />
      <CompactSearch query={QUERY} />

      <div style={{ flex: 1, position: "relative" }}>
        {/* Header */}
        <div style={{
          position: "absolute", top: 66, left: 40, right: 40,
          fontFamily, fontSize: 52, fontWeight: 600, color: C.tp,
          textAlign: "center",
        }}>
          {p.user_name}'s Rating on Topmate
        </div>

        {/* Rating number + /5 — center at canvas y=900 */}
        <div style={{
          position: "absolute", top: 626, left: 0, right: 0,
          display: "flex", justifyContent: "center", alignItems: "baseline",
          gap: 10,
          transform: "translateY(-50%)",
        }}>
          <AutoFitText
            maxWidth={800}
            baseFontSize={480}
            minFontSize={200}
            style={{
              fontFamily, fontWeight: 900, color: C.tp,
              lineHeight: 1, fontFeatureSettings: "'tnum'",
            }}
          >
            {ratingDisplay}
          </AutoFitText>
          <span style={{ fontFamily, fontSize: 56, color: C.ts, paddingBottom: 10 }}>/5</span>
        </div>

        {/* Reviews count — center at canvas y=1220 */}
        <div style={{
          position: "absolute", top: 946, left: 0, right: 0,
          textAlign: "center",
          fontFamily, fontSize: 40, color: C.ts,
          transform: "translateY(-50%)",
        }}>
          ({p.review_count.toLocaleString("en-US")} reviews)
        </div>

        {/* Top Rated Creator badge — center at canvas y=1320 */}
        <div style={{
          position: "absolute", top: 1046, left: 0, right: 0,
          display: "flex", justifyContent: "center",
          transform: `translateY(-50%) scale(${badgeScale})`,
        }}>
          <div style={{
            display: "inline-flex",
            background: "#FFF8E1", color: "#E65100",
            borderRadius: 60, padding: "20px 56px",
            fontSize: 36, fontFamily, fontWeight: 600,
          }}>
            ⭐ Top Rated Creator
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Confetti (Scene 6) ───────────────────────────────────────────────────────
const CONFETTI_DATA = [
  { x: 8,  color: "#4285F4", size: 20, delay: 0, rot: 0   },
  { x: 17, color: "#EA4335", size: 16, delay: 2, rot: 45  },
  { x: 26, color: "#FBBC04", size: 20, delay: 1, rot: 90  },
  { x: 35, color: "#34A853", size: 18, delay: 4, rot: 135 },
  { x: 46, color: "#4285F4", size: 22, delay: 0, rot: 20  },
  { x: 56, color: "#EA4335", size: 16, delay: 3, rot: 60  },
  { x: 66, color: "#FBBC04", size: 20, delay: 2, rot: 160 },
  { x: 75, color: "#34A853", size: 18, delay: 5, rot: 200 },
  { x: 84, color: "#4285F4", size: 22, delay: 1, rot: 240 },
  { x: 92, color: "#EA4335", size: 16, delay: 3, rot: 280 },
  { x: 22, color: "#FBBC04", size: 18, delay: 6, rot: 320 },
  { x: 41, color: "#34A853", size: 20, delay: 4, rot: 15  },
  { x: 61, color: "#4285F4", size: 16, delay: 2, rot: 75  },
  { x: 79, color: "#EA4335", size: 22, delay: 7, rot: 110 },
  { x: 88, color: "#FBBC04", size: 18, delay: 0, rot: 185 },
];

const ConfettiLayer: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
    {CONFETTI_DATA.map((pt, i) => {
      const start = 840 + pt.delay;
      const t = Math.max(0, Math.min(1, (frame - start) / 30));
      const y = 180 + t * t * 700;
      const op = interpolate(frame, [start, start + 22, start + 30], [1, 1, 0], EX);
      const rot = pt.rot + frame * 6;
      return (
        <div key={i} style={{
          position: "absolute",
          left: `${pt.x}%`, top: y,
          width: pt.size, height: pt.size,
          background: pt.color,
          borderRadius: pt.size / 4,
          opacity: op,
          transform: `rotate(${rot}deg)`,
        }} />
      );
    })}
  </div>
);

// ─── Scene 6 — Punchline (frames 810–990) ────────────────────────────────────
const Scene6: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const cardScale   = spring({ frame: frame - 812, fps: 30, config: { damping: 12, stiffness: 95 } });
  const cardOpacity = lerp(frame, 810, 826);

  const labelOpacity    = lerp(frame, 816, 828);
  const headlineOpacity = lerp(frame, 820, 836);
  const headlineY       = lerp(frame, 820, 836, 64, 0);
  const sublineOpacity  = lerp(frame, 828, 840);
  const dividerScale    = spring({ frame: frame - 832, fps: 30, config: { damping: 14, stiffness: 100 } });
  const profileOpacity  = lerp(frame, 836, 848);
  const profileY        = lerp(frame, 836, 848, 16, 0);
  const ctaScale        = spring({ frame: frame - 848, fps: 30, config: { damping: 14, stiffness: 100 } });

  return (
    <div style={{
      position: "absolute", top: H * 6, left: 0,
      width: W, height: H, background: C.bgGray,
      display: "flex", flexDirection: "column",
      alignItems: "center",
      paddingTop: CHROME_H + 150,
      paddingBottom: 40,
      paddingLeft: 36,
      paddingRight: 36,
      boxSizing: "border-box",
    }}>
      {/* Chrome spacer — sits above card */}
      <div style={{ height: CHROME_H, position: "absolute", top: 0, left: 0, right: 0 }} />

      {/* Main achievement card */}
      <div style={{
        width: "100%",
        height: 1300,
        flexShrink: 0,
        background: C.bg,
        borderRadius: 32,
        boxShadow: "0 8px 48px rgba(66,133,244,0.18), 0 2px 8px rgba(0,0,0,0.08)",
        border: "2px solid rgba(66,133,244,0.15)",
        padding: "60px 48px",
        position: "relative", overflow: "hidden",
        opacity: cardOpacity,
        transform: `scale(${cardScale})`,
        boxSizing: "border-box",
        display: "flex", flexDirection: "column", alignItems: "center",
      }}>
        <ConfettiLayer frame={frame} />

        <div style={{
          position: "relative", zIndex: 1,
          display: "flex", flexDirection: "column", alignItems: "center",
          width: "100%",
        }}>
          {/* Topmate logo */}
          <Img src={staticFile("topmate-dark.svg")} style={{ width: 180, height: 180, objectFit: "contain" }} />

          {/* "Google Search Confirms" label */}
          <div style={{
            fontFamily, fontSize: 36, letterSpacing: 3.5,
            textTransform: "uppercase" as const, color: C.ts,
            marginTop: 30, opacity: labelOpacity,
          }}>Google Search Confirms</div>

          {/* "Top 0.1%" headline */}
          <div style={{
            marginTop: 8,
            opacity: headlineOpacity,
            transform: `translateY(${headlineY}px)`,
            textAlign: "center",
          }}>
            <span style={{ fontFamily, fontSize: 160, fontWeight: 900, color: C.tp, letterSpacing: -4, lineHeight: 1 }}>
              Top{" "}
            </span>
            <span style={{ fontFamily, fontSize: 160, fontWeight: 900, color: C.blue, letterSpacing: -4, lineHeight: 1 }}>
              {p.top_pct}
            </span>
          </div>

          {/* "of Topmate Creators" subtitle */}
          <div style={{
            fontFamily, fontSize: 52, color: C.ts,
            textAlign: "center", marginTop: 12,
            opacity: sublineOpacity,
          }}>of Topmate Creators</div>

          {/* Trophy divider */}
          <div style={{
            display: "flex", alignItems: "center", gap: 20,
            margin: "52px 0", width: "100%",
            transform: `scale(${dividerScale})`,
          }}>
            <div style={{ flex: 1, height: 1, background: C.border }} />
            <span style={{ fontSize: 80 }}>🏆</span>
            <div style={{ flex: 1, height: 1, background: C.border }} />
          </div>

          {/* Profile */}
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
            opacity: profileOpacity, transform: `translateY(${profileY}px)`,
            width: "100%",
          }}>
            <Img src={p.profile_pic_url} style={{
              width: 200, height: 200, borderRadius: "50%",
              border: `2px solid ${C.border}`, objectFit: "cover",
            }} />
            <AutoFitText
              maxWidth={800}
              baseFontSize={72}
              style={{ fontFamily, fontWeight: 800, color: C.tp, textAlign: "center" }}
            >
              {p.user_name}
            </AutoFitText>
            <AutoFitText
              maxWidth={800}
              baseFontSize={40}
              style={{ fontFamily, color: C.ts, textAlign: "center" }}
            >
              {p.designation}
            </AutoFitText>
            <div style={{
              background: "#E8F0FE", color: C.blue,
              borderRadius: 50, padding: "15px 40px",
              fontSize: 36, fontFamily, fontWeight: 500,
            }}>{CURRENT_MONTH} {CURRENT_YEAR}</div>
          </div>
        </div>
      </div>

      {/* URL pill */}
      <div style={{
        width: "100%", background: C.bg,
        borderRadius: 20, padding: "24px 40px",
        marginTop: 24,
        display: "flex", alignItems: "center",
        boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
        transform: `scale(${ctaScale})`,
        boxSizing: "border-box",
        flexShrink: 0,
      }}>
        <AutoFitText
          maxWidth={700}
          baseFontSize={44}
          style={{ fontFamily, fontWeight: 600, color: C.tp }}
        >
          {p.topmate_link}
        </AutoFitText>
        <span style={{ fontFamily, fontSize: 36, color: C.blue, marginLeft: "auto" }}>Book ↗</span>
      </div>
    </div>
  );
};

// ─── Default props ────────────────────────────────────────────────────────────
export const defaultPropsV2: RecapProps = {
  user_name: "Anjali Dutta",
  designation: "Career & Leadership Coach",
  profile_pic_url: "https://i.pravatar.cc/400?img=47",
  topmate_link: "topmate.io/anjali_dutta10",
  total_sessions: 128,
  month_sessions: 47,
  pct_lastmonth: 34,
  rating: 4.9,
  review_count: 86,
  top_pct: "0.1%",
  profile_views: 2847,
  most_viewed_service: {
    name: "1:1 Career Strategy Session",
    duration: "60 mins",
    price: "₹1,500",
  },
  pct_jan: 55,
  pct_feb: 68,
  pct_mar: 72,
  pct_apr: 100,
  user_bio: "Helping mid-career professionals navigate big career pivots since 2019.",
};

// ─── Root ─────────────────────────────────────────────────────────────────────
export const MonthRecapVertical2: React.FC<RecapProps> = (props) => {
  const frame = useCurrentFrame();
  const scrollY = getScrollY(frame);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{
        position: "absolute", top: 0, left: 0,
        width: W, height: H, overflow: "hidden",
      }}>
        <div style={{
          position: "relative",
          height: H * 7,
          transform: `translateY(${-scrollY}px)`,
          willChange: "transform",
        }}>
          <Scene1  frame={frame} p={props} />
          <Scene2  frame={frame} p={props} />
          <Scene3  frame={frame} p={props} />
          <Scene4  frame={frame} p={props} />
          <Scene4b frame={frame} p={props} />
          <Scene5  frame={frame} p={props} />
          <Scene6  frame={frame} p={props} />
        </div>
      </div>

      <MobileChrome frame={frame} />
    </AbsoluteFill>
  );
};

