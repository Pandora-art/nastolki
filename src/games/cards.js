// Игральные карты: колода 36 листов (6–Т) четырёх мастей.
import { FIELD_W, newPage, pageTitle, cardSheet, cutHint } from '../components.js';
import { drawSuit } from '../art/pieces.js';

const RANKS = ['6', '7', '8', '9', '10', 'В', 'Д', 'К', 'Т'];
const SUITS = [
  { id: 'spade', name: 'пики', color: '#111111' },
  { id: 'heart', name: 'черви', color: '#b3261e' },
  { id: 'diamond', name: 'бубны', color: '#b3261e' },
  { id: 'club', name: 'трефы', color: '#111111' },
];

function card(g, x, y, w, h, rank, suit, mono) {
  const red = suit.color !== '#111111';
  const ink = mono ? '#111' : suit.color;
  const suitOpts = mono ? { fill: red ? '#ffffff' : '#111111', stroke: '#111111', w: 0.02 } : { fill: suit.color };
  g.rect(x + 0.04, y + 0.04, w - 0.08, h - 0.08, { fill: '#fffdf8', stroke: '#111', w: 0.035, r: 0.12 });
  g.rect(x + 0.16, y + 0.16, w - 0.32, h - 0.32, { stroke: ink, w: 0.012, r: 0.08 });
  // верхний левый угол
  g.text(rank, x + 0.32, y + 0.92, { size: 0.72, bold: true, color: ink });
  drawSuit(g, suit.id, x + 0.55, y + 1.28, 0.42, suitOpts);
  // нижний правый угол (перевёрнут)
  g.text(rank, x + w - 0.3, y + h - 0.45, { size: 0.6, bold: true, color: ink, anchor: 'end' });
  drawSuit(g, suit.id, x + w - 0.55, y + h - 1.0, 0.38, suitOpts);
  // центр
  const cx = x + w / 2, cy = y + h / 2;
  if (['В', 'Д', 'К'].includes(rank)) {
    g.rect(cx - 1.35, cy - 1.95, 2.7, 3.9, { stroke: ink, w: 0.02, r: 0.35 });
    g.text(rank, cx, cy + 0.55, { size: 1.9, bold: true, anchor: 'middle', color: ink });
    drawSuit(g, suit.id, cx, cy - 1.35, 0.75, suitOpts);
    g.text('карта', cx, cy + 1.35, { size: 0.22, anchor: 'middle', color: ink });
  } else {
    drawSuit(g, suit.id, cx, cy, 2.6, suitOpts);
    if (rank === '10') g.text('10', cx, cy + 2.55, { size: 0.42, anchor: 'middle', bold: true, color: ink });
  }
}

const game = {
  id: 'cards', name: 'Игральные карты', subtitle: 'Колода 36 карт — «дурак», «очко» и другие игры',
  theme: 'classic', category: 'cards', group: 'classic',
  players: '2–6 игроков', age: '6+', minutes: '10–40 мин',
  summary: 'Полная колода 36 карт на четырёх листах: распечатайте и играйте в «дурака».',
  tags: ['карты', 'дурак', 'классика', 'на компанию'],
  coverIcon: 'heart', coverIcons: ['heart', 'gem', 'crown'], coverLabels: ['масти', 'колода', 'игра'],
  parts: ['36 карт — 4 листа', 'Правила «дурака» — 1 лист'],
  shortRules: [
    'Колода 36 карт: 6, 7, 8, 9, 10, валет, дама, король, туз.',
    'Играют в «дурака»: отбивайтесь картой старше или козырем.',
    'Козырь — масть, открытая в начале игры.',
    'Проигрывает тот, у кого останутся карты на руках.',
  ],
  rules: [
    { h: 'Что в колоде' }, '36 карт: 6, 7, 8, 9, 10, валет (В), дама (Д), король (К), туз (Т) четырёх мастей. Старшинство: 6 < 7 < 8 < 9 < 10 < В < Д < К < Т.',
    { h: '«Дурак» подкидной' },
    { list: ['Колода тасуется, каждому раздают по 6 карт. Остальная колода — «базар», снизу открывается козырь.', 'Первый игрок ходит любой картой. Следующий должен побить её картой той же масти старше или любым козырем.', 'Если отбились — карты уходят в отбой, ход переходит к следующему.', 'Если нечем бить — игрок забирает карты и пропускает ход.', 'Подкидывать можно карты того же достоинства, что уже на столе.'] },
    { h: 'Конец игры' }, 'Проигрывает тот, у кого останутся карты. Последний оставшийся — «дурак». Можно играть «до первого проигравшего».',
    { h: 'Другие игры' }, 'В колоду 36 карт играют также в «очко» (21), «пьяницу», «верю — не верю», «короля». Правила легко найти в интернете или вспомнить из детства.',
    { h: 'Как печатать' }, 'Карты уже с линиями реза. Печатайте на плотной бумаге 160–200 г/м², иначе карты будут просвечивать. Если есть ламинатор — заламинируйте, карты прослужат дольше.',
    { note: 'Рубашки не нужны: обратная сторона карт белая, и все карты выглядят одинаково. Если хотите узор — напечатайте лист с узором на обороте.' },
  ],
  build(opts = {}) {
    const mono = !!opts.mono;
    const pages = [];
    const perPage = 9;
    for (let p = 0; p < 4; p++) {
      const pg = newPage(`cards-${p + 1}`, `Карты ${p + 1}/4`, { mono });
      const g = pg.g;
      pageTitle(g, 'Колода 36 карт', `лист ${p + 1} из 4 · вырежьте по пунктиру`);
      const list = [];
      for (let k = 0; k < perPage; k++) {
        const idx = p * perPage + k;
        if (idx >= 36) break;
        const suit = SUITS[Math.floor(idx / 9)];
        const rank = RANKS[idx % 9];
        list.push({ draw: (gg, x, y, w, h) => card(gg, x, y, w, h, rank, suit, mono) });
      }
      cardSheet(g, list, { x: 0.35, y: 1.35, w: 18.3, h: 24.6, cols: 3, rows: 3, gap: 0.18 });
      cutHint(g, 0.4, 26.4, 'Режьте по пунктиру. Углы карт — скруглённые, обрезайте аккуратно.');
      pages.push(pg);
    }
    return pages;
  },
};

export default game;
