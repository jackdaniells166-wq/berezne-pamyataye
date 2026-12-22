#!/bin/bash
cd /home/daniel-s/site/src/assets/pdf-images
for f in page-*.jpg; do
  num=$(echo "$f" | sed 's/page-0*\([0-9]*\)\.jpg/\1/')
  new_num=$((num - 1))
  mv "$f" "$(printf -- "-%03d.jpg" $new_num)"
done