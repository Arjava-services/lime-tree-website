from PIL import Image

candle = Image.open('assets/hd-isolated-candle.png')
cw, ch = candle.size
print("Candle size:", cw, ch)

# Find flame in candle
# The flame is near the top center
for y in range(0, int(ch * 0.4), 20):
    for x in range(int(cw * 0.4), int(cw * 0.6), 20):
        p = candle.getpixel((x, y))
        if p[3] > 100 and p[0] > 200 and p[1] > 180: # bright yellow/orange
            print(f"Candle flame pixel at x={x} ({x/cw*100:.1f}%), y={y} ({y/ch*100:.1f}%): {p}")
            break

jewel = Image.open('assets/hd-isolated-jewellery.png')
jw, jh = jewel.size
print("\nJewellery size:", jw, jh)
# Find emeralds (green pixels with high G, lower R)
for y in range(int(jh * 0.2), int(jh * 0.6), 30):
    for x in range(int(jw * 0.3), int(jw * 0.7), 30):
        p = jewel.getpixel((x, y))
        if p[3] > 150 and p[1] > 120 and p[1] > p[0] + 30: # green stone
            print(f"Emerald stone pixel at x={x} ({x/jw*100:.1f}%), y={y} ({y/jh*100:.1f}%): {p}")
            break
