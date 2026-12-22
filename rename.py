#!/usr/bin/env python3
import os

for f in os.listdir('_site/pdf-images/'):
    if f.startswith('-') and f.endswith('.jpg'):
        new_name = f[1:]
        os.rename(os.path.join('_site/pdf-images/', f), os.path.join('_site/pdf-images/', new_name))
        print(f"Renamed {f} -> {new_name}")

print('Renamed files')