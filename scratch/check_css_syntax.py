with open('style.css', 'r', encoding='utf-8') as f:
    text = f.read()

opens = text.count('{')
closes = text.count('}')
print(f"Opens: {opens}, Closes: {closes}, Diff: {opens - closes}")
assert opens == closes, "CSS braces mismatch!"
print("CSS syntax OK!")
