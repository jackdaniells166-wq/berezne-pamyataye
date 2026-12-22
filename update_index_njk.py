#!/usr/bin/env python3

content = """---
title: "Березнівщина пам'ятає"
description: "Меморіальний проєкт у пам'ять про загиблих захисників Березнівської, Малинської та Соснівської територіальних громад. Книга «Під покровом вічності»."
layout: "layouts/base.njk"
---

<!-- HERO SECTION -->
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__pattern" aria-hidden="true"></div>
  <div class="hero__content">
    <p class="hero__overline" id="hero-overline">
      <span>МЕМОРІАЛЬНИЙ ПРОЄКТ ТА КНИГА ПАМ'ЯТІ</span>
    </p>
    <h1 class="hero__title" id="hero-title">Березнівщина пам'ятає</h1>
    <p class="hero__subtitle">Книга «Під покровом вічності»</p>
    <p class="hero__description">Присвячується загиблим захисникам Березнівської, Малинської та Соснівської територіальних громад Рівненської області, які віддали життя за незалежність України.</p>

    <!-- Hero Search Form -->
    <form class="hero__search search-form" action="/memorial/" method="get" role="search">
      <label for="hero-search" class="visually-hidden">Пошук захисника</label>
      <input
        type="search"
        id="hero-search"
        name="q"
        placeholder="Прізвище, ім'я, громада, військове звання або підрозділ..."
        class="form-input search-form__input"
        autocomplete="off"
        aria-autocomplete="list"
      >
      <button type="submit" class="btn btn--primary search-form__submit">
        <svg class="btn__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        Знайти воїна
      </button>
    </form>

    <!-- Hero Actions -->
    <div class="hero__actions">
      <a href="/memorial/" class="btn btn--outline-light btn--lg">Меморіал захисників</a>
      <a href="/download/" class="btn btn--secondary btn--lg">Завантажити книгу (PDF)</a>
    </div>
  </div>
</section>

<!-- INFO BAR -->
<div class="info-bar" aria-label="Статистика проєкту">
  <ul class="info-bar__list">
    <li class="info-bar__item">
      <svg class="icon icon--md icon--primary" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
      </svg>
      <span>3 громади · <strong>Березнівська, Малинська, Соснівська</strong></span>
    </li>
    <li class="info-bar__divider" aria-hidden="true"></li>
    <li class="info-bar__item">
      <svg class="icon icon--md icon--primary" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
        <polyline points="10 9 9 9 8 9"></polyline>
      </svg>
      <span><strong>{{ collections.defenders | length }}</strong> біографій та спогадів</span>
    </li>
    <li class="info-bar__divider" aria-hidden="true"></li>
    <li class="info-bar__item">
      <svg class="icon icon--md icon--primary" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
        <path d="M6.5 17H20"></path>
        <path d="M12.5 17V12A2.5 2.5 0 0 1 15 9.5H20"></path>
      </svg>
      <span>Меморіальна книга «Під покровом вічності»</span>
    </li>
  </ul>
</div>

<!-- SECTIONS GRID -->
<section class="section tile tile--light" aria-labelledby="sections-title">
  <div class="container">
    <header class="section-header">
      <h2 class="section-header__title" id="sections-title">Розділи проєкту</h2>
      <p class="section-header__description">Оберіть напрямок, щоб дізнатися більше про нашу місію та знайти потрібну інформацію</p>
    </header>

    <div class="grid-3">
      <!-- Card 1: Memorial -->
      <article class="card">
        <div class="card__inner">
          <svg class="card__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <h3 class="card__title">Меморіал захисників</h3>
          <p class="card__text">Пошук та перегляд біографій загиблих захисників за ім'ям, прізвищем, громадою, військовим званням або підрозділом.</p>
          <a href="/memorial/" class="card__link">
            Перейти до меморіалу
            <svg class="btn__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </a>
        </div>
      </article>

      <!-- Card 2: Book (Accent) -->
      <article class="card card--accent">
        <div class="card__inner">
          <svg class="card__icon card__icon--gold" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 17H20"></path>
            <path d="M12.5 17V12A2.5 2.5 0 0 1 15 9.5H20"></path>
            <line x1="6.5" y1="12" x2="15" y2="12" stroke-dasharray="4 2"></line>
          </svg>
          <h3 class="card__title">Книга «Під покровом вічності»</h3>
          <p class="card__text">Меморіальна книга з біографіями, фотографіями та спогадами родин і побратимів про 416 загиблих воїнів наших громад.</p>
          <a href="/download/" class="card__link" style="color: var(--color-text-inverse); border-bottom-color: var(--color-text-inverse);">
            Завантажити PDF
            <svg class="btn__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
          </a>
        </div      </article>

      <!-- Card 3: About -->
      <article class="card">
        <div class="card__inner">
          <svg class="card__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
          <h3 class="card__title">Про проєкт та джерела</h3>
          <p class="card__text">Історія створення меморіалу, методологія збору даних, архівні джерела та контакти для родин захисників.</p>
          <a href="/about/" class="card__link">
            Читати про проєкт
            <svg class="btn__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </a>
        </div>
      </article>
    </div>
  </div>
</section>

<!-- FEATURED DEFENDERS -->
<section class="section tile tile--cream" aria-labelledby="featured-title">
  <div class="container">
    <header class="section-header">
      <h2 class="section-header__title" id="featured-title">Вічна пам'ять героям · Березнівщина пам'ятає</h2>
      <p class="section-header__description">Декілька історій із меморіалу — кожне життя, що змінило історію</p>
    </header>

    <div class="grid-auto" id="featured-defenders">
      <!-- Populated by JavaScript from defenders collection -->
    </div>

    <div class="text-center mt-8">
      <a href="/memorial/" class="btn btn--outline btn--lg">Увесь меморіал захисників</a>
    </div>
  </div>
</section>

<!-- Inline script to populate featured defenders -->
<script>
document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('featured-defenders');
  if (!container) return;

  try {
    const response = await fetch('/assets/search.json');
    if (!response.ok) throw new Error('Failed to load');
    const data = await response.json();

    // Filter defenders with valid data and photos first
    const withPhotos = data.filter(d => d.photo && d.surname && d.givenName);
    const withoutPhotos = data.filter(d => !d.photo && d.surname && d.givenName);
    const allValid = [...withPhotos, ...withoutPhotos];

    // Take first 4
    const featured = allValid.slice(0, 4);

    featured.forEach(defender => {
      const card = document.createElement('article');
      card.className = 'memorial-card';
      card.innerHTML = `
        <a href="/memorial/${defender.slug}/" class="memorial-card__link-wrapper" style="text-decoration: none; color: inherit; display: flex; flex-direction: column; height: 100%;">
          <div class="memorial-card__image">
            ${defender.photo
              ? `<img src="${defender.photo}" alt="" loading="lazy">`
              : `<div class="memorial-card__placeholder" aria-hidden="true">
                   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                     <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                     <circle cx="12" cy="7" r="4"></circle>
                   </svg>
                   <span>Фото відсутнє</span>
                 </div>`
            }
          </div>
          <div class="memorial-card__content">
            <h3 class="memorial-card__name">${defender.surname} ${defender.givenName} ${defender.patronymic || ''}</h3>
            <div class="memorial-card__meta">
              <span class="memorial-card__hromada">${defender.hromada || '—'}</span>
              ${defender.deathDate ? `<time class="memorial-card__date" datetime="${defender.deathDate}">${new Date(defender.deathDate).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })}</time>` : ''}
            </div>
            ${defender.rank ? `<p class="memorial-card__rank">${defender.rank}</p>` : ''}
          </div>
        </a>
      `;
      container.appendChild(card);
    });
  } catch (error) {
    console.error('Failed to load featured defenders:', error);
    container.innerHTML = '<p class="text-muted" style="grid-column: 1/-1; text-align: center; padding: var(--space-8);">Не вдалося завантажити обраних захисників</p>';
  }
});
</script>
"""

with open('/home/daniel-s/site/src/index.njk', 'w') as f:
    f.write(content)
print("Done")