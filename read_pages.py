#!/usr/bin/env python3

with open('/tmp/book_text.txt', 'r') as f:
    text = f.read()

pages = text.split('\f')

# Read multiple pages
for page_num in [20, 110, 137, 207]:
    idx = page_num - 1
    print(f"=== PAGE {page_num} ===")
    if idx < len(pages):
        print(pages[idx][:3000])
    print()