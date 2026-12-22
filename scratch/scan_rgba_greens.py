import re

files = ['style.css', 'admin.css', 'index.html', 'riyaa-trends.html', 'glow-home.html', 'earkart.html', 'orders.html', 'admin.html', 'js/store.js', 'js/admin.js', 'assets/limetree-3d-showcase.js']

print("=== admin.css greens ===")
with open('admin.css', 'r', encoding='utf-8', errors='ignore') as f:
    for i, l in enumerate(f, 1):
        if '#' in l or 'rgb' in l:
            if any(c in l.lower() for c in ['green', '142', '107', '83', '166', '191', '365314', '6b8e23', 'a6bf28', '46591a', '556b2f']):
                print(f"  L{i}: {l.strip()[:100]}")

print("\n=== Top rgba() greens across all files ===")
rgba_counts = {}
for path in files:
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        txt = f.read()
    for m in re.findall(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)[^)]*\)', txt):
        r, g, b = int(m[0]), int(m[1]), int(m[2])
        if g > b + 10 and g >= r - 15 and not (r > 235 and g > 235 and b > 220):
            key = f"{r},{g},{b}"
            rgba_counts[key] = rgba_counts.get(key, 0) + 1

for k, c in sorted(rgba_counts.items(), key=lambda x: -x[1]):
    print(f"  rgb({k}): {c}x")
