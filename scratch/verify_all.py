import os
import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

srcs = re.findall(r'src=["\']([^"\']+)["\']', html)
hrefs = re.findall(r'href=["\']([^"\']+)["\']', html)

missing = []

print('--- Checking SRCs in index.html ---')
for src in sorted(set(srcs)):
    if src.startswith('http') or src.startswith('//') or src.startswith('#') or src.startswith('data:'):
        continue
    clean_src = src.split('?')[0]
    exists = os.path.exists(clean_src)
    status = 'OK' if exists else 'MISSING'
    if not exists:
        missing.append(src)
    print(f'[{status}] {src}')

print('\n--- Checking local HREFs in index.html ---')
for href in sorted(set(hrefs)):
    if href.startswith('http') or href.startswith('//') or href.startswith('#') or href.startswith('mailto:') or href.startswith('tel:'):
        continue
    clean_href = href.split('?')[0]
    exists = os.path.exists(clean_href)
    status = 'OK' if exists else 'MISSING'
    if not exists:
        missing.append(href)
    print(f'[{status}] {href}')

print('\n' + '='*50)
if missing:
    print(f'FAILED: {len(missing)} missing files: {missing}')
else:
    print('SUCCESS: All referenced assets and pages exist!')
