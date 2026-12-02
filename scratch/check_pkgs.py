for pkg in ['cv2', 'scipy', 'sklearn', 'torch', 'rembg', 'mediapipe', 'skimage']:
    try:
        __import__(pkg)
        print(f'{pkg}: available')
    except ImportError:
        print(f'{pkg}: NOT available')
