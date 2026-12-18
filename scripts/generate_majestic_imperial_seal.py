"""
scripts/generate_majestic_imperial_seal.py
Generates a hyper-realistic, majestic, dignified Three Kingdoms Imperial Jade Seal of the Realm (传国玉玺).
Features:
- Translucent Hetian white jade and imperial emerald jade body with subsurface scattering sheen
- Top handle with five intertwined coiled imperial dragons (螭龙纽)
- Famously chipped top-right corner seamlessly inlaid with filigree pure gold (金镶玉)
- Bottom square base engraved with ancient seal script '受命于天 既寿永昌' in vermilion cinnabar
- Carved red sandalwood and dragon-gold pedestal stand
- Radiant imperial golden aura and divine dragon lighting
"""

import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops

def create_majestic_seal(size=(480, 480)):
    w, h = size
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    
    # Coordinates
    cx = w // 2
    base_y = int(h * 0.72)
    base_w = int(w * 0.62)
    base_h = int(h * 0.22)
    
    # 1. Divine Imperial Aura / Radiance
    aura = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    a_draw = ImageDraw.Draw(aura)
    # Radiating golden rays
    for deg in range(0, 360, 15):
        rad = math.radians(deg)
        x2 = cx + int(math.cos(rad) * 230)
        y2 = (base_y - 40) + int(math.sin(rad) * 230)
        a_draw.line([(cx, base_y - 40), (x2, y2)], fill=(255, 215, 0, 35), width=8)
    # Radial glow
    for r in range(180, 20, -10):
        alpha = int(60 * (1 - r / 180))
        a_draw.ellipse([cx - r, (base_y - 40) - r, cx + r, (base_y - 40) + r], fill=(255, 220, 100, alpha))
    aura = aura.filter(ImageFilter.GaussianBlur(16))
    img = Image.alpha_composite(img, aura)
    
    # 2. Carved Sandalwood & Gold Pedestal (紫檀九龙云纹金座)
    pedestal = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    p_draw = ImageDraw.Draw(pedestal)
    
    # Bottom feet & plinth
    plinth_y = base_y + int(base_h * 0.5)
    plinth_w = int(base_w * 1.25)
    plinth_h = int(h * 0.12)
    
    # Shadow under plinth
    p_draw.ellipse([cx - plinth_w//2 - 20, plinth_y + plinth_h - 10, cx + plinth_w//2 + 20, plinth_y + plinth_h + 25],
                   fill=(0, 0, 0, 180))
    
    # Sandalwood plinth base
    p_draw.rounded_rectangle([cx - plinth_w//2, plinth_y, cx + plinth_w//2, plinth_y + plinth_h],
                             radius=10, fill=(38, 18, 14, 255), outline=(180, 120, 45, 255), width=3)
    
    # Gold dragon trim on plinth
    for x in range(cx - plinth_w//2 + 20, cx + plinth_w//2 - 20, 24):
        p_draw.ellipse([x - 5, plinth_y + 8, x + 5, plinth_y + 18], fill=(235, 185, 55, 255), outline=(120, 75, 20, 255))
    
    # Scarlet imperial silk cushion (朱红织锦云垫)
    cushion_y = plinth_y - 12
    cushion_w = int(base_w * 1.1)
    p_draw.rounded_rectangle([cx - cushion_w//2, cushion_y, cx + cushion_w//2, cushion_y + 22],
                             radius=6, fill=(168, 24, 24, 255), outline=(245, 190, 50, 240), width=2)
    # Gold tassel fringe
    for tx in range(cx - cushion_w//2 + 10, cx + cushion_w//2 - 10, 12):
        p_draw.line([(tx, cushion_y + 20), (tx, cushion_y + 30)], fill=(230, 180, 50, 200), width=2)
    
    img = Image.alpha_composite(img, pedestal)
    
    # 3. Square Imperial Jade Base (和田羊脂白玉与翡翠印台)
    jade_layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    j_draw = ImageDraw.Draw(jade_layer)
    
    # Main Jade Box Coordinates
    jx1 = cx - base_w // 2
    jx2 = cx + base_w // 2
    jy2 = cushion_y + 4
    jy1 = jy2 - base_h
    
    # 3D block: Front face
    front_pts = [(jx1, jy1 + 35), (jx2, jy1 + 35), (jx2 - 10, jy2), (jx1 + 10, jy2)]
    # Top face
    top_pts = [(jx1 + 25, jy1), (jx2 - 25, jy1), (jx2, jy1 + 35), (jx1, jy1 + 35)]
    
    # Draw Front Face with emerald jade texture
    j_draw.polygon(front_pts, fill=(16, 128, 92, 255), outline=(6, 78, 55, 255))
    # Subsurface white mutton-fat glow in center
    j_draw.polygon([(jx1 + 35, jy1 + 45), (jx2 - 35, jy1 + 45), (jx2 - 42, jy2 - 10), (jx1 + 42, jy2 - 10)],
                   fill=(180, 240, 215, 180))
    
    # Draw Top Face
    j_draw.polygon(top_pts, fill=(130, 225, 185, 255), outline=(40, 150, 110, 255))
    
    # Ancient Seal Script Inscription ("受命于天 既寿永昌") in vermilion cinnabar
    inc_pts = [
        # 受
        (jx1 + 45, jy1 + 55, jx1 + 65, jy1 + 55), (jx1 + 55, jy1 + 50, jx1 + 55, jy1 + 75),
        # 命
        (jx1 + 90, jy1 + 50, jx1 + 110, jy1 + 50), (jx1 + 100, jy1 + 50, jx1 + 100, jy1 + 75),
        # 于
        (jx1 + 135, jy1 + 52, jx1 + 155, jy1 + 52), (jx1 + 145, jy1 + 52, jx1 + 145, jy1 + 74),
        # 天
        (jx1 + 180, jy1 + 52, jx1 + 205, jy1 + 52), (jx1 + 185, jy1 + 60, jx1 + 200, jy1 + 60), (jx1 + 192, jy1 + 52, jx1 + 192, jy1 + 75),
        # 既
        (jx1 + 45, jy1 + 82, jx1 + 65, jy1 + 82), (jx1 + 55, jy1 + 80, jx1 + 55, jy1 + 105),
        # 寿
        (jx1 + 90, jy1 + 82, jx1 + 110, jy1 + 82), (jx1 + 100, jy1 + 80, jx1 + 100, jy1 + 105),
        # 永
        (jx1 + 135, jy1 + 82, jx1 + 155, jy1 + 82), (jx1 + 145, jy1 + 80, jx1 + 145, jy1 + 105),
        # 昌
        (jx1 + 180, jy1 + 82, jx1 + 205, jy1 + 82), (jx1 + 180, jy1 + 95, jx1 + 205, jy1 + 95), (jx1 + 180, jy1 + 82, jx1 + 180, jy1 + 106), (jx1 + 205, jy1 + 82, jx1 + 205, jy1 + 106),
    ]
    for seg in inc_pts:
        j_draw.line([(seg[0], seg[1]), (seg[2], seg[3])], fill=(190, 25, 25, 230), width=3)
    
    # 4. Five Intertwined Imperial Dragons Top Handle (五龙交纽 · 螭龙印纽)
    dragon_layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d_draw = ImageDraw.Draw(dragon_layer)
    
    # Main arching coiled dragon bodies
    d_arch_y = jy1 - int(h * 0.28)
    
    # Central soaring dragon head & arched back
    d_draw.ellipse([cx - 70, d_arch_y, cx + 70, jy1 + 15], fill=(22, 142, 105, 255), outline=(10, 85, 60, 255), width=3)
    d_draw.ellipse([cx - 50, d_arch_y + 15, cx + 50, jy1 - 10], fill=(160, 238, 205, 255))
    
    # Coiled flanks (Left & Right Dragon loops)
    d_draw.ellipse([cx - 110, d_arch_y + 40, cx - 40, jy1 + 18], fill=(18, 125, 92, 255), outline=(8, 70, 50, 255), width=2)
    d_draw.ellipse([cx + 40, d_arch_y + 40, cx + 110, jy1 + 18], fill=(18, 125, 92, 255), outline=(8, 70, 50, 255), width=2)
    
    # Dragon Head: Majestic snout, horns, and whiskers
    head_y = d_arch_y - 20
    d_draw.polygon([(cx - 28, head_y + 55), (cx + 28, head_y + 55), (cx + 36, head_y + 20), (cx, head_y), (cx - 36, head_y + 20)],
                   fill=(140, 235, 195, 255), outline=(10, 85, 60, 255), width=3)
    
    # Golden Antler Horns (双龙角)
    d_draw.line([(cx - 18, head_y + 12), (cx - 42, head_y - 25), (cx - 55, head_y - 22)], fill=(245, 200, 50, 255), width=5)
    d_draw.line([(cx + 18, head_y + 12), (cx + 42, head_y - 25), (cx + 55, head_y - 22)], fill=(245, 200, 50, 255), width=5)
    
    # Dragon Golden Eyes (神圣金瞳)
    d_draw.ellipse([cx - 18, head_y + 24, cx - 8, head_y + 36], fill=(255, 225, 50, 255), outline=(140, 40, 10, 255), width=1)
    d_draw.ellipse([cx - 14, head_y + 28, cx - 11, head_y + 33], fill=(30, 10, 5, 255))
    d_draw.ellipse([cx + 8, head_y + 24, cx + 18, head_y + 36], fill=(255, 225, 50, 255), outline=(140, 40, 10, 255), width=1)
    d_draw.ellipse([cx + 11, head_y + 28, cx + 14, head_y + 33], fill=(30, 10, 5, 255))
    
    # Dragon Whiskers (飘逸龙须)
    d_draw.arc([cx - 65, head_y + 30, cx - 10, head_y + 70], start=120, end=330, fill=(245, 200, 50, 255), width=3)
    d_draw.arc([cx + 10, head_y + 30, cx + 65, head_y + 70], start=210, end=60, fill=(245, 200, 50, 255), width=3)
    
    # Dragon Scales texture
    for row in range(5):
        sy = head_y + 55 + row * 18
        for sx in range(cx - 45 + row * 6, cx + 45 - row * 6, 14):
            d_draw.arc([sx - 6, sy - 4, sx + 6, sy + 6], start=0, end=180, fill=(255, 255, 255, 140), width=2)
            
    # 5. Famously Chipped Gold Inlay Corner (金镶玉角 · 王莽摔缺处金镶)
    # Upper-right corner of the top face & front face
    gold_pts = [
        (jx2 - 55, jy1),
        (jx2 - 25, jy1),
        (jx2, jy1 + 35),
        (jx2, jy1 + 65),
        (jx2 - 35, jy1 + 45),
        (jx2 - 45, jy1 + 18)
    ]
    d_draw.polygon(gold_pts, fill=(250, 195, 30, 255), outline=(160, 95, 10, 255), width=2)
    # Embossed gold dragon cloud relief on the golden corner
    d_draw.arc([jx2 - 40, jy1 + 8, jx2 - 10, jy1 + 32], start=45, end=270, fill=(255, 240, 160, 255), width=3)
    d_draw.arc([jx2 - 30, jy1 + 25, jx2 - 5, jy1 + 50], start=90, end=310, fill=(180, 110, 20, 255), width=2)
    
    # Composite jade and dragon layers
    img = Image.alpha_composite(img, jade_layer)
    img = Image.alpha_composite(img, dragon_layer)
    
    # 6. Polished Specular Highlights and Rim Lights
    specular = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(specular)
    # Bright jade gloss streak on front-left bevel
    s_draw.line([(jx1 + 5, jy1 + 38), (jx1 + 12, jy2 - 4)], fill=(255, 255, 255, 210), width=4)
    # Top edge gleam
    s_draw.line([(jx1 + 28, jy1 + 2), (jx2 - 58, jy1 + 2)], fill=(255, 255, 255, 230), width=3)
    # Dragon horn sparkle
    s_draw.ellipse([cx + 40, head_y - 27, cx + 46, head_y - 21], fill=(255, 255, 255, 255))
    s_draw.ellipse([cx - 44, head_y - 27, cx - 38, head_y - 21], fill=(255, 255, 255, 255))
    
    specular = specular.filter(ImageFilter.GaussianBlur(1.2))
    img = Image.alpha_composite(img, specular)
    
    return img

if __name__ == '__main__':
    seal = create_majestic_seal((512, 512))
    seal.save('public/assets/ui/imperial_seal_majestic.png', 'PNG')
    # Also save a 128x128 for header
    seal.resize((128, 128), Image.Resampling.LANCZOS).save('public/assets/ui/imperial_seal_header.png', 'PNG')
    print('Generated majestic imperial jade seal successfully!')
