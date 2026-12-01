// Общие блоки страниц: обложка, правила, доски, фишки, карты, кубики, линии реза.
// Игры собирают страницы из этих деталей — так все наборы выглядят единообразно.

import { Graphics, BLACK } from './render/graphics.js';
import { getTheme, playerStyle } from './themes.js';
import { icon, die } from './art/icons.js';
import { crown } from './art/pieces.js';

export const FIELD_W = 19;
export const FIELD_H = 27;

export const FS = { title: 1.05, h1: 0.56, h2: 0.42, body: 0.34, small: 0.28, tiny: 0.24 };

const CUT_W = 0.02;

// ───────────────────────── служебное ─────────────────────────

export function newPage(id, label, opts = {}) {
  const g = new Graphics({ w: FIELD_W, h: FIELD_H, mono: !!opts.mono, ink: opts.ink || BLACK });
  return { id, label, g };
}

/** Пунктирная линия реза с уголками. */
export function cutRect(g, x, y, w, h, { dash = [0.18, 0.13], color = '#111111', w2 = CUT_W, marks = true } = {}) {
  g.rect(x, y, w, h, { stroke: color, w: w2, dash, r: 0 });
  if (marks) {
    const m = 0.14;
    for (const [cx, cy, sx, sy] of [[x, y, -1, -1], [x + w, y, 1, -1], [x, y + h, -1, 1], [x + w, y + h, 1, 1]]) {
      g.line(cx, cy, cx + sx * m, cy, { stroke: color, w: w2 });
      g.line(cx, cy, cx, cy + sy * m, { stroke: color, w: w2 });
    }
  }
}

export function cutCircle(g, cx, cy, r, { color = '#111111', w2 = CUT_W } = {}) {
  g.circle(cx, cy, r, { stroke: color, w: w2, dash: [0.16, 0.12] });
}

/** Подпись «вырезать» с ножницами. */
export function cutHint(g, x, y, text = 'вырежьте по пунктиру', { size = FS.small, color = '#6b6b6b' } = {}) {
  g.text(text, x, y, { size, color });
}

/** Заголовок страницы внутри поля. */
export function pageTitle(g, title, sub, { y = 0.55, color = null } = {}) {
  const ink = color || g.ink;
  g.text(title, 0.3, y, { size: FS.h1, bold: true, color: ink });
  if (sub) g.text(sub, 0.3, y + 0.52, { size: FS.small, color: '#6b6b6b' });
  return y + (sub ? 0.95 : 0.7);
}

/** Горизонтальная линия. */
export function rule(g, x1, x2, y, { color = '#c9c9c9', w = 0.02, dash = null } = {}) {
  g.line(x1, y, x2, y, { stroke: color, w, dash });
}

// ───────────────────────── фишки ─────────────────────────

/**
 * Раскладка круглых фишек с линиями реза.
 * @param {Array} items [{ r, draw(g,cx,cy,r), label }]
 * @param {{x?:number,y?:number,w?:number,gap?:number, maxR?:number}} area
 * @returns {number} занятая высота
 */
export function circleParts(g, items, { x = 0.35, y = 1.5, w = 18.3, gap = 0.28, maxR = 1.4 } = {}) {
  if (!items.length) return 0;
  const r0 = Math.min(maxR, ...items.map((i) => i.r));
  const cols = Math.max(1, Math.floor((w + gap) / (2 * r0 + gap)));
  const cellW = (w - gap * (cols - 1)) / cols;
  const r = Math.min(r0, cellW / 2 - 0.02);
  let yy = y;
  for (let i = 0; i < items.length; i += cols) {
    const row = items.slice(i, i + cols);
    const cw = row.length * (2 * r) + (row.length - 1) * gap;
    let xx = x + (w - cw) / 2;
    for (const it of row) {
      const cx = xx + r;
      const cy = yy + r;
      cutCircle(g, cx, cy, r + 0.05);
      it.draw(g, cx, cy, r);
      xx += 2 * r + gap;
    }
    yy += 2 * r + gap;
  }
  return yy - y;
}

/** Фишка игрока: цветное (или узорное) поле, номер/буква, при желании — корона. */
export function playerToken(g, cx, cy, r, { mono, theme, player, text = '', king = false, symbol = null } = {}) {
  const st = playerStyle(mono, theme, player);
  g.circle(cx, cy, r, { ...st, stroke: '#111', w: 0.035 });
  g.circle(cx, cy, r * 0.78, { stroke: mono ? '#111' : '#ffffff', w: 0.015 });
  if (text) g.text(text, cx, cy + r * 0.2, { size: r * 0.75, bold: true, anchor: 'middle', color: mono ? (player === 1 ? '#fff' : '#111') : '#fff' });
  if (symbol) symbol(g, cx, cy, r * 0.9);
  if (king) crown(g, cx, cy - r * 0.35, r * 0.8, { fill: mono ? (player === 1 || player === 3 ? '#fff' : '#000') : '#fff', stroke: '#111', w: 0.02 });
}

/** Метка «1 / 2 / 3 / 4» на фишке. */
export function numberToken(g, cx, cy, r, n, opts) {
  g.circle(cx, cy, r, { stroke: '#111', w: 0.03, fill: '#fff' });
  g.text(String(n), cx, cy + r * 0.62, { size: r * 1.1, bold: true, anchor: 'middle' });
}

// ───────────────────────── доска ─────────────────────────

/**
 * Клетчатая доска N×M.
 * @param {{cell:number, n:number, m?:number, x?:number, y?:number, colors?:[string,string], mono?:boolean, border?:number, coords?:boolean, label?:Function}} o
 * @returns {{x,y,w,h,cell}}
 */
export function checkerBoard(g, o) {
  const { cell, n, m = n } = o;
  const x = o.x ?? (FIELD_W - n * cell) / 2;
  const y = o.y ?? 1.2;
  const border = o.border ?? 0.32;
  const colors = o.colors || ['#f2e7d0', '#3f6b4a'];
  const monoPat = o.monoPatterns || ['none', 'hatch'];
  g.rect(x - border, y - border, n * cell + 2 * border, m * cell + 2 * border, { fill: o.frame ?? '#2c2a25', stroke: '#111', w: 0.03, r: 0.08 });
  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++) {
      const dark = (i + j) % 2 === 1;
      const fill = dark ? colors[1] : colors[0];
      g.rect(x + i * cell, y + j * cell, cell, cell, {
        fill: g.mono ? (dark ? null : '#ffffff') : fill,
        pattern: g.mono && dark ? monoPat[1] : null,
        stroke: g.mono ? '#111' : null,
        w: g.mono ? 0.012 : 0,
      });
    }
  }
  g.rect(x, y, n * cell, m * cell, { stroke: '#111', w: 0.035 });
  if (o.coords) {
    const letters = 'ABCDEFGH';
    const col = o.coordColor || '#f2e7d0';
    for (let i = 0; i < n; i++) g.text(letters[i], x + (i + 0.5) * cell, y - border + 0.25, { size: 0.24, anchor: 'middle', bold: true, color: col });
    for (let j = 0; j < m; j++) g.text(String(m - j), x - border + 0.17, y + (j + 0.5) * cell + 0.09, { size: 0.2, anchor: 'middle', bold: true, color: col });
  }
  return { x, y, w: n * cell, h: m * cell, cell };
}

// ───────────────────────── карты ─────────────────────────

/**
 * Лист карт: сетка с линиями реза.
 * @param {Array} cards [{ draw(g,x,y,w,h) }]
 */
export function cardSheet(g, cards, { x = 0.3, y = 1.35, w = 18.4, h = 25.2, cols = 3, rows = 3, gap = 0.16, cardW = null, cardH = null } = {}) {
  const cw = cardW || (w - gap * (cols - 1)) / cols;
  const ch = cardH || (h - gap * (rows - 1)) / rows;
  let idx = 0;
  for (let r = 0; r < rows && idx < cards.length; r++) {
    for (let c = 0; c < cols && idx < cards.length; c++) {
      const cx = x + c * (cw + gap);
      const cy = y + r * (ch + gap);
      cutRect(g, cx + 0.03, cy + 0.03, cw - 0.06, ch - 0.06, { dash: [0.16, 0.12] });
      cards[idx].draw(g, cx, cy, cw, ch);
      idx++;
    }
  }
  return { cw, ch };
}

// ───────────────────────── кубик ─────────────────────────

/** Развёртка кубика: крест из 6 квадратов, клапаны для склейки. */
export function diceNet(g, x, y, size, faces = [1, 2, 3, 4, 5, 6], { label = true } = {}) {
  const s = size;
  const cells = [
    [1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2],
  ];
  const tab = s * 0.32;
  // клапаны (рисуем до граней, чтобы грани перекрыли лишние линии)
  const trapezoid = (x1, y1, x2, y2, x3, y3, x4, y4) => g.path([{ x: x1, y: y1 }, { x: x2, y: y2 }, { x: x3, y: y3 }, { x: x4, y: y4 }], { fill: '#ffffff', stroke: '#111', w: 0.02, closed: true });
  trapezoid(x + s * 0.35, y, x + s * 1.65, y, x + s * 1.55, y - tab, x + s * 0.45, y - tab);
  trapezoid(x, y + s * 1.35, x, y + s * 1.65, x - tab, y + s * 1.55, x - tab, y + s * 1.45);
  trapezoid(x + 4 * s, y + s * 1.35, x + 4 * s, y + s * 1.65, x + 4 * s + tab, y + s * 1.55, x + 4 * s + tab, y + s * 1.45);
  trapezoid(x + s * 0.35, y + 3 * s, x + s * 1.65, y + 3 * s, x + s * 1.55, y + 3 * s + tab, x + s * 0.45, y + 3 * s + tab);
  cells.forEach(([i, j], k) => {
    const cx = x + i * s, cy = y + j * s;
    g.rect(cx, cy, s, s, { fill: '#ffffff', stroke: '#111', w: 0.025 });
    die(g, cx + s / 2, cy + s / 2, s * 0.82, faces[k], { w: 0.02 });
  });
  // линии сгиба между гранями
  const fold = (x1, y1, x2, y2) => g.line(x1, y1, x2, y2, { stroke: '#777', w: 0.012, dash: [0.1, 0.08] });
  fold(x + s, y + s, x + 2 * s, y + s);
  fold(x + 2 * s, y + s, x + 3 * s, y + s);
  fold(x + 3 * s, y + s, x + 4 * s, y + s);
  fold(x + s, y + 2 * s, x + 2 * s, y + 2 * s);
  fold(x + 2 * s, y + 2 * s, x + 3 * s, y + 2 * s);
  fold(x + s, y, x + s, y + s);
  fold(x + 2 * s, y + s, x + 2 * s, y + 2 * s);
  fold(x + s, y + 2 * s, x + s, y + 3 * s);
  if (label) g.text('согните по пунктиру, склейте клапаны', x - tab, y + 3 * s + tab + 0.3, { size: FS.tiny, color: '#6b6b6b' });
  return { w: 4 * s + 2 * tab, h: 3 * s + tab };
}

// ───────────────────────── обложка ─────────────────────────

/** Декоративная полоса темы. */
function coverBand(g, theme, game, mono) {
  const W = FIELD_W, H = 6.2;
  if (mono) {
    g.rect(0, 0, W, H, { fill: '#ffffff', stroke: '#111', w: 0.05 });
    g.rect(0, H - 0.5, W, 0.5, { pattern: 'hatch', stroke: '#111', w: 0.03 });
  } else {
    g.rect(0, 0, W, H, { fill: theme.band });
    g.rect(0, H - 0.42, W, 0.42, { fill: theme.accent });
  }
  const ink = mono ? '#111' : theme.bandInk;
  g.text(game.name, 0.7, 2.35, { size: 1.0, bold: true, color: ink });
  if (game.subtitle) g.text(game.subtitle, 0.7, 3.0, { size: 0.33, color: ink });
  const badges = [game.players, game.age, game.minutes].filter(Boolean).join('  ·  ');
  g.text(badges, 0.7, 3.62, { size: 0.29, color: ink });
  g.text(`Набор «${theme.name}»`, 0.7, 4.12, { size: 0.26, color: ink });
  // значок набора справа: крупная пиктограмма в кольце
  const cx = 16.5, cy = 2.55;
  g.circle(cx, cy, 1.55, { stroke: ink, w: 0.035 });
  icon(g, game.coverIcon || (game.coverIcons || ['star'])[0], cx - 1.05, cy - 1.05, 2.1, { color: ink, w: 0.04 });
}

/** Квадрат 5×5 см для проверки масштаба. */
export function scaleSquare(g, x, y, { color = '#111', label = true } = {}) {
  g.rect(x, y, 5, 5, { stroke: color, w: 0.03 });
  g.line(x, y + 2.5, x + 5, y + 2.5, { stroke: color, w: 0.02, dash: [0.1, 0.08] });
  g.line(x + 2.5, y, x + 2.5, y + 5, { stroke: color, w: 0.02, dash: [0.1, 0.08] });
  g.text('5×5 см', x + 0.18, y + 0.35, { size: 0.24, bold: true, color });
  if (label) g.text('проверьте масштаб линейкой', x, y + 5.42, { size: 0.22, color: '#666' });
  return { w: 5, h: 5.5 };
}

/** Заглушка иллюстрации: три крупные пиктограммы с подписями. */
function defaultArt(g, game, theme, mono, box) {
  const names = game.coverIcons || ['star', 'dice', 'crown'];
  const labels = game.coverLabels || ['доска', 'фишки', 'правила'];
  const w = box.w / names.length;
  names.slice(0, 3).forEach((n, i) => {
    const cx = box.x + w * i + w / 2;
    icon(g, n, cx - 1.2, box.y + 1.0, 2.4, { color: mono ? '#111' : theme.band, w: 0.045 });
    if (labels[i]) g.text(labels[i], cx, box.y + 4.05, { size: 0.26, anchor: 'middle', color: '#666' });
  });
}

/** Пиктограммы способов печати в блоке «Печать». */
function printIcons(g, x, y, color) {
  // лист A4
  g.rect(x, y, 1.6, 2.2, { stroke: color, w: 0.03 });
  g.path([{ x: x + 1.15, y: y }, { x: x + 1.6, y: y + 0.45 }, { x: x + 1.15, y: y + 0.45 }], { stroke: color, w: 0.025, fill: null });
  g.line(x + 0.25, y + 1.35, x + 1.35, y + 1.35, { stroke: color, w: 0.02 });
  g.line(x + 0.25, y + 1.7, x + 1.1, y + 1.7, { stroke: color, w: 0.02 });
  g.text('A4', x + 0.8, y + 2.62, { size: 0.22, anchor: 'middle', color: '#666' });
  // ножницы
  const sx = x + 2.5, sy = y + 1.25;
  g.circle(sx, sy + 0.55, 0.22, { stroke: color, w: 0.03 });
  g.circle(sx, sy - 0.55, 0.22, { stroke: color, w: 0.03 });
  g.line(sx + 0.1, sy + 0.35, sx + 1.2, sy - 0.65, { stroke: color, w: 0.035 });
  g.line(sx + 0.1, sy - 0.35, sx + 1.2, sy + 0.65, { stroke: color, w: 0.035 });
  g.text('резать', sx + 0.6, y + 2.62, { size: 0.22, anchor: 'middle', color: '#666' });
  // рулон
  const rx = x + 4.1, ry = y + 0.35;
  g.rect(rx, ry, 1.9, 1.5, { stroke: color, w: 0.03, r: 0.1 });
  g.line(rx, ry + 0.45, rx + 1.9, ry + 0.45, { stroke: color, w: 0.02, dash: [0.1, 0.08] });
  g.circle(rx + 0.35, ry + 0.22, 0.12, { stroke: color, w: 0.025 });
  g.circle(rx + 1.55, ry + 0.22, 0.12, { stroke: color, w: 0.025 });
  g.line(rx + 0.1, ry + 1.5, rx + 0.1, ry + 2.3, { stroke: color, w: 0.03, dash: [0.12, 0.1] });
  g.text('рулон', rx + 0.95, y + 2.62, { size: 0.22, anchor: 'middle', color: '#666' });
}

/** Обложка набора: что внутри, как играть, как печатать. */
export function coverPage(game, opts = {}) {
  const theme = getTheme(game.theme);
  const mono = !!opts.mono;
  const g = new Graphics({ w: FIELD_W, h: FIELD_H, mono });
  coverBand(g, theme, game, mono);
  const ink = '#111';
  const muted = '#666';

  // ── левая колонка: состав и краткие правила
  let y = 6.95;
  g.text('ЧТО ВНУТРИ', 0.7, y, { size: 0.24, bold: true, color: muted });
  y += 0.36;
  (game.parts || []).forEach((p, i) => {
    const txt = typeof p === 'string' ? p : p.text;
    g.text(`${i + 1}.`, 0.72, y, { size: 0.3, color: muted });
    g.text(txt, 1.15, y, { size: 0.3, color: ink });
    y += 0.4;
  });
  y += 0.18;
  g.text('КАК ИГРАТЬ', 0.7, y, { size: 0.24, bold: true, color: muted });
  y += 0.36;
  for (const line of (game.shortRules || []).slice(0, 4)) {
    g.circle(0.83, y - 0.09, 0.045, { fill: ink });
    const h = g.paragraph(line, 1.1, y, { width: 10.4, size: 0.29, color: ink, lineGap: 1.28 });
    y += Math.max(h, 0.3) + 0.09;
  }

  // ── иллюстрация
  const art = { x: 0.7, y: 11.3, w: 11.7, h: 6.7 };
  g.rect(art.x, art.y, art.w, art.h, { stroke: mono ? '#111' : '#d8cfc0', w: 0.02, r: 0.14, fill: mono ? '#ffffff' : theme.light, dash: mono ? [0.12, 0.1] : null });
  if (game.coverArt) game.coverArt(g, art.x + 0.25, art.y + 0.25, art.w - 0.5, art.h - 0.7, { theme, mono });
  else defaultArt(g, game, theme, mono, art);

  // ── квадрат масштаба
  scaleSquare(g, 13.0, 12.0, { color: ink });

  // ── блок печати
  const by = 18.55;
  g.rect(0.7, by, 17.6, 6.9, { stroke: '#b9b2a6', w: 0.02, r: 0.12, fill: '#ffffff' });
  g.text('ПЕЧАТЬ НА А4', 1.0, by + 0.62, { size: 0.26, bold: true });
  g.text('Масштаб 100 % («фактический размер»), бумага А4.', 1.0, by + 1.02, { size: 0.27 });
  g.text('Вырежьте по пунктиру, согните по линиям сгиба.', 1.0, by + 1.42, { size: 0.27 });
  g.text('Для прочности наклейте на картон.', 1.0, by + 1.82, { size: 0.27 });
  g.text('ПЕЧАТЬ НА ТЕРМОПРИНТЕРЕ', 1.0, by + 2.55, { size: 0.26, bold: true });
  g.text('Рулон 210 мм, без полей, чёрно-белая печать.', 1.0, by + 2.95, { size: 0.27 });
  g.text('Лента режется по линиям с ножницами.', 1.0, by + 3.35, { size: 0.27 });
  g.text('Квадрат слева — проверка масштаба.', 1.0, by + 3.75, { size: 0.27 });
  // пиктограммы справа
  printIcons(g, 12.5, by + 0.7, mono ? '#111' : theme.band);

  // ── подвал
  g.line(0.7, 26.15, 18.3, 26.15, { stroke: mono ? '#111' : theme.band, w: mono ? 0.03 : 0.06 });
  g.text('НАСТОЛКИ', 0.7, 26.55, { size: 0.26, bold: true, color: muted });
  g.text('бесплатно · без интернета', 0.7, 26.88, { size: 0.23, color: muted });
  if (opts.version) g.text(`версия ${opts.version}`, 18.25, 26.88, { size: 0.23, color: muted, anchor: 'end' });
  return { id: `${game.id}-cover`, label: 'Обложка', kind: 'cover', g };
}

// ───────────────────────── правила ─────────────────────────

/**
 * Страница правил с автоподбором размера шрифта.
 * game.rules: [{ h: 'Заголовок' } | 'абзац' | { list: ['…','…'] } | { note: '…' }]
 */
export function rulesPage(game, { mono = false } = {}) {
  let page = null;
  for (const size of [FS.body, 0.32, 0.3, 0.28]) {
    const theme = getTheme(game.theme);
    const g = new Graphics({ w: FIELD_W, h: FIELD_H, mono });
    const bottom = drawRules(g, game, game.rules || [], theme, size, mono);
    page = { id: `${game.id}-rules`, label: 'Правила', kind: 'rules', g };
    if (bottom <= 26.35) break;
  }
  return page;
}

function drawRules(g, game, blocks, theme, size, mono) {
  const ink = '#111';
  const muted = '#666';
  let y = 0.7;
  if (!mono) g.rect(0, 0, 0.16, FIELD_H, { fill: theme.band });
  g.text('НАСТОЛКИ · ПРАВИЛА ИГРЫ', 0.55, 0.78, { size: 0.26, color: muted });
  y = 1.35;
  g.text(game.name, 0.55, y, { size: 0.62, bold: true });
  y += 0.55;
  g.text([game.players, game.age, game.minutes].filter(Boolean).join(' · '), 0.55, y, { size: FS.small, color: muted });
  y += 0.5;
  g.line(0.55, y, 18.4, y, { stroke: '#bbb', w: 0.02 });
  y += 0.45;

  const x = 0.55, width = 17.9;
  for (const b of blocks) {
    if (typeof b === 'string') {
      y += g.paragraph(b, x, y, { width, size, color: ink }) + 0.12;
    } else if (b.h) {
      y += 0.22;
      if (y > 25.4) break;
      g.text(b.h, x, y, { size: size + 0.14, bold: true });
      y += size + 0.34;
    } else if (b.list) {
      for (const it of b.list) {
        g.circle(x + 0.08, y - size * 0.3, 0.045, { fill: ink });
        y += g.paragraph(it, x + 0.3, y, { width: width - 0.3, size, color: ink }) + 0.08;
        if (y > 26) break;
      }
      y += 0.1;
    } else if (b.note) {
      const h = g.paragraphHeight(b.note, { width: width - 0.5, size });
      g.rect(x, y - 0.05, width, h + 0.36, { stroke: '#bbb', w: 0.02, r: 0.08, fill: mono ? '#fff' : theme.light });
      g.paragraph(b.note, x + 0.25, y + 0.3, { width: width - 0.5, size });
      y += h + 0.5;
    }
    if (y > 26.4) break;
  }
  g.text('НАСТОЛКИ · правила', x, 26.7, { size: 0.24, color: muted });
  return y;
}

// ───────────────────────── нумерованная дорожка ─────────────────────────

/**
 * Дорожка «змейкой» из пронумерованных клеток (для ходилок).
 * Нумерация: 1 — в левом нижнем углу, дальше слева направо, следующий ряд — справа налево.
 * @returns {Array<{n,x,y,w,h}>} клетки
 */
export function trackBoard(g, o) {
  const { x, y, cols, rows, cell, total = cols * rows } = o;
  const w = cols * cell, h = rows * cell;
  const frame = o.frame ?? 0.34;
  g.rect(x - frame, y - frame, w + 2 * frame, h + 2 * frame, { fill: o.frameFill || '#2c2a25', stroke: '#111', w: 0.03, r: 0.08 });
  const cells = [];
  const tint = o.tint || ['#ffffff', '#efe7d6'];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const dir = row % 2 === 0 ? col : cols - 1 - col;
      const n = row * cols + dir + 1;
      const cx = x + dir * cell;
      const cy = y + (rows - 1 - row) * cell;
      const special = o.isSpecial ? o.isSpecial(n) : false;
      g.rect(cx, cy, cell, cell, {
        fill: g.mono ? (special ? null : '#ffffff') : special ? o.specialFill || tint[1] : n % 2 ? tint[1] : tint[0],
        pattern: g.mono ? (special ? 'dots' : null) : null,
        stroke: '#111',
        w: 0.012,
      });
      cells.push({ n, x: cx, y: cy, w: cell, h: cell, special });
    }
  }
  if (o.over) o.over(g, cells);
  for (const c of cells) {
    if (c.n <= total && o.numbers !== false) {
      g.text(String(c.n), c.x + cell / 2, c.y + cell - 0.1, { size: o.numberSize || 0.22, anchor: 'middle', color: '#444' });
    }
    if (o.decor) o.decor(g, { n: c.n, x: c.x, y: c.y, w: cell, h: cell, special: c.special });
  }
  g.rect(x, y, w, h, { stroke: '#111', w: 0.03 });
  if (o.arrow) {
    g.text('СТАРТ', x + cell * 0.5, y + h + 0.5, { size: 0.26, anchor: 'middle', bold: true });
    g.text('ФИНИШ', x + w - cell * 0.5, y - 0.55, { size: 0.26, anchor: 'middle', bold: true });
  }
  return cells;
}

/** Мини-схема расстановки: доска n×n с подписями в клетках. */
export function miniBoard(g, { x, y, cell, n, rows, colors = ['#f3e8d2', '#3f6b4a'], frame = 0.22 }) {
  g.rect(x - frame, y - frame, n * cell + 2 * frame, n * cell + 2 * frame, { fill: '#2c2a25', stroke: '#111', w: 0.02, r: 0.05 });
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const dark = (i + j) % 2 === 1;
      g.rect(x + i * cell, y + j * cell, cell, cell, { fill: g.mono ? (dark ? '#e6e6e6' : '#fff') : dark ? colors[1] : colors[0], stroke: '#111', w: 0.008 });
    }
  }
  if (rows) {
    rows.forEach((r, j) => {
      r.forEach((txt, i) => {
        if (!txt) return;
        g.text(txt, x + (i + 0.5) * cell, y + (j + 0.62) * cell, { size: cell * 0.46, anchor: 'middle', bold: true, color: j < 2 ? '#111' : '#fff' });
      });
    });
  }
}
