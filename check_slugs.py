#!/usr/bin/env python3

import os
import yaml

defenders_dir = "/home/daniel-s/site/src/content/defenders/"
files = os.listdir(defenders_dir)

slugs = {}
for f in files:
    if f.endswith('.md'):
        filepath = os.path.join(defenders_dir, f)
        with open(filepath, 'r', encoding='utf-8') as fp:
            content = fp.read()
        if content.startswith('---'):
            parts = content.split('---', 2)
            if len(parts) >= 3:
                fm = yaml.safe_load(parts[1])
                slug = fm.get('slug', '')
                if slug in slugs:
                    print(f"DUPLICATE SLUG: {slug} - {f} and {slugs[slug]}")
                else:
                    slugs[slug] = f

print(f"Total unique slugs: {len(slugs)}")