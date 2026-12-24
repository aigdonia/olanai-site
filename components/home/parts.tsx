import React from 'react';
import { CONTOUR_PATHS } from './contourPaths';

/** The two hand-drawn rings of the OlanAI mark. */
export const Rings: React.FC<{ size: number; stroke?: number }> = ({ size, stroke = 4.5 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="#fff" strokeWidth={stroke} strokeLinecap="round" aria-hidden="true">
    <path d="M38.05 39.6A21 21 0 1 1 43.47 31.87" />
    <path d="M14.97 13.97A13.5 13.5 0 1 1 11.31 19.38" />
  </svg>
);

export const Wordmark: React.FC = () => (
  <>
    <Rings size={34} stroke={4} />
    <span className="font-mark text-[27px] font-bold tracking-[-0.5px]">olan<span className="text-[#8b4dff]">ai</span></span>
  </>
);

export const Arrow: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Topographic lines that fill the nearest positioned ancestor. */
export const Contours: React.FC<{ color: string; flip?: 'x' | 'y' }> = ({ color, flip }) => (
  <svg
    viewBox="0 0 1440 480"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
    stroke={color}
    strokeLinecap="round"
    aria-hidden="true"
    className={`absolute inset-0 size-full ${flip === 'x' ? '-scale-x-100' : flip === 'y' ? '-scale-y-100' : ''}`}
  >
    {CONTOUR_PATHS.map(([d, width, opacity]) => <path key={d} d={d} strokeWidth={width} opacity={opacity} />)}
  </svg>
);

/** Numbered progress ring; fills to `percent` once `on`. */
export const StepRing: React.FC<{ size: number; n: number; percent: number; on: boolean; delay?: number; bold?: boolean }> = ({ size, n, percent, on, delay = 0, bold }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" strokeWidth="6" strokeLinecap="round" aria-hidden="true">
    <circle cx="32" cy="32" r="27" stroke="var(--color-line)" />
    <circle
      className="oa-ring"
      cx="32"
      cy="32"
      r="27"
      stroke="var(--color-spark)"
      pathLength={100}
      strokeDasharray="100 100"
      transform="rotate(-90 32 32)"
      style={{ strokeDashoffset: on ? 100 - percent : 100, opacity: on ? 1 : 0, transitionDelay: `${on ? delay : 0}s` }}
    />
    <text x="32" y="39.5" textAnchor="middle" fill="#fff" fontWeight={bold ? 800 : 700} fontSize={bold ? 22 : 20}>{n}</text>
  </svg>
);
