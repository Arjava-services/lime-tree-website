from PIL import Image
import numpy as np

for name in ['hd-isolated-boy.png', 'hd-isolated-candle.png', 'hd-isolated-jewellery.png']:
    im = Image.open(f'assets/{name}')
    arr = np.array(im)
    alpha = arr[:, :, 3]
    # Check pixels where alpha is between 1 and 250 (the edges/anti-aliasing)
    edge_mask = (alpha > 5) & (alpha < 250)
    edge_count = np.sum(edge_mask)
    solid_count = np.sum(alpha >= 250)
    print(f"{name}: solid pixels={solid_count}, antialiased edge pixels={edge_count}")
