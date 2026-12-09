"use client";

import s from "./vibeyArt.module.css";

/**
 * Our own Vibey (ARPIT, 2026-12-09: "make your own Vibey and animate it to different poses"), drawn for
 * Vibers Club in code: a round little Viber in a sage bucket hat with an amber band, an espresso puffer
 * jacket, an amber scarf and a club pin. Arms, head and eyes are separate parts, so every pose is the
 * same character moving, not a new picture.
 */
export type VibeyPose = "glide" | "host" | "wave" | "week" | "trail" | "gig" | "seek" | "camp";

const SKIN = "#F4D7BC";
const JACKET = "#4A3226";
const JACKET_LINE = "#6B4A38";
const SAGE = "#879A6B";
const SAGE_DEEP = "#5F6E45";
const AMBER = "#D5851F";
const INK = "#2A1B13";

/** shoulder angles in degrees (0 points down; more turns the hand outward on the left, inward on the right) */
const ARMS: Record<VibeyPose, [number, number] | null> = {
  glide: [160, -160],
  host: [62, -28],
  wave: [18, -140],
  week: [-38, 38],
  trail: [-30, 30],
  gig: [140, -140],
  seek: [18, -100],
  camp: null,
};

function Arm({ x, angle, side }: { x: number; angle: number; side: "l" | "r" }) {
  return (
    <g transform={`translate(${x} 128)`}>
      <g className={`${s.arm} ${s[side]}`} style={{ transform: `rotate(${angle}deg)` }}>
        <rect x="-7.5" y="-2" width="15" height="38" rx="7.5" fill={JACKET} />
        <path d="M-7 14 h14 M-7 24 h14" stroke={JACKET_LINE} strokeWidth="1.4" />
        <circle cx="0" cy="40" r="7.5" fill={SKIN} />
      </g>
    </g>
  );
}

export function VibeyArt({ pose, className }: { pose: VibeyPose; className?: string }) {
  const arms = ARMS[pose];
  const asleep = pose === "camp";
  return (
    <svg viewBox="0 0 200 220" className={`${s.vibey} ${s[pose]} ${className ?? ""}`} aria-hidden="true">
      {/* legs and shoes */}
      {!asleep && (
        <g className={s.legs}>
          <rect x="80" y="168" width="15" height="34" rx="7" fill={SAGE_DEEP} />
          <rect x="105" y="168" width="15" height="34" rx="7" fill={SAGE_DEEP} />
          <ellipse cx="86" cy="204" rx="11" ry="6" fill={INK} />
          <ellipse cx="114" cy="204" rx="11" ry="6" fill={INK} />
        </g>
      )}


      {/* body: a puffer jacket with quilting, a scarf and the club pin */}
      <g className={s.body}>
        <rect x="64" y="114" width="72" height="64" rx="28" fill={JACKET} />
        <path d="M70 136 Q100 142 130 136 M68 154 Q100 160 132 154" stroke={JACKET_LINE} strokeWidth="2" fill="none" />
        <path d="M100 118 V176" stroke={JACKET_LINE} strokeWidth="1.5" />
        <rect x="74" y="110" width="52" height="13" rx="6.5" fill={AMBER} />
        <rect x="112" y="118" width="11" height="24" rx="4" fill={AMBER} transform="rotate(8 117 120)" />
        <circle cx="86" cy="140" r="5" fill="#F7F2E8" />
        <text x="86" y="142.6" textAnchor="middle" fontSize="7" fontWeight="800" fill={INK} fontFamily="sans-serif">
          V
        </text>
      </g>

      {/* the guitar, held across the jacket */}
      {pose === "host" && (
        <g className={s.prop}>
          <rect x="40" y="150" width="56" height="7" rx="3" fill="#7a5134" transform="rotate(-14 92 154)" />
          <rect x="36" y="160" width="12" height="9" rx="2" fill="#5a3a26" transform="rotate(-14 42 164)" />
          <ellipse cx="104" cy="160" rx="22" ry="17" fill={AMBER} />
          <ellipse cx="104" cy="160" rx="7" ry="6" fill={INK} />
        </g>
      )}
      {asleep && (
        <g className={s.bag}>
          <rect x="52" y="128" width="96" height="80" rx="34" fill={SAGE} />
          <path d="M60 150 Q100 160 140 150" stroke={SAGE_DEEP} strokeWidth="3" fill="none" />
          <path d="M58 175 Q100 185 142 175" stroke={SAGE_DEEP} strokeWidth="2" fill="none" opacity=".6" />
        </g>
      )}

      {arms && (
        <>
          <Arm x={70} angle={arms[0]} side="l" />
          <Arm x={130} angle={arms[1]} side="r" />
        </>
      )}

      {/* things held in front of the hands */}
      {pose === "week" && (
        <g className={s.prop}>
          <rect x="88" y="150" width="24" height="38" rx="4" fill={INK} />
          <rect x="91" y="154" width="18" height="28" rx="2" fill="#F7F2E8" />
          <rect x="94" y="158" width="12" height="4" fill={AMBER} />
          <rect x="94" y="165" width="9" height="3" fill={SAGE} />
          <rect x="94" y="171" width="11" height="3" fill={SAGE} />
        </g>
      )}
      {pose === "trail" && (
        <g className={s.prop}>
          <path d="M72 146 L92 140 L108 146 L128 140 L128 178 L108 184 L92 178 L72 184 Z" fill="#F3E6C9" stroke={INK} strokeWidth="1.2" />
          <path d="M92 140 V178 M108 146 V184" stroke={INK} strokeWidth="0.8" opacity=".5" />
          <path d="M78 172 C88 160 98 170 106 158 S120 152 122 148" stroke={AMBER} strokeWidth="2" strokeDasharray="3 3" fill="none" />
        </g>
      )}
      {pose === "seek" && (
        <g className={s.prop}>
          <line x1="170" y1="104" x2="186" y2="120" stroke="#7a5134" strokeWidth="6" strokeLinecap="round" />
          <circle cx="162" cy="96" r="14" fill="rgb(255 255 255 / .55)" stroke={INK} strokeWidth="4" />
        </g>
      )}

      {/* head */}
      <g className={s.head}>
        <circle cx="100" cy="76" r="44" fill={SKIN} />
        <path d="M60 66 Q70 44 100 42 Q130 44 140 66 Q124 58 112 64 Q100 52 86 62 Q72 56 60 66 Z" fill={INK} />
        {/* eyes: open, or sleepy lines */}
        {asleep ? (
          <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M78 84 Q84 89 90 84" />
            <path d="M110 84 Q116 89 122 84" />
          </g>
        ) : (
          <g className={s.eyes}>
            <ellipse cx="84" cy="82" rx="6.5" ry="8.5" fill={INK} />
            <ellipse cx="116" cy="82" rx="6.5" ry="8.5" fill={INK} />
            <circle cx="86.5" cy="78.5" r="2.4" fill="#fff" />
            <circle cx="118.5" cy="78.5" r="2.4" fill="#fff" />
          </g>
        )}
        <circle cx="74" cy="96" r="7" fill={AMBER} opacity=".3" />
        <circle cx="126" cy="96" r="7" fill={AMBER} opacity=".3" />
        {pose === "gig" || pose === "wave" ? (
          <path d="M92 97 Q100 108 108 97 Z" fill={INK} />
        ) : asleep ? (
          <circle cx="100" cy="100" r="2.5" fill={INK} />
        ) : (
          <path d="M93 98 Q100 104 107 98" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        )}
        {/* the sage bucket hat with its amber band */}
        <path d="M66 46 Q68 18 100 16 Q132 18 134 46 Z" fill={SAGE} />
        <rect x="66" y="38" width="68" height="8" fill={AMBER} />
        <ellipse cx="100" cy="47" rx="54" ry="10" fill={SAGE_DEEP} />
        <ellipse cx="100" cy="45" rx="50" ry="7" fill={SAGE} />
      </g>
    </svg>
  );
}
