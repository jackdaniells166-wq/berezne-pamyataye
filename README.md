# Березнівщина пам'ятає — Меморіал полеглих Захисників

Живий електронний меморіал пам'яті полеглих Захисників і Захисниць України з Березнівської, Малинської та Соснівської територіальних громад.

## Опис проєкту

Сайт створено на основі книги **«Під покровом вічності. Полеглі за незалежність України в російсько-українській війні. 2014–2025 роки. Книга перша»** (упорядниця Алла Семенчук, редактор Борис Боровець).

- **Меморіал**: індивідуальні сторінки кожного захисника з біографією, фото, датами життя
- **Читалка книги**: повноекранний перегляд 360 сторінок книги з пошуком, зумом, свайпами
- **Пошук**: клієнтський пошук по біографіях та тексту книги (MiniSearch, ~1.2 МБ індекс)
- **CMS**: Decap CMS для додавання нових імен (планується ~50 після запуску)
- **PDF**: завантаження повної книги (73.6 МБ) через Cloudflare R2

## Технологічний стек

- **Eleventy v3** — статичний генератор сайту
- **Decap CMS v3** — Git-базований CMS (GitHub OAuth через Cloudflare Worker)
- **Cloudflare Pages + Workers + R2** — хостинг, серверлесс-функції, зберігання PDF
- **MiniSearch** — клієнтський пошук з підтримкою діакритики (ґ→г)
- **Manrope (WOFF2)** — саморозміщені шрифти (ExtraBold 800, SemiBold 600, Regular 400)
- **Vanilla HTML/CSS/JS** — mobile-first, без фреймворків, warm paper естетика

## Команди

```bash
# Встановлення залежностей
npm install

# Розробка (з live reload)
npm run dev

# Збірка для продакшну
npm run build:prod

# Індексація пошуку
npm run search:index

# Деплой на Cloudflare Pages (потрібен wrangler login)
npm run deploy

# Запуск CMS OAuth proxy локально
npm run cms:proxy
```

## Структура проєкту

```
├── src/
│   ├── _data/           # Глобальні дані (site.json)
│   ├── _includes/       # Нунджакс шаблони (layouts, partials)
│   ├── assets/
│   │   ├── css/         # tokens.css, base.css, components.css, layouts.css
│   │   ├── js/          # book-reader.js, search.js, main.js
│   │   └── svg/         # SVG спрайт з логотипами
│   ├── content/
│   │   └── defenders/   # Markdown файли захисників (одна сторінка = один файл)
│   └── fonts/           # Manrope WOFF2 шрифти
├── public/              # Статичні файли (копіюються як є)
│   ├── admin/           # Decap CMS entry point
│   └── pages/           # Зображення сторінок книги (s/ та l/)
├── scripts/             # Скрипти збірки (parse-pdf.js, build-search-index.js, etc.)
├── workers/             # Cloudflare Workers (CMS OAuth, PDF download)
├── .eleventy.js         # Конфігурація Eleventy
├── wrangler.toml        # Конфігурація Cloudflare
└── package.json
```

## Брендбук

Кольори (пропорції 50/30/15/5):
- **Forest #02534D** (50%) — основний
- **Warmth #FF9A00** (30%) — акцент
- **Water #95CBC6** (15%) — допоміжний
- **White #FFFFFF** (5%) — фон

Типографіка: **Manrope** (ExtraBold 800, SemiBold 600, Regular 400), саморозміщені WOFF2.

## Доступність

- WCAG 2.1 AA
- 44px touch targets
- `prefers-reduced-motion` підтримка
- Клавіатурна навігація
- Screen reader сумісність (NVDA, VoiceOver)

## Деплой

1. Push в `main` гілку → GitHub Actions збирає та деплоїть на Cloudflare Pages
2. Preview деплої для PR
3. Custom domain налаштовується в Cloudflare Pages dashboard

## Ліцензія

Біографічні матеріали — власність родин та Березнівської міської ради.
Код сайту — MIT.