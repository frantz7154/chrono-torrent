import os
import json
from PIL import Image
import numpy as np
import scipy.ndimage as ndimage

def find_sprites(sheet_path, bg_colors, min_size=30, threshold=35):
    img = Image.open(sheet_path)
    arr = np.array(img)
    
    # Create mask of non-background pixels
    non_bg = np.ones(arr.shape[:2], dtype=bool)
    for bg in bg_colors:
        diff = np.max(np.abs(arr[:, :, :3] - bg), axis=2)
        non_bg &= (diff > threshold)
        
    # Label connected components
    labeled, num_features = ndimage.label(non_bg)
    slices = ndimage.find_objects(labeled)
    
    boxes = []
    for sl in slices:
        if sl is not None:
            dy = sl[0].stop - sl[0].start
            dx = sl[1].stop - sl[1].start
            if dy >= min_size and dx >= min_size:
                boxes.append({
                    "x": int(sl[1].start),
                    "y": int(sl[0].start),
                    "w": int(dx),
                    "h": int(dy)
                })
                
    # Sort boxes: first by y (grouped in rows of approx 100px difference), then by x
    boxes.sort(key=lambda b: (round(b["y"] / 80), b["x"]))
    return boxes

bg_configs = {
    "player_ships": [[203, 203, 203], [247, 247, 247]],
    "enemies": [[197, 197, 197], [241, 241, 241]],
    "bullets": [[178, 178, 176], [222, 222, 222]]
}

layouts = {}
for name, bg_colors in bg_configs.items():
    file_path = f"assets/{name}.png"
    if os.path.exists(file_path):
        print(f"Processing {name}...")
        layouts[name] = find_sprites(file_path, bg_colors)
        print(f"  Found {len(layouts[name])} sprites.")
    else:
        print(f"File {file_path} not found!")

# Save to JSON
with open("assets/sprite_layouts.json", "w") as f:
    json.dump(layouts, f, indent=4)
print("Sprite layouts saved to assets/sprite_layouts.json!")
