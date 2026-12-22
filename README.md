# Березнівщина пам'ятає — Меморіал полеглих Захисників

Живий електронний меморіал пам'яті полеглих Захисників і Захисниць України з Березнівської, Малинської та Соснівської територіальних громад Рівненської області.

## Опис проєкту

Сайт створено на основі книги **«Під покровом вічності. Полеглі за незалежність України в російсько-українській війні. 2014–2025 роки. Книга перша»** (упорядниця Алла Семенчук, редактор Борис Боровець; «Волинські обереги», Рівне, 2026; ISBN 978-617-8624-70-5).

- **Меморіал (`/memorial/`)**: 180 індивідуальних сторінок захисників (`/memorial/<slug>/`) із пагінацією (20 на сторінку, 9 сторінок) та клієнтським пошуком.
- **Читалка книги (`/book/`)**: перегляд сканів сторінок (`pdf-images/`, 563 зображення) з hash-маршрутизацією `#N`, клавіатурною навігацією, свайпами, зумом та збереженням останньої сторінки у `localStorage`.
- **Пошук**: клієнтський пошук на базі MiniSearch із фолдінгом української діакритики (`і`/`ї` → `и`, `є` → `е`, `ґ` → `г`); індекс `src/assets/search.json` (~94 КБ).
- **CMS (`/admin/`)**: Decap CMS v3 (GitHub backend через Cloudflare Worker OAuth proxy `workers/cms-oauth-proxy.js`).
- **PDF (`/download/`)**: роздача повної книги через GitHub Releases (тег `book-v1`, ~71 МБ): `https://github.com/jackdaniells166-wq/berezne-pamyataye/releases/download/book-v1/pid-pokrovom-vichnosti.pdf`.

## Технологічний стек

- **Eleventy v3** (`eleventy.config.cjs`) — статичний генератор сайту
- **Decap CMS v3** — Git-базована CMS
- **Cloudflare Pages (Direct Upload) + Workers** — хостинг, OAuth proxy (`cms-oauth-proxy`); `r2-pdf-proxy` — legacy/неактивний
- **MiniSearch** — клієнтський пошук (саморозміщений vendor-бандл)
- **CleanCSS / html-minifier-terser** — бандлінг та мініфікація CSS/HTML у prod-збірці
- **Manrope (WOFF2)** — саморозміщені шрифти (ExtraBold 800, SemiBold 600, Regular 400)
- **Jest** — юніт-тести пошуку та hash-роутингу читалки

## Команди

```bash
# Встановлення залежностей (для CI / Cloudflare Pages)
npm ci

# Локальна розробка (з live reload)
npm run dev

# Збірка пошукового індексу
npm run search:index

# Звичайна збірка
npm run build

# Продакшн-збірка (індекс + NODE_ENV=production eleventy + scripts/minify-css.js)
npm run build:prod

# Юніт-тести (Jest)
npm test

# Статична QA/a11y перевірка всіх 194 сторінок і ключових асетів
node scripts/qa-check.js

# Локальний запуск CMS OAuth proxy
npm run cms:proxy

# Ручний деплой на Cloudflare Pages (потрібен wrangler login)
npm run deploy
```

## Структура проєкту

```text
├── src/
│   ├── _data/               # Глобальні дані (site.json, metadata.json)
│   ├── _headers             # Заголовки безпеки та кешування для Cloudflare Pages
│   ├── _includes/           # Nunjucks шаблони (layouts/base.njk, partials/)
│   ├── about/               # Сторінка «Про проєкт»
│   ├── admin/               # Decap CMS (index.html, config.yml)
│   ├── assets/
│   │   ├── css/             # tokens.css, base.css, components.css, layouts.css, main.css, critical/
│   │   ├── js/              # main.js, search.js, book-reader.js, vendor/minisearch.js
│   │   ├── search.json      # Згенерований MiniSearch-індекс (~94 КБ)
│   │   └── svg/             # sprite.svg
│   ├── book/                # Сторінка читалки книги
│   ├── content/defenders/   # 180 Markdown-біографій + defenders.11tydata.json (permalink: false)
│   ├── download/            # Сторінка завантаження PDF
│   ├── fonts/               # Manrope WOFF2 шрифти
│   ├── memorial/            # Список захисників (пагінація) і шаблон сторінки захисника
│   ├── 404.njk
│   └── index.njk
├── pdf-images/              # 563 зображення сторінок книги (не в Git)
├── scripts/                 # build-search-index.js, minify-css.js, parse-pdf.js, qa-check.js
├── test/                    # Jest-тести (search-index, search-ui, book-reader-hash)
├── workers/
│   ├── cms-oauth-proxy.js   # Popup OAuth proxy для Decap CMS (CSRF state, origin allowlist)
│   ├── cms-oauth-proxy/wrangler.toml
│   ├── r2-pdf-proxy.js      # R2 proxy для завантаження/стрімінгу PDF (HEAD, Range) — legacy/неактивний
│   └── r2-pdf-proxy/wrangler.toml
├── .github/workflows/pages.yml
├── eleventy.config.cjs
├── wrangler.toml
├── CMS_INSTRUCTIONS.md
├── TESTING.md
├── DEPLOYMENT.md
└── package.json
```

## Брендбук

Кольори (пропорції 50/30/15/5):
- **Forest `#02534D`** (50%) — основний
- **Warmth `#FF9A00`** (30%) — акцент
- **Water `#95CBC6`** (15%) — допоміжний
- **White `#FFFFFF`** (5%) — фон

Типографіка: **Manrope** (ExtraBold 800, SemiBold 600, Regular 400), саморозміщені WOFF2 у `/fonts/`.

## Деплой та документація

- Push у гілку `master` запускає [pages.yml](.github/workflows/pages.yml) (збірка `npm run build:prod` і деплой `_site/` на Cloudflare Pages).
- Детальний чекліст запуску в хмарі — у [DEPLOYMENT.md](DEPLOYMENT.md).
- Інструкція для редактора CMS — у [CMS_INSTRUCTIONS.md](CMS_INSTRUCTIONS.md).
- Чекліст тестування та доступності — у [TESTING.md](TESTING.md).

## Ліцензія

Біографічні матеріали — власність родин та Березнівської міської ради. Текст біографій публікується дослівно без змін і скорочень.
Код сайту — MIT.
