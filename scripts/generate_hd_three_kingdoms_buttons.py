"""
scripts/generate_hd_three_kingdoms_buttons.py
Creates authentic, high-definition physical texture buttons for the Three Kingdoms main menu:
1. btn_primary_wood_gold.png: Ancient Vermilion Lacquered Wood Tablet with Engraved Gold Dragon Border & Bronze Studs (朱红金丝雕漆御令牌)
2. btn_continue_tally.png: Dark Meteor Iron Tiger Tally Battle Tablet with Cyan-Gold Filigree (玄铁虎符征战令)
3. btn_secondary_bronze.png: Antique Sandalwood & Cast Bronze Plaque (紫檀青铜角符)
"""

import os
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

UI_DIR = 'public/assets/ui'
os.makedirs(UI_DIR, exist_ok=True)

def create_wood_texture(w, h, base_color=(125, 28, 28), grain_color=(85, 15, 15)):
    img = Image.new('RGB', (w, h), base_color)
    draw = ImageDraw.Draw(img)
    import random
    random.seed(42)
    # Draw horizontal wood grains
    for y in range(h):
        if random.random() < 0.6:
            g_offset = random.randint(-15, 15)
            c = (
                max(0, min(255, grain_color[0] + g_offset)),
                max(0, min(255, grain_color[1] + g_offset // 2)),
                max(0, min(255, grain_color[2] + g_offset // 2))
            )
            draw.line([(0, y), (w, y)], fill=c, width=1)
    img = img.filter(ImageFilter.GaussianBlur(1.2))
    return img

def create_iron_texture(w, h, base_color=(35, 42, 55), grain_color=(20, 25, 35)):
    img = Image.new('RGB', (w, h), base_color)
    draw = ImageDraw.Draw(img)
    import random
    random.seed(99)
    for y in range(h):
        if random.random() < 0.7:
            g_offset = random.randint(-20, 20)
            c = (
                max(0, min(255, grain_color[0] + g_offset)),
                max(0, min(255, grain_color[1] + g_offset)),
                max(0, min(255, grain_color[2] + g_offset))
            )
            draw.line([(0, y), (w, y)], fill=c, width=1)
    img = img.filter(ImageFilter.GaussianBlur(1.5))
    return img

def make_primary_wood_gold_btn(hover=False):
    w, h = 640, 128
    base = create_wood_texture(w, h, 
                               base_color=(140, 32, 32) if hover else (115, 24, 24),
                               grain_color=(90, 18, 18) if hover else (75, 12, 12))
    draw = ImageDraw.Draw(base, 'RGBA')
    
    # Outer carved beveled edge
    draw.rectangle([0, 0, w-1, h-1], outline=(30, 8, 8, 255), width=3)
    draw.rectangle([3, 3, w-4, h-4], outline=(180, 50, 40, 220), width=2)
    
    # Gold leaf filigree border (金丝龙纹描金边框)
    gold_outer = (255, 225, 120, 255) if hover else (212, 175, 55, 240)
    gold_inner = (255, 245, 180, 255) if hover else (245, 212, 100, 230)
    draw.rectangle([8, 8, w-9, h-9], outline=gold_outer, width=3)
    draw.rectangle([13, 13, w-14, h-14], outline=gold_inner, width=1)
    
    # 4 Bronze / Gold corner ornaments (四角如意纹铜角)
    corner_size = 28
    for cx, cy in [(8, 8), (w-9-corner_size, 8), (8, h-9-corner_size), (w-9-corner_size, h-9-corner_size)]:
        draw.rectangle([cx, cy, cx+corner_size, cy+corner_size], fill=(160, 120, 30, 220), outline=gold_outer, width=2)
        draw.ellipse([cx+6, cy+6, cx+corner_size-6, cy+corner_size-6], fill=(245, 215, 80, 255))
        
    # Ambient top light sheen
    for y in range(h // 2):
        alpha = int((1.0 - (y / (h / 2))) * (90 if hover else 60))
        draw.line([(14, y + 14), (w - 15, y + 14)], fill=(255, 250, 220, alpha))
        
    suffix = "_hover" if hover else ""
    out_path = os.path.join(UI_DIR, f"btn_primary_wood_gold{suffix}.png")
    base.save(out_path, format="PNG")
    print(f"Generated {out_path}")

def make_continue_tally_btn(hover=False):
    w, h = 800, 140
    base = create_iron_texture(w, h,
                               base_color=(40, 52, 70) if hover else (26, 34, 46),
                               grain_color=(25, 32, 45) if hover else (16, 22, 30))
    draw = ImageDraw.Draw(base, 'RGBA')
    
    # Dark steel carved rim
    draw.rectangle([0, 0, w-1, h-1], outline=(12, 16, 22, 255), width=3)
    draw.rectangle([3, 3, w-4, h-4], outline=(70, 95, 130, 180), width=2)
    
    # Silver & Cyan Tally Border (玄铁符节银边)
    border_col = (147, 197, 253, 255) if hover else (96, 165, 250, 220)
    inner_gold = (255, 215, 0, 230) if hover else (212, 175, 55, 180)
    draw.rectangle([8, 8, w-9, h-9], outline=border_col, width=3)
    draw.rectangle([13, 13, w-14, h-14], outline=inner_gold, width=1)
    
    # Side tally tiger notch grooves (虎符左右凹槽)
    draw.polygon([(8, h//2 - 20), (28, h//2), (8, h//2 + 20)], fill=(12, 16, 22, 255), outline=border_col)
    draw.polygon([(w-9, h//2 - 20), (w-29, h//2), (w-9, h//2 + 20)], fill=(12, 16, 22, 255), outline=border_col)
    
    # Top sheen
    for y in range(h // 2):
        alpha = int((1.0 - (y / (h / 2))) * (75 if hover else 45))
        draw.line([(14, y + 14), (w - 15, y + 14)], fill=(220, 240, 255, alpha))
        
    suffix = "_hover" if hover else ""
    out_path = os.path.join(UI_DIR, f"btn_continue_tally{suffix}.png")
    base.save(out_path, format="PNG")
    print(f"Generated {out_path}")

def make_secondary_bronze_btn(hover=False):
    w, h = 320, 80
    base = create_wood_texture(w, h,
                               base_color=(55, 42, 32) if hover else (38, 28, 22),
                               grain_color=(35, 25, 18) if hover else (24, 18, 14))
    draw = ImageDraw.Draw(base, 'RGBA')
    
    # Bronze border
    bronze_col = (234, 179, 8, 240) if hover else (180, 130, 45, 220)
    draw.rectangle([0, 0, w-1, h-1], outline=(15, 10, 8, 255), width=2)
    draw.rectangle([4, 4, w-5, h-5], outline=bronze_col, width=2)
    
    # Corner rivets
    for cx, cy in [(8, 8), (w-12, 8), (8, h-12), (w-12, h-12)]:
        draw.ellipse([cx, cy, cx+4, cy+4], fill=(245, 215, 80, 255))
        
    suffix = "_hover" if hover else ""
    out_path = os.path.join(UI_DIR, f"btn_secondary_bronze{suffix}.png")
    base.save(out_path, format="PNG")
    print(f"Generated {out_path}")

if __name__ == '__main__':
    make_primary_wood_gold_btn(False)
    make_primary_wood_gold_btn(True)
    make_continue_tally_btn(False)
    make_continue_tally_btn(True)
    make_secondary_bronze_btn(False)
    make_secondary_bronze_btn(True)
    print("All HD physical Three Kingdoms buttons generated successfully!")
