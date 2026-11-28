// Generates the vector emblem assets from the shared geometry.
// Usage: node tools/build-brand.js
const fs = require('fs');
const path = require('path');
const G = require('../assets/js/emblem-geometry.js');

const S = 100;
const p = (k) => [G.nodes[k][0] * S, -G.nodes[k][1] * S];
const f = (n) => +n.toFixed(2);

function emblemSVG({ fill, defs = '', glow = false, title = 'ZynAIde emblem' }) {
  const bw = G.dims.beamRadius * 2 * S;
  const lines = G.beams.map(([a, b]) => {
    const A = p(a), B = p(b);
    return `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}"/>`;
  }).join('');
  const z = G.zQuads().map(({ quad }) =>
    `<polygon points="${quad.map(([x, y]) => `${f(x * S)},${f(-y * S)}`).join(' ')}"/>`).join('');
  const circles = G.sphereNodes.map((k) => {
    const A = p(k);
    const r = (k === 'C' ? G.dims.centerRadius : G.dims.nodeRadius) * S;
    return `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="${f(r)}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -118 208 236" role="img" aria-label="${title}">
<title>${title}</title>
<defs>${defs}${glow ? '<filter id="g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' : ''}</defs>
<g ${glow ? 'filter="url(#g)"' : ''}>
<g stroke="${fill}" stroke-width="${f(bw)}" stroke-linecap="butt" fill="none">${lines}</g>
<g fill="${fill}">${z}${circles}</g>
</g>
</svg>
`;
}

const [dx, dy] = G.gradientDir;
const L = 105;
const gradDefs = `<linearGradient id="zg" gradientUnits="userSpaceOnUse" x1="${f(dx * L)}" y1="${f(-dy * L)}" x2="${f(-dx * L)}" y2="${f(dy * L)}">${
  G.gradientStops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const silverDefs = `<linearGradient id="zs" gradientUnits="userSpaceOnUse" x1="-90" y1="-110" x2="90" y2="110"><stop offset="0" stop-color="#F2F2F5"/><stop offset="0.45" stop-color="#C9C9D0"/><stop offset="0.7" stop-color="#9A9AA3"/><stop offset="1" stop-color="#D6D6DC"/></linearGradient>`;

const out = path.join(__dirname, '..', 'assets', 'brand');
fs.writeFileSync(path.join(out, 'emblem.svg'), emblemSVG({ fill: 'url(#zg)', defs: gradDefs }));
fs.writeFileSync(path.join(out, 'emblem-glow.svg'), emblemSVG({ fill: 'url(#zg)', defs: gradDefs, glow: true }));
fs.writeFileSync(path.join(out, 'emblem-silver.svg'), emblemSVG({ fill: 'url(#zs)', defs: silverDefs }));
fs.writeFileSync(path.join(out, 'emblem-mono.svg'), emblemSVG({ fill: '#000' }));
// Favicon: emblem on a Nocturne tile for legibility at small sizes.
fs.writeFileSync(path.join(out, '..', '..', 'favicon.svg'),
  emblemSVG({ fill: 'url(#zg)', defs: gradDefs }).replace('<g ', '<rect x="-104" y="-118" width="208" height="236" rx="36" fill="#17141F"/><g transform="scale(0.86)" '));
console.log('brand assets written');
