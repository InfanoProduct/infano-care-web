'use client';
// "Pick your look" avatar: all SVG, no images. Port of L1 Meet Gigi · Pick your look.
import { useFamily } from '@/components/shell/family-context';

export const SKINS = [['#FBDCC4', '#EDBFA0', '#C98E70', 'Porcelain'], ['#F2C6A2', '#E0AC86', '#B97F5C', 'Light'], ['#E3A983', '#CE8F68', '#A8694A', 'Wheat'], ['#C98B67', '#B07352', '#8A5236', 'Honey'], ['#A86B4C', '#91583B', '#6E3F27', 'Caramel'], ['#8D5A3B', '#77482D', '#58321D', 'Cocoa'], ['#6B4430', '#573423', '#3E2316', 'Espresso'], ['#55352A', '#43281F', '#2E1A13', 'Deep']] as const;
export const HAIR = [['#1F1626', 'Black'], ['#3B2620', 'Dark brown'], ['#6B4130', 'Brown'], ['#8A3B2A', 'Auburn'], ['#5B3A7A', 'Plum'], ['#24304A', 'Blue-black']] as const;
export const SCARVES = [['#B9A3E3', 'Lavender'], ['#E8A0B4', 'Rose'], ['#8ED1A8', 'Mint'], ['#4A5A8A', 'Navy'], ['#F0AF7E', 'Peach'], ['#3D2C4A', 'Plum']] as const;
export const TOPS = [['#E8738A', 'Rose'], ['#8EBFE0', 'Sky'], ['#7FC3A3', 'Mint'], ['#F0AF7E', 'Peach'], ['#A992D6', 'Lavender'], ['#F2C94C', 'Butter']] as const;
export const BGS = [['#FBD3DC', 'Blush'], ['#D8ECF8', 'Sky'], ['#D4EFE4', 'Mint'], ['#FFE3CC', 'Peach'], ['#E3DAF5', 'Lilac'], ['#FFF4C7', 'Sunny']] as const;
export const STYLES = [['buns', 'Two buns'], ['braid', 'Long braid'], ['curly', 'Curls'], ['wavy', 'Long waves'], ['pony', 'Ponytail'], ['bob', 'Bob'], ['pixie', 'Pixie'], ['hijab', 'Hijab']] as const;
export type HairStyle = (typeof STYLES)[number][0];

export interface Look {
  style: HairStyle; skin: number; hair: number; scarf: number; top: number; bg: number;
  glasses: boolean; band: boolean; clip: boolean; earrings: boolean; bindi: boolean; freck: boolean;
}
export const DEFAULT_LOOK: Look = { style: 'buns', skin: 3, hair: 0, scarf: 0, top: 0, bg: 0, glasses: false, band: false, clip: true, earrings: false, bindi: false, freck: false };
const OFF = { glasses: false, band: false, clip: false, earrings: false, bindi: false, freck: false };
export const PRESETS: [string, Look][] = [
  ['Gigi style', { ...DEFAULT_LOOK, ...OFF, style: 'curly', skin: 2, hair: 3, top: 5, bg: 4, glasses: true }],
  ['Sporty', { ...DEFAULT_LOOK, ...OFF, style: 'pony', skin: 4, hair: 0, top: 1, bg: 2, band: true }],
  ['Artist', { ...DEFAULT_LOOK, ...OFF, style: 'bob', skin: 1, hair: 4, top: 3, bg: 5, clip: true, freck: true }],
  ['Calm', { ...DEFAULT_LOOK, ...OFF, style: 'hijab', skin: 3, scarf: 0, top: 4, bg: 1 }],
  ['Bookworm', { ...DEFAULT_LOOK, ...OFF, style: 'braid', skin: 5, hair: 1, top: 2, bg: 3, glasses: true, bindi: true }],
  ['Sunny', { ...DEFAULT_LOOK, ...OFF, style: 'wavy', skin: 0, hair: 2, top: 5, bg: 0, earrings: true, clip: true }],
  ['Dreamer', { ...DEFAULT_LOOK, ...OFF, style: 'buns', skin: 6, hair: 0, top: 4, bg: 1, earrings: true }],
  ['Bold', { ...DEFAULT_LOOK, ...OFF, style: 'pixie', skin: 7, hair: 5, top: 0, bg: 3, earrings: true }],
];

export function Avatar({ look, size = 120, className = '' }: { look: Look; size?: number | string; className?: string }) {
  const [skin, skinSh, skinDk] = SKINS[look.skin];
  const hair = HAIR[look.hair][0], scarf = SCARVES[look.scarf][0], top = TOPS[look.top][0], bg = BGS[look.bg][0];
  const brow = look.hair === 4 ? '#3B2620' : hair, acc = TOPS[(look.top + 2) % 6][0];
  const h = look.style, hijab = h === 'hijab', part = ['buns', 'braid', 'wavy', 'pony'].includes(h);
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" className={`block ${className}`}>
      <circle cx="100" cy="100" r="100" fill={bg} />
      {h === 'buns' && <g fill={hair}><circle cx="58" cy="50" r="22" /><circle cx="142" cy="50" r="22" /><ellipse cx="100" cy="88" rx="50" ry="52" /></g>}
      {h === 'braid' && <><g fill={hair}><ellipse cx="100" cy="88" rx="50" ry="54" /><ellipse cx="141" cy="138" rx="10" ry="13" /><ellipse cx="146" cy="160" rx="9" ry="12" /><ellipse cx="149" cy="181" rx="8" ry="11" /></g><circle cx="150" cy="194" r="4" fill={top} /></>}
      {h === 'curly' && <g fill={hair}><ellipse cx="100" cy="90" rx="58" ry="60" />{[[100, 32, 26], [64, 44, 25], [136, 44, 25], [44, 80, 25], [156, 80, 25], [46, 120, 23], [154, 120, 23], [56, 148, 18], [144, 148, 18]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>}
      {h === 'bob' && <path d="M46 98 C 44 48, 74 34, 100 34 C 126 34, 156 48, 154 98 L 156 138 Q 141 145 128 134 L 72 134 Q 59 145 44 138 Z" fill={hair} />}
      {h === 'pony' && <><g fill={hair}><ellipse cx="100" cy="86" rx="50" ry="52" /><path d="M136 46 C 182 46, 190 112, 160 156 C 168 114, 158 82, 128 68 Z" /></g><circle cx="134" cy="50" r="6" fill={top} /></>}
      {hijab && <path d="M30 200 C 26 128, 38 42, 100 38 C 162 42, 174 128, 170 200 Z" fill={scarf} />}
      {h === 'pixie' && <ellipse cx="100" cy="80" rx="48" ry="46" fill={hair} />}
      {h === 'wavy' && <path d="M44 96 C 40 46, 72 32, 100 32 C 128 32, 160 46, 156 96 C 162 126, 150 146, 162 172 C 142 180, 126 162, 130 142 L 70 142 C 74 162, 58 180, 38 172 C 50 146, 38 126, 44 96 Z" fill={hair} />}
      <path d="M34 200 C 38 160, 68 146, 100 146 C 132 146, 162 160, 166 200 Z" fill={top} />
      <rect x="88" y="118" width="24" height="36" rx="11" fill={skinSh} />
      <path d="M86 148 Q 100 164 114 148" fill={skinSh} />
      {!hijab && <><circle cx="57" cy="101" r="9" fill={skin} /><circle cx="143" cy="101" r="9" fill={skin} /></>}
      {look.earrings && !hijab && <><circle cx="57" cy="114" r="3.6" fill="#F2B544" /><circle cx="143" cy="114" r="3.6" fill="#F2B544" /></>}
      <ellipse cx="100" cy="98" rx="42" ry="46" fill={skin} />
      {part && <path d="M58 94 C 56 60, 76 46, 100 46 C 124 46, 144 60, 142 94 C 134 74, 118 62, 100 64 C 82 62, 66 74, 58 94 Z" fill={hair} />}
      {h === 'bob' && <path d="M57 90 C 55 54, 79 41, 100 41 C 121 41, 145 54, 143 90 C 134 80, 66 80, 57 90 Z" fill={hair} />}
      {h === 'pixie' && <path d="M56 96 C 52 56, 80 40, 104 42 C 130 44, 148 62, 144 92 C 130 70, 100 62, 76 72 C 66 76, 60 84, 56 96 Z" fill={hair} />}
      {h === 'curly' && <g fill={hair}>{[[70, 62, 13], [88, 53, 13], [107, 52, 13], [125, 58, 13], [138, 72, 11], [61, 78, 10]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>}
      {hijab && <><path d="M54 100 C 52 58, 76 46, 100 46 C 124 46, 148 58, 146 100 C 142 72, 124 60, 100 60 C 76 60, 58 72, 54 100 Z" fill={scarf} /><path d="M54 98 C 54 126, 66 142, 86 150 L 78 160 C 56 150, 46 128, 48 100 Z M146 98 C 146 126, 134 142, 114 150 L 122 160 C 144 150, 154 128, 152 100 Z" fill={scarf} /></>}
      {look.band && !hijab && <path d="M58 80 C 64 50, 136 50, 142 80" fill="none" stroke={acc} strokeWidth="8" strokeLinecap="round" />}
      {look.clip && !hijab && <g transform="translate(136 64)">{[[0, -6], [6, -2], [4, 5], [-4, 5], [-6, -2]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#F4A3B4" />)}<circle r="3.4" fill="#FFD08A" /></g>}
      <g fill="none" stroke={brow} strokeWidth="3.2" strokeLinecap="round"><path d="M75 86 Q 84 80 93 85" /><path d="M107 85 Q 116 80 125 86" /></g>
      <g fill="#2B1E33"><ellipse cx="84" cy="101" rx="5.6" ry="6.8" /><ellipse cx="116" cy="101" rx="5.6" ry="6.8" /></g>
      <g fill="#FFFFFF"><circle cx="86" cy="98.5" r="2" /><circle cx="118" cy="98.5" r="2" /></g>
      <g fill="none" stroke="#2B1E33" strokeWidth="1.8" strokeLinecap="round"><path d="M77 96 l-3 -2.5" /><path d="M123 96 l3 -2.5" /></g>
      {look.glasses && <><g fill="#FFFFFF" fillOpacity=".18" stroke="#7A4FC0" strokeWidth="3"><circle cx="84" cy="101" r="12.5" /><circle cx="116" cy="101" r="12.5" /></g><path d="M96.5 100 h7" stroke="#7A4FC0" strokeWidth="3" /></>}
      <g fill="#F28C9B" opacity=".45"><ellipse cx="73" cy="116" rx="8" ry="4.6" /><ellipse cx="127" cy="116" rx="8" ry="4.6" /></g>
      {look.freck && <g fill={skinDk} opacity=".55">{[[70, 110], [76, 112], [72, 116], [130, 110], [124, 112], [128, 116]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" />)}</g>}
      <path d="M100 104 Q 96 112 102 114" fill="none" stroke={skinDk} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M89 122 Q 100 134 111 122 Q 100 127 89 122 Z" fill="#B8405F" />
      {look.bindi && <circle cx="100" cy="80" r="2.8" fill="#C2456A" />}
    </svg>
  );
}

/** Her current avatar (from family context). */
export function KidAvatar({ size = 40 }: { size?: number }) {
  const { look } = useFamily();
  return <span className="inline-block flex-none overflow-hidden rounded-full border-2 border-white shadow-soft" style={{ width: size, height: size }}><Avatar look={look} size={size} /></span>;
}
