import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "./config";
import { LOGO_ARCHES, LOGO_ARCH_WIDTH, LOGO_GLASS, LOGO_LANTERN, LOGO_VIEWBOX } from "./logo";

/* Shared pieces for the link-preview images shown when the site is shared on WhatsApp, Facebook, etc. */

export const OG_SIZE = { width: 1200, height: 630 };

export const C = {
  ink: "#0b2423",
  pine: "#134640",
  sand: "#f8f3ea",
  gold: "#c3923a",
  goldLight: "#e7c67f",
  dusk: "#e3a07a",
};

export async function ogFonts() {
  const dir = join(process.cwd(), "assets/og");
  const [display, sans, sansBold] = await Promise.all([
    readFile(join(dir, "fraunces-latin-600-normal.woff")),
    readFile(join(dir, "ibm-plex-sans-arabic-latin-500-normal.woff")),
    readFile(join(dir, "ibm-plex-sans-arabic-latin-700-normal.woff")),
  ]);
  return [
    { name: "Display", data: display, weight: 600 as const, style: "normal" as const },
    { name: "Sans", data: sans, weight: 500 as const, style: "normal" as const },
    { name: "Sans", data: sansBold, weight: 700 as const, style: "normal" as const },
  ];
}

export const siteHost = site.url.replace(/^https?:\/\//, "");

/** The brand mark on its pine tile (see components/art.tsx LogoMark). */
export function OgLogo({ size = 64, square = false }: { size?: number; square?: boolean }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: square ? 0 : size * 0.26,
        background: C.pine,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={size * 0.72} height={size * 0.72} viewBox={LOGO_VIEWBOX}>
        <path d={LOGO_ARCHES} fill="none" stroke={C.sand} strokeWidth={LOGO_ARCH_WIDTH} strokeLinejoin="round" />
        <path d={LOGO_LANTERN} fill={C.goldLight} />
        <path d={LOGO_GLASS} fill="#fff6dc" />
      </svg>
    </div>
  );
}

/** Faint geometric pattern and a row of masjid arches along the bottom. */
export function OgBackdrop() {
  const tiles = [];
  for (let x = 0; x < 1200; x += 120) for (let y = 0; y < 630; y += 120) tiles.push([x, y]);
  const arches = [];
  for (let x = 0; x < 1200; x += 60) arches.push(x);
  return (
    <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
      <defs>
        <radialGradient id="glow" cx="0.85" cy="0.1" r="0.7">
          <stop offset="0" stopColor={C.dusk} stopOpacity="0.28" />
          <stop offset="1" stopColor={C.dusk} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill={C.ink} />
      <rect width="1200" height="630" fill="url(#glow)" />
      {tiles.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x + 60} ${y + 60})`} fill="none" stroke={C.goldLight} strokeOpacity="0.07">
          <path d="M-22,-22H22V22H-22Z" />
          <path d="M0,-31L31,0L0,31L-31,0Z" />
        </g>
      ))}
      {arches.map((x) => (
        <path key={x} d={`M${x},630 V612 C${x},603 ${x + 15},597 ${x + 30},592 C${x + 45},597 ${x + 60},603 ${x + 60},612 V630 Z`} fill={C.gold} />
      ))}
    </svg>
  );
}
