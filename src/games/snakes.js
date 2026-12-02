// Змейки и лестницы: поле 10×10, 100 клеток, фишки и кубик.
import { FIELD_W, newPage, pageTitle, circleParts, playerToken, diceNet, cutHint, trackBoard } from '../components.js';
import { getTheme } from '../themes.js';

export const LADDERS = [[3, 22], [8, 26], [20, 44], [31, 52], [38, 59], [49, 68], [63, 81], [71, 90], [85, 97]];
export const SNAKES = [[17, 6], [29, 10], [43, 24], [55, 35], [62, 45], [74, 53], [87, 70], [95, 78], [98, 80]];

function cellCenter(cells, n) {
  const c = cells[n - 1];
  return { x: c.x + c.w / 2, y: c.y + c.h / 2 };
}

export function ladder(g, a, b, cell, colors = ['#7a5230', '#7a5230']) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * cell * 0.2, ny = (dx / len) * cell * 0.2;
  const rail = (ox, oy) => g.line(a.x + ox, a.y + oy, b.x + ox, b.y + oy, { stroke: colors[0], w: 0.05, cap: 'round' });
  rail(nx, ny); rail(-nx, -ny);
  const steps = Math.max(2, Math.round(len / (cell * 0.45)));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = a.x + dx * t, py = a.y + dy * t;
    g.line(px + nx, py + ny, px - nx, py - ny, { stroke: colors[1], w: 0.04 });
  }
}

export function snake(g, head, tail, cell, colors = ['#2f6b3f', '#cfe6cf']) {
  const dx = tail.x - head.x, dy = tail.y - head.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const waves = Math.max(2, Math.round(len / (cell * 1.3)));
  const pts = [];
  const N = waves * 30;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const off = Math.sin(t * Math.PI * 2 * waves) * cell * 0.32 * (1 - t * 0.5);
    pts.push({ x: head.x + dx * t + nx * off, y: head.y + dy * t + ny * off });
  }
  g.path(pts, { closed: false, stroke: colors[0], w: cell * 0.13, cap: 'round', join: 'round' });
  g.path(pts, { closed: false, stroke: colors[1], w: cell * 0.06, cap: 'round', join: 'round' });
  // голова
  const dirA = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
  g.circle(head.x, head.y, cell * 0.17, { fill: colors[0], stroke: '#111', w: 0.02 });
  const ex = Math.cos(dirA + Math.PI / 2) * cell * 0.07, ey = Math.sin(dirA + Math.PI / 2) * cell * 0.07;
  g.circle(head.x + ex, head.y + ey, cell * 0.03, { fill: '#fff' });
  g.circle(head.x - ex, head.y - ey, cell * 0.03, { fill: '#fff' });
}

export function makeSnakes(overrides = {}) {
  const game = {
  id: 'snakes', name: 'Змейки и лестницы', subtitle: 'Классическая гонка на 100 клеток',
  theme: 'classic', category: 'track', group: 'classic',
  players: '2–4 игрока', age: '4+', minutes: '15–30 мин',
  summary: 'Поле на 100 клеток с лестницами и змеями, фишки и кубик — игра для всей семьи.',
  tags: ['ходилка', 'кубик', 'дети', 'классика'],
  coverIcon: 'pine', coverIcons: ['ladder', 'dice', 'star'], coverLabels: ['лестницы', 'кубик', 'фишки'],
  parts: ['Поле 10×10 — 1 лист', '4 фишки и кубик — 1 лист', 'Правила — 1 лист'],
  shortRules: [
    'Бросайте кубик и идите вперёд по номерам клеток.',
    'Попали на начало лестницы — сразу поднялись вверх.',
    'Попали на голову змеи — съехали вниз.',
    'Побеждает тот, кто первым попадёт точно на клетку 100.',
  ],
  rules: [
    { h: 'Цель' }, 'Первым дойти до клетки 100. Нужно точное число: если выпало больше, чем осталось, фишка не двигается.',
    { h: 'Подготовка' }, 'Поставьте все фишки на клетку «Старт» перед клеткой 1. Первым ходит младший игрок.',
    { h: 'Ход игры' },
    { list: ['Бросайте кубик и передвигайте фишку на выпавшее число клеток.', 'Если фишка встала на нижний конец лестницы — поднимитесь по ней вверх.', 'Если фишка встала на голову змеи — спуститесь по ней вниз.', 'На одной клетке может стоять несколько фишек — это не мешает.', 'Шестёрка даёт дополнительный бросок.'] },
    { h: 'Как выиграть' }, 'Первый, кто точно попал на 100, побеждает. Можно играть до второго и третьего места.',
    { note: 'Для самых маленьких можно играть без змей — только по лестницам. Или наоборот: только змеи, чтобы было смешнее.' },
  ],
  build(opts = {}) {
    const mono = !!opts.mono;
    const th = getTheme(this.theme || 'classic');
    const pages = [];
    const bp = newPage('snakes-board', 'Поле', { mono });
    const g = bp.g;
    const top = pageTitle(g, 'Поле', '100 клеток · лестницы вверх, змеи вниз');
    const cell = 1.82;
    const x0 = (FIELD_W - 10 * cell) / 2, y0 = top + 0.45;
    trackBoard(g, {
      x: x0, y: y0, cols: 10, rows: 10, cell, numbers: true, numberSize: 0.2, tint: ['#fffdf6', '#f0e7d2'],
      over: (gg, cells) => {
        for (const [a, b] of LADDERS) ladder(gg, cellCenter(cells, a), cellCenter(cells, b), cell, [th.band, th.accent]);
        for (const [a, b] of SNAKES) snake(gg, cellCenter(cells, a), cellCenter(cells, b), cell, [th.band, th.light]);
      },
    });
    g.text('СТАРТ', x0 + cell * 0.5, y0 + 10 * cell + 0.45, { size: 0.26, anchor: 'middle', bold: true });
    g.text('ФИНИШ', x0 + 10 * cell - 0.05, y0 - 0.2, { size: 0.26, anchor: 'end', bold: true });
    pages.push(bp);

    const tp = newPage('snakes-tokens', 'Фишки', { mono });
    const tg = tp.g;
    pageTitle(tg, 'Фишки и кубик', '4 фишки · кубик из развёртки');
    let yy = 1.6;
    for (let k = 0; k < 4; k++) {
      tg.text(`ИГРОК ${k + 1}`, 0.4, yy, { size: 0.26, bold: true, color: '#666' });
      yy += 0.15;
      const one = [{ r: 1.05, draw: (gg, cx, cy, r) => playerToken(gg, cx, cy, r, { mono: false, theme: th, player: k }) }];
      yy += circleParts(tg, one, { x: 0.5, y: yy, w: 18, gap: 0.2, maxR: 1.05 }) + 0.15;
    }
    diceNet(tg, 0.8, yy + 0.2, 1.6, [1, 2, 3, 5, 4, 6], { label: false });
    tg.text('Фишки и кубик можно напечатать ещё раз, если играют больше четырёх.', 0.4, yy + 5.6, { size: 0.27 });
    pages.push(tp);
    return pages;
  },
};

  return { ...game, ...overrides };
}

export default makeSnakes();
