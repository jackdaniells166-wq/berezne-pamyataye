#!/usr/bin/env python3

content = """---
title: "Про проєкт"
description: "Інформація про меморіальний проєкт «Березнівщина пам'ятає», методологію збору даних, джерела та команду."
layout: "layouts/base.njk"
---

<!-- PAGE HEADER -->
<header class="page-header">
  <div class="page-header__inner">
    <h1 class="page-header__title">Про проєкт</h1>
    <p class="page-header__description">Меморіальна ініціатива «Березнівщина пам'ятає» — у вічну пам'ять про героїв нашої землі</p>
  </div>
</header>

<!-- MISSION -->
<section class="section tile tile--light">
  <div class="container container-narrow">
    <div class="prose" style="max-width: 800px; margin: 0 auto; font-size: var(--type-body); line-height: 1.8; color: var(--color-text);">
      <h2 id="mission" style="font-family: var(--font-family-display); font-weight: var(--font-weight-bold); font-size: var(--type-display-sm); color: var(--color-primary); margin-bottom: var(--space-5); padding-bottom: var(--space-3); border-bottom: 2px solid var(--color-accent);">Місія</h2>
      <p>Проєкт «Березнівщина пам'ятає» створено для вічного збереження пам'яті про воїнів з Березнівської, Малинської та Соснівської територіальних громад Рівненської області, які віддали життя за незалежність, суверенітет та територіальну цілісність України.</p>
      <p>Наша мета — не просто зібрати імена, а відновити обличчя, історії та людські долі за сухими даними реєстрів. Кожен захисник у цьому меморіалі — це життєвий шлях, родина, мрії та жертва, яку не можна забути.</p>
    </div>
  </div>
</section>

<!-- BOOK -->
<section class="section tile tile--cream">
  <div class="container container-narrow">
    <div class="prose" style="max-width: 800px; margin: 0 auto; font-size: var(--type-body); line-height: 1.8; color: var(--color-text);">
      <h2 id="book" style="font-family: var(--font-family-display); font-weight: var(--font-weight-bold); font-size: var(--type-display-sm); color: var(--color-primary); margin-bottom: var(--space-5); padding-bottom: var(--space-3); border-bottom: 2px solid var(--color-accent);">Книга «Під покровом вічності»</h2>
      <p>Основа проєкту — меморіальна книга «Під покровом вічності», що містить біографічні довідки про кожного захисника. Книга видащена у 2024 році та включає інформацію про 416 загиблих захисників.</p>
      <p>Книга доступна для безкоштовного завантаження у форматі PDF.</p>
      <div style="text-align: center; margin: var(--space-8) 0;">
        <a href="/download/" class="btn btn--primary btn--lg">Завантажити книгу (PDF)</a>
      </div>
    </div>
  </div>
</section>

<!-- DATA SOURCES - Fixed readability on white background -->
<section class="section tile tile--light">
  <div class="container container-narrow">
    <div class="prose" style="max-width: 800px; margin: 0 auto; font-size: var(--type-body); line-height: 1.8; color: var(--color-text);">
      <h2 id="data" style="font-family: var(--font-family-display); font-weight: var(--font-weight-bold); font-size: var(--type-display-sm); color: var(--color-primary); margin-bottom: var(--space-5); padding-bottom: var(--space-3); border-bottom: 2px solid var(--color-accent);">Джерела даних</h2>
      <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--space-4);">
        <li style="padding: var(--space-5); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md);">
          <strong style="color: var(--color-primary);">Офіційні реєстри</strong><br>
          <span style="color: var(--color-text-secondary); font-size: var(--type-body-sm);">Урядовий портал «Пам'ять нації», Книга пам'яті України</span>
        </li>
        <li style="padding: var(--space-5); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md);">
          <strong style="color: var(--color-primary);">Дані територіальних громад</strong><br>
          <span style="color: var(--color-text-secondary); font-size: var(--type-body-sm);">Березнівська, Малинська, Соснівська ТГ</span>
        </li>
        <li style="padding: var(--space-5); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md);">
          <strong style="color: var(--color-primary);">Родини захисників та ветерани</strong><br>
          <span style="color: var(--color-text-secondary); font-size: var(--type-body-sm);">Особисті архіві, спогади, фотографії</span>
        </li>
        <li style="padding: var(--space-5); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md);">
          <strong style="color: var(--color-primary);">Архівні документи та преса</strong><br>
          <span style="color: var(--color-text-secondary); font-size: var(--type-body-sm);">Районні архіви, періодичні видання 2014–2024 рр.</span>
        </li>
      </ul>
    </div>
  </div>
</section>

<!-- METHODOLOGY -->
<section class="section tile tile--cream">
  <div class="container container-narrow">
    <div class="prose" style="max-width: 800px; margin: 0 auto; font-size: var(--type-body); line-height: 1.8; color: var(--color-text);">
      <h2 id="methodology" style="font-family: var(--font-family-display); font-weight: var(--font-weight-bold); font-size: var(--type-display-sm); color: var(--color-primary); margin-bottom: var(--space-5); padding-bottom: var(--space-3); border-bottom: 2px solid var(--color-accent);">Методологія</h2>
      <p>Кожна біографія перевірена за кількома незалежними джерелами. Текст біографій презентований <strong>без змін, скорочень або корекцій</strong> — виключно у вербальному вигляді, як у вихідній книзі.</p>
      <p>Порядок роботи з даними:</p>
      <ol style="margin: var(--space-5) 0; padding-left: var(--space-6);">
        <li style="margin-bottom: var(--space-3);">Збір даних з офіційних реєстрів та баз даних</li>
        <li style="margin-bottom: var(--space-3);">Перехресна перевірка з даними територіальних громад</li>
        <li style="margin-bottom: var(--space-3);">Уточнення деталей через родин захисників та побратимів</li>
        <li style="margin-bottom: var(--space-3);">Верифікація фото- та документальних матеріалів</li>
        <li style="margin-bottom: var(--space-3);">Формування уніфікованих біографічних записів</li>
      </ol>
    </div>
  </div>
</section>

<!-- TEAM & CONTACTS -->
<section class="section tile tile--light">
  <div class="container container-narrow">
    <div class="prose" style="max-width: 800px; margin: 0 auto; font-size: var(--type-body); line-height: 1.8; color: var(--color-text);">
      <h2 id="team" style="font-family: var(--font-family-display); font-weight: var(--font-weight-bold); font-size: var(--type-display-sm); color: var(--color-primary); margin-bottom: var(--space-5); padding-bottom: var(--space-3); border-bottom: 2px solid var(--color-accent);">Команда проєкту</h2>
      <p>Проєкт реалізовано за підтримки місцевих громад, волонтерів та потурідних захисників. Ми вдячні кожному, хто допомагав зібрати, перевірити та опублікувати ці історії.</p>

      <h2 id="contacts" style="font-family: var(--font-family-display); font-weight: var(--font-weight-bold); font-size: var(--type-display-sm); color: var(--color-primary); margin-top: var(--space-10); margin-bottom: var(--space-5); padding-bottom: var(--space-3); border-bottom: 2px solid var(--color-accent);">Контакти</h2>
      <p>Якщо ви хочете доповнити інформацію, повідомити про неточності або приєднатися до проєкту:</p>
      <ul style="list-style: none; padding: 0; margin: 0;">
        <li style="padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); display: flex; align-items: center; gap: var(--space-4);">
          <svg class="icon icon--md icon--primary" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
            <polyline points="22,6 12,13 2,6"></polyline>
          </svg>
          <div>
            <strong>Email:</strong><br>
            <a href="mailto:memory@bereznivshchyna.ua" style="color: var(--color-primary);">memory@bereznivshchyna.ua</a>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>
"""

with open('/home/daniel-s/site/src/about/index.njk', 'w') as f:
    f.write(content)
print("Done")