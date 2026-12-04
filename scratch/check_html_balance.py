import re
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()
s = html.find('class="master-botanical-showcase"')
s = html.rfind('<section', 0, s)
e = html.find('</section>', s) + len('</section>')
sec = html[s:e]
for tag in ['section', 'div', 'article', 'a', 'button', 'svg']:
    o = len(re.findall(rf'<{tag}(?=[\s>])', sec))
    c = len(re.findall(rf'</{tag}>', sec))
    print(f'<{tag}> open={o}, close={c}')
    assert o == c, f'Mismatch in {tag}!'
print('HTML tag balance in showcase section: OK')
