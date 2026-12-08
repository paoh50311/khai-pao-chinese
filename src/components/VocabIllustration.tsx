import type { IllustrationKey } from '../types';

interface VocabIllustrationProps {
  name: IllustrationKey;
  className?: string;
}

export function VocabIllustration({ name, className = 'w-20 h-20' }: VocabIllustrationProps) {
  switch (name) {
    case 'rice':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="60" cy="84" rx="34" ry="6" fill="#2A211B" fillOpacity="0.08" />
          {/* Fluffy white rice mound */}
          <path
            d="M24 48 C24 27, 42 18, 60 18 C78 18, 96 27, 96 48 Z"
            fill="#FFFFFF"
            stroke="#596A80"
            strokeWidth="2.5"
          />
          <path d="M35 39 Q40 34 45 38 M52 30 Q57 25 63 30 M71 36 Q77 32 82 37 M44 44 Q49 41 53 45 M63 42 Q69 38 74 43" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="48" cy="34" r="1.6" fill="#CBD5E1" />
          <circle cx="69" cy="29" r="1.6" fill="#CBD5E1" />
          {/* Blue porcelain bowl */}
          <path
            d="M20 46 H100 C98 67, 83 78, 60 78 C37 78, 22 67, 20 46 Z"
            fill="#2980D9"
            stroke="#1D5C9E"
            strokeWidth="2.5"
          />
          <path d="M22 46 H98 C98 52, 82 55, 60 55 C38 55, 22 52, 22 46 Z" fill="#52A3F2" />
          <rect x="44" y="76" width="32" height="7" rx="3" fill="#1D5C9E" />
          <path d="M30 58 Q36 68 48 72" stroke="#7CC0FA" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'noodles':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="58" cy="84" rx="35" ry="6" fill="#2A211B" fillOpacity="0.08" />
          {/* Chopsticks */}
          <path d="M74 38 L104 12" stroke="#8C4E27" strokeWidth="5" strokeLinecap="round" />
          <path d="M80 42 L110 19" stroke="#A66033" strokeWidth="4.5" strokeLinecap="round" />
          {/* Bowl rim back */}
          <ellipse cx="58" cy="44" rx="38" ry="15" fill="#FDE6A8" stroke="#4D688A" strokeWidth="2.4" />
          {/* Broth */}
          <ellipse cx="58" cy="45" rx="33" ry="12" fill="#F29F3D" />
          {/* Golden wavy noodles */}
          <path d="M31 44 Q42 32 54 42 Q66 31 82 42" stroke="#FFD65C" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M30 48 Q45 38 60 47 Q72 39 85 47" stroke="#FFE27D" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M36 52 Q52 44 68 52 Q76 48 82 50" stroke="#F7C23C" strokeWidth="3.5" strokeLinecap="round" />
          {/* Toppings: bok choy + naruto/egg + chili */}
          <ellipse cx="44" cy="40" rx="8" ry="5" fill="#52B768" stroke="#2D7A3E" strokeWidth="1.5" />
          <ellipse cx="70" cy="39" rx="7" ry="4.5" fill="#FFFFFF" stroke="#D4C5B0" strokeWidth="1.4" />
          <circle cx="70" cy="39" r="2.6" fill="#F59E2D" />
          <circle cx="57" cy="44" r="2.2" fill="#E85A5A" />
          <circle cx="63" cy="47" r="2" fill="#3BB26B" />
          {/* Decorated ceramic bowl */}
          <path
            d="M20 44 C21 67, 36 79, 58 79 C80 79, 95 67, 96 44 C90 54, 76 58, 58 58 C40 58, 26 54, 20 44 Z"
            fill="#E7EFF7"
            stroke="#4D688A"
            strokeWidth="2.4"
          />
          <path d="M27 59 Q36 66 44 60 Q52 67 60 60 Q68 67 76 60 Q84 66 90 59" stroke="#4D7EB5" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="44" y="77" width="28" height="6" rx="2.5" fill="#4D688A" />
        </svg>
      );

    case 'dumpling':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="52" cy="80" rx="38" ry="8" fill="#2A211B" fillOpacity="0.08" />
          {/* Soy sauce dish */}
          <ellipse cx="96" cy="54" rx="15" ry="9" fill="#E8E1D8" stroke="#6E6257" strokeWidth="2" />
          <ellipse cx="96" cy="53" rx="10" ry="5.5" fill="#5C2D16" />
          <ellipse cx="93" cy="51.5" rx="3" ry="1.2" fill="#8C4E27" />
          {/* White plate */}
          <ellipse cx="51" cy="64" rx="39" ry="19" fill="#FFFFFF" stroke="#8C8277" strokeWidth="2.4" />
          <ellipse cx="51" cy="64" rx="30" ry="13" fill="#F5F1EB" />
          {/* 4 pleated dumplings */}
          {[
            { x: 38, y: 49, r: -12 },
            { x: 61, y: 48, r: 10 },
            { x: 35, y: 62, r: -6 },
            { x: 58, y: 63, r: 8 },
          ].map((d, i) => (
            <g key={i} transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}>
              <path
                d="M-16 4 C-15 -10, 15 -10, 16 4 C10 10, -10 10, -16 4 Z"
                fill="#FBEBD0"
                stroke="#8F6E47"
                strokeWidth="2"
              />
              <path d="M-9 -4 L-6 1 M-2 -6 L-1 0 M5 -5 L4 1 M10 -3 L8 2" stroke="#C7A275" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
        </svg>
      );

    case 'soup':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="60" cy="84" rx="32" ry="6" fill="#2A211B" fillOpacity="0.08" />
          {/* Steam */}
          <path d="M46 22 Q43 16 47 11 M60 19 Q57 12 61 7 M74 22 Q71 16 75 11" stroke="#D8CBB8" strokeWidth="2.2" strokeLinecap="round" />
          {/* Bowl top */}
          <ellipse cx="60" cy="40" rx="34" ry="14" fill="#FFFFFF" stroke="#5A7264" strokeWidth="2.4" />
          {/* Golden broth */}
          <ellipse cx="60" cy="41" rx="29" ry="11" fill="#F7D060" />
          {/* Carrots & scallions */}
          <circle cx="48" cy="40" r="4.5" fill="#F07B3F" />
          <circle cx="69" cy="42" r="4.5" fill="#F07B3F" />
          <ellipse cx="59" cy="37" rx="5.5" ry="3" fill="#4BA865" />
          <circle cx="56" cy="45" r="2.2" fill="#4BA865" />
          <circle cx="76" cy="38" r="2" fill="#FFFDF7" />
          {/* Bowl body */}
          <path
            d="M26 40 C27 65, 40 78, 60 78 C80 78, 93 65, 94 40 C86 50, 74 54, 60 54 C46 54, 34 50, 26 40 Z"
            fill="#F4FAF6"
            stroke="#5A7264"
            strokeWidth="2.4"
          />
          <circle cx="46" cy="64" r="3" fill="#77B58C" />
          <circle cx="60" cy="67" r="3.5" fill="#5C9E74" />
          <circle cx="74" cy="64" r="3" fill="#77B58C" />
          <rect x="46" y="76" width="28" height="6" rx="2.5" fill="#5A7264" />
        </svg>
      );

    case 'tea':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="84" rx="28" ry="6" fill="#2A211B" fillOpacity="0.08" />
          {/* Steam */}
          <path d="M47 18 Q44 12 48 8 M60 16 Q57 10 61 6" stroke="#C5D8B8" strokeWidth="2.2" strokeLinecap="round" />
          {/* Glass handle */}
          <path d="M80 35 C98 35, 98 63, 78 63" stroke="#5A8F73" strokeWidth="5" strokeLinecap="round" fill="none" />
          {/* Glass body */}
          <path d="M30 26 H82 L77 74 C76 79, 69 81, 56 81 C43 81, 36 79, 35 74 Z" fill="#E3F5E1" stroke="#4D8064" strokeWidth="2.4" />
          {/* Green tea liquid */}
          <path d="M33 36 H79 L75 73 C74 77, 67 79, 56 79 C45 79, 38 77, 37 73 Z" fill="#8CD457" />
          <ellipse cx="56" cy="36" rx="23" ry="5" fill="#B5E87E" />
          {/* Floating tea leaf */}
          <path d="M48 64 Q56 54 64 62 Q57 69 48 64 Z" fill="#3F7D2E" />
          {/* Glass highlight */}
          <path d="M38 34 L41 70" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.65" />
        </svg>
      );

    case 'water':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="60" cy="84" rx="26" ry="6" fill="#2A211B" fillOpacity="0.08" />
          <path d="M36 18 H84 L77 78 C76 81, 69 82, 60 82 C51 82, 44 81, 43 78 Z" fill="#EBF7FE" stroke="#4B8EB8" strokeWidth="2.4" />
          <path d="M39 36 Q50 32 60 36 Q70 40 81 36 L76 77 C75 79, 68 80, 60 80 C52 80, 45 79, 44 77 Z" fill="#63BDF2" />
          <circle cx="54" cy="58" r="3" fill="#D5F0FD" />
          <circle cx="67" cy="64" r="2.2" fill="#D5F0FD" />
          <circle cx="62" cy="48" r="1.8" fill="#FFFFFF" />
          <path d="M44 26 L48 72" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.7" />
        </svg>
      );

    case 'and':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="42" cy="48" r="22" fill="#FFE6BD" stroke="#F59E2D" strokeWidth="3" />
          <circle cx="78" cy="48" r="22" fill="#D6F5E4" stroke="#3BB26B" strokeWidth="3" />
          <path d="M54 48 H66 M60 42 V54" stroke="#2A211B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'delicious':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="50" r="32" fill="#FFE07D" stroke="#D48715" strokeWidth="2.5" />
          <path d="M44 43 Q49 36 54 43" stroke="#2A211B" strokeWidth="3" strokeLinecap="round" />
          <path d="M66 43 Q71 36 76 43" stroke="#2A211B" strokeWidth="3" strokeLinecap="round" />
          <path d="M45 55 Q60 70 75 55 Z" fill="#E85A5A" stroke="#2A211B" strokeWidth="2" />
          <path d="M63 62 C68 62, 72 68, 67 73 C62 76, 56 71, 59 64" fill="#F88B96" stroke="#2A211B" strokeWidth="1.8" />
          <circle cx="38" cy="53" r="4.5" fill="#F79B72" fillOpacity="0.6" />
          <circle cx="82" cy="53" r="4.5" fill="#F79B72" fillOpacity="0.6" />
          <path d="M95 22 L98 28 L104 30 L98 32 L95 38 L92 32 L86 30 L92 28 Z" fill="#F59E2D" />
        </svg>
      );

    case 'hello':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="34" fill="#FFF0E3" />
          {/* Friendly waving hand */}
          <path
            d="M44 68 C39 62, 37 52, 41 42 L44 30 C45 26, 50 26, 51 31 L50 43 L54 24 C55 20, 61 20, 61 25 L59 42 L65 25 C67 21, 72 23, 71 28 L66 44 L73 33 C76 29, 81 32, 78 37 L69 55 C74 52, 81 52, 80 57 C79 62, 70 72, 60 74 C52 76, 47 72, 44 68 Z"
            fill="#FFCB9A"
            stroke="#9E6234"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M26 30 Q22 38 26 46 M32 25 Q29 31 31 37" stroke="#F59E2D" strokeWidth="3" strokeLinecap="round" />
          <path d="M90 26 Q95 34 91 42" stroke="#F59E2D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'thanks':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="34" fill="#FDECEB" />
          {/* Heart */}
          <path
            d="M60 72 C60 72, 30 55, 30 37 C30 27, 38 21, 47 21 C53 21, 58 25, 60 30 C62 25, 67 21, 73 21 C82 21, 90 27, 90 37 C90 55, 60 72, 60 72 Z"
            fill="#EE6C75"
            stroke="#B83B45"
            strokeWidth="2.4"
          />
          <path d="M40 34 C41 29, 45 27, 49 28" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.7" />
        </svg>
      );

    case 'goodbye':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="34" fill="#E9F4FC" />
          <circle cx="60" cy="52" r="24" fill="#FFE082" stroke="#C98A1A" strokeWidth="2.4" />
          <path d="M51 47 Q54 43 57 47 M65 47 Q68 43 71 47" stroke="#2A211B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M51 58 Q60 65 69 58" stroke="#2A211B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M84 32 L96 24 M88 42 L100 40" stroke="#3B82A6" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'sorry':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="34" fill="#F2EFFA" />
          <circle cx="60" cy="50" r="25" fill="#FFD9A0" stroke="#A66D28" strokeWidth="2.4" />
          <path d="M46 42 L54 45 M74 42 L66 45" stroke="#2A211B" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="51" cy="50" r="3" fill="#2A211B" />
          <circle cx="69" cy="50" r="3" fill="#2A211B" />
          <path d="M52 63 Q60 57 68 63" stroke="#2A211B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M83 34 C83 34, 88 42, 88 45 C88 48, 85 50, 83 50 C81 50, 78 48, 78 45 C78 42, 83 34, 83 34 Z" fill="#63BDF2" />
        </svg>
      );

    case 'okay':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="32" fill="#EAF8F0" stroke="#3BB26B" strokeWidth="3" />
          <path d="M44 49 L55 60 L78 36" stroke="#288E51" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'welcome':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="33" fill="#FFF4E0" />
          <path d="M60 18 L66 36 L85 36 L70 47 L76 66 L60 55 L44 66 L50 47 L35 36 L54 36 Z" fill="#F5A623" stroke="#C4780B" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="53" cy="43" r="2.2" fill="#2A211B" />
          <circle cx="67" cy="43" r="2.2" fill="#2A211B" />
          <path d="M55 49 Q60 53 65 49" stroke="#2A211B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'cat':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M32 42 L28 18 L50 31 Z" fill="#F5B971" stroke="#8C5926" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M88 42 L92 18 L70 31 Z" fill="#F5B971" stroke="#8C5926" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M35 37 L33 25 L44 32 Z" fill="#F7A1A8" />
          <path d="M85 37 L87 25 L76 32 Z" fill="#F7A1A8" />
          <ellipse cx="60" cy="54" rx="31" ry="26" fill="#F7C98B" stroke="#8C5926" strokeWidth="2.4" />
          <path d="M55 29 V36 M60 28 V38 M65 29 V36" stroke="#C47E35" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="48" cy="52" r="4" fill="#2A211B" />
          <circle cx="72" cy="52" r="4" fill="#2A211B" />
          <circle cx="46.8" cy="50.5" r="1.4" fill="#FFFFFF" />
          <circle cx="70.8" cy="50.5" r="1.4" fill="#FFFFFF" />
          <polygon points="57,59 63,59 60,63" fill="#E87A84" />
          <path d="M53 65 Q56.5 68 60 64 Q63.5 68 67 65" stroke="#2A211B" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 54 L36 56 M22 61 L36 60 M98 54 L84 56 M98 61 L84 60" stroke="#8C5926" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'dog':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="30" cy="50" rx="11" ry="20" transform="rotate(14 30 50)" fill="#8C5832" stroke="#59351B" strokeWidth="2.3" />
          <ellipse cx="90" cy="50" rx="11" ry="20" transform="rotate(-14 90 50)" fill="#8C5832" stroke="#59351B" strokeWidth="2.3" />
          <ellipse cx="60" cy="52" rx="29" ry="27" fill="#D99B66" stroke="#59351B" strokeWidth="2.4" />
          <ellipse cx="60" cy="62" rx="16" ry="12" fill="#FBEAD6" />
          <circle cx="48" cy="47" r="4" fill="#2A211B" />
          <circle cx="72" cy="47" r="4" fill="#2A211B" />
          <ellipse cx="60" cy="56" rx="5.5" ry="3.8" fill="#2A211B" />
          <path d="M54 63 Q60 67 66 63" stroke="#2A211B" strokeWidth="2" strokeLinecap="round" />
          <path d="M57 65 Q60 74 63 65" fill="#EF7B86" stroke="#2A211B" strokeWidth="1.5" />
        </svg>
      );

    case 'bird':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="58" cy="56" rx="27" ry="21" fill="#5CB8E4" stroke="#2B6B8A" strokeWidth="2.4" />
          <path d="M35 56 L18 46 L23 62 Z" fill="#3B93BE" stroke="#2B6B8A" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="56" cy="59" rx="13" ry="9" fill="#8CD3F2" stroke="#2B6B8A" strokeWidth="2" />
          <circle cx="75" cy="44" r="15" fill="#5CB8E4" stroke="#2B6B8A" strokeWidth="2.4" />
          <circle cx="79" cy="41" r="3" fill="#2A211B" />
          <polygon points="89,41 102,46 89,50" fill="#F59E2D" stroke="#B86B12" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M52 76 V84 M64 76 V84" stroke="#C4780B" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'fish':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M84 48 L104 30 L100 48 L104 66 Z" fill="#F27D42" stroke="#9C4316" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="56" cy="48" rx="32" ry="20" fill="#FA9A56" stroke="#9C4316" strokeWidth="2.4" />
          <path d="M46 31 Q54 48 46 65" stroke="#FFFFFF" strokeWidth="5" strokeOpacity="0.85" />
          <path d="M64 31 Q71 48 64 65" stroke="#FFFFFF" strokeWidth="4" strokeOpacity="0.7" />
          <circle cx="36" cy="44" r="3.5" fill="#2A211B" />
          <circle cx="35" cy="43" r="1.2" fill="#FFFFFF" />
          <circle cx="17" cy="36" r="3.5" fill="#BEE7FA" />
          <circle cx="22" cy="26" r="2.2" fill="#BEE7FA" />
        </svg>
      );

    case 'dad':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="35" fill="#EAF2FA" />
          <path d="M34 82 C36 66, 84 66, 86 82 Z" fill="#3B6E9C" />
          <circle cx="60" cy="46" r="20" fill="#FAD0AC" stroke="#9C6B43" strokeWidth="2" />
          <path d="M40 42 C41 24, 79 24, 80 42 C72 34, 48 34, 40 42 Z" fill="#2E2622" />
          <rect x="46" y="42" width="11" height="8" rx="2.5" stroke="#2E2622" strokeWidth="2" fill="#FFFFFF" fillOpacity="0.5" />
          <rect x="63" y="42" width="11" height="8" rx="2.5" stroke="#2E2622" strokeWidth="2" fill="#FFFFFF" fillOpacity="0.5" />
          <path d="M57 46 H63" stroke="#2E2622" strokeWidth="2" />
          <path d="M53 56 Q60 61 67 56" stroke="#2E2622" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'mom':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="35" fill="#FDEEF0" />
          <circle cx="60" cy="42" r="24" fill="#3A2823" />
          <path d="M35 82 C38 66, 82 66, 85 82 Z" fill="#E06D7C" />
          <circle cx="60" cy="47" r="19" fill="#FCE0C8" stroke="#A67652" strokeWidth="2" />
          <path d="M41 44 Q52 33 60 36 Q68 33 79 44 C78 29, 42 29, 41 44 Z" fill="#3A2823" />
          <circle cx="53" cy="47" r="2.6" fill="#2A211B" />
          <circle cx="67" cy="47" r="2.6" fill="#2A211B" />
          <path d="M53 56 Q60 61 67 56" stroke="#B84B59" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'myanmar':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="18" y="20" width="84" height="56" rx="8" fill="#FFFFFF" stroke="#CFC6B8" strokeWidth="2.2" />
          <clipPath id="mm-flag">
            <rect x="19" y="21" width="82" height="54" rx="7" />
          </clipPath>
          <g clipPath="url(#mm-flag)">
            <rect x="19" y="21" width="82" height="18" fill="#FECB00" />
            <rect x="19" y="39" width="82" height="18" fill="#34B233" />
            <rect x="19" y="57" width="82" height="18" fill="#EA2839" />
            <path d="M60 28 L64.5 41.5 L78.5 41.5 L67.2 49.8 L71.5 63.2 L60 55 L48.5 63.2 L52.8 49.8 L41.5 41.5 L55.5 41.5 Z" fill="#FFFFFF" />
          </g>
        </svg>
      );

    case 'china':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="18" y="20" width="84" height="56" rx="8" fill="#DE2910" stroke="#B01F0C" strokeWidth="2.2" />
          <path d="M36 30 L38.5 37.5 L46.2 37.5 L40 42 L42.4 49.5 L36 44.8 L29.6 49.5 L32 42 L25.8 37.5 L33.5 37.5 Z" fill="#FFDE00" />
          <circle cx="51" cy="29" r="2.2" fill="#FFDE00" />
          <circle cx="56" cy="35" r="2.2" fill="#FFDE00" />
          <circle cx="56" cy="43" r="2.2" fill="#FFDE00" />
          <circle cx="51" cy="49" r="2.2" fill="#FFDE00" />
        </svg>
      );

    case 'friend':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="44" cy="40" r="14" fill="#FAD4B2" stroke="#8C5D38" strokeWidth="2" />
          <circle cx="76" cy="40" r="14" fill="#F5C59F" stroke="#8C5D38" strokeWidth="2" />
          <path d="M24 76 C26 58, 62 58, 64 76 Z" fill="#F59E2D" />
          <path d="M56 76 C58 58, 94 58, 96 76 Z" fill="#3BB26B" />
          <path d="M60 22 C60 22, 53 17, 53 13 C53 10.5, 55.2 9, 57.5 9 C59 9, 60 10.2, 60 10.2 C60 10.2, 61 9, 62.5 9 C64.8 9, 67 10.5, 67 13 C67 17, 60 22, 60 22 Z" fill="#E85A5A" />
        </svg>
      );

    case 'me':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="32" fill="#FFF3E0" stroke="#F59E2D" strokeWidth="2.4" />
          <circle cx="60" cy="38" r="12" fill="#2A211B" />
          <path d="M40 71 C43 56, 77 56, 80 71" fill="#F59E2D" />
        </svg>
      );

    case 'you':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="32" fill="#E7F6EE" stroke="#3BB26B" strokeWidth="2.4" />
          <circle cx="60" cy="38" r="12" fill="#2A211B" />
          <path d="M40 71 C43 56, 77 56, 80 71" fill="#3BB26B" />
        </svg>
      );

    case 'work':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="60" cy="83" rx="34" ry="5" fill="#2A211B" fillOpacity="0.08" />
          <path d="M46 28 V21 C46 18, 49 16, 52 16 H68 C71 16, 74 18, 74 21 V28" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
          <rect x="22" y="28" width="76" height="50" rx="10" fill="#B56E32" stroke="#6B4423" strokeWidth="2.5" />
          <path d="M22 46 C42 54, 78 54, 98 46" stroke="#6B4423" strokeWidth="2.4" fill="#C97F3E" />
          <rect x="52" y="45" width="16" height="12" rx="3" fill="#FFD166" stroke="#8C5C08" strokeWidth="2" />
        </svg>
      );

    case 'boss':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="35" fill="#F2ECE4" />
          <path d="M32 82 C34 65, 86 65, 88 82 Z" fill="#2E3A4A" />
          <polygon points="60,64 55,82 65,82" fill="#D94B57" />
          <circle cx="60" cy="44" r="18" fill="#FAD2AE" stroke="#8C5D38" strokeWidth="2" />
          <path d="M42 40 C44 23, 76 23, 78 40 C70 33, 50 33, 42 40 Z" fill="#2A211B" />
          <circle cx="53" cy="45" r="2.4" fill="#2A211B" />
          <circle cx="67" cy="45" r="2.4" fill="#2A211B" />
          <path d="M54 53 Q60 57 66 53" stroke="#2A211B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'colleague':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="42" cy="37" r="13" fill="#FAD2AE" stroke="#8C5D38" strokeWidth="2" />
          <circle cx="78" cy="37" r="13" fill="#F2C099" stroke="#8C5D38" strokeWidth="2" />
          <path d="M22 76 C24 57, 60 57, 62 76 Z" fill="#3B82A6" />
          <path d="M58 76 C60 57, 96 57, 98 76 Z" fill="#2FA67E" />
          <rect x="48" y="60" width="24" height="14" rx="4" fill="#FFF7E8" stroke="#D47E10" strokeWidth="2" />
        </svg>
      );

    case 'company':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="26" y="18" width="44" height="62" rx="4" fill="#5A8FB8" stroke="#2D5778" strokeWidth="2.4" />
          <rect x="70" y="34" width="26" height="46" rx="3" fill="#82B3D6" stroke="#2D5778" strokeWidth="2.2" />
          {[28, 40, 52].map((y) => (
            <g key={y}>
              <rect x="34" y={y} width="9" height="7" rx="1.5" fill="#FFF7D6" />
              <rect x="52" y={y} width="9" height="7" rx="1.5" fill="#FFF7D6" />
            </g>
          ))}
          <rect x="77" y="44" width="12" height="7" rx="1.5" fill="#FFFFFF" />
          <rect x="77" y="56" width="12" height="7" rx="1.5" fill="#FFFFFF" />
          <rect x="43" y="65" width="10" height="15" rx="1.5" fill="#2D5778" />
        </svg>
      );

    case 'factory':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="78" y="16" width="14" height="36" rx="2" fill="#9E958C" stroke="#5A524B" strokeWidth="2.2" />
          <circle cx="88" cy="11" r="4" fill="#E0D9D0" />
          <circle cx="96" cy="9" r="3" fill="#E0D9D0" />
          <path d="M22 78 V44 L44 32 V44 L66 32 V44 L98 44 V78 Z" fill="#D98A4E" stroke="#7A4620" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="31" y="54" width="12" height="10" rx="2" fill="#FFF4D1" />
          <rect x="50" y="54" width="12" height="10" rx="2" fill="#FFF4D1" />
          <rect x="70" y="58" width="18" height="20" rx="2" fill="#5A524B" />
        </svg>
      );

    case 'meeting':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="24" y="16" width="72" height="44" rx="6" fill="#FFFFFF" stroke="#4D688A" strokeWidth="2.5" />
          <path d="M36 46 L48 34 L58 41 L74 26 L84 32" stroke="#3BB26B" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="42" cy="74" r="9" fill="#F59E2D" />
          <circle cx="60" cy="74" r="9" fill="#3B82A6" />
          <circle cx="78" cy="74" r="9" fill="#E07A5F" />
        </svg>
      );

    case 'salary':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="18" y="32" width="76" height="42" rx="7" fill="#5EC27E" stroke="#23753F" strokeWidth="2.4" />
          <rect x="26" y="24" width="76" height="42" rx="7" fill="#7ED69A" stroke="#23753F" strokeWidth="2.4" />
          <circle cx="64" cy="45" r="12" fill="#EAF8F0" stroke="#23753F" strokeWidth="2" />
          <text x="64" y="50" textAnchor="middle" fill="#1E6B38" fontSize="15" fontWeight="bold">¥</text>
        </svg>
      );

    case 'clock':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="32" fill="#FFF9EE" stroke="#E08B26" strokeWidth="3.2" />
          <circle cx="60" cy="48" r="25" fill="#FFFFFF" stroke="#F2DFC2" strokeWidth="1.5" />
          <path d="M60 30 V48 L73 56" stroke="#2A211B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="60" cy="48" r="3" fill="#E85A5A" />
        </svg>
      );

    case 'leave':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="28" y="16" width="60" height="66" rx="8" fill="#FFFFFF" stroke="#7A6D62" strokeWidth="2.4" />
          <path d="M40 32 H76 M40 44 H72 M40 56 H60" stroke="#BFB4A8" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M72 64 L88 48 L94 54 L78 70 L70 72 Z" fill="#F59E2D" stroke="#A66208" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );

    case 'rest':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="34" fill="#EAF4FC" />
          <rect x="28" y="42" width="64" height="28" rx="14" fill="#FFFFFF" stroke="#5A8FB8" strokeWidth="2.4" />
          <path d="M72 26 H82 L73 35 H83" stroke="#3B82A6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M86 19 H93 L87 26 H94" stroke="#3B82A6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'sick':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="28" y="20" width="64" height="56" rx="12" fill="#FFFFFF" stroke="#D94B57" strokeWidth="2.6" />
          <path d="M60 32 V64 M44 48 H76" stroke="#E85A5A" strokeWidth="9" strokeLinecap="round" />
        </svg>
      );

    case 'calendar':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="24" y="22" width="72" height="58" rx="10" fill="#FFFFFF" stroke="#6E6257" strokeWidth="2.4" />
          <path d="M24 38 H96 V32 C96 26, 92 22, 86 22 H34 C28 22, 24 26, 24 32 Z" fill="#E85A5A" />
          <path d="M42 16 V27 M78 16 V27" stroke="#2A211B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="44" cy="52" r="4" fill="#E5DDD2" />
          <circle cx="60" cy="52" r="4" fill="#F59E2D" />
          <circle cx="76" cy="52" r="4" fill="#E5DDD2" />
          <circle cx="44" cy="66" r="4" fill="#E5DDD2" />
          <circle cx="60" cy="66" r="4" fill="#E5DDD2" />
          <circle cx="76" cy="66" r="4" fill="#3BB26B" />
        </svg>
      );

    case 'help':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="34" fill="#EAF8F0" />
          <path d="M26 52 L44 38 L58 48 L74 36 L94 52 L80 66 L60 54 L42 66 Z" fill="#FFCB9A" stroke="#9E6234" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );

    case 'done':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="26" y="18" width="68" height="60" rx="14" fill="#3BB26B" stroke="#217845" strokeWidth="2.6" />
          <path d="M43 49 L55 61 L78 36" stroke="#FFFFFF" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'understand':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M60 16 C44 16, 35 28, 37 42 C38 51, 45 55, 48 62 H72 C75 55, 82 51, 83 42 C85 28, 76 16, 60 16 Z" fill="#FFE066" stroke="#C4820A" strokeWidth="2.5" />
          <rect x="49" y="63" width="22" height="7" rx="2" fill="#9E958C" stroke="#5A524B" strokeWidth="2" />
          <rect x="52" y="71" width="16" height="6" rx="3" fill="#786F67" />
          <path d="M60 7 V11 M25 32 L30 35 M95 32 L90 35" stroke="#F59E2D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'busy':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="26" y="18" width="52" height="62" rx="8" fill="#FFF7E8" stroke="#D47E10" strokeWidth="2.4" />
          <path d="M36 33 H68 M36 45 H68 M36 57 H62" stroke="#D47E10" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="82" cy="60" r="16" fill="#E85A5A" stroke="#9C2A2A" strokeWidth="2.2" />
          <path d="M82 51 V61 L88 64" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'safety':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M26 58 C26 32, 41 20, 60 20 C79 20, 94 32, 94 58 Z" fill="#FFD13B" stroke="#B57A06" strokeWidth="2.6" />
          <path d="M54 21 H66 V48 H54 Z" fill="#F5A623" stroke="#B57A06" strokeWidth="1.8" />
          <rect x="18" y="56" width="84" height="11" rx="5.5" fill="#F5B316" stroke="#B57A06" strokeWidth="2.5" />
        </svg>
      );

    case 'caution':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M60 16 L98 78 H22 Z" fill="#FFD13B" stroke="#B57A06" strokeWidth="3" strokeLinejoin="round" />
          <path d="M60 36 V58" stroke="#2A211B" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="60" cy="68" r="3.4" fill="#2A211B" />
        </svg>
      );

    case 'problem':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="32" fill="#FDEEEE" stroke="#E85A5A" strokeWidth="2.8" />
          <path d="M50 38 C50 30, 70 30, 70 40 C70 46, 60 47, 60 54" stroke="#C43D3D" strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="60" cy="64" r="3.2" fill="#C43D3D" />
        </svg>
      );

    case 'inspect':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="54" cy="44" r="22" fill="#EAF4FC" stroke="#3B82A6" strokeWidth="4" />
          <path d="M46 44 L52 50 L63 38" stroke="#2FA67E" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M71 61 L90 79" stroke="#2D5778" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'shop':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="24" y="42" width="72" height="38" rx="4" fill="#FFF7E8" stroke="#A66D28" strokeWidth="2.4" />
          <path d="M18 42 L26 22 H94 L102 42 Z" fill="#E85A5A" stroke="#A62D2D" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="34" y="52" width="22" height="16" rx="2" fill="#BEE3F8" stroke="#4D7EB5" strokeWidth="1.8" />
          <rect x="66" y="52" width="18" height="28" rx="2" fill="#D4872A" />
        </svg>
      );

    case 'phone':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="38" y="14" width="44" height="68" rx="9" fill="#2E3A4A" stroke="#18202A" strokeWidth="2.4" />
          <rect x="43" y="23" width="34" height="48" rx="3" fill="#EAF8F0" />
          <circle cx="56" cy="44" r="8" fill="#3BB26B" />
          <circle cx="67" cy="51" r="6" fill="#7ED69A" />
          <circle cx="60" cy="76" r="2.2" fill="#9EABB8" />
        </svg>
      );

    case 'speed':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M24 62 C24 38, 40 24, 60 24 C80 24, 96 38, 96 62" stroke="#F59E2D" strokeWidth="7" strokeLinecap="round" />
          <path d="M60 62 L79 39" stroke="#2A211B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="62" r="5.5" fill="#E85A5A" />
        </svg>
      );

    case 'car':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <ellipse cx="60" cy="78" rx="40" ry="5" fill="#2A211B" fillOpacity="0.08" />
          <rect x="48" y="22" width="24" height="8" rx="3" fill="#2A211B" />
          <path d="M30 48 L39 30 H81 L90 48 Z" fill="#F8C13A" stroke="#9C6B0E" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M41 34 H58 V46 H35 Z M62 34 H79 L85 46 H62 Z" fill="#DCF0FA" />
          <rect x="18" y="46" width="84" height="22" rx="8" fill="#F5A623" stroke="#9C6B0E" strokeWidth="2.4" />
          <rect x="22" y="53" width="8" height="6" rx="2" fill="#FFF7C2" />
          <rect x="90" y="53" width="8" height="6" rx="2" fill="#E85A5A" />
          <circle cx="36" cy="69" r="9.5" fill="#2A211B" />
          <circle cx="36" cy="69" r="4" fill="#D9D2C8" />
          <circle cx="84" cy="69" r="9.5" fill="#2A211B" />
          <circle cx="84" cy="69" r="4" fill="#D9D2C8" />
        </svg>
      );

    case 'direction':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="56" y="16" width="8" height="66" rx="3" fill="#8C6239" stroke="#5A3D1E" strokeWidth="2" />
          <path d="M24 26 H78 L88 35 L78 44 H24 Z" fill="#2FA67E" stroke="#1D6E52" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M96 48 H42 L32 57 L42 66 H96 Z" fill="#F59E2D" stroke="#A66208" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M38 35 H68" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M52 57 H82" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'map':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M20 28 L46 20 L74 28 L100 20 V72 L74 80 L46 72 L20 80 Z" fill="#F7F1E3" stroke="#8C7E71" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M46 20 V72 M74 28 V80" stroke="#D1C5B4" strokeWidth="2" />
          <path d="M28 58 Q48 42 62 56 T92 40" stroke="#3B82A6" strokeWidth="3" strokeDasharray="4 4" strokeLinecap="round" />
          <path d="M60 18 C51 18, 45 25, 45 33 C45 43, 60 56, 60 56 C60 56, 75 43, 75 33 C75 25, 69 18, 60 18 Z" fill="#E85A5A" stroke="#9C2626" strokeWidth="2.2" />
          <circle cx="60" cy="32" r="5" fill="#FFFFFF" />
        </svg>
      );

    case 'hotel':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="26" y="18" width="68" height="62" rx="6" fill="#F6E6D4" stroke="#8C5D38" strokeWidth="2.4" />
          <rect x="38" y="12" width="44" height="12" rx="3" fill="#E85A5A" stroke="#9C2626" strokeWidth="1.8" />
          <text x="60" y="21" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="bold">HOTEL</text>
          {[32, 46].map((y) => (
            <g key={y}>
              <rect x="36" y={y} width="11" height="9" rx="1.5" fill="#BEE3F8" stroke="#4D7EB5" strokeWidth="1.4" />
              <rect x="54.5" y={y} width="11" height="9" rx="1.5" fill="#BEE3F8" stroke="#4D7EB5" strokeWidth="1.4" />
              <rect x="73" y={y} width="11" height="9" rx="1.5" fill="#BEE3F8" stroke="#4D7EB5" strokeWidth="1.4" />
            </g>
          ))}
          <rect x="50" y="61" width="20" height="19" rx="2" fill="#8C5D38" />
        </svg>
      );

    case 'ticket':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M18 30 H102 V42 A6 6 0 0 0 102 54 V66 H18 V54 A6 6 0 0 0 18 42 Z" fill="#FFF2D6" stroke="#C9760E" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M44 31 V65" stroke="#C9760E" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="31" cy="48" r="6" fill="#F59E2D" />
          <path d="M56 42 H88 M56 52 H78" stroke="#8C5D38" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'hospital':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="24" y="22" width="72" height="58" rx="6" fill="#FFFFFF" stroke="#5A8FB8" strokeWidth="2.4" />
          <rect x="46" y="14" width="28" height="20" rx="4" fill="#EAF4FC" stroke="#5A8FB8" strokeWidth="2" />
          <path d="M60 18 V30 M54 24 H66" stroke="#E85A5A" strokeWidth="4" strokeLinecap="round" />
          <rect x="34" y="42" width="12" height="10" rx="2" fill="#BEE3F8" />
          <rect x="74" y="42" width="12" height="10" rx="2" fill="#BEE3F8" />
          <rect x="50" y="54" width="20" height="26" rx="2" fill="#5A8FB8" />
        </svg>
      );

    case 'medicine':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <g transform="rotate(-32 60 48)">
            <rect x="26" y="34" width="68" height="28" rx="14" fill="#FFFFFF" stroke="#5C5047" strokeWidth="2.4" />
            <path d="M60 34 H80 A14 14 0 0 1 80 62 H60 Z" fill="#E85A5A" stroke="#5C5047" strokeWidth="2.4" />
            <path d="M37 44 H51" stroke="#E8DFD3" strokeWidth="3" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'pain':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="52" r="28" fill="#FAD2AE" stroke="#8C5D38" strokeWidth="2.4" />
          <path d="M47 47 L54 51 L47 55 M73 47 L66 51 L73 55" stroke="#2A211B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M51 64 Q60 58 69 64" stroke="#2A211B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M36 22 L42 30 M60 14 V24 M84 22 L78 30" stroke="#E85A5A" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'police':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M60 16 L90 28 V49 C90 66, 76 77, 60 82 C44 77, 30 66, 30 49 V28 Z" fill="#2D5A8C" stroke="#183454" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M60 30 L64.5 41 L76 41.5 L67 49 L70 60 L60 53.5 L50 60 L53 49 L44 41.5 L55.5 41 Z" fill="#FFD166" stroke="#B87E0A" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );

    case 'passport':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="33" y="14" width="54" height="68" rx="6" fill="#9C2634" stroke="#5E121B" strokeWidth="2.4" />
          <circle cx="60" cy="44" r="14" stroke="#FFD166" strokeWidth="2" />
          <ellipse cx="60" cy="44" rx="7" ry="14" stroke="#FFD166" strokeWidth="1.6" />
          <path d="M46 44 H74 M49 36 H71 M49 52 H71" stroke="#FFD166" strokeWidth="1.5" />
          <path d="M46 67 H74" stroke="#FFD166" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'menu':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <rect x="24" y="18" width="36" height="60" rx="4" fill="#FFF9EE" stroke="#8C5D38" strokeWidth="2.2" />
          <rect x="60" y="18" width="36" height="60" rx="4" fill="#FFF3DC" stroke="#8C5D38" strokeWidth="2.2" />
          <path d="M32 32 H52 M32 42 H50 M32 52 H48 M68 32 H88 M68 42 H86 M68 52 H82" stroke="#C9760E" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="42" cy="64" r="4" fill="#E85A5A" />
          <circle cx="78" cy="64" r="4" fill="#2FA67E" />
        </svg>
      );

    case 'spicy':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M76 26 C84 18, 92 22, 88 28" stroke="#2FA67E" strokeWidth="4" strokeLinecap="round" />
          <path d="M76 28 C84 44, 72 68, 34 74 C28 75, 25 68, 32 64 C52 54, 60 40, 62 28 C64 22, 72 22, 76 28 Z" fill="#E03E3E" stroke="#8C1818" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M62 28 C67 32, 72 32, 76 28" stroke="#2FA67E" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'bill':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M34 16 H86 V78 L78 72 L70 78 L60 72 L50 78 L42 72 L34 78 Z" fill="#FFFFFF" stroke="#7A6D62" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M44 30 H76 M44 41 H68 M44 52 H72" stroke="#C5B9AB" strokeWidth="3" strokeLinecap="round" />
          <text x="60" y="66" textAnchor="middle" fill="#23753F" fontSize="13" fontWeight="bold">¥ TOTAL</text>
        </svg>
      );

    case 'home':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M22 48 L60 18 L98 48 Z" fill="#E06D53" stroke="#8C3623" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="32" y="46" width="56" height="34" rx="3" fill="#FFF7E8" stroke="#8C5D38" strokeWidth="2.4" />
          <rect x="52" y="57" width="16" height="23" rx="2" fill="#B56E32" />
          <rect x="38" y="54" width="10" height="10" rx="1.5" fill="#BEE3F8" stroke="#4D7EB5" strokeWidth="1.6" />
          <rect x="72" y="54" width="10" height="10" rx="1.5" fill="#BEE3F8" stroke="#4D7EB5" strokeWidth="1.6" />
        </svg>
      );

    case 'wifi':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M24 42 C44 22, 76 22, 96 42" stroke="#3B82A6" strokeWidth="6" strokeLinecap="round" />
          <path d="M36 54 C50 40, 70 40, 84 54" stroke="#2FA67E" strokeWidth="6" strokeLinecap="round" />
          <path d="M48 66 C55 59, 65 59, 72 66" stroke="#F59E2D" strokeWidth="6" strokeLinecap="round" />
          <circle cx="60" cy="76" r="5" fill="#2A211B" />
        </svg>
      );

    case 'bank':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <path d="M20 36 L60 16 L100 36 Z" fill="#4D7EB5" stroke="#254870" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="24" y="36" width="72" height="7" rx="2" fill="#DCE9F6" stroke="#254870" strokeWidth="2" />
          <rect x="30" y="43" width="10" height="27" fill="#FFFFFF" stroke="#254870" strokeWidth="2" />
          <rect x="55" y="43" width="10" height="27" fill="#FFFFFF" stroke="#254870" strokeWidth="2" />
          <rect x="80" y="43" width="10" height="27" fill="#FFFFFF" stroke="#254870" strokeWidth="2" />
          <rect x="20" y="70" width="80" height="10" rx="3" fill="#4D7EB5" stroke="#254870" strokeWidth="2.2" />
        </svg>
      );

    case 'package':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <polygon points="60,16 96,32 60,48 24,32" fill="#E8B87D" stroke="#8C5D2B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="24,32 60,48 60,80 24,64" fill="#D49B5A" stroke="#8C5D2B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="96,32 60,48 60,80 96,64" fill="#B87E3E" stroke="#8C5D2B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M42 24 L78 40" stroke="#FFF4D6" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'weather':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="76" cy="36" r="15" fill="#F8C13A" stroke="#C9760E" strokeWidth="2" />
          <path d="M32 66 H82 C90 66, 95 60, 95 53 C95 47, 90 42, 84 42 C82 32, 72 26, 62 28 C53 29, 46 36, 45 45 C36 45, 29 51, 29 58 C29 63, 30 66, 32 66 Z" fill="#FFFFFF" stroke="#5A8FB8" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M44 74 L41 81 M58 74 L55 81 M72 74 L69 81" stroke="#3B82A6" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'happy':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="32" fill="#FFD95A" stroke="#C4840B" strokeWidth="2.6" />
          <path d="M44 43 Q48 37 52 43 M68 43 Q72 37 76 43" stroke="#2A211B" strokeWidth="3" strokeLinecap="round" />
          <path d="M44 54 Q60 70 76 54" stroke="#2A211B" strokeWidth="3" strokeLinecap="round" fill="#E85A5A" />
          <circle cx="38" cy="52" r="4" fill="#F29B7E" fillOpacity="0.7" />
          <circle cx="82" cy="52" r="4" fill="#F29B7E" fillOpacity="0.7" />
        </svg>
      );

    case 'tired':
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="50" r="30" fill="#DDE6F0" stroke="#5B708A" strokeWidth="2.4" />
          <path d="M44 46 H54 M66 46 H76" stroke="#2A211B" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="60" cy="61" rx="7" ry="4" fill="#5B708A" />
          <path d="M84 28 C89 35, 89 41, 84 41 C79 41, 79 35, 84 28 Z" fill="#5CB8E4" stroke="#2B6B8A" strokeWidth="1.6" />
        </svg>
      );

    case 'is':
    default:
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="48" r="30" fill="#EAF2FA" stroke="#3B82A6" strokeWidth="2.5" />
          <path d="M44 41 H76 M44 55 H76" stroke="#256180" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );
  }
}
