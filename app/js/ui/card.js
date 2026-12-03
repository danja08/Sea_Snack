import { icon } from '../icons.js';
import { qtyOf, available, titleOf, subOf, fromPrice, money } from '../core.js';

export function imgHtml(p, cls = '') {
  return p.img
    ? `<img src="assets/img/products/${p.img}.webp" alt="" loading="lazy" ${cls}>`
    : `<div class="ph"></div>`;
}
export function priceHtml(p) {
  const from = p.opts && p.opts.length > 1 ? '<span class="unit">от&nbsp;</span>' : '';
  return `${from}<span class="price num ${p.sale ? 'sale' : ''}">${money(fromPrice(p))}${p.old ? `<s>${money(p.old)}</s>` : ''}</span>`;
}
// элемент управления на фото: «+» или степпер (если товар без вариантов и уже в корзине)
export function controlsHtml(p) {
  const q = qtyOf(p.id), ok = available(p);
  if (!ok) return `<button class="addbtn" data-act="open" data-id="${p.id}" aria-label="Подробнее">${icon('plus')}</button>`;
  if (!p.opts && q > 0) {
    return `<div class="stepper sm"><button data-act="dec" data-id="${p.id}" aria-label="Меньше">${icon('minus', 'sm')}</button><b class="num">${q}</b><button data-act="inc" data-id="${p.id}" aria-label="Больше">${icon('plus', 'sm')}</button></div>`;
  }
  const act = p.opts ? 'open' : 'inc';
  return `<button class="addbtn" data-act="${act}" data-id="${p.id}" aria-label="Добавить">${icon('plus')}${q ? `<span class="cnt num">${q}</span>` : ''}</button>`;
}
export function cardHtml(p) {
  const ok = available(p);
  const badges = [p.hit ? '<span class="badge">Хит</span>' : '', p.new ? '<span class="badge">Новинка</span>' : '', p.sale ? `<span class="badge soft">−${Math.round((1 - p.price / p.old) * 100)}%</span>` : '', p.spicy ? `<span class="badge soft">${icon('flame', 'sm')}</span>` : ''].join('');
  return `<article class="card ${ok ? '' : 'off'}" data-act="open" data-id="${p.id}" data-card="${p.id}">
    <div class="card__img">${imgHtml(p)}<div class="badges">${badges}</div><div class="card__add" data-ctl="${p.id}">${controlsHtml(p)}</div></div>
    <h3 class="card__title">${titleOf(p)}</h3>
    <p class="card__en">${subOf(p)}</p>
    <div class="card__meta">${priceHtml(p)}<span class="unit">${p.unit}</span></div>
  </article>`;
}
export function refreshControls(root = document) {
  root.querySelectorAll('[data-ctl]').forEach(el => {
    const p = window.__byId[el.dataset.ctl]; if (p) el.innerHTML = controlsHtml(p);
  });
}
