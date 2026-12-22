#!/usr/bin/env python3

content = """<!-- Global Nav — Apple style: true black, 44px, nav-link typography -->
<header class="site-header" role="banner">
  <div class="header-inner">
    <a href="/" class="site-logo" aria-label="Березнівщина пам'ятає — головна">
      <svg class="logo-icon" aria-hidden="true"><use href="/assets/svg/sprite.svg#logo-main"></use></svg>
      <span class="logo-text">Березнівщина пам'ятає</span>
    </a>

    <nav class="header-nav" aria-label="Основна навігація">
      <a href="/memorial/" class="nav-link {% if page.url and page.url.startswith('/memorial/') %}current{% endif %}" {% if page.url and page.url.startswith('/memorial/') %}aria-current="page"{% endif %}>Меморіал</a>
      <a href="/about/" class="nav-link {% if page.url and page.url.startswith('/about/') %}current{% endif %}" {% if page.url and page.url.startswith('/about/') %}aria-current="page"{% endif %}>Про проєкт</a>
      <a href="/download/" class="nav-link {% if page.url and page.url.startswith('/download/') %}current{% endif %}" {% if page.url and page.url.startswith('/download/') %}aria-current="page"{% endif %}>Завантажити</a>
    </nav>

    <div class="header-actions">
      <button type="button" class="search-toggle" aria-label="Пошук" aria-expanded="false" aria-controls="search-panel">
        <svg class="icon-search" aria-hidden="true"><use href="/assets/svg/sprite.svg#icon-search"></use></svg>
      </button>
    </div>
  </div>

  <!-- Search Panel — Frosted glass dropdown -->
  <div id="search-panel" class="search-panel" role="search" aria-label="Пошук по меморіалу" hidden>
    <form class="search-form" action="/memorial/" method="get">
      <label for="header-search-input" class="visually-hidden">Пошук захисників</label>
      <input type="search" id="header-search-input" name="q" placeholder="Пошук за ім'ям, прізвищем, громадою..." class="search-input" autocomplete="off" aria-autocomplete="list">
      <button type="submit" class="btn btn--primary search-submit">Знайти</button>
      <button type="button" class="search-close" aria-label="Закрити пошук"><svg class="icon-close" aria-hidden="true"><use href="/assets/svg/sprite.svg#icon-close"></use></svg></button>
    </form>
    <div id="header-search-results" class="search-results" role="listbox" aria-label="Результати пошуку" aria-live="polite"></div>
  </div>
</header>
"""

with open('/home/daniel-s/site/src/_includes/partials/header.njk', 'w') as f:
    f.write(content)
print("Done")