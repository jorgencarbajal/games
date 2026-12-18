import type { Coin, Outcome } from "@/lib/twelve-coins";

// The balance scale, drawn in SVG so every part shares one coordinate system
// and the pans stay attached to the beam at any screen width.
//
// Purely presentational: it draws whatever coins it is given and tilts to
// `tilt`. The game component decides what those are.

const VIEW_W = 440;
const VIEW_H = 230;
const PIVOT = { x: 220, y: 56 };
const HALF_BEAM = 150; // pivot to the point a pan hangs from
const TILT_DEG = 9;

const COIN_R = 10;
const COIN_GAP = 22; // centre-to-centre
const PER_ROW = 4;
const STRING_DROP = 72; // beam end to the rim of the dish

type Props = {
  left: Coin[];
  right: Coin[];
  /** null = level, which is how the scale rests when the pans have changed since the last weighing. */
  tilt: Outcome | null;
};

export function Scale({ left, right, tilt }: Props) {
  // SVG's y axis points down, so a positive (clockwise) rotation lowers the
  // right end of the beam and a negative one lowers the left end.
  const angle = tilt === "left-down" ? -TILT_DEG : tilt === "right-down" ? TILT_DEG : 0;
  const rad = (angle * Math.PI) / 180;
  const dx = HALF_BEAM * Math.cos(rad);
  const dy = HALF_BEAM * Math.sin(rad);
  const leftEnd = { x: PIVOT.x - dx, y: PIVOT.y - dy };
  const rightEnd = { x: PIVOT.x + dx, y: PIVOT.y + dy };

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="w-full max-w-xl mx-auto text-muted"
      role="img"
      aria-label={describeScale(left, right, tilt)}
    >
      {/* Stand */}
      <line x1={PIVOT.x} y1={PIVOT.y} x2={PIVOT.x} y2={VIEW_H - 18} stroke="currentColor" strokeWidth={6} />
      <rect x={PIVOT.x - 60} y={VIEW_H - 18} width={120} height={10} rx={4} fill="currentColor" />

      {/* Beam: rotates around the pivot. transformBox lets transformOrigin use viewBox units. */}
      <g
        className="transition-transform duration-700 ease-out motion-reduce:transition-none"
        style={{
          transform: `rotate(${angle}deg)`,
          transformOrigin: `${PIVOT.x}px ${PIVOT.y}px`,
          transformBox: "view-box",
        }}
      >
        <rect x={PIVOT.x - HALF_BEAM - 6} y={PIVOT.y - 3} width={HALF_BEAM * 2 + 12} height={6} rx={3} fill="currentColor" />
      </g>
      <circle cx={PIVOT.x} cy={PIVOT.y} r={7} fill="var(--accent)" />

      <PanGroup at={leftEnd} coins={left} />
      <PanGroup at={rightEnd} coins={right} />
    </svg>
  );
}

function PanGroup({ at, coins }: { at: { x: number; y: number }; coins: Coin[] }) {
  return (
    // The pan slides to wherever the beam end is. Inside this group, (0, 0) is
    // the hanging point, so the drawing below never changes.
    <g
      className="transition-transform duration-700 ease-out motion-reduce:transition-none"
      style={{ transform: `translate(${at.x}px, ${at.y}px)` }}
    >
      <line x1={0} y1={0} x2={-52} y2={STRING_DROP} stroke="currentColor" strokeWidth={1.5} />
      <line x1={0} y1={0} x2={52} y2={STRING_DROP} stroke="currentColor" strokeWidth={1.5} />
      <path d={`M -58 ${STRING_DROP} Q 0 ${STRING_DROP + 30} 58 ${STRING_DROP} Z`} fill="currentColor" />

      {coins.map((coin, i) => {
        const row = Math.floor(i / PER_ROW);
        const col = i % PER_ROW;
        const inThisRow = Math.min(PER_ROW, coins.length - row * PER_ROW);
        const x = (col - (inThisRow - 1) / 2) * COIN_GAP;
        const y = STRING_DROP - COIN_R - 1 - row * (COIN_R * 2 - 2);
        return (
          <g key={coin}>
            <circle cx={x} cy={y} r={COIN_R} fill="var(--coin)" stroke="var(--coin-edge)" strokeWidth={1.5} />
            <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--coin-fg)">
              {coin}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Text alternative for screen readers, since the drawing itself is an image. */
function describeScale(left: Coin[], right: Coin[], tilt: Outcome | null): string {
  const pan = (coins: Coin[]) => (coins.length ? coins.join(", ") : "nothing");
  const state =
    tilt === "left-down" ? "The left side is down." :
    tilt === "right-down" ? "The right side is down." :
    tilt === "balanced" ? "The scale is balanced." :
    "The scale has not been used with these coins.";
  return `Balance scale. Left pan: ${pan(left)}. Right pan: ${pan(right)}. ${state}`;
}
