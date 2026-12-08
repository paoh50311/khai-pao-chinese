import type { BilingualText, LangDisplayMode } from '../types';

interface BilingualProps {
  text: BilingualText;
  mode: LangDisplayMode;
  className?: string;
  paoClassName?: string;
  myClassName?: string;
  inline?: boolean;
  separator?: string;
}

export function Bilingual({
  text,
  mode,
  className = '',
  paoClassName = '',
  myClassName = 'opacity-80 text-[0.9em]',
  inline = false,
  separator = ' · ',
}: BilingualProps) {
  if (mode === 'pao') {
    return <span className={`font-myanmar ${className} ${paoClassName}`}>{text.pao}</span>;
  }
  if (mode === 'burmese') {
    return <span className={`font-myanmar ${className} ${myClassName}`}>{text.my}</span>;
  }
  if (inline) {
    return (
      <span className={`font-myanmar ${className}`}>
        <span className={paoClassName}>{text.pao}</span>
        <span className="opacity-45 mx-0.5" aria-hidden="true">
          {separator}
        </span>
        <span className={myClassName}>{text.my}</span>
      </span>
    );
  }
  return (
    <span className={`flex flex-col ${className}`}>
      <span className={`font-myanmar leading-snug ${paoClassName}`}>{text.pao}</span>
      <span className={`font-myanmar leading-snug ${myClassName}`}>{text.my}</span>
    </span>
  );
}

interface PronunciationLinesProps {
  pinyin?: string;
  paoPron: string;
  burmesePron: string;
  mode: LangDisplayMode;
  compact?: boolean;
  centered?: boolean;
}

/**
 * Clean, unboxed pronunciation lines (Pinyin + Pa'O + Burmese) with quiet color-coded labels.
 */
export function PronunciationLines({
  pinyin,
  paoPron,
  burmesePron,
  mode,
  compact = false,
  centered = false,
}: PronunciationLinesProps) {
  const align = centered ? 'items-center text-center' : 'items-start text-left';
  const size = compact ? 'text-[11px] leading-snug' : 'text-xs sm:text-[13px] leading-relaxed';

  return (
    <div className={`flex flex-col gap-0.5 ${align}`}>
      {pinyin && (
        <span className={`${compact ? 'text-[11px]' : 'text-xs'} font-medium text-[#8C7E71] tracking-wide`}>
          {pinyin}
        </span>
      )}
      {(mode === 'both' || mode === 'pao') && (
        <span className={`font-myanmar ${size} text-[#0F766E] font-medium`}>
          <span className="text-[10px] opacity-75 mr-1">ပအိုဝ်ႏ:</span>
          {paoPron}
        </span>
      )}
      {(mode === 'both' || mode === 'burmese') && (
        <span className={`font-myanmar ${size} text-[#B45309] font-medium`}>
          <span className="text-[10px] opacity-75 mr-1">မြန်မာ:</span>
          {burmesePron}
        </span>
      )}
    </div>
  );
}
