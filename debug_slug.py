#!/usr/bin/env python3
import os
import yaml
import json

dir_path = "/home/daniel-s/site/src/content/defenders"
slugs = {}

for filename in sorted(os.listdir(dir_path)):
    if filename.endswith(".md"):
        filepath = os.path.join(dir_path, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()

        if content.startswith("---"):
            parts = content.split("---", 2)
            if len(parts) >= 3:
                frontmatter = parts[1]
                try:
                    data = yaml.safe_load(frontmatter)
                    slug = data.get("slug", "")
                    if not slug:
                        print(f"EMPTY SLUG: {filename}")
                    if slug == "index":
                        print(f"INDEX SLUG: {filename}")
                    slugs[filename] = slug
                except Exception as e:
                    print(f"ERROR in {filename}: {e}")

# Check for any slug that could generate /memorial/index.html
print("\nAll slugs:")
for fn, slug in slugs.items():
    permalink1 = f"/memorial/{slug}/index.html"
    permalink2 = f"/memorial/{slug}/"
    if permalink1 == "/memorial/index.html" or permalink2 == "/memorial/index.html":
        print(f"CONFLICT: {fn} -> {slug} -> {permalink1} or {permalink2}")

# Also check the defenders.json
with open("/home/daniel-s/site/defenders.json", "r", encoding="utf-8") as f:
    data = json.load(f)

for d in data:
    slug = d['slug']
    if not slug or slug == "index":
        print(f"JSON PROBLEM: {slug} - {d['name']}")