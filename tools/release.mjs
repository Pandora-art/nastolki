// Одна команда — все готовые файлы: интерфейс, приложения macOS (Apple Silicon и Intel), Windows и HTML для браузера.
//   node tools/release.mjs                 — всё
//   node tools/release.mjs --skip-mac --skip-win
//
// Результат в папке release/:
//   Настолки.app                      — приложение для Mac с Apple Silicon
//   Настолки-Intel.app                — то же для Mac на Intel
//   Nastolki-macOS-AppleSilicon.dmg   — для установки на Mac
//   Nastolki-macOS-Intel.dmg          — то же для Intel
//   Nastolki-Windows-x64.zip          — для Windows
//   Nastolki-Browser.html             — один файл для любого браузера
//   ЧИТАЙ-МЕНЯ.txt                    — короткая инструкция

import fs from 'node:fs';
import path from 'node:path';
import { ROOT, APP_NAME, YEAR, log, layout, readPkg, fmtSize } from './pack-common.mjs';

const README_TEXT = `НАСТОЛКИ — настольные игры для печати
=====================================

Бесплатная программа. Работает без интернета. Все настройки хранятся только на вашем компьютере.

ЧТО ЭТО
-------
Готовые настольные игры, которые можно распечатать, вырезать и сразу играть.
Для каждой игры — два вида PDF:
  • листы А4 — обычный принтер, 100 % масштаб;
  • лента для термопринтера — рулон шириной 210 мм, чёрно-белая печать.

В коллекции 25 игр:
  Классика (12): шахматы, шашки, нарды, лудо, змейки и лестницы, мельница,
    лиса и гуси, морской бой, домино, игральные карты, крестики-нолики, мемори.
  Рик и Морти (7): «Всмортить всё» — печатная версия официальной карточной игры Total Rickall,
    «Змейки и лестницы: мультивселенная», «Шашки мультивселенной», «Мемори: существа»,
    «Морской бой: мультивселенная», «Домино: портальная лаборатория»,
    «Крестики-нолики: портал и колба».
  Гравити Фолз (3): «Лудо: тайны хижины», «Мемори: лесные тайны», «Крестики-нолики: сосны и звёзды».
  Время приключений (3): «Мельница: Ледяное королевство», «Домино: Королевство сладостей»,
    «Шашки: Ледяное королевство».

ЧТО ВЫБРАТЬ
-----------
Для Mac с Apple Silicon (M1/M2/M3/M4, 2020 года и новее):
    Nastolki-macOS.dmg      (маленькое нативное приложение, ~1 МБ)
Для Windows 10/11 (64-бит):
    Nastolki-Windows-x64.zip
Для Mac на Intel или если не хочется устанавливать:
    Nastolki-Browser.html   (двойной щелчок — откроется в браузере, работает без интернета)

КАК УСТАНОВИТЬ НА MAC
---------------------
1. Откройте файл Nastolki-macOS.dmg двойным щелчком.
2. Перетащите значок «Настолки» в папку «Программы» (Applications).
3. Запускайте как обычную программу. Приложение нативное (Swift + WKWebView), без Electron,
   поэтому запускается сразу и на новых версиях macOS.
4. Если macOS пишет «не удаётся открыть»: щёлкните по «Настолкам» ПРАВОЙ кнопкой мыши → «Открыть».
   Или выполните в «Терминале»:  xattr -cr /Applications/Настолки.app

КАК ЗАПУСТИТЬ НА WINDOWS
------------------------
1. Распакуйте архив ЦЕЛИКОМ в папку (не запускайте из архива).
2. Откройте папку Nastolki и запустите Nastolki.exe.
3. Если появится окно «Система Windows защитила ваш компьютер»: «Подробнее» → «Выполнить в любом случае».

КАК ПОЛЬЗОВАТЬСЯ
----------------
1. Выберите раздел: «Классика», «Рик и Морти», «Гравити Фолз» или «Время приключений».
2. Выберите игру. Слева — состав набора и настройки печати, справа — страницы PDF.
3. Нажмите «Скачать для А4» или «Скачать для термопринтера».
4. Распечатайте, вырежьте детали по пунктиру и играйте. Кубик склеивается из развёртки.

ПЕЧАТЬ НА А4
------------
В окне печати выберите масштаб 100 % («Фактический размер»). «Подогнать под страницу», «Уместить»,
«Fit» — выключены. На первом листе напечатан квадрат 5 × 5 см: проверьте линейкой.
Вырезайте по пунктиру, сгибайте по линиям сгиба. Для прочности наклейте на картон 1–2 мм.

ПЕЧАТЬ НА ТЕРМОПРИНТЕРЕ
-----------------------
Ширина ленты — ровно 210 мм (как А4). В драйвере или приложении принтера: «без полей»,
«фактический размер», чёрно-белая печать. Лента выходит непрерывной — разрезайте по линиям с ножницами.
Если есть настройка плотности — средняя или тёмная.

ЛИЦЕНЗИИ
--------
Программа бесплатная (MIT). Внутри используется Electron (MIT/BSD) и шрифт Roboto (Apache 2.0).
Подробности — в файле THIRD-PARTY-LICENSES.txt рядом.

Игры по мотивам «Рика и Морти», «Гравити Фолз» и «Времени приключений» — фанатские,
нарисованы с нуля, не являются официальной продукцией правообладателей и не предназначены для продажи.

© ${YEAR} ${APP_NAME}
`;

const LICENSES = `«Настолки» — компоненты и лицензии
====================================

Electron (включая Chromium и Node.js)
  Лицензия: MIT (Electron), BSD-3-Clause и другие открытые лицензии (Chromium, Node.js)
  Сайт: https://www.electronjs.org/

Roboto (шрифт; в PDF и SVG буквы встроены контурами)
  Лицензия: Apache License 2.0
  Сайт: https://fonts.google.com/specimen/Roboto
  Файл лицензии: assets/LICENSE-Roboto-OFL.txt

esbuild (только для сборки, в готовую программу не входит)
  Лицензия: MIT

resedit, @electron/asar (только для сборки)
  Лицензия: MIT

Исходный код «Настолок» распространяется по лицензии MIT.
`;

const MIT = `MIT License

Copyright (c) ${YEAR} Настолки

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

export async function release({ mac = true, win = true, quiet = false } = {}) {
  const L = layout();
  fs.mkdirSync(L.release, { recursive: true });
  const t0 = Date.now();
  const done = [];

  log.step('1/5 Интерфейс (один файл)');
  const { build } = await import('./build.mjs');
  await build({ quiet: true });

  log.step('2/5 Иконки');
  const { buildIcons } = await import('./make-icons.mjs');
  buildIcons({ quiet: true });

  if (mac) {
    log.step('3/5 Приложение macOS (нативное, Apple Silicon)');
    const { packageMacNative } = await import('./package-mac-native.mjs');
    const m = await packageMacNative({ dmg: true, quiet: true });
    done.push(`${APP_NAME}.app`, path.basename(m.dmg));
  }

  if (win) {
    log.step('4/5 Приложение Windows');
    const { packageWin } = await import('./package-win.mjs');
    const w = await packageWin({ quiet: true });
    done.push(path.basename(w.zip));
  }

  log.step('5/5 HTML для браузера и инструкции');
  const htmlSrc = L.distHtml;
  if (!fs.existsSync(htmlSrc)) throw new Error('Нет dist/index.html — сборка интерфейса не удалась');
  fs.copyFileSync(htmlSrc, path.join(L.release, 'Nastolki-Browser.html'));
  fs.writeFileSync(path.join(L.release, 'ЧИТАЙ-МЕНЯ.txt'), '\ufeff' + README_TEXT, 'utf8');
  fs.writeFileSync(path.join(L.release, 'THIRD-PARTY-LICENSES.txt'), LICENSES, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'LICENSE'), MIT, 'utf8');
  done.push('Nastolki-Browser.html', 'ЧИТАЙ-МЕНЯ.txt', 'THIRD-PARTY-LICENSES.txt');

  if (!quiet) {
    log.ok(`готово за ${((Date.now() - t0) / 1000).toFixed(0)} с`);
    for (const f of fs.readdirSync(L.release).sort()) {
      const p = path.join(L.release, f);
      const st = fs.statSync(p);
      log.info(`  ${f}${st.isDirectory() ? '/' : ` — ${fmtSize(st.size)}`}`);
    }
  }
  return done;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const argv = process.argv.slice(2);
  release({ mac: !argv.includes('--skip-mac'), win: !argv.includes('--skip-win') }).catch((e) => {
    log.err(e.stack || e.message);
    process.exit(1);
  });
}
