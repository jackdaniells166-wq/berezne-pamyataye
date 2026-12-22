#!/usr/bin/env python3

content = """---
title: "Березнівщина пам'ятає"
description: "Меморіальний проєкт у пам'ять про загиблих захисників Березнівської, Малинської та Соснівської територіальних громад. Книга «Під покровом вічності»."
layout: "layouts/base.njk"
---

<!-- Hero — Full-bleed light tile (canvas) -->
<section class="hero">
  <div class="container">
    <h1 class="hero-title">Березнівщина пам'ятає</h1>
    <p class="hero-book">Книга «Під покровом вічності»</p>
    <div class="hero-actions">
      <a href="/memorial/" class="btn btn--primary btn-lg">Меморіал захисників</a>
      <a href="/download/" class="btn btn--secondary btn-lg">Завантажити книгу</a>
    </div>
  </div>
</section>

<!-- Sections — Cards grid (only 2 cards) -->
<section class="section">
  <div class="container container-narrow">
    <h2 class="section-title">Розділи сайту</h2>
    <div class="defenders-grid" style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); max-width: 720px;">
      <article class="card">
        <div class="card__content">
          <svg class="card-icon" aria-hidden="true" style="width:48px;height:48px;color:var(--color-primary);margin-bottom:var(--space-md);"><use href="/assets/svg/sprite.svg#icon-search"></use></svg>
          <h3 class="card__name">Меморіал</h3>
          <p style="color:var(--color-text-muted);margin-bottom:var(--space-lg);">Пошук та перегляд біографій загиблих захисників за ім'ям, прізвищем або громадою.</p>
          <a href="/memorial/" class="btn btn--primary">Перейти до меморіалу</a>
        </div>
      </article>
      <article class="card">
        <div class="card__content">
          <svg class="card-icon" aria-hidden="true" style="width:48px;height:48px;color:var(--color-primary);margin-bottom:var(--space-md);"><use href="/assets/svg/sprite.svg#icon-book"></use></svg>
          <h3 class="card__name">Книга</h3>
          <p style="color:var(--color-text-muted);margin-bottom:var(--space-lg);">Меморіальна книга «Під покровом вічності» — біографії, фотографії та спогади про загиблих захисників.</p>
          <a href="/download/" class="btn btn--primary">Завантажити PDF</a>
        </div>
      </article>
    </div>
  </div>
</section>
"""

with open('/home/daniel-s/site/src/index.njk', 'w') as f:
    f.write(content)
print("Done")