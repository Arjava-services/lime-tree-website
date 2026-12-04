with open('js/animations.js', 'r', encoding='utf-8') as f:
    src = f.read()

# Normalize to \n for clean replacement, then preserve \r\n if original predominantly used it
use_crlf = src.count('\r\n') > src.count('\n') // 2
txt = src.replace('\r\n', '\n')

def replace_method(text, sig, new_body):
    idx = text.find(sig)
    assert idx != -1, f"Could not find {sig}"
    brace_start = text.find('{', idx)
    depth = 0
    end = -1
    for i in range(brace_start, len(text)):
        if text[i] == '{':
            depth += 1
        elif text[i] == '}':
            depth -= 1
            if depth == 0:
                end = i + 1
                break
    assert end != -1, f"Could not find end of {sig}"
    return text[:idx] + new_body + text[end:]

txt = replace_method(txt, 'bindHomepageBrandCardHover(card) {', 'bindHomepageBrandCardHover() {\n      // Frozen: keep all brand images stationary\n    }')
txt = replace_method(txt, 'bindModalParallax() {', 'bindModalParallax() {\n      const modalImg = document.getElementById(\'modalMainImg\');\n      if (modalImg) {\n        modalImg.style.transform = \'none\';\n        modalImg.style.setProperty(\'--hover-x\', \'0px\');\n        modalImg.style.setProperty(\'--hover-y\', \'0px\');\n      }\n    }')
txt = replace_method(txt, 'updateParallax() {', 'updateParallax() {\n      this.parallaxTicking = false;\n    }')
txt = replace_method(txt, 'initHeroParallax() {', 'initHeroParallax() {\n      // Frozen: keep hero images stationary\n    }')

if use_crlf:
    txt = txt.replace('\n', '\r\n')

with open('js/animations.js', 'w', encoding='utf-8', newline='') as f:
    f.write(txt)
print("Successfully froze all image parallax methods in js/animations.js")
