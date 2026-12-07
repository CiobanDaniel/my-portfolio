import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const alt = "Daniel Cioban — Software Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#faf8f4",
          color: "#18150e",
          borderTop: "8px solid #b45309",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 800, letterSpacing: "-0.04em" }}>
            <span>DANIEL</span>
            <span style={{ color: "#b45309" }}>.</span>
          </div>
          <div
            style={{
              fontSize: 18,
              color: "#b45309",
              background: "rgba(180, 83, 9, 0.1)",
              border: "1px solid rgba(180, 83, 9, 0.3)",
              padding: "8px 18px",
              borderRadius: 999,
            }}
          >
            daniel.cioban.dev
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 20,
              textTransform: "uppercase",
              letterSpacing: "0.2em",
              color: "#b45309",
              fontWeight: 700,
            }}
          >
            M.Sc. Computer Science & Engineering
          </div>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.03em" }}>
            Software Engineer
          </div>
          <div style={{ fontSize: 28, color: "#54493c", maxWidth: 860, lineHeight: 1.35 }}>
            Web Platforms · Distributed Systems · Bare-Metal Embedded Firmware
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 16,
            fontSize: 18,
            color: "#54493c",
            borderTop: "1px solid rgba(24, 21, 14, 0.12)",
            paddingTop: 24,
          }}
        >
          <span>C / C++</span>
          <span>·</span>
          <span>Python</span>
          <span>·</span>
          <span>Java</span>
          <span>·</span>
          <span>C# / ASP.NET</span>
          <span>·</span>
          <span>Next.js / TypeScript</span>
          <span>·</span>
          <span>ARM Cortex-M0+</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
