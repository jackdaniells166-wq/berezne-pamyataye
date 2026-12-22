#!/usr/bin/env python3

content = """<!-- Footer — Dense parchment, relaxed leading (Apple signature) -->
<footer class="site-footer" role="contentinfo">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="/" class="footer-logo" aria-label="Березнівщина пам'ятає — головна">
          <svg class="logo-icon" aria-hidden="true"><use href="/assets/svg/sprite.svg#logo-main"></use></svg>
          <span class="logo-text">Березнівщина пам'ятає</span>
        </a>
        <p class="footer-tagline">Пам'ять про тих, хто дав життя за Україну</p>
      </div>

      <nav class="footer-nav" aria-label="Навігація по сайту">
        <h2 class="footer-heading">Розділи</h2>
        <ul class="footer-links">
          <li><a href="/memorial/" class="footer-link">Меморіал захисників</a></li>
          <li><a href="/about/" class="footer-link">Про проєкт</a></li>
          <li><a href="/download/" class="footer-link">Завантажити PDF</a></li>
        </ul>
      </nav>

      <div class="footer-info">
        <h2 class="footer-heading">Інформація</h2>
        <ul class="footer-links">
          <li><a href="/about/#data" class="footer-link">Джерела даних</a></li>
          <li><a href="/about/#methodology" class="footer-link">Методологія</a></li>
          <li><a href="/about/#contacts" class="footer-link">Контакти</a></li>
        </ul>
      </div>

      <div class="footer-meta">
        <h2 class="footer-heading">Книга</h2>
        <p class="footer-book">«Під покровом вічності»</p>
        <p class="footer-book-meta">Меморіальна книга загиблих захисників Березнівської, Малинської та Соснівської територіальних громад</p>
        <a href="/download/" class="btn btn--secondary footer-download">Завантажити книгу (PDF)</a>
      </div>
    </div>

    <div class="footer-bottom">
      <p class="copyright">&copy; {{ metadata.year }} Березнівщина пам'ятає. Усі права захищені.</p>
      <p class="attribution">Сайт розроблено з повагою до пам'яті захисників</p>
    </div>
  </div>
</footer>
"""

with open('/home/daniel-s/site/src/_includes/partials/footer.njk', 'w') as f:
    f.write(content)
print("Done")