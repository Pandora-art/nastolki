// «Рик и Морти: Всмортить всё» — печатная версия официальной карточной игры (Total Rickall).
// Механика — как в оригинале: скрытые личности, карты действий, совместная победа над паразитами.
// Рисунки авторские, по мотивам; это фанатский набор для домашней печати, не для продажи.

import { FIELD_W, newPage, pageTitle, cardSheet, cutHint, cutRect } from '../components.js';
import { getTheme } from '../themes.js';
import { icon } from '../art/icons.js';

const TEMPLATES = [
  { name: 'Карандашник', icon: 'star', color: '#d9a441', hair: '#6b4b2a' },
  { name: 'Сонный Гэри', icon: 'moon', color: '#7fa8c9', hair: '#3a4a5a' },
  { name: 'Мистер Борегар', icon: 'crown', color: '#b06a9e', hair: '#4a2d4a' },
  { name: 'Фото-раптор', icon: 'eye', color: '#7fae5a', hair: '#2f4a2a' },
  { name: 'Хамурай', icon: 'sword', color: '#c45a5a', hair: '#3a1f1f' },
  { name: 'Амиш-киборг', icon: 'robot', color: '#8a8f9a', hair: '#2f333a' },
  { name: 'Рик', icon: 'flask', color: '#8fd6a8', hair: '#9fd8e8' },
  { name: 'Морти', icon: 'star', color: '#f0d27a', hair: '#6b4b2a' },
  { name: 'Саммер', icon: 'heart', color: '#f0a0b8', hair: '#c98a3a' },
  { name: 'Бет', icon: 'gem', color: '#e8d8b0', hair: '#c9a227' },
  { name: 'Джерри', icon: 'flag', color: '#b8c9d8', hair: '#6b5a4a' },
  { name: 'Мистер Пупибаттхол', icon: 'ghost', color: '#f0b8c9', hair: '#f0b8c9' },
];

const ACTIONS = [
  { kind: 'shoot', icon: 'sword', title: 'Выстрел', text: 'Убейте одного персонажа. Переверните его личность.', n: 6 },
  { kind: 'check', icon: 'eye', title: 'Проверка', text: 'Тайно посмотрите личность одного персонажа.', n: 4 },
  { kind: 'double', icon: 'sword', title: 'Двойной выстрел', text: 'Убейте двух персонажей (или одного дважды).', n: 3 },
  { kind: 'draw', icon: 'magnifier', title: 'Досье', text: 'Возьмите две карты действий.', n: 4 },
  { kind: 'shuffle', icon: 'compass', title: 'Перемешать', text: 'Перемешайте все карты личностей под персонажами.', n: 3 },
  { kind: 'heal', icon: 'heart', title: 'Семейный обед', text: 'Верните одного убитого настоящего в игру.', n: 4 },
];

function face(g, cx, cy, r, t, mono) {
  g.circle(cx, cy + r * 0.1, r, { fill: mono ? '#ffffff' : '#f6d9b8', stroke: '#111', w: 0.04 });
  // волосы
  g.path(
    [
      { x: cx - r, y: cy - r * 0.15 },
      { x: cx - r * 0.9, y: cy - r * 1.05 },
      { x: cx - r * 0.2, y: cy - r * 1.25 },
      { x: cx + r * 0.5, y: cy - r * 1.1 },
      { x: cx + r, y: cy - r * 0.6 },
      { x: cx + r, y: cy - r * 0.15 },
    ],
    { fill: mono ? '#111111' : t.hair, stroke: '#111', w: 0.03 },
  );
  g.circle(cx - r * 0.35, cy + r * 0.05, r * 0.12, { fill: '#111' });
  g.circle(cx + r * 0.35, cy + r * 0.05, r * 0.12, { fill: '#111' });
  g.path([{ x: cx - r * 0.22, y: cy + r * 0.45 }, { x: cx + r * 0.22, y: cy + r * 0.45 }], { stroke: '#111', w: 0.03, closed: false });
  // значок персонажа
  icon(g, t.icon, cx + r * 0.55, cy + r * 0.5, r * 0.75, { color: '#111', w: 0.035 });
}

function characterCard(g, x, y, w, h, t, mono) {
  g.rect(x + 0.04, y + 0.04, w - 0.08, h - 0.08, { fill: '#fffdf8', stroke: '#111', w: 0.03, r: 0.16 });
  g.rect(x + 0.04, y + 0.04, w - 0.08, 1.05, { fill: mono ? '#ffffff' : t.color, pattern: mono ? 'dots' : null, stroke: '#111', w: mono ? 0.04 : 0.03, r: 0.16 });
  g.text('ЖИЛЕЦ ДОМА', x + 0.3, y + 0.72, { size: 0.22, bold: true, color: '#111' });
  face(g, x + w / 2, y + 3.0, 1.55, t, mono);
  g.text(t.name, x + w / 2, y + 5.55, { size: 0.44, bold: true, anchor: 'middle' });
  g.text('личность — под картой', x + w / 2, y + 6.25, { size: 0.22, anchor: 'middle', color: '#666' });
  g.text('Всмортить всё', x + w / 2, y + h - 0.4, { size: 0.2, anchor: 'middle', color: '#999' });
}

function actionCard(g, x, y, w, h, a, mono) {
  g.rect(x + 0.04, y + 0.04, w - 0.08, h - 0.08, { fill: '#fffdf8', stroke: '#111', w: 0.03, r: 0.16 });
  g.rect(x + 0.04, y + 0.04, w - 0.08, 0.7, { fill: mono ? '#ffffff' : '#2f5d50', pattern: mono ? 'hatch' : null, stroke: '#111', w: 0.03, r: 0.16 });
  g.text('ДЕЙСТВИЕ', x + 0.28, y + 0.52, { size: 0.2, bold: true, color: mono ? '#111' : '#fff' });
  icon(g, a.icon, x + w / 2 - 1.1, y + 1.2, 2.2, { color: '#2f5d50', w: 0.055 });
  g.text(a.title, x + w / 2, y + 4.15, { size: 0.4, bold: true, anchor: 'middle' });
  g.paragraph(a.text, x + 0.5, y + 4.75, { width: w - 1.0, size: 0.28, lineGap: 1.3 });
}

function identityCard(g, x, y, w, h, parasite, mono) {
  g.rect(x + 0.04, y + 0.04, w - 0.08, h - 0.08, { fill: mono ? '#fff' : parasite ? '#fbe9e7' : '#e9f5ec', pattern: mono ? (parasite ? 'dots' : null) : null, stroke: '#111', w: 0.035, r: 0.12 });
  g.text(parasite ? 'ПАРАЗИТ' : 'НАСТОЯЩИЙ', x + w / 2, y + h * 0.36, { size: 0.52, bold: true, anchor: 'middle', color: parasite ? '#8a2b22' : '#245c3c' });
  icon(g, parasite ? 'alien' : 'heart', x + w / 2 - 0.45, y + h * 0.52, 0.9, { color: parasite ? '#8a2b22' : '#245c3c', w: 0.04 });
  g.text('лицом вниз', x + w / 2, y + h - 0.22, { size: 0.22, anchor: 'middle', color: '#777' });
}

const game = {
  id: 'total-rickall',
  name: 'Рик и Морти: Всмортить всё',
  subtitle: 'Официальная карточная игра — печатная версия',
  theme: 'rick', category: 'cards', group: 'rick',
  players: '2–6 игроков', age: '12+', minutes: '15–25 мин',
  summary: 'Скрытые личности, паразиты и карты действий: найдите чужаков, пока не погибла семья.',
  tags: ['рики и морти', 'карточная игра', 'детектив', 'на компанию'],
  coverIcon: 'portal', coverIcons: ['alien', 'eye', 'flask'], coverLabels: ['паразиты', 'проверка', 'семья'],
  parts: [
    '12 карт персонажей — 2 листа',
    '24 карты действий — 3 листа',
    '24 карты личностей — 1 лист',
    'Правила — 1 лист',
  ],
  shortRules: [
    'Разложите персонажей, под каждым — скрытая личность.',
    'Каждый ход все одновременно выбирают карту действия.',
    'Стреляйте в паразитов, но не убивайте настоящих.',
    'Победа — все паразиты уничтожены. Проигрыш — погибли 4 настоящих.',
  ],
  rules: [
    { h: 'Что это' }, 'Печатная версия официальной карточной игры «Total Rickall». Игра совместная: все игроки — семья, которая заперта в доме и пытается вычислить паразитов. Рисунки в наборе авторские, по мотивам сериала; это фанатский набор для домашней печати.',
    { h: 'Что нужно' }, { list: ['12 карт персонажей и 24 карты личностей.', '24 карты действий.', 'Фишки или монетки для «погибших» (4 штуки).', '2–6 игроков и 15–25 минут.'] },
    { h: 'Подготовка' }, { list: ['Перемешайте личности. На каждого игрока выложите по 2 карты персонажей — это жильцы дома.', 'Под каждую карту персонажа положите одну карту личности лицом вниз. Паразитов должно быть примерно поровну с настоящими.', 'Перемешайте колоду действий и раздайте каждому по 3 карты.', 'Рядом положите 4 фишки — это «погибшие настоящие».'] },
    { h: 'Ход игры' }, { list: ['Все игроки одновременно выбирают по одной карте действия и кладут её перед собой лицом вниз.', 'Когда все готовы, карты открываются и разыгрываются по часовой стрелке.', 'Выстрел: выберите персонажа и переверните его личность. Паразит уходит из игры (победа близко). Настоящий — погиб, положите фишку.', 'Проверка: тайно посмотрите личность любого персонажа.', 'Двойной выстрел: два выстрела за одну карту.', 'Досье: возьмите 2 карты действий.', 'Перемешать: перемешайте все карты личностей под персонажами, не подглядывая.', 'Семейный обед: верните одного погибшего настоящего в игру (уберите фишку).'] },
    { h: 'Конец игры' }, 'Победа: все паразиты уничтожены, и хотя бы один настоящий жив. Поражение: погибли 4 настоящих или закончилась колода действий, а паразиты ещё остались.',
    { h: 'Продвинутый режим' }, 'Один игрок тайно становится паразитом. Он побеждает, если семья проиграет. Остальные играют как обычно. Для этого в конце раздачи покажите одному игроку карту «Паразит» и попросите не выдавать себя.',
    { note: 'Совет: не стреляйте наугад. Проверки и «перемешать» экономят жизни настоящих. Если паразитов больше половины — лучше проверять, а не палить.' },
  ],
  build(opts = {}) {
    const { mono } = opts;
    const pages = [];
    const chars = [];
    for (let i = 0; i < 12; i++) chars.push({ draw: (gg, x, y, w, h) => characterCard(gg, x, y, w, h, TEMPLATES[i], mono) });
    for (let p = 0; p < 2; p++) {
      const pg = newPage(`rickall-chars-${p + 1}`, `Персонажи ${p + 1}/2`, { mono });
      const g = pg.g;
      pageTitle(g, 'Персонажи', `12 карт · лист ${p + 1} из 2`);
      cardSheet(g, chars.slice(p * 6, p * 6 + 6), { x: 0.4, y: 1.45, w: 18.2, h: 18.4, cols: 3, rows: 2, gap: 0.22 });
      cutHint(g, 0.4, 26.3, 'Вырежьте по пунктиру. Под каждую карту кладётся карта личности.');
      pages.push(pg);
    }

    const actions = [];
    for (const a of ACTIONS) for (let i = 0; i < a.n; i++) actions.push(a);
    for (let p = 0; p < 3; p++) {
      const pg = newPage(`rickall-actions-${p + 1}`, `Действия ${p + 1}/3`, { mono });
      const g = pg.g;
      pageTitle(g, 'Карты действий', `24 карты · лист ${p + 1} из 3`);
      const slice = actions.slice(p * 9, p * 9 + 9).map((a) => ({ draw: (gg, x, y, w, h) => actionCard(gg, x, y, w, h, a, mono) }));
      cardSheet(g, slice, { x: 0.35, y: 1.4, w: 18.3, h: 24.6, cols: 3, rows: 3, gap: 0.18 });
      cutHint(g, 0.4, 26.35, 'Вырежьте по пунктиру. Колода действий перемешивается.');
      pages.push(pg);
    }

    const ip = newPage('rickall-identities', 'Личности', { mono });
    const ig = ip.g;
    pageTitle(ig, 'Карты личностей', '24 карты · держите лицом вниз');
    const ids = [];
    for (let i = 0; i < 24; i++) {
      const parasite = i % 2 === 1;
      ids.push({ draw: (gg, x, y, w, h) => identityCard(gg, x, y, w, h, parasite, mono) });
    }
    // маленькие карточки 4.4 × 2.8: 4 в ряд, 6 рядов
    let idx = 0;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 0.55 + c * 4.6, y = 1.5 + r * 4.0;
        cutRect(ig, x, y, 4.4, 3.6, { dash: [0.12, 0.1] });
        ids[idx].draw(ig, x, y, 4.4, 3.6);
        idx++;
      }
    }
    cutHint(ig, 0.5, 26.4);
    pages.push(ip);
    return pages;
  },
};

export default game;
