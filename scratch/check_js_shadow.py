with open('assets/limetree-3d-showcase.js', 'r', encoding='utf-8') as f:
    text = f.read()

for i, l in enumerate(text.splitlines()):
    if 'shadow' in l.lower() or 'card' in l.lower():
        if 'boxshadow' in l.lower() or 'box-shadow' in l.lower():
            print(f"Line {i+1}: {l.strip()}")
