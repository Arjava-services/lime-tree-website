with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

print("panoramicStage in index.html?", 'panoramicStage' in text)
print("showcase-panoramic-stage in index.html?", 'showcase-panoramic-stage' in text)
print("floating-showcase-grid in index.html?", 'floating-showcase-grid' in text)
print("Total lines in index.html:", len(text.splitlines()))
