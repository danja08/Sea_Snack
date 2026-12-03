// Делегирование кликов: data-act="имя" → зарегистрированный обработчик.
const H = {};
export const on = (name, fn) => { H[name] = fn; };
export function mountActions(root) {
  root.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || !root.contains(el)) return;
    const fn = H[el.dataset.act];
    if (fn) { e.stopPropagation(); fn(el, e); }
  });
}
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
