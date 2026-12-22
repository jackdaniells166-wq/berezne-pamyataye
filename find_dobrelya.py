import os
files = os.listdir('/home/daniel-s/site/src/content/defenders/')
for f in files:
    if 'добре' in f.lower() or 'dobrelya' in f.lower():
        print(f)