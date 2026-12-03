import { icon } from '../icons.js';
import { SHOP, PAYMENTS } from '../../data/shop.js';
import { DISTRICTS } from '../../data/districts.js';
import { state, emit, save, subtotal, deliveryCost, districtById, money, isOpen } from '../core.js';
import { buildOrder } from '../order.js';
import { on, $, $$ } from '../ui/bus.js';
import { tg } from '../tg.js';

let view, onDone;
const slots = () => { const a = []; for (let m = SHOP.open; m < SHOP.close; m += 30) a.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`); return a; };
const esc = s => String(s).replace(/"/g, '&quot;');
function totals() {
  const d = state.draft, sub = subtotal(), dist = districtById(d.district), dc = deliveryCost(sub, dist ? dist.km : null);
  return { sub, dist, dc, total: sub + (dc.cost || 0) };
}
function sumHtml() {
  const { sub, dist, dc, total } = totals();
  const dl = !dist ? 'выберите район' : dc.cost == null ? dc.note : dc.free ? 'бесплатно' : money(dc.cost);
  return `<div class="l"><span>Товары</span><b class="num">${money(sub)}</b></div><div class="l"><span>Доставка${dist && dist.km ? ` · ${dist.km} км` : ''}</span><b class="num" ${dc.free ? 'style="color:var(--success)"' : ''}>${dl}</b></div><div class="divider"></div><div class="tot"><span>Итого</span><span class="num">${money(total)}</span></div><div class="hint">Стоимость доставки ориентировочная — точно подтвердит оператор.</div>`;
}
const payHtml = () => PAYMENTS.map(x => `<button class="opt ${state.draft.pay === x.id ? 'on' : ''}" data-act="pay" data-v="${x.id}"><span class="dot"></span><span class="grow">${x.label}</span></button>`).join('');
export function renderCheckout() {
  if (!PAYMENTS.some(x => x.id === state.draft.pay)) state.draft.pay = 'cash';
  const d = state.draft, u = tg.user();
  if (u && !d.name) d.name = [u.first_name, u.last_name].filter(Boolean).join(' ');
  if (u && !d.contact && d.ctype === 'tg' && u.username) d.contact = '@' + u.username;
  const closed = !isOpen();
  if (closed && d.when === 'asap') d.when = slots()[0];
  view.innerHTML = `<div class="page-h"><button class="iconbtn" data-act="back" aria-label="Назад">${icon('back')}</button><h1>Оформление</h1></div>
  <div class="pad">
    ${closed ? `<div class="fact" style="margin-bottom:16px"><div class="ic">${icon('clock')}</div><div><b>Магазин сейчас закрыт</b><span>Принимаем предзаказ на завтра, доставка с 12:00</span></div></div>` : ''}
    <div class="fsec"><h3><span class="n">1</span>Контакты</h3>
      <label class="field" data-f="name"><span>Имя</span><input class="input" id="f-name" value="${esc(d.name)}" placeholder="Как к вам обращаться" autocomplete="name"><div class="msg">Укажите имя</div></label>
      <div class="field"><span>Как с вами связаться</span><div class="seg" id="ctype"><button data-act="ctype" data-v="tg" class="${d.ctype === 'tg' ? 'on' : ''}">Telegram</button><button data-act="ctype" data-v="wa" class="${d.ctype === 'wa' ? 'on' : ''}">WhatsApp</button></div></div>
      <label class="field" data-f="contact"><span id="clabel">${d.ctype === 'tg' ? 'Telegram @username' : 'Номер WhatsApp'}</span><input class="input" id="f-contact" value="${esc(d.contact)}" placeholder="${d.ctype === 'tg' ? '@username' : '+66 …'}" inputmode="${d.ctype === 'tg' ? 'text' : 'tel'}" autocapitalize="off"><div class="msg" id="cmsg">Укажите контакт для связи</div></label></div>
    <div class="fsec"><h3><span class="n">2</span>Доставка</h3>
      <label class="field" data-f="district"><span>Район Пхукета</span><select class="input" id="f-district"><option value="">Выберите район</option>${DISTRICTS.map(x => `<option value="${x.id}" ${d.district === x.id ? 'selected' : ''}>${x.name}${x.km ? ` · ${x.km} км` : ''}</option>`).join('')}</select><div class="msg">Выберите район</div></label>
      <label class="field" data-f="address"><span>Адрес или отель</span><input class="input" id="f-address" value="${esc(d.address)}" placeholder="Улица, дом, вилла, номер комнаты" autocomplete="street-address"><div class="msg">Укажите адрес</div></label>
      <label class="field"><span>Ссылка на геопозицию (необязательно)</span><input class="input" id="f-geo" value="${esc(d.geo)}" placeholder="Ссылка из Google Maps"></label>
      <label class="field"><span>Время доставки</span><select class="input" id="f-when">${closed ? '' : `<option value="asap" ${d.when === 'asap' ? 'selected' : ''}>Как можно скорее</option>`}${slots().map(s => `<option value="${s}" ${d.when === s ? 'selected' : ''}>${closed ? 'Завтра, ' : 'Сегодня, '}${s}</option>`).join('')}</select></label></div>
    <div class="fsec"><h3><span class="n">3</span>Комментарий</h3><label class="field"><textarea class="input" id="f-comment" placeholder="Домофон, этаж, пожелания (необязательно)">${d.comment}</textarea></label></div>
    <div class="fsec"><h3><span class="n">4</span>Оплата</h3><div class="opt-list" id="paybox">${payHtml()}</div><div class="hint" id="payhint">${(PAYMENTS.find(x => x.id === d.pay) || PAYMENTS[0]).hint}</div></div>
    <div class="sum" id="csum">${sumHtml()}</div>
  </div>
  <div class="cta"><button class="btn primary block" data-act="placeorder">Сформировать заказ</button></div>`;
  view.classList.add('has-cta');
  const bind = (id, key, fn) => { const el = $('#' + id, view); const h = () => { d[key] = el.value; save(); if (fn) fn(); }; el.oninput = h; el.onchange = h; };
  bind('f-name', 'name'); bind('f-contact', 'contact'); bind('f-address', 'address'); bind('f-geo', 'geo'); bind('f-comment', 'comment'); bind('f-when', 'when');
  bind('f-district', 'district', () => { $('#csum', view).innerHTML = sumHtml(); });
  $$('.input', view).forEach(i => i.addEventListener('input', () => i.closest('.field') && i.closest('.field').classList.remove('err')));
}
function validate() {
  const d = state.draft; let first = null; const bad = (f, cond, msg) => { const el = $(`[data-f="${f}"]`, view); el.classList.toggle('err', cond); if (msg) $('.msg', el).textContent = msg; if (cond && !first) first = el; };
  bad('name', !d.name.trim());
  const c = d.contact.trim();
  const okc = d.ctype === 'tg' ? /^@?[A-Za-z0-9_]{4,32}$/.test(c) : /^\+?[0-9 ()-]{8,18}$/.test(c);
  bad('contact', !okc, d.ctype === 'tg' ? 'Формат: @username (от 4 символов)' : 'Формат: +66 81 234 5678');
  bad('district', !d.district); bad('address', !d.address.trim());
  if (first) { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); const i = first.querySelector('.input'); i && i.focus({ preventScroll: true }); tg.notify('error'); }
  return !first;
}
export function initCheckout(el, done) {
  view = el; onDone = done;
  on('ctype', b => { state.draft.ctype = b.dataset.v; state.draft.contact = ''; emit(); renderCheckout(); });
  on('pay', b => { state.draft.pay = b.dataset.v; emit(); $('#paybox', view).innerHTML = payHtml(); $('#payhint', view).textContent = PAYMENTS.find(x => x.id === b.dataset.v).hint; });
  on('placeorder', () => {
    if (!validate()) return;
    if (state.draft.ctype === 'tg' && !state.draft.contact.startsWith('@')) state.draft.contact = '@' + state.draft.contact.trim();
    state.orderN += 1;
    const num = 'SS-' + String(state.orderN).padStart(4, '0');
    state.order = buildOrder(num);
    emit(); tg.notify('success'); onDone();
  });
}
