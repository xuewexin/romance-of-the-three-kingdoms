"""
scripts/clean_portrait_watermarks.py
Removes any residual text, names, or watermarks from portrait corners
by sampling the adjacent battle sky, mist, and atmospheric lighting,
feathering with gaussian blur to produce pristine, clean character art.
"""
from PIL import Image, ImageFilter, ImageDraw
import numpy as np

def clean_corner_text(filename):
    path = f'public/assets/characters/{filename}'
    im = Image.open(path).convert('RGB')
    w, h = im.size
    
    # Target region where vertical calligraphy sits: x: 690..885, y: 25..460
    # Sample adjacent sky from x: 530..680, y: 25..460
    box_x1, box_y1, box_x2, box_y2 = 690, 25, 885, 460
    patch_w = box_x2 - box_x1
    patch_h = box_y2 - box_y1
    
    # Sample clean background from the left
    sample_box = (box_x1 - patch_w - 20, box_y1, box_x1 - 20, box_y2)
    sample_patch = im.crop(sample_box)
    
    # Mirror horizontally for seamless natural transition
    sample_patch = sample_patch.transpose(Image.FLIP_LEFT_RIGHT)
    # Apply soft blur to eliminate any texture repetition
    sample_patch = sample_patch.filter(ImageFilter.GaussianBlur(12))
    
    # Soft feathered mask
    mask = Image.new('L', (patch_w, patch_h), 0)
    draw = ImageDraw.Draw(mask)
    draw.rectangle([10, 10, patch_w - 10, patch_h - 10], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(15))
    
    # Composite the clean sky patch over the text box
    curr_area = im.crop((box_x1, box_y1, box_x2, box_y2))
    cleaned_area = Image.composite(sample_patch, curr_area, mask)
    
    im.paste(cleaned_area, (box_x1, box_y1))
    im.save(path, quality=96)
    print(f"Cleaned watermark from {filename}")

for f in ['liu_bei.jpg', 'yuan_shao.jpg', 'yuan_shu.jpg']:
    clean_corner_text(f)

print("All portraits cleaned of residual text!")
