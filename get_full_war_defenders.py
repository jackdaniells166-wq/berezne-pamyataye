#!/usr/bin/env python3
import re

with open('/home/daniel-s/site/pdf_text_full.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Get full war section only
sections = text.split('ПІД ПОКРОВОМ ВІЧНОСТІ | ПОЛЕГЛІ У ПОВНОМАСШТАБНІЙ ВІЙНІ')
full_war = 'ПІД ПОКРОВОМ ВІЧНОСТІ | ПОЛЕГЛІ У ПОВНОМАСШТАБНІЙ ВІЙНІ'.join(sections[1:])

# Find all surname + name + patronymic combos
lines = full_war.split('\n')
surnames = []
for i, line in enumerate(lines):
    line_stripped = line.strip()
    if re.match(r'^[А-ЯІЇЄ]{3,}$', line_stripped):
        for j in range(i+1, min(i+5, len(lines))):
            next_line = lines[j].strip()
            match = re.match(r'^([А-ЯІЇЄ][а-яіїє]+)\s+([А-ЯІЇЄ][а-яіїє]+)$', next_line)
            if match:
                surnames.append({
                    'surname': line_stripped,
                    'givenName': match.group(1),
                    'patronymic': match.group(2),
                    'line': i
                })
                break

# Get unique full names
full_names = set()
for s in surnames:
    full_names.add(f"{s['surname']} {s['givenName']} {s['patronymic']}")

print(f'Unique defenders in full war section: {len(full_names)}')
for n in sorted(full_names):
    print(f'  {n}')