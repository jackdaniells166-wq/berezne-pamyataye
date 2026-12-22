#!/usr/bin/env python3
import json

with open("/home/daniel-s/site/defenders.json", "r", encoding="utf-8") as f:
    data = json.load(f)

slugs = [d['slug'] for d in data]
print("Total:", len(slugs))

# Check for problematic slugs
for slug in slugs:
    if not slug or slug == 'index' or 'index' in slug.lower():
        print(f"PROBLEMATIC: '{slug}'")

# Check for duplicates
from collections import Counter
dupes = [k for k, v in Counter(slugs).items() if v > 1]
print("Duplicates:", dupes)

# Check the memorial index.njk permalink
print("\nMemorial index permalink generates:")
for i in range(10):
    if i == 0:
        print("  /memorial/index.html")
    else:
        print(f"  /memorial/page-{i+1}/")