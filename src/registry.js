// Реестр игр: каталог, разделы, категории и сборка страниц (обложка → игра → правила).

import chess from './games/chess.js';
import checkers from './games/checkers.js';
import backgammon from './games/backgammon.js';
import ludo from './games/ludo.js';
import snakes from './games/snakes.js';
import mills from './games/mills.js';
import fox from './games/fox.js';
import battleship from './games/battleship.js';
import domino from './games/domino.js';
import cards from './games/cards.js';
import tictactoe from './games/tictactoe.js';
import memory from './games/memory.js';
import themed from './games/themed.js';
import totalRickall from './games/total-rickall.js';
import { coverPage, rulesPage } from './components.js';
import { getTheme } from './themes.js';

export const GAMES = [chess, checkers, backgammon, ludo, snakes, mills, fox, battleship, domino, cards, tictactoe, memory, ...themed, totalRickall];

export const SECTIONS = [
  { id: 'classic', name: 'Классика', note: 'Проверенные игры, в которые играют все' },
  { id: 'rick', name: 'Рик и Морти', note: 'Порталы, мультивселенная и немного хаоса' },
  { id: 'gravity', name: 'Гравити Фолз', note: 'Тайны, сосны и дневник № 3' },
  { id: 'adventure', name: 'Время приключений', note: 'Земли Ууу, сладости и ледяные короны' },
];

export const CATEGORIES = [
  { id: 'all', name: 'Все игры' },
  { id: 'track', name: 'Ходилки' },
  { id: 'chess', name: 'Шахматы и шашки' },
  { id: 'cards', name: 'Карточные' },
  { id: 'logic', name: 'Логические' },
  { id: 'domino', name: 'Домино' },
  { id: 'sea', name: 'Морской бой' },
];

export function getGame(id) {
  return GAMES.find((g) => g.id === id) || null;
}

export function listGames({ section, category, query } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return GAMES.filter((g) => {
    if (section && section !== 'all' && g.group !== section) return false;
    if (category && category !== 'all' && g.category !== category) return false;
    if (!q) return true;
    const hay = [g.name, g.summary, g.subtitle, ...(g.tags || []), ...(g.parts || []), getTheme(g.theme).name].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

export const DEFAULT_OPTIONS = {
  mono: false,
  cover: true,
  rules: true,
};

/** Страницы игры в порядке печати. */
export function buildGame(id, opts = {}) {
  const game = getGame(id);
  if (!game) throw new Error(`Нет такой игры: ${id}`);
  const o = { ...DEFAULT_OPTIONS, ...opts };
  const pages = [];
  if (o.cover) pages.push(coverPage(game, o));
  const own = game.build(o) || [];
  pages.push(...own);
  if (o.rules) pages.push(rulesPage(game, o));
  const theme = getTheme(game.theme);
  for (const pg of pages) {
    pg.accent = theme.band;
    pg.accent2 = theme.accent;
  }
  return { game, pages, opts: o };
}

/** Метаданные для PDF. */
export function pdfMeta(game, opts = {}) {
  const set = SECTIONS.find((s) => s.id === game.group)?.name || 'Классика';
  return {
    title: `${game.name} — печатная настольная игра`,
    subtitle: `Набор «${set}» · ${game.players} · ${game.age} · ${game.minutes}`,
    brand: 'Настолки',
    subject: game.summary,
    partsLine: (game.parts || []).slice(0, 2).join(' · '),
    thermalNote: opts.mono ? 'Термопринтер · рулон 210 мм · без полей · чёрно-белая' : 'Лента для термопринтера · рулон 210 мм',
  };
}

export { getTheme };
