#!/usr/bin/env node
// Проверка всех игр: страницы, выход за поля, размеры.
import { GAMES, buildGame } from '../src/registry.js';
import { pageProblems } from '../src/render/pdf.js';
import { runMain, log } from './pack-common.mjs';

await runMain(async () => {
  let bad = 0;
  for (const game of GAMES) {
    let pages = [];
    try {
      pages = buildGame(game.id, {}).pages;
    } catch (e) {
      console.log(`✖ ${game.id}: ${e.message}`);
      bad++;
      continue;
    }
    let issues = 0;
    for (const pg of pages) {
      const list = pageProblems(pg);
      if (list.length) {
        issues += list.length;
        console.log(`  ⚠ ${game.id}/${pg.id}: ${list.slice(0, 3).join('; ')}`);
      }
      if (pg.g.stats.minText < 0.2) console.log(`  ⚠ ${game.id}/${pg.id}: мелкий текст ${pg.g.stats.minText}`);
    }
    console.log(`${issues ? '⚠' : '✔'} ${game.id.padEnd(12)} ${String(pages.length).padStart(2)} стр. ${pages.map((p) => p.label).join(' · ')}`);
    if (issues) bad++;
  }
  console.log(bad ? `\nПроблемы: ${bad}` : '\nВсе игры собираются без ошибок');
});
