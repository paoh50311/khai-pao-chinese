import type { LessonIconType } from '../types';

interface IsometricTileProps {
  icon: LessonIconType;
  state: 'active' | 'completed' | 'available';
  accentColor?: string;
}

export function IsometricTile({ icon, state }: IsometricTileProps) {
  const isLit = state === 'active' || state === 'completed';
  const rimColor =
    state === 'completed' ? '#2FA360' : state === 'active' ? '#EA8614' : '#857B72';
  const topStroke =
    state === 'completed' ? '#3BB26B' : state === 'active' ? '#F59E2D' : '#C9BFB3';
  const topFill = state === 'completed' ? '#F1FBF5' : state === 'active' ? '#FFFBF4' : '#FAF8F5';
  const iconFill =
    state === 'completed' ? '#3BB26B' : state === 'active' ? '#FFD447' : '#A69F97';
  const iconStroke =
    state === 'completed' ? '#1E7040' : state === 'active' ? '#C47E0B' : '#635C55';

  return (
    <svg viewBox="0 0 130 98" className="w-[116px] h-[88px] overflow-visible" fill="none" aria-hidden="true">
      {/* Ground drop shadow */}
      <path d="M65 88 L108 64 L65 40 L22 64 Z" fill="#2A211B" fillOpacity="0.09" />

      {/* Active bouncing bracket indicators like Screenshot 2 */}
      {state === 'active' && (
        <>
          <path
            d="M22 48 L12 56 L22 64"
            stroke="#F5B316"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M108 48 L118 56 L108 64"
            stroke="#F5B316"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {/* Isometric bottom slab */}
      <path
        d="M24 56 L65 80 L106 56 V63 L65 87 L24 63 Z"
        fill={rimColor}
      />

      {/* Isometric top diamond */}
      <path
        d="M65 32 L106 56 L65 80 L24 56 Z"
        fill={topFill}
        stroke={topStroke}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Icon floating on tile */}
      {icon === 'book' && (
        <g transform="translate(0 -6)">
          <path d="M65 24 L42 15 L47 46 L65 55 Z" fill="#FFE066" stroke="#B87609" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M65 24 L88 15 L83 46 L65 55 Z" fill="#F7C23C" stroke="#B87609" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M49 24 L60 28 M50 32 L60 36 M80 24 L70 28 M79 32 L70 36" stroke="#B87609" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {icon === 'star' && (
        <g transform="translate(0 -5)">
          <path
            d="M65 16 L72 30 L88 32 L76 43 L79 58 L65 50 L51 58 L54 43 L42 32 L58 30 Z"
            fill={iconFill}
            stroke={iconStroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {isLit && <path d="M65 23 L68 31 L76 32" stroke="#FFFDF5" strokeWidth="2.2" strokeLinecap="round" />}
        </g>
      )}

      {icon === 'blocks' && (
        <g transform="translate(0 -4)">
          <rect x="44" y="34" width="20" height="19" rx="3" fill={iconFill} stroke={iconStroke} strokeWidth="2.2" />
          <rect x="66" y="34" width="20" height="19" rx="3" fill={iconFill} stroke={iconStroke} strokeWidth="2.2" />
          <rect x="66" y="14" width="20" height="19" rx="3" fill={state === 'available' ? '#C2BBB3' : iconFill} stroke={iconStroke} strokeWidth="2.2" />
        </g>
      )}

      {icon === 'music' && (
        <g transform="translate(0 -6)">
          <circle cx="58" cy="46" r="13" fill={iconFill} stroke={iconStroke} strokeWidth="2.4" />
          <circle cx="58" cy="46" r="5" fill="#FFFFFF" fillOpacity="0.6" />
          <path d="M70 44 V18 L83 14 V23 L74 26 V44" fill={iconFill} stroke={iconStroke} strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      )}

      {icon === 'chat' && (
        <g transform="translate(0 -6)">
          <rect x="40" y="18" width="48" height="32" rx="14" fill={iconFill} stroke={iconStroke} strokeWidth="2.4" />
          <path d="M51 49 L45 58 L60 50 Z" fill={iconFill} stroke={iconStroke} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="53" cy="34" r="2.8" fill="#FFFFFF" />
          <circle cx="64" cy="34" r="2.8" fill="#FFFFFF" />
          <circle cx="75" cy="34" r="2.8" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
}
