import { icon, logoSvg } from '../icons.js';
import { PRODUCTS } from '../../data/products.js';
import { CATEGORIES } from '../../data/categories.js';
import { state, isOpen, kitchenOpen, passes, sortFn, SORTS, PRICE_BANDS, activeFilterCount, resetFilters } from '../core.js';
import { cardHtml, refreshControls } from '../ui/card.js';
import { on, $, $$ } from '../ui/bus.js';
import { openSheet } from '../ui/sheet.js';

let view;
const FLAGS = [['hit', 'Хит'], ['new', 'Новинка'], ['sale', 'Акция'], ['spicy', 'Острое'], ['now', 'Доступно сейчас']];

function statusHtml() {
  if (!isOpen()) return `<div class="status closed"><i></i>Закрыто · откроемся в 12:00, предзаказ на завтра</div>`;
  return `<div class="status"><i></i>Доставляем сегодня до 22:00 · ${kitchenOpen() ? 'кухня до 21:40' : 'кухня закрыта'}</div>`;
}
function banners() {
  const slot = (key, title, text, btn) => `<div class="banner" data-slot="${key}"><img src="assets/img/banners/${key}.webp" alt=""><div class="banner__scrim"></div><div class="banner__t"><h3>${title}</h3><p>${text}</p>${btn}</div></div>`;
  return `<div class="banners" id="banners">
    ${slot('new', 'Новинки и акции', 'Свежие поступления и скидки недели', '<button class="btn primary" data-act="goto" data-id="new">Смотреть</button>')}
    ${slot('kitchen', 'Кухня', 'Блинчики, омлеты, уха · готовим до 21:40', '<button class="btn primary" data-act="goto" data-id="kitchen">Выбрать блюдо</button>')}
    ${slot('delivery', 'Доставка по Пхукету', 'Ежедневно 12:00–22:00 · от 3 000 ฿ бесплатно', '<button class="btn primary" data-act="push" data-view="delivery">Условия</button>')}
  </div><div class="bnav"><button class="bbtn" data-act="bgo" data-d="-1" aria-label="Предыдущий баннер">${icon('back', 'sm')}</button><div class="dots" id="bdots"><button class="on" data-act="bgo" data-i="0" aria-label="Баннер 1"></button><button data-act="bgo" data-i="1" aria-label="Баннер 2"></button><button data-act="bgo" data-i="2" aria-label="Баннер 3"></button></div><button class="bbtn" data-act="bgo" data-d="1" aria-label="Следующий баннер">${icon('chevr', 'sm')}</button></div>`;
}
function listData() {
  const fn = sortFn();
  const out = [];
  const shelf = PRODUCTS.filter(p => (p.new || p.sale) && passes(p)).sort(fn);
  if (shelf.length) out.push({ cat: CATEGORIES[0], items: shelf, shelf: true });
  for (const c of CATEGORIES.filter(c => !c.virtual)) {
    const items = PRODUCTS.filter(p => p.cat === c.id && passes(p)).sort(fn);
    if (items.length) out.push({ cat: c, items });
  }
  return out;
}
function chipsHtml(data) {
  return data.map((d, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-act="goto" data-id="${d.cat.id}" data-chip="${d.cat.id}">${d.cat.short}</button>`).join('');
}
const catboxHtml = data => `<div class="catbox"><div class="catbox__h">Разделы</div><div class="cats" id="chips">${chipsHtml(data)}</div></div>`;
function controlsHtml(data) {
  const n = activeFilterCount(), sl = SORTS.find(x => x.id === state.sort).label;
  const f = state.filters;
  const act = FLAGS.filter(([k]) => f[k]).map(([k, l]) => `<button class="chip sm soft" data-act="unflag" data-k="${k}">${l}<span class="x">${icon('close', 'sm')}</span></button>`).join('')
    + (f.price !== 'all' ? `<button class="chip sm soft" data-act="unflag" data-k="price">${PRICE_BANDS[f.price][2]}<span class="x">${icon('close', 'sm')}</span></button>` : '');
  const first = data.length ? data[0].cat.short : '';
  return `<div class="controls"><button class="chip cur" data-act="totop" aria-label="К разделам"><span id="curname">${first}</span>${icon('chevd', 'sm')}</button><button class="chip" data-act="sort">${icon('sort', 'sm')}${sl}</button><button class="chip ${n ? 'on' : ''}" data-act="filters">${icon('filter', 'sm')}Фильтры${n ? ` · ${n}` : ''}</button></div>`
    + (n ? `<div class="activef">${act}<button class="reset" data-act="resetf">Сбросить всё</button></div>` : '');
}
function sectionsHtml(data) {
  if (!data.length) return `<div class="empty">${icon('filter')}<h3>Ничего не нашлось</h3><p>Попробуйте убрать часть фильтров</p><button class="btn primary" data-act="resetf">Сбросить фильтры</button></div>`;
  return data.map(d => {
    const note = d.cat.kitchen ? `<div class="sect__note">${icon('clock', 'sm')}${kitchenOpen() ? 'Кухня работает до 21:40' : 'Кухня закрыта · откроется завтра в 12:00'}</div>` : '';
    const body = d.shelf ? `<div class="shelf">${d.items.map(cardHtml).join('')}</div>` : `<div class="grid">${d.items.map(cardHtml).join('')}</div>`;
    return `<section class="sect" id="sec-${d.cat.id}" data-sec="${d.cat.id}"><div class="sect__h"><h2 class="h2">${d.cat.name}</h2><small>${d.items.length}</small></div>${note}${body}</section>`;
  }).join('');
}
export function renderMenu() {
  const keep = view ? view.scrollTop : 0;
  const data = listData();
  const total = data.filter(d => !d.shelf).reduce((s, d) => s + d.items.length, 0);
  view.innerHTML = `
    <div class="top"><div><div class="logo">${logoSvg}<span>SEA<b>SNACK</b></span></div>${statusHtml()}</div>
      <button class="iconbtn" data-act="tab" data-tab="search" aria-label="Поиск">${icon('search')}</button></div>
    ${banners()}
    <div id="catbox">${catboxHtml(data)}</div>
    <div class="sticky" id="sticky">${controlsHtml(data)}${activeFilterCount() ? `<div class="found">Найдено: ${total}</div>` : ''}</div>
    <div id="sects">${sectionsHtml(data)}</div>
    <div class="foot">SEASNACK</div>`;
  view.scrollTop = keep;
  bindScroll();
}
let spyBound = false;
function bindScroll() {
  const b = $('#banners', view);
  if (b) b.onscroll = () => { const i = Math.round(b.scrollLeft / (b.firstElementChild.offsetWidth + 16)); $$('#bdots button', view).forEach((d, k) => d.classList.toggle('on', k === i)); };
  if (!spyBound) { view.addEventListener('scroll', spy, { passive: true }); spyBound = true; }
  spy();
}
function spy() {
  const sec = $$('[data-sec]', view); if (!sec.length) return;
  const st = $('#sticky', view); const off = (st ? st.offsetHeight : 60) + 24;
  let cur = sec[0].dataset.sec;
  const vt = view.getBoundingClientRect().top;
  for (const s of sec) if (s.getBoundingClientRect().top - vt <= off) cur = s.dataset.sec;
  $$('[data-chip]', view).forEach(c => c.classList.toggle('on', c.dataset.chip === cur));
  const cn = $('#curname', view), c = CATEGORIES.find(x => x.id === cur); if (cn && c) cn.textContent = c.short;
}
export function scrollToSection(id) {
  const el = $('#sec-' + id, view); if (!el) return;
  const st = $('#sticky', view);
  view.scrollTo({ top: el.offsetTop - (st ? st.offsetHeight : 60) + 4, behavior: 'smooth' });
}
function relist() { // обновить только разделы, контролы и список, не трогая шапку/баннеры
  const data = listData();
  const total = data.filter(d => !d.shelf).reduce((n, d) => n + d.items.length, 0);
  $('#catbox', view).innerHTML = catboxHtml(data);
  $('#sticky', view).innerHTML = `${controlsHtml(data)}${activeFilterCount() ? `<div class="found">Найдено: ${total}</div>` : ''}`;
  $('#sects', view).innerHTML = sectionsHtml(data);
  spy();
}
export function initMenu(el) {
  view = el;
  on('goto', b => scrollToSection(b.dataset.id));
  on('bgo', el => {
    const b = $('#banners', view), w = b.firstElementChild.offsetWidth + 16, n = b.children.length;
    const cur = Math.round(b.scrollLeft / w);
    const i = el.dataset.i !== undefined ? +el.dataset.i : (cur + +el.dataset.d + n) % n;
    b.scrollTo({ left: i * w, behavior: 'smooth' });
  });
  on('totop', () => view.scrollTo({ top: $('#catbox', view).offsetTop - 8, behavior: 'smooth' }));
  on('sort', () => {
    const ctl = openSheet({ html: `<h3 class="sheet__title">Сортировать по</h3><div class="opt-list">${SORTS.map(s => `<button class="opt ${s.id === state.sort ? 'on' : ''}" data-act="setsort" data-id="${s.id}"><span class="dot"></span><span class="grow">${s.label}</span></button>`).join('')}</div><div style="height:12px"></div>` });
    window.__sortCtl = ctl;
  });
  on('setsort', b => { state.sort = b.dataset.id; window.__sortCtl.close(); relist(); });
  on('unflag', b => { const k = b.dataset.k; if (k === 'price') state.filters.price = 'all'; else state.filters[k] = false; relist(); });
  on('resetf', () => { resetFilters(); relist(); if (window.__fctl && !window.__fctl.closed) refreshFilterSheet(); });
  on('filters', openFilters);
  on('flag', b => { state.filters[b.dataset.k] = !state.filters[b.dataset.k]; relist(); refreshFilterSheet(); });
  on('price', b => { state.filters.price = b.dataset.id; relist(); refreshFilterSheet(); });
}
function filterBody() {
  const f = state.filters;
  return `<h3 class="sheet__title">Фильтры</h3>
    <div class="pillrow">${FLAGS.map(([k, l]) => `<button class="chip ${f[k] ? 'on' : ''}" data-act="flag" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="lbl">Цена</div><div class="opt-list">${Object.entries(PRICE_BANDS).map(([id, v]) => `<button class="opt ${f.price === id ? 'on' : ''}" data-act="price" data-id="${id}"><span class="dot"></span><span class="grow">${v[2]}</span></button>`).join('')}</div><div style="height:8px"></div>`;
}
function footHtml() {
  const n = PRODUCTS.filter(passes).length;
  return `<button class="btn ghost" data-act="resetf" style="flex:1">Сбросить</button><button class="btn primary" data-act="closef" style="flex:2">Показать ${n}</button>`;
}
function openFilters() {
  window.__fctl = openSheet({ html: filterBody(), foot: footHtml() });
  on('closef', () => window.__fctl.close());
}
function refreshFilterSheet() {
  const c = window.__fctl; if (!c || c.closed) return;
  c.body.innerHTML = filterBody(); c.foot.innerHTML = footHtml();
}
export const refreshMenuControls = () => view && refreshControls(view);
