// Настройки магазина (одно место правды). Контакты — заглушки, заменить реальными.
export const SHOP = {
  name: 'SEASNACK',
  open: 12 * 60, close: 22 * 60, kitchenUntil: 21 * 60 + 40,
  tgUser: 'seasnack_demo',          // заглушка
  waNumber: '66000000000',          // заглушка
  instagram: 'https://instagram.com/',
  perKm: 10, freeFrom: 3000, freeKm: 30,
};
export const PAYMENTS = [
  { id: 'cash', label: 'Наличные курьеру', hint: 'Оплата при получении заказа.' },
  { id: 'qr', label: 'Thai QR', hint: 'Оператор пришлёт QR-код после подтверждения заказа.' },
  { id: 'rf', label: 'Перевод на карту РФ', hint: 'Реквизиты пришлёт оператор после подтверждения заказа.' },
];
export const DEMO_TIMES = {
  day:     { label: 'День',       min: 15 * 60 },
  kitchen: { label: 'Кухня закрыта', min: 21 * 60 + 50 },
  closed:  { label: 'Закрыто',    min: 23 * 60 },
};
