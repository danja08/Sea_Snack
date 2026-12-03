import { icon, logoSvg } from '../icons.js';
import { SHOP, DEMO_TIMES } from '../../data/shop.js';
import { DISTRICTS } from '../../data/districts.js';
import { state, emit, deliveryCost, money } from '../core.js';
import { on } from '../ui/bus.js';
import { tg } from '../tg.js';

export function renderMore(view) {
  view.innerHTML = `<div class="page-h"><div class="logo">${logoSvg}<span>SEA<b>SNACK</b></span></div></div><div class="pad">
    <button class="mcard" data-act="push" data-view="delivery"><span class="ic">${icon('truck')}</span><span class="grow"><b>Доставка по Пхукету</b><span>Ежедневно 12:00–22:00 · от 3 000 ฿ бесплатно</span></span>${icon('chevr')}</button>
    <button class="mcard" data-act="push" data-view="thailand"><span class="ic">${icon('globe')}</span><span class="grow"><b>Доставка по Таиланду</b><span>Отправка в другие города</span></span>${icon('chevr')}</button>
    <div class="mblock"><h4>Поддержка</h4><div class="stack"><button class="btn ghost block" data-act="support">${icon('send')}Написать в Telegram</button><button class="btn ghost block" data-act="supportwa">${icon('chat')}Написать в WhatsApp</button></div></div>
    <div class="mblock"><h4>Наши соцсети</h4><div class="pillrow"><button class="chip" data-act="insta">${icon('insta', 'sm')}Instagram</button><button class="chip" data-act="supportwa">${icon('chat', 'sm')}WhatsApp</button><button class="chip" data-act="support">${icon('send', 'sm')}Telegram</button></div></div>
    <div class="mblock"><h4>Названия товаров</h4><div class="seg"><button data-act="lang" data-v="ru" class="${state.lang === 'ru' ? 'on' : ''}">Русские</button><button data-act="lang" data-v="en" class="${state.lang === 'en' ? 'on' : ''}">English</button></div></div>
    <div class="mblock"><h4>Демо: время магазина</h4><div class="seg" style="flex-wrap:wrap">${[...Object.entries(DEMO_TIMES), ['real', { label: 'Сейчас' }]].map(([k, v]) => `<button data-act="demot" data-v="${k}" class="${state.demoTime === k ? 'on' : ''}" style="flex:1 1 45%">${v.label}</button>`).join('')}</div><div class="hint">Показывает состояния «кухня закрыта» и «магазин закрыт». «Сейчас» — по времени Пхукета.</div></div>
    <div class="foot">SEASNACK</div></div>`;
}
export function renderDelivery() {
  const rows = DISTRICTS.map(d => {
    const a = deliveryCost(0, d.km), b = deliveryCost(SHOP.freeFrom, d.km);
    return `<tr><td>${d.name}</td><td>${d.km ?? '—'}</td><td>${a.cost == null ? 'уточним' : money(a.cost)}</td><td class="${b.free ? 'free' : ''}">${b.cost == null ? 'уточним' : b.free ? 'бесплатно' : money(b.cost)}</td></tr>`;
  }).join('');
  return `<div class="page-h"><button class="iconbtn" data-act="back" aria-label="Назад">${icon('back')}</button><h1>Доставка по Пхукету</h1></div><div class="pad">
    <div class="facts">
      <div class="fact"><span class="ic">${icon('clock')}</span><div><b>Ежедневно 12:00–22:00</b><span>Кухня принимает заказы до 21:40</span></div></div>
      <div class="fact"><span class="ic">${icon('pin')}</span><div><b>10 ฿ за 1 км</b><span>Тариф как в Grab, расчёт от кольца Чалонг</span></div></div>
      <div class="fact"><span class="ic">${icon('truck')}</span><div><b>Бесплатно от 3 000 ฿</b><span>В пределах 30 км. Дальше — 10 ฿ за каждый дополнительный километр</span></div></div>
    </div>
    <div class="mblock"><h4>Ориентировочная стоимость по районам</h4><table class="zones"><tr><th>Район</th><th>Км</th><th>до 3 000 ฿</th><th>от 3 000 ฿</th></tr>${rows}</table><div class="hint">Расстояния примерные; точную стоимость подтвердит оператор.</div></div></div>`;
}
export function renderThailand() {
  return `<div class="page-h"><button class="iconbtn" data-act="back" aria-label="Назад">${icon('back')}</button><h1>Доставка по Таиланду</h1></div><div class="pad">
    <div class="facts"><div class="fact"><span class="ic">${icon('globe')}</span><div><b>Отправка в другие города</b><span>Охлаждённая и замороженная продукция отправляется курьерской службой. Условия и сроки зависят от города — уточните у оператора.</span></div></div></div>
    <button class="btn primary block" data-act="support">${icon('send')}Уточнить у оператора</button></div>`;
}
export function initMore(rerender) {
  on('lang', b => { state.lang = b.dataset.v; emit(); rerender(); });
  on('demot', b => { state.demoTime = b.dataset.v; emit(); rerender(); });
  on('support', () => tg.open(`https://t.me/${SHOP.tgUser}`));
  on('supportwa', () => tg.open(`https://wa.me/${SHOP.waNumber}`));
  on('insta', () => tg.open(SHOP.instagram));
}
