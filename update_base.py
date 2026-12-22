#!/usr/bin/env python3

content = """<!DOCTYPE html>
<html lang="uk" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#02534D">
  <title>{{ title }}{% if title !== metadata.siteName %} — {{ metadata.siteName }}{% endif %}</title>
  <meta name="description" content="{{ description or metadata.description }}">

  {% if page.url !== "/" %}
  <link rel="canonical" href="{{ metadata.url }}{{ page.url }}">
  {% endif %}

  {% if NODE_ENV == 'production' %}
    <style>
      {{ "src/assets/css/critical/base.css" | inlineCss | safe }}
    </style>
  {% endif %}
  {% if NODE_ENV !== 'production' %}
    <link rel="stylesheet" href="/assets/css/main.css">
  {% else %}
    <link rel="stylesheet" href="/assets/css/main.css" media="print" onload="this.media='all'">
    <noscript><link rel="stylesheet" href="/assets/css/main.css"></noscript>
  {% endif %}

  <link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/Manrope-Regular.woff2">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/Manrope-SemiBold.woff2">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/Manrope-ExtraBold.woff2">

  <script>document.documentElement.classList.remove('no-js');document.documentElement.classList.add('js');</script>
</head>
<body>
  {% include "partials/skip-link.njk" %}

  <main id="main-content" role="main">
    {{ content | safe }}
  </main>

  {% include "partials/footer.njk" %}

  <script src="/assets/js/main.js" defer></script>
</body>
</html>
"""

with open('/home/daniel-s/site/src/_includes/layouts/base.njk', 'w') as f:
    f.write(content)
print("Done")