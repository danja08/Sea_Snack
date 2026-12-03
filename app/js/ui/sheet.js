import { tg } from '../tg.js';
let stack = [];
// openSheet({ html, foot, tall, onClose }) -> { el, body, close }
export function openSheet({ html, foot = '', tall = false, onClose, onBack = true }) {
  const phone = document.getElementById('phone');
  const bd = document.createElement('div'); bd.className = 'backdrop';
  const sh = document.createElement('div'); sh.className = 'sheet' + (tall ? ' tall' : '');
  sh.innerHTML = `<div class="sheet__grab" data-grab></div><div class="sheet__body">${html}</div>${foot ? `<div class="sheet__foot">${foot}</div>` : ''}`;
  phone.append(bd, sh);
  requestAnimationFrame(() => { bd.classList.add('show'); sh.classList.add('show'); });
  const ctl = {
    el: sh, body: sh.querySelector('.sheet__body'), foot: sh.querySelector('.sheet__foot'),
    close() {
      if (ctl.closed) return; ctl.closed = true;
      stack = stack.filter(s => s !== ctl);
      bd.classList.remove('show'); sh.classList.remove('show');
      setTimeout(() => { bd.remove(); sh.remove(); }, 260);
      if (onClose) onClose();
      if (!stack.length) tg.hideBack && window.__restoreBack && window.__restoreBack();
    },
  };
  bd.addEventListener('click', () => ctl.close());
  // свайп вниз за ручку
  const g = sh.querySelector('[data-grab]'); let y0 = null, dy = 0;
  g.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; sh.style.transition = 'none'; }, { passive: true });
  g.addEventListener('touchmove', e => { dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; }, { passive: true });
  g.addEventListener('touchend', () => { sh.style.transition = ''; sh.style.transform = ''; if (dy > 90) ctl.close(); y0 = null; dy = 0; });
  stack.push(ctl);
  tg.showBack(() => ctl.close());
  return ctl;
}
export const sheetOpen = () => stack.length > 0;
export const closeTopSheet = () => { const t = stack[stack.length - 1]; if (t) t.close(); return !!t; };
