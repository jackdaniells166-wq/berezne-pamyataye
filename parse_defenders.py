#!/usr/bin/env python3
import re

with open('/home/daniel-s/site/pdf_text_full.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Split by the section header to get individual entries
# Each entry starts with "ПІД ПОКРОВОМ ВІЧНОСТІ | ПОЛЕГЛІ У ПОВНОМАСШТАБНІЙ ВІЙНІ"
sections = re.split(r'ПІД ПОКРОВОМ ВІЧНОСТІ \|\s*ПОЛЕГЛІ У ПОВНОМАСШТАБНІЙ ВІЙНІ', text)

print(f"Total sections: {len(sections)}")

# Also split by ATO section
ato_header = "ПІД ПОКРОВОМ ВІЧНОСТІ | ПОЛЕГЛІ В АТО/ООС"
ato_sections = re.split(re.escape(ato_header), text)
print(f"ATO sections: {len(ato_sections)}")

# Now let's look at the full war section and parse individual entries
# The pattern seems to be: SURNAME (caps) then Name Patronymic on next lines
# Let's find all surnames in caps followed by name patronymic

# Pattern: CAPS_WORD (surname) followed by Name Patronymic
# The surname is typically on its own line in ALL CAPS
lines = text.split('\n')
surnames = []
for i, line in enumerate(lines):
    line_stripped = line.strip()
    # Match ALL CAPS surname (3+ chars, only Ukrainian letters)
    if re.match(r'^[А-ЯІЇЄ]{3,}$', line_stripped):
        # Check next few lines for name patronymic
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

print(f"\nFound {len(surnames)} defender entries:")
for s in surnames[:50]:
    print(f"  {s['surname']} {s['givenName']} {s['patronymic']} (line {s['line']})")

# Count unique surnames
unique_surnames = set(s['surname'] for s in surnames)
print(f"\nUnique surnames: {len(unique_surnames)}")
print(f"All surnames: {sorted(unique_surnames)}")
