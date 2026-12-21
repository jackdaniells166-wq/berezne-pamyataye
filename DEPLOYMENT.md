# Чекліст деплою (GitHub + Cloudflare Pages + Workers + R2)

Цей документ описує фактичний порядок запуску проєкту на гілці `master`.

## Передумови (вже зроблено)

- [x] Репозиторій: `https://github.com/jackdaniells166-wq/berezne-pamyataye.git`, гілка `master`.
- [x] `package-lock.json` синхронізовано (`npm ci --dry-run` проходить).
- [x] `workers/r2-pdf-proxy.js` виправлено (`env.R2_BUCKET.get`, формат `range`, `HEAD`, `405`, `416`, CORS).
- [x] `workers/cms-oauth-proxy.js` оновлено під Decap CMS popup handshake (CSRF `state`, `ALLOWED_ORIGINS`, `User-Agent`, безпечний JSON у `<script>`).
- [x] Воркер `cms-oauth-proxy` задеплоєний на `https://cms-oauth-proxy.berezne-pamyataye.workers.dev` (ще з placeholder `GITHUB_CLIENT_ID`).
- [x] `.github/workflows/pages.yml` налаштовано на гілку `master`.

## 1. GitHub OAuth App (у браузері)

1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Вказати:
   - **Homepage URL:** `https://berezne-pamyataye.pages.dev`
   - **Authorization callback URL:** `https://cms-oauth-proxy.berezne-pamyataye.workers.dev/oauth/callback`
3. Скопіювати `Client ID` і згенерувати `Client Secret`.

## 2. Налаштування `cms-oauth-proxy`

1. Підставити реальний `GITHUB_CLIENT_ID` у `workers/cms-oauth-proxy/wrangler.toml` (перевірити `ALLOWED_ORIGINS = "https://berezne-pamyataye.pages.dev"`).
2. Задати секрет через CLI (не зберігати в Git!):
   ```bash
   npx wrangler secret put GITHUB_CLIENT_SECRET --config workers/cms-oauth-proxy/wrangler.toml
   ```
3. Задеплоїти воркер:
   ```bash
   npx wrangler deploy --config workers/cms-oauth-proxy/wrangler.toml
   ```
4. Оновити `src/admin/config.yml`:
   - `base_url: https://cms-oauth-proxy.berezne-pamyataye.workers.dev`
   - `auth_endpoint: oauth/start`
   - узгодити схему полів `config.yml` із шаблонами (див. примітку в [CMS_INSTRUCTIONS.md](CMS_INSTRUCTIONS.md)).

## 3. Cloudflare R2 та `r2-pdf-proxy`

1. Активувати R2 у Cloudflare Dashboard (якщо ще не активовано).
2. Створити бакет і завантажити книгу:
   ```bash
   npx wrangler r2 bucket create berezne-pamyataye-pdf
   npx wrangler r2 object put berezne-pamyataye-pdf/pid-pokrovom-vichnosti.pdf --file=1.pdf
   ```
3. Задеплоїти воркер:
   ```bash
   npx wrangler deploy --config workers/r2-pdf-proxy/wrangler.toml
   ```
4. Оновити `src/_data/metadata.json` (`pdfUrl`) на фактичний URL воркера (`https://<r2-pdf-proxy>.workers.dev/api/pdf/download`) — або підключити маршрут `/api/pdf/*` на основному домені. (`book-reader.js` автоматично читає `data-pdf-url` з `metadata.pdfUrl`.)
5. Перевірити `HEAD` і `Range` (`bytes=0-1023`) запити через `curl -I` / `curl -r 0-1023`.

## 4. Cloudflare Pages і CI

1. Створити/підключити Pages-проєкт `berezne-pamyataye` до `jackdaniells166-wq/berezne-pamyataye`:
   - Production branch: **`master`**
   - Build command: `npm run build:prod`
   - Output directory: `_site`
2. Якщо деплой іде через GitHub Actions (`.github/workflows/pages.yml`), додати репозиторні секрети:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
3. За потреби прив'язати власний домен (DNS, SSL) і оновити:
   - `ALLOWED_ORIGINS` у `workers/cms-oauth-proxy/wrangler.toml`
   - `site_url` / `base_url` / callback URL у GitHub OAuth App та `src/admin/config.yml`
   - `url` у `src/_data/site.json` та `src/_data/metadata.json`.

## 5. Фінальна перевірка та передача

- [ ] Пройти ручні пункти з [TESTING.md](TESTING.md).
- [ ] Переконатися, що в `_headers` немає `immutable` на CSS/JS/`search.json`.
- [ ] Провести приймальний тест: відповідальна особа самостійно додає 1–2 тестові записи через `/admin/` і перевіряє появу сторінок.
- [ ] Передати клієнту інструкцію [CMS_INSTRUCTIONS.md](CMS_INSTRUCTIONS.md) та погодити доступи.
