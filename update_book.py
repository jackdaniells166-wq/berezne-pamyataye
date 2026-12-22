#!/usr/bin/env python3

content = """---
title: "Книга «Під покровом вічності»"
description: "Меморіальна книга загиблих захисників Березнівської, Малинської та Соснівської територіальних громад. Завантажити PDF."
layout: "layouts/base.njk"
---

<!-- Book Download Page — Light tile -->
<section class="hero">
  <div class="container container-narrow">
    <h1 class="hero-title">Книга «Під покровом вічності»</h1>
    <p class="hero-subtitle">Меморіальна книга загиблих захисників Березнівської, Малинської та Соснівської територіальних громад</p>

    <div class="book-info" style="text-align:center;padding:var(--space-section) 0;max-width:600px;margin:0 auto;">
      <div style="display:flex;gap:var(--space-xl);justify-content:center;flex-wrap:wrap;margin-bottom:var(--space-xl);color:var(--color-text-muted);font-size:var(--font-size-base);">
        <span>📄 360 сторінок</span>
        <span>📁 73 MB</span>
        <span>🇺🇦 Українською</span>
      </div>
      <p class="lead" style="margin-bottom:var(--space-xl);">Повна біографічна довідка про кожного захисника з Березнівської, Малинської та Соснівської територіальних громад, що віддав життя за Україну.</p>
      <a href="/assets/files/1.pdf" class="btn btn--primary btn-lg" download>Завантажити PDF (73 MB)</a>
      <p style="margin-top:var(--space-lg);font-size:var(--font-size-sm);color:var(--color-text-muted);">Розмір файлу: 73 МБ. Завантаження може тривати декілька секунд.</p>
    </div>
  </div>
</section>

<!-- About the book — Parchment tile -->
<section class="section section--alt">
  <div class="container container-narrow">
    <h2 class="section-title">Про книгу</h2>
    <div class="prose">
      <p>«Під покровом вічності» — це меморіальна книга, створена для збереження пам'яті про загиблих захисників трьох територіальних громад Березнівського району Рівненської області.</p>
      <p>Книга містить біографічні довідки, фотографії та спогади родичів і побратимів про 416 загиблих воїнів, які захищали незалежність та територіальну цілісність України з 2014 року.</p>
      <p>Усі матеріали зібрані з повагою та дячністю до героїв, які віддали найцінніше — своє життя — за майбутнє нашої країни.</p>
    </div>
  </div>
</section>

<!-- Call to action — Dark tile -->
<section class="tile tile--dark" style="text-align:center;">
  <h2 class="tile__headline" style="color:var(--color-body-on-dark);">Пам'ятайте їх ім'я</h2>
  <p class="tile__tagline" style="color:var(--color-body-muted);">Перегляньте меморіал, щоб дізнатися історії кожного захисника</p>
  <div class="tile__actions">
    <a href="/memorial/" class="btn btn--primary btn-lg">Відкрити меморіал</a>
  </div>
</section>
"""

with open('/home/daniel-s/site/src/book/index.njk', 'w') as f:
    f.write(content)
print("Done")