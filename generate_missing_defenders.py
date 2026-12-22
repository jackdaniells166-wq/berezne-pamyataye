#!/usr/bin/env python3
import re
import os
import json
import unicodedata

def slugify(text):
    """Convert text to URL-friendly slug"""
    text = unicodedata.normalize('NFKD', text)
    text = text.lower()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s]+', '-', text)
    text = re.sub(r'-+', '-', text)
    return text.strip('-')

def parse_date(date_str):
    """Parse date from DD.MM.YYYY to DD-MM-YYYY"""
    if not date_str:
        return ""
    return date_str.replace('.', '-')

with open('/home/daniel-s/site/pdf_text_full.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Split by the pattern: ALL_CAPS_SURNAME\nName Patronymic
entries = re.split(r'\n([А-ЯІЇЄ]{3,})\n([А-ЯІЇЄ][а-яіїє]+\s+[А-ЯІЇЄ][а-яіїє]+)\n', text)

defenders = []
for i in range(1, len(entries), 3):
    if i+1 < len(entries):
        surname = entries[i].strip()
        name_patronymic = entries[i+1].strip()
        bio = entries[i+2] if i+2 < len(entries) else ""

        name_parts = name_patronymic.split(' ', 1)
        if len(name_parts) == 2:
            givenName = name_parts[0]
            patronymic = name_parts[1]
        else:
            givenName = name_parts[0]
            patronymic = ""

        full_name = f"{surname} {givenName} {patronymic}"

        # Extract metadata
        date_match = re.search(r'\((\d{2}\.\d{2}\.\d{4})\s*[–-]\s*(\d{2}\.\d{2}\.\d{4})\)', bio)
        birthDate = parse_date(date_match.group(1)) if date_match else ""
        deathDate = parse_date(date_match.group(2)) if date_match else ""

        # Locality - improved pattern
        locality = ""
        loc_match = re.search(r'(?:с\.|м\.)\s*([А-ЯІЇЄ][а-яіїє]+(?:[\s\']+[А-ЯІЇЄ][а-яіїє]+)*)', bio)
        if loc_match:
            locality = loc_match.group(1).strip()

        # Rank - improved
        rank = ""
        rank_patterns = [
            r'(Молодший сержант|Солдат|Сержант|Капітан|Прапорщик|Кулеметник|Стрілець|Командир|Навідник|Старший солдат|Старший навідник|Заступник командира|Майор|Підполковник|Рядовий|Лейтенант|Старший лейтенант|Капітан гвардії)[^\n]*',
            r'(Старший солдат\.?\s*Служив у [^\n]+)',
            r'(Сержант\.?\s*Служив у [^\n]+)',
            r'(Капітан гвардії\.\s*[^\n]+)',
        ]
        for pattern in rank_patterns:
            match = re.search(pattern, bio)
            if match:
                rank = match.group(1).strip()
                break

        # Awards
        awards = []
        award_text = ""
        award_patterns = [
            r'Нагороджений орденом\s+«[^»]+»\s+[ІВ]+[^.]*',
            r'орденом\s+«[^»]+»[^\n]*',
            r'Почесний громадянин[^\n]*',
            r'медаллю\s+«[^»]+»[^\n]*',
        ]
        for pattern in award_patterns:
            matches = re.findall(pattern, bio)
            awards.extend(matches)

        # Hromada
        hromada = ""
        hromada_match = re.search(r'(Березнівська|Малинська|Соснівська)', bio)
        if hromada_match:
            hromada = hromada_match.group(1)

        # Clean biography
        bio_clean = bio
        bio_clean = re.sub(r'\n\d+\n', '\n', bio_clean)
        bio_clean = re.sub(r'ПІД ПОКРОВОМ ВІЧНОСТІ \| ПОЛЕГЛІ .*?\n', '', bio_clean)
        bio_clean = re.sub(r'БЕРЕЗНІВСЬКА, МАЛИНСЬКА ТА СОСНІВСЬКА ГРОМАДИ .*?\n', '', bio_clean)
        bio_clean = bio_clean.strip()

        # Limit bio length
        if len(bio_clean) > 5000:
            bio_clean = bio_clean[:5000] + "..."

        defenders.append({
            'surname': surname,
            'givenName': givenName,
            'patronymic': patronymic,
            'full_name': full_name,
            'birthDate': birthDate,
            'deathDate': deathDate,
            'locality': locality,
            'rank': rank,
            'awards': awards,
            'hromada': hromada,
            'bio': bio_clean,
            'slug': slugify(f"{surname}-{givenName}-{patronymic}")
        })

# Load existing slugs
existing_slugs = set()
for f in os.listdir('/home/daniel-s/site/src/content/defenders/'):
    if f.endswith('.md'):
        existing_slugs.add(f[:-3])

# Find missing defenders
missing = []
for d in defenders:
    if d['slug'] not in existing_slugs:
        missing.append(d)

print(f"Total parsed: {len(defenders)}")
print(f"Existing: {len(existing_slugs)}")
print(f"Missing: {len(missing)}")

# Generate markdown files for missing defenders
os.makedirs('/home/daniel-s/site/src/content/defenders/', exist_ok=True)

for d in missing:
    # Build frontmatter
    fm_lines = [
        "---",
        f'surname: "{d["surname"]}"',
        f'givenName: "{d["givenName"]}"',
        f'patronymic: "{d["patronymic"]}"',
    ]
    if d['birthDate']:
        fm_lines.append(f'birthDate: "{d["birthDate"]}"')
    if d['deathDate']:
        fm_lines.append(f'deathDate: "{d["deathDate"]}"')
    if d['locality']:
        fm_lines.append(f'locality: "{d["locality"]}"')
    if d['hromada']:
        fm_lines.append(f'hromada: "{d["hromada"]}"')
    if d['rank']:
        fm_lines.append(f'rank: "{d["rank"]}"')
    if d['awards']:
        awards_str = ', '.join([f'"{a}"' for a in d['awards']])
        fm_lines.append(f'awards: [{awards_str}]')
    fm_lines.append(f'slug: "{d["slug"]}"')
    fm_lines.append("---")

    frontmatter = '\n'.join(fm_lines)

    content = f"{frontmatter}\n\n{d['bio']}\n"

    file_path = f'/home/daniel-s/site/src/content/defenders/{d["slug"]}.md'
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"Created: {d['slug']}.md - {d['full_name']}")

print(f"\nDone! Created {len(missing)} new defender files.")