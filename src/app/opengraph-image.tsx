import { ImageResponse } from "next/og";
import { C, OG_SIZE, OgBackdrop, OgLogo, ogFonts, siteHost } from "@/lib/og";
import { site } from "@/lib/config";

export const alt = `${site.name} — janazah and sick-visit text alerts`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "Sans", color: C.sand }}>
        <OgBackdrop />
        <div style={{ display: "flex", flexDirection: "column", padding: "72px 80px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <OgLogo size={68} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "Display", fontSize: 34 }}>{site.name}</span>
              <span style={{ fontSize: 18, letterSpacing: 4, color: C.goldLight, textTransform: "uppercase" }}>{site.city}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 48, fontFamily: "Display", fontSize: 66, lineHeight: 1.12 }}>
            <span>No one in our community</span>
            <span style={{ display: "flex", gap: 17 }}>
              should face <span style={{ color: C.goldLight }}>illness</span>
            </span>
            <span style={{ display: "flex", gap: 17 }}>
              or <span style={{ color: C.goldLight }}>loss</span> alone.
            </span>
          </div>
          <div style={{ display: "flex", marginTop: "auto", marginBottom: 24, alignItems: "center", gap: 16, fontSize: 26 }}>
            <span style={{ background: C.gold, color: C.ink, padding: "10px 24px", borderRadius: 999, fontWeight: 700 }}>
              Free text alerts
            </span>
            <span style={{ color: "rgba(248,243,234,0.85)" }}>Janazah · Visiting the sick · {siteHost}</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
