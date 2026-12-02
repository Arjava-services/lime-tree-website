from PIL import Image

im = Image.open('assets/limetree-showcase-seamless-stage.png')
print("Image format:", im.format, "size:", im.size, "mode:", im.mode)

# Check edges
w, h = im.size
left_alphas = [im.getpixel((0, y))[3] for y in range(0, h, 20)]
right_alphas = [im.getpixel((w - 1, y))[3] for y in range(0, h, 20)]
top_alphas = [im.getpixel((x, 0))[3] for x in range(0, w, 50)]
bottom_alphas = [im.getpixel((x, h - 1))[3] for x in range(0, w, 50)]

print("Max alpha at x=0 (left edge):", max(left_alphas))
print("Max alpha at x=w-1 (right edge):", max(right_alphas))
print("Max alpha at y=0 (top edge):", max(top_alphas))
print("Max alpha at y=h-1 (bottom edge):", max(bottom_alphas))

# Also check mobile assets
for name in ['mobile-seamless-boy.png', 'mobile-seamless-candle.png', 'mobile-seamless-jewel.png']:
    m_im = Image.open(f'assets/{name}')
    print(f"{name}: size={m_im.size}, mode={m_im.mode}")
    mw, mh = m_im.size
    m_left = max([m_im.getpixel((0, y))[3] for y in range(0, mh, 20)])
    m_right = max([m_im.getpixel((mw - 1, y))[3] for y in range(0, mh, 20)])
    print(f"  {name} edge alphas: left={m_left}, right={m_right}")
