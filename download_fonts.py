#!/usr/bin/env python3
import urllib.request
import os

fonts_dir = "/home/daniel-s/site/src/fonts"
os.makedirs(fonts_dir, exist_ok=True)

fonts = [
    ("CormorantGaramond-Regular.ttf", "https://github.com/google/fonts/raw/main/ofl/cormorantgaramond/CormorantGaramond-Regular.ttf"),
    ("CormorantGaramond-Medium.ttf", "https://github.com/google/fonts/raw/main/ofl/cormorantgaramond/CormorantGaramond-Medium.ttf"),
    ("CormorantGaramond-SemiBold.ttf", "https://github.com/google/fonts/raw/main/ofl/cormorantgaramond/CormorantGaramond-SemiBold.ttf"),
    ("CormorantGaramond-Bold.ttf", "https://github.com/google/fonts/raw/main/ofl/cormorantgaramond/CormorantGaramond-Bold.ttf"),
    ("CormorantGaramond-Italic.ttf", "https://github.com/google/fonts/raw/main/ofl/cormorantgaramond/CormorantGaramond-Italic.ttf"),
]

for filename, url in fonts:
    path = os.path.join(fonts_dir, filename)
    if not os.path.exists(path):
        print(f"Downloading {filename}...")
        urllib.request.urlretrieve(url, path)
        print(f"  Done: {os.path.getsize(path)} bytes")
    else:
        print(f"Skipping {filename} (already exists)")

# Also download Manrope weights that might be missing
manrope_fonts = [
    ("Manrope-Light.woff2", "https://github.com/google/fonts/raw/main/ofl/manrope/Manrope%5Bwght%5D.ttf"),
]

print("Note: For WOFF2 conversion, you'll need to convert TTF to WOFF2")
print("You can use: pyftsubset or fonttools")