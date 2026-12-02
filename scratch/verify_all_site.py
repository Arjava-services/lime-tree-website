import urllib.request, re, os

# 1. Check CSS brace balance
with open('style.css', 'r', encoding='utf-8') as f:
    css = f.read()
opens = css.count('{')
closes = css.count('}')
print(f"style.css braces: open={opens}, close={closes}, diff={opens - closes}")
assert opens == closes, "CSS brace mismatch!"

# 2. Check HTML asset links
for page in ['index.html', 'riyaa-trends.html', 'glow-home.html', 'earkart.html', 'orders.html', 'admin.html']:
    with open(page, 'r', encoding='utf-8') as f:
        html = f.read()
    refs = re.findall(r'(?:src|href)=["\'](assets/[^"\']+|js/[^"\']+|style\.css|admin\.css)["\']', html)
    for r in refs:
        assert os.path.exists(r), f"Missing asset in {page}: {r}"
print("All HTML asset/script references exist on disk.")

# 3. Check live local server HTTP 200
for path in ['/', '/assets/hd-isolated-boy.png', '/assets/hd-isolated-candle.png', '/assets/hd-isolated-jewellery.png', '/assets/boy-3d-figurine-clean.png', '/assets/limetree-3d-showcase.js', '/style.css', '/riyaa-trends.html', '/glow-home.html', '/earkart.html']:
    req = urllib.request.urlopen(f'http://localhost:3000{path}', timeout=5)
    print(f"GET {path} -> {req.status} ({len(req.read())} bytes)")
