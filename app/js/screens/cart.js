import { icon } from '../icons.js';
import { byId, state, setQty, optOf, unitPrice, subtotal, cartCount, titleOf, money, emit } from '../core.js';
import { SHOP } from '../../data/shop.js';
import { imgHtml } from '../ui/card.js';
import { on } from '../ui/bus.js';
import { toast } from '../ui/toast.js';

let view;
export function renderCart() {
  const sub = subtotal();
  if (!state.cart.length) {
    view.innerHTML = `<div class="page-h"><h1>Корзина</h1></div><div class="empty">${icon('cart')}<h3>Корзина пуста</h3><p>Добавьте что-нибудь вкусное — рыбу, икру или блюда нашей кухни</p><button class="btn primary" data-act="tab" data-tab="menu">Перейти в меню</button></div>`;
    return;
  }
  const left = Math.max(0, SHOP.freeFrom - sub), pct = Math.min(100, sub / SHOP.freeFrom * 100);
  const rows = state.cart.map(l => {
    const p = byId[l.pid], o = optOf(p, l.opt);
    return `<div class="citem"><div class="th">${imgHtml(p)}</div><div class="grow"><div class="t">${titleOf(p)}</div><div class="o">${o ? o.l : p.unit}</div>
      <div class="bot"><div class="stepper sm"><button data-act="cdec" data-id="${l.pid}" data-o="${l.opt}" aria-label="Меньше">${icon('minus', 'sm')}</button><b class="num">${l.qty}</b><button data-act="cinc" data-id="${l.pid}" data-o="${l.opt}" aria-label="Больше">${icon('plus', 'sm')}</button></div><b class="num">${money(unitPrice(p, l.opt) * l.qty)}</b></div></div>
      <button class="rm" data-act="crm" data-id="${l.pid}" data-o="${l.opt}" aria-label="Удалить">${icon('close', 'sm')}</button></div>`;
  }).join('');
  view.innerHTML = `<div class="page-h"><h1>Корзина</h1><span class="muted small">${cartCount()} шт.</span></div>
    <div class="pad">${rows}
      <div class="freebar ${left ? '' : 'done'}"><div class="small"><b>${left ? `До бесплатной доставки ${money(left)}` : 'Бесплатная доставка включена'}</b></div><div class="xs muted" style="margin-top:2px">${left ? 'При заказе от 3 000 ฿ в пределах 30 км' : 'В пределах 30 км от Чалонга'}</div><div class="tr"><i style="width:${pct}%"></i></div></div>
      <div class="sum"><div class="l"><span>Товары</span><b class="num">${money(sub)}</b></div><div class="l"><span>Доставка</span><b>рассчитаем по району</b></div><div class="divider"></div><div class="tot"><span>Итого</span><span class="num">${money(sub)}</span></div></div>
    </div>`;
}
export function initCart(el) {
  view = el;
  const redo = () => renderCart();
  on('cinc', b => { const l = state.cart.find(x => x.pid === b.dataset.id && x.opt === +b.dataset.o); setQty(b.dataset.id, +b.dataset.o, l.qty + 1); redo(); });
  on('cdec', b => { const l = state.cart.find(x => x.pid === b.dataset.id && x.opt === +b.dataset.o); setQty(b.dataset.id, +b.dataset.o, l.qty - 1); redo(); });
  on('crm', b => {
    const pid = b.dataset.id, opt = +b.dataset.o, l = state.cart.find(x => x.pid === pid && x.opt === opt); const qty = l.qty;
    setQty(pid, opt, 0); redo();
    toast('Товар удалён', 'Отменить', () => { state.cart.push({ pid, opt, qty }); emit(); redo(); });
  });
}
export const cartView = () => view;
