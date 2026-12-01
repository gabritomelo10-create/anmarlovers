// Desenho da marca ALL IN em canvas e SVG, a partir dos logos vetorizados.
import { ICON, ICON_ALT, LOGO_H, LOGO_V, LOGO_ULTRA } from './allin-data.js';

export const C = { laranja: '#ED5500', luz: '#F7781E', preto: '#0B0C0D', gelo: '#F2F2F2' };
export { ICON, ICON_ALT, LOGO_H, LOGO_V, LOGO_ULTRA };

const cache = new Map();
const p2d = d => { if (!cache.has(d)) cache.set(d, new Path2D(d)); return cache.get(d); };
const partsOf = m => m.parts ? Object.values(m.parts) : [m.d];

// Desenha uma marca (ícone ou logo) com largura w e canto superior esquerdo em (x, y)
export function draw(ctx, mark, x, y, w, color) {
  const s = w / mark.w;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = color;
  partsOf(mark).forEach(d => ctx.fill(p2d(d), 'evenodd'));
  ctx.restore();
  return mark.h * s;
}
// Centralizado em (cx, cy) com altura h
export function drawCentered(ctx, mark, cx, cy, h, color) {
  const w = h * mark.w / mark.h;
  draw(ctx, mark, cx - w / 2, cy - h / 2, w, color);
}

// Pattern de ícones em diagonal, como nos copos e na papelaria
export function iconPattern(fg, bg, cell = 160, cols = 4, rows = 4, rot = -18) {
  const cv = document.createElement('canvas'); cv.width = cell * cols; cv.height = cell * rows;
  const g = cv.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); }
  for (let r = -1; r <= rows; r++) for (let c = -1; c <= cols; c++) {
    g.save(); g.translate(c * cell + cell / 2 + (r % 2 ? cell / 2 : 0), r * cell + cell / 2); g.rotate(rot * Math.PI / 180);
    drawCentered(g, ICON, 0, 0, cell * .42, fg); g.restore();
  }
  return cv;
}

// SVG com cada parte num <g> próprio (para animar)
export function markSVG(mark, { label = 'ALL IN Consultoria', cls = '' } = {}) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${mark.w} ${mark.h}`);
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label);
  if (cls) svg.setAttribute('class', cls);
  const entries = mark.parts ? Object.entries(mark.parts) : [['all', mark.d]];
  entries.forEach(([k, d]) => {
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'part part-' + k);
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill-rule', 'evenodd'); p.setAttribute('fill', 'currentColor');
    g.appendChild(p); svg.appendChild(g);
  });
  return svg;
}
