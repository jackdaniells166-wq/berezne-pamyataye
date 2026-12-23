#!/usr/bin/env python3

config = """backend:
  name: github
  branch: master
  repo: jackdaniells166-wq/berezne-pamyataye
  base_url: https://cms-oauth-proxy.berezne-pamyataye.workers.dev
  auth_endpoint: oauth/start
  site_url: https://berezne-pamyataye.pages.dev
  commit_messages:
    create: 'Create {{collection}} "{{slug}}"'
    update: 'Update {{collection}} "{{slug}}"'
    delete: 'Delete {{collection}} "{{slug}}"'
    uploadMedia: '[skip ci] Upload "{{path}}"'
    deleteMedia: '[skip ci] Delete "{{path}}"'

media_folder: "src/assets/images/defenders"
public_folder: "/assets/images/defenders"

collections:
  - name: "defenders"
    label: "Захисники"
    folder: "src/content/defenders"
    create: true
    slug: "{{fields.surname}}-{{fields.givenName}}-{{fields.patronymic}}"
    fields:
      - {label: "Прізвище", name: "surname", widget: "string", required: true}
      - {label: "Ім'я", name: "givenName", widget: "string", required: true}
      - {label: "По батькові", name: "patronymic", widget: "string", required: false}
      - {label: "Звання", name: "rank", widget: "string", required: false}
      - {label: "Населений пункт", name: "locality", widget: "string", required: false}
      - {label: "Громада", name: "hromada", widget: "select", options: ["Березнівська", "Малинська", "Соснівська"], required: true}
      - {label: "Дата народження (DD-MM-YYYY)", name: "birthDate", widget: "string", required: false, pattern: ['\\d{2}-\\d{2}-\\d{4}', 'Формат: DD-MM-YYYY']}
      - {label: "Дата загибелі (DD-MM-YYYY)", name: "deathDate", widget: "string", required: false, pattern: ['\\d{2}-\\d{2}-\\d{4}', 'Формат: DD-MM-YYYY']}
      - {label: "Нагороди", name: "awards", widget: "list", required: false}
      - {label: "Місце поховання", name: "burialPlace", widget: "string", required: false}
      - {label: "Біографія (текст книги — НЕ змінювати!)", name: "body", widget: "markdown", required: true}
      - {label: "Фото", name: "photo", widget: "image", required: false}
      - {label: "Сторінка книги (початок)", name: "bookPageStart", widget: "number", required: false, min: 1}
      - {label: "Сторінка книги (кінець)", name: "bookPageEnd", widget: "number", required: false, min: 1}

site_url: https://berezne-pamyataye.pages.dev
display_url: https://berezne-pamyataye.pages.dev
logo_url: /assets/svg/sprite.svg#logo-main

slug:
  encoding: "ascii"
  sanitize_replacement: "-"

publish_mode: editorial_workflow
"""

with open('/home/daniel-s/site/src/admin/config.yml', 'w', encoding='utf-8') as f:
    f.write(config)

print("Config updated!")