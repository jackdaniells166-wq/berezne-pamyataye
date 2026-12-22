with open('/home/daniel-s/site/_site/memorial/index.html', 'r') as f:
    content = f.read()
print(content.count('defender-card'))