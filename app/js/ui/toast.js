let t, timer;
export function toast(text, action, cb, ms = 3200) {
  const phone = document.getElementById('phone');
  if (t) t.remove(); clearTimeout(timer);
  t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span>${text}</span>${action ? `<button>${action}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { cb && cb(); t.remove(); };
  phone.append(t);
  timer = setTimeout(() => t && t.remove(), ms);
}
