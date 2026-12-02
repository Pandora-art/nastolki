// Шашки: доска 8×8, 24 шашки и 8 «дамок» (корон) для вырезания.

import { FIELD_W, newPage, circleParts, checkerBoard, pageTitle, cutHint, rule } from '../components.js';
import { crown } from '../art/pieces.js';

function piece(g, cx, cy, r, white, king = false, mono = false) {
  const fill = mono ? (white ? '#ffffff' : '#111111') : white ? '#f7efdc' : '#23201c';
  g.circle(cx, cy, r, { fill, stroke: '#111111', w: 0.04 });
  g.circle(cx, cy, r * 0.8, { stroke: white ? '#c9bda4' : '#59524a', w: 0.03 });
  g.circle(cx, cy, r * 0.62, { fill: king ? (white ? '#111' : '#f7efdc') : null, stroke: white ? '#c9bda4' : '#59524a', w: 0.02 });
  if (king) crown(g, cx, cy + r * 0.05, r * 0.8, { fill: white ? '#f7efdc' : '#23201c', stroke: white ? '#f7efdc' : '#23201c', w: 0 });
}

const game = {
  id: 'checkers',
  name: 'Шашки',
  subtitle: 'Русские шашки — простая и быстрая игра для двоих',
  theme: 'classic',
  category: 'chess',
  group: 'classic',
  players: '2 игрока',
  age: '5+',
  minutes: '10–30 мин',
  summary: 'Доска 8×8, 24 шашки и короны для дамок — всё для классических шашек.',
  tags: ['шашки', 'логика', 'для двоих', 'классика'],
  coverIcon: 'crown',
  coverIcons: ['crown', 'star', 'dice'],
  coverLabels: ['шашки', 'дамки', 'доска'],
  parts: ['Доска 8×8 — 1 лист', 'Шашки 12 + 12 и 8 корон — 1 лист', 'Правила — 1 лист'],
  shortRules: [
    'Играют на тёмных клетках, по 12 шашек у каждого.',
    'Простая шашка идёт вперёд на одну клетку, а бьёт — вперёд и назад.',
    'Дойдя до последней горизонтали, шашка становится дамкой.',
    'Побеждает тот, кто съел все шашки соперника или запер их.',
  ],
  rules: [
    { h: 'Цель' },
    'Съесть все шашки соперника или лишить их возможности хода. Тогда партия выиграна.',
    { h: 'Что нужно' },
    { list: ['Доска и 24 шашки из набора.', 'Короны-«дамки» — 8 штук, по 4 каждого цвета.', '10–30 минут времени.'] },
    { h: 'Подготовка' },
    'Шашки занимают по три ряда с каждой стороны на тёмных клетках. Белые — снизу, чёрные — сверху. Первыми ходят белые.',
    { h: 'Как ходит простая шашка' },
    { list: [
      'Тихо — на одну клетку по диагонали вперёд, на тёмную клетку.',
      'Бьёт — перепрыгивает через шашку соперника на свободную клетку за ней. Бить можно и вперёд, и назад.',
      'Взятие обязательно: если есть возможность бить, нужно бить. Выбор — из всех возможных взятий.',
      'Бить можно цепочкой: одна шашка за один ход съедает несколько шашек подряд.',
    ] },
    { h: 'Дамка' },
    'Шашка, дошедшая до последней горизонтали, становится дамкой. Положите на неё корону из набора. Дамка ходит по диагонали на любое расстояние в любую сторону и бьёт через шашку соперника с любого расстояния, вставая за ней на свободную клетку.',
    { h: 'Как выиграть' },
    'Победа — у соперника не осталось шашек или не осталось ходов. Если у обоих по одной дамке и позиция повторяется, партия может закончиться ничьей по договорённости.',
    { h: 'Правила для новичков' },
    { list: [
      'Сначала играйте без правила «обязательного взятия» — так проще научиться.',
      'Держите шашки вместе, не разбрасывайте их по доске.',
      'Продвигайте шашки к дамке, но не забывайте про защиту своих.',
    ] },
    { note: 'Короны кладутся на шашку сверху — фишка остаётся той же, просто теперь она дамка. Это удобнее, чем переворачивать шашку.' },
  ],
  build(opts = {}) {
    const mono = !!opts.mono;
    const pages = [];

    const bp = newPage('checkers-board', 'Доска', { mono });
    const g = bp.g;
    const top = pageTitle(g, 'Доска', '8 × 8 · играют на тёмных клетках');
    const cell = 2.2;
    const board = checkerBoard(g, {
      cell, n: 8, x: (FIELD_W - 8 * cell) / 2, y: top + 0.3, colors: ['#f3e8d2', '#2f4f3a'], coords: true, border: 0.32, coordColor: '#efe6cf',
    });
    // лотки для съеденных
    const ly = board.y + board.h + 0.9;
    g.text('СЪЕДЕННЫЕ ШАШКИ', 0.5, ly, { size: 0.24, bold: true, color: '#666' });
    ['БЕЛЫЕ', 'ЧЁРНЫЕ'].forEach((t, i) => {
      const x = 0.5 + i * 9.2;
      g.rect(x, ly + 0.25, 8.7, 2.5, { stroke: '#b9b2a6', w: 0.02, dash: [0.14, 0.1], r: 0.1 });
      g.text(t, x + 0.2, ly + 0.62, { size: 0.24, color: '#666' });
    });
    g.text('Дамка — положите сверху корону с листа «Шашки».', 0.5, ly + 3.25, { size: 0.28 });
    pages.push(bp);

    const pp = newPage('checkers-pieces', 'Шашки', { mono });
    const pg = pp.g;
    pageTitle(pg, 'Шашки и короны', '24 шашки + 8 корон · вырежьте по пунктиру');
    let yy = 1.75;
    pg.text('БЕЛЫЕ', 0.4, yy, { size: 0.28, bold: true, color: '#666' });
    yy += 0.2;
    const whiteItems = [];
    for (let i = 0; i < 12; i++) whiteItems.push({ r: 1.1, draw: (gg, cx, cy, r) => piece(gg, cx, cy, r, true, false, mono) });
    const h1 = circleParts(pg, whiteItems, { x: 0.5, y: yy, w: 18, gap: 0.24, maxR: 1.1 });
    yy += h1 + 0.4;
    pg.text('ЧЁРНЫЕ', 0.4, yy, { size: 0.28, bold: true, color: '#666' });
    yy += 0.2;
    const blackItems = [];
    for (let i = 0; i < 12; i++) blackItems.push({ r: 1.1, draw: (gg, cx, cy, r) => piece(gg, cx, cy, r, false, false, mono) });
    const h2 = circleParts(pg, blackItems, { x: 0.5, y: yy, w: 18, gap: 0.24, maxR: 1.1 });
    yy += h2 + 0.4;
    pg.text('КОРОНЫ ДЛЯ ДАМОК (8 шт.)', 0.4, yy, { size: 0.28, bold: true, color: '#666' });
    yy += 0.2;
    const crowns = [];
    for (let i = 0; i < 8; i++) crowns.push({ r: 0.95, draw: (gg, cx, cy, r) => { gg.circle(cx, cy, r, { fill: '#ffffff', stroke: '#111', w: 0.03 }); crown(gg, cx, cy, r * 1.2, { fill: '#111' }); } });
    const h3 = circleParts(pg, crowns, { x: 0.5, y: yy, w: 18, gap: 0.24, maxR: 0.95 });
    pg.text('Корона кладётся на шашку сверху — так она становится дамкой.', 0.4, yy + h3 + 0.4, { size: 0.27 });
    cutHint(pg, 0.4, yy + h3 + 0.8);
    pages.push(pp);
    return pages;
  },
};

export default game;
