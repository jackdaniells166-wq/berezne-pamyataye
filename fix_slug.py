#!/usr/bin/env python3
# Fix slug.njk - change addAllPagesToCollections to false

with open("/home/daniel-s/site/src/memorial/slug.njk", "r", encoding="utf-8") as f:
    content = f.read()

# Replace addAllPagesToCollections: true with false
content = content.replace(
    "addAllPagesToCollections: true",
    "addAllPagesToCollections: false"
)

with open("/home/daniel-s/site/src/memorial/slug.njk", "w", encoding="utf-8") as f:
    f.write(content)

print("Fixed slug.njk")