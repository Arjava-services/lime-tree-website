import os, re

files_to_check = ['index.html', 'riyaa-trends.html', 'glow-home.html', 'earkart.html', 'orders.html', 'admin.html']
missing = []
for f in files_to_check:
    with open(f, 'r', encoding='utf-8') as fp:
        txt = fp.read()
    refs = re.findall(r'(?:src|href)=["\'](assets/[^"\']+|js/[^"\']+|style\.css|admin\.css)["\']', txt)
    for r in refs:
        if not os.path.exists(r):
            missing.append((f, r))
print("Missing references in HTML files:", missing)
