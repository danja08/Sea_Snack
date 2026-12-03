import { icon } from '../icons.js';
import { byId, catById, state, addLine, available, qtyOf, titleOf, subOf, optOf, unitPrice, money, emit } from '../core.js';
import { imgHtml } from '../ui/card.js';
import { on, $ } from '../ui/bus.js';
import { openSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { tg } from '../tg.js';

export function openProduct(id) {
  const p = byId[id]; if (!p) return;
  let opt = 0, qty = 1, full = false;
  const ok = available(p);
  const specs = Object.entries(p.specs || {}).map(([k, v]) => `<span>${k} · <b>${v}</b></span>`).join('');
  const badges = [p.hit ? '<span class="badge">Хит</span>' : '', p.new ? '<span class="badge">Новинка</span>' : '', p.sale ? '<span class="badge">Акция</span>' : ''].join(' ');
  const long = p.desc && p.desc.length > 130;
  const html = `
    <button class="iconbtn sheet__close" data-act="pclose" aria-label="Закрыть">${icon('close')}</button>
    <div class="pgal"><div>${imgHtml(p)}</div></div>
    <div class="pinfo">
      <div class="big num" id="pp"></div>
      <h2>${titleOf(p)}</h2><div class="muted small" style="margin-top:2px">${subOf(p)}</div>
      <div style="margin-top:10px;display:flex;gap:6px;align-items:center">${badges}<span class="muted xs" style="display:inline-flex;align-items:center;gap:4px;color:var(--primary)">${icon('star', 'sm')}<b>${p.rating.toFixed(1)}</b></span></div>
      ${specs ? `<div class="specs">${specs}</div>` : ''}
      ${p.opts ? `<div class="lbl">Фасовка</div><div class="opt-list" id="popts"></div>` : ''}
      <div class="lbl">Описание</div>
      <p class="desc ${long ? 'clamp' : ''}" id="pdesc">${p.desc || ''}</p>${long ? '<button class="more" data-act="pmore">Читать полностью</button>' : ''}
      <div id="pin"></div>
    </div>`;
  const foot = ok
    ? `<div class="stepper" id="pstep"><button data-act="pdec" aria-label="Меньше">${icon('minus')}</button><b class="num" id="pq">1</b><button data-act="pinc" aria-label="Больше">${icon('plus')}</button></div><button class="btn primary" style="flex:1" data-act="padd" id="pbtn"></button>`
    : `<button class="btn ghost block" disabled>Кухня закрыта · завтра с 12:00</button>`;
  const ctl = openSheet({ html, foot, tall: true });
  const upd = () => {
    const up = unitPrice(p, opt);
    $('#pp', ctl.el).innerHTML = `${money(up)}${p.old && !p.opts ? `<s class="muted" style="font-size:var(--fs-sm);font-weight:600;margin-left:8px">${money(p.old)}</s>` : ''}`;
    if (p.opts) $('#popts', ctl.el).innerHTML = p.opts.map((o, i) => `<button class="opt ${i === opt ? 'on' : ''}" data-act="popt" data-i="${i}"><span class="dot"></span><span class="grow">${o.l}</span>${o.tag ? `<span class="tag">${o.tag}</span>` : ''}<span class="num">${money(o.p)}</span></button>`).join('');
    const q = state.cart.find(l => l.pid === p.id && l.opt === opt);
    $('#pin', ctl.el).innerHTML = q ? `<div class="incart">${icon('check', 'sm')}Уже в корзине: ${q.qty}</div>` : '';
    if (ok) { $('#pq', ctl.el).textContent = qty; $('#pbtn', ctl.el).innerHTML = `В корзину <span class="sub num">· ${money(up * qty)}</span>`; }
  };
  upd();
  const q = sel => ctl.el.querySelector(sel);
  ctl.el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'pclose') ctl.close();
    else if (a === 'popt') { opt = +b.dataset.i; upd(); tg.haptic('light'); }
    else if (a === 'pinc') { qty = Math.min(99, qty + 1); upd(); }
    else if (a === 'pdec') { qty = Math.max(1, qty - 1); upd(); }
    else if (a === 'pmore') { full = !full; q('#pdesc').classList.toggle('clamp', !full); b.textContent = full ? 'Свернуть' : 'Читать полностью'; }
    else if (a === 'padd') { addLine(p.id, opt, qty); tg.notify('success'); ctl.close(); toast(`Добавлено: ${titleOf(p)} × ${qty}`); }
  });
  return ctl;
}
