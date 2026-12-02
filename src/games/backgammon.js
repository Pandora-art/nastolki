// Нарды: длинная доска, 30 шашек, кубики и кубик удвоения.

import { FIELD_W, newPage, pageTitle, diceNet, circleParts } from '../components.js';

const P = 1.38; // ширина пункта

function drawBoard(g, { x, y, w, h, mono }) {
  g.rect(x, y, w, h, { fill: '#3a2c22', stroke: '#111', w: 0.04, r: 0.14 });
  const inx = x + 0.42, iny = y + 0.42, inw = w - 0.84, inh = h - 0.84;
  g.rect(inx, iny, inw, inh, { fill: mono ? '#ffffff' : '#e8d6b8', stroke: '#111', w: 0.03 });
  const midY = iny + inh / 2;
  const barW = 0.62;
  const halfW = (inw - barW) / 2;
  g.rect(inx + halfW, iny, barW, inh, { fill: mono ? '#ffffff' : '#5a4632', stroke: '#111', w: 0.02, pattern: mono ? 'hatch' : null });
  const point = (px, baseY, tipY, dark) => {
    g.path(
      [
        { x: px + 0.02, y: baseY },
        { x: px + P - 0.02, y: baseY },
        { x: px + P / 2, y: tipY },
      ],
      { fill: mono ? (dark ? null : '#fff') : dark ? '#8a4b3a' : '#f3e8d2', pattern: mono && dark ? 'dots' : null, stroke: '#111', w: 0.012, closed: true },
    );
  };
  for (let i = 0; i < 6; i++) {
    const lx = inx + i * P;
    const rx = inx + halfW + barW + i * P;
    point(lx, iny, midY, i % 2 === 1);
    point(lx, iny + inh, midY, i % 2 === 0);
    point(rx, iny, midY, i % 2 === 0);
    point(rx, iny + inh, midY, i % 2 === 1);
  }
  g.line(inx, midY, inx + inw, midY, { stroke: '#111', w: 0.018, dash: [0.12, 0.1] });
  // направление движения
  g.text('белые идут так →', inx + 0.1, iny + inh + 0.3, { size: 0.2, color: mono ? '#111' : '#f3e8d2' });
  g.text('← чёрные идут так', inx + inw - 2.55, iny - 0.12, { size: 0.2, color: mono ? '#111' : '#f3e8d2' });
  g.text('БАР', inx + halfW + 0.12, midY + 0.5, { size: 0.2, color: mono ? '#111' : '#f3e8d2', angle: 90 });
  return { inx, iny, inw, inh, midY, barW, halfW };
}

function chip(g, cx, cy, r, white, mono = false) {
  g.circle(cx, cy, r, { fill: mono ? (white ? '#fff' : '#111') : white ? '#f7efdc' : '#23201c', stroke: '#111', w: 0.035 });
  g.circle(cx, cy, r * 0.62, { stroke: white ? '#b9ac93' : '#6b6157', w: 0.02 });
}

const game = {
  id: 'backgammon',
  name: 'Нарды',
  subtitle: 'Длинные нарды: доска, 30 шашек и кубики',
  theme: 'classic',
  category: 'logic',
  group: 'classic',
  players: '2 игрока',
  age: '8+',
  minutes: '30–60 мин',
  summary: 'Доска с 24 пунктами, шашки, два кубика и кубик удвоения — печатайте и играйте.',
  tags: ['нарды', 'кубики', 'для двоих', 'классика'],
  coverIcon: 'dice',
  coverIcons: ['dice', 'star', 'crown'],
  coverLabels: ['доска', 'шашки', 'кубики'],
  parts: ['Доска с 24 пунктами — 1 лист', '30 шашек, 2 кубика и кубик удвоения — 1 лист', 'Правила — 1 лист'],
  shortRules: [
    'У каждого 15 шашек. Цель — провести все шашки в свой дом и вывести с доски.',
    'Бросайте два кубика и двигайте шашки против часовой стрелки.',
    'На пункте, занятом одной шашкой соперника, можно её «побить» — она уходит на бар.',
    'С баром нужно сначала ввести шашку в игру, и только потом ходить остальными.',
  ],
  rules: [
    { h: 'Цель' },
    'Провести все 15 шашек через доску в свой дом и вывести их за доску раньше соперника.',
    { h: 'Что нужно' },
    { list: ['Доска и по 15 шашек.', 'Два кубика.', 'Кубик удвоения — по желанию, для ставок.'] },
    { h: 'Подготовка' },
    'Белые играют снизу и ведут шашки по часовой стрелке, чёрные — сверху и против часовой. Дом белых — правый нижний угол, дом чёрных — левый верхний. Начальная расстановка: на 24-м пункте 2 шашки, на 13-м — 5, на 8-м — 3, на 6-м — 5 (у каждого игрока свои).',
    { h: 'Ход игры' },
    { list: [
      'Бросайте два кубика. Выпавшие числа — сколько шагов можно сделать.',
      'Можно двигать одну шашку на сумму или две шашки по отдельности.',
      'Дубль (одинаковые числа) даёт четыре хода.',
      'Шашку можно ставить на пустой пункт, на свой пункт или на пункт с одной шашкой соперника — её «бьют», и она уходит на бар.',
      'Если на пункте две и более шашек соперника, ставить туда нельзя.',
    ] },
    { h: 'Бар' },
    'Побитая шашка лежит на баре. Пока она там, игрок обязан сначала ввести её в игру — на пункт, соответствующий выпавшему числу. Если оба пункта заняты, ход пропускается.',
    { h: 'Дом и вывод' },
    'Когда все 15 шашек в доме, можно выводить их: число на кубике показывает, с какого пункта снимать шашку. Точный бросок обязателен, если есть такая возможность. Первый, кто вывел все шашки, побеждает.',
    { h: 'Кубик удвоения' },
    'Перед броском игрок может предложить удвоение. Соперник либо принимает (партия идёт за двойную ставку), либо сдаётся. Кубик показывает текущую ставку: 2, 4, 8, 16, 32, 64.',
    { note: 'Длинные нарды проще: шашки не бьются «на проходе», а дом — 6 последних пунктов. Если вы только учитесь, играйте без кубика удвоения.' },
  ],
  build(opts = {}) {
    const mono = !!opts.mono;
    const pages = [];

    const bp = newPage('backgammon-board', 'Доска', { mono });
    const g = bp.g;
    const top = pageTitle(g, 'Доска', '24 пункта · дом в правом нижнем углу у белых');
    const board = drawBoard(g, { x: 0.7, y: top + 0.35, w: 17.6, h: 18.6, mono });
    const inh = board.inh;
    const ly = board.iny + inh + 0.75;
    g.text('Выведенные шашки складывайте сюда:', 0.7, ly, { size: 0.26, color: '#666' });
    g.rect(0.7, ly + 0.2, 8.4, 1.6, { stroke: '#b9b2a6', w: 0.02, dash: [0.14, 0.1], r: 0.08 });
    g.text('белые', 0.9, ly + 0.6, { size: 0.24, color: '#666' });
    g.rect(9.9, ly + 0.2, 8.4, 1.6, { stroke: '#b9b2a6', w: 0.02, dash: [0.14, 0.1], r: 0.08 });
    g.text('чёрные', 10.1, ly + 0.6, { size: 0.24, color: '#666' });
    pages.push(bp);

    const pp = newPage('backgammon-parts', 'Шашки и кубики', { mono });
    const pg = pp.g;
    pageTitle(pg, 'Шашки и кубики', '30 шашек · развёртки кубиков');
    let yy = 1.6;
    pg.text('ШАШКИ (15 + 15)', 0.4, yy, { size: 0.24, bold: true, color: '#666' });
    yy += 0.15;
    for (const white of [true, false]) {
      const items = [];
      for (let i = 0; i < 15; i++) items.push({ r: 0.72, draw: (gg, cx, cy, r) => chip(gg, cx, cy, r, white, mono) });
      yy += circleParts(pg, items, { x: 0.5, y: yy, w: 18, gap: 0.2, maxR: 0.72 }) + 0.15;
    }
    // кубики
    yy += 0.4;
    pg.text('КУБИКИ', 0.4, yy, { size: 0.24, bold: true, color: '#666' });
    yy += 0.35;
    const net = 1.35;
    diceNet(pg, 0.6, yy, net, [1, 2, 3, 5, 4, 6], { label: false });
    diceNet(pg, 7.1, yy, net, [1, 2, 3, 5, 4, 6], { label: false });
    pg.text('два обычных кубика', 0.6, yy + 3 * net + 0.9, { size: 0.26 });
    // кубик удвоения
    const dx = 13.4;
    pg.text('КУБИК УДВОЕНИЯ', dx, yy - 0.05, { size: 0.24, bold: true, color: '#666' });
    doublingNet(pg, dx, yy + 0.3, 1.25);
    pages.push(pp);
    return pages;
  },
};

function doublingNet(g, x, y, s) {
  const faces = [2, 4, 8, 16, 32, 64];
  const pos = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
  pos.forEach(([i, j], k) => {
    const cx = x + i * s, cy = y + j * s;
    g.rect(cx, cy, s, s, { fill: '#fff', stroke: '#111', w: 0.025 });
    g.text(String(faces[k]), cx + s / 2, cy + s * 0.72, { size: s * 0.5, bold: true, anchor: 'middle' });
  });
  // линии сгиба между соседними гранями
  g.line(x + s, y + s, x + s, y + 2 * s, { stroke: '#777', w: 0.015, dash: [0.1, 0.08] });
  g.line(x + 2 * s, y + s, x + 2 * s, y + 2 * s, { stroke: '#777', w: 0.015, dash: [0.1, 0.08] });
  g.line(x + 3 * s, y + s, x + 3 * s, y + 2 * s, { stroke: '#777', w: 0.015, dash: [0.1, 0.08] });
  g.line(x + s, y, x + s, y + s, { stroke: '#777', w: 0.015, dash: [0.1, 0.08] });
  g.line(x + s, y + 2 * s, x + s, y + 2.01 * s, { stroke: '#777', w: 0.01 });
  g.line(x, y + s, x + 4 * s, y + s, { stroke: '#777', w: 0.015, dash: [0.1, 0.08] });
  g.line(x, y + 2 * s, x + 2 * s, y + 2 * s, { stroke: '#777', w: 0.015, dash: [0.1, 0.08] });
  g.line(x + 2 * s, y + 2 * s, x + 4 * s, y + 2 * s, { stroke: '#777', w: 0.015, dash: [0.1, 0.08] });
}

export default game;
