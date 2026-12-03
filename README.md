# Sea Snack — демо Telegram Mini App «до / после»

Магазин доставки рыбы, морепродуктов, икры, кухни и напитков, Пхукет (цены в ฿). Кликабельный прототип без бэкенда: витрина, фильтры, лист товара с фасовками, корзина, расчёт доставки, форма и готовый текст заказа для Telegram/WhatsApp.

## Страницы
- `app/index.html` — главная: «Сравнение + КП» (было/стало, этапы, ведение, условия, демо).
- `app/app.html` — само приложение (десктоп — рамка телефона, телефон — во весь экран).
- Параметры приложения: `?embed=1`, `?clean=1`, `?seed=1` (заполненная корзина), `?t=day|kitchen|closed`, `?go=cart|checkout|delivery|more|search|sort|filters|p:<id>|sec:<категория>`.

## Запуск локально
`cd app && python3 -m http.server 8765` → http://localhost:8765/ (нужен сервер: ES-модули не работают с `file://`).

## GitHub Pages
Сборки нет: сайт — готовая статика в папке `app/`. Все пути относительные, роутинга по адресам нет (экраны переключаются внутри страницы), поэтому обновление страницы не даёт 404 и сайт работает по адресу вида `username.github.io/repo-name/`. Файл `404.html` возвращает на главную, `.nojekyll` отключает обработку Jekyll.

Вариант 1 (рекомендуется, GitHub Actions): репозиторий = папка `Sea_Snack` целиком.
1. `git init -b main && git add . && git commit -m "Sea Snack demo"` (или GitHub Desktop → Publish repository).
2. На GitHub: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Каждый push в `main` запускает `.github/workflows/pages.yml` и публикует папку `app/`. Адрес: `https://<username>.github.io/<repo>/`.

Вариант 2 (без Actions): положить содержимое `app/` в корень репозитория (или в папку `docs/`) и в Settings → Pages выбрать Deploy from a branch → `main` → `/ (root)` или `/docs`.

Индексация закрыта (`noindex` на страницах). Для Netlify остался `netlify.toml`; на GitHub Pages он не используется.

## Структура
`app/css/` (tokens → base → components → screens); `app/js/` (`core.js` состояние, цены и доставка; `order.js` текст заказа; `tg.js` Telegram; `ui/`, `screens/`); `app/data/` (магазин, категории, районы, товары — одно место правды). Скрины «до» и референсы — `refs/`. План и решения: Obsidian `Sea Snack/Оглавление`.

## Статус (3.12.2026)
Демо собрано и проверено в headless Chrome (31 проверка сквозного сценария, ширины 360/390/430, десктоп). Не проверено в настоящем Telegram на iPhone (MainButton не используется).
Заглушки: контакты `@seasnack_demo` и WhatsApp в `app/data/shop.js`; расстояния районов (`data/districts.js`); цены и описания (кроме взятых со скринов); фото 27 из 36 товаров (чистые слоты с узором); баннеры — файлы в `app/assets/img/banners/`.
