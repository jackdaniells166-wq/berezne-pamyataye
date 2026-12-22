#!/usr/bin/env python3
import os
import re

defenders_dir = "/home/daniel-s/site/src/content/defenders/"
files = os.listdir(defenders_dir)

patterns = [
    r'^iii-',
    r'^ptu-',
    r'^sptu-',
    r'^zosh-',
    r'^fop-',
    r'^nvk-',
    r'^rmu-',
    r'^sfh-',
    r'^narodyvsya-',
    r'^navchavsya-',
    r'^potribno-',
    r'^pryklad-',
    r'^same-',
    r'^starshyy-',
    r'^tak-',
    r'^zahynuv-'
]

for f in files:
    for p in patterns:
        if re.match(p, f):
            print(f)
            break