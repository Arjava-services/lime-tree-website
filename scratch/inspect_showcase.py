with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()
start = content.find('class="master-botanical-showcase"')
if start != -1:
    section_start = content.rfind('<section', 0, start)
    section_end = content.find('</section>', start) + len('</section>')
    print(content[section_start:section_end])
else:
    print('Not found')
