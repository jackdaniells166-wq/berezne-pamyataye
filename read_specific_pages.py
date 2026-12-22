#!/usr/bin/env python3

with open('/tmp/book_text.txt', 'r') as f:
    text = f.read()

pages = text.split('\f')

# Check specific pages
page_nums = [8, 39, 52, 54, 56, 77, 82, 102, 107, 111, 116, 155, 182, 217, 227, 230, 237, 240, 255, 260, 264, 270, 271, 285, 287, 291, 326]

for page_num in page_nums:
    idx = page_num - 1
    if idx < len(pages):
        print(f"=== PAGE {page_num} ===")
        print(pages[idx][:3000])
        print()