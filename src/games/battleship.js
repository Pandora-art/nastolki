// Морской бой: два поля 10×10 — своё и противника.
import { FIELD_W, newPage, pageTitle, cutHint } from '../components.js';

const LETTERS = 'АБВГДЕЖЗИК';

function grid(g, x, y, cell, { mine, mono }) {
  const n = 10;
  g.rect(x - 0.38, y - 0.38, n * cell + 0.76, n * cell + 0.76, { fill: mono ? '#fff' : '#2c3a44', stroke: '#111', w: mono ? 0.05 : 0.03, r: 0.06 });
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    g.rect(x + i * cell, y + j * cell, cell, cell, { fill: mono || (i + j) % 2 ? '#ffffff' : '#eef4f6', stroke: mono ? '#111' : '#8fa3ad', w: mono ? 0.02 : 0.012 });
  }
  for (let i = 0; i < n; i++) {
    g.text(LETTERS[i], x + (i + 0.5) * cell, y - 0.14, { size: 0.24, anchor: 'middle', bold: true, color: mono ? '#111' : '#dfe9ee' });
    g.text(LETTERS[i], x + (i + 0.5) * cell, y + n * cell + 0.32, { size: 0.22, anchor: 'middle', color: '#555' });
  }
  for (let j = 0; j < n; j++) {
    g.text(String(j + 1), x - 0.2, y + (j + 0.5) * cell + 0.08, { size: 0.22, anchor: 'middle', bold: true, color: mono ? '#111' : '#dfe9ee' });
    g.text(String(j + 1), x + n * cell + 0.2, y + (j + 0.5) * cell + 0.08, { size: 0.2, anchor: 'middle', color: '#555' });
  }
  g.rect(x, y, n * cell, n * cell, { stroke: '#111', w: 0.03 });
  if (!mine) {
    g.text('противник', x + n * cell / 2, y + n * cell + 0.75, { size: 0.26, anchor: 'middle', color: '#777' });
  }
}

const game = {
  id: 'battleship', name: 'Морской бой', subtitle: 'Классика на бумаге: два поля и десять кораблей',
  theme: 'classic', category: 'sea', group: 'classic',
  players: '2 игрока', age: '7+', minutes: '15–30 мин',
  summary: 'Два поля 10×10, флот из 10 кораблей и правила — распечатайте по два экземпляра.',
  tags: ['морской бой', 'для двоих', 'классика', 'бумага'],
  coverIcon: 'ship', coverIcons: ['ship', 'compass', 'star'], coverLabels: ['флот', 'поле', 'победа'],
  parts: ['Поле «мой флот» — 1 лист', 'Поле «противник» — 1 лист', 'Правила — 1 лист'],
  shortRules: [
    'Расставьте 10 кораблей на своём поле: 1×4, 2×3, 3×2, 4×1.',
    'Называйте клетку сопернику, например «Б-5».',
    'Попал — ходишь ещё раз. Мимо — ход переходит.',
    'Потопите весь флот противника первым.',
  ],
  rules: [
    { h: 'Цель' }, 'Первым потопить все 10 кораблей противника.',
    { h: 'Подготовка' }, 'Каждый берёт лист «Мой флот» и расставляет корабли: один четырёхпалубный, два трёхпалубных, три двухпалубных и четыре однопалубных. Корабли не касаются друг друга даже углами.',
    { h: 'Ход игры' },
    { list: ['Игроки по очереди называют клетку: буква и число, например «В-7».', 'Если на клетке корабль — «попал». При попадании игрок ходит ещё раз.', 'Если клетка пустая — «мимо», ход переходит сопернику.', 'Попадания отмечайте крестиком, промахи — точкой на поле «Противник».'] },
    { h: 'Потопление' }, 'Когда все палубы корабля отмечены, он потоплен: обведите его контур и скажите «убит». После этого можно ходить дальше.',
    { h: 'Победа' }, 'Побеждает тот, кто первым потопил весь флот. Если играете на очки — считайте попадания.',
    { note: 'Печатайте листы по два экземпляра: каждому игроку нужны и «Мой флот», и «Противник».' },
  ],
  build(opts = {}) {
    const mono = !!opts.mono;
    const pages = [];
    const cell = 1.72;
    const x = (FIELD_W - 10 * cell) / 2 + 0.15;

    const mine = newPage('battleship-mine', 'Мой флот', { mono });
    const g = mine.g;
    const t1 = pageTitle(g, 'Мой флот', 'Расставьте корабли и отмечайте попадания');
    grid(g, x, t1 + 0.55, cell, { mine: true, mono });
    // флот
    let yy = t1 + 0.55 + 10 * cell + 1.0;
    g.text('ФЛОТ', 0.5, yy, { size: 0.26, bold: true, color: '#666' });
    yy += 0.4;
    const fleet = [[4, 1], [3, 2], [2, 3], [1, 4]];
    fleet.forEach(([len, count]) => {
      for (let k = 0; k < count; k++) {
        g.rect(0.6 + k * 0.45, yy, len * 0.4, 0.4, { fill: mono ? '#fff' : '#dfe9ee', stroke: '#111', w: 0.02 });
      }
      g.text(`${len}-палубный × ${count}`, 3.6, yy + 0.32, { size: 0.26 });
      yy += 0.55;
    });
    pages.push(mine);

    const enemy = newPage('battleship-enemy', 'Противник', { mono });
    const g2 = enemy.g;
    const t2 = pageTitle(g2, 'Поле противника', 'Отмечайте попадания и промахи');
    grid(g2, x, t2 + 0.55, cell, { mine: false, mono });
    g2.text('Крестик — попал. Точка — мимо. Обведите потопленный корабль.', 0.5, t2 + 0.55 + 10 * cell + 1.3, { size: 0.27 });
    g2.text('Печатайте этот лист дважды — по одному каждому игроку.', 0.5, t2 + 0.55 + 10 * cell + 1.7, { size: 0.26, color: '#666' });
    pages.push(enemy);
    return pages;
  },
};

export default game;
