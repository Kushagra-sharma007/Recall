import type { ReactElement } from 'react';

/** One ring per review. The dots turn clockwise and get brighter, as the memory gets stronger. */
const REVIEW_RINGS = [
  { label: '1d', radius: 38, x: -19, y: -33, opacity: 0.45 },
  { label: '3d', radius: 61, x: 18, y: -58, opacity: 0.55 },
  { label: '7d', radius: 84, x: 75, y: -37, opacity: 0.7 },
  { label: '15d', radius: 107, x: 100, y: 38, opacity: 0.85 },
  { label: '30d', radius: 130, x: 49, y: 120, opacity: 1 },
] as const;

/** The picture on Login and Sign up: the reviews of a question move further and further away. */
export function ReviewRings(): ReactElement {
  return (
    <div className="relative mx-auto size-68" aria-hidden="true">
      <div className="absolute -inset-8 bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--primary)_16%,transparent),transparent)]" />
      <div className="absolute -inset-4 mask-radial-from-20% mask-radial-to-100% mask-radial-closest-side bg-[radial-gradient(var(--track)_1px,transparent_1px)] bg-size-[20px_20px]" />
      <svg viewBox="-136 -136 272 272" className="relative size-full">
        {REVIEW_RINGS.map(({ label, radius }) => (
          <circle key={label} r={radius} className="fill-none stroke-border" />
        ))}
        <circle r="5" className="fill-primary" />
        {REVIEW_RINGS.map(({ label, x, y, opacity }) => (
          <g key={label}>
            <circle cx={x} cy={y} r="3.5" opacity={opacity} className="fill-primary" />
            <text x={x} y={y} dx="12" dy="4" className="fill-muted-foreground text-[11px]">
              {label}
            </text>
          </g>
        ))}
        <circle cx="49" cy="120" r="8" className="fill-none stroke-primary/50" />
      </svg>
    </div>
  );
}
