#!/usr/bin/env python3
import urllib.request

url = "https://berezne-pamyataye.pages.dev/memorial/"
try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    response = urllib.request.urlopen(req)
    html = response.read().decode('utf-8')
    print(f"Memorial index: OK ({len(html)} bytes)")
    for name in ['базелюк', 'гаврилюк', 'довжаниця', 'свита', 'трохимчук']:
        if name in html.lower():
            print(f'  Found {name}')
        else:
            print(f'  NOT found {name}')
except Exception as e:
    print(f"ERROR - {e}")