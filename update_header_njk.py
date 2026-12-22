#!/usr/bin/env python3

content = """<!-- Site Header — Sticky, warm white with subtle shadow -->
<header class="site-header" role="banner">
  <div class="header__inner">
    <!-- Brand -->
    <a href="/" class="header__brand" aria-label="Березнівщина пам'ятає — головна">
      <svg class="header__logo" aria-hidden="true" viewBox="0 0 40 40">
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#0D3B34"/>
            <stop offset="100%" style="stop-color:#145249"/>
          </linearGradient>
        </defs>
        <!-- Stylized candle flame / shield-wheat emblem -->
        <path d="M20 4 C16 4, 13 7, 13 11 C13 14, 16 17, 20 28 C24 17, 27 14, 27 11 C27 7, 24 4, 20 4 Z" fill="url(#logoGradient)" opacity="0.9"/>
        <path d="M20 10 C18.5 10, 17.5 11, 17.5 12.5 C17.5 14, 18.5 15, 20 20 C21.5 15, 22.5 14, 22.5 12.5 C22.5 11, 21.5 10, 20 10 Z" fill="#C5A059"/>
        <circle cx="20" cy="11.5" r="2" fill="#FFD700" opacity="0.9"/>
        <!-- Wheat stalks on sides -->
        <path d="M10 18 Q8 14, 6 10 Q7 14, 10 18" stroke="#C5A059" stroke-width="1.5" fill="none" opacity="0.7"/>
        <path d="M30 18 Q32 14, 34 10 Q33 14, 30 18" stroke="#C5A059" stroke-width="1.5" fill="none" opacity="0.7"/>
      </svg>
      <div>
        <span class="header__title">БЕРЕЗНІВЩИНА ПАМ'ЯТАЄ</span>
        <span class="header__subtitle">МЕМОРІАЛЬНИЙ ПРОЄКТ</span>
      </div>
    </a>

    <!-- Desktop Navigation -->
    <nav class="header__nav" aria-label="Основна навігація" role="navigation">
      <ul class="header__nav-list">
        <li class="header__nav-item">
          <a href="/" class="header__nav-link {% if page.url == '/' %}header__nav-link--active{% endif %}" {% if page.url == '/' %}aria-current="page"{% endif %}>Головна</a>
        </li>
        <li class="header__nav-item">
          <a href="/memorial/" class="header__nav-link {% if page.url and '/memorial/' in page.url %}header__nav-link--active{% endif %}" {% if page.url and '/memorial/' in page.url %}aria-current="page"{% endif %}>Меморіал</a>
        </li>
        <li class="header__nav-item">
          <a href="/download/" class="header__nav-link {% if page.url and '/download/' in page.url %}header__nav-link--active{% endif %}" {% if page.url and '/download/' in page.url %}aria-current="page"{% endif %}>Книга</a>
        </li>
        <li class="header__nav-item">
          <a href="/about/" class="header__nav-link {% if page.url and '/about/' in page.url %}header__nav-link--active{% endif %}" {% if page.url and '/about/' in page.url %}aria-current="page"{% endif %}>Про проєкт</a>
        </li>
      </ul>
    </nav>

    <!-- Header Actions: Search + Download Button -->
    <div class="header__actions">
      <!-- Desktop Search Form -->
      <form class="header__search-form" action="/memorial/" method="get" role="search">
        <div class="header__search-input-wrapper">
          <label for="header-search" class="visually-hidden">Пошук захисників</label>
          <input
            type="search"
            id="header-search"
            name="q"
            placeholder="Прізвище, ім'я, громада, звання..."
            class="header__search-input"
            autocomplete="off"
            value="{{ searchQuery or '' }}"
            aria-autocomplete="list"
          >
          <button type="submit" class="header__search-submit" aria-label="Знайти">
            <svg class="header__search-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
        </div>
      </form>

      <!-- Download PDF Button -->
      <a href="/download/" class="btn btn--primary btn--sm header__download-btn">
        <svg class="btn__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
        Завантажити PDF
      </a>

      <!-- Mobile Menu Toggle -->
      <button type="button" class="mobile-menu-toggle" aria-label="Меню" aria-expanded="false" aria-controls="mobile-menu">
        <svg class="icon icon--lg" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>

      <!-- Mobile Search Toggle -->
      <button type="button" class="header__search-toggle" aria-label="Пошук" aria-expanded="false" aria-controls="mobile-search-panel">
        <svg class="icon icon--lg" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </button>
    </div>
  </div>

  <!-- Mobile Search Panel (Slide-down) -->
  <div id="mobile-search-panel" class="mobile-search-panel" role="search" aria-label="Пошук по меморіалу" hidden>
    <form class="mobile-search-panel__form" action="/memorial/" method="get">
      <label for="mobile-search-input" class="visually-hidden">Пошук захисників</label>
      <input
        type="search"
        id="mobile-search-input"
        name="q"
        placeholder="Прізвище, ім'я, громада, звання..."
        class="form-input search-form__input mobile-search-panel__input"
        autocomplete="off"
        value="{{ searchQuery or '' }}"
        aria-autocomplete="list"
      >
      <button type="submit" class="btn btn--primary search-form__submit mobile-search-panel__submit">Знайти</button>
    </form>
  </div>
</header>

<!-- Mobile Menu (Off-canvas) -->
<div id="mobile-menu" class="mobile-menu" role="navigation" aria-label="Мобільне меню" aria-hidden="true">
  <div class="mobile-menu__header">
    <span class="mobile-menu__title">Меню</span>
    <button type="button" class="mobile-menu__close" aria-label="Закрити меню">
      <svg class="icon icon--lg" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  </div>
  <nav class="mobile-menu__nav">
    <ul class="mobile-menu__list">
      <li>
        <a href="/" class="mobile-menu__link {% if page.url == '/' %}mobile-menu__link--active{% endif %}" {% if page.url == '/' %}aria-current="page"{% endif %}>Головна</a>
      </li>
      <li>
        <a href="/memorial/" class="mobile-menu__link {% if page.url and '/memorial/' in page.url %}mobile-menu__link--active{% endif %}" {% if page.url and '/memorial/' in page.url %}aria-current="page"{% endif %}>Меморіал</a>
      </li>
      <li>
        <a href="/download/" class="mobile-menu__link {% if page.url and '/download/' in page.url %}mobile-menu__link--active{% endif %}" {% if page.url and '/download/' in page.url %}aria-current="page"{% endif %}>Книга</a>
      </li>
      <li>
        <a href="/about/" class="mobile-menu__link {% if page.url and '/about/' in page.url %}mobile-menu__link--active{% endif %}" {% if page.url and '/about/' in page.url %}aria-current="page"{% endif %}>Про проєкт</a>
      </li>
    </ul>
  </nav>
  <div class="mobile-menu__actions">
    <form class="mobile-menu__search" action="/memorial/" method="get" role="search">
      <label for="mobile-menu-search" class="visually-hidden">Пошук захисників</label>
      <input
        type="search"
        id="mobile-menu-search"
        name="q"
        placeholder="Прізвище, ім'я, громада, звання..."
        class="form-input mobile-menu__search-input"
        autocomplete="off"
        value="{{ searchQuery or '' }}"
      >
      <button type="submit" class="btn btn--primary btn--sm w-full">Знайти</button>
    </form>
    <a href="/download/" class="btn btn--secondary btn--sm w-full text-center">Завантажити PDF</a>
  </div>
</div>
<div class="mobile-menu__backdrop" aria-hidden="true"></div>
"""

with open('/home/daniel-s/site/src/_includes/partials/header.njk', 'w') as f:
    f.write(content)
print("Done")