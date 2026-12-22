#!/usr/bin/env python3

content = """---
title: "{{ defender.data.surname }} {{ defender.data.givenName }} {{ defender.data.patronymic }}"
description: "Біографія захисника {{ defender.data.surname }} {{ defender.data.givenName }} {{ defender.data.patronymic }} — Меморіал Березнівщини."
layout: "layouts/base.njk"
pagination:
  data: collections.defenders
  size: 1
  alias: defender
  addAllPagesToCollections: false
permalink: "/memorial/{{ defender.data.slug }}/"
---

<!-- DEFENDER PAGE -->
<article class="defender-page">
  <!-- Header with Photo and Meta -->
  <header class="defender-header on-dark">
    <nav class="defender-breadcrumb" aria-label="Хлібні крихти">
      <ol class="defender-breadcrumb__list">
        <li class="defender-breadcrumb__item">
          <a href="/" class="defender-breadcrumb__link">Головна</a>
        </li>
        <li class="defender-breadcrumb__separator" aria-hidden="true">/</li>
        <li class="defender-breadcrumb__item">
          <a href="/memorial/" class="defender-breadcrumb__link">Меморіал</a>
        </li>
        <li class="defender-breadcrumb__separator" aria-hidden="true">/</li>
        <li class="defender-breadcrumb__current defender-breadcrumb__item" aria-current="page">
          {{ defender.data.surname }} {{ defender.data.givenName }}
        </li>
      </ol>
    </nav>

    <div class="defender-hero">
      <!-- Photo -->
      <div class="defender-photo-lg" aria-hidden="true">
        {% if defender.photo %}
        <img src="{{ defender.photo }}" alt="{{ defender.data.surname }} {{ defender.data.givenName }} {{ defender.data.patronymic }}" loading="eager">
        {% else %}
        <div class="defender-photo-lg__placeholder" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>Фото відсутнє</span>
        </div>
        {% endif %}
      </div>

      <!-- Name and Meta -->
      <div>
        <h1 class="hero__title" style="font-size: clamp(2rem, 4vw, 2.75rem); margin-bottom: var(--space-3); color: var(--color-text-inverse);">
          {{ defender.data.surname }} {{ defender.data.givenName }} {{ defender.data.patronymic }}
        </h1>

        <div class="defender-meta">
          {% if defender.data.hromada %}
          <div class="defender-meta__item">
            <span class="defender-meta__label">Громада</span>
            <span class="defender-meta__value">{{ defender.data.hromada }}</span>
          </div>
          {% endif %}
          {% if defender.data.rank %}
          <div class="defender-meta__item">
            <span class="defender-meta__label">Звання</span>
            <span class="defender-meta__value">{{ defender.data.rank }}</span>
          </div>
          {% endif %}
          {% if defender.data.unit %}
          <div class="defender-meta__item">
            <span class="defender-meta__label">Підрозділ</span>
            <span class="defender-meta__value">{{ defender.data.unit }}</span>
          </div>
          {% endif %}
          {% if defender.data.birthDate %}
          <div class="defender-meta__item">
            <span class="defender-meta__label">Народився</span>
            <span class="defender-meta__value">{{ defender.data.birthDate | dateUA }}</span>
          </div>
          {% endif %}
          {% if defender.data.deathDate %}
          <div class="defender-meta__item">
            <span class="defender-meta__label">Помер</span>
            <span class="defender-meta__value">{{ defender.data.deathDate | dateUA }}</span>
          </div>
          {% endif %}
          {% if defender.data.burialPlace %}
          <div class="defender-meta__item">
            <span class="defender-meta__label">Поховано</span>
            <span class="defender-meta__value">{{ defender.data.burialPlace }}</span>
          </div>
          {% endif %}
        </div>

        {% if defender.data.awards %}
        <div class="defender-awards">
          <h3 class="defender-awards__title">Нагороди</h3>
          <div class="defender-awards__list">{{ defender.data.awards | safe }}</div>
        </div>
        {% endif %}
      </div>
    </div>
  </header>

  <!-- Content: Biography, Burial, Source -->
  <div class="defender-content">
    <div class="defender-main">
      {% if defender.data.biography %}
      <section class="defender-section" aria-labelledby="bio-title">
        <h2 class="defender-section__title" id="bio-title">Біографія</h2>
        <div class="defender-bio">{{ defender.data.biography | safe }}</div>
      </section>
      {% endif %}

      {% if defender.data.burialDetails %}
      <section class="defender-section" aria-labelledby="burial-title">
        <h2 class="defender-section__title" id="burial-title">Місце поховання</h2>
        <div class="defender-burial">{{ defender.data.burialDetails | safe }}</div>
      </section>
      {% endif %}

      {% if defender.data.source %}
      <section class="defender-section" aria-labelledby="source-title">
        <h2 class="defender-section__title" id="source-title">Джерело</h2>
        <p class="defender-source">{{ defender.data.source | safe }}</p>
      </section>
      {% endif %}
    </div>

    <!-- Sidebar: Navigation to prev/next -->
    <aside class="defender-sidebar" style="display: flex; flex-direction: column; gap: var(--space-4);">
      <div class="card" style="padding: var(--space-5);">
        <h3 style="font-family: var(--font-family-display); font-weight: var(--font-weight-semibold); font-size: var(--type-display-sm); color: var(--color-primary); margin-bottom: var(--space-4);">Навігація</h3>
        <nav class="defender-nav" aria-label="Навігація по біографіях">
          {% if defender.prev %}
          <a href="/memorial/{{ defender.prev.data.slug }}/" class="defender-nav__link defender-nav--prev">
            <span class="defender-nav__label">Попередній</span>
            <span class="defender-nav__name">{{ defender.prev.data.surname }} {{ defender.prev.data.givenName }}</span>
            <svg class="defender-nav__icon icon--md" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </a>
          {% else %}
          <div style="opacity: 0.3; min-width: 180px;"></div>
          {% endif %}
          {% if defender.next %}
          <a href="/memorial/{{ defender.next.data.slug }}/" class="defender-nav__link defender-nav--next">
            <span class="defender-nav__label">Наступний</span>
            <span class="defender-nav__name">{{ defender.next.data.surname }} {{ defender.next.data.givenName }}</span>
            <svg class="defender-nav__icon icon--md" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </a>
          {% else %}
          <div style="opacity: 0.3; min-width: 180px;"></div>
          {% endif %}
        </nav>
      </div>

      <a href="/memorial/" class="btn btn--outline btn--lg" style="text-align: center;">Увесь меморіал</a>
      <a href="/download/" class="btn btn--secondary btn--lg" style="text-align: center;">Завантажити книгу</a>
    </aside>
  </div>
</article>
"""

with open('/home/daniel-s/site/src/memorial/slug.njk', 'w') as f:
    f.write(content)
print("Done")