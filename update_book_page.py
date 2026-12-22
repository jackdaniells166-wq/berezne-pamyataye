#!/usr/bin/env python3

content = """---
title: "Книга «Під покровом вічності»"
description: "Меморіальна книга загиблих захисників Березнівської, Малинської та Соснівської територіальних громад. Завантажити PDF."
layout: "layouts/base.njk"
---

<!-- BOOK DOWNLOAD PAGE -->
<header class="page-header">
  <div class="page-header__inner">
    <h1 class="page-header__title">Книга «Під покровом вічності»</h1>
    <p class="page-header__description">Меморіальна книга загиблих захисників Березнівської, Малинської та Соснівської територіальних громад Рівненської області</p>
  </div>
</header>

<section class="section tile tile--light">
  <div class="container container-narrow" style="text-align: center; max-width: 640px;">
    <div style="margin-bottom: var(--space-10);">
      <svg class="icon icon--xl icon--primary" aria-hidden="true" style="margin-bottom: var(--space-6);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
        <path d="M6.5 17H20"></path>
        <path d="M12.5 17V12A2.5 2.5 0 0 1 15 9.5H20"></path>
        <line x1="6.5" y1="12" x2="15" y2="12" stroke-dasharray="4 2"></line>
      </svg>
      <h2 style="font-family: var(--font-family-display); font-weight: var(--font-weight-bold); font-size: clamp(1.75rem, 3.5vw, 2.25rem); color: var(--color-primary); margin-bottom: var(--space-4);">Завантажити меморіальну книгу</h2>
      <p style="font-size: var(--type-body-lg); color: var(--color-text-muted); margin-bottom: var(--space-8); line-height: 1.7;">Повна біографічна довідка про кожного захисника з трьох територіальних громад, що віддав життя за Україну з 2014 року.</p>

      <div style="display: flex; flex-wrap: wrap; gap: var(--space-5); justify-content: center; margin-bottom: var(--space-8); color: var(--color-text-muted); font-size: var(--type-body-sm);">
        <span>📄 360 сторінок</span>
        <span>📁 73 MB</span>
        <span>🇺🇦 Українською</span>
      </div>

      <a href="/assets/files/1.pdf" class="btn btn--primary btn--lg" download>
        <svg class="btn__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
        Завантажити PDF (73 MB)
      </a>

      <p style="margin-top: var(--space-6); font-size: var(--type-body-sm); color: var(--color-text-muted);">Розмір файлу: 73 МБ. Завантаження може тривати декілька секунд.</p>
    </div>
  </div>
</section>

<!-- About the Book -->
<section class="section tile tile--cream">
  <div class="container container-narrow">
    <header class="section-header">
      <h2 class="section-header__title">Про книгу</h2>
      <p class="section-header__description">Меморіальна книга «Під покровом вічності» — це урочистий попеченний акт пам'яті про героїв нашої землі</p>
    </header>

    <div class="prose" style="max-width: 800px; margin: 0 auto; font-size: var(--type-body); line-height: 1.8; color: var(--color-text);">
      <p>«Під покровом вічності» — це меморіальна книга, створена для вічного збереження пам'яті про загиблих захисників трьох територіальних громад Березнівського району Рівненської області: Березнівської, Малинської та Соснівської.</p>
      <p>Книга містить біографічні довідки, фотографії та спогади родичів і побратимів про 416 загиблих воїнів, які захищали незалежність та територіальну цілісність України з 2014 року.</p>
      <p>Усі матеріали зібрані з глибокою повагою та дячністю до героїв, які віддали найцінніше — своє життя — за майбутнє нашої країни. Кожна біографія перевірена за кількома незалежними джерелами та презентована без змін, скорочень або корекцій — виключно у вербальному вигляді, як у вихідній книзі.</p>
    </div>
  </div>
</section>

<!-- CTA -->
<section class="tile tile--dark" style="text-align: center;">
  <div class="tile__inner">
    <h2 class="tile__headline" style="color: var(--color-text-inverse);">Пам'ятайте їх ім'я</h2>
    <p class="tile__tagline" style="color: rgba(245, 241, 232, 0.8);">Перегляньте меморіал, щоб дізнатися історії кожного захисника</p>
    <div class="tile__actions">
      <a href="/memorial/" class="btn btn--outline-light btn--lg">Відкрити меморіал</a>
    </div>
  </div>
</section>
"""

with open('/home/daniel-s/site/src/book/index.njk', 'w') as f:
    f.write(content)
print("Done")