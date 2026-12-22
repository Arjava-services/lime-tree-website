import re, glob

files = ['style.css', 'admin.css', 'index.html', 'riyaa-trends.html', 'glow-home.html', 'earkart.html', 'orders.html', 'admin.html', 'js/store.js', 'js/admin.js', 'assets/limetree-3d-showcase.js']

hex_counts = {}
for path in files:
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        txt = f.read()
    for m in re.findall(r'#[0-9a-fA-F]{6}\b', txt):
        h = m.upper()
        r, g, b = int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)
        # Greenish if G > R and G > B (or olive/lime where G >= R-10 and G > B+20)
        if g > b + 12 and g >= r - 15 and not (r > 230 and g > 230 and b > 200):
            hex_counts[h] = hex_counts.get(h, 0) + 1

print("Greenish hex colors found (sorted by frequency):")
for h, c in sorted(hex_counts.items(), key=lambda x: -x[1]):
    r, g, b = int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)
    print(f"  {h} (rgb({r},{g},{b})): {c}x")
