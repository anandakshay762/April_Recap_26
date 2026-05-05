import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  staticFile,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { RecapProps } from "../schema";
import { AutoFitText } from "../components/AutoFitText";

const { fontFamily } = loadFont("normal", { weights: ["400", "500", "700", "800"] });

// ─── Dimensions ───────────────────────────────────────────────────────────────
const W = 1080;
const H = 1920;
const CHROME_H = 174;

// ─── Colors ───────────────────────────────────────────────────────────────────
const C = {
  tp: "#202124", ts: "#5F6368",
  blue: "#1A0DAB", tabBlue: "#1A73E8",
  green: "#34A853",
  border: "#DFE1E5", hairline: "#DADCE0",
  bg: "#FFFFFF", bgGray: "#F8F9FA", bgChrome: "#F1F3F4",
  cardPurple: "#E8EFFE",
} as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const EX = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const lerp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], EX);
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const easeOutBack = (t: number) => {
  const tc = Math.min(1, Math.max(0, t));
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(tc - 1, 3) + c1 * Math.pow(tc - 1, 2);
};
const countUp = (frame: number, start: number, target: number, dur = 60) =>
  easeOut(Math.min(1, Math.max(0, (frame - start) / dur))) * target;

// ─── 8 scenes × 1920px ───────────────────────────────────────────────────────
// Scene0:         Search header + profile photo   top=0
// SceneBento:     Bookings + Rating row, Overview  top=H
// ChapterDivider: April Month Recap               top=H*2
// SceneBento2:    Profile Views + Top Service     top=H*3
// Scene3:         News tiles                      top=H*4
// Scene4:         Quick Facts                     top=H*5
// Scene5:         Punchline                       top=H*6
// Scene6:         Final card                      top=H*7
//
//    0–180  hold scene 0
//  180–210  → bento
//  210–600  hold bento     (390 frames)
//  600–630  → chapter
//  630–780  hold chapter   (150 frames)
//  780–810  → bento2
//  810–960  hold bento2    (150 frames)
//  960–990  → news
//  990–1065 hold news      (75 frames)
// 1065–1095 → QF
// 1095–1185 hold QF        (90 frames)
// 1185–1215 → punchline
// 1215–1455 hold punchline (240 frames)
// 1455–1485 → final
// 1485–1560 hold final     (75 frames)
const SF = [0, 180, 210, 600, 630, 780, 810, 960, 990, 1065, 1095, 1185, 1215, 1455, 1485, 1560];
// SY stop = -(scene.top - 26) so Pills land at y=200 (chrome 174 + 26px gap)
const SY = [0, 0, -1894, -1894, -3814, -3814, -5734, -5734, -7654, -7654, -9574, -9574, -11494, -11494, -13414, -13414];

const getScrollY = (f: number) => interpolate(f, SF, SY, EX);

const E = { s0: 0, bento: 210, chap: 630, bento2: 810, s5: 960, s6: 1065, s7: 1185, s8: 1455 };

// ─── Icons ────────────────────────────────────────────────────────────────────
const SignalIcon = () => (
  <svg viewBox="0 0 20 16" width={26} height={22}>
    <rect x={0}  y={11} width={4} height={5}  rx={1} fill={C.tp}/>
    <rect x={5}  y={8}  width={4} height={8}  rx={1} fill={C.tp}/>
    <rect x={10} y={4}  width={4} height={12} rx={1} fill={C.tp}/>
    <rect x={15} y={0}  width={4} height={16} rx={1} fill={C.tp}/>
  </svg>
);
const WifiIcon = () => (
  <svg viewBox="0 0 24 24" width={26} height={26}>
    <path fill="none" stroke={C.tp} strokeWidth={2} strokeLinecap="round" d="M1.5 8.5C5.5 4.5 10.5 3 12 3s6.5 1.5 10.5 5.5"/>
    <path fill="none" stroke={C.tp} strokeWidth={2} strokeLinecap="round" d="M4.5 11.5C7 9 10 8 12 8s5 1 7.5 3.5"/>
    <path fill="none" stroke={C.tp} strokeWidth={2} strokeLinecap="round" d="M7.5 14.5C9 13 10.5 12.5 12 12.5s3 .5 4.5 2"/>
    <circle cx={12} cy={18} r={1.5} fill={C.tp}/>
  </svg>
);
const BatteryIcon = () => (
  <svg viewBox="0 0 28 14" width={34} height={18}>
    <rect x={0}    y={1}   width={24} height={12} rx={2} fill="none" stroke={C.tp} strokeWidth={1.5}/>
    <rect x={24.5} y={4}   width={3}  height={6}  rx={1} fill={C.tp}/>
    <rect x={1.5}  y={2.5} width={6}  height={9}  rx={1} fill={C.tp}/>
  </svg>
);
const SearchIcon = ({ size = 36, color = C.ts }: { size?: number; color?: string }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill={color} d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
  </svg>
);
const MicIcon = ({ size = 36 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill={C.tabBlue} d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.87 6.43 6.5 6.93V21h1v-3.07C16.13 17.43 19 14.53 19 11h-2z"/>
  </svg>
);
const DotsIcon = ({ size = 36 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <circle cx={12} cy={5}  r={2} fill={C.ts}/>
    <circle cx={12} cy={12} r={2} fill={C.ts}/>
    <circle cx={12} cy={19} r={2} fill={C.ts}/>
  </svg>
);
const ChevUpIcon = () => (
  <svg viewBox="0 0 24 24" width={32} height={32}>
    <path fill={C.ts} d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/>
  </svg>
);
const ChevDownIcon = () => (
  <svg viewBox="0 0 24 24" width={32} height={32}>
    <path fill={C.ts} d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
  </svg>
);
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" width={32} height={32}>
    <path fill={C.ts} d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
  </svg>
);

// ─── Browser chrome (fixed overlay) ──────────────────────────────────────────
const BrowserChrome: React.FC<{ frame: number; userName: string }> = ({ frame, userName }) => {
  const query = userName.toLowerCase().replace(/\s+/g, "+");
  const loadPct = lerp(frame, 0, 90, 0, 100);
  const loadOp  = lerp(frame, 80, 100, 1, 0);
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: W, zIndex: 100, background: C.bg }}>
      <div style={{ height: 60, background: "#F0EEFB", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 36px" }}>
        <span style={{ fontFamily, fontSize: 30, fontWeight: 700, color: C.tp }}>9:41</span>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <SignalIcon/><WifiIcon/><BatteryIcon/>
        </div>
      </div>
      <div style={{ height: 110, background: C.bgChrome, display: "flex", alignItems: "center", padding: "0 20px", gap: 12 }}>
        <svg viewBox="0 0 24 24" width={38} height={38}><path fill={C.ts} d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
        <div style={{ flex: 1, height: 66, background: C.bg, borderRadius: 33, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", padding: "0 22px", gap: 10, overflow: "hidden" }}>
          <svg viewBox="0 0 24 24" width={24} height={24}><path fill={C.ts} d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
          <span style={{ fontFamily, fontSize: 22, color: C.ts, flex: 1 }}>google.com/search?q={query}</span>
        </div>
        <div style={{ width: 46, height: 46, borderRadius: 8, border: `2px solid ${C.ts}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontSize: 22, fontWeight: 700, color: C.ts }}>50</div>
        <DotsIcon size={34}/>
      </div>
      <div style={{ height: 4, background: C.bgChrome, opacity: loadOp }}>
        <div style={{ height: 4, width: `${loadPct}%`, background: C.tabBlue }}/>
      </div>
    </div>
  );
};

// ─── Sticky category pills ────────────────────────────────────────────────────
const Pills: React.FC = () => (
  <div style={{ height: 90, background: C.bg, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", padding: "0 32px", gap: 20, flexShrink: 0 }}>
    {([{ l: "Overview", s: true }, { l: "Sessions", s: false }, { l: "Reviews", s: false }] as const).map(({ l, s }) => (
      <div key={l} style={{ height: 72, padding: "0 34px", borderRadius: 36, background: s ? "#E8F0FE" : C.bgChrome, border: s ? `1.5px solid ${C.tabBlue}` : `1px solid ${C.border}`, display: "flex", alignItems: "center", fontFamily, fontSize: 36, fontWeight: s ? 700 : 400, color: s ? C.tabBlue : C.tp }}>{l}</div>
    ))}
  </div>
);

// ─── Scene 0 — Search Header ──────────────────────────────────────────────────
const Scene0: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const query    = p.user_name.toLowerCase();
  const initials = p.user_name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const chars    = Math.floor(interpolate(frame, [15, 75], [0, query.length], EX));
  const cursor   = chars < query.length && Math.floor(frame / 12) % 2 === 0;

  const oLogo  = lerp(frame,  0, 20);
  const oBar   = lerp(frame,  8, 26);
  const oTabs  = lerp(frame, 14, 30);
  const oName  = lerp(frame, 20, 40);
  const oPills = lerp(frame, 30, 50);
  const oLinks = lerp(frame, 78, 95);
  const oPhoto = lerp(frame, 81, 99);

  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: W, height: H, background: C.bg, display: "flex", flexDirection: "column" }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }}/>
      <div style={{ height: 100, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", padding: "0 36px", opacity: oLogo }}>
        <div style={{ position: "absolute", left: 36, width: 72, height: 72, borderRadius: "50%", background: C.bgGray, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg viewBox="0 0 24 24" width={38} height={38}><path fill={C.ts} d="M19.8 18.4L14 10.67V6h1c.55 0 1-.45 1-1s-.45-1-1-1H9c-.55 0-1 .45-1 1s.45 1 1 1h1v4.67L4.2 18.4C3.71 19.06 4.18 20 5 20h14c.82 0 1.29-.94.8-1.6z"/></svg>
        </div>
        <Img src={staticFile("Google_2015_logo.svg")} style={{ width: 300, height: "auto" }}/>
        <div style={{ position: "absolute", right: 36, width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg,#4285F4,#EA4335)", border: "3px solid #FBBC04", display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontSize: 28, fontWeight: 700, color: "#fff" }}>{initials}</div>
      </div>
      <div style={{ height: 16 }}/>
      <div style={{ margin: "0 60px", height: 110, background: C.bg, border: `1.5px solid ${C.border}`, borderRadius: 55, display: "flex", alignItems: "center", padding: "0 36px", gap: 18, boxShadow: "0 2px 8px rgba(32,33,36,0.22)", opacity: oBar }}>
        <SearchIcon size={44}/>
        <div style={{ flex: 1, display: "flex", alignItems: "center", overflow: "hidden" }}>
          <span style={{ fontFamily, fontSize: 52, fontWeight: 400, color: C.tp }}>{query.slice(0, chars)}</span>
          {cursor && <div style={{ width: 3, height: 58, background: C.tp, marginLeft: 3, flexShrink: 0 }}/>}
        </div>
        {chars > 0 && <span style={{ fontFamily, fontSize: 40, color: C.ts, flexShrink: 0 }}>✕</span>}
        <div style={{ width: 1, height: 50, background: C.border, flexShrink: 0 }}/>
        <MicIcon size={42}/>
      </div>
      <div style={{ height: 30 }}/>
      <div style={{ height: 88, display: "flex", alignItems: "flex-end", padding: "0 60px", opacity: oTabs }}>
        {(["AI Mode", "All", "Images", "News", "Videos", "Shorts"] as const).map(tab => {
          const sel = tab === "All";
          return (
            <div key={tab} style={{ paddingBottom: 14, paddingRight: 55, flexShrink: 0, borderBottom: sel ? `4px solid ${C.tp}` : "4px solid transparent", boxSizing: "border-box" as const }}>
              <span style={{ fontFamily, fontSize: 42, fontWeight: sel ? 700 : 400, color: sel ? C.tp : C.ts }}>{tab}</span>
            </div>
          );
        })}
      </div>
      <div style={{ height: 1, background: C.hairline }}/>
      <div style={{ height: 40 }}/>
      <div style={{ padding: "0 60px", opacity: oName }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <AutoFitText maxWidth={820} baseFontSize={92} style={{ fontFamily, fontWeight: 700, color: C.tp, lineHeight: 1.05 }}>{p.user_name}</AutoFitText>
          <div style={{ display: "flex", gap: 14, marginLeft: 16, marginTop: 8, flexShrink: 0 }}>
            <div style={{ width: 72, height: 72, borderRadius: "50%", border: `1.5px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}><DotsIcon/></div>
            <div style={{ width: 72, height: 72, borderRadius: "50%", border: `1.5px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}><ShareIcon/></div>
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <AutoFitText maxWidth={820} baseFontSize={46} style={{ fontFamily, fontWeight: 400, color: C.ts }}>{p.designation}</AutoFitText>
        </div>
        <div style={{ display: "flex", gap: 22, marginTop: 36, opacity: oPills }}>
          {([{ l: "Overview", s: true }, { l: "Sessions", s: false }, { l: "Reviews", s: false }] as const).map(({ l, s }) => (
            <div key={l} style={{ height: 78, padding: "0 38px", borderRadius: 39, background: s ? "#E8F0FE" : C.bgChrome, border: s ? `1.5px solid ${C.tabBlue}` : `1px solid ${C.border}`, display: "flex", alignItems: "center", fontFamily, fontSize: 38, fontWeight: s ? 700 : 400, color: s ? C.tabBlue : C.tp }}>{l}</div>
          ))}
        </div>
      </div>
      <div style={{ height: 1, background: C.hairline, margin: "10px 0 0" }}/>
      <div style={{ padding: "0 60px" }}>
        <div style={{ paddingTop: 24, fontFamily, fontSize: 32, color: C.ts, lineHeight: 1.4, opacity: oLinks }}>
          About 8,47,000 results (0.38 seconds)
        </div>
        <div style={{ height: 40 }}/>
        <div style={{ opacity: oPhoto }}>
          <div style={{ width: 880, margin: "0 auto", position: "relative", borderRadius: 32, overflow: "hidden" }}>
            <Img
              src={p.profile_pic_url}
              style={{ width: 880, height: 880, objectFit: "cover", objectPosition: "center top", display: "block" }}
            />
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 160, background: "linear-gradient(to top, rgba(0,0,0,0.55), transparent)" }}/>
            <div style={{ position: "absolute", bottom: 22, left: 22, fontFamily, fontSize: 28, color: "#fff" }}>
              Source: Topmate.io
            </div>
          </div>
          <div style={{ height: 30 }}/>
          <div style={{ width: 880, margin: "0 auto", fontFamily, fontSize: 28, color: C.ts }}>
            Image · Topmate.io{" "}<span style={{ color: C.blue }}>›</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Bento cards ──────────────────────────────────────────────────────────────

const BentoCard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{
    background: C.cardPurple,
    borderRadius: 24,
    padding: 56,
    minHeight: 480,
    boxSizing: "border-box" as const,
    ...style,
  }}>
    {children}
  </div>
);

const OverviewCard: React.FC<{ p: RecapProps; animOp: number; animY: number }> = ({ p, animOp, animY }) => {
  const body = `${p.user_name}, professionally known on Topmate as a ${p.designation}, has helped ${p.total_sessions}+ professionals navigate career pivots in 2026. Featured creator on Topmate.`;
  return (
    <BentoCard style={{ opacity: animOp, transform: `translateY(${animY}px)` }}>
      <div style={{ fontFamily, fontSize: 40, fontWeight: 400, color: C.tp }}>Overview</div>
      <div style={{ height: 24 }}/>
      <div style={{ fontFamily, fontSize: 42, fontWeight: 400, color: "#3C4043", lineHeight: 1.6 }}>
        {body}{" "}
        <span style={{ color: C.blue, fontWeight: 500 }}>Wikipedia &gt;</span>
      </div>
    </BentoCard>
  );
};

// Change 1: label "Bookings"; Change 2: badge timing E.bento+50
const BookingsCard: React.FC<{ frame: number; p: RecapProps; animOp: number; animY: number }> = ({ frame, p, animOp, animY }) => {
  const count = Math.round(countUp(frame, E.bento + 24, p.month_sessions, 48));
  const sign  = p.pct_lastmonth >= 0 ? "+" : "";

  const badgeT  = Math.min(1, Math.max(0, (frame - (E.bento + 50)) / 20));
  const badgeOp = frame >= E.bento + 50 ? 1 : 0;
  const badgeScale = frame < E.bento + 50
    ? 1
    : badgeT < 0.5
      ? 0.8 + (badgeT / 0.5) * 0.25
      : 1.05 - ((badgeT - 0.5) / 0.5) * 0.05;

  return (
    <BentoCard style={{ flex: 1, opacity: animOp, transform: `translateY(${animY}px)` }}>
      <div style={{ display: "flex", flexDirection: "column", minHeight: 368 }}>
        <div style={{ fontFamily, fontSize: 40, fontWeight: 400, color: C.tp }}>Bookings</div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily, fontSize: 144, fontWeight: 700, color: C.tp, lineHeight: 1, fontFeatureSettings: "'tnum'" }}>
            {count}
          </div>
        </div>
        <div style={{ fontFamily, fontSize: 32, fontWeight: 400, color: C.green, opacity: badgeOp, transform: `scale(${badgeScale})`, transformOrigin: "left center" }}>
          {`${sign}${p.pct_lastmonth}% vs last month`}
        </div>
      </div>
    </BentoCard>
  );
};

// Change 2: count-up at E.bento+36
const RatingCard: React.FC<{ frame: number; p: RecapProps; animOp: number; animY: number }> = ({ frame, p, animOp, animY }) => {
  const rVal = countUp(frame, E.bento + 36, p.rating, 48);

  const chevT  = Math.min(1, Math.max(0, (frame - (E.bento + 60)) / 30));
  const chevScale = 1 + 0.15 * Math.sin(chevT * Math.PI);

  return (
    <BentoCard style={{ flex: 1, opacity: animOp, transform: `translateY(${animY}px)` }}>
      <div style={{ display: "flex", flexDirection: "column", minHeight: 368 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily, fontSize: 40, fontWeight: 400, color: C.tp }}>Rating</div>
          <div style={{ transform: `scale(${chevScale})`, transformOrigin: "center center" }}>
            <ChevDownIcon/>
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <div style={{ fontFamily, fontSize: 144, fontWeight: 700, color: C.tp, lineHeight: 1, fontFeatureSettings: "'tnum'" }}>
              {rVal.toFixed(1)}
            </div>
            <div style={{ fontFamily, fontSize: 56, fontWeight: 400, color: C.ts, paddingBottom: 12 }}>/5</div>
          </div>
        </div>
        <div style={{ fontFamily, fontSize: 32, fontWeight: 400, color: C.ts }}>
          {p.review_count.toLocaleString("en-IN")} reviews
        </div>
      </div>
    </BentoCard>
  );
};

// Change 2: Bookings+Rating row first (stagger 0/+6), Overview below (+12)
const BentoCardGroup: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const bkF  = Math.max(0, frame - E.bento);
  const bkOp = easeOut(Math.min(1, bkF / 12));
  const bkY  = (1 - bkOp) * 40;

  const rfF  = Math.max(0, frame - (E.bento + 6));
  const rfOp = easeOut(Math.min(1, rfF / 12));
  const rfY  = (1 - rfOp) * 40;

  const ovF  = Math.max(0, frame - (E.bento + 12));
  const ovOp = easeOut(Math.min(1, ovF / 12));
  const ovY  = (1 - ovOp) * 40;

  return (
    <div style={{ padding: "0 60px", display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", gap: 24 }}>
        <BookingsCard frame={frame} p={p} animOp={bkOp} animY={bkY}/>
        <RatingCard   frame={frame} p={p} animOp={rfOp} animY={rfY}/>
      </div>
      <OverviewCard p={p} animOp={ovOp} animY={ovY}/>
    </div>
  );
};

const SceneBento: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => (
  <div style={{ position: "absolute", top: H, left: 0, width: W, height: H, background: C.bg, display: "flex", flexDirection: "column" }}>
    <div style={{ height: CHROME_H, flexShrink: 0 }}/>
    <Pills/>
    <div style={{ height: 24 }}/>
    <BentoCardGroup frame={frame} p={p}/>
  </div>
);

// ─── Chapter Divider — top=H*2 ────────────────────────────────────────────────

const FlowerSVG: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg viewBox="0 0 60 60" width={size} height={size}>
    <circle cx={30} cy={10} r={9} fill={color} opacity={0.8}/>
    <circle cx={50} cy={20} r={9} fill={color} opacity={0.8}/>
    <circle cx={50} cy={40} r={9} fill={color} opacity={0.8}/>
    <circle cx={30} cy={50} r={9} fill={color} opacity={0.8}/>
    <circle cx={10} cy={40} r={9} fill={color} opacity={0.8}/>
    <circle cx={10} cy={20} r={9} fill={color} opacity={0.8}/>
    <circle cx={30} cy={30} r={11} fill={color}/>
  </svg>
);

const FLORALS = [
  { x: 80,  y: 200,  size: 60, phase: 0.00, color: "#C4B5FD" },
  { x: 960, y: 240,  size: 50, phase: 0.30, color: "#FCA5A5" },
  { x: 140, y: 700,  size: 70, phase: 0.60, color: "#86EFAC" },
  { x: 900, y: 680,  size: 55, phase: 0.90, color: "#FDE68A" },
  { x: 60,  y: 1100, size: 45, phase: 0.15, color: "#93C5FD" },
  { x: 990, y: 1140, size: 65, phase: 0.45, color: "#F9A8D4" },
  { x: 160, y: 1500, size: 52, phase: 0.75, color: "#C4B5FD" },
  { x: 940, y: 1460, size: 48, phase: 0.10, color: "#86EFAC" },
  { x: 500, y: 160,  size: 40, phase: 0.50, color: "#FCA5A5" },
  { x: 500, y: 1700, size: 44, phase: 0.80, color: "#FDE68A" },
  { x: 280, y: 380,  size: 36, phase: 0.35, color: "#93C5FD" },
  { x: 780, y: 420,  size: 38, phase: 0.65, color: "#F9A8D4" },
];

const ChapterDivider: React.FC<{ frame: number }> = ({ frame }) => {
  const ef = E.chap;
  const titleOp = lerp(frame, ef, ef + 20);
  const titleY  = lerp(frame, ef, ef + 20, 40, 0);
  const yearT   = Math.min(1, Math.max(0, (frame - (ef + 10)) / 25));
  const yearScale = easeOutBack(yearT);
  const yearOp  = Math.min(1, Math.max(0, (frame - (ef + 10)) / 20));

  return (
    <div style={{ position: "absolute", top: H * 2, left: 0, width: W, height: H, background: "linear-gradient(160deg,#F8F0FF 0%,#EEF6FF 50%,#F0FFF4 100%)" }}>
      {FLORALS.map((f, i) => {
        const floatY = 10 * Math.sin((frame / 120) * 2 * Math.PI + f.phase * 2 * Math.PI);
        const op = lerp(frame, ef + i * 2, ef + i * 2 + 15);
        return (
          <div key={i} style={{ position: "absolute", left: f.x - f.size / 2, top: f.y + floatY, opacity: op }}>
            <FlowerSVG size={f.size} color={f.color}/>
          </div>
        );
      })}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ opacity: titleOp, transform: `translateY(${titleY}px)`, fontFamily, fontSize: 88, fontWeight: 700, color: C.tp, textAlign: "center" }}>
          April Month Recap
        </div>
        <div style={{
          opacity: yearOp,
          transform: `scale(${yearScale})`,
          fontFamily,
          fontSize: 240,
          fontWeight: 800,
          lineHeight: 0.9,
          background: "linear-gradient(135deg,#7C3AED,#2563EB,#06B6D4)",
          WebkitBackgroundClip: "text" as const,
          WebkitTextFillColor: "transparent" as const,
          letterSpacing: -8,
        }}>
          &apos;26
        </div>
      </div>
    </div>
  );
};

// ─── Second bento — top=H*3 ───────────────────────────────────────────────────

const ProfileViewsCard: React.FC<{ frame: number; p: RecapProps; animOp: number; animY: number }> = ({ frame, p, animOp, animY }) => {
  const count = Math.round(countUp(frame, E.bento2 + 24, p.profile_views, 48));
  return (
    <BentoCard style={{ flex: 1, opacity: animOp, transform: `translateY(${animY}px)` }}>
      <div style={{ display: "flex", flexDirection: "column", minHeight: 368 }}>
        <div style={{ fontFamily, fontSize: 40, fontWeight: 400, color: C.tp }}>Profile Views</div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily, fontSize: 120, fontWeight: 700, color: C.tp, lineHeight: 1, fontFeatureSettings: "'tnum'" }}>
            {count.toLocaleString("en-IN")}
          </div>
        </div>
        <div style={{ fontFamily, fontSize: 32, fontWeight: 400, color: C.ts }}>this month</div>
      </div>
    </BentoCard>
  );
};

const TopServiceCard: React.FC<{ p: RecapProps; animOp: number; animY: number }> = ({ p, animOp, animY }) => {
  const sublabel = `${p.most_viewed_service.price} · ${p.most_viewed_service.duration}`;
  return (
    <BentoCard style={{ flex: 1, opacity: animOp, transform: `translateY(${animY}px)` }}>
      <div style={{ display: "flex", flexDirection: "column", minHeight: 368 }}>
        <div style={{ fontFamily, fontSize: 40, fontWeight: 400, color: C.tp }}>Top Service</div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily, fontSize: 56, fontWeight: 700, color: C.tp, lineHeight: 1.3, textAlign: "center" }}>
            {p.most_viewed_service.name}
          </div>
        </div>
        <div style={{ fontFamily, fontSize: 32, fontWeight: 400, color: C.ts }}>{sublabel}</div>
      </div>
    </BentoCard>
  );
};

const SceneBento2: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const pvF  = Math.max(0, frame - E.bento2);
  const pvOp = easeOut(Math.min(1, pvF / 12));
  const pvY  = (1 - pvOp) * 40;

  const tsF  = Math.max(0, frame - (E.bento2 + 6));
  const tsOp = easeOut(Math.min(1, tsF / 12));
  const tsY  = (1 - tsOp) * 40;

  return (
    <div style={{ position: "absolute", top: H * 3, left: 0, width: W, height: H, background: C.bg, display: "flex", flexDirection: "column" }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }}/>
      <Pills/>
      <div style={{ height: 24 }}/>
      <div style={{ padding: "0 60px", display: "flex", gap: 24 }}>
        <ProfileViewsCard frame={frame} p={p} animOp={pvOp} animY={pvY}/>
        <TopServiceCard p={p} animOp={tsOp} animY={tsY}/>
      </div>
    </div>
  );
};

// ─── Scene 3 — News tiles — top=H*4 ──────────────────────────────────────────
const Scene3: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const ef = E.s5;
  const t1Op = lerp(frame, ef,      ef + 22);
  const t1Y  = lerp(frame, ef,      ef + 22, 30, 0);
  const t2Op = lerp(frame, ef + 10, ef + 32);
  const t2Y  = lerp(frame, ef + 10, ef + 32, 30, 0);

  type T = { op: number; ty: number; grad: string; sc: string; src: string; hl: string; ago: string };
  const Tile: React.FC<T> = ({ op, ty, grad, sc, src, hl, ago }) => (
    <div style={{ flex: 1, background: "#EEF2FE", borderRadius: 20, overflow: "hidden", opacity: op, transform: `translateY(${ty}px)` }}>
      <div style={{ height: 360, background: grad, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 40%,rgba(255,255,255,0.15) 0%,transparent 60%)" }}/>
        <div style={{ position: "absolute", bottom: 14, left: 14, background: "rgba(0,0,0,0.4)", borderRadius: 20, padding: "6px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: sc, display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontSize: 16, fontWeight: 800, color: "#fff" }}>{src[0]}</div>
          <span style={{ fontFamily, fontSize: 22, color: "#fff" }}>{src}</span>
        </div>
      </div>
      <div style={{ padding: "24px 26px 30px" }}>
        <div style={{ fontFamily, fontSize: 26, color: C.ts, marginBottom: 14 }}>{ago}</div>
        <AutoFitText maxWidth={440} baseFontSize={34} maxHeight={150} style={{ fontFamily, fontWeight: 700, color: C.tp, lineHeight: 1.35 }}>{hl}</AutoFitText>
      </div>
    </div>
  );

  return (
    <div style={{ position: "absolute", top: H * 4, left: 0, width: W, height: H, background: C.bg, display: "flex", flexDirection: "column" }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }}/>
      <Pills/>
      <div style={{ flex: 1, display: "flex", alignItems: "flex-start", padding: "40px 30px 0" }}>
        <div style={{ display: "flex", gap: 20, width: "100%" }}>
          <Tile op={t1Op} ty={t1Y} grad="linear-gradient(160deg,#7C3AED 0%,#C026D3 55%,#EC4899 100%)" sc="#7C3AED" src="Topmate"
            hl={`${p.user_name} hits 100+ sessions, ranks among top India creators`} ago="1 hour ago"/>
          <Tile op={t2Op} ty={t2Y} grad="linear-gradient(160deg,#0A66C2 0%,#0284C7 55%,#06B6D4 100%)" sc="#0A66C2" src="LinkedIn"
            hl={`"Best career session I've had in years." — verified review`} ago="2 hours ago"/>
        </div>
      </div>
    </div>
  );
};

// ─── Scene 4 — Quick Facts — top=H*5 ─────────────────────────────────────────
const Scene4: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const ef = E.s6;
  const priceNum = parseInt(p.most_viewed_service.price.replace(/[^0-9]/g, ""), 10) || 0;
  const earned   = (priceNum * p.month_sessions).toLocaleString("en-IN");

  type Row = { label: string; plain?: string; link?: string; green?: string; gSuffix?: string; bold?: boolean };
  const rows: Row[] = [
    { label: "Joined Topmate",  plain: "January 2024" },
    { label: "Profile views",   plain: `${p.profile_views.toLocaleString("en-IN")} this month` },
    { label: "Top service",     link: p.most_viewed_service.name },
    { label: "Growth",          green: `+${p.pct_lastmonth}%`, gSuffix: " vs last month" },
    { label: "Best month",      plain: `April 2026 (₹${earned} earned)` },
    { label: "Status",          link: `Top ${p.top_pct} of Topmate Creators`, bold: true },
  ];

  return (
    <div style={{ position: "absolute", top: H * 5, left: 0, width: W, height: H, background: C.bgGray, display: "flex", flexDirection: "column" }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }}/>
      <Pills/>
      <div style={{ flex: 1, background: C.bg, padding: "24px 60px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 40 }}>
          <span style={{ fontFamily, fontSize: 64, fontWeight: 700, color: C.tp }}>Quick facts</span>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <DotsIcon size={40}/>
            <div style={{ width: 60, height: 60, borderRadius: "50%", background: C.bgGray, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}><ChevUpIcon/></div>
          </div>
        </div>
        {rows.map(({ label, plain, link, green, gSuffix, bold }, i) => {
          const op = lerp(frame, ef + i * 8, ef + i * 8 + 20);
          const x  = lerp(frame, ef + i * 8, ef + i * 8 + 20, -20, 0);
          return (
            <div key={label} style={{ marginBottom: i < rows.length - 1 ? 32 : 0, opacity: op, transform: `translateX(${x}px)` }}>
              <span style={{ fontFamily, fontSize: 44, fontWeight: 700, color: C.tp }}>{label}: </span>
              {plain  && <span style={{ fontFamily, fontSize: 44, fontWeight: 400, color: C.ts }}>{plain}</span>}
              {link   && <span style={{ fontFamily, fontSize: 44, fontWeight: bold ? 700 : 400, color: C.blue }}>{link}</span>}
              {green  && <><span style={{ fontFamily, fontSize: 44, fontWeight: 700, color: C.green }}>{green}</span>{gSuffix && <span style={{ fontFamily, fontSize: 44, fontWeight: 400, color: C.ts }}>{gSuffix}</span>}</>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── Certificate Badge ────────────────────────────────────────────────────────
const CertificateBadge: React.FC<{ frame: number; startFrame: number }> = ({ frame, startFrame }) => {
  const SVG_W = 320, SVG_H = 370;
  const CX = 160, CY = 160;
  const OUTER_R = 136, INNER_R = 110;
  const PETAL_ORBIT = 148, PETAL_R = 8;

  const badgeT    = Math.min(1, Math.max(0, (frame - startFrame) / 30));
  const badgeScale = easeOutBack(badgeT);
  const badgeOp   = badgeT > 0 ? 1 : 0;

  const shimStart = startFrame + 35;
  const shimT     = Math.min(1, Math.max(0, (frame - shimStart) / 60));
  const shimmerX  = shimT * 380 - 60;

  const petals = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    return { cx: CX + PETAL_ORBIT * Math.cos(angle), cy: CY + PETAL_ORBIT * Math.sin(angle) };
  });

  return (
    <div style={{ opacity: badgeOp, transform: `scale(${badgeScale})`, transformOrigin: "center center" }}>
      <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`}>
        <defs>
          <clipPath id="innerCircleClip">
            <circle cx={CX} cy={CY} r={INNER_R}/>
          </clipPath>
          <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C3AED"/>
            <stop offset="50%" stopColor="#2563EB"/>
            <stop offset="100%" stopColor="#06B6D4"/>
          </linearGradient>
          <linearGradient id="shimmerGrad" gradientUnits="userSpaceOnUse" x1={shimmerX - 60} y1="0" x2={shimmerX} y2="0">
            <stop offset="0%" stopColor="white" stopOpacity={0}/>
            <stop offset="50%" stopColor="white" stopOpacity={0.35}/>
            <stop offset="100%" stopColor="white" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <circle cx={CX} cy={CY} r={OUTER_R} fill="url(#badgeGrad)"/>
        {petals.map((pt, i) => (
          <circle key={i} cx={pt.cx} cy={pt.cy} r={PETAL_R} fill="url(#badgeGrad)"/>
        ))}
        <circle cx={CX} cy={CY} r={INNER_R} fill="url(#badgeGrad)"/>
        <text x={CX} y={CY - 10} textAnchor="middle" fontFamily={fontFamily} fontSize={40} fontWeight={800} fill="white">★</text>
        <text x={CX} y={CY + 36} textAnchor="middle" fontFamily={fontFamily} fontSize={22} fontWeight={700} fill="white" letterSpacing={2}>TOP CREATOR</text>
        <rect
          x={shimmerX - 60}
          y={CY - INNER_R}
          width={60}
          height={INNER_R * 2}
          fill="url(#shimmerGrad)"
          clipPath="url(#innerCircleClip)"
        />
        <polygon points="110,296 210,296 180,351 160,331 140,351" fill="url(#badgeGrad)"/>
        <polygon points="120,296 200,296 180,340 160,322 140,340" fill="#5B21B6" opacity={0.6}/>
      </svg>
    </div>
  );
};

// ─── Scene 5 — Punchline — top=H*6 ───────────────────────────────────────────
const Scene5: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const ef      = E.s7;
  const labelOp = lerp(frame, ef,      ef + 18);
  const bigOp   = lerp(frame, ef + 8,  ef + 28);
  const bigY    = lerp(frame, ef + 8,  ef + 28, 60, 0);
  const subOp   = lerp(frame, ef + 20, ef + 36);
  const divS    = spring({ frame: frame - (ef + 32), fps: 30, config: { damping: 14, stiffness: 100 } });
  const linkOp  = lerp(frame, ef + 50, ef + 65);

  return (
    <div style={{ position: "absolute", top: H * 6, left: 0, width: W, height: H, background: C.bg, display: "flex", flexDirection: "column" }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }}/>
      <Pills/>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "24px 60px" }}>
        <div style={{ alignSelf: "stretch", opacity: labelOp }}>
          <span style={{ fontFamily, fontSize: 36, letterSpacing: 3, textTransform: "uppercase" as const, color: C.ts }}>Quick facts · Status</span>
        </div>
        <div style={{ height: 60 }}/>
        <div style={{ textAlign: "center", opacity: bigOp, transform: `translateY(${bigY}px)` }}>
          <div style={{ fontFamily, fontSize: 200, fontWeight: 800, color: C.tp, lineHeight: 1, letterSpacing: -6 }}>
            Top
          </div>
          <div style={{ fontFamily, fontSize: 220, fontWeight: 800, color: C.tabBlue, lineHeight: 1, letterSpacing: -8, marginTop: -10 }}>
            {p.top_pct}
          </div>
        </div>
        <div style={{ height: 32 }}/>
        <div style={{ opacity: subOp }}>
          <span style={{ fontFamily, fontSize: 56, color: C.ts }}>of Topmate Creators</span>
        </div>
        <div style={{ height: 60 }}/>
        <CertificateBadge frame={frame} startFrame={E.s7 + 30}/>
        <div style={{ height: 60 }}/>
        <div style={{ display: "flex", alignItems: "center", gap: 20, width: "100%", transform: `scale(${divS})` }}>
          <div style={{ flex: 1, height: 1, background: C.border }}/>
          <Img src={staticFile("topmate-dark.svg")} style={{ width: 200, height: 200, objectFit: "contain" }}/>
          <div style={{ flex: 1, height: 1, background: C.border }}/>
        </div>
        <div style={{ height: 50 }}/>
        <div style={{ opacity: linkOp, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
          <div style={{ background: "#E8F0FE", borderRadius: 50, padding: "18px 48px" }}>
            <AutoFitText maxWidth={800} baseFontSize={56} style={{ fontFamily, fontWeight: 600, color: C.tabBlue }}>{p.topmate_link}</AutoFitText>
          </div>
          <div style={{ background: C.green, borderRadius: 60, padding: "28px 72px" }}>
            <span style={{ fontFamily, fontSize: 64, fontWeight: 700, color: "#fff" }}>Book a 1:1 →</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Scene 6 — Final card — top=H*7 ──────────────────────────────────────────
const Scene6: React.FC<{ frame: number; p: RecapProps }> = ({ frame, p }) => {
  const ef    = E.s8;
  const op    = lerp(frame, ef, ef + 22);
  const lf    = Math.max(0, frame - ef - 30);
  const pulse = 1 + 0.03 * Math.sin((lf % 60) / 60 * Math.PI * 2);
  return (
    <div style={{ position: "absolute", top: H * 7, left: 0, width: W, height: H, background: C.bgGray, display: "flex", flexDirection: "column" }}>
      <div style={{ height: CHROME_H, flexShrink: 0 }}/>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: 60, padding: "80px 60px 0", opacity: op }}>
        <div style={{ background: C.bg, borderRadius: 60, padding: "28px 52px", border: `1px solid ${C.border}`, boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
          <AutoFitText maxWidth={820} baseFontSize={52} style={{ fontFamily, fontWeight: 500, color: C.tp, textAlign: "center" }}>{p.topmate_link}</AutoFitText>
        </div>
        <div style={{ background: C.green, borderRadius: 60, padding: "34px 80px", transform: `scale(${pulse})` }}>
          <span style={{ fontFamily, fontSize: 64, fontWeight: 700, color: "#fff" }}>Book a 1:1 →</span>
        </div>
        <div style={{ fontFamily, fontSize: 28, color: C.ts }}>Powered by Topmate</div>
      </div>
    </div>
  );
};

// ─── Default props ────────────────────────────────────────────────────────────
export const defaultPropsGS: RecapProps = {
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
  most_viewed_service: { name: "1:1 Career Strategy Session", duration: "60 mins", price: "₹1,500" },
  pct_jan: 55, pct_feb: 68, pct_mar: 72, pct_apr: 100,
  user_bio: "Helping mid-career professionals navigate big career pivots since 2019.",
};

// ─── Root ─────────────────────────────────────────────────────────────────────
export const GoogleSearch: React.FC<RecapProps> = (p) => {
  const frame   = useCurrentFrame();
  const scrollY = getScrollY(frame);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: W, height: H, overflow: "hidden" }}>
        <div style={{ position: "relative", height: H * 8, transform: `translateY(${scrollY}px)`, willChange: "transform" }}>
          <Scene0 frame={frame} p={p}/>
          <SceneBento frame={frame} p={p}/>
          <ChapterDivider frame={frame}/>
          <SceneBento2 frame={frame} p={p}/>
          <Scene3 frame={frame} p={p}/>
          <Scene4 frame={frame} p={p}/>
          <Scene5 frame={frame} p={p}/>
          <Scene6 frame={frame} p={p}/>
        </div>
      </div>
      <BrowserChrome frame={frame} userName={p.user_name}/>
    </AbsoluteFill>
  );
};
