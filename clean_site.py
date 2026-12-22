#!/usr/bin/env python3
import os

site_path = '/home/daniel-s/site/_site/pdf-images/'
for f in os.listdir(site_path):
    if f.startswith('-') and f.endswith('.jpg'):
        os.remove(os.path.join(site_path, f))
        print(f"Removed {f}")

remaining = [f for f in os.listdir(site_path) if f.endswith('.jpg')]
print(f"Remaining: {len(remaining)}")