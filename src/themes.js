// Темы оформления. Одна и та же игра рисуется в цвете (А4) или в чёрно-белом режиме
// (термопринтер и экономная печать): там, где в цвете заливка, в mono используется узор.
//
// Термобумага не печатает серый и цвет, поэтому в mono все линии — чёрные, а «цветные» зоны
// различаются узором: точки, штриховка, крестики, сетка.

export const THEMES = {
  classic: {
    id: 'classic',
    name: 'Классика',
    motto: 'Проверенные игры на все времена',
    paper: '#fffdf8',
    ink: '#1e1b17',
    muted: '#6d6357',
    band: '#2f5d50',
    bandInk: '#f7f1e3',
    accent: '#b4552f',
    accent2: '#2f6f8f',
    tones: ['#f4ead6', '#dde8da', '#f0d8c8', '#dbe4ee', '#e9dbee', '#f2e2b8'],
    players: ['#3f7f5a', '#b4552f', '#2f5f8f', '#a8842c'],
    light: '#f7f1e3',
  },
  rick: {
    id: 'rick',
    name: 'Рик и Морти',
    motto: 'Мультивселенная, порталы и немного хаоса',
    paper: '#f7fbf8',
    ink: '#101b14',
    muted: '#4f6157',
    band: '#123a2a',
    bandInk: '#c9ffd9',
    accent: '#39c46a',
    accent2: '#8de8ff',
    tones: ['#d8f5e0', '#bff0cf', '#e6fbef', '#d2eee8', '#e9f7c9', '#cde8ff'],
    players: ['#2fae5b', '#7a5cff', '#f0b429', '#e05a5a'],
    light: '#e8fbef',
  },
  gravity: {
    id: 'gravity',
    name: 'Гравити Фолз',
    motto: 'Тайны, сосны и дневник № 3',
    paper: '#fbf6e8',
    ink: '#1f1a14',
    muted: '#6a5a41',
    band: '#31473a',
    bandInk: '#f6e9c8',
    accent: '#b97a2a',
    accent2: '#7a4b8f',
    tones: ['#efe2c4', '#d9e2cd', '#f3dcc0', '#dfd5e8', '#cfe0d8', '#ead9a8'],
    players: ['#3f6b4a', '#b97a2a', '#6a4b8f', '#2f6f7f'],
    light: '#f6e9c8',
  },
  adventure: {
    id: 'adventure',
    name: 'Время приключений',
    motto: 'Земли Ууу, сладости и ледяные короны',
    paper: '#f7fbfd',
    ink: '#17212b',
    muted: '#53697a',
    band: '#1f5f86',
    bandInk: '#e6f7ff',
    accent: '#f2a6c0',
    accent2: '#8ec96b',
    tones: ['#d8eef8', '#f7dbe6', '#e2f2d6', '#f9edc4', '#e6dcf5', '#d8f2ee'],
    players: ['#3f9fd6', '#e8749e', '#6fae4a', '#f0c04a'],
    light: '#eef8fc',
  },
};

export const getTheme = (id) => THEMES[id] || THEMES.classic;

/** Заливка фишки игрока: в цвете — цвет, в mono — узнаваемый узор. */
export function playerStyle(mono, theme, i) {
  if (!mono) return { fill: theme.players[i % theme.players.length] };
  return [{ fill: '#ffffff' }, { fill: '#000000' }, { pattern: 'dots' }, { pattern: 'hatch' }, { pattern: 'cross' }, { pattern: 'grid' }][i % 6];
}

/** Цвет символа на фишке игрока. */
export function playerInk(mono, theme, i) {
  if (!mono) return i === 1 ? '#ffffff' : '#ffffff';
  return i === 1 ? '#ffffff' : '#000000';
}

/** Названия игроков по номерам — для правил и подписей. */
export const PLAYER_NAMES = ['первый', 'второй', 'третий', 'четвёртый', 'пятый', 'шестой'];

/** Моно-узор для «цветной» зоны. */
export const MONO_PATTERNS = ['dots', 'hatch', 'cross', 'grid'];

export function monoPattern(i) {
  return MONO_PATTERNS[i % MONO_PATTERNS.length];
}
