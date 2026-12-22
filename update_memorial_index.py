#!/usr/bin/env python3

content = """---
title: "Меморіал захисників"
description: "Пошук та перегляд біографій загиблих захисників Березнівської, Малинської та Соснівської територіальних громад."
layout: "layouts/base.njk"
pagination:
  data: collections.defenders
  size: 20
  alias: defenders
  addAllPagesToCollections: true
permalink: "/memorial/{% if pagination.pageNumber > 0 %}page-{{ pagination.pageNumber + 1 }}/{% else %}index.html{% endif %}"
---

<!-- PAGE HEADER -->
<header class="page-header">
  <div class="page-header__inner">
    <h1 class="page-header__title">Меморіал захисників</h1>
    <p class="page-header__description">У вічну пам'ять про воїнів Березнівської, Малинської та Соснівської територіальних громад, що віддали життя за незалежність України</p>
  </div>
</header>

<!-- MEMORIAL CONTENT -->
<section class="section tile tile--light">
  <div class="container">
    <!-- Toolbar with Search and Filters -->
    <div class="memorial-toolbar" style="display: flex; flex-wrap: wrap; gap: var(--space-4); justify-content: space-between; align-items: center; margin-bottom: var(--space-8); padding: var(--space-5); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg);">
      <form class="search-form" action="/memorial/" method="get" role="search" style="flex: 1; min-width: 280px;">
        <label for="search-input" class="visually-hidden">Пошук захисників</label>
        <input type="search" id="search-input" name="q" placeholder="Пошук за ім'ям, прізвищем, громадою..." class="form-input search-form__input" autocomplete="off" value="{{ searchQuery or '' }}">
        <button type="submit" class="btn btn--primary search-form__submit">Знайти</button>
      </form>
      <div class="filter-group" style="display: flex; align-items: center; gap: var(--space-3);">
        <label for="hromada-filter" class="visually-hidden">Фільтр за громадою</label>
        <select id="hromada-filter" name="hromada" class="form-select filter-select" style="min-width: 200px;">
          <option value="">Усі громади</option>
          <option value="Березнівська" {% if hromadaFilter == "Березнівська" %}selected{% endif %}>Березнівська</option>
          <option value="Малинська" {% if hromadaFilter == "Малинська" %}selected{% endif %}>Малинська</option>
          <option value="Соснівська" {% if hromadaFilter == "Соснівська" %}selected{% endif %}>Соснівська</option>
        </select>
      </div>
    </div>

    <!-- Search Results Container for Client-side Search -->
    <div id="search-results" class="search-results" hidden role="listbox" aria-label="Результати пошуку"></div>

    {% if defenders and defenders.length > 0 %}
    <div class="grid-auto" role="list" aria-label="Список захисників">
      {% for defender in defenders %}
      <article class="memorial-card" role="listitem">
        <a href="/memorial/{{ defender.data.slug }}/" class="memorial-card__link-wrapper" style="text-decoration: none; color: inherit; display: flex; flex-direction: column; height: 100%;">
          <div class="memorial-card__image">
            {% if defender.photo %}
            <img src="{{ defender.photo }}" alt="" loading="lazy">
            {% else %}
            <div class="memorial-card__placeholder" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <span>Фото відсутнє</span>
            </div>
            {% endif %}
          </div>
          <div class="memorial-card__content">
            <h3 class="memorial-card__name">{{ defender.data.surname }} {{ defender.data.givenName }} {{ defender.data.patronymic }}</h3>
            <div class="memorial-card__meta">
              <span class="memorial-card__hromada">{{ defender.data.hromada or '—' }}</span>
              {% if defender.data.deathDate %}
              <time class="memorial-card__date" datetime="{{ defender.data.deathDate | dateISO }}">{{ defender.data.deathDate | dateUA }}</time>
              {% endif %}
            </div>
            {% if defender.data.rank %}
            <p class="memorial-card__rank">{{ defender.data.rank }}</p>
            {% endif %}
          </div>
        </a>
      </article>
      {% endfor %}
    </div>

    <!-- Pagination -->
    <nav class="pagination" aria-label="Навігація по сторінках">
      {% if pagination.href.previous %}
      <a href="{{ pagination.href.previous }}" class="pagination__link">← Попередня</a>
      {% endif %}
      <span class="pagination__current">Сторінка {{ pagination.pageNumber + 1 }} з {{ pagination.pages.length }}</span>
      {% if pagination.href.next %}
      <a href="{{ pagination.href.next }}" class="pagination__link">Наступна →</a>
      {% endif %}
    </nav>
    {% else %}
    <div class="empty-state">
      <svg class="empty-state__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        <line x1="15" y1="9" x2="9" y2="15"></line>
        <line x1="9" y1="9" x2="15" y2="15"></line>
      </svg>
      <h3 class="empty-state__title">Захисників не знайдено</h3>
      <p class="empty-state__text">За вашим запитом нічого не знайдено. Спробуйте змінити параметри пошуку або фільтр.</p>
      <a href="/memorial/" class="btn btn--primary">Скинути фільтри</a>
    </div>
    {% endif %}
  </div>
</section>

<script type="module">
  import { SearchUI } from '/assets/js/search.js';

  document.addEventListener('DOMContentLoaded', async () => {
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    const defendersGrid = document.querySelector('.grid-auto');
    const pagination = document.querySelector('.pagination');
    const emptyState = document.querySelector('.empty-state');

    if (!searchInput || !searchResults) return;

    try {
      const response = await fetch('/assets/search.json');
      if (!response.ok) throw new Error('Failed to load search index');

      const indexJSON = await response.text();
      const { loadSearchIndex } = await import('/assets/js/search.js');
      const index = await loadSearchIndex(indexJSON);

      const searchUI = new SearchUI(index, searchResults, { input: searchInput });

      const originalSelectCurrent = searchUI.selectCurrent.bind(searchUI);
      searchUI.selectCurrent = function() {
        if (this.selectedIndex >= 0 && this.selectedIndex < this.currentResults.length) {
          const result = this.currentResults[this.selectedIndex];
          window.location.href = `/memorial/${result.slug}/`;
        }
      };

      const originalSearch = searchUI.search.bind(searchUI);
      searchUI.search = function(query) {
        originalSearch(query);
        if (query && query.length >= 1) {
          if (defendersGrid) defendersGrid.style.display = 'none';
          if (pagination) pagination.style.display = 'none';
          if (emptyState) emptyState.style.display = 'none';
        } else {
          if (defendersGrid) defendersGrid.style.display = '';
          if (pagination) pagination.style.display = '';
        }
      };

      const originalClear = searchUI.clear.bind(searchUI);
      searchUI.clear = function() {
        originalClear();
        if (defendersGrid) defendersGrid.style.display = '';
        if (pagination) pagination.style.display = '';
      };

    } catch (error) {
      console.error('Failed to initialize search:', error);
    }
  });
</script>
"""

with open('/home/daniel-s/site/src/memorial/index.njk', 'w') as f:
    f.write(content)
print("Done")