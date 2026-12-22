#!/usr/bin/env python3
import re

with open('/home/daniel-s/site/pdf_text_full.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Find the section for a specific defender - let's test with ВАСИЛЕЦЬ Олександр Кузьмович
# The pattern is: SURNAME (caps) on one line, then Name Patronymic on next, then biography
# The next defender starts with another ALL CAPS surname

# Try to find biography between defenders
# Split by the pattern: ALL_CAPS_SURNAME\nName Patronymic
entries = re.split(r'\n([А-ЯІЇЄ]{3,})\n([А-ЯІЇЄ][а-яіїє]+\s+[А-ЯІЇЄ][а-яіїє]+)\n', text)

print(f"Found {len(entries)} parts")

# The entries array alternates: text_before, surname1, name1, text_between, surname2, name2, text_between, ...
# Let's reconstruct
for i in range(1, len(entries), 3):
    if i+1 < len(entries):
        surname = entries[i]
        name = entries[i+1]
        bio = entries[i+2] if i+2 < len(entries) else ""
        full_name = f"{surname} {name}"
        if "ВАСИЛЕЦЬ" in surname and "Олександр" in name and "Кузьмович" in name:
            print(f"\n=== {full_name} ===")
            print(bio[:3000])
            break
        if "ТРОХИМЧУК" in surname and "Іван" in name and "Васильович" in name:
            print(f"\n=== {full_name} ===")
            print(bio[:3000])
            break

# Also check the structure better
print("\n\n=== FIRST FEW ENTRIES ===")
for i in range(1, min(10, len(entries)), 3):
    if i+1 < len(entries):
        surname = entries[i]
        name = entries[i+1]
        bio = entries[i+2] if i+2 < len(entries) else ""
        print(f"\n--- {surname} {name} ---")
        print(bio[:500])