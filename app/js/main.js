import { icon } from './icons.js';
import { byId, state, subscribe, addLine, setQty, cartCount, subtotal, money } from './core.js';
import { tg } from './tg.js';
import { mountActions, on, $, $$ } from './ui/bus.js';
import { refreshControls } from './ui/card.js';
import { closeTopSheet, sheetOpen } from './ui/sheet.js';
import { initMenu, renderMenu, scrollToSection } from './screens/menu.js';
import { openProduct } from './screens/product.js';
import { initSearch, renderSearch } from './screens/search.js';
import { initCart, renderCart } from './screens/cart.js';
import { initCheckout, renderCheckout } from './screens/checkout.js';
import { initDone, renderDone } from './screens/done.js';
import { renderMore, renderDelivery, renderThailand, initMore } from './screens/more.js';

window.__byId = byId;
const Q = new URLSearchParams(location.search);
if (Q.has('embed')) document.body.classList.add('embed');
if (Q.has('clean')) { state.cart = []; state.order = null; }
if (Q.get('t')) state.demoTime = Q.get('t');
if (Q.has('seed')) { state.cart = [{ pid: 'caviar-keta', opt: 0, qty: 2 }, { pid: 'gorbusha-sticks', opt: 0, qty: 3 }, { pid: 'kilkenny', opt: 1, qty: 1 }, { pid: 'omelette-crab', opt: 0, qty: 1 }]; if (Q.get('seed') === 'big') state.cart.push({ pid: 'king-crab', opt: 0, qty: 3 }); }

const phone = $('#phone');
const views = {};
for (const id of ['menu', 'search', 'cart', 'more']) {
  const v = document.createElement('div'); v.className = 'view'; v.id = 'v-' + id; v.hidden = id !== 'menu'; phone.append(v); views[id] = v;
}
const push = document.createElement('div'); push.className = 'view push'; push.hidden = true; phone.append(push);
const nav = document.createElement('nav'); nav.className = 'nav';
const TABS = [['menu', 'Меню', 'menu'], ['search', 'Поиск', 'search'], ['cart', 'Корзина', 'cart'], ['more', 'Ещё', 'more']];
nav.innerHTML = TABS.map(([id, l, ic]) => `<button data-act="tab" data-tab="${id}" data-nav="${id}">${icon(ic)}<span>${l}</span></button>`).join('');
phone.append(nav);
const bar = document.createElement('button'); bar.className = 'cartbar'; bar.dataset.act = 'tab'; bar.dataset.tab = 'cart'; bar.hidden = true; phone.append(bar);

let tab = 'menu', pushName = null, pushStack = [];
function setTab(t) {
  tab = t; closeTopSheet();
  if (pushName) closePush();
  for (const k in views) views[k].hidden = k !== t;
  $$('[data-nav]', nav).forEach(b => b.classList.toggle('on', b.dataset.nav === t));
  if (t === 'cart') renderCart();
  if (t === 'search') renderSearch(true);
  if (t === 'more') renderMore(views.more);
  syncChrome();
}
function showPush(name) {
  pushName = name; push.hidden = false; push.classList.remove('has-cta'); push.scrollTop = 0;
  if (name === 'checkout') renderCheckout();
  else if (name === 'done') renderDone();
  else if (name === 'delivery') push.innerHTML = renderDelivery();
  else if (name === 'thailand') push.innerHTML = renderThailand();
  push.style.animation = 'none'; void push.offsetWidth; push.style.animation = '';
  syncChrome(); restoreBack();
}
function closePush() { pushName = null; push.hidden = true; push.innerHTML = ''; push.classList.remove('has-cta'); syncChrome(); restoreBack(); }
function restoreBack() { if (pushName && !sheetOpen()) tg.showBack(back); else if (!sheetOpen()) tg.hideBack(); }
window.__restoreBack = restoreBack;
function back() {
  if (closeTopSheet()) return;
  if (pushName === 'done') { setTab('menu'); return; }
  if (pushName === 'checkout') { closePush(); setTab('cart'); return; }
  closePush();
}
function syncChrome() {
  const n = cartCount();
  nav.hidden = pushName === 'checkout' || pushName === 'done';
  let c = $('.cnt', $('[data-nav="cart"]', nav));
  if (n) { if (!c) { c = document.createElement('span'); c.className = 'cnt num'; $('[data-nav="cart"]', nav).append(c); } if (c.textContent != n) { c.textContent = n; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } } else if (c) c.remove();
  const showBar = n > 0 && tab !== 'cart' && tab !== 'search' && !pushName;
  bar.hidden = !showBar;
  if (showBar) bar.innerHTML = `<span>Корзина · ${n} · <span class="num">${money(subtotal())}</span></span><span class="go">Открыть ${icon('chevr', 'sm')}</span>`;
}

mountActions(phone);
on('tab', b => setTab(b.dataset.tab));
on('push', b => showPush(b.dataset.view));
on('back', back);
on('open', b => openProduct(b.dataset.id));
on('inc', b => { addLine(b.dataset.id, 0, 1); tg.haptic('light'); });
on('dec', b => { const l = state.cart.find(x => x.pid === b.dataset.id && x.opt === 0); if (l) setQty(b.dataset.id, 0, l.qty - 1); });
on('checkout', () => showPush('checkout'));
initMenu(views.menu); initSearch(views.search); initCart(views.cart); initCheckout(push, () => showPush('done')); initDone(push, () => { closePush(); setTab('menu'); renderMenu(); });
initMore(() => { renderMore(views.more); renderMenu(); });
// CTA в корзине (отдельная плавающая кнопка)
const cta = document.createElement('div'); cta.className = 'cta'; cta.hidden = true; cta.innerHTML = `<button class="btn primary block" data-act="checkout">Оформить заказ</button>`; phone.append(cta);

subscribe(() => {
  refreshControls(phone);
  syncChrome();
  setCta();
});
const setCta = () => { cta.hidden = !(tab === 'cart' && !pushName && state.cart.length); views.cart.classList.toggle('has-cta', !cta.hidden); cta.firstElementChild.innerHTML = `Оформить заказ <span class="sub num">· ${money(subtotal())}</span>`; };
// после смены вкладки/корзины обновляем CTA
new MutationObserver(setCta).observe(views.cart, { childList: true });
nav.addEventListener('click', () => setTimeout(setCta, 0));
phone.addEventListener('click', () => setTimeout(setCta, 0));

tg.init();
renderMenu(); syncChrome();
$$('[data-nav]', nav)[0].classList.add('on');

// быстрые переходы для демо/сравнения/тестов
const go = Q.get('go');
if (go) setTimeout(() => {
  if (go.startsWith('p:')) openProduct(go.slice(2));
  else if (go === 'cart') setTab('cart');
  else if (go === 'search') setTab('search');
  else if (go === 'more') setTab('more');
  else if (go === 'delivery') showPush('delivery');
  else if (go === 'checkout') showPush('checkout');
  else if (go === 'sort') $('[data-act="sort"]').click();
  else if (go === 'filters') $('[data-act="filters"]').click();
  else if (go.startsWith('sec:')) scrollToSection(go.slice(4));
  setCta();
}, 60);
window.__app = { setTab, showPush, back, state };
