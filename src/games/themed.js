// Тематические наборы: «Рик и Морти», «Гравити Фолз», «Время приключений».
// Игры нарисованы с нуля по мотивам — это фанатские наборы для домашней печати.
// Механики — классические: ходилка с порталами, шашки, мемори, домино, крестики-нолики.

import { FIELD_W, newPage, pageTitle, circleParts, playerToken, diceNet, cutHint, trackBoard, cutRect, cardSheet } from '../components.js';
import { getTheme, playerStyle } from '../themes.js';
import { makeSnakes } from './snakes.js';
import { makeLudo } from './ludo.js';
import { makeMills } from './mills.js';
import { icon } from '../art/icons.js';
import { crown } from '../art/pieces.js';

// ───────────────────────── ходилка ─────────────────────────

function drawToken(g, cx, cy, r, { player, theme, mono, iconName }) {
  const st = playerStyle(mono, theme, player);
  g.circle(cx, cy, r, { ...st, stroke: '#111', w: 0.035 });
  g.circle(cx, cy, r - 0.1, { stroke: mono ? '#111' : '#ffffff', w: 0.015 });
  const ink = mono ? (player === 1 ? '#ffffff' : '#111') : '#ffffff';
  icon(g, iconName, cx - r * 0.52, cy - r * 0.52, r * 1.04, { color: ink, w: 0.032 });
}

function trackBuild(cfg, opts) {
  const { mono } = opts;
  const theme = getTheme(cfg.theme);
  const pages = [];
  const bp = newPage(`${cfg.id}-board`, 'Поле', { mono });
  const g = bp.g;
  const top = pageTitle(g, 'Поле', cfg.boardSub || `Пройдите клетки и доберитесь до финиша`);
  const cell = cfg.cell;
  const x0 = (FIELD_W - cfg.cols * cell) / 2;
  const y0 = top + 0.5;
  const specials = new Map((cfg.specials || []).map((s) => [s.n, s]));
  trackBoard(g, {
    x: x0, y: y0, cols: cfg.cols, rows: cfg.rows, cell,
    total: cfg.total, numberSize: Math.min(0.24, cell * 0.14),
    tint: cfg.tint || [mono ? '#ffffff' : '#fffdf8', mono ? '#ffffff' : theme.light],
    isSpecial: (n) => specials.has(n),
    specialFill: mono ? '#ffffff' : theme.tones[2],
    decor: (gg, c) => {
      const sp = specials.get(c.n);
      if (sp) {
        gg.circle(c.x + cell / 2, c.y + cell * 0.42, cell * 0.34, { stroke: mono ? '#111' : theme.accent, w: 0.03, dash: [0.1, 0.08] });
        icon(gg, sp.icon, c.x + cell * 0.26, c.y + cell * 0.16, cell * 0.48, { color: mono ? '#111' : theme.band, w: 0.028 });
      } else if (c.n % 4 === 0) {
        icon(gg, cfg.icons[(c.n / 4) % cfg.icons.length], c.x + cell * 0.27, c.y + cell * 0.14, cell * 0.46, { color: mono ? '#111' : theme.muted, w: 0.024 });
      }
    },
  });
  // старт/финиш
  g.text('СТАРТ', x0 + cell / 2, y0 + cfg.rows * cell + 0.62, { size: 0.26, anchor: 'middle', bold: true });
  g.text('ФИНИШ', x0 + cfg.cols * cell, y0 - 0.42, { size: 0.26, anchor: 'end', bold: true });

  // легенда
  let ly = y0 + cfg.rows * cell + 1.05;
  g.text('ОСОБЫЕ КЛЕТКИ', 0.5, ly, { size: 0.24, bold: true, color: '#666' });
  ly += 0.4;
  for (const s of (cfg.specials || []).slice(0, 6)) {
    icon(g, s.icon, 0.55, ly - 0.17, 0.4, { color: mono ? '#111' : theme.band, w: 0.03 });
    g.text(`${s.n} → ${s.to}`, 1.1, ly, { size: 0.26, bold: true });
    g.text(s.label || '', 2.9, ly, { size: 0.26 });
    ly += 0.42;
  }
  g.text(cfg.boardNote || 'Играйте фишками из набора и кубиком.', 0.5, ly + 0.15, { size: 0.26, color: '#666' });
  pages.push(bp);

  // фишки и кубик
  const tp = newPage(`${cfg.id}-tokens`, 'Фишки', { mono });
  const tg = tp.g;
  pageTitle(tg, 'Фишки и кубик', '4 фишки · кубик из развёртки');
  let yy = 1.75;
  tg.text('ФИШКИ ИГРОКОВ', 0.4, yy, { size: 0.24, bold: true, color: '#666' });
  yy += 0.3;
  const items = cfg.tokens.map((iconName, k) => ({ r: 1.02, draw: (gg, cx, cy, r) => drawToken(gg, cx, cy, r, { player: k, theme, mono, iconName }) }));
  yy += circleParts(tg, items, { x: 0.5, y: yy, w: 18, gap: 0.55, maxR: 1.02 }) + 0.15;
  tg.text(cfg.tokens.map((t, i) => `${i + 1} — ${cfg.tokenNames?.[i] || t}`).join('   '), 0.5, yy, { size: 0.26, color: '#666' });
  yy += 0.65;
  tg.text('КУБИК', 0.4, yy, { size: 0.24, bold: true, color: '#666' });
  diceNet(tg, 0.8, yy + 0.25, 1.5, [1, 2, 3, 5, 4, 6], { label: false });
  tg.text('Вырежьте развёртку, согните по пунктиру и склейте рёбра — получится кубик.', 7.4, yy + 1.2, { size: 0.27 });
  tg.text('Или возьмите обычный кубик из настольной игры.', 7.4, yy + 1.65, { size: 0.27 });
  cutHint(tg, 0.4, yy + 5.2, 'Вырежьте фишки по пунктиру. Для прочности наклейте на картон.');
  pages.push(tp);
  return pages;
}

// ───────────────────────── мемори ─────────────────────────

function memoryBuild(cfg, opts) {
  const { mono } = opts;
  const theme = getTheme(cfg.theme);
  const pages = [];
  for (let p = 0; p < 2; p++) {
    const pg = newPage(`${cfg.id}-${p + 1}`, `Карточки ${p + 1}/2`, { mono });
    const g = pg.g;
    pageTitle(g, 'Мемори', `${cfg.pairs.length} пар · лист ${p + 1} из 2`);
    const cards = [];
    for (let i = 0; i < 12; i++) {
      const item = cfg.pairs[(p * 12 + i) % 12];
      cards.push({
        draw: (gg, x, y, w, h) => {
          gg.rect(x + 0.05, y + 0.05, w - 0.1, h - 0.1, { fill: mono ? '#fff' : '#fffdf8', stroke: '#111', w: 0.03, r: 0.14 });
          gg.rect(x + 0.2, y + 0.2, w - 0.4, h - 0.4, { stroke: mono ? '#111' : theme.band, w: 0.02, r: 0.1 });
          icon(gg, item.icon, x + w / 2 - 1.65, y + h / 2 - 1.95, 3.3, { color: mono ? '#111' : theme.band, w: 0.05 });
          gg.text(item.name, x + w / 2, y + h - 0.5, { size: 0.24, anchor: 'middle', color: mono ? '#111' : '#777' });
        },
      });
    }
    cardSheet(g, cards, { x: 0.35, y: 1.35, w: 18.3, h: 24.4, cols: 3, rows: 4, gap: 0.18 });
    cutHint(g, 0.4, 26.3);
    pages.push(pg);
  }
  return pages;
}

// ───────────────────────── шашки ─────────────────────────

function checkersBuild(cfg, opts) {
  const { mono } = opts;
  const theme = getTheme(cfg.theme);
  const pages = [];
  const bp = newPage(`${cfg.id}-board`, 'Доска', { mono });
  const g = bp.g;
  const top = pageTitle(g, 'Доска', '8 × 8 · играют на тёмных клетках');
  const cell = 2.2;
  const x = (FIELD_W - 8 * cell) / 2, y = top + 0.3;
  g.rect(x - 0.34, y - 0.34, 8 * cell + 0.68, 8 * cell + 0.68, { fill: mono ? '#fff' : theme.band, stroke: '#111', w: 0.035, r: 0.08 });
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const dark = (i + j) % 2 === 1;
    g.rect(x + i * cell, y + j * cell, cell, cell, {
      fill: mono ? (dark ? null : '#fff') : dark ? cfg.dark : cfg.light,
      pattern: mono && dark ? 'hatch' : null,
      stroke: mono ? '#111' : null, w: mono ? 0.012 : 0,
    });
  }
  g.rect(x, y, 8 * cell, 8 * cell, { stroke: '#111', w: 0.03 });
  for (let i = 0; i < 8; i++) g.text('ABCDEFGH'[i], x + (i + 0.5) * cell, y - 0.1, { size: 0.24, anchor: 'middle', bold: true, color: mono ? '#111' : theme.bandInk });
  for (let j = 0; j < 8; j++) g.text(String(8 - j), x - 0.17, y + (j + 0.5) * cell + 0.09, { size: 0.2, anchor: 'middle', bold: true, color: mono ? '#111' : theme.bandInk });
  // лотки
  const ly = y + 8 * cell + 0.9;
  ['СЪЕДЕННЫЕ: БЕЛЫЕ', 'СЪЕДЕННЫЕ: ЧЁРНЫЕ'].forEach((t, i) => {
    const bx = 0.5 + i * 9.2;
    g.rect(bx, ly + 0.25, 8.7, 2.4, { stroke: '#b9b2a6', w: 0.02, dash: [0.14, 0.1], r: 0.1 });
    g.text(t, bx + 0.2, ly + 0.6, { size: 0.24, color: '#666' });
  });
  g.text(cfg.boardNote || 'Дамка — положите сверху корону с листа «Шашки».', 0.5, ly + 3.15, { size: 0.27 });
  pages.push(bp);

  const pp = newPage(`${cfg.id}-pieces`, 'Шашки', { mono });
  const pg = pp.g;
  pageTitle(pg, 'Шашки и короны', '24 шашки + 8 корон');
  const chip = (gg, cx, cy, r, white) => {
    gg.circle(cx, cy, r, { fill: mono ? '#fff' : white ? cfg.light : cfg.dark, stroke: '#111', w: 0.035 });
    gg.circle(cx, cy, r * 0.8, { stroke: mono ? '#111' : white ? theme.accent : theme.accent2, w: 0.03 });
    icon(gg, cfg.symbol, cx - r * 0.5, cy - r * 0.5, r, { color: mono ? '#111' : white ? theme.band : theme.bandInk, w: 0.035 });
  };
  let yy = 1.7;
  for (const white of [true, false]) {
    pg.text(white ? 'БЕЛЫЕ' : 'ЧЁРНЫЕ', 0.4, yy, { size: 0.26, bold: true, color: '#666' });
    yy += 0.15;
    const items = [];
    for (let i = 0; i < 12; i++) items.push({ r: 1.1, draw: (gg, cx, cy, r) => chip(gg, cx, cy, r, white) });
    yy += circleParts(pg, items, { x: 0.5, y: yy, w: 18, gap: 0.24, maxR: 1.1 }) + 0.3;
  }
  pg.text('КОРОНЫ ДЛЯ ДАМОК (8 шт.)', 0.4, yy, { size: 0.26, bold: true, color: '#666' });
  yy += 0.15;
  const crowns = [];
  for (let i = 0; i < 8; i++) crowns.push({ r: 0.95, draw: (gg, cx, cy, r) => { gg.circle(cx, cy, r, { fill: '#fff', stroke: '#111', w: 0.03 }); crown(gg, cx, cy, r * 1.2, { fill: mono ? '#111' : theme.band }); } });
  yy += circleParts(pg, crowns, { x: 0.5, y: yy, w: 18, gap: 0.24, maxR: 0.95 });
  cutHint(pg, 0.4, yy + 0.45);
  pages.push(pp);
  return pages;
}

// ───────────────────────── домино ─────────────────────────

function dominoBuild(cfg, opts) {
  const { mono } = opts;
  const theme = getTheme(cfg.theme);
  const pg = newPage(`${cfg.id}-tiles`, 'Костяшки', { mono });
  const g = pg.g;
  pageTitle(g, 'Костяшки', '28 шт. · вырежьте по пунктиру');
  const w = 5.9, h = 2.35, gap = 0.16;
  const x0 = (FIELD_W - (3 * w + 2 * gap)) / 2;
  const y0 = 1.4;
  const pips = (cx, cy, size, n) => {
    const pos = { 0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n] || [];
    for (const [dx, dy] of pos) g.circle(cx + dx * size * 0.18, cy + dy * size * 0.16, size * 0.075, { fill: mono ? '#111' : theme.band });
  };
  let idx = 0;
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) {
    const col = idx % 3, row = Math.floor(idx / 3);
    const x = x0 + col * (w + gap), y = y0 + row * (h + gap);
    cutRect(g, x, y, w, h, { dash: [0.12, 0.1] });
    g.rect(x + 0.05, y + 0.05, w - 0.1, h - 0.1, { fill: mono ? '#fff' : theme.light, stroke: '#111', w: 0.025, r: 0.06 });
    g.line(x + w / 2, y + 0.14, x + w / 2, y + h - 0.14, { stroke: mono ? '#111' : theme.band, w: 0.02 });
    pips(x + w / 4, y + h / 2, h, a);
    pips(x + w * 0.75, y + h / 2, h, b);
    icon(g, cfg.symbol, x + w - 0.55, y + 0.12, 0.34, { color: mono ? '#111' : theme.band, w: 0.03 });
    idx++;
  }
  cutHint(g, 0.5, y0 + 10 * (h + gap) + 0.4);
  return [pg];
}

// ───────────────────────── крестики-нолики ─────────────────────────

function tttBuild(cfg, opts) {
  const { mono } = opts;
  const theme = getTheme(cfg.theme);
  const pg = newPage(`${cfg.id}-fields`, 'Поля', { mono });
  const g = pg.g;
  pageTitle(g, 'Поля и фишки', '6 полей · фишки двух видов');
  const cell = 1.65, size = cell * 3, gapX = 0.55, gapY = 0.6;
  const x0 = (FIELD_W - (3 * size + 2 * gapX)) / 2, y0 = 1.6;
  for (let k = 0; k < 6; k++) {
    const x = x0 + (k % 3) * (size + gapX), y = y0 + Math.floor(k / 3) * (size + gapY);
    g.rect(x, y, size, size, { fill: mono ? '#fff' : theme.light, stroke: '#111', w: 0.03, r: 0.08 });
    g.line(x + cell, y + 0.08, x + cell, y + size - 0.08, { stroke: '#111', w: 0.025 });
    g.line(x + 2 * cell, y + 0.08, x + 2 * cell, y + size - 0.08, { stroke: '#111', w: 0.025 });
    g.line(x + 0.08, y + cell, x + size - 0.08, y + cell, { stroke: '#111', w: 0.025 });
    g.line(x + 0.08, y + 2 * cell, x + size - 0.08, y + 2 * cell, { stroke: '#111', w: 0.025 });
  }
  let ty = y0 + 2 * size + gapY + 0.5;
  g.text('ФИШКИ', 0.5, ty, { size: 0.26, bold: true, color: '#666' });
  for (let k = 0; k < 10; k++) {
    const cx = 1.5 + k * 1.7, cy = ty + 1.1;
    const kind = k < 5 ? 0 : 1;
    g.circle(cx, cy, 0.9, { stroke: '#111', w: 0.015, dash: [0.1, 0.08] });
    const st = playerStyle(mono, theme, kind);
    g.circle(cx, cy, 0.78, { ...st, stroke: '#111', w: 0.03 });
    icon(g, cfg.symbols[kind], cx - 0.42, cy - 0.42, 0.84, { color: mono ? (kind === 1 ? '#fff' : '#111') : '#fff', w: 0.04 });
  }
  g.text(cfg.symbols[0], 1.5, ty + 2.3, { size: 0.26 });
  g.text(cfg.symbols[1], 10.2, ty + 2.3, { size: 0.26 });
  cutHint(g, 0.5, ty + 2.8);
  return [pg];
}

// ───────────────────────── игры ─────────────────────────

const RICK_PAIRS = [
  { icon: 'portal', name: 'портал' }, { icon: 'flask', name: 'колба' }, { icon: 'alien', name: 'пришелец' },
  { icon: 'robot', name: 'робот' }, { icon: 'eye', name: 'глаз' }, { icon: 'gem', name: 'кристалл' },
  { icon: 'tv', name: 'телевизор' }, { icon: 'star', name: 'звезда' }, { icon: 'heart', name: 'сердце' },
  { icon: 'key', name: 'ключ' }, { icon: 'ghost', name: 'призрак' }, { icon: 'ship', name: 'корабль' },
];
const GRAVITY_PAIRS = [
  { icon: 'pine', name: 'сосна' }, { icon: 'gnome', name: 'гном' }, { icon: 'book', name: 'дневник' },
  { icon: 'eye', name: 'глаз' }, { icon: 'key', name: 'ключ' }, { icon: 'mushroom', name: 'гриб' },
  { icon: 'star', name: 'звезда' }, { icon: 'moon', name: 'луна' }, { icon: 'tree', name: 'дерево' },
  { icon: 'tent', name: 'палатка' }, { icon: 'flag', name: 'флаг' }, { icon: 'clock', name: 'часы' },
];
const ADVENTURE_PAIRS = [
  { icon: 'sword', name: 'меч' }, { icon: 'crown', name: 'корона' }, { icon: 'candy', name: 'конфета' },
  { icon: 'ice', name: 'снежинка' }, { icon: 'star', name: 'звезда' }, { icon: 'heart', name: 'сердце' },
  { icon: 'mushroom', name: 'гриб' }, { icon: 'fish', name: 'рыба' }, { icon: 'key', name: 'ключ' },
  { icon: 'gem', name: 'кристалл' }, { icon: 'tree', name: 'дерево' }, { icon: 'sun', name: 'солнце' },
];

const games = [
  // ───────── Рик и Морти
  {
    id: 'rick-portal', name: 'Портал-гонка', subtitle: 'Мультивселенная за 60 клеток',
    theme: 'rick', category: 'track', group: 'rick',
    players: '2–4 игрока', age: '8+', minutes: '20–40 мин',
    summary: 'Ходилка по мультивселенной: 64 клетки, порталы переносят вперёд и назад.',
    tags: ['рики и морти', 'ходилка', 'портал', 'кубик'],
    coverIcon: 'portal', coverIcons: ['portal', 'flask', 'alien'],
    coverLabels: ['порталы', 'наука', 'пришельцы'],
    parts: ['Поле на 64 клетки — 1 лист', '4 фишки и кубик — 1 лист', 'Правила — 1 лист'],
    shortRules: [
      'Бросайте кубик и идите по клеткам от старта к финишу.',
      'Зелёный портал переносит вперёд, красный — назад.',
      '6 на кубике даёт дополнительный бросок.',
      'Побеждает тот, кто первым доберётся до финиша.',
    ],
    rules: [
      { h: 'Цель' }, 'Провести свою фишку по 64 клеткам мультивселенной и первым встать на финиш.',
      { h: 'Ход игры' }, { list: ['Бросайте кубик и двигайтесь вперёд на выпавшее число.', '6 даёт дополнительный бросок.', 'На одной клетке могут стоять несколько фишек.'] },
      { h: 'Порталы' }, { list: ['Портал 12 → 25: вы провалились в другой мир и сразу оказались впереди.', 'Портал 19 → 38: удачный прыжок.', 'Портал 33 → 47: ещё один скачок.', 'Портал 44 → 31: портал выбросил назад.', 'Портал 52 → 58: почти финиш.', 'Портал 57 → 40: нестабильный портал, назад.'] },
      { h: 'Как выиграть' }, 'Побеждает первый, кто попал на клетку 64. Нужно точное число: если выпало больше — фишка не двигается.',
      { note: 'Фанатский набор по мотивам сериала, нарисован с нуля. Не для продажи.' },
    ],
    total: 64, cols: 8, rows: 8, cell: 2.15,
    icons: ['portal', 'flask', 'alien', 'robot', 'star'],
    tokens: ['flask', 'alien', 'robot', 'portal'], tokenNames: ['колба', 'пришелец', 'робот', 'портал'],
    tint: ['#ffffff', '#d8f5e0'],
    specials: [
      { n: 12, to: 25, icon: 'portal', label: 'портал вперёд' },
      { n: 19, to: 38, icon: 'portal', label: 'удачный портал' },
      { n: 33, to: 47, icon: 'portal', label: 'прыжок в мир' },
      { n: 44, to: 31, icon: 'portal', label: 'портал назад' },
      { n: 52, to: 58, icon: 'portal', label: 'портал к финишу' },
      { n: 57, to: 40, icon: 'portal', label: 'портал назад' },
    ],
    boardSub: '64 клетки · порталы переносят вперёд и назад',
    boardNote: 'Порталы обозначены пунктирным кольцом.',
    build(opts) { return trackBuild(this, opts); },
  },
  {
    id: 'rick-checkers', name: 'Шашки мультивселенной', subtitle: 'Портальные шашки для двоих',
    theme: 'rick', category: 'chess', group: 'rick',
    players: '2 игрока', age: '6+', minutes: '10–30 мин',
    summary: 'Шашки с портальными фишками: те же правила, другая вселенная.',
    tags: ['рики и морти', 'шашки', 'для двоих'],
    coverIcon: 'portal', coverIcons: ['portal', 'star', 'alien'],
    coverLabels: ['порталы', 'фишки', 'доска'],
    parts: ['Доска 8×8 — 1 лист', '24 шашки и 8 корон — 1 лист', 'Правила — 1 лист'],
    shortRules: ['Играйте как в обычные русские шашки.', 'Тёмные клетки — портальная сторона.', 'Дамка — шашка с короной.'].concat([]),
    rules: [
      { h: 'Цель' }, 'Съесть все шашки соперника или запереть их.',
      { h: 'Правила' }, 'Это обычные русские шашки: простая шашка идёт вперёд и бьёт вперёд и назад, взятие обязательно, дамка ходит по диагонали на любое расстояние.',
      { h: 'Дамки' }, 'Дошедшая до последней горизонтали шашка становится дамкой — положите на неё корону из набора.',
      { h: 'Портальный вариант' }, 'Если хочется разнообразия: клетки с порталами на доске — «телепорты». Встав на такую клетку, шашка может один раз за партию перейти на любую свободную клетку того же цвета. Договоритесь об этом до начала.',
      { note: 'Фанатский набор по мотивам сериала, нарисован с нуля. Не для продажи.' },
    ],
    dark: '#1f4a35', light: '#d8f5e0', symbol: 'portal',
    build(opts) { return checkersBuild(this, opts); },
  },
  {
    id: 'rick-memory', name: 'Мемори: существа', subtitle: '12 пар из мультивселенной',
    theme: 'rick', category: 'cards', group: 'rick',
    players: '1–4 игрока', age: '5+', minutes: '10–20 мин',
    summary: '24 карточки с порталами, пришельцами и приборами: найдите все пары.',
    tags: ['рики и морти', 'мемори', 'память', 'дети'],
    coverIcon: 'eye', coverIcons: ['eye', 'portal', 'alien'],
    coverLabels: ['пары', 'порталы', 'существа'],
    parts: ['24 карточки — 2 листа', 'Правила — 1 лист'],
    shortRules: ['Переверните карточки картинками вниз.', 'Открывайте по две и ищите пары.', 'Совпало — забираете пару и ходите ещё.', 'Побеждает тот, у кого больше пар.'],
    rules: [
      { h: 'Цель' }, 'Собрать больше пар одинаковых карточек.',
      { h: 'Подготовка' }, 'Перемешайте 24 карточки картинками вниз.',
      { h: 'Ход игры' }, { list: ['Откройте две карточки.', 'Совпали — заберите пару и откройте ещё две.', 'Не совпали — переверните обратно, ход переходит дальше.'] },
      { h: 'Конец' }, 'Побеждает тот, у кого больше пар. В одиночной игре считайте число ходов.',
      { note: 'Фанатский набор по мотивам сериала, нарисован с нуля. Не для продажи.' },
    ],
    pairs: RICK_PAIRS,
    build(opts) { return memoryBuild(this, opts); },
  },
  // ───────── Гравити Фолз
  {
    id: 'gravity-trail', name: 'Тропа тайн', subtitle: 'Дневник № 3 и 64 клетки леса',
    theme: 'gravity', category: 'track', group: 'gravity',
    players: '2–4 игрока', age: '8+', minutes: '25–45 мин',
    summary: 'Ходилка по лесу Гравити Фолз: 70 клеток, находки и ловушки.',
    tags: ['гравити фолз', 'ходилка', 'тайны', 'кубик'],
    coverIcon: 'pine', coverIcons: ['pine', 'book', 'eye'],
    coverLabels: ['лес', 'дневник', 'тайны'],
    parts: ['Поле на 70 клеток — 1 лист', '4 фишки и кубик — 1 лист', 'Правила — 1 лист'],
    shortRules: ['Идите по клеткам от старта к финишу.', 'На клетках с дневником — находка: вперёд.', 'На клетках с глазом — ловушка: назад.', 'Первый на финише побеждает.'],
    rules: [
      { h: 'Цель' }, 'Первым пройти лес и добраться до хижины на клетке 70.',
      { h: 'Ход игры' }, { list: ['Бросайте кубик и двигайтесь вперёд.', '6 даёт дополнительный бросок.', 'На клетках с дневником найдите подсказку — она переносит вперёд.', 'На клетках с глазом вас заметили — вернитесь назад.'] },
      { h: 'Тайные тропы' }, { list: ['7 → 10: дневник подсказал короткий путь.', '16 → 14: вы заблудились.', '24 → 28: нашли тайник.', '35 → 36: ещё один шаг вперёд.', '41 → 38: ловушка.', '50 → 55: карта леса.'] },
      { h: 'Победа' }, 'Первый на клетке 70. Нужно точное число.',
      { note: 'Фанатский набор по мотивам мультсериала, нарисован с нуля. Не для продажи.' },
    ],
    total: 70, cols: 10, rows: 7, cell: 1.8,
    icons: ['pine', 'book', 'eye', 'gnome', 'star'],
    tokens: ['pine', 'gnome', 'book', 'eye'], tokenNames: ['сосна', 'гном', 'дневник', 'глаз'],
    tint: ['#ffffff', '#efe2c4'],
    specials: [
      { n: 7, to: 10, icon: 'book', label: 'дневник, вперёд' },
      { n: 16, to: 14, icon: 'eye', label: 'заблудились' },
      { n: 24, to: 28, icon: 'book', label: 'тайник, вперёд' },
      { n: 35, to: 36, icon: 'star', label: 'ещё шаг' },
      { n: 41, to: 38, icon: 'eye', label: 'ловушка, назад' },
      { n: 50, to: 55, icon: 'book', label: 'карта леса' },
    ],
    boardSub: '70 клеток · дневник подсказывает путь, глаз — ловушка',
    boardNote: 'Дневник — пунктирный круг с книгой, глаз — ловушка.',
    build(opts) { return trackBuild(this, opts); },
  },
  {
    id: 'gravity-memory', name: 'Мемори: лесные тайны', subtitle: '12 пар из леса Гравити',
    theme: 'gravity', category: 'cards', group: 'gravity',
    players: '1–4 игрока', age: '5+', minutes: '10–20 мин',
    summary: '24 карточки с соснами, гномами и дневником — тренируйте память.',
    tags: ['гравити фолз', 'мемори', 'память', 'дети'],
    coverIcon: 'book', coverIcons: ['book', 'pine', 'gnome'],
    coverLabels: ['дневник', 'лес', 'гномы'],
    parts: ['24 карточки — 2 листа', 'Правила — 1 лист'],
    shortRules: ['Разложите карточки картинками вниз.', 'Открывайте по две и ищите пары.', 'Совпало — пара ваша.', 'Больше пар — победа.'],
    rules: [
      { h: 'Цель' }, 'Собрать больше пар одинаковых карточек.',
      { h: 'Ход игры' }, { list: ['Откройте две карточки.', 'Совпали — забираете пару и ходите ещё.', 'Не совпали — переворачиваете обратно.'] },
      { h: 'Конец' }, 'Побеждает тот, у кого больше пар.',
      { note: 'Фанатский набор по мотивам мультсериала, нарисован с нуля. Не для продажи.' },
    ],
    pairs: GRAVITY_PAIRS,
    build(opts) { return memoryBuild(this, opts); },
  },
  {
    id: 'gravity-ttt', name: 'Крестики-нолики: сосны и звёзды', subtitle: 'Шесть полей в стиле дневника',
    theme: 'gravity', category: 'logic', group: 'gravity',
    players: '2 игрока', age: '5+', minutes: '5–10 мин',
    summary: 'Классические крестики-нолики, где вместо X и O — сосны и звёзды.',
    tags: ['гравити фолз', 'крестики-нолики', 'дети', 'быстро'],
    coverIcon: 'star', coverIcons: ['pine', 'star', 'book'],
    coverLabels: ['сосны', 'звёзды', 'поля'],
    parts: ['6 полей — 1 лист', 'Фишки — на том же листе', 'Правила — 1 лист'],
    shortRules: ['Играйте как в обычные крестики-нолики.', 'Один игрок ставит сосны, другой — звёзды.', 'Три в ряд — победа.'],
    rules: [
      { h: 'Цель' }, 'Собрать три своих знака в ряд.',
      { h: 'Ход игры' }, 'Игроки по очереди ставят сосну или звезду в свободную клетку. Первый, кто собрал три в ряд по горизонтали, вертикали или диагонали, побеждает.',
      { h: 'Ничья' }, 'Если поле заполнено, а ряда нет — ничья. На листе шесть полей.',
      { note: 'Фанатский набор по мотивам мультсериала, нарисован с нуля. Не для продажи.' },
    ],
    symbols: ['pine', 'star'],
    build(opts) { return tttBuild(this, opts); },
  },
  // ───────── Время приключений
  {
    id: 'adventure-quest', name: 'Поход по Ууу', subtitle: '63 клетки Земель Ууу',
    theme: 'adventure', category: 'track', group: 'adventure',
    players: '2–4 игрока', age: '7+', minutes: '20–40 мин',
    summary: 'Ходилка по Землям Ууу: конфеты, мечи и ледяные короны.',
    tags: ['время приключений', 'ходилка', 'Ууу', 'кубик'],
    coverIcon: 'sword', coverIcons: ['sword', 'candy', 'crown'],
    coverLabels: ['меч', 'сладости', 'корона'],
    parts: ['Поле на 63 клетки — 1 лист', '4 фишки и кубик — 1 лист', 'Правила — 1 лист'],
    shortRules: ['Бросайте кубик и идите по Землям Ууу.', 'Конфета — вперёд, ледяная корона — пропуск хода.', 'Меч даёт ещё один ход.', 'Первый на финише побеждает.'],
    rules: [
      { h: 'Цель' }, 'Первым добраться до финиша — домика Финна и Джейка.',
      { h: 'Ход игры' }, { list: ['Бросайте кубик и двигайтесь вперёд.', '6 даёт дополнительный бросок.', 'Конфета — найдите сладкий путь вперёд.', 'Ледяная корона — пропустите один ход.', 'Меч — сразитесь и получите ещё один бросок.'] },
      { h: 'Особые клетки' }, { list: ['9 → 11: конфета, вперёд.', '18 → 15: ледяная корона, назад.', '27 → 31: меч, вперёд.', '36 → 33: ловушка, назад.', '45 → 50: сладкий портал, вперёд.', '54 → 51: назад.'] },
      { h: 'Победа' }, 'Первый на клетке 63. Нужно точное число.',
      { note: 'Фанатский набор по мотивам мультсериала, нарисован с нуля. Не для продажи.' },
    ],
    total: 63, cols: 7, rows: 9, cell: 2.3,
    icons: ['candy', 'sword', 'crown', 'star', 'ice'],
    tokens: ['sword', 'candy', 'crown', 'ice'], tokenNames: ['меч', 'конфета', 'корона', 'снежинка'],
    tint: ['#ffffff', '#d8eef8'],
    specials: [
      { n: 9, to: 11, icon: 'candy', label: 'конфета, вперёд' },
      { n: 18, to: 15, icon: 'ice', label: 'корона, назад' },
      { n: 27, to: 31, icon: 'sword', label: 'меч, вперёд' },
      { n: 36, to: 33, icon: 'ice', label: 'ловушка, назад' },
      { n: 45, to: 50, icon: 'candy', label: 'сладкий портал' },
      { n: 54, to: 51, icon: 'ice', label: 'назад' },
    ],
    boardSub: '63 клетки · конфеты помогают, короны мешают',
    boardNote: 'Конфета — вперёд, корона — назад.',
    build(opts) { return trackBuild(this, opts); },
  },
  {
    id: 'adventure-domino', name: 'Домино: Королевство сладостей', subtitle: '28 костяшек в стиле Ууу',
    theme: 'adventure', category: 'domino', group: 'adventure',
    players: '2–4 игрока', age: '5+', minutes: '15–30 мин',
    summary: 'Классическое домино с конфетными костяшками — для сладкоежек.',
    tags: ['время приключений', 'домино', 'сладости', 'дети'],
    coverIcon: 'candy', coverIcons: ['candy', 'dice', 'star'],
    coverLabels: ['конфеты', 'точки', 'игра'],
    parts: ['28 костяшек — 1 лист', 'Правила — 1 лист'],
    shortRules: ['Раздайте по 5–7 костяшек.', 'Приставляйте костяшки с одинаковыми числами.', 'Первый, кто выложил все, побеждает.'],
    rules: [
      { h: 'Цель' }, 'Первым выложить все свои костяшки.',
      { h: 'Ход игры' }, 'Приставляйте костяшку к открытому концу так, чтобы числа совпали. Нет подходящей — берите из базара. Дубль даёт дополнительный ход.',
      { h: 'Конец' }, 'Побеждает тот, кто выложил все костяшки. При игре «на очки» считайте точки на руках.',
      { note: 'Фанатский набор по мотивам мультсериала, нарисован с нуля. Не для продажи.' },
    ],
    symbol: 'candy',
    build(opts) { return dominoBuild(this, opts); },
  },
  {
    id: 'adventure-checkers', name: 'Шашки: Ледяное королевство', subtitle: 'Шашки в ледяных цветах',
    theme: 'adventure', category: 'chess', group: 'adventure',
    players: '2 игрока', age: '6+', minutes: '10–30 мин',
    summary: 'Русские шашки на ледяной доске: те же правила, зимнее настроение.',
    tags: ['время приключений', 'шашки', 'лёд', 'для двоих'],
    coverIcon: 'ice', coverIcons: ['ice', 'crown', 'sword'],
    coverLabels: ['лёд', 'корона', 'шашки'],
    parts: ['Доска 8×8 — 1 лист', '24 шашки и 8 корон — 1 лист', 'Правила — 1 лист'],
    shortRules: ['Играйте как в русские шашки.', 'Ледяная доска — те же правила.', 'Дамка — шашка с короной.'],
    rules: [
      { h: 'Цель' }, 'Съесть все шашки соперника или запереть их.',
      { h: 'Правила' }, 'Русские шашки: простая шашка идёт вперёд, бьёт вперёд и назад, взятие обязательно. Дамка ходит по диагонали на любое расстояние.',
      { h: 'Дамки' }, 'Шашка, дошедшая до последней горизонтали, становится дамкой — положите на неё корону.',
      { note: 'Фанатский набор по мотивам мультсериала, нарисован с нуля. Не для продажи.' },
    ],
    dark: '#2f5f86', light: '#d8f2ff', symbol: 'ice',
    build(opts) { return checkersBuild(this, opts); },
  },
];

// ───────────────────────── морской бой (тематический) ─────────────────────────

const LETTERS = 'АБВГДЕЖЗИК';

function battleshipBuild(cfg, opts) {
  const { mono } = opts;
  const theme = getTheme(cfg.theme);
  const cell = 1.72;
  const x = (FIELD_W - 10 * cell) / 2 + 0.15;

  const grid = (g, gx, gy, kind) => {
    g.rect(gx - 0.38, gy - 0.38, 10 * cell + 0.76, 10 * cell + 0.76, {
      fill: mono ? '#ffffff' : theme.band, stroke: '#111', w: mono ? 0.06 : 0.03, r: 0.06,
    });
    for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) {
      g.rect(gx + i * cell, gy + j * cell, cell, cell, {
        fill: mono ? '#ffffff' : (i + j) % 2 ? theme.tones[3] : '#ffffff',
        stroke: mono ? '#111' : '#6f8f9a', w: mono ? 0.02 : 0.012,
      });
    }
    for (let i = 0; i < 10; i++) {
      g.text(LETTERS[i], gx + (i + 0.5) * cell, gy - 0.14, { size: 0.24, anchor: 'middle', bold: true, color: mono ? '#111' : theme.bandInk });
      g.text(LETTERS[i], gx + (i + 0.5) * cell, gy + 10 * cell + 0.34, { size: 0.22, anchor: 'middle', color: mono ? '#111' : '#555' });
    }
    for (let j = 0; j < 10; j++) {
      g.text(String(j + 1), gx - 0.2, gy + (j + 0.5) * cell + 0.08, { size: 0.22, anchor: 'middle', bold: true, color: mono ? '#111' : theme.bandInk });
      g.text(String(j + 1), gx + 10 * cell + 0.2, gy + (j + 0.5) * cell + 0.08, { size: 0.2, anchor: 'middle', color: mono ? '#111' : '#555' });
    }
    g.rect(gx, gy, 10 * cell, 10 * cell, { stroke: '#111', w: 0.03 });
  };

  const pages = [];
  const mine = newPage(`${cfg.id}-mine`, 'Мой флот', { mono });
  const g = mine.g;
  const t1 = pageTitle(g, 'Мой флот', 'Расставьте корабли, не касаясь друг друга даже углами');
  grid(g, x, t1 + 0.55, true);
  let yy = t1 + 0.55 + 10 * cell + 1.0;
  g.text('ФЛОТ', 0.5, yy, { size: 0.24, bold: true, color: '#666' });
  yy += 0.4;
  [[4, 1], [3, 2], [2, 3], [1, 4]].forEach(([len, count]) => {
    for (let k = 0; k < count; k++) g.rect(0.6 + k * 0.45, yy, len * 0.4, 0.4, { fill: mono ? '#fff' : theme.tones[3], stroke: '#111', w: 0.02 });
    g.text(`${len}-палубный × ${count}`, 3.6, yy + 0.32, { size: 0.26 });
    yy += 0.55;
  });
  icon(g, cfg.symbol, 15.5, yy - 2.1, 2.0, { color: mono ? '#111' : theme.band, w: 0.04 });
  pages.push(mine);

  const enemy = newPage(`${cfg.id}-enemy`, 'Противник', { mono });
  const g2 = enemy.g;
  const t2 = pageTitle(g2, 'Поле противника', 'Отмечайте попадания крестиком, промахи — точкой');
  grid(g2, x, t2 + 0.55, false);
  g2.text('Печатайте этот лист дважды — по одному каждому игроку.', 0.5, t2 + 0.55 + 10 * cell + 1.3, { size: 0.26, color: '#666' });
  pages.push(enemy);
  return pages;
}

games.push(
  {
    id: 'rick-battleship', name: 'Морской бой: мультивселенная', subtitle: 'Два флота, порталы и десять кораблей',
    theme: 'rick', category: 'sea', group: 'rick',
    players: '2 игрока', age: '8+', minutes: '15–30 мин',
    summary: 'Морской бой в портальных цветах: те же правила, другая вселенная.',
    tags: ['рики и морти', 'морской бой', 'для двоих'],
    coverIcon: 'ship', coverIcons: ['ship', 'portal', 'star'], coverLabels: ['флот', 'порталы', 'победа'],
    parts: ['Поле «Мой флот» — 1 лист', 'Поле противника — 1 лист', 'Правила — 1 лист'],
    shortRules: ['Расставьте 10 кораблей: 1×4, 2×3, 3×2, 4×1.', 'Называйте клетку: «Б-5».', 'Попал — ходишь ещё раз.', 'Потопите флот противника первым.'],
    rules: [
      { h: 'Цель' }, 'Первым потопить все 10 кораблей противника.',
      { h: 'Подготовка' }, 'Каждый берёт лист «Мой флот» и расставляет корабли. Корабли не касаются даже углами.',
      { h: 'Ход игры' }, { list: ['Называйте клетку: буква и число.', 'Попал — ходите ещё раз.', 'Мимо — ход переходит сопернику.', 'Попадания отмечайте крестиком, промахи — точкой.'] },
      { h: 'Победа' }, 'Побеждает тот, кто первым потопил весь флот. Печатайте по два экземпляра каждого поля.',
      { note: 'Фанатский набор по мотивам сериала, нарисован с нуля. Не для продажи.' },
    ],
    symbol: 'portal',
    build(opts) { return battleshipBuild(this, opts); },
  },
  {
    id: 'rick-domino', name: 'Домино: портальная лаборатория', subtitle: '28 костяшек с порталами',
    theme: 'rick', category: 'domino', group: 'rick',
    players: '2–4 игрока', age: '5+', minutes: '15–30 мин',
    summary: 'Классическое домино в зелёных портальных цветах — для фанатов мультивселенной.',
    tags: ['рики и морти', 'домино', 'порталы'],
    coverIcon: 'portal', coverIcons: ['portal', 'dice', 'flask'], coverLabels: ['порталы', 'точки', 'игра'],
    parts: ['28 костяшек — 1 лист', 'Правила — 1 лист'],
    shortRules: ['Раздайте по 5–7 костяшек.', 'Приставляйте костяшки с одинаковыми числами.', 'Первый, кто выложил все, побеждает.'],
    rules: [
      { h: 'Цель' }, 'Первым выложить все свои костяшки.',
      { h: 'Ход игры' }, 'Приставляйте костяшку к открытому концу так, чтобы числа совпали. Нет подходящей — берите из базара. Дубль даёт дополнительный ход.',
      { h: 'Конец' }, 'Побеждает тот, кто выложил все костяшки. При игре «на очки» считайте точки на руках.',
      { note: 'Фанатский набор по мотивам сериала, нарисован с нуля. Не для продажи.' },
    ],
    symbol: 'portal',
    build(opts) { return dominoBuild(this, opts); },
  },
  {
    id: 'rick-ttt', name: 'Крестики-нолики: портал и колба', subtitle: 'Шесть полей для двоих',
    theme: 'rick', category: 'logic', group: 'rick',
    players: '2 игрока', age: '5+', minutes: '5–10 мин',
    summary: 'Крестики-нолики, где один ставит порталы, а другой — колбы.',
    tags: ['рики и морти', 'крестики-нолики', 'быстро'],
    coverIcon: 'portal', coverIcons: ['portal', 'flask', 'star'], coverLabels: ['портал', 'колба', 'поля'],
    parts: ['6 полей — 1 лист', 'Фишки — на том же листе', 'Правила — 1 лист'],
    shortRules: ['Один игрок ставит порталы, другой — колбы.', 'Три в ряд — победа.', 'Заполнили поле без ряда — ничья.'],
    rules: [
      { h: 'Цель' }, 'Собрать три своих знака в ряд по горизонтали, вертикали или диагонали.',
      { h: 'Ход игры' }, 'Игроки по очереди ставят свой знак в свободную клетку. На листе шесть полей — играйте несколько партий.',
      { note: 'Фанатский набор по мотивам сериала, нарисован с нуля. Не для продажи.' },
    ],
    symbols: ['portal', 'flask'],
    build(opts) { return tttBuild(this, opts); },
  },
);

const realGames = [
  makeSnakes({
    id: 'rick-snakes',
    name: 'Змейки и лестницы: мультивселенная',
    subtitle: 'Настоящая игра на 100 клеток — с порталами вместо лестниц',
    theme: 'rick', group: 'rick', category: 'track',
    summary: 'Классические «Змейки и лестницы» в цветах мультивселенной: те же правила, другой мир.',
    tags: ['рики и морти', 'ходилка', 'кубик', 'классика'],
    coverIcon: 'portal', coverIcons: ['portal', 'ladder', 'dice'], coverLabels: ['порталы', 'клетки', 'кубик'],
    parts: ['Поле 10×10 — 1 лист', '4 фишки и кубик — 1 лист', 'Правила — 1 лист'],
    shortRules: [
      'Бросайте кубик и идите по клеткам от 1 до 100.',
      'Портал-лестница поднимает вверх, портал-ловушка спускает вниз.',
      '6 даёт дополнительный бросок.',
      'Первый, кто точно попал на 100, побеждает.',
    ],
    rules: [
      { h: 'Цель' }, 'Первым дойти до клетки 100. Нужно точное число: если выпало больше — фишка не двигается.',
      { h: 'Ход игры' }, { list: ['Бросайте кубик и двигайтесь вперёд.', 'Встали на нижний конец лестницы — поднимитесь по ней.', 'Встали на голову змеи — спуститесь вниз.', 'Шестёрка даёт дополнительный бросок.', 'На одной клетке может стоять несколько фишек.'] },
      { h: 'Победа' }, 'Первый, кто точно попал на 100, побеждает. Можно играть до второго и третьего места.',
      { note: 'Фанатское оформление по мотивам сериала, нарисовано с нуля. Правила — классические.' },
    ],
    boardSub: '100 клеток · порталы вверх и вниз',
    boardNote: 'Портал-лестница поднимает, портал-ловушка спускает.',
  }),
  makeLudo({
    id: 'gravity-ludo',
    name: 'Лудо: тайны хижины',
    subtitle: 'Настоящее лудо на 15×15 — четыре героя ищут выход',
    theme: 'gravity', group: 'gravity', category: 'track',
    summary: 'Классическое лудо в стиле «Гравити Фолз»: четыре дома, 16 фишек и кубик.',
    tags: ['гравити фолз', 'лудо', 'кубик', 'классика'],
    coverIcon: 'pine', coverIcons: ['pine', 'crown', 'dice'], coverLabels: ['дом', 'фишки', 'кубик'],
    parts: ['Поле 15×15 — 1 лист', '16 фишек и кубик — 1 лист', 'Правила — 1 лист'],
    shortRules: [
      'У каждого 4 фишки в доме. Цель — провести все в центр.',
      '6 выводит фишку из дома и даёт ещё ход.',
      'Фишка соперника на клетке выбивается в дом.',
      'Точный бросок нужен, чтобы войти в центр.',
    ],
    rules: [
      { h: 'Цель' }, 'Провести все четыре фишки из дома по кругу и завести их в центр раньше соперников.',
      { h: 'Подготовка' }, 'Каждый выбирает дом и ставит 4 фишки. Первым ходит тот, у кого выпало больше.',
      { h: 'Ход игры' }, { list: ['Бросайте кубик и двигайте фишку по часовой стрелке.', '6 выводит фишку из дома и даёт дополнительный бросок.', 'Попали на фишку соперника — она возвращается в дом, а вы ходите ещё раз.', 'На стартовой клетке и клетках со звездой фишки в безопасности.', 'В центр нужно точное число.'] },
      { h: 'Победа' }, 'Первый, кто завёл все четыре фишки в центр, побеждает.',
      { note: 'Фанатское оформление по мотивам мультсериала. Правила — классического лудо.' },
    ],
  }),
  makeMills({
    id: 'adventure-mills',
    name: 'Мельница: Ледяное королевство',
    subtitle: 'Настоящая мельница — 24 точки и 9 фишек',
    theme: 'adventure', group: 'adventure', category: 'logic',
    summary: 'Классическая «Мельница» на ледяной доске: три в ряд, снятие фишек, победа.',
    tags: ['время приключений', 'мельница', 'логика', 'классика'],
    coverIcon: 'ice', coverIcons: ['ice', 'crown', 'compass'], coverLabels: ['лёд', 'королевство', 'поле'],
    parts: ['Поле с 24 точками — 1 лист', '18 фишек — 1 лист', 'Правила — 1 лист'],
    shortRules: [
      'По 9 фишек. Сначала расставьте, потом двигайте.',
      'Три в ряд — мельница: снимайте фишку соперника.',
      'Нельзя снимать из мельницы, если есть другие.',
      'Проигрывает тот, у кого меньше трёх фишек.',
    ],
    rules: [
      { h: 'Цель' }, 'Оставить соперника с двумя фишками или без ходов.',
      { h: 'Подготовка' }, 'По очереди выставьте все 9 фишек на свободные точки.',
      { h: 'Мельница' }, 'Три фишки в ряд по линии — мельница: сразу снимаете одну фишку соперника.',
      { h: 'Ход игры' }, 'Когда все фишки выставлены, двигайте по одной на соседнюю свободную точку по линии. Нет хода — проигрыш.',
      { h: 'Кого снимать' }, 'Нельзя снимать фишку из мельницы, если у соперника есть фишки вне мельниц.',
      { note: 'Фанатское оформление по мотивам мультсериала. Правила — классической мельницы.' },
    ],
  }),
];
const finalGames = games.filter((g) => !['rick-portal', 'gravity-trail', 'adventure-quest'].includes(g.id)).concat(realGames);
export default finalGames;

