#!/usr/bin/env node
// Автотесты «Настолок»: каждая игра собирается в цвете и в ч/б, страницы не вылезают за поле,
// PDF получаются нужного размера (А4 и лента ровно 210 мм).
//
//   node tests/run.mjs [--only=chess] [--verbose]

import { GAMES, buildGame, getGame } from '../src/registry.js';
import { pageProblems, makeA4, makeThermal, A4_PT, THERMAL_W_CM } from '../src/render/pdf.js';
import { PT_PER_CM } from '../src/render/pdf-writer.js';
import { runMain, parseArgs, log } from '../tools/pack-common.mjs';

const args = parseArgs();
const only = args.only ? String(args.only).split(',') : null;

/** Грубая проверка PDF: заголовок, число страниц, размеры. */
function pdfInfo(bytes) {
  const text = Buffer.from(bytes).toString('latin1');
  const pages = (text.match(/\/Type \/Page[^s]/g) || []).length;
  const boxes = [...text.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map((m) => [Number(m[1]), Number(m[2])]);
  return { ok: text.startsWith('%PDF-1.4'), pages, boxes };
}

let failures = 0;
let checks = 0;
const fail = (msg) => { failures++; console.log(`  ✖ ${msg}`); };

await runMain(async () => {
  const ids = new Set();
  for (const g of GAMES) {
    if (ids.has(g.id)) fail(`повторяющийся id: ${g.id}`);
    ids.add(g.id);
    if (only && !only.some((x) => g.id.includes(x))) continue;
  }

  for (const game of GAMES) {
    if (only && !only.some((x) => game.id.includes(x))) continue;
    for (const opts of [{ mono: false }, { mono: true }]) {
      const tag = `${game.id}${opts.mono ? ' [ч/б]' : ''}`;
      let pages;
      try {
        pages = buildGame(game.id, opts).pages;
      } catch (e) {
        fail(`${tag}: сборка упала — ${e.message}`);
        continue;
      }
      checks++;
      if (!pages.length) fail(`${tag}: нет страниц`);
      const kinds = pages.map((p) => p.kind);
      if (!kinds.includes('cover')) fail(`${tag}: нет обложки`);
      if (!kinds.includes('rules')) fail(`${tag}: нет правил`);
      if (pages.length < 3) fail(`${tag}: подозрительно мало страниц (${pages.length})`);
      for (const pg of pages) {
        const probs = pageProblems(pg);
        if (probs.length) fail(`${tag}/${pg.id}: ${probs.slice(0, 3).join('; ')}`);
        if (pg.g.stats.texts === 0 && pg.kind !== 'rules') fail(`${tag}/${pg.id}: нет ни одной подписи`);
        if (pg.g.stats.minText < 0.2) console.log(`  ⚠ ${tag}/${pg.id}: мелкий текст ${pg.g.stats.minText} см`);
      }
      // PDF
      let a4, th;
      try {
        a4 = await makeA4(pages, { title: game.name });
        th = await makeThermal(pages, { title: game.name });
      } catch (e) {
        fail(`${tag}: PDF не собрался — ${e.message}`);
        continue;
      }
      const A = pdfInfo(a4);
      const T = pdfInfo(th);
      checks += 2;
      if (!A.ok || A.pages !== pages.length) fail(`${tag}: A4 PDF — ${A.pages} стр. вместо ${pages.length}`);
      for (const [w, h] of A.boxes) {
        if (Math.abs(w - A4_PT.w) > 0.5 || Math.abs(h - A4_PT.h) > 0.5) fail(`${tag}: лист не A4 (${w}×${h} pt)`);
      }
      if (!T.ok) fail(`${tag}: термо-PDF повреждён`);
      for (const [w, h] of T.boxes) {
        if (Math.abs(w - THERMAL_W_CM * PT_PER_CM) > 0.6) fail(`${tag}: ширина ленты ${w} pt вместо 210 мм`);
        if (h > 300 * PT_PER_CM + 1) fail(`${tag}: лента длиннее 3 м (${(h / PT_PER_CM).toFixed(0)} см)`);
      }
    }
  }

  // «Только правила» — одна страница правил
  for (const id of ['chess', 'rick-portal']) {
    if (!getGame(id)) continue;
    const pages = buildGame(id, { cover: false }).pages.filter((p) => p.kind === 'rules');
    checks++;
    if (pages.length !== 1) fail(`${id}: страниц правил ${pages.length}`);
  }

  if (failures) {
    console.log(`\n✖ Проверок: ${checks}, ошибок: ${failures}`);
    process.exit(1);
  }
  console.log(`\n✔ Все проверки пройдены (${checks}), игр: ${GAMES.length}`);
});
