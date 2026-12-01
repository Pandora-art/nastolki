// SVG-вывод страницы: тот же список примитивов, что уходит в PDF, поэтому предпросмотр
// совпадает с печатью. Единицы viewBox — сантиметры.
//
//   pageToSVG(g, { background='#fff', padding=0 }) → '<svg …>'

const f2 = (v) => {
  const r = Math.round(v * 100) / 100;
  return String(Object.is(r, -0) ? 0 : r);
};

function dStr(d) {
  let s = '';
  for (const c of d) {
    s += c[0];
    for (let i = 1; i < c.length; i++) s += (i > 1 ? ' ' : '') + f2(c[i]);
  }
  return s;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Один примитив, рекурсивно (учёт обрезки узора). */
function primSVG(p, uid, defs) {
  if (p.clip) {
    const id = `c${uid.n++}`;
    defs.push(`<clipPath id="${id}"><path d="${dStr(p.clip)}"/></clipPath>`);
    const inner = p.items.map((q) => primSVG(q, uid, defs)).join('');
    return `<g clip-path="url(#${id})">${inner}</g>`;
  }
  let a = `d="${dStr(p.d)}"`;
  a += p.fill ? ` fill="${p.fill}"` : ' fill="none"';
  if (p.stroke && p.w) {
    a += ` stroke="${p.stroke}" stroke-width="${f2(p.w)}"`;
    if (p.dash) a += ` stroke-dasharray="${p.dash.map(f2).join(' ')}"`;
    if (p.cap && p.cap !== 'butt') a += ` stroke-linecap="${p.cap}"`;
    if (p.join && p.join !== 'miter') a += ` stroke-linejoin="${p.join}"`;
  }
  return `<path ${a}/>`;
}

/**
 * @param {import('./graphics.js').Graphics} g
 * @param {{background?:string|null, padding?:number, title?:string}} o
 */
export function pageToSVG(g, { background = '#ffffff', padding = 0, title = '' } = {}) {
  const W = g.W + padding * 2;
  const H = g.H + padding * 2;
  const defs = [];
  const uid = { n: 0 };
  let body = '';
  for (const p of g.prims) body += primSVG(p, uid, defs);
  const defsStr = defs.length ? `<defs>${defs.join('')}</defs>` : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(W)} ${f2(H)}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img">` +
    (title ? `<title>${esc(title)}</title>` : '') +
    defsStr +
    (background ? `<rect x="0" y="0" width="${f2(W)}" height="${f2(H)}" fill="${background}"/>` : '') +
    `<g${padding ? ` transform="translate(${f2(padding)} ${f2(padding)})"` : ''}>${body}</g>` +
    '</svg>'
  );
}

/** Одна страница игры как SVG на белом листе А4 (для карточки «как будет напечатано»). */
export function sheetToSVG(g, { title = '', brand = '', pageNo = 1, total = 1 } = {}) {
  const W = 21, H = 29.7, x = 1, y = 1.35;
  const defs = [];
  const uid = { n: 0 };
  let body = '';
  for (const p of g.prims) body += primSVG(p, uid, defs);
  const head =
    `<text x="${x}" y="0.9" font-family="Arial, sans-serif" font-size="0.36" fill="#111">${esc(title)}</text>` +
    `<text x="${x + 19}" y="0.9" text-anchor="end" font-family="Arial, sans-serif" font-size="0.36" fill="#8a8a8a">${pageNo} / ${total}</text>` +
    `<line x1="${x}" y1="1.12" x2="${x + 19}" y2="1.12" stroke="#d8d8d8" stroke-width="0.02"/>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img">` +
    `<title>${esc(title)}</title>` +
    (defs.length ? `<defs>${defs.join('')}</defs>` : '') +
    `<rect width="${W}" height="${H}" fill="#ffffff"/>` +
    `<g transform="translate(${x} ${y})">${body}</g>` +
    head +
    `<text x="${x}" y="29.4" font-family="Arial, sans-serif" font-size="0.3" fill="#8a8a8a">${esc(brand)}</text>` +
    '</svg>'
  );
}
