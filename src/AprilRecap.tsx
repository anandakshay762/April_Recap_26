import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const AprilRecap: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f0f0f",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ color: "#ffffff", fontSize: 64 }}>April Month End Recap</h1>
      <p style={{ color: "#888888", fontSize: 24 }}>Frame: {frame}</p>
    </AbsoluteFill>
  );
};
