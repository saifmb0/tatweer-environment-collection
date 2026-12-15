import type { PileSize } from '../types';

export function PalmFrondIllustration({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill="#E6F2EB" stroke="#CBE3D4" strokeWidth="1.5" />
      {/* Curved central stem (midrib) */}
      <path
        d="M15 49C22 38 33 26 49 16"
        stroke="#1F6B43"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Upper leaflets */}
      <path
        d="M24 38C21 30 22 23 26 18"
        stroke="#2B7F52"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M29 33C27 25 29 19 34 15"
        stroke="#1F6B43"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M35 28C34 21 37 16 42 13"
        stroke="#2B7F52"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M41 23C41 18 44 14 48 13"
        stroke="#1F6B43"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Lower leaflets */}
      <path
        d="M24 39C31 41 38 40 44 36"
        stroke="#1F6B43"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M30 33C37 34 43 32 48 28"
        stroke="#2B7F52"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M36 27C42 27 47 25 51 22"
        stroke="#1F6B43"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M19 44C26 47 33 47 39 44"
        stroke="#529B70"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Subtle sand accent */}
      <path
        d="M16 52H48"
        stroke="#D4C2A3"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

export function PileSizeIllustration({
  size,
  selected,
}: {
  size: PileSize;
  selected?: boolean;
}) {
  const leafDark = selected ? '#185736' : '#266343';
  const leafMid = selected ? '#277A4E' : '#4C8465';
  const leafLight = selected ? '#68B084' : '#7AA78C';
  const ground = selected ? '#C9DEC9' : '#E5DAC7';

  return (
    <svg
      viewBox="0 0 96 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-20 h-12 shrink-0"
      aria-hidden="true"
    >
      {/* Ground line */}
      <ellipse cx="48" cy="48" rx={size === 'small' ? 24 : size === 'medium' ? 32 : 40} ry="4.5" fill={ground} />

      {size === 'small' && (
        <>
          <path d="M30 46C36 37 47 33 62 36" stroke={leafDark} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M34 46C42 39 53 38 66 43" stroke={leafMid} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M28 43C38 41 49 41 59 46" stroke={leafLight} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M40 37L43 32M47 35L51 31M54 36L58 33" stroke={leafDark} strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}

      {size === 'medium' && (
        <>
          <path d="M22 46C31 32 48 26 70 32" stroke={leafDark} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M26 46C37 35 55 32 74 40" stroke={leafMid} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M20 42C34 38 52 38 68 46" stroke={leafLight} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M32 34C42 25 56 23 68 27" stroke={leafMid} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M38 29L41 23M47 26L51 21M57 26L62 22M30 37L32 31" stroke={leafDark} strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}

      {size === 'large' && (
        <>
          <path d="M14 46C26 26 52 17 80 26" stroke={leafDark} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M18 46C33 30 58 24 82 36" stroke={leafMid} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M12 43C30 36 56 35 78 46" stroke={leafLight} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 31C38 17 58 13 76 19" stroke={leafMid} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M32 23C44 12 60 10 72 14" stroke={leafDark} strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M36 18L39 11M46 14L50 8M56 13L61 8M65 15L70 11M26 27L28 20M20 35L21 29"
            stroke={leafDark}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
