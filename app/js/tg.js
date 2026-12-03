// Обёртка Telegram WebApp с безопасным fallback вне Telegram.
const w = window.Telegram && window.Telegram.WebApp;
export const inTelegram = !!(w && w.initData);
let backCb = null;
export const tg = {
  init() {
    if (!w) return;
    try { w.ready(); w.expand(); w.setHeaderColor('#0E1620'); w.setBackgroundColor('#0E1620'); w.setBottomBarColor && w.setBottomBarColor('#0E1620'); } catch (e) {}
    try { w.BackButton.onClick(() => backCb && backCb()); } catch (e) {}
  },
  haptic(kind = 'light') { try { w.HapticFeedback.impactOccurred(kind); } catch (e) {} },
  notify(kind = 'success') { try { w.HapticFeedback.notificationOccurred(kind); } catch (e) {} },
  showBack(cb) { backCb = cb; try { w.BackButton.show(); } catch (e) {} },
  hideBack() { backCb = null; try { w.BackButton.hide(); } catch (e) {} },
  user() { return (w && w.initDataUnsafe && w.initDataUnsafe.user) || null; },
  open(url) { try { if (w && url.startsWith('https://t.me')) return w.openTelegramLink(url); if (w) return w.openLink(url); } catch (e) {} window.open(url, '_blank'); },
};
