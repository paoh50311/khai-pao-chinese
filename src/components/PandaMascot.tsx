interface PandaMascotProps {
  pose?: 'neutral' | 'headphones' | 'happy' | 'oops' | 'portrait';
  variant?: 'cici' | 'ming' | 'mei';
  className?: string;
}

const PALETTES = {
  cici: { mask: '#D94B57', suit: '#D94B57', suitDark: '#B33540', strap: '#F26B76' },
  ming: { mask: '#2B8E70', suit: '#2B8E70', suitDark: '#1F6D55', strap: '#4BB393' },
  mei: { mask: '#E08B26', suit: '#E08B26', suitDark: '#B86B12', strap: '#F5AD52' },
};

export function PandaMascot({ pose = 'neutral', variant = 'cici', className = 'w-24 h-24' }: PandaMascotProps) {
  const colors = PALETTES[variant];

  return (
    <svg viewBox="0 0 140 155" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Ground shadow */}
      {pose !== 'portrait' && <ellipse cx="70" cy="146" rx="34" ry="6" fill="#2A211B" fillOpacity="0.08" />}

      {/* Body */}
      <g>
        {/* Left & Right feet */}
        {pose !== 'portrait' && (
          <>
            <ellipse cx="53" cy="140" rx="13" ry="7" fill="#3B3532" />
            <ellipse cx="87" cy="140" rx="13" ry="7" fill="#3B3532" />
          </>
        )}

        {/* Arms */}
        {pose === 'happy' ? (
          <>
            <path d="M40 105 C22 92, 20 75, 30 70 C38 66, 46 82, 49 95 Z" fill="#3B3532" />
            <path d="M100 105 C118 92, 120 75, 110 70 C102 66, 94 82, 91 95 Z" fill="#3B3532" />
          </>
        ) : (
          <>
            <ellipse cx="38" cy="112" rx="10" ry="18" transform="rotate(18 38 112)" fill="#3B3532" />
            <ellipse cx="102" cy="112" rx="10" ry="18" transform="rotate(-18 102 112)" fill="#3B3532" />
          </>
        )}

        {/* Torso */}
        <path
          d="M44 92 C40 104, 40 128, 46 135 C52 141, 88 141, 94 135 C100 128, 100 104, 96 92 Z"
          fill="#FFFFFF"
          stroke="#D7CEC4"
          strokeWidth="2"
        />

        {/* Cute Overalls */}
        <path
          d="M44 109 L96 109 C98 122, 96 134, 90 137 L74 137 L70 128 L66 137 L50 137 C44 134, 42 122, 44 109 Z"
          fill={colors.suit}
        />
        <rect x="52" y="96" width="8" height="17" rx="3" fill={colors.strap} />
        <rect x="80" y="96" width="8" height="17" rx="3" fill={colors.strap} />
        <circle cx="56" cy="110" r="2.2" fill="#FFF7E8" />
        <circle cx="84" cy="110" r="2.2" fill="#FFF7E8" />
        {/* Pocket */}
        <path d="M59 116 H81 V124 C81 128, 59 128, 59 124 Z" fill={colors.suitDark} fillOpacity="0.45" />
      </g>

      {/* Headphone band behind/over head */}
      {pose === 'headphones' && (
        <path
          d="M24 58 C24 14, 116 14, 116 58"
          stroke="#49423E"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Ears */}
      <circle cx="34" cy="30" r="15" fill="#2E2927" />
      <circle cx="35" cy="31" r="7" fill="#4B4340" />
      <circle cx="106" cy="30" r="15" fill="#2E2927" />
      <circle cx="105" cy="31" r="7" fill="#4B4340" />

      {/* Fluffy Head */}
      <ellipse cx="70" cy="60" rx="45" ry="37" fill="#FFFFFF" stroke="#D9D0C5" strokeWidth="2" />
      {/* Little top tuft */}
      <path d="M64 24 Q70 16 74 23 Q78 18 79 25" stroke="#D9D0C5" strokeWidth="2" strokeLinecap="round" fill="#FFFFFF" />

      {/* Opera-inspired Eye Mask Patches (signature look from user's video) */}
      <path
        d="M32 52 C38 42, 57 44, 62 56 C63 65, 52 72, 41 68 C33 65, 29 57, 32 52 Z"
        fill={colors.mask}
      />
      <path
        d="M108 52 C102 42, 83 44, 78 56 C77 65, 88 72, 99 68 C107 65, 111 57, 108 52 Z"
        fill={colors.mask}
      />
      {/* Winged flare accents */}
      <path d="M32 50 L25 44 L36 47 Z" fill={colors.mask} />
      <path d="M108 50 L115 44 L104 47 Z" fill={colors.mask} />

      {/* Eyes */}
      {pose === 'happy' ? (
        <>
          <path d="M41 59 Q48 51 55 59" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M85 59 Q92 51 99 59" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : pose === 'oops' ? (
        <>
          <ellipse cx="48" cy="58" rx="8.5" ry="9" fill="#FFFFFF" />
          <ellipse cx="92" cy="58" rx="8.5" ry="9" fill="#FFFFFF" />
          <circle cx="49" cy="60" r="5" fill="#2A1C19" />
          <circle cx="91" cy="60" r="5" fill="#2A1C19" />
          <circle cx="47" cy="57" r="2" fill="#FFFFFF" />
          <circle cx="89" cy="57" r="2" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <ellipse cx="48" cy="58" rx="9" ry="9.5" fill="#FFFFFF" />
          <ellipse cx="92" cy="58" rx="9" ry="9.5" fill="#FFFFFF" />
          <circle cx="49.5" cy="58" r="6" fill="#2E1A18" />
          <circle cx="90.5" cy="58" r="6" fill="#2E1A18" />
          <circle cx="47" cy="55" r="2.3" fill="#FFFFFF" />
          <circle cx="88" cy="55" r="2.3" fill="#FFFFFF" />
          <circle cx="52" cy="61" r="1.1" fill="#FFFFFF" />
          <circle cx="93" cy="61" r="1.1" fill="#FFFFFF" />
        </>
      )}

      {/* Soft blush */}
      <ellipse cx="38" cy="72" rx="5.5" ry="3" fill="#F8A1A8" fillOpacity="0.45" />
      <ellipse cx="102" cy="72" rx="5.5" ry="3" fill="#F8A1A8" fillOpacity="0.45" />

      {/* Nose & Mouth */}
      <path d="M66 68 Q70 66 74 68 Q72 72 70 72 Q68 72 66 68 Z" fill="#2E2927" />
      {pose === 'happy' ? (
        <path d="M62 74 Q70 83 78 74 Z" fill="#E86A74" stroke="#2E2927" strokeWidth="1.5" />
      ) : pose === 'oops' ? (
        <circle cx="70" cy="77" r="3" fill="#E86A74" stroke="#2E2927" strokeWidth="1.5" />
      ) : (
        <path
          d="M62 75 Q66 79 70 75 Q74 79 78 75"
          stroke="#2E2927"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Headphone ear cups */}
      {pose === 'headphones' && (
        <>
          <rect x="16" y="48" width="13" height="26" rx="6.5" fill="#D9D3CC" stroke="#49423E" strokeWidth="2" />
          <rect x="111" y="48" width="13" height="26" rx="6.5" fill="#D9D3CC" stroke="#49423E" strokeWidth="2" />
          <rect x="20" y="54" width="4" height="14" rx="2" fill={colors.mask} />
          <rect x="116" y="54" width="4" height="14" rx="2" fill={colors.mask} />
        </>
      )}

      {/* Happy sparkle stars */}
      {pose === 'happy' && (
        <>
          <path d="M18 42 L21 48 L27 51 L21 54 L18 60 L15 54 L9 51 L15 48 Z" fill="#F59E2D" />
          <path d="M122 36 L124 41 L129 43 L124 45 L122 50 L120 45 L115 43 L120 41 Z" fill="#3BB26B" />
        </>
      )}
    </svg>
  );
}
