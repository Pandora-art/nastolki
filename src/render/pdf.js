// Печать: PDF для А4 (по листам) и PDF-лента для термопринтера (рулон 210 мм).
//
//   await makeA4(pages, meta)      → Uint8Array    один PDF-лист на каждую страницу игры
//   await makeThermal(pages, meta) → Uint8Array    непрерывная лента 210 мм: страницы идут друг за другом
//
// Единицы страницы игры — сантиметры, начало координат в левом верхнем углу ПОЛЕЗНОГО ПОЛЯ.
// A4: лист 210×297 мм, полезное поле 190×270 мм (поля по 1 см). На каждом листе — колонтитул,
// метки реза по углам и подпись «лист N из M». Первый лист — обложка с квадратом 5×5 см.
// Термолента: ширина ровно 210 мм, без полей; между страницами — линия разреза и подпись.

import { PdfWriter, PT_PER_CM, num } from './pdf-writer.js';
import { textPaths } from './font.js';
import { flatCmds, circleD } from './graphics.js';

export const A4_W_CM = 21;
export const A4_H_CM = 29.7;
export const A4_PT = { w: A4_W_CM * PT_PER_CM, h: A4_H_CM * PT_PER_CM };

export const FIELD = { x: 1, y: 1.35, w: 19, h: 27 };
export const PAGE = { w: 19, h: 27 }; // размер полезного поля, в котором рисуют игры

export const THERMAL_W_CM = 21; // 210 мм — ширина рулона
export const THERMAL_FIELD_X = 1;
export const THERMAL_FIELD_W = 19;
export const THERMAL_MAX_CM = 300; // один PDF-лист ленты не длиннее 3 м (дальше — «лента 2»)

const INK = '#000000';
const GRAY = '#7a7a7a';
const LIGHT = '#c9c9c9';

// ───────────────────────── примитивы → PDF ─────────────────────────

function drawPrim(page, p, dx, dy) {
  if (p.clip) {
    page.q();
    page.scenePath(p.clip, dx, dy);
    page.clip();
    for (const q of p.items) drawPrim(page, q, dx, dy);
    page.Q();
    return;
  }
  const hasFill = !!p.fill;
  const hasStroke = !!p.stroke && p.w > 0;
  if (!hasFill && !hasStroke) return;
  page.scenePath(p.d, dx, dy);
  if (hasFill) page.fillColor(p.fill);
  if (hasStroke) {
    page.strokeColor(p.stroke);
    page.lineWidth(p.w, 0.02);
    page.dash(p.dash || null);
    page.cap(p.cap || 'butt');
    page.join(p.join || 'miter');
  }
  if (hasFill && hasStroke) page.B();
  else if (hasFill) page.f();
  else page.S();
}

/** Габариты примитива (для отсечения по листу). */
function primBox(p) {
  if (p._b) return p._b;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const scan = (d) => {
    for (const c of d) {
      for (let i = 1; i < c.length; i += 2) {
        if (c[i] < minX) minX = c[i];
        if (c[i] > maxX) maxX = c[i];
        if (c[i + 1] < minY) minY = c[i + 1];
        if (c[i + 1] > maxY) maxY = c[i + 1];
      }
    }
  };
  if (p.d) scan(p.d);
  if (p.clip) scan(p.clip);
  if (p.items) for (const q of p.items) scan(q.d);
  const pad = (p.w || 0) + 0.05;
  p._b = { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
  return p._b;
}

function drawPrims(page, prims, dx, dy, clip) {
  if (clip) {
    page.q();
    page.rect(clip.x + dx, clip.y + dy, clip.w, clip.h);
    page.clip();
  }
  for (const p of prims) {
    if (p.visible === false) continue;
    if (clip) {
      const b = primBox(p);
      if (b.maxX < clip.x || b.minX > clip.x + clip.w || b.maxY < clip.y || b.minY > clip.y + clip.h) continue;
    }
    drawPrim(page, p, dx, dy);
  }
  if (clip) page.Q();
}

function text(page, str, x, y, { size = 0.3, bold = false, anchor = 'start', color = INK, angle = 0 }) {
  const paths = textPaths(String(str ?? ''), { size, bold, anchor, angle, x, y });
  if (!paths.length) return;
  page.fillColor(color);
  for (const c of paths) page.scenePath(flatCmds(c));
  page.f();
}

// ───────────────────────── A4 ─────────────────────────

const contentOrigin = (portrait) => (portrait ? FIELD : FIELD);

/** Метки реза: короткие уголки вокруг полезного поля. */
function cropMarks(page, x, y, w, h) {
  const L = 0.5;
  page.strokeColor(LIGHT);
  page.lineWidth(0.015);
  const corners = [
    [x, y, -1, -1],
    [x + w, y, 1, -1],
    [x, y + h, -1, 1],
    [x + w, y + h, 1, 1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    page.m(cx, cy);
    page.l(cx + sx * L, cy);
    page.S();
    page.m(cx, cy);
    page.l(cx, cy + sy * L);
    page.S();
  }
}

/** Один лист A4 для страницы игры. */
function drawSheet(page, pg, no, total, meta) {
  page.setView(PT_PER_CM, 0, 0);
  // рамка полезного поля — очень светлая, чтобы было видно, где резать
  cropMarks(page, FIELD.x, FIELD.y, FIELD.w, FIELD.h);

  // колонтитул
  text(page, meta.title, FIELD.x, 0.78, { size: 0.26, bold: true, color: INK });
  text(page, `${pg.label ? pg.label + ' · ' : ''}${no} / ${total}`, FIELD.x + FIELD.w, 0.78, { size: 0.26, anchor: 'end', color: GRAY });
  page.strokeColor(LIGHT);
  page.lineWidth(0.012);
  page.m(FIELD.x, 1.02).l(FIELD.x + FIELD.w, 1.02).S();

  drawPrims(page, pg.g.prims, FIELD.x, FIELD.y, { x: 0, y: 0, w: pg.g.W, h: pg.g.H });

  // цветные полосы темы — чтобы листы было приятно печатать
  if (pg.accent) {
    page.fillColor(pg.accent);
    page.rect(FIELD.x, 1.1, FIELD.w, 0.1).f();
    page.rect(FIELD.x, 28.62, FIELD.w, 0.08).f();
  }
  if (pg.accent2) {
    page.fillColor(pg.accent2);
    page.rect(FIELD.x, 28.62, FIELD.w * 0.28, 0.08).f();
  }

  // низ: напоминание про масштаб — на первом листе
  if (no === 1) {
    text(page, 'Печать 100 % · проверьте квадрат 5 см', FIELD.x, 29.18, { size: 0.24, color: GRAY });
    text(page, meta.brand || '', FIELD.x + FIELD.w, 29.18, { size: 0.24, color: GRAY, anchor: 'end' });
  } else {
    text(page, `${meta.title} · лист ${no} из ${total}`, FIELD.x, 29.18, { size: 0.24, color: GRAY });
    text(page, meta.brand || '', FIELD.x + FIELD.w, 29.18, { size: 0.24, color: GRAY, anchor: 'end' });
  }
}

/**
 * @param {Array} pages  страницы игры [{ id, label, g: Graphics, kind }]
 * @param {{title:string, brand?:string, subject?:string}} meta
 */
export async function makeA4(pages, meta) {
  const w = new PdfWriter({ title: meta.title, creator: 'Настолки', subject: meta.subject || 'Настольная игра для печати на A4', producer: 'Настолки' });
  pages.forEach((pg, i) => {
    const page = w.addPage(A4_PT.w, A4_PT.h);
    drawSheet(page, pg, i + 1, pages.length, meta);
  });
  return w.finish();
}

// ───────────────────────── термолента ─────────────────────────

/** Линия разреза с ножницами. */
function cutLine(page, y, label) {
  page.strokeColor(INK);
  page.lineWidth(0.02);
  page.dash([0.18, 0.12]);
  page.m(0.4, y).l(THERMAL_W_CM - 0.4, y).S();
  page.dash(null);
  // ножницы: два кружка и две линии лезвий
  const cx = 0.55, cy = y - 0.22;
  page.scenePath(circleD(cx, cy, 0.1));
  page.strokeColor(INK);
  page.lineWidth(0.02);
  page.S();
  page.scenePath(circleD(cx + 0.24, cy, 0.1));
  page.S();
  page.m(cx + 0.02, cy + 0.08).l(cx + 0.42, cy + 0.32).S();
  page.m(cx + 0.02, cy - 0.08).l(cx + 0.42, cy - 0.32).S();
  text(page, label, 1.1, y - 0.18, { size: 0.24, bold: true });
}

/** Заголовок ленты. */
function thermalHead(page, y, meta, part, parts) {
  text(page, 'НАСТОЛКИ · ЛЕНТА 210 ММ', 1, y + 0.55, { size: 0.26, bold: true, color: INK });
  text(page, meta.title, 1, y + 1.25, { size: 0.62, bold: true, color: INK });
  if (meta.subtitle) text(page, meta.subtitle, 1, y + 1.72, { size: 0.3, color: INK });
  page.strokeColor(INK);
  page.lineWidth(0.03);
  page.m(1, y + 1.92).l(20, y + 1.92).S();
  // квадрат 5 см
  const sq = 5;
  page.strokeColor(INK);
  page.lineWidth(0.03);
  page.rect(1, y + 2.1, sq, sq).S();
  page.m(1, y + 2.1 + sq / 2).l(1 + sq, y + 2.1 + sq / 2).S();
  page.m(1 + sq / 2, y + 2.1).l(1 + sq / 2, y + 2.1 + sq).S();
  text(page, '5 × 5 см — проверьте масштаб', 6.4, y + 2.55, { size: 0.3, bold: true });
  text(page, meta.thermalNote || 'Печать без полей · фактический размер · чёрно-белая', 6.4, y + 2.98, { size: 0.26 });
  if (meta.partsLine) text(page, meta.partsLine, 6.4, y + 3.4, { size: 0.26 });
  if (parts > 1) text(page, `лента ${part} из ${parts}`, 6.4, y + 3.8, { size: 0.26, bold: true });
  return y + 7.5;
}

/** Одна лента: страницы подряд, каждая со своей подписью и линией разреза. */
function drawStrip(page, y0, pages, meta, part, parts) {
  let y = thermalHead(page, y0, meta, part, parts);
  pages.forEach((pg, i) => {
    // линия разреза перед каждым блоком (кроме первого — там заголовок)
    cutLine(page, y, `${pg.label || meta.title}${pg.kind === 'rules' ? '' : ''}`);
    y += 0.55;
    drawPrims(page, pg.g.prims, THERMAL_FIELD_X, y, { x: 0, y: 0, w: pg.g.W, h: pg.g.H });
    y += pg.g.H;
    text(page, `${meta.title} · ${pg.label || ''} · ${i + 1}/${pages.length}`, 1, y + 0.32, { size: 0.22, color: INK });
    y += 0.75;
  });
  cutLine(page, y, 'конец');
  return y + 0.9;
}

/** Разбиение страниц на ленты ≤ 300 см (режем только между страницами). */
function splitStrips(pages, meta) {
  const headH = 8.2;
  const tailH = 1.2;
  const blockH = (pg) => pg.g.H + 1.35;
  const strips = [];
  let cur = [];
  let h = headH;
  for (const pg of pages) {
    const bh = blockH(pg);
    if (cur.length && h + bh + tailH > THERMAL_MAX_CM) {
      strips.push(cur);
      cur = [];
      h = headH;
    }
    cur.push(pg);
    h += bh;
  }
  if (cur.length) strips.push(cur);
  return strips;
}

export async function makeThermal(pages, meta) {
  const strips = splitStrips(pages, meta);
  const w = new PdfWriter({ title: `${meta.title} — лента для термопринтера`, creator: 'Настолки', subject: 'Рулон 210 мм, чёрно-белая печать', producer: 'Настолки' });
  strips.forEach((list, si) => {
    let totalH = 8.2 + 1.2;
    for (const pg of list) totalH += pg.g.H + 1.35;
    totalH += 0.6;
    const page = w.addPage(THERMAL_W_CM * PT_PER_CM, totalH * PT_PER_CM);
    page.setView(PT_PER_CM, 0, 0);
    drawStrip(page, 0, list, meta, si + 1, strips.length);
  });
  return w.finish();
}

// ───────────────────────── проверка попадания ─────────────────────────

/** Все ли примитивы внутри поля (для автотестов). Возвращает список проблем. */
export function pageProblems(pg, tol = 0.02) {
  const out = [];
  const W = pg.g.W, H = pg.g.H;
  const walk = (prims) => {
    for (const p of prims) {
      if (p.items) walk(p.items);
      if (p.clip) walk([{ d: p.clip }]);
      if (!p.d) continue;
      for (const c of p.d) {
        for (let i = 1; i < c.length; i += 2) {
          const x = c[i], y = c[i + 1];
          if (!Number.isFinite(x) || !Number.isFinite(y)) out.push(`${pg.id}: NaN в контуре`);
          else if (x < -tol || x > W + tol || y < -tol || y > H + tol) out.push(`${pg.id}: точка (${x.toFixed(2)}, ${y.toFixed(2)}) вне поля ${W}×${H}`);
        }
      }
    }
  };
  walk(pg.g.prims);
  if (out.length > 6) out.length = 6;
  return out;
}
