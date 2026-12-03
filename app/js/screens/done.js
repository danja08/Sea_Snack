import { icon, logoSvg } from '../icons.js';
import { state, emit, money } from '../core.js';
import { tgLink, waLink } from '../order.js';
import { on } from '../ui/bus.js';
import { toast } from '../ui/toast.js';
import { tg } from '../tg.js';

let view;
export function renderDone() {
  const o = state.order; if (!o) return;
  view.innerHTML = `<div class="pad"><div class="done-hero"><div class="ok">${icon('check')}</div><h1 class="h1">Заказ ${o.num} готов</h1><p class="muted" style="margin-top:8px">Отправьте его нам в Telegram или WhatsApp — оператор подтвердит заказ и точное время.</p></div>
    <div class="ordertxt" id="otxt"></div>
    <div class="stack"><button class="btn primary block" data-act="sendtg">${icon('send')}Отправить в Telegram</button><button class="btn ghost block" data-act="sendwa">${icon('chat')}Отправить в WhatsApp</button><button class="btn line block" data-act="copyo">${icon('copy')}Скопировать текст</button></div>
    <button class="btn block" style="margin-top:16px;color:var(--muted)" data-act="newo">Новый заказ</button></div>`;
  view.querySelector('#otxt').textContent = o.text;
}
export function initDone(el, onNew) {
  view = el;
  on('sendtg', () => tg.open(tgLink(state.order.text)));
  on('sendwa', () => tg.open(waLink(state.order.text)));
  on('copyo', async () => {
    try { await navigator.clipboard.writeText(state.order.text); }
    catch (e) { const r = document.createRange(); r.selectNodeContents(view.querySelector('#otxt')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); s.removeAllRanges(); }
    toast('Текст заказа скопирован'); tg.haptic('light');
  });
  on('newo', () => { state.cart = []; state.order = null; emit(); onNew(); });
}
