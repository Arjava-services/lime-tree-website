from PIL import Image

boy = Image.open('assets/good-vibes-boy-hd.jpg')
candle = Image.open('assets/verbena-candle-card-full.jpg')
jewel = Image.open('assets/jewellery-mannequin-card-full.jpg')

print("Boy size:", boy.size)
print("Candle size:", candle.size)
print("Jewel size:", jewel.size)
