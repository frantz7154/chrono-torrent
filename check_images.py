from PIL import Image
import glob
import os

print("--- DIAGNOSTIC IMAGE ANALYZER ---")
art_dir = r"c:\Users\Jared.Reid\Downloads\art"
files = glob.glob(os.path.join(art_dir, "*.png"))

for f in files:
    img = Image.open(f)
    width, height = img.size
    
    # Analyze the colors of the 4 corners and the center to identify background style
    corners = [
        img.getpixel((10, 10)),
        img.getpixel((width - 10, 10)),
        img.getpixel((10, height - 10)),
        img.getpixel((width - 10, height - 10)),
        img.getpixel((width // 2, height // 2))
    ]
    
    print(f"FILE: {os.path.basename(f)}")
    print(f"  Dimensions: {width} x {height}")
    print(f"  Corners & Center Pixels (RGBA/RGB): {corners}")
    
    # Estimate if it is dark or bright
    brightness = []
    for c in corners:
        # Standard luminance formula: Y = 0.299R + 0.587G + 0.114B
        luma = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
        brightness.append(luma)
    avg_brightness = sum(brightness) / len(brightness)
    print(f"  Estimated Brightness: {avg_brightness:.2f} (0=black, 255=white)")
    print("-" * 40)
