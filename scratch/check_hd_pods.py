from PIL import Image

b = Image.open('assets/hd-pod-clothing-boy.png')
c = Image.open('assets/hd-pod-home-candle.png')
j = Image.open('assets/hd-pod-jewellery-earkart.png')

print("HD Pod Boy:", b.size, b.mode)
print("HD Pod Candle:", c.size, c.mode)
print("HD Pod Jewel:", j.size, j.mode)
