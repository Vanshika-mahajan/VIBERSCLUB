"use client";

import { useId } from "react";
import s from "./vibeyArt.module.css";

/**
 * Vibey, the same character as on Vibers Connect (ARPIT, 2026-12-09: "I want the same Vibey, just
 * different poses, and fully animated movement as a character"): a round little Viber in a cream knit
 * beanie with a pom-pom, goggles on the beanie, tan headphones, a chunky cream sweater, a brown knit scarf
 * and a backpack with a bedroll. Drawn in code with every part separate (head, eyes, pom-pom, scarf tail,
 * both arms, both legs), so each pose is the character moving as a whole: breathing, blinking, bobbing,
 * plus the pose's own action.
 */
export type VibeyPose = "glide" | "host" | "wave" | "week" | "trail" | "gig" | "seek" | "camp";

const CREAM = "#F2E8DA";
const CREAM_D = "#E3D4C0";
const CREAM_L = "#FAF4EA";
const TAN = "#C79C6E";
const TAN_D = "#A97C50";
const BROWN = "#7A4B2C";
const BROWN_D = "#5C3720";
const PACK = "#8B5A36";
const INK = "#22160F";

/** shoulder angles in degrees (0 points down; more turns the left hand outward, less the right) */
const ARMS: Record<VibeyPose, [number, number] | null> = {
  glide: [165, -165],
  host: [64, -30],
  wave: [22, -145],
  week: [-40, 40],
  trail: [-34, 34],
  gig: [140, -140],
  seek: [20, -100],
  camp: null,
};

function Arm({ x, angle, side }: { x: number; angle: number; side: "l" | "r" }) {
  return (
    <g transform={`translate(${x} 146)`}>
      <g className={`${s.arm} ${s[side]}`} style={{ transform: `rotate(${angle}deg)` }}>
        <rect x="-8.5" y="-4" width="17" height="30" rx="8.5" fill={CREAM} stroke="#B89878" strokeWidth="1.6" />
        <path d="M-7 8 h14 M-7 14 h14" stroke={CREAM_D} strokeWidth="1.2" />
        <circle cx="0" cy="29" r="8.5" fill={CREAM_D} stroke="#B89878" strokeWidth="1.6" />
        <circle cx="-2.5" cy="27" r="2.5" fill={CREAM_L} opacity=".7" />
      </g>
    </g>
  );
}

function Leg({ x, side }: { x: number; side: "l" | "r" }) {
  return (
    <g transform={`translate(${x} 184)`}>
      <g className={`${s.leg} ${s[side === "l" ? "ll" : "lr"]}`}>
        <rect x="-8" y="-4" width="16" height="22" rx="7" fill={CREAM} stroke={CREAM_D} strokeWidth="1" />
        <ellipse cx="0" cy="20" rx="11" ry="7" fill={BROWN} />
        <ellipse cx="-3" cy="17.5" rx="4" ry="2" fill="#9A6A45" />
      </g>
    </g>
  );
}

export function VibeyArt({ pose, className }: { pose: VibeyPose; className?: string }) {
  const id = useId().replace(/:/g, "");
  const arms = ARMS[pose];
  const asleep = pose === "camp";
  return (
    <svg viewBox="0 0 200 230" className={`${s.vibey} ${s[pose]} ${className ?? ""}`} aria-hidden="true">
      <defs>
        <radialGradient id={`face${id}`} cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor="#FCEFE3" />
          <stop offset="1" stopColor="#EFCDB4" />
        </radialGradient>
        <radialGradient id={`knit${id}`} cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor={CREAM_L} />
          <stop offset="1" stopColor={CREAM_D} />
        </radialGradient>
        <pattern id={`rib${id}`} width="5" height="10" patternUnits="userSpaceOnUse">
          <path d="M2.5 0 V10" stroke={CREAM_D} strokeWidth="1.4" />
        </pattern>
        <radialGradient id={`ground${id}`}>
          <stop offset="0" stopColor="#2A1B13" stopOpacity=".22" />
          <stop offset="1" stopColor="#2A1B13" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* a soft shadow on the ground (not in the air) */}
      {pose !== "glide" && <ellipse className={s.shadow} cx="100" cy="212" rx="48" ry="8" fill={`url(#ground${id})`} />}

      <g className={s.whole}>
        {/* backpack and bedroll behind */}
        {!asleep && (
          <g className={s.pack}>
            <rect x="56" y="132" width="88" height="56" rx="18" fill={PACK} />
            <rect x="52" y="122" width="96" height="18" rx="9" fill={CREAM_D} />
            <path d="M64 122 v18 M136 122 v18" stroke={BROWN_D} strokeWidth="3" />
          </g>
        )}

        {!asleep && (
          <>
            <Leg x={88} side="l" />
            <Leg x={112} side="r" />
          </>
        )}

        {/* body: chunky knit sweater, breathing */}
        <g className={s.body}>
          <rect x="66" y="132" width="68" height="58" rx="26" fill={`url(#knit${id})`} />
          <rect x="66" y="132" width="68" height="58" rx="26" fill={`url(#rib${id})`} opacity=".55" />
          <rect x="72" y="178" width="56" height="10" rx="5" fill={CREAM_D} />
          {/* backpack straps */}
          <path d="M76 136 Q74 160 80 182 M124 136 Q126 160 120 182" stroke={PACK} strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>

        {pose === "host" && (
          <g className={s.prop}>
            <rect x="34" y="156" width="58" height="7" rx="3" fill="#6B4328" transform="rotate(-14 92 160)" />
            <rect x="30" y="167" width="13" height="9" rx="2" fill="#4E2F1C" transform="rotate(-14 36 171)" />
            <ellipse cx="106" cy="168" rx="22" ry="17" fill={TAN} />
            <ellipse cx="106" cy="168" rx="22" ry="17" fill="none" stroke={TAN_D} strokeWidth="2" />
            <ellipse cx="106" cy="168" rx="6.5" ry="5.5" fill={INK} />
          </g>
        )}

        {asleep && (
          <g className={s.bag}>
            <rect x="48" y="132" width="104" height="80" rx="36" fill="#879A6B" />
            <path d="M58 154 Q100 166 142 154" stroke="#5F6E45" strokeWidth="3" fill="none" />
            <path d="M56 180 Q100 192 144 180" stroke="#5F6E45" strokeWidth="2" fill="none" opacity=".6" />
          </g>
        )}

        {arms && (
          <>
            <Arm x={72} angle={arms[0]} side="l" />
            <Arm x={128} angle={arms[1]} side="r" />
          </>
        )}

        {pose === "week" && (
          <g className={s.prop}>
            <rect x="88" y="162" width="24" height="36" rx="5" fill={INK} />
            <rect x="91" y="166" width="18" height="26" rx="2" fill={CREAM_L} />
            <rect x="94" y="170" width="12" height="4" fill="#D5851F" />
            <rect x="94" y="177" width="9" height="3" fill="#879A6B" />
            <rect x="94" y="183" width="11" height="3" fill="#879A6B" />
          </g>
        )}
        {pose === "trail" && (
          <g className={s.prop}>
            <path d="M70 156 L90 150 L110 156 L130 150 L130 186 L110 192 L90 186 L70 192 Z" fill="#F3E6C9" stroke={TAN_D} strokeWidth="1.4" />
            <path d="M90 150 V186 M110 156 V192" stroke={TAN_D} strokeWidth="0.9" opacity=".6" />
            <path d="M76 180 C86 168 96 178 104 166 S118 160 122 156" stroke="#D5851F" strokeWidth="2" strokeDasharray="3 3" fill="none" />
            <circle cx="122" cy="156" r="3" fill="#B3261E" />
          </g>
        )}
        {pose === "seek" && (
          <g className={s.prop}>
            <line x1="168" y1="112" x2="184" y2="128" stroke="#6B4328" strokeWidth="6" strokeLinecap="round" />
            <circle cx="160" cy="104" r="14" fill="rgb(255 255 255 / .5)" stroke={TAN_D} strokeWidth="4" />
          </g>
        )}

        {/* scarf, with a tail that swings */}
        <g className={s.scarf}>
          <rect x="68" y="124" width="64" height="16" rx="8" fill={BROWN} />
          <path d="M72 128 h56 M72 134 h56" stroke={BROWN_D} strokeWidth="1.2" opacity=".7" />
          <g className={s.tail}>
            <rect x="108" y="132" width="14" height="28" rx="5" fill={BROWN} />
            <path d="M109 156 h12" stroke={BROWN_D} strokeWidth="2" strokeDasharray="2 2" />
          </g>
        </g>

        {/* head */}
        <g className={s.head}>
          <circle cx="100" cy="86" r="50" fill={`url(#face${id})`} />
          {asleep ? (
            <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M76 96 Q83 101 90 96" />
              <path d="M110 96 Q117 101 124 96" />
            </g>
          ) : pose === "gig" || pose === "host" ? (
            // happy closed eyes while making music
            <g stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" className={s.eyes}>
              <path d="M76 96 Q83 88 90 96" />
              <path d="M110 96 Q117 88 124 96" />
            </g>
          ) : (
            <g className={s.eyes}>
              <ellipse cx="83" cy="94" rx="7" ry="9" fill={INK} />
              <ellipse cx="117" cy="94" rx="7" ry="9" fill={INK} />
              <circle cx="85.5" cy="90.5" r="2.6" fill="#fff" />
              <circle cx="119.5" cy="90.5" r="2.6" fill="#fff" />
              <circle cx="81" cy="97" r="1.2" fill="#fff" opacity=".8" />
              <circle cx="115" cy="97" r="1.2" fill="#fff" opacity=".8" />
            </g>
          )}
          <ellipse cx="71" cy="106" rx="8" ry="5" fill="#F2A99A" opacity=".6" />
          <ellipse cx="129" cy="106" rx="8" ry="5" fill="#F2A99A" opacity=".6" />
          {asleep ? (
            <circle cx="100" cy="110" r="2.4" fill={INK} />
          ) : (
            <path className={s.mouth} d="M93 106 q3.5 4 7 0 q3.5 4 7 0" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          )}

          {/* the cream knit beanie, its ribbed band, the goggles and the pom-pom */}
          <path d="M48 84 Q46 30 100 26 Q154 30 152 84 Q100 68 48 84 Z" fill={`url(#knit${id})`} />
          <path d="M66 46 Q100 34 134 46 M58 62 Q100 48 142 62" stroke={CREAM_D} strokeWidth="1.6" fill="none" />
          <path d="M47 84 Q100 66 153 84 L153 96 Q100 78 47 96 Z" fill={CREAM_D} />
          <path d="M47 84 Q100 66 153 84 L153 96 Q100 78 47 96 Z" fill={`url(#rib${id})`} />
          <path d="M52 66 Q100 50 148 66" stroke={BROWN_D} strokeWidth="4" fill="none" />
          <g>
            <rect x="74" y="46" width="24" height="17" rx="8" fill="#3B2B22" stroke={TAN_D} strokeWidth="2.5" />
            <rect x="102" y="46" width="24" height="17" rx="8" fill="#3B2B22" stroke={TAN_D} strokeWidth="2.5" />
            <path d="M78 51 l6 -2 M106 51 l6 -2" stroke="#fff" strokeWidth="2" opacity=".55" strokeLinecap="round" />
          </g>
          <g className={s.pom}>
            <circle cx="132" cy="28" r="13" fill={CREAM_L} />
            <path d="M124 24 l4 3 M134 18 l1 5 M138 30 l-4 -1 M128 34 l2 -4" stroke={CREAM_D} strokeWidth="1.6" strokeLinecap="round" />
          </g>

          {/* headphones over the beanie */}
          <path d="M50 96 Q46 22 100 18 Q154 22 150 96" stroke={TAN_D} strokeWidth="6" fill="none" />
          <ellipse cx="50" cy="100" rx="13" ry="17" fill={TAN} />
          <ellipse cx="53" cy="100" rx="8" ry="12" fill={CREAM_L} />
          <ellipse cx="150" cy="100" rx="13" ry="17" fill={TAN} />
          <ellipse cx="147" cy="100" rx="8" ry="12" fill={CREAM_L} />
        </g>
      </g>
    </svg>
  );
}
