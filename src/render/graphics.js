// Графика страницы: сантиметры, ось Y вниз. Примитивы — плоские контуры + заливка/обводка.
// Один и тот же список примитивов рисуют SVG (экран) и PDF (печать), поэтому предпросмотр
// в точности совпадает с напечатанным листом.
//
//   const g = new Graphics({ w: 19, h: 27, mono: false });
//   g.rect(1, 1, 5, 5, { fill: '#f3e2c8', stroke: '#222', w: 0.03 });
//   g.text('Привет', 3.5, 4, { size: 0.5, anchor: 'middle', bold: true });
//   g.prims → [{ d: [...], fill, stroke, w, dash, cap, join }, …]
//
// Тёплые тона — цвета; при mono: true (термопринтер и экономная печать) цвет заменяется узором,
// чтобы детали оставались различимыми без серого.

import { textPaths, measureText, wrapText } from './font.js';

const KAPPA = 0.5522847498;
const r3 = (v) => Math.round(v * 1000) / 1000;

export const BLACK = '#141414';
export const WHITE = '#ffffff';

/** Точка: {x,y} или [x,y] → {x,y}. */
export const pt = (p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : p);
export const P = (x, y) => ({ x, y });
export const polar = (c, deg, r) => ({ x: c.x + Math.cos((deg * Math.PI) / 180) * r, y: c.y + Math.sin((deg * Math.PI) / 180) * r });
export const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** Полилиния из точек → команды пути. */
export function pathOf(pts, closed = false) {
  const d = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pt(pts[i]);
    d.push([i ? 'L' : 'M', r3(p.x), r3(p.y)]);
  }
  if (closed) d.push(['Z']);
  return d;
}

/** Плоский контур шрифта ['M',x,y,'L',…,'Z'] → команды [['M',x,y],…]. */
export function flatCmds(flat) {
  const out = [];
  let k = 0;
  while (k < flat.length) {
    const op = flat[k++];
    if (op === 'Z') { out.push(['Z']); continue; }
    const n = op === 'Q' ? 2 : op === 'C' ? 3 : 1;
    const a = [op];
    for (let j = 0; j < n * 2; j++) a.push(flat[k++]);
    out.push(a);
  }
  return out;
}

/** Круг кривыми Безье (ровный и в PDF, и в SVG). */
export function circleD(cx, cy, r) {
  const k = r * KAPPA;
  return [
    ['M', r3(cx + r), r3(cy)],
    ['C', r3(cx + r), r3(cy + k), r3(cx + k), r3(cy + r), r3(cx), r3(cy + r)],
    ['C', r3(cx - k), r3(cy + r), r3(cx - r), r3(cy + k), r3(cx - r), r3(cy)],
    ['C', r3(cx - r), r3(cy - k), r3(cx - k), r3(cy - r), r3(cx), r3(cy - r)],
    ['C', r3(cx + k), r3(cy - r), r3(cx + r), r3(cy - k), r3(cx + r), r3(cy)],
    ['Z'],
  ];
}

/** Прямоугольник со скруглёнными углами. */
export function roundRectD(x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  if (!rr) return [['M', r3(x), r3(y)], ['L', r3(x + w), r3(y)], ['L', r3(x + w), r3(y + h)], ['L', r3(x), r3(y + h)], ['Z']];
  const k = rr * KAPPA;
  return [
    ['M', r3(x + rr), r3(y)],
    ['L', r3(x + w - rr), r3(y)],
    ['C', r3(x + w - rr + k), r3(y), r3(x + w), r3(y + rr - k), r3(x + w), r3(y + rr)],
    ['L', r3(x + w), r3(y + h - rr)],
    ['C', r3(x + w), r3(y + h - rr + k), r3(x + w - rr + k), r3(y + h), r3(x + w - rr), r3(y + h)],
    ['L', r3(x + rr), r3(y + h)],
    ['C', r3(x + rr - k), r3(y + h), r3(x), r3(y + h - rr + k), r3(x), r3(y + h - rr)],
    ['L', r3(x), r3(y + rr)],
    ['C', r3(x), r3(y + rr - k), r3(x + rr - k), r3(y), r3(x + rr), r3(y)],
    ['Z'],
  ];
}

/** Дуга окружности (углы в градусах, 0 — вправо, 90 — вниз). */
export function arcPts(cx, cy, r, a0, a1) {
  const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) / 6));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + (a1 - a0) * (i / n)) * Math.PI) / 180;
    out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return out;
}

/** Габариты набора точек/контуров. */
export function bboxOf(pts) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p0 of pts) {
    const p = pt(p0);
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY, minX, minY, maxX, maxY };
}

/** Аффинное преобразование контура: масштаб → сдвиг → поворот вокруг (0,0) → перенос в (tx,ty). */
export function transformD(d, { scale = 1, sx = scale, sy = scale, angle = 0, tx = 0, ty = 0 } = {}) {
  const a = (angle * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const map = (x, y) => {
    const X = x * sx, Y = y * sy;
    return [r3(tx + X * ca - Y * sa), r3(ty + X * sa + Y * ca)];
  };
  const out = [];
  for (const c of d) {
    const n = [c[0]];
    if (c[0] === 'L' || c[0] === 'M') n.push(...map(c[1], c[2]));
    else if (c[0] === 'Q') n.push(...map(c[1], c[2]), ...map(c[3], c[4]));
    else if (c[0] === 'C') n.push(...map(c[1], c[2]), ...map(c[3], c[4]), ...map(c[5], c[6]));
    out.push(n);
  }
  return out;
}

// ───────────────────────── узоры ─────────────────────────

/**
 * Узор внутри прямоугольника (список примитивов, обрезанных вызывающей стороной).
 * kind: dots | hatch | cross | hlines | vlines | grid | diag | solid | zig
 */
export function patternPrims(kind, x, y, w, h, { gap = 0.3, wgt = 0.028, color = BLACK, dot = 0.05 } = {}) {
  const out = [];
  const add = (d, fill = null, stroke = null) => out.push({ d, fill, stroke, w: stroke ? wgt : 0, dash: null, cap: 'butt', join: 'miter' });
  const line = (x1, y1, x2, y2) => add([['M', r3(x1), r3(y1)], ['L', r3(x2), r3(y2)]], null, color);
  const dotAt = (cx, cy) => add(circleD(cx, cy, dot), color, null);
  const g = Math.max(0.12, gap);
  if (kind === 'solid') return [{ d: [['M', r3(x), r3(y)], ['L', r3(x + w), r3(y)], ['L', r3(x + w), r3(y + h)], ['L', r3(x), r3(y + h)], ['Z']], fill: color, stroke: null, w: 0, dash: null }];
  if (kind === 'dots') {
    for (let yy = y + g / 2; yy < y + h; yy += g) {
      for (let xx = x + g / 2 + (Math.round((yy - y) / g) % 2 ? g / 2 : 0); xx < x + w; xx += g) dotAt(xx, yy);
    }
    return out;
  }
  if (kind === 'vlines' || kind === 'grid') {
    for (let xx = x + g / 2; xx < x + w; xx += g) line(xx, y, xx, y + h);
  }
  if (kind === 'hlines' || kind === 'grid') {
    for (let yy = y + g / 2; yy < y + h; yy += g) line(x, yy, x + w, yy);
  }
  if (kind === 'hatch' || kind === 'cross' || kind === 'diag') {
    // линии под 45°: x - y = c
    for (let c = x - (y + h); c < x + w - y; c += g) {
      const x1 = Math.max(x, c + y), x2 = Math.min(x + w, c + y + h);
      if (x2 > x1) line(x1, x1 - c, x2, x2 - c);
    }
    if (kind === 'cross') {
      for (let c = x + y; c < x + w + y + h; c += g) {
        const x1 = Math.max(x, c - (y + h)), x2 = Math.min(x + w, c - y);
        if (x2 > x1) line(x1, c - x1, x2, c - x2);
      }
    }
  }
  if (kind === 'zig') {
    for (let yy = y; yy < y + h; yy += g * 2) {
      const pts = [];
      for (let xx = x; xx <= x + w; xx += g) pts.push([xx, yy + (Math.round((xx - x) / g) % 2 ? g : 0)]);
      add(pathOf(pts), null, color);
    }
  }
  return out;
}

/** Мелкий крестик (метка совмещения, «вырезать здесь»). */
export function crossD(cx, cy, s) {
  return [[['M', r3(cx - s), r3(cy - s)], ['L', r3(cx + s), r3(cy + s)]], [['M', r3(cx + s), r3(cy - s)], ['L', r3(cx - s), r3(cy + s)]]];
}

// ───────────────────────── страница ─────────────────────────

export class Graphics {
  /**
   * @param {{w:number,h:number,mono?:boolean,paper?:string,ink?:string,bleed?:number}} o
   */
  constructor({ w, h, mono = false, paper = WHITE, ink = BLACK } = {}) {
    this.W = w;
    this.H = h;
    this.mono = mono;
    this.paper = paper;
    this.ink = ink;
    this.prims = [];
    this.stats = { texts: 0, minText: Infinity, shapes: 0 };
  }

  /** Заливка с учётом режима: цвет → в mono узор. */
  tint(color, pattern = 'dots') {
    if (!this.mono) return { fill: color };
    if (pattern === 'solid' || pattern === 'black') return { fill: this.ink };
    if (pattern === 'none' || !pattern) return {};
    return { pattern };
  }

  textColor(color) {
    return this.mono ? this.ink : color || this.ink;
  }

  _add(prim) {
    this.prims.push(prim);
    return this;
  }

  /** Контур по точкам. */
  path(pts, { closed = true, ...style } = {}) {
    return this.shape(pathOf(pts, closed), style);
  }

  /** Произвольный контур командами ['M',x,y]… */
  shape(d, { fill = null, stroke = null, w = 0.025, dash = null, cap = 'butt', join = 'miter', pattern = null, opacity = 1 } = {}) {
    this.stats.shapes++;
    if (pattern) {
      const pts = [];
      for (const c of d) {
        if (c[0] === 'M' || c[0] === 'L') pts.push({ x: c[1], y: c[2] });
        else if (c[0] === 'Q') pts.push({ x: c[1], y: c[2] }, { x: c[3], y: c[4] });
        else if (c[0] === 'C') pts.push({ x: c[1], y: c[2] }, { x: c[3], y: c[4] }, { x: c[5], y: c[6] });
      }
      const bb = bboxOf(pts.length ? pts : [{ x: 0, y: 0 }]);
      const sz = Math.sqrt(Math.max(bb.w, 0.01) * Math.max(bb.h, 0.01));
      const gap = Math.max(0.28, Math.min(0.85, sz / 9));
      const items = patternPrims(pattern, bb.minX, bb.minY, Math.max(bb.w, 0.01), Math.max(bb.h, 0.01), { color: this.ink, gap });
      this._add({ clip: d, items });
      if (stroke) this._add({ d, fill: null, stroke, w, dash, cap, join });
      return this;
    }
    this._add({ d, fill, stroke, w, dash, cap, join, ...(opacity !== 1 ? { opacity } : {}) });
    return this;
  }

  rect(x, y, w, h, style = {}) {
    return this.shape(roundRectD(x, y, w, h, style.r || 0), style);
  }

  /** Прямоугольник с узором/заливкой (удобно для клеток доски). */
  cell(x, y, cw, ch, { fill, pattern, stroke = null, sw = 0.02, dash = null, r = 0 } = {}) {
    return this.shape(roundRectD(x, y, cw, ch, r), { fill: this.mono ? null : fill, pattern: this.mono ? pattern : null, stroke, w: sw, dash });
  }

  circle(cx, cy, r, style = {}) {
    return this.shape(circleD(cx, cy, r), style);
  }

  ellipse(cx, cy, rx, ry, style = {}) {
    const kx = rx * KAPPA, ky = ry * KAPPA;
    const d = [
      ['M', r3(cx + rx), r3(cy)],
      ['C', r3(cx + rx), r3(cy + ky), r3(cx + kx), r3(cy + ry), r3(cx), r3(cy + ry)],
      ['C', r3(cx - kx), r3(cy + ry), r3(cx - rx), r3(cy + ky), r3(cx - rx), r3(cy)],
      ['C', r3(cx - rx), r3(cy - ky), r3(cx - kx), r3(cy - ry), r3(cx), r3(cy - ry)],
      ['C', r3(cx + kx), r3(cy - ry), r3(cx + rx), r3(cy - ky), r3(cx + rx), r3(cy)],
      ['Z'],
    ];
    return this.shape(d, style);
  }

  line(x1, y1, x2, y2, { stroke = this.ink, w = 0.025, dash = null, cap = 'butt' } = {}) {
    return this.shape([['M', r3(x1), r3(y1)], ['L', r3(x2), r3(y2)]], { stroke, w, dash, cap });
  }

  arc(cx, cy, r, a0, a1, style = {}) {
    return this.path(arcPts(cx, cy, r, a0, a1), { closed: false, ...style, stroke: style.stroke || this.ink, fill: null });
  }

  /** Закрашенная область → узор (термопринтер): обрезаем узор контуром. */
  patternShape(d, kind, { gap = 0.3, wgt = 0.028 } = {}) {
    const pts = [];
    for (const c of d) {
      if (c[0] === 'M' || c[0] === 'L') pts.push({ x: c[1], y: c[2] });
      else if (c[0] === 'Q') pts.push({ x: c[1], y: c[2] }, { x: c[3], y: c[4] });
      else if (c[0] === 'C') pts.push({ x: c[1], y: c[2] }, { x: c[3], y: c[4] }, { x: c[5], y: c[6] });
    }
    const bb = bboxOf(pts);
    const items = patternPrims(kind, bb.minX, bb.minY, bb.w, bb.h, { gap, wgt, color: this.ink });
    return this._add({ clip: d, items });
  }

  // ───────────── текст ─────────────

  text(str, x, y, { size = 0.4, bold = false, anchor = 'start', angle = 0, color = null, maxWidth = 0 } = {}) {
    const s = String(str ?? '');
    if (!s) return 0;
    const paths = textPaths(s, { size, bold, anchor, angle, x, y });
    if (!paths.length) return 0;
    const fill = this.textColor(color);
    const d = [];
    for (const flat of paths) d.push(...flatCmds(flat));
    this._add({ d, fill, stroke: null, w: 0, dash: null });
    this.stats.texts++;
    if (size < this.stats.minText) this.stats.minText = size;
    return measureText(s, size, bold);
  }

  /** Абзац с переносом. Возвращает высоту блока. */
  paragraph(str, x, y, { width = 17, size = 0.36, bold = false, color = null, lineGap = 1.35, anchor = 'start' } = {}) {
    const lines = wrapText(String(str ?? ''), size, bold, width);
    let yy = y;
    for (const l of lines) {
      if (l) this.text(l, anchor === 'middle' ? x + width / 2 : x, yy, { size, bold, color, anchor });
      yy += size * lineGap;
    }
    return yy - y;
  }

  /** Высота абзаца без рисования. */
  paragraphHeight(str, { width = 17, size = 0.36, bold = false, lineGap = 1.35 } = {}) {
    return wrapText(String(str ?? ''), size, bold, width).length * size * lineGap;
  }

  measure(str, size = 0.4, bold = false) {
    return measureText(String(str ?? ''), size, bold);
  }

  /** Маркированный список; возвращает высоту. */
  bullets(items, x, y, { width = 17, size = 0.34, gap = 0.12, color = null } = {}) {
    let yy = y;
    for (const it of items) {
      this.circle(x + 0.065, yy - size * 0.32, 0.045, { fill: this.textColor(color) });
      const h = this.paragraph(it, x + 0.28, yy, { width: width - 0.28, size, color });
      yy += h + gap;
    }
    return yy - y;
  }
}

export { measureText, wrapText };
