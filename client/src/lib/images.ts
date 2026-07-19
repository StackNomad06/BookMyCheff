const PALETTE = [
  ["#D97706", "#FBBF24"],
  ["#B45309", "#F59E0B"],
  ["#10B981", "#34D399"],
  ["#0f766e", "#14b8a6"],
  ["#7c3aed", "#a78bfa"],
  ["#be123c", "#fb7185"],
  ["#1d4ed8", "#60a5fa"],
  ["#c2410c", "#fdba74"],
];

function svg(w: number, h: number, from: string, to: string, label?: string) {
  const content = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0' stop-color='${from}'/><stop offset='1' stop-color='${to}'/>
    </linearGradient></defs>
    <rect width='${w}' height='${h}' fill='url(#g)'/>
    <circle cx='${w * 0.8}' cy='${h * 0.25}' r='${h * 0.28}' fill='rgba(255,255,255,0.12)'/>
    <circle cx='${w * 0.15}' cy='${h * 0.85}' r='${h * 0.22}' fill='rgba(255,255,255,0.10)'/>
    ${label ? `<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='${Math.round(h * 0.16)}' fill='rgba(255,255,255,0.9)' font-weight='700'>${label}</text>` : ""}
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(content)}`;
}

export function avatarImage(seed: number, label?: string) {
  const [from, to] = PALETTE[seed % PALETTE.length];
  return svg(200, 200, from, to, label);
}

export function coverImage(seed: number) {
  const [from, to] = PALETTE[(seed + 2) % PALETTE.length];
  return svg(1200, 500, from, to);
}

export function foodImage(seed: number) {
  const [from, to] = PALETTE[(seed + 4) % PALETTE.length];
  return svg(600, 450, from, to);
}
