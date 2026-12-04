import { ImageResponse } from "next/og";
import { OgLogo } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iPhone/iPad: the mark on a full-bleed pine tile (iOS rounds the corners itself). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#134640" }}>
        <OgLogo size={180} square />
      </div>
    ),
    size,
  );
}
