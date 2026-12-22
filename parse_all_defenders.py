#!/usr/bin/env python3
import re
import os

with open('/home/daniel-s/site/pdf_text_full.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Split by the pattern: ALL_CAPS_SURNAME\nName Patronymic
# The pattern: newline + ALL_CAPS (3+ letters) + newline + Name Patronymic + newline
entries = re.split(r'\n([А-ЯІЇЄ]{3,})\n([А-ЯІЇЄ][а-яіїє]+\s+[А-ЯІЇЄ][а-яіїє]+)\n', text)

defenders = []
for i in range(1, len(entries), 3):
    if i+1 < len(entries):
        surname = entries[i].strip()
        name_patronymic = entries[i+1].strip()
        bio = entries[i+2] if i+2 < len(entries) else ""

        # Split name and patronymic
        name_parts = name_patronymic.split(' ', 1)
        if len(name_parts) == 2:
            givenName = name_parts[0]
            patronymic = name_parts[1]
        else:
            givenName = name_parts[0]
            patronymic = ""

        full_name = f"{surname} {givenName} {patronymic}"

        # Extract metadata from biography
        # Look for date pattern (dd.mm.yyyy – dd.mm.yyyy)
        date_match = re.search(r'\((\d{2}\.\d{2}\.\d{4})\s*[–-]\s*(\d{2}\.\d{2}\.\d{4})\)', bio)
        birthDate = ""
        deathDate = ""
        if date_match:
            birthDate = date_match.group(1).replace('.', '-')
            deathDate = date_match.group(2).replace('.', '-')

        # Look for locality (с. or м. followed by name)
        locality_match = re.search(r'(?:с\.|м\.)\s*([А-ЯІЇЄ][а-яіїє]+(?:\s+[А-ЯІЇЄ][а-яіїє]+)*)', bio)
        locality = locality_match.group(1) if locality_match else ""

        # Look for rank (before "Захищав" or "Служив" or similar)
        rank = ""
        rank_patterns = [
            r'(?:Молодший сержант|Солдат|Сержант|Капітан|Прапорщик|Кулеметник|Стрілець|Командир|Навідник|Старший солдат|Старший навідник|Заступник командира|Майор|Підполковник|Рядовий|Лейтенант|Старший лейтенант|Капітан гвардії)[^\n]*',
            r'Захищав Україну з \d{4} року',
            r'Служив у \d+[-їй]?\s+окрем[аиої]\s+[^\n]+',
        ]
        for pattern in rank_patterns:
            match = re.search(pattern, bio)
            if match:
                rank = match.group(0).strip()
                break

        # Look for awards
        awards = []
        award_patterns = [
            r'Нагороджений орденом\s+«[^»]+»\s+[ІВ]+[^.]*',
            r'орден[^\n]*«[^»]+»[^\n]*',
            r'Почесний громадянин[^\n]*',
            r'знак ордена\s+№\s*\d+',
        ]
        for pattern in award_patterns:
            matches = re.findall(pattern, bio)
            awards.extend(matches)

        # Look for hromada
        hromada = ""
        hromada_match = re.search(r'(Березнівська|Малинська|Соснівська)', bio)
        if hromada_match:
            hromada = hromada_match.group(1)

        # Clean biography - remove page headers/footers
        bio_clean = bio
        # Remove page numbers and headers
        bio_clean = re.sub(r'\n\d+\n', '\n', bio_clean)
        bio_clean = re.sub(r'ПІД ПОКРОВОМ ВІЧНОСТІ \| ПОЛЕГЛІ .*?\n', '', bio_clean)
        bio_clean = re.sub(r'БЕРЕЗНІВСЬКА, МАЛИНСЬКА ТА СОСНІВСЬКА ГРОМАДИ .*?\n', '', bio_clean)
        bio_clean = bio_clean.strip()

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
            'bio': bio_clean[:5000]  # Limit length
        })

print(f"Parsed {len(defenders)} defenders")

# Save to JSON for inspection
import json
with open('/home/daniel-s/site/parsed_defenders.json', 'w', encoding='utf-8') as f:
    json.dump(defenders, f, ensure_ascii=False, indent=2)

# Show first 10
for d in defenders[:10]:
    print(f"\n=== {d['full_name']} ===")
    print(f"  Birth: {d['birthDate']}, Death: {d['deathDate']}")
    print(f"  Locality: {d['locality']}")
    print(f"  Rank: {d['rank'][:100] if d['rank'] else 'N/A'}")
    print(f"  Hromada: {d['hromada']}")
    print(f"  Awards: {d['awards']}")
    print(f"  Bio preview: {d['bio'][:200]}...")