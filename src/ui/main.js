// «Настолки» — логика интерфейса. Полностью офлайн: все игры и PDF собираются здесь же.

import { GAMES, SECTIONS, CATEGORIES, getGame, listGames, buildGame, pdfMeta } from '../registry.js';
import { pageToSVG } from '../render/svg.js';
import { makeA4, makeThermal } from '../render/pdf.js';
import { Graphics } from '../render/graphics.js';
import { icon } from '../art/icons.js';
import { getTheme } from '../themes.js';

const LS_KEY = 'nastolki.v1';
const VERSION = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '1.0.0';
const ALL_SECTIONS = [{ id: 'all', name: 'Все игры', note: 'Вся коллекция: классика и наборы по мультсериалам' }, ...SECTIONS];

const state = {
  section: 'classic',
  category: 'all',
  query: '',
  gameId: null,
  opts: { mono: false, cover: true, rules: true },
};

let current = null; // { game, pages, opts }
const $ = (sel) => document.querySelector(sel);

const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    if (s.section && ALL_SECTIONS.some((x) => x.id === s.section)) state.section = s.section;
    if (s.opts) state.opts = { ...state.opts, ...s.opts };
    if (s.gameId && getGame(s.gameId)) state.gameId = s.gameId;
  } catch { /* ignore */ }
};
const save = () => {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({ section: state.section, opts: state.opts, gameId: state.gameId }));
  } catch { /* ignore */ }
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
};

// ───────────────────────── картинка карточки ─────────────────────────

function artSVG(game) {
  const theme = getTheme(game.theme);
  const g = new Graphics({ w: 16, h: 9 });
  g.rect(0, 0, 16, 9, { fill: theme.light });
  // мягкие пятна
  g.circle(13.2, 4.5, 3.6, { fill: theme.band });
  g.circle(13.2, 4.5, 3.0, { stroke: theme.bandInk, w: 0.05, dash: [0.5, 0.4] });
  g.circle(2.2, 7.6, 2.0, { fill: theme.tones[1] });
  g.rect(0, 8.55, 16, 0.45, { fill: theme.accent });
  const main = game.coverIcon || (game.coverIcons || ['star'])[0];
  icon(g, main, 11.7, 3.0, 3.0, { color: theme.bandInk, w: 0.1 });
  const others = (game.coverIcons || ['star', 'dice', 'crown']).filter((x) => x !== main).slice(0, 2);
  others.forEach((n, i) => icon(g, n, 1.6 + i * 2.4, 2.4 + i * 0.3, 1.9, { color: theme.band, w: 0.07 }));
  return pageToSVG(g, { background: null });
}

// ───────────────────────── каталог ─────────────────────────

function renderSections() {
  const box = $('#section-switch');
  box.innerHTML = ALL_SECTIONS.map((s) => {
    const count = s.id === 'all' ? GAMES.length : GAMES.filter((g) => g.group === s.id).length;
    return `<button data-id="${s.id}" class="${state.section === s.id ? 'active' : ''}" role="tab">
      <span class="dot"></span>${esc(s.name)}<span style="opacity:.6">${count}</span>
    </button>`;
  }).join('');
  box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    state.section = b.dataset.id;
    save();
    renderSections();
    renderCatalog();
  }));
}

function renderChips() {
  const used = new Set(GAMES.filter((g) => state.section === 'all' || g.group === state.section).map((g) => g.category));
  const list = CATEGORIES.filter((c) => c.id === 'all' || used.has(c.id));
  $('#cat-chips').innerHTML = list.map((c) => `<button data-id="${c.id}" class="${state.category === c.id ? 'active' : ''}">${esc(c.name)}</button>`).join('');
  $('#cat-chips').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    state.category = b.dataset.id;
    renderChips();
    renderCatalog();
  }));
}

function renderCatalog() {
  const sec = ALL_SECTIONS.find((s) => s.id === state.section);
  $('#choose-note').textContent = sec?.note || '';
  const games = listGames({ section: state.section, category: state.category, query: state.query });
  $('#count-badge').textContent = `${games.length} ${plural(games.length, 'игра', 'игры', 'игр')}`;
  const grid = $('#game-grid');
  grid.innerHTML = games.map((g) => {
    const theme = getTheme(g.theme);
    const set = SECTIONS.find((s) => s.id === g.group)?.name || '';
    return `<button class="card" data-id="${g.id}">
      <div class="card-art" style="background:${theme.light}">${artSVG(g)}<span class="card-set">${esc(set)}</span></div>
      <div class="card-body">
        <div class="card-title">${esc(g.name)}</div>
        <div class="card-summary">${esc(g.summary)}</div>
        <div class="card-meta">
          <span class="pill">${esc(g.players)}</span>
          <span class="pill">${esc(g.age)}</span>
          <span class="pill">${esc(g.minutes)}</span>
        </div>
      </div>
    </button>`;
  }).join('');
  $('#grid-empty').hidden = games.length > 0;
  grid.querySelectorAll('.card').forEach((c) => c.addEventListener('click', () => openGame(c.dataset.id)));
}

// ───────────────────────── экран игры ─────────────────────────

function openGame(id) {
  const game = getGame(id);
  if (!game) return;
  state.gameId = id;
  save();
  try { history.replaceState(null, '', `#game/${id}`); } catch { /* file: */ }
  $('#screen-choose').hidden = true;
  $('#screen-game').hidden = false;
  $('#game-name').textContent = game.name;
  $('#game-summary').textContent = game.summary;
  $('#game-badges').innerHTML = [game.players, game.age, game.minutes]
    .filter(Boolean).map((t) => `<span class="pill">${esc(t)}</span>`).join('');
  $('#game-parts').innerHTML = (game.parts || []).map((p) => `<li>${esc(typeof p === 'string' ? p : p.text)}</li>`).join('');
  $('#opt-mono').checked = !!state.opts.mono;
  $('#opt-cover').checked = state.opts.cover !== false;
  $('#opt-rules').checked = state.opts.rules !== false;
  renderGame();
  window.scrollTo(0, 0);
}

function closeGame() {
  state.gameId = null;
  save();
  try { history.replaceState(null, '', location.pathname); } catch { /* file: */ }
  $('#screen-game').hidden = true;
  $('#screen-choose').hidden = false;
  renderCatalog();
}

function renderGame() {
  const game = getGame(state.gameId);
  if (!game) return closeGame();
  const opts = { mono: !!state.opts.mono, cover: state.opts.cover !== false, rules: state.opts.rules !== false };
  const { pages } = buildGame(game.id, opts);
  current = { game, pages, opts };
  $('#pages-count').textContent = `(${pages.length})`;
  $('#a4-sub').textContent = `PDF · ${pages.length} ${plural(pages.length, 'лист', 'листа', 'листов')}`;
  $('#thermal-sub').textContent = 'PDF · рулон 210 мм';
  const meta = pdfMeta(game, opts);
  $('#dl-info').textContent = `${game.name} · A4 и термолента · ${pages.length} ${plural(pages.length, 'страница', 'страницы', 'страниц')}`;

  const grid = $('#pages-grid');
  grid.innerHTML = pages.map((pg, i) => `
    <div class="page-card" data-i="${i}" title="Открыть страницу крупнее">
      <div class="sheet">${pageToSVG(pg.g, { background: '#ffffff' })}</div>
      <div class="cap"><b>${esc(pg.label || 'Страница')}</b><span>${i + 1} / ${pages.length}</span></div>
    </div>`).join('');
  grid.querySelectorAll('.page-card').forEach((el) => el.addEventListener('click', () => openPageModal(Number(el.dataset.i))));

  renderRulesProse(game);
  $('#rules-preview').hidden = true;
  grid.hidden = false;
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === 'pages'));
}

function renderRulesProse(game) {
  const blocks = game.rules || [];
  const html = blocks.map((b) => {
    if (typeof b === 'string') return `<p>${esc(b)}</p>`;
    if (b.h) return `<h4>${esc(b.h)}</h4>`;
    if (b.list) return `<ul>${b.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    if (b.note) return `<p><em>${esc(b.note)}</em></p>`;
    return '';
  }).join('');
  $('#rules-preview').innerHTML = `<div class="prose"><h4 style="margin-top:0">${esc(game.name)}</h4>${html}</div>`;
}

// ───────────────────────── модальные окна ─────────────────────────

function openModal(title, html) {
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = html;
  $('#modal').hidden = false;
}
const closeModal = () => { $('#modal').hidden = true; };

function openPageModal(i) {
  if (!current) return;
  const pg = current.pages[i];
  openModal(`${current.game.name} · ${pg.label || 'страница'}`, `<div class="sheet">${pageToSVG(pg.g, { background: '#ffffff' })}</div>`);
}

function showPrintHelp() {
  openModal('Как печатать', `<div class="prose">
    <h4>Листы А4</h4>
    <p>1. Скачайте PDF «для А4» и откройте в любой программе просмотра PDF.</p>
    <p>2. В окне печати выберите масштаб <b>100 %</b> («фактический размер»). «Подогнать под страницу», «Уместить», «Fit» — выключены.</p>
    <p>3. На первом листе напечатан квадрат 5 × 5 см. Проверьте линейкой: если сторона не 5 см — масштаб неверный.</p>
    <p>4. Вырежьте детали по пунктиру, согните по линиям сгиба. Для прочности наклейте на картон 1–2 мм.</p>
    <h4>Термопринтер (рулон 210 мм)</h4>
    <p>5. Скачайте PDF «для термопринтера». Ширина ленты — ровно 210 мм, поля не нужны: в драйвере или приложении принтера поставьте «без полей» и «фактический размер».</p>
    <p>6. Печать только чёрно-белая. Если есть настройка плотности — средняя или тёмная.</p>
    <p>7. Лента выходит непрерывной: разрежьте её по линиям с ножницами. Клеить ничего не нужно.</p>
    <h4>Советы</h4>
    <p>Печатайте детали на плотной бумаге 160–200 г/м². Карты и фишки лучше заламинировать или наклеить на картон. Кубик склейте по развёртке — клапаны уже нарисованы.</p>
  </div>`);
}

function showAbout() {
  openModal('О программе', `<div class="prose">
    <p><b>Настолки</b> — бесплатная офлайн-программа: готовые настольные игры для печати. Версия ${esc(VERSION)}.</p>
    <p>Выбираете игру — получаете PDF для А4 и отдельный файл-ленту для термопринтера с рулоном 210 мм. Работает без интернета, настройки хранятся только на этом компьютере.</p>
    <p>В коллекции классические игры (шахматы, шашки, нарды, лудо, змейки и лестницы, мельница, лиса и гуси, морской бой, домино, карты, крестики-нолики, мемори) и фанатские наборы по мотивам «Рика и Морти», «Гравити Фолз» и «Времени приключений».</p>
    <p>Тематические наборы нарисованы с нуля по мотивам и не являются официальной продукцией правообладателей. Не для продажи.</p>
    <p>© 2026 Настолки. Свободная программа (лицензия MIT). Шрифты в PDF — контурами.</p>
  </div>`);
}

// ───────────────────────── скачивание ─────────────────────────

let toastTimer = 0;
function toast(msg, ms = 2600) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

async function saveBytes(bytes, name) {
  if (window.nastolki?.saveFile) {
    const r = await window.nastolki.saveFile({ name, bytes, mime: 'application/pdf' });
    if (r?.saved) {
      toast('Сохранено: ' + name);
      return true;
    }
    if (r?.error) toast(r.error, 4200);
    return false;
  }
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('Файл скачан: ' + name);
  return true;
}

async function download(kind) {
  if (!current) return;
  const game = getGame(state.gameId);
  const opts = current.opts;
  const btn = kind === 'thermal' ? $('#btn-thermal') : kind === 'rules' ? $('#btn-rules') : $('#btn-a4');
  const label = btn.querySelector('span')?.textContent || btn.textContent;
  btn.disabled = true;
  const old = btn.querySelector('span')?.textContent;
  if (btn.querySelector('span')) btn.querySelector('span').textContent = 'Готовим…';
  try {
    let pages = buildGame(game.id, opts).pages;
    if (kind === 'rules') pages = buildGame(game.id, { ...opts, cover: false }).pages.filter((p) => p.kind === 'rules');
    const meta = pdfMeta(game, opts);
    const bytes = kind === 'thermal' ? await makeThermal(pages, meta) : await makeA4(pages, meta);
    const suffix = kind === 'thermal' ? 'термолента' : kind === 'rules' ? 'правила' : 'A4';
    await saveBytes(bytes, `Настолки-${game.name}-${suffix}.pdf`);
  } catch (e) {
    console.error(e);
    toast('Не получилось собрать PDF: ' + (e?.message || e), 5000);
  } finally {
    btn.disabled = false;
    if (btn.querySelector('span') && old) btn.querySelector('span').textContent = old;
    else if (!btn.querySelector('span')) btn.textContent = label;
  }
}

// ───────────────────────── события ─────────────────────────

function wire() {
  $('#btn-back').addEventListener('click', closeGame);
  $('#btn-about').addEventListener('click', showAbout);
  $('#btn-print-help').addEventListener('click', showPrintHelp);
  $('#modal-close').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  $('#search').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderCatalog();
  });

  for (const [id, key] of [['#opt-mono', 'mono'], ['#opt-cover', 'cover'], ['#opt-rules', 'rules']]) {
    $(id).addEventListener('change', (e) => {
      state.opts[key] = e.target.checked;
      save();
      renderGame();
    });
  }

  $('#btn-a4').addEventListener('click', () => download('a4'));
  $('#btn-thermal').addEventListener('click', () => download('thermal'));
  $('#btn-rules').addEventListener('click', () => download('rules'));

  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
    const rules = t.dataset.tab === 'rules';
    $('#rules-preview').hidden = !rules;
    $('#pages-grid').hidden = rules;
  }));

  $('#btn-zoom-all').addEventListener('click', () => { if (current?.pages.length) openPageModal(0); });
}

// ───────────────────────── запуск ─────────────────────────

load();
wire();
renderSections();
renderChips();
renderCatalog();
const hashId = /^#game\/(.+)$/.exec(location.hash)?.[1];
if (hashId && getGame(hashId)) openGame(hashId);
else if (state.gameId) openGame(state.gameId);
