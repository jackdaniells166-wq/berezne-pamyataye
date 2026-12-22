#!/usr/bin/env python3
import re, os

# Load existing defenders from markdown files
existing = set()
for f in os.listdir('/home/daniel-s/site/src/content/defenders/'):
    if f.endswith('.md'):
        with open(os.path.join('/home/daniel-s/site/src/content/defenders/', f), 'r', encoding='utf-8') as fp:
            content = fp.read()
            match = re.match(r'^---\n(.*?)\n---', content, re.DOTALL)
            if match:
                fm = match.group(1)
                surname = re.search(r'surname:\s*"([^"]+)"', fm)
                givenName = re.search(r'givenName:\s*"([^"]+)"', fm)
                patronymic = re.search(r'patronymic:\s*"([^"]+)"', fm)
                if surname and givenName and patronymic:
                    existing.add(f"{surname.group(1)} {givenName.group(1)} {patronymic.group(1)}")

# Load PDF full war defenders
with open('/home/daniel-s/site/pdf_text_full.txt', 'r', encoding='utf-8') as f:
    text = f.read()

sections = text.split('ПІД ПОКРОВОМ ВІЧНОСТІ | ПОЛЕГЛІ У ПОВНОМАСШТАБНІЙ ВІЙНІ')
full_war = 'ПІД ПОКРОВОМ ВІЧНОСТІ | ПОЛЕГЛІ У ПОВНОМАСШТАБНІЙ ВІЙНІ'.join(sections[1:])

lines = full_war.split('\n')
pdf_defenders = set()
for i, line in enumerate(lines):
    line_stripped = line.strip()
    if re.match(r'^[А-ЯІЇЄ]{3,}$', line_stripped):
        for j in range(i+1, min(i+5, len(lines))):
            next_line = lines[j].strip()
            match = re.match(r'^([А-ЯІЇЄ][а-яіїє]+)\s+([А-ЯІЇЄ][а-яіїє]+)$', next_line)
            if match:
                pdf_defenders.add(f"{line_stripped} {match.group(1)} {match.group(2)}")
                break

# ATO section
ato_section = sections[0]
lines = ato_section.split('\n')
for i, line in enumerate(lines):
    line_stripped = line.strip()
    if re.match(r'^[А-ЯІЇЄ]{3,}$', line_stripped):
        for j in range(i+1, min(i+5, len(lines))):
            next_line = lines[j].strip()
            match = re.match(r'^([А-ЯІЇЄ][а-яіїє]+)\s+([А-ЯІЇЄ][а-яіїє]+)$', next_line)
            if match:
                pdf_defenders.add(f"{line_stripped} {match.group(1)} {match.group(2)}")
                break

print(f"PDF defenders: {len(pdf_defenders)}")
print(f"Existing defenders: {len(existing)}")
print(f"Missing from markdown: {len(pdf_defenders - existing)}")

print("\n=== MISSING DEFENDERS ===")
for d in sorted(pdf_defenders - existing):
    print(f"  {d}")

print("\n=== EXTRA IN MARKDOWN (not in PDF) ===")
for d in sorted(existing - pdf_defenders):
    print(f"  {d}")