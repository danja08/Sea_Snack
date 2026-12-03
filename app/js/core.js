import { SHOP, DEMO_TIMES } from '../data/shop.js';
import { PRODUCTS } from '../data/products.js';
import { CATEGORIES } from '../data/categories.js';
import { DISTRICTS } from '../data/districts.js';

export const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
export const catById = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
export const money = n => Math.round(n).toLocaleString('ru-RU').replace(/ |\s/g, ' ') + ' ฿';
export const norm = s => (s || '').toLowerCase().replace(/ё/g, 'е');

/* ---- состояние ---- */
const LS = 'seasnack.v1';
const saved = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();
export const state = {
  cart: saved.cart || [],            // {pid, opt, qty}
  lang: saved.lang || 'ru',          // язык подзаголовка: ru | en
  demoTime: saved.demoTime || 'day', // day | kitchen | closed | real
  recent: saved.recent || [],
  sort: 'new',
  filters: { hit: false, new: false, sale: false, spicy: false, now: false, price: 'all' },
  order: saved.order || null,
  orderN: saved.orderN || 0,
  draft: saved.draft || { name: '', ctype: 'tg', contact: '', district: '', address: '', geo: '', when: 'asap', comment: '', pay: 'cash' },
};
const subs = new Set();
export const subscribe = f => (subs.add(f), () => subs.delete(f));
export function save() {
  try { localStorage.setItem(LS, JSON.stringify({ cart: state.cart, lang: state.lang, demoTime: state.demoTime, recent: state.recent, order: state.order, orderN: state.orderN, draft: state.draft })); } catch (e) {}
}
export function emit() { save(); subs.forEach(f => f()); }

/* ---- время магазина ---- */
export function nowMin() {
  if (state.demoTime !== 'real') return DEMO_TIMES[state.demoTime].min;
  const d = new Date(Date.now() + (7 * 60 + new Date().getTimezoneOffset()) * 60000); // Пхукет UTC+7
  return d.getHours() * 60 + d.getMinutes();
}
export const isOpen = () => { const t = nowMin(); return t >= SHOP.open && t < SHOP.close; };
export const kitchenOpen = () => { const t = nowMin(); return t >= SHOP.open && t < SHOP.kitchenUntil; };
export const available = p => !(catById[p.cat].kitchen) || kitchenOpen();

/* ---- товары и цены ---- */
export const optOf = (p, i = 0) => (p.opts ? p.opts[i] : null);
export const unitPrice = (p, i = 0) => (p.opts ? p.opts[i].p : p.price);
export const fromPrice = p => (p.opts ? Math.min(...p.opts.map(o => o.p)) : p.price);

/* ---- корзина ---- */
export const cartKey = (pid, opt) => pid + '|' + opt;
export const lineOf = (pid, opt = 0) => state.cart.find(l => l.pid === pid && l.opt === opt);
export const qtyOf = pid => state.cart.filter(l => l.pid === pid).reduce((s, l) => s + l.qty, 0);
export function addLine(pid, opt = 0, qty = 1) {
  const l = lineOf(pid, opt);
  if (l) l.qty += qty; else state.cart.push({ pid, opt, qty });
  emit();
}
export function setQty(pid, opt, qty) {
  const l = lineOf(pid, opt);
  if (!l) return;
  if (qty <= 0) state.cart = state.cart.filter(x => x !== l); else l.qty = Math.min(qty, 99);
  emit();
}
export const cartCount = () => state.cart.reduce((s, l) => s + l.qty, 0);
export const subtotal = () => state.cart.reduce((s, l) => s + unitPrice(byId[l.pid], l.opt) * l.qty, 0);

/* ---- доставка ---- */
// Тариф «Доставка по Пхукету»: 10 ฿/км от кольца Чалонг; от 3 000 ฿ бесплатно в пределах 30 км; дальше — 10 ฿ за каждый км сверх 30.
export function deliveryCost(sub, km) {
  if (km == null) return { cost: null, free: false, note: 'уточнит оператор' };
  if (sub >= SHOP.freeFrom) {
    if (km <= SHOP.freeKm) return { cost: 0, free: true };
    return { cost: (km - SHOP.freeKm) * SHOP.perKm, free: false };
  }
  return { cost: km * SHOP.perKm, free: false };
}
export const districtById = id => DISTRICTS.find(d => d.id === id);

/* ---- название по языку ---- */
export const titleOf = p => (state.lang === 'en' ? p.en : p.name);
export const subOf = p => (state.lang === 'en' ? p.name : p.en);

/* ---- сортировка / фильтры ---- */
export const SORTS = [
  { id: 'new', label: 'Новинки' }, { id: 'pop', label: 'По рейтингу' },
  { id: 'asc', label: 'Сначала дешёвые' }, { id: 'desc', label: 'Сначала дорогие' },
];
export function sortFn() {
  const s = state.sort;
  if (s === 'pop') return (a, b) => b.rating - a.rating;
  if (s === 'asc') return (a, b) => fromPrice(a) - fromPrice(b);
  if (s === 'desc') return (a, b) => fromPrice(b) - fromPrice(a);
  return (a, b) => (b.new ? 1 : 0) - (a.new ? 1 : 0) || (b.hit ? 1 : 0) - (a.hit ? 1 : 0);
}
export const PRICE_BANDS = { all: [0, 1e9, 'Любая цена'], u200: [0, 200, 'до 200 ฿'], m: [200, 600, '200–600 ฿'], o600: [600, 1e9, 'от 600 ฿'] };
export function passes(p) {
  const f = state.filters;
  if (f.hit && !p.hit) return false;
  if (f.new && !p.new) return false;
  if (f.sale && !(p.sale || (p.opts && p.opts.some(o => o.tag)))) return false;
  if (f.spicy && !p.spicy) return false;
  if (f.now && !available(p)) return false;
  const [lo, hi] = PRICE_BANDS[f.price]; const fp = fromPrice(p);
  return fp >= lo && fp < hi;
}
export const activeFilterCount = () => { const f = state.filters; return ['hit', 'new', 'sale', 'spicy', 'now'].filter(k => f[k]).length + (f.price !== 'all' ? 1 : 0); };
export const resetFilters = () => { Object.assign(state.filters, { hit: false, new: false, sale: false, spicy: false, now: false, price: 'all' }); };
