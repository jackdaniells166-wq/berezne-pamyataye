#!/usr/bin/env python3

import os
import yaml
import re

def slugify(text):
    """Generate URL-friendly slug from Ukrainian text"""
    # Transliteration map for Ukrainian
    translit = {
        'а': 'a', 'б': 'b', 'в': 'v', 'г': 'h', 'ґ': 'g', 'д': 'd', 'е': 'e', 'є': 'ie', 'ж': 'zh', 'з': 'z',
        'и': 'y', 'і': 'i', 'ї': 'i', 'й': 'i', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p',
        'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch',
        'ь': '', 'ю': 'iu', 'я': 'ia',
        'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'H', 'Ґ': 'G', 'Д': 'D', 'Е': 'E', 'Є': 'Ie', 'Ж': 'Zh', 'З': 'Z',
        'И': 'Y', 'І': 'I', 'Ї': 'I', 'Й': 'I', 'К': 'K', 'Л': 'L', 'М': 'M', 'Н': 'N', 'О': 'O', 'П': 'P',
        'Р': 'R', 'С': 'S', 'Т': 'T', 'У': 'U', 'Ф': 'F', 'Х': 'Kh', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Щ': 'Shch',
        'Ь': '', 'Ю': 'Iu', 'Я': 'Ia',
    }
    result = ''.join(translit.get(c, c) for c in text)
    result = re.sub(r'[^a-zA-Z0-9-]', '-', result)
    result = re.sub(r'-+', '-', result)
    return result.strip('-').lower()

defenders_dir = "/home/daniel-s/site/src/content/defenders/"
files = os.listdir(defenders_dir)

for f in files:
    if f.endswith('.md'):
        filepath = os.path.join(defenders_dir, f)
        with open(filepath, 'r', encoding='utf-8') as fp:
            content = fp.read()
        if content.startswith('---'):
            parts = content.split('---', 2)
            if len(parts) >= 3:
                fm = yaml.safe_load(parts[1])
                body = parts[2].strip()

                # Generate slug if missing or empty
                slug = fm.get('slug', '').strip()
                if not slug:
                    surname = fm.get('surname', '').strip()
                    given = fm.get('givenName', '').strip()
                    patronymic = fm.get('patronymic', '').strip()
                    if surname:
                        slug = slugify(f"{surname}-{given}-{patronymic}")
                    else:
                        slug = slugify(f)
                        if slug.endswith('.md'):
                            slug = slug[:-3]
                    fm['slug'] = slug
                    print(f"Generated slug for {f}: {slug}")

                # Write back
                new_frontmatter = yaml.safe_dump(fm, allow_unicode=True, sort_keys=False).strip()
                new_content = f"---\n{new_frontmatter}\n---\n\n{body}"
                with open(filepath, 'w', encoding='utf-8') as fp:
                    fp.write(new_content)

print("Done!")