import { SHOP, PAYMENTS } from '../data/shop.js';
import { state, byId, optOf, unitPrice, subtotal, deliveryCost, districtById, money } from './core.js';

export function buildOrder(num) {
  const d = state.draft, sub = subtotal(), dist = districtById(d.district);
  const dc = deliveryCost(sub, dist ? dist.km : null);
  const total = sub + (dc.cost || 0);
  const lines = state.cart.map((l, i) => {
    const p = byId[l.pid], o = optOf(p, l.opt);
    return `${i + 1}. ${p.name}${o ? ' (' + o.l + ')' : ''} × ${l.qty} — ${money(unitPrice(p, l.opt) * l.qty)}`;
  });
  const when = d.when === 'asap' ? 'как можно скорее' : d.when;
  const delivery = dc.cost == null ? 'уточнит оператор' : dc.free ? 'бесплатно' : money(dc.cost);
  const text = [
    `Заказ ${num} · Sea Snack`,
    '',
    `Имя: ${d.name}`,
    `Связь: ${d.ctype === 'tg' ? 'Telegram' : 'WhatsApp'} ${d.contact}`,
    `Район: ${dist ? dist.name : '—'}`,
    `Адрес: ${d.address}`,
    d.geo ? `Геопозиция: ${d.geo}` : null,
    `Время: ${when}`,
    '',
    ...lines,
    '',
    `Товары: ${money(sub)}`,
    `Доставка: ${delivery}`,
    `Итого: ${money(total)}${dc.cost == null ? ' + доставка' : ''}`,
    `Оплата: ${(PAYMENTS.find(x => x.id === d.pay) || PAYMENTS[0]).label}`,
    d.comment ? `Комментарий: ${d.comment}` : null,
  ].filter(x => x !== null).join('\n');
  return { num, text, total, sub, dc };
}
export const tgLink = text => `https://t.me/${SHOP.tgUser}?text=${encodeURIComponent(text)}`;
export const waLink = text => `https://wa.me/${SHOP.waNumber}?text=${encodeURIComponent(text)}`;
