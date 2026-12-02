// Крестики-нолики: шесть полей и фишки.
import { FIELD_W, newPage, pageTitle, cutHint } from '../components.js';

function xo(g, cx, cy, r, kind, mono = false) {
  const st = mono ? { fill: kind === 'x' ? '#111' : '#fff', stroke: '#111' } : kind === 'x' ? { fill: '#b3261e', stroke: '#111' } : { fill: '#2f5f8f', stroke: '#111' };
  g.circle(cx, cy, r, { fill: st.fill, stroke: st.stroke, w: 0.035 });
  if (kind === 'x') {
    g.line(cx - r * 0.5, cy - r * 0.5, cx + r * 0.5, cy + r * 0.5, { stroke: mono ? '#fff' : '#fff', w: 0.09, cap: 'round' });
    g.line(cx + r * 0.5, cy - r * 0.5, cx - r * 0.5, cy + r * 0.5, { stroke: mono ? '#fff' : '#fff', w: 0.09, cap: 'round' });
  } else {
    g.circle(cx, cy, r * 0.55, { stroke: mono ? '#111' : '#fff', w: 0.09 });
  }
}

const game = {
  id: 'tictactoe', name: 'Крестики-нолики', subtitle: 'Шесть партий на одном листе — берите и играйте',
  theme: 'classic', category: 'logic', group: 'classic',
  players: '2 игрока', age: '4+', minutes: '5–10 мин',
  summary: 'Шесть полей 3×3 и фишки: классическая игра на двоих, которая всегда под рукой.',
  tags: ['крестики-нолики', 'дети', 'для двоих', 'быстро'],
  coverIcon: 'star', coverIcons: ['star', 'heart', 'dice'], coverLabels: ['поле', 'фишки', 'игра'],
  parts: ['6 полей 3×3 — 1 лист', 'Фишки X и O — на том же листе', 'Правила — 1 лист'],
  shortRules: [
    'Играют на поле 3×3, по очереди ставят X или O.',
    'Побеждает тот, кто первым соберёт три своих знака в ряд.',
    'Ряд может быть по горизонтали, вертикали или диагонали.',
    'Если поле заполнено, а ряда нет — ничья.',
  ],
  rules: [
    { h: 'Цель' }, 'Собрать три своих знака в один ряд: по горизонтали, вертикали или диагонали.',
    { h: 'Ход игры' }, { list: ['Первый игрок ставит X в любую клетку.', 'Второй ставит O в свободную клетку.', 'Ходят по очереди, пока кто-то не соберёт ряд или не кончатся клетки.'] },
    { h: 'Ничья' }, 'Если все девять клеток заняты, а ряда нет — ничья. На одном листе шесть полей: играйте несколько партий подряд.',
    { h: 'Стратегия' }, 'Занимайте центр: через него проходит больше всего линий. Если соперник занял центр — займите угол. Всегда смотрите, не собирает ли соперник второй знак в линии.',
    { note: 'Фишки можно не вырезать, а рисовать прямо на поле карандашом — тогда лист многоразовый, если ламинировать его и играть маркером.' },
  ],
  build(opts = {}) {
    const mono = !!opts.mono;
    const pages = [];
    const bp = newPage('tictactoe-fields', 'Поля', { mono });
    const g = bp.g;
    pageTitle(g, 'Поля и фишки', '6 полей · 10 фишек · вырежьте по пунктиру');
    const cell = 1.65, size = cell * 3;
    const gapX = 0.55, gapY = 0.6;
    const totalW = 3 * size + 2 * gapX;
    const x0 = (FIELD_W - totalW) / 2, y0 = 1.6;
    for (let k = 0; k < 6; k++) {
      const col = k % 3, row = Math.floor(k / 3);
      const x = x0 + col * (size + gapX), y = y0 + row * (size + gapY);
      g.rect(x, y, size, size, { fill: mono ? '#ffffff' : '#fffdf6', stroke: '#111', w: 0.035, r: 0.08 });
      g.line(x + cell, y + 0.08, x + cell, y + size - 0.08, { stroke: '#111', w: 0.025 });
      g.line(x + 2 * cell, y + 0.08, x + 2 * cell, y + size - 0.08, { stroke: '#111', w: 0.025 });
      g.line(x + 0.08, y + cell, x + size - 0.08, y + cell, { stroke: '#111', w: 0.025 });
      g.line(x + 0.08, y + 2 * cell, x + size - 0.08, y + 2 * cell, { stroke: '#111', w: 0.025 });
    }
    let ty = y0 + 2 * size + gapY + 0.45;
    g.text('ФИШКИ', 0.5, ty, { size: 0.26, bold: true, color: '#666' });
    ty += 0.3;
    for (let k = 0; k < 10; k++) {
      const cx = 1.4 + k * 1.7, cy = ty + 0.8;
      g.circle(cx, cy, 0.85, { stroke: '#111', w: 0.015, dash: [0.1, 0.08] });
      xo(g, cx, cy, 0.75, k < 5 ? 'x' : 'o', mono);
    }
    g.text('X — 5 шт.', 0.5, ty + 2.0, { size: 0.26 });
    g.text('O — 5 шт.', 10.2, ty + 2.0, { size: 0.26 });
    cutHint(g, 0.5, ty + 2.5);
    pages.push(bp);
    return pages;
  },
};

export default game;
