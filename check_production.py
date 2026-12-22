#!/usr/bin/env python3
import urllib.request

url = "https://berezne-pamyataye.pages.dev/"
response = urllib.request.urlopen(url)
html = response.read().decode('utf-8')

# Find hero section
start = html.find('hero__content')
if start > 0:
    end = html.find('</section>', start)
    print(html[start:end+10])
else:
    print("hero__content not found")

print("\n---")

# Check for "Знайти воїна" or hero search form
if 'Знайти воїна' in html:
    print("FOUND: 'Знайти воїна'")
else:
    print("NOT FOUND: 'Знайти воїна'")

if 'hero__search' in html:
    print("FOUND: hero__search")
else:
    print("NOT FOUND: hero__search")

if 'search-form' in html:
    # Find context
    idx = html.find('search-form')
    print(f"FOUND: search-form at {idx}")
    print(html[max(0, idx-100):idx+200])
else:
    print("NOT FOUND: search-form")