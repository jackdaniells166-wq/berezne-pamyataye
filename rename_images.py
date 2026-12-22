#!/usr/bin/env python3
import os
import re

img_dir = "/home/daniel-s/site/src/assets/pdf-images"

for filename in sorted(os.listdir(img_dir)):
    if filename.startswith("page-") and filename.endswith(".jpg"):
        match = re.match(r"page-0*(\d+)\.jpg", filename)
        if match:
            num = int(match.group(1))
            new_num = num - 1
            new_filename = f"-{new_num:03d}.jpg"
            old_path = os.path.join(img_dir, filename)
            new_path = os.path.join(img_dir, new_filename)
            os.rename(old_path, new_path)
            print(f"Renamed {filename} -> {new_filename}")

print("Done!")