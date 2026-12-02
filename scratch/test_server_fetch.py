import urllib.request

try:
    with urllib.request.urlopen('http://localhost:3000/') as response:
        content = response.read().decode('utf-8')
        print(f"Server HTTP Status: {response.status}")
        
        checks = [
            'assets/limetree-showcase-seamless-stage.png',
            'showcase-panoramic-stage',
            'showcase-content-row',
            'hotzone-clothing',
            'hotzone-candle',
            'hotzone-jewellery',
            'assets/mobile-seamless-boy.png',
            'assets/mobile-seamless-candle.png',
            'assets/mobile-seamless-jewel.png',
            'Riya Trends',
            'Glow Home',
            'Earkart',
            'Shop Now'
        ]
        
        all_passed = True
        for c in checks:
            present = c in content
            if not present:
                all_passed = False
            print(f"Check '{c}': {'[PASS]' if present else '[FAIL]'}")
            
        print("\nAll checks passed!" if all_passed else "\nSome checks failed!")
except Exception as e:
    print(f"Fetch error: {e}")
