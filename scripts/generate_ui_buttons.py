"""
Generate authentic Three Kingdoms physical UI button textures:
1. btn_primary_wood_gold.png & hover
2. btn_continue_tally.png & hover
3. btn_secondary_bronze.png & hover
"""
import os
import math
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

os.makedirs('public/assets/ui', exist_ok=True)

def create_wood_gold_button(width=640, height=128, is_hover=False):
    # Base lacquer wood gradient
    im = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    # Outer bronze / gold border bevel
    corner_r = 10
    outer_rect = [0, 0, width - 1, height - 1]
    
    # Fill wood background
    for y in range(height):
        ratio = y / height
        # Crimson lacquer to dark mahogany
        if not is_hover:
            r = int(140 - 75 * ratio + (math.sin(y * 0.15) * 8))
            g = int(22 - 12 * ratio)
            b = int(24 - 14 * ratio)
        else:
            r = int(185 - 90 * ratio + (math.sin(y * 0.15) * 10))
            g = int(35 - 18 * ratio)
            b = int(35 - 18 * ratio)
        draw.line([(6, y), (width - 7, y)], fill=(r, g, b, 255))
        
    # Add subtle wood grain
    for x in range(0, width, 4):
        var = int(math.sin(x * 0.08) * 15 + math.cos(x * 0.3) * 8)
        draw.line([(x, 4), (x, height - 5)], fill=(255, 200, 100, max(0, min(30, 15 + var))))

    # Gold frame
    gold_outer = (255, 215, 0, 255) if is_hover else (212, 175, 55, 240)
    gold_inner = (254, 240, 138, 255) if is_hover else (180, 140, 40, 220)
    bronze_shadow = (45, 20, 10, 255)
    
    # Outer frame
    draw.rounded_rectangle([2, 2, width - 3, height - 3], radius=corner_r, outline=gold_outer, width=3)
    draw.rounded_rectangle([6, 6, width - 7, height - 7], radius=corner_r - 2, outline=gold_inner, width=1)
    
    # Corner bronze decorative brackets (云雷纹铜角)
    corner_size = 22
    corners = [
        (4, 4, 4 + corner_size, 4 + corner_size),
        (width - 4 - corner_size, 4, width - 4, 4 + corner_size),
        (4, height - 4 - corner_size, 4 + corner_size, height - 4),
        (width - 4 - corner_size, height - 4 - corner_size, width - 4, height - 4)
    ]
    for c in corners:
        draw.rectangle(c, fill=(212, 175, 55, 220 if is_hover else 180))
        draw.rectangle([c[0]+2, c[1]+2, c[2]-2, c[3]-2], fill=(80, 50, 15, 220))
        # Center golden stud / rivet
        cx = (c[0] + c[2]) // 2
        cy = (c[1] + c[3]) // 2
        draw.ellipse([cx-3, cy-3, cx+3, cy+3], fill=(255, 225, 100, 255))

    # Inner bevel highlight
    draw.line([(10, 8), (width - 11, 8)], fill=(255, 255, 200, 140 if is_hover else 90), width=2)
    # Bottom shadow
    draw.line([(10, height - 8), (width - 11, height - 8)], fill=(20, 5, 5, 220), width=2)
    
    return im

def create_continue_tally_button(width=840, height=148, is_hover=False):
    # Military tally plate: Dark damascene steel & imperial navy with gold inlay
    im = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    corner_r = 12
    # Fill metallic dark indigo/steel background
    for y in range(height):
        ratio = y / height
        if not is_hover:
            r = int(22 + 10 * math.sin(y * 0.1) - 8 * ratio)
            g = int(35 + 8 * math.sin(y * 0.12) - 12 * ratio)
            b = int(75 - 25 * ratio)
        else:
            r = int(30 + 12 * math.sin(y * 0.1) - 6 * ratio)
            g = int(50 + 12 * math.sin(y * 0.12) - 10 * ratio)
            b = int(115 - 30 * ratio)
        draw.line([(8, y), (width - 9, y)], fill=(r, g, b, 255))
        
    # Fine metallic brush streaks
    for x in range(0, width, 5):
        streak_alpha = int(12 + math.sin(x * 0.2) * 8)
        draw.line([(x, 6), (x, height - 7)], fill=(180, 210, 255, streak_alpha))

    # Border: Azure / Gold Damascened Border
    outer_gold = (212, 175, 55, 255) if is_hover else (140, 170, 220, 220)
    inner_line = (254, 240, 138, 230) if is_hover else (96, 165, 250, 180)
    
    draw.rounded_rectangle([3, 3, width - 4, height - 4], radius=corner_r, outline=outer_gold, width=3)
    draw.rounded_rectangle([8, 8, width - 9, height - 9], radius=corner_r - 3, outline=inner_line, width=1)
    
    # Rivets / studs along top and bottom
    for x in range(30, width - 30, 48):
        # Top rivet
        draw.ellipse([x - 3, 10, x + 3, 16], fill=(212, 175, 55, 220))
        draw.ellipse([x - 1, 11, x + 1, 13], fill=(255, 255, 200, 240))
        # Bottom rivet
        draw.ellipse([x - 3, height - 17, x + 3, height - 11], fill=(212, 175, 55, 220))
        draw.ellipse([x - 1, height - 16, x + 1, height - 14], fill=(255, 255, 200, 240))

    # Corner reinforces
    c_w = 26
    c_h = 26
    corners = [
        (5, 5, 5 + c_w, 5 + c_h),
        (width - 5 - c_w, 5, width - 5, 5 + c_h),
        (5, height - 5 - c_h, 5 + c_w, height - 5),
        (width - 5 - c_w, height - 5 - c_h, width - 5, height - 5)
    ]
    for c in corners:
        draw.rectangle(c, fill=(180, 150, 60, 200 if is_hover else 150))
        draw.rectangle([c[0]+2, c[1]+2, c[2]-2, c[3]-2], fill=(20, 30, 50, 220))
        cx = (c[0] + c[2]) // 2
        cy = (c[1] + c[3]) // 2
        draw.ellipse([cx-3, cy-3, cx+3, cy+3], fill=(250, 210, 80, 240))

    # Top highlight
    draw.line([(12, 10), (width - 13, 10)], fill=(255, 255, 255, 110 if is_hover else 60), width=2)
    # Bottom shadow
    draw.line([(12, height - 10), (width - 13, height - 10)], fill=(5, 10, 20, 230), width=2)

    return im

def create_secondary_bronze_button(width=420, height=96, is_hover=False):
    # Dark sandalwood & antique bronze plaque
    im = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    corner_r = 8
    for y in range(height):
        ratio = y / height
        if not is_hover:
            r = int(36 - 16 * ratio + math.sin(y * 0.2) * 4)
            g = int(26 - 12 * ratio)
            b = int(20 - 9 * ratio)
        else:
            r = int(58 - 20 * ratio + math.sin(y * 0.2) * 5)
            g = int(42 - 15 * ratio)
            b = int(30 - 10 * ratio)
        draw.line([(6, y), (width - 7, y)], fill=(r, g, b, 255))
        
    border_color = (255, 215, 0, 240) if is_hover else (160, 125, 60, 210)
    inner_color = (254, 240, 138, 200) if is_hover else (100, 75, 35, 160)
    
    draw.rounded_rectangle([2, 2, width - 3, height - 3], radius=corner_r, outline=border_color, width=2)
    draw.rounded_rectangle([5, 5, width - 6, height - 6], radius=corner_r - 2, outline=inner_color, width=1)
    
    # Corner rivets
    for cx, cy in [(10, 10), (width - 11, 10), (10, height - 11), (width - 11, height - 11)]:
        draw.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=(212, 175, 55, 230))

    # Top bevel
    draw.line([(8, 6), (width - 9, 6)], fill=(255, 235, 180, 90 if is_hover else 50), width=1)
    return im

# Render all buttons
btn_primary = create_wood_gold_button(640, 128, False)
btn_primary.save('public/assets/ui/btn_primary_wood_gold.png', 'PNG')
btn_primary_h = create_wood_gold_button(640, 128, True)
btn_primary_h.save('public/assets/ui/btn_primary_wood_gold_hover.png', 'PNG')

btn_continue = create_continue_tally_button(840, 148, False)
btn_continue.save('public/assets/ui/btn_continue_tally.png', 'PNG')
btn_continue_h = create_continue_tally_button(840, 148, True)
btn_continue_h.save('public/assets/ui/btn_continue_tally_hover.png', 'PNG')

btn_secondary = create_secondary_bronze_button(420, 96, False)
btn_secondary.save('public/assets/ui/btn_secondary_bronze.png', 'PNG')
btn_secondary_h = create_secondary_bronze_button(420, 96, True)
btn_secondary_h.save('public/assets/ui/btn_secondary_bronze_hover.png', 'PNG')

print("All physical Three Kingdoms button textures generated successfully in public/assets/ui!")
