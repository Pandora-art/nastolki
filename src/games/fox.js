// Лиса и гуси: перекрёстное поле 7×7, 1 лиса и 17 гусей.
import { FIELD_W, newPage, pageTitle, circleParts, cutHint } from '../components.js';

function foxFace(g, cx, cy, r, mono) {
  const fur = mono ? '#fff' : '#c2542f';
  g.circle(cx, cy, r, { fill: fur, stroke: '#111', w: 0.03 });
  // уши
  g.path([{ x: cx - r * 0.7, y: cy - r * 0.5 }, { x: cx - r * 0.85, y: cy - r * 1.1 }, { x: cx - r * 0.25, y: cy - r * 0.8 }], { fill: fur, stroke: '#111', w: 0.02, closed: true });
  g.path([{ x: cx + r * 0.7, y: cy - r * 0.5 }, { x: cx + r * 0.85, y: cy - r * 1.1 }, { x: cx + r * 0.25, y: cy - r * 0.8 }], { fill: fur, stroke: '#111', w: 0.02, closed: true });
  g.ellipse(cx, cy + r * 0.25, r * 0.5, r * 0.35, { fill: mono ? '#fff' : '#f6e7d6', stroke: '#111', w: 0.02 });
  g.circle(cx - r * 0.28, cy - r * 0.15, r * 0.09, { fill: '#111' });
  g.circle(cx + r * 0.28, cy - r * 0.15, r * 0.09, { fill: '#111' });
  g.path([{ x: cx - r * 0.1, y: cy + r * 0.3 }, { x: cx + r * 0.1, y: cy + r * 0.3 }, { x: cx, y: cy + r * 0.42 }], { fill: '#111', closed: true });
}

function goose(g, cx, cy, r, mono) {
  g.circle(cx, cy, r, { fill: mono ? '#fff' : '#f7efdc', stroke: '#111', w: 0.03 });
  g.path([{ x: cx - r * 0.55, y: cy + r * 0.1 }, { x: cx, y: cy - r * 0.5 }, { x: cx + r * 0.55, y: cy + r * 0.1 }], { stroke: '#111', w: 0.03, closed: false });
  g.circle(cx, cy - r * 0.15, r * 0.08, { fill: '#111' });
}

const game = {
  id: 'fox', name: 'Лиса и гуси', subtitle: 'Один против семнадцати: перехитрите лису',
  theme: 'classic', category: 'logic', group: 'classic',
  players: '2 игрока', age: '6+', minutes: '10–20 мин',
  summary: 'Перекрёстное поле, 17 гусей и одна лиса: гуси запирают, лиса ест.',
  tags: ['лиса', 'гуси', 'логика', 'для двоих'],
  coverIcon: 'pine', coverIcons: ['eye', 'pine', 'star'], coverLabels: ['лиса', 'гуси', 'поле'],
  parts: ['Поле 33 клетки — 1 лист', 'Лиса и 17 гусей — 1 лист', 'Правила — 1 лист'],
  shortRules: [
    'Гуси ходят только вниз и в стороны, лиса — в любую сторону.',
    'Лиса ест гуся, перепрыгивая через него на свободную клетку.',
    'Гуси побеждают, если окружили лису и ей некуда ходить.',
    'Лиса побеждает, если съела 12 гусей.',
  ],
  rules: [
    { h: 'Цель' }, 'У гусей — запереть лису так, чтобы у неё не осталось ходов. У лисы — съесть 12 гусей.',
    { h: 'Начало' }, 'Лиса стоит в центре. Гуси занимают верхние ряды и боковые клетки — на схеме на листе с фишками.',
    { h: 'Как ходят' },
    { list: ['Гуси ходят на одну клетку вниз, влево или вправо (не вверх и не по диагонали).', 'Лиса ходит на одну клетку в любую сторону по линиям.', 'Лиса ест гуся, перепрыгивая через него на свободную клетку за ним — в любом направлении.', 'Гуси не могут есть лису и не могут прыгать.'] },
    { h: 'Победа' }, 'Гуси выигрывают, если лиса не может сделать ход. Лиса выигрывает, если съела 12 гусей.',
    { note: 'Гусям нельзя ходить назад — это главное правило. Держите строй: не оставляйте лису с пустыми клетками для прыжка.' },
  ],
  build(opts = {}) {
    const mono = !!opts.mono;
    const pages = [];
    const bp = newPage('fox-board', 'Поле', { mono });
    const g = bp.g;
    const top = pageTitle(g, 'Поле', '33 клетки · лиса в центре');
    const cell = 2.2;
    const x0 = (FIELD_W - 7 * cell) / 2, y0 = top + 0.45;
    const isCross = (i, j) => (i >= 2 && i <= 4) || (j >= 2 && j <= 4);
    g.rect(x0 - 0.3, y0 - 0.3, 7 * cell + 0.6, 7 * cell + 0.6, { fill: mono ? '#ffffff' : '#3a4a3a', stroke: '#111', w: mono ? 0.06 : 0.03, r: 0.08 });
    for (let j = 0; j < 7; j++) {
      for (let i = 0; i < 7; i++) {
        if (!isCross(i, j)) continue;
        g.rect(x0 + i * cell, y0 + j * cell, cell, cell, { fill: mono ? '#fff' : (i + j) % 2 ? '#e9dfc8' : '#f7f1e2', stroke: '#111', w: 0.02 });
        g.circle(x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell, cell * 0.07, { fill: '#8a8069' });
      }
    }
    g.text('Лиса начинает в центре. Гуси идут только вниз и в стороны.', 0.5, y0 + 7 * cell + 0.55, { size: 0.27 });
    pages.push(bp);

    const tp = newPage('fox-pieces', 'Фигуры', { mono });
    const tg = tp.g;
    pageTitle(tg, 'Фигуры', '1 лиса и 17 гусей');
    tg.text('ЛИСА', 0.4, 1.8, { size: 0.26, bold: true, color: '#666' });
    circleParts(tg, [{ r: 1.15, draw: (gg, cx, cy, r) => foxFace(gg, cx, cy, r, mono) }], { x: 0.5, y: 1.95, w: 18, maxR: 1.15 });
    tg.text('ГУСИ (17)', 0.4, 4.4, { size: 0.26, bold: true, color: '#666' });
    const geese = [];
    for (let i = 0; i < 17; i++) geese.push({ r: 0.8, draw: (gg, cx, cy, r) => goose(gg, cx, cy, r, mono) });
    circleParts(tg, geese, { x: 0.5, y: 4.55, w: 18, gap: 0.22, maxR: 0.8 });
    tg.text('Начальная расстановка: лиса — в центре, гуси — на верхних и боковых клетках.', 0.4, 12.2, { size: 0.27 });
    tg.text('На схеме ниже отмечено, где стоят гуси.', 0.4, 12.6, { size: 0.27 });
    // схема
    const cell2 = 0.85, bx = 5.6, by = 13.1;
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) {
      if (!isCross(i, j)) continue;
      const cx = bx + i * cell2, cy = by + j * cell2;
      const start = j <= 1 || (j === 2) || (j === 3 && (i === 2 || i === 4)) || (j === 4 && (i === 2 || i === 4));
      tg.rect(cx, cy, cell2, cell2, { fill: start && !mono ? '#e9dfc8' : '#fff', stroke: '#111', w: 0.012 });
      if (i === 3 && j === 3) foxFace(tg, cx + cell2 / 2, cy + cell2 / 2, cell2 * 0.34, mono);
      else if (start) goose(tg, cx + cell2 / 2, cy + cell2 / 2, cell2 * 0.36, mono);
    }
    cutHint(tg, 0.4, 20.5);
    pages.push(tp);
    return pages;
  },
};

export default game;
