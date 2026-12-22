#!/usr/bin/env python3

# Read the full book text
with open('/tmp/book_text.txt', 'r') as f:
    text = f.read()

# Find page markers
pages = text.split('\f')
print(f"Total pages: {len(pages)}")

# Show page 20-25 area
for i in range(18, 28):
    if i < len(pages):
        print(f"\n=== PAGE {i+1} ===")
        print(pages[i][:2000])