#!/usr/bin/env python3
with open('/home/daniel-s/site/src/assets/js/book-reader.js', 'r') as f:
    content = f.read()

# Replace the image URL pattern
content = content.replace('/pdf-images/-${', '/pdf-images/${')
content = content.replace('"/pdf-images/-${', '"/pdf-images/${')

with open('/home/daniel-s/site/src/assets/js/book-reader.js', 'w') as f:
    f.write(content)

print("Updated book-reader.js")