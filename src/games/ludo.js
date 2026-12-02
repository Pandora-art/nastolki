// Лудо: поле 15×15, четыре дома, 16 фишек и кубик.
import { FIELD_W, newPage, pageTitle, cutHint, circleParts, playerToken, diceNet } from '../components.js';
import { getTheme } from '../themes.js';

export function makeLudo(overrides = {}) {
  const game = {
  id: 'ludo', name: 'Лудо', subtitle: 'Гонка четырёх фишек по кругу — от дома до центра',
  theme: 'classic', category: 'track', group: 'classic',
  players: '2–4 игрока', age: '6+', minutes: '20–40 мин',
  summary: 'Поле 15×15 с четырьмя домами, 16 фишек и кубик: обгоните всех и приведите фишки в центр.',
  tags: ['лудо', 'ходилка', 'кубик', 'на компанию'],
  coverIcon: 'crown', coverIcons: ['crown', 'dice', 'star'], coverLabels: ['дома', 'кубик', 'фишки'],
  parts: ['Поле 15×15 — 1 лист', '16 фишек — 1 лист', 'Кубик — на листе фишек', 'Правила — 1 лист'],
  shortRules: [
    'У каждого 4 фишки в своём доме. Цель — провести все в центр.',
    'Бросайте кубик: 6 выводит фишку из дома и даёт ещё ход.',
    'Попадая на фишку соперника, выбиваете её обратно в дом.',
    'Точный бросок нужен, чтобы войти в центр.',
  ],
  rules: [
    { h: 'Цель' }, 'Провести все четыре фишки из дома по кругу и завести их в центр раньше соперников.',
    { h: 'Подготовка' }, 'Каждый выбирает цвет и ставит 4 фишки в свой дом. Первым ходит тот, у кого выпало больше.',
    { h: 'Ход игры' },
    { list: ['Бросайте кубик и двигайте одну фишку по часовой стрелке.', '6 выводит фишку из дома на стартовую клетку и даёт дополнительный бросок.', 'Если фишка попала на клетку с фишкой соперника — та возвращается в дом, а вы получаете ещё бросок.', 'На своей стартовой клетке и на клетках со звездой фишки в безопасности.', 'Чтобы зайти в центр, нужно точное число. Если не хватает — фишка стоит на подходе.'] },
    { h: 'Как выиграть' }, 'Первый, кто завёл все четыре фишки в центр, побеждает. В игре на 2–3 игроков можно продолжать до второго места.',
    { note: 'Договоритесь заранее: выбивать фишки соперника или играть «в добрые лудо» без выбивания — второй вариант спокойнее для детей.' },
  ],
  build(opts = {}) {
    const mono = !!opts.mono;
    const pages = [];
    const bp = newPage('ludo-board', 'Поле', { mono });
    const g = bp.g;
    const top = pageTitle(g, 'Поле', '15 × 15 · центр — финиш');
    const th = getTheme(this.theme || 'classic');
    const cell = 1.16, n = 15;
    const x0 = (FIELD_W - n * cell) / 2, y0 = top + 0.3;
    g.rect(x0 - 0.3, y0 - 0.3, n * cell + 0.6, n * cell + 0.6, { fill: mono ? '#fff' : th.band, stroke: '#111', w: 0.03, r: 0.08 });
    // фон
    g.rect(x0, y0, n * cell, n * cell, { fill: '#ffffff', stroke: '#111', w: 0.02 });
    const colors = th.players;
    const pats = ['dots', 'hatch', 'cross', 'grid'];
    const homes = [[0, 0], [9, 0], [9, 9], [0, 9]];
    homes.forEach(([hi, hj], k) => {
      const hx = x0 + hi * cell, hy = y0 + hj * cell, s = 6 * cell;
      g.rect(hx, hy, s, s, { fill: mono ? '#fff' : colors[k], pattern: mono ? pats[k] : null, stroke: '#111', w: mono ? 0.04 : 0.02 });
      g.rect(hx + cell, hy + cell, 4 * cell, 4 * cell, { fill: '#ffffff', stroke: '#111', w: 0.02 });
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
        g.circle(hx + (1.5 + a * 2) * cell, hy + (1.5 + b * 2) * cell, cell * 0.42, { stroke: '#111', w: 0.02 });
      }
    });
    // дорожки крестом
    for (let i = 0; i < n; i++) {
      for (const [ci, cj] of [[6, i], [7, i], [8, i], [i, 6], [i, 7], [i, 8]]) {
        if ((ci >= 6 && ci <= 8 && cj >= 6 && cj <= 8)) continue;
        g.rect(x0 + ci * cell, y0 + cj * cell, cell, cell, { fill: mono ? '#fff' : '#f6f1e6', stroke: '#111', w: 0.012 });
      }
    }
    // центр
    const cx = x0 + 7.5 * cell, cy = y0 + 7.5 * cell;
    for (let k = 0; k < 4; k++) {
      const a0 = k * 90;
      g.path([
        { x: cx + Math.cos(((a0 + 45) * Math.PI) / 180) * 1.6 * cell, y: cy + Math.sin(((a0 + 45) * Math.PI) / 180) * 1.6 * cell },
        { x: cx + Math.cos(((a0 + 135) * Math.PI) / 180) * 1.6 * cell, y: cy + Math.sin(((a0 + 135) * Math.PI) / 180) * 1.6 * cell },
        { x: cx, y: cy },
      ], { fill: mono ? '#fff' : colors[k], pattern: mono ? pats[k] : null, stroke: '#111', w: 0.025, closed: true });
    }
    // стартовые клетки и звёзды
    const stars = [[1, 6], [6, 13], [13, 8], [8, 1], [6, 2], [2, 8], [8, 12], [12, 6]];
    for (const [i, j] of stars) star5(g, x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell, cell * 0.36);
    g.text('дом', x0 + 0.15, y0 + 0.3, { size: 0.22, color: '#fff' });
    pages.push(bp);

    const tp = newPage('ludo-tokens', 'Фишки', { mono });
    const tg = tp.g;
    pageTitle(tg, 'Фишки и кубик', '16 фишек · 4 цвета · кубик');
    let yy = 1.6;
    for (let k = 0; k < 4; k++) {
      tg.text(`ИГРОК ${k + 1}`, 0.4, yy, { size: 0.26, bold: true, color: '#666' });
      yy += 0.15;
      const items = [];
      for (let i = 0; i < 4; i++) items.push({ r: 0.85, draw: (gg, cx, cy, r) => playerToken(gg, cx, cy, r, { mono, theme: th, player: k, text: '' }) });
      yy += circleParts(tg, items, { x: 0.5, y: yy, w: 18, gap: 0.25, maxR: 0.85 }) + 0.2;
    }
    yy += 0.2;
    tg.text('КУБИК', 0.4, yy, { size: 0.26, bold: true, color: '#666' });
    const net = 1.5;
    diceNet(tg, 0.6, yy + 0.3, net, [1, 2, 3, 5, 4, 6], { label: false });
    tg.text('Бросайте кубик или сделайте его из развёртки.', 7.4, yy + 1.2, { size: 0.27 });
    tg.text('6 — вывод фишки из дома.', 7.4, yy + 1.65, { size: 0.27 });
    cutHint(tg, 0.4, yy + 3 * net + 1.2);
    pages.push(tp);
    return pages;
  },
};

function star5(g, cx, cy, r) {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 ? r * 0.45 : r;
    pts.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
  }
  g.path(pts, { fill: '#111' });
}

  return { ...game, ...overrides };
}

export default makeLudo();
