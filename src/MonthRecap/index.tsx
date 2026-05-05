/**
 * MonthRecap — Premium Google-search-style month-end recap video.
 *
 * Root.tsx registration:
 *   <Composition id="MonthRecap" component={MonthRecapVideo}
 *     durationInFrames={540} fps={30} width={1920} height={1080}
 *     defaultProps={defaultProps} />
 */

import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Roboto";

// ─── Font ─────────────────────────────────────────────────────────────────────
const { fontFamily } = loadFont("normal", { weights: ["300", "400", "500", "700", "900"] });

// ─── Layout constants ─────────────────────────────────────────────────────────
const STATUS_H    = 60;   // status bar height
const CHROME_H    = 64;   // address bar height
const PROGRESS_H  = 2;
const CANVAS_H    = 1080;
const CANVAS_W    = 1920;
const VIEWPORT_H  = CANVAS_H - STATUS_H - CHROME_H - PROGRESS_H; // 954px
const SECTION_H   = VIEWPORT_H; // each section = one full viewport

// ─── Timing map ───────────────────────────────────────────────────────────────
// f0–f155   Section 1 (Google Homepage) visible
// f155–f158 Snap scroll to Section 2
// f158–f228 Section 2 (Search Results) visible
// f228–f231 Snap scroll to Section 3
// f231–f311 Section 3 (Booking Stats) visible
// f311–f314 Snap scroll to Section 4
// f314–f394 Section 4 (Rating) visible
// f394–f397 Snap scroll to Section 5
// f397–f540 Section 5 (Top 0.1%) + hold

// ─── Design tokens ────────────────────────────────────────────────────────────
const G = {
  blue:          "#4285F4",
  red:           "#EA4335",
  yellow:        "#FBBC05",
  green:         "#34A853",
  bgPage:        "#FFFFFF",
  bgGray:        "#F8F9FA",
  border:        "#DFE1E5",
  textPrimary:   "#202124",
  textSecondary: "#70757A",
  textLink:      "#1A0DAB",
  searchShadow:  "0 1px 6px rgba(32,33,36,0.28)",
  cardShadow:    "0 2px 8px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)",
  starFill:      "#FBBC05",
} as const;

// ─── Props ────────────────────────────────────────────────────────────────────
export interface RecapProps {
  name: string;
  role: string;
  profilePicUrl: string;
  topmateUrl: string;
  month: string;
  year: string;
  totalSessions: number;
  monthSessions: number;
  growthPercent: number;
  rating: number;
  reviewCount: number;
  percentile: string;
}

export const defaultProps: RecapProps = {
  name: "Anjali Dutta",
  role: "Career & Leadership Coach",
  profilePicUrl: "https://i.pravatar.cc/400?img=47",
  topmateUrl: "topmate.io/anjali_dutta10",
  month: "April",
  year: "2026",
  totalSessions: 128,
  monthSessions: 47,
  growthPercent: 34,
  rating: 4.9,
  reviewCount: 86,
  percentile: "0.1",
};

// ─── Animation helpers ────────────────────────────────────────────────────────
const EX = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const lerp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], EX);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const countUp = (frame: number, start: number, target: number) =>
  Math.floor(easeOutCubic(lerp(frame, start, start + 40)) * target);

// ─── Assets ───────────────────────────────────────────────────────────────────
const topmateLogo  = staticFile("topmate-dark.svg");
const googleLogo   = staticFile("Google_2015_logo.svg");
const gmailLogo    = staticFile("gmail.png");
const mapsLogo     = staticFile("maps.png");
const youtubeLogo  = staticFile("youtube.png");
const driveLogo    = staticFile("drive.png");
const newsLogo     = staticFile("news.png");
const photosLogo   = staticFile("photos.svg");

// ─── SVG components ───────────────────────────────────────────────────────────

const GoogleLogoSVG: React.FC<{ width?: number }> = ({ width = 272 }) => (
  <svg viewBox="0 0 272 92" width={width} height={(width * 92) / 272}>
    {/* G */}
    <path fill="#4285F4" d="M35.1 46.2H57c-.2 9.8-8.5 17.5-21.9 17.5C21.5 63.7 11 53.4 11 40.2S21.5 16.7 35.1 16.7c6.4 0 11.6 2.3 15.7 6.2l-5.6 5.5c-2.7-2.5-6.3-4-10.1-4-8.5 0-15.3 6.7-15.3 15.8s6.8 15.8 15.3 15.8c7.8 0 12.7-4.4 13.9-10.4H35.1v-7.4z" />
    {/* o */}
    <path fill="#EA4335" d="M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z" />
    <path fill="#FBBC05" d="M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z" />
    <path fill="#4285F4" d="M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z" />
    <path fill="#34A853" d="M225 3v65h-9.5V3h9.5z" />
    <path fill="#EA4335" d="M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z" />
  </svg>
);

const StarSVG: React.FC<{ size?: number; fill?: string; opacity?: number }> = ({
  size = 24, fill = G.starFill, opacity = 1,
}) => (
  <svg viewBox="0 0 24 24" width={size} height={size} style={{ opacity }}>
    <path fill={fill} d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
  </svg>
);

const MagnifyingGlass: React.FC<{ size?: number; color?: string }> = ({ size = 22, color = G.textSecondary }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill={color} d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
  </svg>
);

const MicSVG: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill={G.blue} d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.87 6.43 6.5 6.93V21h1v-3.07C16.13 17.43 19 14.53 19 11h-2z" />
  </svg>
);

const LensSVG: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill="#EA4335" d="M9.5 6.5v3h-3v-3h3M11 5H5v6h6V5zm-1.5 9.5v3h-3v-3h3M11 13H5v6h6v-6zm6.5-6.5v3h-3v-3h3M19 5h-6v6h6V5zm-6 8h1.5v1.5H13V13zm1.5 1.5H16V16h-1.5v-1.5zM16 13h1.5v1.5H16V13zm-3 3h1.5v1.5H13V16zm1.5 1.5H16V19h-1.5v-1.5zM16 16h1.5v1.5H16V16zm1.5-1.5H19V16h-1.5v-1.5zM19 13h-1.5v1.5H19V13z" />
  </svg>
);

const LockSVG: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill={G.textSecondary} d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
  </svg>
);

const ReloadSVG: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path fill={G.textSecondary} d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
  </svg>
);

const SignalIcon: React.FC = () => (
  <svg viewBox="0 0 20 16" width={22} height={18}>
    <rect x={0}  y={11} width={4} height={5}  rx={1} fill={G.textPrimary} />
    <rect x={5}  y={8}  width={4} height={8}  rx={1} fill={G.textPrimary} />
    <rect x={10} y={4}  width={4} height={12} rx={1} fill={G.textPrimary} />
    <rect x={15} y={0}  width={4} height={16} rx={1} fill={G.textPrimary} />
  </svg>
);

const WifiIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width={22} height={22}>
    <path fill="none" stroke={G.textPrimary} strokeWidth={2} strokeLinecap="round" d="M1.5 8.5C5.5 4.5 10.5 3 12 3s6.5 1.5 10.5 5.5" />
    <path fill="none" stroke={G.textPrimary} strokeWidth={2} strokeLinecap="round" d="M4.5 11.5C7 9 10 8 12 8s5 1 7.5 3.5" />
    <path fill="none" stroke={G.textPrimary} strokeWidth={2} strokeLinecap="round" d="M7.5 14.5C9 13 10.5 12.5 12 12.5s3 .5 4.5 2" />
    <circle cx={12} cy={18} r={1.5} fill={G.textPrimary} />
  </svg>
);

const BatteryIcon: React.FC = () => (
  <svg viewBox="0 0 28 14" width={30} height={15}>
    <rect x={0}    y={1}  width={24} height={12} rx={2} fill="none" stroke={G.textPrimary} strokeWidth={1.5} />
    <rect x={24.5} y={4}  width={3}  height={6}  rx={1} fill={G.textPrimary} />
    <rect x={1.5}  y={2.5} width={6} height={9}  rx={1} fill={G.textPrimary} />
  </svg>
);

// ─── StatusBar ─────────────────────────────────────────────────────────────────
const StatusBar: React.FC = () => (
  <div style={{
    height: STATUS_H,
    background: G.bgPage,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 40px",
    flexShrink: 0,
  }}>
    <span style={{ fontFamily, fontSize: 24, fontWeight: 600, color: G.textPrimary }}>9:41</span>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <SignalIcon /><WifiIcon /><BatteryIcon />
    </div>
  </div>
);

// ─── ChromeBar ────────────────────────────────────────────────────────────────
const ChromeBar: React.FC = () => (
  <div style={{
    height: CHROME_H,
    background: G.bgGray,
    borderBottom: `1px solid ${G.border}`,
    display: "flex",
    alignItems: "center",
    padding: "0 24px",
    gap: 16,
    flexShrink: 0,
  }}>
    <div style={{
      flex: 1,
      height: 46,
      background: G.bgPage,
      border: `1px solid ${G.border}`,
      borderRadius: 28,
      display: "flex",
      alignItems: "center",
      padding: "0 20px",
      gap: 12,
    }}>
      <LockSVG size={16} />
      <span style={{ fontFamily, fontSize: 18, color: G.textPrimary, flex: 1, textAlign: "center" }}>
        google.com
      </span>
      <ReloadSVG size={16} />
    </div>
    <svg viewBox="0 0 24 24" width={24} height={24}>
      <circle cx={12} cy={5}  r={2} fill={G.textSecondary} />
      <circle cx={12} cy={12} r={2} fill={G.textSecondary} />
      <circle cx={12} cy={19} r={2} fill={G.textSecondary} />
    </svg>
  </div>
);

// ─── Progress bar ─────────────────────────────────────────────────────────────
const ProgressBar: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ height: PROGRESS_H, background: G.border, flexShrink: 0 }}>
    <div style={{ height: PROGRESS_H, width: `${lerp(frame, 0, 540, 0, 100)}%`, background: G.blue }} />
  </div>
);

// ─── Sticky search bar (used in sections 2–5) ─────────────────────────────────
const StickySearchBar: React.FC<{ query: string }> = ({ query }) => (
  <div style={{
    height: 64,
    background: G.bgPage,
    borderBottom: `1px solid ${G.border}`,
    display: "flex",
    alignItems: "center",
    padding: "0 24px",
    gap: 16,
    flexShrink: 0,
  }}>
    <div style={{
      flex: 1,
      height: 48,
      background: G.bgPage,
      border: `1px solid ${G.border}`,
      borderRadius: 28,
      display: "flex",
      alignItems: "center",
      padding: "0 20px",
      gap: 12,
      boxShadow: G.searchShadow,
    }}>
      <MagnifyingGlass size={20} />
      <span style={{ fontFamily, fontSize: 18, color: G.textPrimary, flex: 1 }}>{query}</span>
      <MicSVG size={22} /><LensSVG size={22} />
    </div>
  </div>
);

// ─── Section 1: Google Homepage ───────────────────────────────────────────────
const Section1Home: React.FC<{ frame: number; props: RecapProps }> = ({ frame, props }) => {
  const { month, year } = props;
  const QUERY = `My ${month} Month Recap '${year.slice(2)}`;
  const typingEndFrame = 20 + QUERY.length * 3;

  const logoOpacity = lerp(frame, 0, 18);
  const charsVisible = Math.floor(interpolate(frame, [20, typingEndFrame], [0, QUERY.length], EX));
  const displayText = QUERY.slice(0, charsVisible);
  const typingDone = charsVisible >= QUERY.length;
  const showCursor = !typingDone || frame < typingEndFrame + 30;
  const cursorVisible = Math.floor(frame / 20) % 2 === 0;
  const showClear = charsVisible > 0;
  const showDropdown = charsVisible >= 3 && !typingDone;
  const searchGlow = typingDone ? lerp(frame, typingEndFrame, typingEndFrame + 15) : 0;
  const searchBoxShadow = searchGlow > 0
    ? `0 1px 6px rgba(32,33,36,0.28), 0 0 0 ${searchGlow * 4}px rgba(66,133,244,0.2)`
    : G.searchShadow;
  const buttonsOpacity = lerp(frame, 12, 30);
  const iconsOpacity = lerp(frame, 8, 24);

  const suggestions = [
    QUERY,
    `My ${month} recap topmate`,
    `topmate month recap ${month} ${year}`,
  ];

  const shortcuts = [
    { label: "Gmail",   src: gmailLogo   },
    { label: "Maps",    src: mapsLogo    },
    { label: "YouTube", src: youtubeLogo },
    { label: "Drive",   src: driveLogo   },
    { label: "News",    src: newsLogo    },
    { label: "Photos",  src: photosLogo  },
  ];

  return (
    <div style={{
      height: SECTION_H,
      background: G.bgPage,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Logo */}
      <div style={{ marginTop: 120, opacity: logoOpacity }}>
        <Img src={googleLogo} style={{ width: 400, height: "auto" }} />
      </div>

      {/* Search bar */}
      <div style={{ position: "relative", marginTop: 40, width: 1440 }}>
        <div style={{
          background: G.bgPage,
          border: `1px solid ${G.border}`,
          borderRadius: showDropdown ? "34px 34px 0 0" : 34,
          height: 88,
          display: "flex",
          alignItems: "center",
          padding: "0 32px",
          gap: 20,
          boxShadow: searchBoxShadow,
        }}>
          <MagnifyingGlass size={30} />
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 2 }}>
            <span style={{ fontFamily, fontSize: 32, fontWeight: 400, color: G.textPrimary }}>
              {displayText}
            </span>
            {showCursor && (
              <div style={{
                width: 2, height: 38, background: G.textPrimary,
                opacity: cursorVisible ? 1 : 0, marginLeft: 1,
              }} />
            )}
          </div>
          {showClear && (
            <span style={{ fontFamily, fontSize: 26, color: G.textSecondary }}>✕</span>
          )}
          <div style={{ width: 1, height: 40, background: G.border }} />
          <MicSVG size={32} />
          <LensSVG size={32} />
        </div>

        {/* Autocomplete dropdown */}
        {showDropdown && (
          <div style={{
            background: G.bgPage,
            borderRadius: "0 0 34px 34px",
            border: `1px solid ${G.border}`,
            borderTop: "none",
            boxShadow: G.searchShadow,
            overflow: "hidden",
          }}>
            {suggestions.map((s, i) => (
              <div key={i} style={{
                height: 72,
                padding: "0 32px",
                display: "flex",
                alignItems: "center",
                gap: 20,
                background: i === 0 && typingDone ? G.bgGray : "transparent",
              }}>
                <MagnifyingGlass size={24} color={G.textSecondary} />
                <span style={{ fontFamily, fontSize: 26, color: G.textPrimary }}>{s}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Buttons */}
      <div style={{ display: "flex", gap: 16, marginTop: 28, opacity: buttonsOpacity }}>
        {["Google Search", "I'm Feeling Lucky"].map((label) => (
          <div key={label} style={{
            borderRadius: 4,
            background: G.bgGray,
            border: `1px solid ${G.bgGray}`,
            padding: "14px 36px",
            fontSize: 22,
            fontFamily,
            color: G.textPrimary,
            fontWeight: 500,
          }}>
            {label}
          </div>
        ))}
      </div>

      {/* App shortcuts — in normal flow, pushed to bottom with auto margin */}
      <div style={{
        marginTop: "auto",
        marginBottom: 48,
        display: "flex",
        gap: 44,
        opacity: iconsOpacity,
      }}>
        {shortcuts.map(({ label, src }) => (
          <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 84, height: 84, borderRadius: "50%",
              background: G.bgGray, border: `1px solid ${G.border}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              overflow: "hidden",
            }}>
              <Img src={src} style={{ width: 52, height: 52, objectFit: "contain" }} />
            </div>
            <span style={{ fontFamily, fontSize: 14, color: G.textSecondary }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Section 2: Search Results ────────────────────────────────────────────────
const Section2Results: React.FC<{ frame: number; props: RecapProps }> = ({ frame, props }) => {
  const { name, role, profilePicUrl, topmateUrl, month, year, monthSessions, totalSessions, rating, reviewCount } = props;
  const QUERY = `My ${month} Month Recap '${year.slice(2)}`;

  const resultsCountOpacity = lerp(frame, 165, 180);
  const snippetOpacity     = lerp(frame, 168, 192);
  const snippetY           = lerp(frame, 168, 192, 20, 0);

  const filterChips = ["All", "Images", "Videos", "News", "Maps", "More"];
  const results = [
    { title: `${name} - ${role} | Topmate`, desc: `Connect with ${name} for personalized career and leadership coaching. Book a 1:1 today.` },
    { title: `Book a 1:1 with ${name} - Topmate Sessions`, desc: `Browse ${name}'s availability. ${monthSessions} sessions this month.` },
    { title: `${name}'s Reviews & Ratings | Topmate`, desc: `Rated ${rating}/5 based on ${reviewCount} verified reviews.` },
  ];

  return (
    <div style={{ height: SECTION_H, background: G.bgGray, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <StickySearchBar query={QUERY} />

      {/* Filter chips */}
      <div style={{
        height: 52, background: G.bgPage, borderBottom: `1px solid ${G.border}`,
        display: "flex", alignItems: "center", padding: "0 20px", gap: 10,
      }}>
        {filterChips.map((chip, i) => (
          <div key={chip} style={{
            borderRadius: 50,
            padding: "7px 20px",
            fontSize: 15,
            fontFamily,
            color: i === 0 ? G.blue : G.textSecondary,
            border: `1px solid ${i === 0 ? G.blue : G.border}`,
          }}>
            {chip}
          </div>
        ))}
      </div>

      {/* Results count */}
      <div style={{ padding: "10px 20px", opacity: resultsCountOpacity }}>
        <span style={{ fontFamily, fontSize: 16, color: G.textSecondary }}>
          About 8,47,000 results &nbsp;(0.38 seconds)
        </span>
      </div>

      {/* Two-column layout: featured snippet left, results right */}
      <div style={{ display: "flex", gap: 20, padding: "0 20px", flex: 1, overflow: "hidden" }}>

        {/* Featured snippet — vertical profile layout */}
        <div style={{
          background: G.bgPage,
          borderRadius: 18,
          boxShadow: G.cardShadow,
          padding: "28px 32px",
          opacity: snippetOpacity,
          transform: `translateY(${snippetY}px)`,
          width: 680,
          flexShrink: 0,
          alignSelf: "flex-start",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}>
          {/* Profile pic — large, centered */}
          <Img src={profilePicUrl} style={{
            width: 180, height: 180, borderRadius: "50%",
            border: `3px solid ${G.border}`, objectFit: "cover",
          }} />

          {/* Name + role below pic */}
          <div style={{ fontFamily, fontSize: 34, fontWeight: 700, color: G.textPrimary, marginTop: 20, textAlign: "center" }}>{name}</div>
          <div style={{ fontFamily, fontSize: 20, color: G.textSecondary, marginTop: 6, textAlign: "center" }}>{role}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
            <Img src={topmateLogo} style={{ width: 20, height: 20, objectFit: "contain" }} />
            <span style={{ fontFamily, fontSize: 17, color: G.textSecondary }}>{topmateUrl}</span>
          </div>

          <div style={{ height: 1, background: G.border, margin: "20px 0", width: "100%" }} />

          <div style={{ display: "flex", justifyContent: "space-around", width: "100%" }}>
            {[
              { value: monthSessions, label: "Sessions this month" },
              { value: totalSessions, label: "Total sessions" },
              { value: `${rating}★`,  label: "Rating" },
            ].map(({ value, label }) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div style={{ fontFamily, fontSize: 42, fontWeight: 700, color: G.textPrimary }}>{value}</div>
                <div style={{ fontFamily, fontSize: 15, color: G.textSecondary, marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{
            display: "inline-flex", background: "#E8F5E9", color: G.green,
            borderRadius: 50, padding: "12px 28px", fontSize: 18, fontFamily,
            fontWeight: 500, marginTop: 20,
          }}>
            Book a Session →
          </div>
        </div>

        {/* Regular results */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, overflow: "hidden" }}>
          {results.map((r, i) => {
            const startFrame = 176 + i * 12;
            const op = lerp(frame, startFrame, startFrame + 16);
            const ty = lerp(frame, startFrame, startFrame + 16, 12, 0);
            return (
              <div key={i} style={{
                background: G.bgPage, borderRadius: 10,
                padding: "16px 20px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                opacity: op,
                transform: `translateY(${ty}px)`,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <Img src={topmateLogo} style={{ width: 18, height: 18, objectFit: "contain" }} />
                  <span style={{ fontFamily, fontSize: 15, color: G.textSecondary }}>topmate.io</span>
                  <span style={{ fontFamily, fontSize: 15, color: G.textSecondary, marginLeft: "auto" }}>⋮</span>
                </div>
                <div style={{ fontFamily, fontSize: 22, color: G.textLink, fontWeight: 400 }}>{r.title}</div>
                <div style={{ fontFamily, fontSize: 16, color: G.textSecondary, lineHeight: 1.5, marginTop: 6 }}>{r.desc}</div>
              </div>
            );
          })}

          {/* People also search */}
          <div style={{ marginTop: 4 }}>
            <div style={{ fontFamily, fontSize: 16, color: G.textPrimary, fontWeight: 500, marginBottom: 10 }}>
              People also search for
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              {["Priya S.", "Rahul M.", "Sneha K.", "Amit J."].map((c, i) => (
                <div key={i} style={{
                  background: G.bgPage, borderRadius: 12,
                  padding: "14px 18px", boxShadow: G.cardShadow,
                  textAlign: "center", minWidth: 110,
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: "50%", background: G.blue,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 8px",
                  }}>
                    <span style={{ fontFamily, fontSize: 18, color: "#fff", fontWeight: 700 }}>{c[0]}</span>
                  </div>
                  <span style={{ fontFamily, fontSize: 13, color: G.textSecondary }}>{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Section 3: Booking Stats ─────────────────────────────────────────────────
const Section3Stats: React.FC<{ frame: number; props: RecapProps }> = ({ frame, props }) => {
  const { month, year, totalSessions, monthSessions, growthPercent, reviewCount } = props;
  const QUERY = `My ${month} Month Recap '${year.slice(2)}`;

  const tiles = [
    { label: "Total Sessions", color: G.blue,     value: countUp(frame, 238, totalSessions),  display: (v: number) => String(v),      startFrame: 242 },
    { label: "This Month",     color: G.green,    value: countUp(frame, 246, monthSessions),  display: (v: number) => String(v),      startFrame: 254 },
    { label: "vs Last Month",  color: "#FF6D00",  value: countUp(frame, 254, growthPercent),  display: (v: number) => `+${v}%`,       startFrame: 266 },
    { label: "Reviews",        color: G.yellow,   value: countUp(frame, 262, reviewCount),    display: (v: number) => String(v),      startFrame: 278 },
  ];

  const trendBars = [
    { label: "Jan", pct: 55 },
    { label: "Feb", pct: 68 },
    { label: "Mar", pct: 72 },
    { label: month.slice(0, 3), pct: 100, current: true },
  ];

  return (
    <div style={{ height: SECTION_H, background: G.bgGray, display: "flex", flexDirection: "column" }}>
      <StickySearchBar query={QUERY} />

      {/* Top half — April Month Recap stats card */}
      <div style={{ padding: "0 20px 12px", flex: "0 0 auto" }}>
        <div style={{
          background: G.bgPage, borderRadius: 20, boxShadow: G.cardShadow,
          padding: "24px 32px",
        }}>
          {/* Big section header */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <svg viewBox="0 0 24 24" width={32} height={32}>
              <path fill={G.blue} d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
            </svg>
            <span style={{ fontFamily, fontSize: 36, fontWeight: 700, color: G.textPrimary }}>
              {month} Month Recap
            </span>
            <div style={{
              marginLeft: "auto", background: G.bgGray, borderRadius: 50,
              padding: "6px 18px", fontSize: 20, fontFamily, color: G.textSecondary,
            }}>
              '{year.slice(2)}
            </div>
          </div>

          <div style={{ height: 1, background: G.border, marginBottom: 18 }} />

          {/* 4-tile row (single row, equal columns) */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 16 }}>
            {tiles.map(({ label, color, value, display, startFrame }) => {
              const p = lerp(frame, startFrame, startFrame + 16);
              return (
                <div key={label} style={{
                  background: G.bgGray, borderRadius: 16, padding: "20px 24px",
                  opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})`,
                }}>
                  <div style={{ fontFamily, fontSize: 56, fontWeight: 700, color, lineHeight: 1 }}>
                    {display(value)}
                  </div>
                  <div style={{ fontFamily, fontSize: 17, color: G.textSecondary, marginTop: 8 }}>{label}</div>
                  {label === "vs Last Month" && (
                    <div style={{ display: "flex", gap: 5, marginTop: 12, alignItems: "flex-end" }}>
                      {[30, 45, 38, 55, 70].map((h, j) => (
                        <div key={j} style={{
                          width: 16, height: h * 0.5,
                          background: j === 4 ? G.green : G.blue,
                          borderRadius: 3, opacity: 0.8,
                        }} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom half — Booking Trend chart */}
      <div style={{ padding: "0 20px", flex: 1 }}>
        <div style={{
          background: G.bgPage, borderRadius: 20, boxShadow: G.cardShadow,
          padding: "24px 32px", height: "100%",
        }}>
          <div style={{ fontFamily, fontSize: 28, color: G.textPrimary, fontWeight: 700, marginBottom: 24 }}>
            Your Bookings Trend
          </div>
          <div style={{ display: "flex", gap: 24, alignItems: "flex-end", height: 160 }}>
            {trendBars.map(({ label, pct, current }) => {
              const barH = lerp(frame, 242, 282, 0, pct * 1.4);
              return (
                <div key={label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <div style={{ fontFamily, fontSize: 18, color: current ? G.green : G.blue, fontWeight: 600 }}>
                    {pct}%
                  </div>
                  <div style={{
                    width: "100%", height: barH, maxHeight: 140,
                    background: current ? G.green : G.blue,
                    borderRadius: "8px 8px 0 0", opacity: current ? 1 : 0.7,
                  }} />
                  <div style={{ fontFamily, fontSize: 18, color: G.textSecondary, fontWeight: current ? 600 : 400 }}>
                    {label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Section 4: Rating ────────────────────────────────────────────────────────
const Section4Rating: React.FC<{ frame: number; props: RecapProps }> = ({ frame, props }) => {
  const { name, month, year, rating, reviewCount } = props;
  const QUERY = `My ${month} Month Recap '${year.slice(2)}`;

  const ratingAnimated = easeOutCubic(lerp(frame, 320, 350)) * rating * 10;
  const ratingDisplay  = (ratingAnimated / 10).toFixed(1);

  const breakdownRows = [
    { stars: 5, pct: 78 }, { stars: 4, pct: 15 },
    { stars: 3, pct: 5  }, { stars: 2, pct: 1  }, { stars: 1, pct: 1  },
  ];

  const reviews = [
    { text: "Incredibly insightful session. Anjali helped me map out a clear career path.", date: "Apr 2026" },
    { text: "Very structured and practical advice. Highly recommend for anyone at a crossroads.", date: "Apr 2026" },
    { text: "Warm, knowledgeable and genuinely invested in your growth.", date: "Mar 2026" },
  ];

  const chipScale = spring({ frame: frame - 340, fps: 30, config: { damping: 14, stiffness: 100 } });

  return (
    <div style={{ height: SECTION_H, background: G.bgGray, display: "flex", flexDirection: "column" }}>
      <StickySearchBar query={QUERY} />

      {/* Top half — Rating card (horizontal: big number left, breakdown right) */}
      <div style={{ padding: "0 20px 12px", flex: "0 0 auto" }}>
        <div style={{
          background: G.bgPage, borderRadius: 20, boxShadow: G.cardShadow,
          padding: "28px 40px",
          display: "flex", gap: 48, alignItems: "flex-start",
        }}>
          {/* Left: big number + stars + review count + chip */}
          <div style={{ flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <Img src={topmateLogo} style={{ width: 28, height: 28, objectFit: "contain" }} />
              <span style={{ fontFamily, fontSize: 22, fontWeight: 600, color: G.textPrimary }}>
                {name}'s Rating on Topmate
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <span style={{ fontFamily, fontSize: 110, fontWeight: 300, color: G.textPrimary, lineHeight: 1 }}>
                {ratingDisplay}
              </span>
              <span style={{ fontFamily, fontSize: 32, color: G.textSecondary, alignSelf: "flex-end", marginBottom: 14 }}>
                /5
              </span>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              {[1, 2, 3, 4, 5].map((i) => {
                const starOpacity = lerp(frame, 320 + i * 6, 332 + i * 6);
                const isFull    = i <= Math.floor(rating);
                const isPartial = i === Math.ceil(rating) && !Number.isInteger(rating);
                const partial   = rating - Math.floor(rating);
                return (
                  <div key={i} style={{ position: "relative", opacity: starOpacity }}>
                    <StarSVG size={48} fill={G.border} />
                    {(isFull || isPartial) && (
                      <div style={{
                        position: "absolute", top: 0, left: 0,
                        overflow: "hidden", width: isPartial ? `${partial * 100}%` : "100%",
                      }}>
                        <StarSVG size={48} fill={G.starFill} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ fontFamily, fontSize: 18, color: G.textSecondary, marginTop: 10 }}>
              ({reviewCount} reviews)
            </div>
            <div style={{
              display: "inline-flex", background: "#FFF8E1", color: "#E65100",
              borderRadius: 50, padding: "10px 24px", fontSize: 18, fontFamily,
              fontWeight: 500, marginTop: 16,
              transform: `scale(${chipScale})`,
            }}>
              ⭐ Top Rated Creator
            </div>
          </div>

          {/* Divider */}
          <div style={{ width: 1, background: G.border, alignSelf: "stretch", flexShrink: 0 }} />

          {/* Right: breakdown bars */}
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily, fontSize: 22, fontWeight: 600, color: G.textPrimary, marginBottom: 20 }}>
              Rating Breakdown
            </div>
            {breakdownRows.map(({ stars, pct }) => {
              const barWidth = lerp(frame, 325, 360, 0, pct);
              const opacity  = 1 - (5 - stars) * 0.15;
              return (
                <div key={stars} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                  <span style={{ fontFamily, fontSize: 18, color: G.textSecondary, width: 16 }}>{stars}</span>
                  <StarSVG size={18} fill={G.starFill} opacity={opacity} />
                  <div style={{ flex: 1, height: 10, background: G.bgGray, borderRadius: 5, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${barWidth}%`, background: G.starFill, opacity, borderRadius: 5 }} />
                  </div>
                  <span style={{ fontFamily, fontSize: 16, color: G.textSecondary, width: 42, textAlign: "right" }}>{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom half — Review cards side by side */}
      <div style={{ padding: "0 20px", flex: 1 }}>
        <div style={{ display: "flex", gap: 16, height: "100%" }}>
          {reviews.map((r, i) => {
            const startFrame = 330 + i * 15;
            const op = lerp(frame, startFrame, startFrame + 15);
            const ty = lerp(frame, startFrame, startFrame + 15, 12, 0);
            return (
              <div key={i} style={{
                flex: 1,
                background: G.bgPage, borderRadius: 18, boxShadow: G.cardShadow,
                padding: "24px 28px", opacity: op, transform: `translateY(${ty}px)`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    {[1, 2, 3, 4, 5].map((s) => <StarSVG key={s} size={26} fill={G.starFill} />)}
                  </div>
                  <span style={{ fontFamily, fontSize: 16, color: G.textSecondary }}>{r.date}</span>
                </div>
                <p style={{ fontFamily, fontSize: 18, color: G.textSecondary, lineHeight: 1.6, margin: 0 }}>{r.text}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: "50%", background: G.blue,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <span style={{ fontFamily, fontSize: 20, color: "#fff", fontWeight: 700 }}>A</span>
                  </div>
                  <span style={{ fontFamily, fontSize: 17, color: G.textSecondary }}>Anonymous</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ─── Confetti ─────────────────────────────────────────────────────────────────
const CONFETTI_DATA: { x: number; color: string; size: number; delay: number; rotation: number }[] = [
  { x: 8,  color: G.blue,   size: 10, delay: 0,  rotation: 0   },
  { x: 15, color: G.red,    size: 8,  delay: 3,  rotation: 45  },
  { x: 22, color: G.yellow, size: 11, delay: 1,  rotation: 90  },
  { x: 30, color: G.green,  size: 9,  delay: 5,  rotation: 135 },
  { x: 38, color: G.blue,   size: 10, delay: 2,  rotation: 20  },
  { x: 45, color: G.red,    size: 8,  delay: 7,  rotation: 60  },
  { x: 52, color: G.yellow, size: 11, delay: 4,  rotation: 160 },
  { x: 60, color: G.green,  size: 9,  delay: 0,  rotation: 200 },
  { x: 68, color: G.blue,   size: 10, delay: 6,  rotation: 240 },
  { x: 75, color: G.red,    size: 8,  delay: 2,  rotation: 280 },
  { x: 82, color: G.yellow, size: 11, delay: 8,  rotation: 320 },
  { x: 90, color: G.green,  size: 9,  delay: 1,  rotation: 15  },
  { x: 12, color: G.red,    size: 9,  delay: 9,  rotation: 75  },
  { x: 25, color: G.blue,   size: 10, delay: 3,  rotation: 110 },
  { x: 35, color: G.yellow, size: 8,  delay: 6,  rotation: 155 },
  { x: 48, color: G.green,  size: 11, delay: 4,  rotation: 190 },
  { x: 58, color: G.blue,   size: 9,  delay: 7,  rotation: 230 },
  { x: 70, color: G.red,    size: 10, delay: 2,  rotation: 270 },
  { x: 78, color: G.yellow, size: 8,  delay: 5,  rotation: 310 },
  { x: 88, color: G.green,  size: 11, delay: 0,  rotation: 350 },
  { x: 5,  color: G.blue,   size: 9,  delay: 8,  rotation: 40  },
  { x: 18, color: G.yellow, size: 10, delay: 1,  rotation: 80  },
  { x: 28, color: G.red,    size: 8,  delay: 4,  rotation: 120 },
  { x: 42, color: G.green,  size: 11, delay: 3,  rotation: 175 },
  { x: 55, color: G.blue,   size: 9,  delay: 7,  rotation: 215 },
  { x: 65, color: G.red,    size: 10, delay: 2,  rotation: 255 },
  { x: 73, color: G.yellow, size: 8,  delay: 5,  rotation: 295 },
  { x: 84, color: G.green,  size: 11, delay: 9,  rotation: 335 },
  { x: 93, color: G.blue,   size: 9,  delay: 1,  rotation: 10  },
  { x: 97, color: G.red,    size: 10, delay: 6,  rotation: 50  },
];

const ConfettiSystem: React.FC<{ frame: number; cardHeight: number }> = ({ frame, cardHeight }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
    {CONFETTI_DATA.map((p, i) => {
      const start = 400 + p.delay;
      const y   = lerp(frame, start, start + 80, -20, cardHeight + 20);
      const op  = interpolate(frame, [start, start + 60, start + 80], [1, 1, 0], EX);
      const rot = p.rotation + frame * 3;
      return (
        <div key={i} style={{
          position: "absolute", left: `${p.x}%`, top: y,
          width: p.size, height: p.size,
          background: p.color, borderRadius: p.size / 4,
          opacity: op, transform: `rotate(${rot}deg)`,
        }} />
      );
    })}
  </div>
);

// ─── Section 5: Achievement ───────────────────────────────────────────────────
const Section5Achievement: React.FC<{ frame: number; props: RecapProps }> = ({ frame, props }) => {
  const { name, role, profilePicUrl, topmateUrl, month, year, percentile } = props;
  const QUERY = `My ${month} Month Recap '${year.slice(2)}`;

  const cardScale   = spring({ frame: frame - 404, fps: 30, config: { damping: 12, stiffness: 95 } });
  const cardOpacity = lerp(frame, 404, 420);

  const headlineReveal  = lerp(frame, 408, 430, 110, 0);
  const headlineBlur    = lerp(frame, 408, 430, 4, 0);
  const headlineOpacity = lerp(frame, 408, 426);

  const sublineOpacity = lerp(frame, 418, 434);
  const sublineY       = lerp(frame, 418, 434, 12, 0);

  const dividerScale  = spring({ frame: frame - 422, fps: 30, config: { damping: 14, stiffness: 100 } });
  const profileOpacity = lerp(frame, 425, 440);
  const profileY       = lerp(frame, 425, 440, 12, 0);
  const badgeScale     = spring({ frame: frame - 428, fps: 30, config: { damping: 14, stiffness: 100 } });
  const urlCardScale   = spring({ frame: frame - 435, fps: 30, config: { damping: 14, stiffness: 100 } });

  const CARD_H = 760;

  return (
    <div style={{ height: SECTION_H, background: G.bgGray, display: "flex", flexDirection: "column" }}>
      <StickySearchBar query={QUERY} />

      <div style={{ display: "flex", gap: 16, padding: "10px 16px", flex: 1, alignItems: "flex-start" }}>

        {/* Achievement card */}
        <div style={{
          background: G.bgPage,
          borderRadius: 24,
          boxShadow: "0 8px 40px rgba(66,133,244,0.18), 0 2px 8px rgba(0,0,0,0.08)",
          padding: "36px 40px",
          border: "2px solid rgba(66,133,244,0.15)",
          position: "relative",
          overflow: "hidden",
          opacity: cardOpacity,
          transform: `scale(${cardScale})`,
          width: 680,
          height: CARD_H,
          flexShrink: 0,
        }}>
          <ConfettiSystem frame={frame} cardHeight={CARD_H} />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <Img src={topmateLogo} style={{ width: 56, height: 56, objectFit: "contain" }} />
            </div>

            <div style={{
              fontFamily, fontSize: 13, letterSpacing: 2.5,
              textTransform: "uppercase", color: G.textSecondary,
              textAlign: "center", marginTop: 18,
            }}>
              Google Search Confirms
            </div>

            <div style={{ overflow: "hidden", textAlign: "center", marginTop: 10 }}>
              <div style={{
                fontFamily, fontSize: 110, fontWeight: 900,
                color: G.textPrimary, letterSpacing: -3, lineHeight: 1,
                opacity: headlineOpacity,
                transform: `translateY(${headlineReveal}%)`,
                filter: `blur(${headlineBlur}px)`,
              }}>
                Top <span style={{ color: G.blue }}>{percentile}%</span>
              </div>
            </div>

            <div style={{
              fontFamily, fontSize: 24, color: G.textSecondary,
              textAlign: "center", marginTop: 8,
              opacity: sublineOpacity,
              transform: `translateY(${sublineY}px)`,
            }}>
              of Topmate Creators
            </div>

            <div style={{
              display: "flex", alignItems: "center", gap: 16, margin: "22px 0",
              transform: `scale(${dividerScale})`,
            }}>
              <div style={{ flex: 1, height: 1, background: G.border }} />
              <span style={{ fontSize: 36 }}>🏆</span>
              <div style={{ flex: 1, height: 1, background: G.border }} />
            </div>

            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
              opacity: profileOpacity, transform: `translateY(${profileY}px)`,
            }}>
              <Img src={profilePicUrl} style={{
                width: 72, height: 72, borderRadius: "50%",
                border: `2px solid ${G.border}`, objectFit: "cover",
              }} />
              <div style={{ fontFamily, fontSize: 26, fontWeight: 700, color: G.textPrimary, textAlign: "center" }}>
                {name}
              </div>
              <div style={{ fontFamily, fontSize: 16, color: G.textSecondary, textAlign: "center" }}>{role}</div>
            </div>

            <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
              <div style={{
                background: "#E8F0FE", color: G.blue,
                borderRadius: 50, padding: "8px 22px",
                fontSize: 17, fontFamily, fontWeight: 500,
                transform: `scale(${badgeScale})`,
              }}>
                {month} {year}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: stats recap + URL strip */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{
            background: G.bgPage, borderRadius: 18, boxShadow: G.cardShadow,
            padding: "28px 32px",
            opacity: lerp(frame, 412, 428),
            transform: `translateY(${lerp(frame, 412, 428, 16, 0)}px)`,
          }}>
            <div style={{ fontFamily, fontSize: 18, fontWeight: 600, color: G.textPrimary, marginBottom: 20 }}>
              {month} {year} at a Glance
            </div>
            {[
              { label: "Sessions this month", value: String(props.monthSessions), color: G.green },
              { label: "Total sessions",       value: String(props.totalSessions), color: G.blue },
              { label: "Growth",               value: `+${props.growthPercent}%`, color: "#FF6D00" },
              { label: "Rating",               value: `${props.rating} / 5`,      color: G.starFill },
              { label: "Reviews",              value: String(props.reviewCount),  color: G.textSecondary },
            ].map(({ label, value, color }) => (
              <div key={label} style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", marginBottom: 14,
              }}>
                <span style={{ fontFamily, fontSize: 17, color: G.textSecondary }}>{label}</span>
                <span style={{ fontFamily, fontSize: 22, fontWeight: 700, color }}>{value}</span>
              </div>
            ))}
          </div>

          <div style={{
            background: G.bgPage, borderRadius: 14, boxShadow: G.cardShadow,
            padding: "20px 24px",
            display: "flex", alignItems: "center", gap: 16,
            transform: `scale(${urlCardScale})`,
          }}>
            <Img src={topmateLogo} style={{ width: 32, height: 32, objectFit: "contain" }} />
            <span style={{ fontFamily, fontSize: 18, fontWeight: 600, color: G.textPrimary }}>{topmateUrl}</span>
            <span style={{ fontFamily, fontSize: 17, color: G.blue, marginLeft: "auto" }}>Book a session ↗</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Root video component ─────────────────────────────────────────────────────
export const MonthRecapVideo: React.FC<RecapProps> = (props) => {
  const frame = useCurrentFrame();

  const SCROLL_FRAMES  = [0,   155,  158,  228,  231,  311,  314,  394,  397,  460];
  const SCROLL_TARGETS = [
    0,
    0,
    SECTION_H * 1,
    SECTION_H * 1,
    SECTION_H * 2,
    SECTION_H * 2,
    SECTION_H * 3,
    SECTION_H * 3,
    SECTION_H * 4,
    SECTION_H * 4,
  ];

  const scrollY = interpolate(frame, SCROLL_FRAMES, SCROLL_TARGETS, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: G.bgPage, fontFamily }}>
      <StatusBar />
      <ChromeBar />
      <ProgressBar frame={frame} />
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        <div style={{ transform: `translateY(${-scrollY}px)`, willChange: "transform" }}>
          <Section1Home       frame={frame} props={props} />
          <Section2Results    frame={frame} props={props} />
          <Section3Stats      frame={frame} props={props} />
          <Section4Rating     frame={frame} props={props} />
          <Section5Achievement frame={frame} props={props} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
