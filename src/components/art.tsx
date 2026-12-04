/* Hand-drawn SVG illustrations used across the site. Pure SVG: crisp at any size, no image files. */

type ArtProps = { className?: string; id?: string };

const STARS: [number, number, number][] = [
  [80, 70, 1.4], [160, 140, 1], [240, 60, 1.6], [330, 180, 1], [420, 90, 1.2], [520, 40, 1.6], [600, 150, 1],
  [690, 80, 1.3], [760, 210, 0.9], [840, 50, 1.5], [910, 130, 1], [1010, 70, 1.2], [1090, 190, 1], [1250, 60, 1.4],
  [1330, 150, 1.1], [1400, 90, 1.5], [120, 250, 0.9], [470, 260, 1], [650, 300, 0.8], [1370, 260, 0.9], [300, 330, 0.8],
  [560, 210, 1.1], [980, 250, 0.9], [1180, 290, 0.8], [40, 180, 1], [1290, 230, 1.2],
];

export function HeroScene({ className, id = "hero", crop = "xMidYMax slice" }: ArtProps & { crop?: string }) {
  const p = (s: string) => `${id}-${s}`;
  return (
    <svg viewBox="0 0 1440 720" preserveAspectRatio={crop} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={p("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#081d1c" />
          <stop offset="0.38" stopColor="#0f302e" />
          <stop offset="0.6" stopColor="#2b4e4a" />
          <stop offset="0.74" stopColor="#8a7466" />
          <stop offset="0.82" stopColor="#d39874" />
          <stop offset="0.86" stopColor="#efc28c" />
        </linearGradient>
        <radialGradient id={p("sun")} cx="0.66" cy="0.82" r="0.45">
          <stop offset="0" stopColor="#ffe2a8" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#f0b47f" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f0b47f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={p("water")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#36504b" />
          <stop offset="0.4" stopColor="#15332f" />
          <stop offset="1" stopColor="#081d1c" />
        </linearGradient>
        <linearGradient id={p("beam")} x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
          <stop offset="0" stopColor="#ffe7b0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe7b0" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={p("window")} cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor="#fff1c9" />
          <stop offset="1" stopColor="#e7b764" />
        </radialGradient>
        <radialGradient id={p("halo")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd98f" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd98f" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1440" height="720" fill={`url(#${p("sky")})`} />
      <rect width="1440" height="720" fill={`url(#${p("sun")})`} />

      {/* stars */}
      <g fill="#fff8e6">
        {STARS.map(([x, y, r], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            className="animate-twinkle"
            style={{ animationDelay: `${(i * 0.37) % 3}s` }}
          />
        ))}
      </g>

      {/* crescent moon */}
      <g transform="translate(1190 135)">
        <circle r="70" fill={`url(#${p("halo")})`} />
        <path d="M14,-30a32,32 0 1 0 0,60a26,26 0 1 1 0,-60z" fill="#f6dc9f" />
      </g>

      {/* distant hills (Dartmouth shore) */}
      <path
        d="M0,560 C120,540 220,548 330,536 C460,522 560,540 680,532 C820,522 900,540 1040,530 C1180,520 1300,538 1440,528 L1440,600 L0,600Z"
        fill="#4a5f59"
        opacity="0.55"
      />
      {/* low city skyline */}
      <g fill="#24413d">
        <path d="M0,600V568h40v-14h26v14h30v-24h22v24h40v-10h34v10h60v-30h18v30h44v-18h30v18h70v-12h40v12h60V600Z" />
        <path d="M1180,600v-26h36v-16h24v16h40v-30h20v30h48v-12h40v12h52V600Z" />
      </g>

      {/* the masjid */}
      <g fill="#0d2826">
        {/* minarets */}
        <g>
          <rect x="804" y="352" width="22" height="226" />
          <rect x="798" y="398" width="34" height="8" rx="2" />
          <rect x="801" y="346" width="28" height="10" rx="2" />
          <path d="M803,346 L815,300 L827,346Z" />
          <rect x="814" y="282" width="2" height="22" />
          <rect x="1134" y="352" width="22" height="226" />
          <rect x="1128" y="398" width="34" height="8" rx="2" />
          <rect x="1131" y="346" width="28" height="10" rx="2" />
          <path d="M1133,346 L1145,300 L1157,346Z" />
          <rect x="1144" y="282" width="2" height="22" />
        </g>
        {/* side domes */}
        <path d="M860,480 C860,448 884,432 902,420 C920,432 944,448 944,480Z" />
        <path d="M1016,480 C1016,448 1040,432 1058,420 C1076,432 1100,448 1100,480Z" />
        {/* drum + main dome */}
        <rect x="900" y="452" width="160" height="22" />
        <path d="M904,456 C904,384 948,350 980,320 C1012,350 1056,384 1056,456Z" />
        <rect x="979" y="282" width="2.5" height="40" />
        <path d="M986,276a8,8 0 1 0 0,14a6.5,6.5 0 1 1 0,-14z" fill="#e7c67f" />
        {/* hall */}
        <rect x="846" y="474" width="268" height="104" />
        <rect x="838" y="470" width="284" height="8" rx="2" />
      </g>
      {/* lit windows */}
      <g fill={`url(#${p("window")})`} className="animate-glow">
        {[872, 912, 952, 992, 1032, 1072].map((x) => (
          <path key={x} d={`M${x},560v-38a8,10 0 0 1 16,0v38z`} />
        ))}
        <path d="M968,470v-34a12,14 0 0 1 24,0v34z" />
        <rect x="811" y="416" width="8" height="14" rx="4" />
        <rect x="1141" y="416" width="8" height="14" rx="4" />
      </g>
      <ellipse cx="980" cy="530" rx="190" ry="70" fill={`url(#${p("halo")})`} opacity="0.45" />

      {/* lighthouse on the rocks */}
      <g>
        <path d="M1240,600 C1260,560 1300,552 1330,560 C1370,566 1400,580 1440,578 L1440,600Z" fill="#0d2826" />
        <path d="M1316,566 L1322,470 L1338,470 L1344,566Z" fill="#e9e1d2" />
        <path d="M1318,540 L1342,540 L1343,552 L1317,552Z M1320,505 L1340,505 L1341,516 L1319,516Z" fill="#b5524a" />
        <rect x="1318" y="458" width="24" height="14" fill="#fff1c9" className="animate-glow" />
        <path d="M1314,458 L1330,440 L1346,458Z" fill="#b5524a" />
        <path d="M1330,465 L1640,420 L1640,515Z" fill={`url(#${p("beam")})`} opacity="0.6" className="animate-glow" />
      </g>

      {/* harbour */}
      <rect y="578" width="1440" height="142" fill={`url(#${p("water")})`} />
      <g stroke="#ffd98f" strokeLinecap="round" opacity="0.7">
        {[600, 616, 632, 650, 670, 694].map((y, i) => (
          <line key={y} x1={930 - i * 10 - (i % 2) * 14} x2={1030 + i * 8 + (i % 2) * 10} y1={y} y2={y} strokeWidth={2.4 - i * 0.3} opacity={0.9 - i * 0.13} />
        ))}
        {[606, 628, 652].map((y, i) => (
          <line key={y} x1={1318 - i * 6} x2={1344 + i * 6} y1={y} y2={y} strokeWidth="1.6" opacity={0.7 - i * 0.2} />
        ))}
      </g>
      <g stroke="#9fb6ad" strokeLinecap="round" opacity="0.25" strokeWidth="1.2">
        <line x1="120" x2="260" y1="612" y2="612" />
        <line x1="380" x2="470" y1="640" y2="640" />
        <line x1="560" x2="720" y1="604" y2="604" />
        <line x1="200" x2="300" y1="680" y2="680" />
        <line x1="1180" x2="1260" y1="660" y2="660" />
      </g>
    </svg>
  );
}

export function Lantern({ className, id = "lantern" }: ArtProps) {
  const p = (s: string) => `${id}-${s}`;
  return (
    <svg viewBox="0 0 80 200" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={p("light")} cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#fff4d2" />
          <stop offset="0.6" stopColor="#f2c46d" />
          <stop offset="1" stopColor="#c3923a" />
        </radialGradient>
        <radialGradient id={p("halo")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd98f" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffd98f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <line x1="40" y1="0" x2="40" y2="62" stroke="#c3923a" strokeWidth="1.5" />
      <circle cx="40" cy="128" r="40" fill={`url(#${p("halo")})`} className="animate-glow" />
      <path d="M40,62 l6,8 h-12z" fill="#c3923a" />
      <path d="M26,74 h28 l4,10 h-36z" fill="#a87a2c" />
      <path d="M22,84 h36 c6,16 8,36 0,64 h-36 c-8,-28 -6,-48 0,-64z" fill={`url(#${p("light")})`} />
      <g stroke="#a87a2c" strokeWidth="1.6" fill="none">
        <path d="M40,84 v64" />
        <path d="M22,84 c-6,16 -8,36 0,64 M58,84 c6,16 8,36 0,64" />
        <path d="M30,84 c-4,16 -4,40 0,64 M50,84 c4,16 4,40 0,64" opacity="0.6" />
      </g>
      <path d="M20,148 h40 l-6,10 h-28z" fill="#a87a2c" />
      <path d="M34,158 h12 l-6,12z" fill="#c3923a" />
    </svg>
  );
}

/** Arched-window frame shared by the feature illustrations. */
function Arch({ id, children, from, to }: { id: string; children: React.ReactNode; from: string; to: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d="M20,300 V130 C20,60 80,26 150,10 C220,26 280,60 280,130 V300Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="300" height="300" fill={`url(#${id}-bg)`} />
        {children}
      </g>
      <path
        d="M20,300 V130 C20,60 80,26 150,10 C220,26 280,60 280,130 V300"
        fill="none"
        stroke="#c3923a"
        strokeWidth="3"
      />
      <path
        d="M8,300 V128 C8,52 74,14 150,-4 C226,14 292,52 292,128 V300"
        fill="none"
        stroke="#c3923a"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
    </>
  );
}

export function SickVisitArt({ className, id = "sick" }: ArtProps) {
  return (
    <svg viewBox="-10 -10 320 320" className={className} aria-hidden="true">
      <Arch id={id} from="#fbe7cf" to="#f6d3b0">
        {/* morning sun */}
        <circle cx="210" cy="96" r="46" fill="#fff3d8" opacity="0.9" />
        <circle cx="210" cy="96" r="70" fill="#fff3d8" opacity="0.35" />
        {/* soft light rays */}
        <path d="M210,96 L40,300 L120,300Z M210,96 L170,300 L250,300Z" fill="#fff8ea" opacity="0.35" />
        {/* windowsill */}
        <rect x="0" y="236" width="300" height="70" fill="#e8c9a3" />
        <rect x="0" y="230" width="300" height="10" fill="#d9b38a" />
        {/* vase + tulips */}
        <g>
          <path d="M98,230 c-14,-6 -16,-40 -4,-56 h32 c12,16 10,50 -4,56z" fill="#1c6b58" />
          <path d="M100,180 h28" stroke="#134640" strokeWidth="3" />
          <path d="M106,174 C100,140 86,120 78,100 M114,174 C114,130 118,100 124,80 M120,174 C130,140 146,124 158,108" stroke="#2f8f74" strokeWidth="3" fill="none" />
          <path d="M100,148 c-18,-6 -24,-20 -22,-32 c10,6 20,16 22,32z M122,140 c16,-10 30,-10 38,-4 c-10,8 -24,10 -38,4z" fill="#2f8f74" />
          <path d="M68,104 c-2,-14 4,-24 10,-28 c6,4 12,14 10,28 c-4,6 -16,6 -20,0z" fill="#c97b73" />
          <path d="M114,84 c-2,-14 4,-24 10,-28 c6,4 12,14 10,28 c-4,6 -16,6 -20,0z" fill="#e3a07a" />
          <path d="M150,112 c-2,-14 4,-24 10,-28 c6,4 12,14 10,28 c-4,6 -16,6 -20,0z" fill="#c97b73" />
        </g>
        {/* tea cup with steam */}
        <g>
          <path d="M180,230 h52 l-6,-34 h-40z" fill="#fffaf0" />
          <path d="M226,204 c14,0 14,18 0,18" stroke="#fffaf0" strokeWidth="5" fill="none" />
          <path d="M187,212 h38" stroke="#c3923a" strokeWidth="2" />
          <ellipse cx="206" cy="232" rx="36" ry="5" fill="#d9b38a" />
          <g stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85" className="animate-float">
            <path d="M196,186 c-8,-10 8,-16 0,-28" />
            <path d="M212,182 c-8,-10 8,-16 0,-30" />
          </g>
        </g>
        {/* little heart note */}
        <g transform="translate(246 150) rotate(8)">
          <rect x="-18" y="-14" width="36" height="28" rx="4" fill="#fffaf0" />
          <path d="M0,6 c-10,-6 -10,-14 -4,-14 c2,0 4,2 4,4 c0,-2 2,-4 4,-4 c6,0 6,8 -4,14z" fill="#c97b73" />
        </g>
      </Arch>
    </svg>
  );
}

export function JanazahArt({ className, id = "janazah" }: ArtProps) {
  return (
    <svg viewBox="-10 -10 320 320" className={className} aria-hidden="true">
      <Arch id={id} from="#0b2423" to="#2b4e4a">
        <g fill="#fff8e6">
          {[[50, 70], [90, 40], [240, 60], [200, 120], [70, 140], [260, 150], [130, 90], [170, 50]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 1.8} className="animate-twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
          ))}
        </g>
        {/* ascending path of light */}
        <path d="M150,300 C150,240 120,200 150,150 C175,110 160,80 150,50" stroke="#e7c67f" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="2 8" fill="none" strokeLinecap="round" />
        <g transform="translate(150 70)">
          <circle r="34" fill="#ffd98f" opacity="0.18" />
          <path d="M8,-18a19,19 0 1 0 0,36a15,15 0 1 1 0,-36z" fill="#f6dc9f" />
        </g>
        {/* horizon glow */}
        <ellipse cx="150" cy="250" rx="180" ry="50" fill="#e7c67f" opacity="0.12" />
        {/* hills & cypress trees */}
        <path d="M0,240 C60,220 110,232 150,224 C200,214 250,228 300,218 V300 H0Z" fill="#1c3f3b" />
        <path d="M0,268 C70,252 130,262 170,256 C220,248 260,258 300,250 V300 H0Z" fill="#0d2826" />
        <g fill="#0d2826">
          <path d="M56,262 c-8,-20 -6,-48 4,-66 c10,18 12,46 4,66z" />
          <path d="M80,258 c-6,-16 -5,-36 3,-50 c8,14 9,34 3,50z" />
          <path d="M232,254 c-8,-22 -6,-52 4,-72 c10,20 12,50 4,72z" />
        </g>
        {/* small masjid silhouette */}
        <g fill="#0d2826" transform="translate(130 196)">
          <path d="M0,56 V30 C0,16 10,8 20,0 C30,8 40,16 40,30 V56Z" />
          <rect x="-14" y="30" width="68" height="30" />
          <rect x="48" y="8" width="6" height="52" />
          <path d="M47,8 l4,-12 l4,12z" />
          <path d="M16,60 v-14 a4,5 0 0 1 8,0 v14z" fill="#f2c46d" />
        </g>
      </Arch>
    </svg>
  );
}

/** “…like a seed that sprouts seven ears; in every ear a hundred grains.” (Qur’an 2:261) */
export function SeedArt({ className, id = "seed" }: ArtProps) {
  const ears = [-54, -36, -18, 0, 18, 36, 54];
  return (
    <svg viewBox="-10 -10 320 320" className={className} aria-hidden="true">
      <Arch id={id} from="#fdf3df" to="#f1dcb5">
        <circle cx="150" cy="120" r="80" fill="#fff6dd" opacity="0.8" />
        <circle cx="150" cy="120" r="120" fill="#fff6dd" opacity="0.35" />
        <path d="M0,262 C80,246 220,246 300,262 V300 H0Z" fill="#c8a46b" />
        <path d="M0,276 C90,264 210,264 300,276 V300 H0Z" fill="#a8844f" />
        <ellipse cx="150" cy="262" rx="16" ry="7" fill="#7a5a2e" />
        <g transform="translate(150 260)">
          {ears.map((angle, i) => {
            const len = 150 - Math.abs(angle) * 0.9;
            return (
              <g key={i} transform={`rotate(${angle * 0.7})`}>
                <path d={`M0,0 C${angle * 0.1},-${len * 0.4} ${angle * 0.15},-${len * 0.7} 0,-${len}`} stroke="#1c6b58" strokeWidth="2.6" fill="none" />
                <g transform={`translate(0 -${len})`}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <g key={j}>
                      <ellipse cx="-5" cy={j * 7 + 4} rx="4" ry="7" transform={`rotate(-25 -5 ${j * 7 + 4})`} fill="#c3923a" />
                      <ellipse cx="5" cy={j * 7 + 4} rx="4" ry="7" transform={`rotate(25 5 ${j * 7 + 4})`} fill="#d9aa52" />
                    </g>
                  ))}
                  <path d="M0,0 L0,-12" stroke="#c3923a" strokeWidth="1.4" />
                </g>
              </g>
            );
          })}
          <path d="M0,-20 c-22,-6 -34,-22 -36,-38 c18,4 32,18 36,38z" fill="#2f8f74" />
          <path d="M0,-30 c22,-8 36,-24 40,-40 c-18,2 -34,18 -40,40z" fill="#2f8f74" />
        </g>
      </Arch>
    </svg>
  );
}

export function PhoneArt({ className, id = "phone" }: ArtProps) {
  return (
    <svg viewBox="-10 -10 320 320" className={className} aria-hidden="true">
      <Arch id={id} from="#d9ede4" to="#b8dccd">
        <circle cx="240" cy="80" r="60" fill="#ffffff" opacity="0.35" />
        <circle cx="60" cy="220" r="80" fill="#ffffff" opacity="0.25" />
        <g transform="translate(88 58) rotate(-6)">
          <rect width="124" height="236" rx="22" fill="#0f302e" />
          <rect x="7" y="7" width="110" height="222" rx="16" fill="#f8f3ea" />
          <rect x="44" y="14" width="36" height="6" rx="3" fill="#0f302e" />
          <rect x="16" y="38" width="80" height="34" rx="10" fill="#1c6b58" />
          <rect x="24" y="47" width="60" height="4" rx="2" fill="#d9ede4" />
          <rect x="24" y="57" width="44" height="4" rx="2" fill="#d9ede4" opacity="0.7" />
          <rect x="16" y="80" width="90" height="44" rx="10" fill="#ffffff" />
          <rect x="24" y="89" width="70" height="4" rx="2" fill="#c3923a" />
          <rect x="24" y="99" width="60" height="4" rx="2" fill="#5d6b66" opacity="0.5" />
          <rect x="24" y="109" width="40" height="4" rx="2" fill="#5d6b66" opacity="0.5" />
          <rect x="16" y="132" width="76" height="34" rx="10" fill="#1c6b58" />
          <rect x="24" y="141" width="56" height="4" rx="2" fill="#d9ede4" />
          <rect x="24" y="151" width="38" height="4" rx="2" fill="#d9ede4" opacity="0.7" />
        </g>
        {/* notification badge */}
        <g transform="translate(206 70)" className="animate-float">
          <circle r="22" fill="#c3923a" />
          <path d="M-8,4 v-6 a8,8 0 0 1 16,0 v6 l3,3 h-22z M-3,10 a3,3 0 0 0 6,0" fill="#fff8e6" />
        </g>
        <g fill="#c3923a" opacity="0.8">
          <circle cx="60" cy="90" r="3" />
          <circle cx="250" cy="200" r="4" />
          <circle cx="70" cy="160" r="2" />
        </g>
      </Arch>
    </svg>
  );
}

/**
 * The Halifax Muslim mark: two people shoulder to shoulder whose bodies form a mihrab arch,
 * with a crescent in the doorway between them. Figures use currentColor; the crescent uses `accent`.
 */
export function LogoMark({ className, accent = "var(--color-gold-light)" }: { className?: string; accent?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="21.5" cy="11.5" r="6.6" fill="currentColor" />
      <circle cx="42.5" cy="11.5" r="6.6" fill="currentColor" />
      <path d="M4,62 C4,40.5 10,26.5 21.6,21.6 C25.6,20 29.4,20.8 32,23 C26.2,31 23.6,44 23.6,62 Z" fill="currentColor" />
      <path d="M60,62 C60,40.5 54,26.5 42.4,21.6 C38.4,20 34.6,20.8 32,23 C37.8,31 40.4,44 40.4,62 Z" fill="currentColor" />
      <path d="M36.6,47.6 a6.2,6.2 0 1 1 -1.5,-9.5 a5,5 0 1 0 1.5,9.5 Z" fill={accent} />
    </svg>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 24" className={className} aria-hidden="true">
      <path d="M0,12 H96 M144,12 H240" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
      <g transform="translate(120 12)" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M-7,-7H7V7H-7Z" />
        <path d="M0,-9.9L9.9,0L0,9.9L-9.9,0Z" />
      </g>
      <circle cx="102" cy="12" r="2" fill="currentColor" />
      <circle cx="138" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

/**
 * A row of pointed arches, like a masjid arcade, used as the top edge of a coloured section.
 * Place it directly above the section and give it that section's background colour as text colour.
 */
export function ArchEdge({ className = "", id = "arch-edge" }: { className?: string; id?: string }) {
  return (
    <svg className={`block h-5 w-full sm:h-7 ${className}`} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id={id} width="56" height="100%" patternUnits="userSpaceOnUse" viewBox="0 0 56 28" preserveAspectRatio="none">
          <path d="M0,28 V20 C0,11 14,5 28,0 C42,5 56,11 56,20 V28 Z" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
