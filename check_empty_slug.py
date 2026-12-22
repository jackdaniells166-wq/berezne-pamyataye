#!/usr/bin/env python3
import os
import yaml

def check_slugs():
    dir_path = "/home/daniel-s/site/src/content/defenders"
    for filename in os.listdir(dir_path):
        if filename.endswith(".md"):
            filepath = os.path.join(dir_path, filename)
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()

            # Check frontmatter
            if content.startswith("---"):
                parts = content.split("---", 2)
                if len(parts) >= 3:
                    frontmatter = parts[1]
                    data = yaml.safe_load(frontmatter)
                    slug = data.get("slug", "")
                    if not slug or slug == "index":
                        print(f"PROBLEM: {filename} -> slug='{slug}'")

if __name__ == "__main__":
    check_slugs()