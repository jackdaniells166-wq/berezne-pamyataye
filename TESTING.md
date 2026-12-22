# Чекліст тестування та доступності (QA)

## 1. Автоматичні перевірки (локально / CI)

Запуск повного циклу:

```bash
rm -rf _site && npm run build:prod && npm test && node scripts/qa-check.js
```

Що перевіряється автоматично:
- **Збірка (`npm run build:prod`):**
  - генерація `_site/assets/search.json` і `src/assets/search.json`;
  - генерація 6 основних сторінок, 8 сторінок пагінації та 180 сторінок захисників;
  - відсутність зайвих голих HTML-файлів у `_site/content/defenders/`;
  - бандлінг `@import` і мініфікація `_site/assets/css/main.css` (без зламаних `url("/fonts/...")`);
  - непорожній інлайн critical CSS у `<style>` на продакшн-сторінках.
- **Jest (`npm test`):** `search-index.test.js`, `search-ui.test.js`, `book-reader-hash.test.js` (усі тести мають проходити).
- **Статичний QA (`node scripts/qa-check.js`):**
  - 194 сторінки (6 main, 8 pagination, 180 defender) + 4 обов'язкові асети (`search.json`, `minisearch.js`, `main.css`, `_headers`);
  - `lang="uk"`, непорожній `<title>`, відсутність `<style></style>`, рівно один `<h1>`;
  - відсутність посилань `/content/defenders/` та старого домену `bereznivshchyna-pamyataie.org`;
  - базові a11y-перевірки: `<img>` з `alt`, підписані `<button>`/`<input>`, відсутність дублікатів `id`.

## 2. Перевірка Workers (локально, до деплою)

- `node --check workers/cms-oauth-proxy.js`
- `npm ci --dry-run` (синхронізованість `package-lock.json` для Cloudflare Pages).

> `workers/r2-pdf-proxy.js` — legacy/неактивний, перевірка не потрібна.

## 3. Ручна перевірка після деплою (браузер і пристрої)

- [ ] **Головна (`/`):** шрифт `Manrope` завантажився з `/fonts/`, немає помилок у консолі, `<noscript>` fallback присутній.
- [ ] **Меморіал (`/memorial/`):** пагінація показує «Сторінка 1 з 9» … «Сторінка 9 з 9», пошук знаходить захисників із різним регістром і діакритикою (`іван` → `Іван`), працює `Escape`, `↑`/`↓`/`Enter`.
- [ ] **Сторінка захисника (`/memorial/<slug>/`):** коректна навігація «Попередній / Наступний захисник», хлібні крихти, текст біографії не обрізаний.
- [ ] **Читалка книги (`/book/`):** пряме посилання `/book/#42` переживає перезавантаження, працює `localStorage`, клавіші `←`/`→`/`Home`/`End`, свайп і зум на мобільному.
- [ ] **Завантаження PDF (`/book/` і `/download/`):** кнопка скачує повний PDF (~71 МБ) через GitHub Releases (тег `book-v1`), працюють `HEAD` і `Range`-запити (`206 Partial Content`) на повільному з'єднанні.
- [ ] **Decap CMS (`/admin/`):** popup-вхід через GitHub, коректний `state`/CSRF, відправка `postMessage`, створення чернетки й публікація тестового запису.

## 4. Доступність (WCAG 2.1 AA) та продуктивність

- [ ] Lighthouse (Mobile/Desktop) на живому URL: Performance, Accessibility, Best Practices, SEO.
- [ ] axe-core у DevTools: відсутність critical/serious помилок.
- [ ] Клавіатурна навігація: skip-link, видимий `:focus-visible`, закриття пошуку в хедері по `Escape` з поверненням фокусу.
- [ ] Touch targets ≥ 44×44 px, `prefers-reduced-motion` вимикає зайві анімації.
- [ ] Реальні пристрої: Android Chrome, iOS Safari, десктопний браузер, режим Slow 3G.
- [ ] Перевірка контрасту текстів (≥ 4.5:1) і елементів UI (≥ 3:1).
