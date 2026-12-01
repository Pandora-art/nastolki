#!/usr/bin/env node
// Сборка PDF одной игры для проверки:
//   node tools/render-game.mjs chess [--mono] [--no-rules] [--out=.cache/out]
// Кладёт <id>-a4.pdf, <id>-thermal.pdf и PNG страниц рядом.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, parseArgs, runMain, log } from './pack-common.mjs';
import { buildGame, pdfMeta, getGame } from '../src/registry.js';
import { makeA4, makeThermal, pageProblems } from '../src/render/pdf.js';

await runMain(async () => {
  const args = parseArgs();
  const id = args._[0];
  if (!id || !getGame(id)) throw new Error(`Укажите игру: ${id || '(нет)'}\nЕсть: см. src/registry.js`);
  const outDir = path.resolve(ROOT, args.out || '.cache/out');
  fs.mkdirSync(outDir, { recursive: true });
  const base = path.join(outDir, args.mono ? `${id}-mono` : id);

  const opts = { mono: !!args.mono, rules: !args['no-rules'] };
  const { game, pages } = buildGame(id, opts);
  const meta = pdfMeta(game, opts);

  let problems = 0;
  pages.forEach((pg) => {
    const list = pageProblems(pg);
    if (list.length) {
      problems += list.length;
      console.log(`  ⚠ ${pg.id}: ${list.join('; ')}`);
    }
  });

  const a4 = await makeA4(pages, meta);
  fs.writeFileSync(`${base}-a4.pdf`, Buffer.from(a4));
  const th = await makeThermal(pages, meta);
  fs.writeFileSync(`${base}-thermal.pdf`, Buffer.from(th));
  log.ok(`${game.name}: ${pages.length} страниц, A4 ${(a4.length / 1024).toFixed(0)} КБ, лента ${(th.length / 1024).toFixed(0)} КБ${problems ? `, проблем: ${problems}` : ''}`);

  execFileSync('python3', [path.join(ROOT, 'tools/pdf2png.py'), `${base}-a4.pdf`, `${base}-page`, '110'], { stdio: 'inherit' });
  execFileSync('python3', [path.join(ROOT, 'tools/pdf2png.py'), `${base}-thermal.pdf`, `${base}-thermal`, '90'], { stdio: 'inherit' });
});
