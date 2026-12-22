#!/usr/bin/env python3
import os
import yaml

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
                    if not slug or slug.strip() == "":
                        print(f"EMPTY SLUG: {filename} -> '{slug}'")
                    slugs[filename] = slug
                except Exception as e:
                    print(f"ERROR in {filename}: {e}")

print(f"\nTotal files with slug: {len(slugs)}")

# Check what permalinks would be generated
print("\nPermalinks for first 5 files:")
for fn, slug in list(slugs.items())[:5]:
    print(f"  {fn} -> /memorial/{slug}/index.html")

# Also check: is there a file without frontmatter?
print("\nFiles without frontmatter:")
for filename in sorted(os.listdir(dir_path)):
    if filename.endswith(".md"):
        filepath = os.path.join(dir_path, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        if not content.startswith("---"):
            print(f"  NO FRONTMATTER: {filename}")