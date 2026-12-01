/* Mobilisation convoy, drawn in straight side view as SVG.
   Five rigs, each a white Sharooq cab-over tractor: low-bed and flatbed carry our real equipment cut-outs,
   then vacuum, water and diesel tankers. Every wheel is a <g class="whl"> that the page rotates while the convoy moves. */

const GY = 300;           // road line
const R = 29;             // wheel radius

const DEFS = `<defs>
  <linearGradient id="cvCab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef0f2"/><stop offset="1" stop-color="#c9cdd3"/></linearGradient>
  <linearGradient id="cvGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5d6b7a"/><stop offset=".45" stop-color="#26303b"/><stop offset=".5" stop-color="#7d8b99"/><stop offset=".56" stop-color="#26303b"/><stop offset="1" stop-color="#141a21"/></linearGradient>
  <linearGradient id="cvSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".35" stop-color="#b8bec6"/><stop offset=".55" stop-color="#eceff2"/><stop offset="1" stop-color="#868d96"/></linearGradient>
  <linearGradient id="cvTyre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3b3e"/><stop offset="1" stop-color="#121213"/></linearGradient>
  <radialGradient id="cvRim" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c3c8cf"/><stop offset="1" stop-color="#7a8088"/></radialGradient>
  <linearGradient id="cvDeck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c4452"/><stop offset="1" stop-color="#1d222b"/></linearGradient>
  <linearGradient id="cvOrange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb04a"/><stop offset=".5" stop-color="#f7931e"/><stop offset="1" stop-color="#b85f05"/></linearGradient>
  <linearGradient id="cvWhiteTank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#e8ebee"/><stop offset=".75" stop-color="#c4c9cf"/><stop offset="1" stop-color="#9aa1a9"/></linearGradient>
  <linearGradient id="cvChrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".2" stop-color="#9ea5ad"/><stop offset=".45" stop-color="#ffffff"/><stop offset=".7" stop-color="#7c838b"/><stop offset="1" stop-color="#d9dde1"/></linearGradient>
</defs>`;

function wheel(cx, r = R){
  let bolts = '';
  for (let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2; bolts += `<circle cx="${(Math.cos(a) * r * .36).toFixed(1)}" cy="${(Math.sin(a) * r * .36).toFixed(1)}" r="1.6" fill="#5d636b"/>`; }
  return `<g class="whl" data-cx="${cx}" data-cy="${GY - r}" data-r="${r}" transform="translate(${cx} ${GY - r})">
    <circle r="${r}" fill="url(#cvTyre)"/><circle r="${r - 3}" fill="none" stroke="#2c2d30" stroke-width="1.5" stroke-dasharray="3 3"/>
    <circle r="${r * .62}" fill="url(#cvRim)" stroke="#5a6068" stroke-width="1"/><circle r="${r * .2}" fill="#8b929a"/>${bolts}
    <rect x="${-r * .58}" y="-1.5" width="${r * 1.16}" height="3" fill="#ffffff" opacity=".35"/></g>`;
}

/* tractor unit, facing right; x is its rear end. returns [svg, kingpinX] */
function tractor(x){
  const top = GY - 248, bot = GY - R - 14, cx0 = x + 196, cx1 = x + 332;
  const s = [];
  s.push(`<rect x="${x + 14}" y="${bot}" width="${cx1 - x - 18}" height="15" rx="3" fill="#24272c"/>`);                       // chassis
  s.push(`<rect x="${x + 52}" y="${bot - 9}" width="86" height="9" rx="2" fill="#2f3339"/>`);                                     // fifth wheel
  s.push(`<rect x="${x + 166}" y="${GY - R - 52}" width="26" height="232" rx="4" fill="url(#cvChrome)" transform="translate(0 -${200})"/>`); // exhaust stack
  s.push(`<rect x="${x + 146}" y="${GY - R - 46}" width="46" height="30" rx="12" fill="url(#cvSteel)" stroke="#7d848c" stroke-width=".8"/>`); // fuel tank
  // cab body
  s.push(`<path d="M${cx0} ${bot + 2} V${top + 28} Q${cx0} ${top} ${cx0 + 26} ${top} H${cx1 - 22} Q${cx1 - 4} ${top} ${cx1 - 2} ${top + 22} L${cx1 + 4} ${bot - 20} Q${cx1 + 5} ${bot + 2} ${cx1 - 10} ${bot + 2} Z" fill="url(#cvCab)" stroke="#a9afb6" stroke-width="1"/>`);
  s.push(`<path d="M${cx0 + 10} ${top - 2} Q${cx0 + 24} ${top - 34} ${cx1 - 40} ${top - 32} L${cx1 - 30} ${top} Z" fill="url(#cvCab)" stroke="#a9afb6" stroke-width="1"/>`); // roof deflector
  s.push(`<path d="M${cx0 + 62} ${top + 18} H${cx1 - 16} Q${cx1 - 8} ${top + 18} ${cx1 - 6} ${top + 28} L${cx1 - 2} ${top + 92} H${cx0 + 62} Z" fill="url(#cvGlass)"/>`); // side window
  s.push(`<path d="M${cx0 + 56} ${top + 12} V${bot - 4}" stroke="#b9bfc6" stroke-width="1.4"/><path d="M${cx1 - 4} ${top + 100} V${bot - 6}" stroke="#b9bfc6" stroke-width="1"/>`); // door seams
  s.push(`<rect x="${cx0 + 66}" y="${top + 112}" width="12" height="3" rx="1.5" fill="#8d949c"/>`);                              // handle
  s.push(`<image href="assets/img/logo-color.png" x="${cx0 + 72}" y="${top + 126}" width="62" height="26" preserveAspectRatio="xMidYMid meet"/>`);
  s.push(`<rect x="${cx0}" y="${bot - 34}" width="${cx1 - cx0 + 2}" height="12" fill="url(#cvOrange)"/>`);                        // brand stripe
  s.push(`<rect x="${cx1 - 2}" y="${top + 30}" width="7" height="${bot - top - 70}" rx="3" fill="#2a2e34"/>`);                      // grille edge
  s.push(`<rect x="${cx1 - 3}" y="${bot - 18}" width="10" height="9" rx="2" fill="#ffe7a8" stroke="#a58d46" stroke-width=".6"/>`);  // headlamp
  s.push(`<rect x="${cx1 - 14}" y="${bot - 6}" width="22" height="16" rx="3" fill="#1d2024"/>`);                                     // bumper
  s.push(`<path d="M${cx1 + 6} ${top + 40} h16 v54 h-6" fill="none" stroke="#2a2e34" stroke-width="3"/><rect x="${cx1 + 14}" y="${top + 52}" width="12" height="40" rx="3" fill="#1d2024"/>`); // mirror
  s.push(`<path d="M${cx1 - 82} ${GY + 1} a${R + 9} ${R + 9} 0 0 1 ${2 * (R + 9)} 0" fill="#1a1c1f"/>`);                           // front arch
  s.push(`<rect x="${cx0 + 18}" y="${bot - 2}" width="30" height="5" fill="#3a3e44"/><rect x="${cx0 + 18}" y="${bot + 10}" width="30" height="5" fill="#3a3e44"/>`); // steps
  s.push(wheel(x + 58), wheel(x + 124), wheel(cx1 - 44));
  return [s.join(''), x + 95];
}

/* trailers: each starts at kingpin k and runs back (to the left) */
function lowbed(k, cargo){
  const deckY = GY - 62, s = [], rearX = k - 760;
  s.push(`<path d="M${k + 20} ${GY - R - 36} H${k - 120} L${k - 150} ${deckY} H${rearX + 190} L${rearX + 170} ${GY - R - 30} H${rearX} V${GY - R - 14} H${rearX + 168} L${rearX + 190} ${deckY + 16} H${k - 146} L${k - 116} ${GY - R - 20} H${k + 20} Z" fill="url(#cvDeck)" stroke="#11151b" stroke-width="1"/>`);
  for (let i = 0; i < 9; i++) s.push(`<rect x="${k - 140 - i * 46}" y="${deckY + 4}" width="10" height="4" rx="1" fill="#f7931e"/>`);
  s.push(`<rect x="${k - 140}" y="${GY - R - 36 - 22}" width="8" height="22" fill="#2f3339"/>`);
  s.push(wheel(rearX + 36, 26), wheel(rearX + 94, 26), wheel(rearX + 152, 26));
  s.push(cargoRow(cargo, k - 158, rearX + 196, deckY));
  return [s.join(''), rearX];
}
function flatbed(k, cargo){
  const deckY = GY - R - 50, s = [], rearX = k - 700;
  s.push(`<rect x="${rearX}" y="${deckY}" width="${k + 30 - rearX}" height="16" rx="2" fill="url(#cvDeck)" stroke="#11151b"/>`);
  s.push(`<rect x="${rearX + 6}" y="${deckY + 16}" width="${k + 18 - rearX}" height="8" fill="#1a1e25"/>`);
  for (let i = 0; i < 11; i++) s.push(`<rect x="${k - 10 - i * 60}" y="${deckY + 5}" width="10" height="4" rx="1" fill="#f7931e"/>`);
  s.push(`<rect x="${k - 180}" y="${deckY + 22}" width="8" height="${GY - deckY - 40}" fill="#2f3339"/>`);
  s.push(wheel(rearX + 40), wheel(rearX + 104), wheel(rearX + 168));
  s.push(cargoRow(cargo, k - 30, rearX + 20, deckY));
  return [s.join(''), rearX];
}
function cargoRow(items, right, left, deckY){
  // place cut-outs from right to left, bottoms resting on the deck; data-load lets the page drop them in
  let x = right, out = '';
  for (const [file, w, h] of items){
    x -= w;
    if (x < left) break;
    out += `<g class="load"><image href="assets/cut/${file}.webp" x="${x}" y="${deckY - h + 2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/></g>`;
    x -= 14;
  }
  return out;
}
function tanker(k, kind){
  const s = [], rearX = k - 640, ty = GY - R - 150, th = 112;
  const look = {
    vacuum: { fill: 'url(#cvOrange)', band: '#ffffff', text: 'VACUUM TANKER', sub: '12 to 22 m³' },
    water:  { fill: 'url(#cvWhiteTank)', band: '#1e5fb0', text: 'WATER  ·  مياه', sub: '15 to 30 t' },
    diesel: { fill: 'url(#cvChrome)', band: '#c0392b', text: 'DIESEL  ·  ديزل', sub: '5 to 15 t' },
  }[kind];
  s.push(`<rect x="${rearX}" y="${GY - R - 36}" width="${k + 30 - rearX}" height="14" rx="2" fill="#24272c"/>`);                    // frame
  s.push(`<rect x="${rearX + 6}" y="${ty}" width="${k - 40 - rearX}" height="${th}" rx="${th / 2}" fill="${look.fill}" stroke="#7a6a5a" stroke-opacity=".35"/>`);
  s.push(`<rect x="${rearX + 40}" y="${ty + th * .62}" width="${k - 120 - rearX}" height="9" fill="${look.band}" opacity=".9"/>`);
  for (let i = 0; i < 3; i++) s.push(`<rect x="${rearX + 150 + i * 150}" y="${ty - 10}" width="46" height="12" rx="3" fill="#3a3e44"/>`); // manholes
  s.push(`<path d="M${rearX + 60} ${ty - 6} H${k - 90}" stroke="#9aa1a9" stroke-width="3"/>`);                                        // walkway rail
  for (let i = 0; i < 7; i++) s.push(`<rect x="${rearX + 60 + i * ((k - 150 - rearX) / 6)}" y="${ty - 16}" width="3" height="12" fill="#9aa1a9"/>`);
  s.push(`<text x="${(rearX + k) / 2 - 20}" y="${ty + th * .45}" text-anchor="middle" font-family="Syne, sans-serif" font-weight="800" font-size="24" fill="${kind === 'vacuum' ? '#ffffff' : '#1c1f24'}" letter-spacing="1">${look.text}</text>`);
  if (kind === 'vacuum'){ s.push(`<rect x="${rearX - 18}" y="${ty + 30}" width="30" height="60" rx="6" fill="#2a2e34"/><path d="M${rearX - 4} ${ty + 90} q-10 60 40 66" fill="none" stroke="#1d2024" stroke-width="7"/>`); }
  if (kind === 'diesel'){ s.push(`<g transform="translate(${k - 120} ${ty + 54}) rotate(45)"><rect x="-17" y="-17" width="34" height="34" fill="#ffffff" stroke="#c0392b" stroke-width="3"/></g><text x="${k - 120}" y="${ty + 59}" text-anchor="middle" font-family="Geist Mono, monospace" font-size="10" fill="#1c1f24">1202</text>`); }
  s.push(`<image href="assets/img/logo-color.png" x="${k - 200}" y="${ty + 14}" width="64" height="26" preserveAspectRatio="xMidYMid meet"/>`);
  s.push(wheel(rearX + 46), wheel(rearX + 110), wheel(rearX + 174));
  return [s.join(''), rearX];
}

/* the whole convoy: lead rig on the right */
export const RIGS = [
  { kind: 'lowbed', name: 'Low-bed trailer', spec: 'Heavy haul', cargo: [['skid-open', 220, 165], ['holding-tank', 140, 128]] },
  { kind: 'flatbed', name: 'Flatbed trailer', spec: 'Equipment delivery', cargo: [['diesel-unit', 250, 150], ['pump-cart', 140, 132], ['tower-light', 60, 112]] },
  { kind: 'vacuum', name: 'Vacuum tanker', spec: '12 to 22 m³' },
  { kind: 'water', name: 'Water tanker', spec: '15 to 30 t' },
  { kind: 'diesel', name: 'Diesel tanker', spec: '5 to 15 t' },
];
export function convoySVG(){
  const GAP = 150, parts = [], marks = [];
  let x = 0;                                  // build from the rear-most rig forward
  const order = [...RIGS].reverse();
  for (const rig of order){
    // measure a rig: trailer length + tractor 340
    const tLen = rig.kind === 'lowbed' ? 760 : rig.kind === 'flatbed' ? 700 : 640;
    const kingpin = x + tLen;
    const [trl] = rig.kind === 'lowbed' ? lowbed(kingpin, rig.cargo) : rig.kind === 'flatbed' ? flatbed(kingpin, rig.cargo) : tanker(kingpin, rig.kind);
    const [trc] = tractor(kingpin - 95);
    parts.push(`<g class="rig" data-name="${rig.name}"><ellipse cx="${(x + kingpin + 240) / 2}" cy="${GY + 4}" rx="${(kingpin + 240 - x) / 2 + 20}" ry="7" fill="#000" opacity=".28"/>${trl}${trc}</g>`);
    marks.push({ name: rig.name, from: x, to: kingpin + 245 });
    x = kingpin + 245 + GAP;
  }
  const W = x - GAP + 20;
  return { svg: `<svg viewBox="-20 0 ${W + 20} ${GY + 16}" preserveAspectRatio="xMinYMax meet" xmlns="http://www.w3.org/2000/svg">${DEFS}${parts.join('')}</svg>`, width: W + 20, height: GY + 16, marks: marks.reverse() };
}
