import re

files = [
    'style.css',
    'admin.css',
    'index.html',
    'riyaa-trends.html',
    'glow-home.html',
    'earkart.html',
    'orders.html',
    'admin.html',
    'js/store.js',
    'js/admin.js',
    'assets/limetree-3d-showcase.js',
]

# Hex replacements (case-insensitive via regex)
hex_map = {
    '#365314': '#143B26',
    '#24380D': '#0D2A1A',
    '#4A731B': '#1B4D32',
    '#6B8E23': '#1B4D32',
    '#55721B': '#133A25',
    '#A6BF28': '#1F5738',
    '#9AB215': '#1E5235',
    '#8EA817': '#19472E',
    '#92AB20': '#1F5738',
    '#78A82A': '#1E5636',
    '#4D7318': '#143B26',
    '#5B7222': '#1B4D32',
    '#3F5218': '#0F301E',
    '#4D641B': '#143B26',
    '#5A7314': '#1B4D32',
    '#46591A': '#143B26',
    '#556B2F': '#1E4D33',
    '#2D5A27': '#143B26',
    '#2D3D18': '#0F301E',
    '#233316': '#0D2A1A',
    '#30351F': '#142E20',
    '#565E3C': '#2A4A38',
    '#7E875B': '#3D634D',
    '#4A7C3F': '#1B4D32',
    '#3D7234': '#18442C',
    '#1E6F45': '#143B26',
    '#C5E063': '#1F5738',
    '#25D366': '#185735',
    '#1DA851': '#134429',
    '#20BA5A': '#154D2E',
    '#17A34A': '#165232',
    '#DDE7B7': '#BDD4C5',
    '#EDF3D8': '#E3EFE7',
    '#E8EFCF': '#D7E6DC',
    '#F4F8DE': '#E9F2EC',
    '#CBD8B8': '#A8C4B2',
    '#E8EEB8': '#CDE0D4',
}

# Exact rgb/rgba prefix replacements (preserving alpha suffix!)
rgb_map = {
    (54, 83, 20): (20, 59, 38),
    (107, 142, 35): (27, 77, 50),
    (70, 89, 26): (20, 59, 38),
    (77, 115, 24): (24, 68, 44),
    (45, 90, 39): (20, 59, 38),
    (91, 114, 34): (27, 77, 50),
    (48, 53, 31): (20, 46, 32),
    (45, 65, 30): (16, 48, 30),
    (45, 65, 25): (16, 48, 30),
    (60, 90, 30): (20, 59, 38),
    (39, 77, 46): (20, 59, 38),
    (30, 111, 69): (20, 59, 38),
    (37, 211, 102): (24, 87, 53),
    (143, 175, 114): (31, 87, 56),
    (142, 168, 23): (25, 71, 46),
    (197, 224, 99): (31, 87, 56),
    (221, 231, 183): (189, 212, 197),
    (108, 138, 48): (20, 59, 38),
    (136, 165, 76): (27, 77, 50),
    (82, 110, 34): (15, 48, 30),
    (156, 184, 96): (35, 92, 60),
    (235, 255, 130): (31, 87, 56),
    (235, 255, 140): (31, 87, 56),
    (195, 245, 80): (27, 77, 50),
    (220, 255, 120): (27, 77, 50),
    (225, 255, 110): (27, 77, 50),
}

hex_pattern = re.compile(r'#[0-9a-fA-F]{6}\b')
rgb_pattern = re.compile(r'(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)([^)]*)\)')

for path in files:
    with open(path, 'r', encoding='utf-8') as f:
        orig = f.read()

    updated = hex_pattern.sub(lambda m: hex_map.get(m.group(0).upper(), m.group(0)), orig)

    def repl_rgb(m):
        fn, r, g, b, rest = m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4)), m.group(5)
        if (r, g, b) in rgb_map:
            nr, ng, nb = rgb_map[(r, g, b)]
            return f"{fn}({nr}, {ng}, {nb}{rest})"
        return m.group(0)

    updated = rgb_pattern.sub(repl_rgb, updated)

    # Also update 0x8FAF72 in Three.js if present
    updated = updated.replace('0x8FAF72', '0x1E5738')

    if updated != orig:
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(updated)
        print(f"Updated greens -> dark green in {path}")
    else:
        print(f"No green color changes needed in {path}")
