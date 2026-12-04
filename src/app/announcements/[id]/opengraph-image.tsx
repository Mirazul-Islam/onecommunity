import { ImageResponse } from "next/og";
import { C, OG_SIZE, OgBackdrop, OgLogo, ogFonts, siteHost } from "@/lib/og";
import { getAnnouncement } from "@/lib/data";
import { formatEventDate } from "@/lib/announcements";
import { site } from "@/lib/config";

export const alt = "Community announcement";
export const size = OG_SIZE;
export const contentType = "image/png";

// The image renderer can't shape Arabic script, so names written in Arabic fall back to the generic card.
const ARABIC = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const a = Number.isInteger(id) ? await getAnnouncement(id).catch(() => null) : null;
  const isJanazah = a?.type === "janazah";
  const latinOnly = (v: string | null | undefined) => (v && !ARABIC.test(v) ? v : null);

  const name = latinOnly(a?.person_name);
  const subtitle = latinOnly(a?.subtitle);
  const when = a ? formatEventDate(a.event_at, "long") : null;
  const timeLine = [latinOnly(a?.event_note), when?.full].filter(Boolean).join(" · ");
  const place = latinOnly(a?.location);
  const label = !a ? "Community announcement" : isJanazah ? "Janazah prayer" : "Please visit the sick";
  const accent = isJanazah || !a ? C.goldLight : C.dusk;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "Sans", color: C.sand }}>
        <OgBackdrop />
        <div style={{ display: "flex", flexDirection: "column", padding: "64px 80px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <OgLogo size={52} />
            <span style={{ fontFamily: "Display", fontSize: 28 }}>{site.name}</span>
          </div>

          <div style={{ display: "flex", marginTop: 56 }}>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: 3,
                textTransform: "uppercase",
                color: accent,
                border: `2px solid ${accent}`,
                borderRadius: 999,
                padding: "8px 22px",
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: 999, background: accent }} />
              {label}
            </span>
          </div>

          <span style={{ fontFamily: "Display", fontSize: name && name.length > 22 ? 64 : 80, lineHeight: 1.1, marginTop: 28 }}>
            {name ?? (isJanazah ? "Janazah announcement" : "A member of our community needs us")}
          </span>
          {subtitle && <span style={{ fontSize: 30, marginTop: 10, color: "rgba(248,243,234,0.85)" }}>{subtitle}</span>}

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: "auto", marginBottom: 30, fontSize: 28 }}>
            {timeLine && <span>{timeLine}</span>}
            {place && <span style={{ color: "rgba(248,243,234,0.85)" }}>{place}</span>}
            <span style={{ color: C.goldLight, fontSize: 24, marginTop: 6 }}>Details, directions &amp; du‘as · {siteHost}</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
