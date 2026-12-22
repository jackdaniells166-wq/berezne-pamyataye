#!/usr/bin/env python3
import json

with open("/home/daniel-s/site/defenders.json", "r", encoding="utf-8") as f:
    data = json.load(f)

for d in data:
    print(d['slug'])