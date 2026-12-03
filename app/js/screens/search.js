import { icon } from '../icons.js';
import { PRODUCTS } from '../../data/products.js';
import { CATEGORIES } from '../../data/categories.js';
import { state, emit, norm, catById, titleOf, subOf, money, fromPrice, available } from '../core.js';
import { imgHtml, controlsHtml } from '../ui/card.js';
import { on, $ } from '../ui/bus.js';

let view, q = '';
const POPULAR = ['икра', 'креветки', 'палочки', 'пиво', 'блинчики', 'краб'];
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const hl = (t, qq) => { const i = norm(t).indexOf(norm(qq)); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + qq.length)) + '</mark>' + esc(t.slice(i + qq.length)); };
function results() {
  const n = norm(q.trim());
  return PRODUCTS.filter(p => norm(p.name + ' ' + p.en + ' ' + catById[p.cat].name).includes(n));
}
function body() {
  const t = q.trim();
  if (!t) {
    return `${state.recent.length ? `<div class="pad"><div class="lbl" style="display:flex;justify-content:space-between">Недавнее<button class="more" data-act="clrrecent" style="margin:0">Очистить</button></div><div class="pillrow">${state.recent.map(r => `<button class="chip" data-act="sq" data-q="${esc(r)}">${icon('clock', 'sm')}${esc(r)}</button>`).join('')}</div></div>` : ''}
      <div class="pad"><div class="lbl">Популярное</div><div class="pillrow">${POPULAR.map(r => `<button class="chip" data-act="sq" data-q="${r}">${r}</button>`).join('')}</div></div>
      <div class="pad"><div class="lbl">Категории</div><div class="pillrow">${CATEGORIES.filter(c => !c.virtual).map(c => `<button class="chip" data-act="sq" data-q="${c.name}">${icon(c.icon, 'sm')}${c.name}</button>`).join('')}</div></div>`;
  }
  const r = results();
  if (!r.length) return `<div class="empty">${icon('search')}<h3>Ничего не найдено</h3><p>По запросу «${esc(t)}» нет товаров. Проверьте написание или спросите нас — привезём под заказ.</p><button class="btn ghost" data-act="support">${icon('chat')}Написать в поддержку</button></div>`;
  return `<div class="rows">${r.map(p => `<div class="row" data-act="open" data-id="${p.id}"><div class="th">${imgHtml(p)}</div><div class="grow"><div class="t">${hl(titleOf(p), t)}</div><div class="xs muted">${hl(subOf(p), t)}</div><div class="p num">${p.opts && p.opts.length > 1 ? 'от ' : ''}${money(fromPrice(p))} <span class="unit">${p.unit}</span></div></div><div data-ctl="${p.id}" style="position:relative">${controlsHtml(p)}</div></div>`).join('')}</div>`;
}
function remember(t) { t = t.trim(); if (t.length < 2) return; state.recent = [t, ...state.recent.filter(x => x !== t)].slice(0, 6); emit(); }
export function renderSearch(focus) {
  view.innerHTML = `<div class="searchbar"><div class="sfield">${icon('search')}<input class="input" id="sq" placeholder="Поиск: икра, креветки, пиво…" value="${esc(q)}" autocomplete="off" enterkeyhint="search">${q ? `<button class="clr" data-act="sqclr" aria-label="Очистить">${icon('close')}</button>` : ''}</div></div><div id="sbody">${body()}</div>`;
  const inp = $('#sq', view);
  inp.oninput = () => { q = inp.value; $('#sbody', view).innerHTML = body(); const c = $('.clr', view); if (!q && c) c.remove(); if (q && !c) renderSearch(true); };
  inp.onkeydown = e => { if (e.key === 'Enter') { remember(q); inp.blur(); } };
  inp.onblur = () => remember(q);
  if (focus) { inp.focus(); inp.setSelectionRange(q.length, q.length); }
}
export function initSearch(el) {
  view = el;
  on('sq', b => { q = b.dataset.q; remember(q); renderSearch(); });
  on('sqclr', () => { q = ''; renderSearch(true); });
  on('clrrecent', () => { state.recent = []; emit(); renderSearch(); });
}
export const searchView = () => view;
