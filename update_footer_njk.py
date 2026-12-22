#!/usr/bin/env python3

content = """<!-- Site Footer — Deep Emerald with Gold Accent -->
<footer class="site-footer" role="contentinfo">
  <div class="footer__grid">
    <!-- Brand Column -->
    <div class="footer__brand">
      <a href="/" class="footer__logo" aria-label="Березнівщина пам'ятає — головна">
        <svg class="footer__logo-icon" aria-hidden="true" viewBox="0 0 40 40">
          <defs>
            <linearGradient id="footerLogoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#0D3B34"/>
              <stop offset="100%" style="stop-color:#145249"/>
            </linearGradient>
          </defs>
          <path d="M20 4 C16 4, 13 7, 13 11 C13 14, 16 17, 20 28 C24 17, 27 14, 27 11 C27 7, 24 4, 20 4 Z" fill="url(#footerLogoGradient)" opacity="0.9"/>
          <path d="M20 10 C18.5 10, 17.5 11, 17.5 12.5 C17.5 14, 18.5 15, 20 20 C21.5 15, 22.5 14, 22.5 12.5 C22.5 11, 21.5 10, 20 10 Z" fill="#C5A059"/>
          <circle cx="20" cy="11.5" r="2" fill="#FFD700" opacity="0.9"/>
          <path d="M10 18 Q8 14, 6 10 Q7 14, 10 18" stroke="#C5A059" stroke-width="1.5" fill="none" opacity="0.7"/>
          <path d="M30 18 Q32 14, 34 10 Q33 14, 30 18" stroke="#C5A059" stroke-width="1.5" fill="none" opacity="0.7"/>
        </svg>
        <span class="footer__logo-text">БЕРЕЗНІВЩИНА ПАМ'ЯТАЄ</span>
      </a>
      <p class="footer__tagline">У вічну пам'ять про героїв, що віддали життя за Україну</p>
    </div>

    <!-- Navigation Column -->
    <nav class="footer__nav" aria-label="Розділи сайту">
      <h2 class="footer__nav-title">Розділи</h2>
      <ul class="footer__links">
        <li><a href="/memorial/" class="footer__link">Меморіал захисників</a></li>
        <li><a href="/about/" class="footer__link">Про проєкт</a></li>
        <li><a href="/download/" class="footer__link">Завантажити PDF</a></li>
      </ul>
    </nav>

    <!-- Information Column -->
    <div class="footer__nav" aria-label="Інформація">
      <h2 class="footer__nav-title">Інформація</h2>
      <ul class="footer__links">
        <li><a href="/about/#data" class="footer__link">Джерела даних</a></li>
        <li><a href="/about/#methodology" class="footer__link">Методологія</a></li>
        <li><a href="/about/#contacts" class="footer__link">Контакти</a></li>
      </ul>
    </div>

    <!-- Book Column -->
    <div class="footer__nav" aria-label="Книга">
      <h2 class="footer__nav-title">Книга</h2>
      <p class="footer__book-title">«Під покровом вічності»</p>
      <p class="footer__book-meta">Меморіальна книга загиблих захисників Березнівської, Малинської та Соснівської територіальних громад Рівненської області</p>
      <a href="/download/" class="btn btn--outline-light btn--sm footer__download">
        <svg class="btn__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
        Завантажити книгу (PDF)
      </a>
    </div>
  </div>

  <div class="footer__bottom">
    <p class="footer__copyright">&copy; {{ metadata.year }} Березнівщина пам'ятає. Усі права захищені.</p>
  </div>
</footer>
"""

with open('/home/daniel-s/site/src/_includes/partials/footer.njk', 'w') as f:
    f.write(content)
print("Done")