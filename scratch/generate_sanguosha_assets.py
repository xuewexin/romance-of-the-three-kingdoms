import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

os.makedirs('public/assets/cards', exist_ok=True)

def generate_sanguosha_frames():
    """Generates authentic Sanguosha card frame borders and parchment texture."""
    CW, CH = 180, 270 # Standard card size
    
    # 1. Parchment text background
    parchment = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    pdraw = ImageDraw.Draw(parchment)
    # Base antique parchment color (#ecdcb8)
    pdraw.rectangle([0, 0, CW, CH], fill=(236, 220, 184, 255))
    # Procedural parchment noise
    np.random.seed(42)
    p_noise = np.random.rand(CH, CW) * 28.0
    p_arr = np.array(parchment, dtype=np.float32)
    for c in range(3):
        p_arr[:, :, c] = np.clip(p_arr[:, :, c] - p_noise, 180, 255)
    parchment = Image.fromarray(np.uint8(p_arr))
    parchment.save('public/assets/cards/card_parchment_bg.png', 'PNG')
    print("Saved card_parchment_bg.png")

    # 2. Frames for ATTACK, SKILL, POWER
    frame_types = [
        ('attack', (160, 24, 24), (218, 165, 32), (180, 20, 20)),  # Vermilion & Bronze
        ('skill', (24, 60, 115), (200, 180, 80), (35, 75, 140)),   # Imperial Indigo & Gold
        ('power', (85, 24, 115), (255, 215, 0), (120, 30, 150))    # Imperial Purple & Gold
    ]

    for fname, base_col, trim_col, banner_col in frame_types:
        frame = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        fdraw = ImageDraw.Draw(frame)
        
        # Outer border with rounded corners
        fdraw.rounded_rectangle([0, 0, CW - 1, CH - 1], radius=10, outline=trim_col, width=4)
        fdraw.rounded_rectangle([3, 3, CW - 4, CH - 4], radius=8, outline=(20, 15, 12, 220), width=2)
        
        # Header banner zone (height ~38px)
        fdraw.rounded_rectangle([4, 4, CW - 5, 38], radius=6, fill=base_col, outline=trim_col, width=1)
        
        # Top corners bronze reinforcement brackets (包铜兽面角)
        corner_size = 14
        # Top-left
        fdraw.polygon([(0, 0), (corner_size, 0), (0, corner_size)], fill=trim_col)
        # Top-right
        fdraw.polygon([(CW, 0), (CW - corner_size, 0), (CW, corner_size)], fill=trim_col)
        # Bottom-left
        fdraw.polygon([(0, CH), (corner_size, CH), (0, CH - corner_size)], fill=trim_col)
        # Bottom-right
        fdraw.polygon([(CW, CH), (CW - corner_size, CH), (CW, CH - corner_size)], fill=trim_col)
        
        # Central illustration window border (Y: 42 to 142)
        fdraw.rectangle([8, 42, CW - 9, 142], outline=trim_col, width=2)
        fdraw.rectangle([10, 44, CW - 11, 140], outline=(15, 10, 8, 180), width=1)
        
        # Inner text scroll border (Y: 146 to 244)
        fdraw.rectangle([8, 146, CW - 9, 244], outline=(184, 134, 11, 140), width=1)
        
        # Bottom decorative border
        fdraw.line([(12, 248), (CW - 13, 248)], fill=trim_col, width=1)
        
        out_p = f'public/assets/cards/frame_{fname}.png'
        frame.save(out_p, 'PNG')
        print(f"Saved {out_p}")

def generate_card_art_paintings():
    """Generates rich, thematic Three Kingdoms digital concept art illustrations for cards."""
    # Standard illustration window size: 320x200
    IW, IH = 320, 200
    
    art_themes = [
        # 1. Spear pierce (Zhao Yun / Strike)
        ('card_spear_pierce.jpg', 'SPEAR', (20, 30, 45), (200, 220, 255)),
        # 2. Green dragon blade cleave (Guan Yu / Cleave)
        ('card_blade_cleave.jpg', 'DRAGON_BLADE', (15, 35, 25), (52, 211, 153)),
        # 3. Seven in seven out (Heroic charge through army)
        ('card_seven_in_seven_out.jpg', 'CAVALRY_CHARGE', (35, 25, 20), (255, 215, 0)),
        # 4. Iron defense (Shield wall & deflection sparks)
        ('card_iron_defense.jpg', 'SHIELD', (25, 30, 35), (245, 158, 11)),
        # 5. Strategist feather fan & Bagua array (Zhuge Liang)
        ('card_feather_fan.jpg', 'FAN_BAGUA', (20, 25, 40), (56, 189, 248)),
        # 6. Burning ships at Red Cliff (Fire attack)
        ('card_burning_ships.jpg', 'FIRE_SHIPS', (45, 15, 10), (239, 68, 68)),
        # 7. Straw boats borrowing arrows
        ('card_straw_boats.jpg', 'STRAW_BOATS', (25, 35, 40), (148, 163, 184)),
        # 8. Empty city playing guqin
        ('card_empty_city.jpg', 'EMPTY_CITY', (30, 25, 35), (216, 180, 254)),
        # 9. Arrow rain (Volley of arrows)
        ('card_arrow_rain.jpg', 'ARROW_RAIN', (20, 20, 25), (251, 191, 36)),
        # 10. Warlord duel clash
        ('card_duel_clash.jpg', 'DUEL', (35, 20, 25), (248, 113, 113)),
        # 11. Stratagem bamboo scroll & imperial tally
        ('card_stratagem_scroll.jpg', 'SCROLL', (30, 25, 18), (212, 175, 55)),
        # 12. Warm wine & bronze cauldron
        ('card_wine_vessel.jpg', 'WINE', (35, 18, 15), (255, 180, 100)),
        # 13. Thunder and lightning storm
        ('card_thunder_lightning.jpg', 'THUNDER', (25, 15, 40), (168, 85, 247)),
        # 14. Heavy iron cavalry charge
        ('card_cavalry_charge.jpg', 'HORSE', (35, 25, 18), (234, 179, 8)),
        # 15. Moonlight beauty dance (Diao Chan / Zhen Ji)
        ('card_moon_allure.jpg', 'MOON_DANCE', (35, 20, 35), (244, 114, 182)),
        # 16. Serpent spear thrust (Zhang Fei)
        ('card_snake_spear.jpg', 'SNAKE_SPEAR', (30, 15, 25), (239, 68, 68)),
        # 17. Flooding seven armies
        ('card_water_flood.jpg', 'WATER_FLOOD', (15, 35, 45), (56, 189, 248)),
        # 18. Iron chains linking warships
        ('card_iron_link.jpg', 'CHAINS', (25, 25, 25), (212, 175, 55)),
        # 19. Frenzy dual scimitars & bells (Gan Ning)
        ('card_frenzy_daggers.jpg', 'DAGGERS', (35, 20, 15), (245, 158, 11)),
        # 20. Imperial golden decree & jade seal
        ('card_imperial_decree.jpg', 'DECREE', (35, 28, 12), (255, 215, 0))
    ]

    for fname, motif, bg_color, accent_color in art_themes:
        img = Image.new('RGB', (IW, IH), bg_color)
        draw = ImageDraw.Draw(img)
        
        # 1. Atmospheric digital painting background gradients
        for y in range(IH):
            grad = y / float(IH)
            r = int(bg_color[0] * (1.0 - grad * 0.4) + accent_color[0] * grad * 0.25)
            g = int(bg_color[1] * (1.0 - grad * 0.4) + accent_color[1] * grad * 0.25)
            b = int(bg_color[2] * (1.0 - grad * 0.4) + accent_color[2] * grad * 0.25)
            draw.line([(0, y), (IW, y)], fill=(r, g, b))
            
        # 2. Dynamic motif elements
        np.random.seed(len(fname))
        cx, cy = IW // 2, IH // 2
        
        if motif in ['SPEAR', 'SNAKE_SPEAR']:
            # Powerful diagonal spear thrust with motion streak
            for i in range(12):
                sx = int(cx - 100 + i * 18)
                sy = int(cy + 60 - i * 12)
                draw.line([(sx - 40, sy + 30), (sx + 40, sy - 30)], fill=(accent_color[0], accent_color[1], accent_color[2]), width=2)
            # Spear shaft & gleaming silver tip
            draw.line([(cx - 120, cy + 70), (cx + 80, cy - 50)], fill=(220, 225, 235), width=5)
            # Glowing spearhead
            draw.polygon([(cx + 80, cy - 50), (cx + 120, cy - 75), (cx + 95, cy - 35)], fill=(255, 255, 255))
            # Dragon aura around spear
            draw.arc([cx + 60, cy - 70, cx + 130, cy - 30], 0, 360, fill=accent_color, width=3)
            
        elif motif == 'DRAGON_BLADE':
            # Crescent blade cleaving down
            draw.arc([cx - 80, cy - 80, cx + 100, cy + 100], 190, 340, fill=(230, 240, 235), width=8)
            draw.arc([cx - 75, cy - 75, cx + 95, cy + 95], 190, 340, fill=accent_color, width=4)
            # Green dragon flame trail
            for _ in range(25):
                fx = cx + np.random.randint(-80, 80)
                fy = cy + np.random.randint(-60, 60)
                draw.ellipse([fx, fy, fx + 6, fy + 6], fill=(52, 211, 153))
                
        elif motif in ['SHIELD', 'FAN_BAGUA', 'EMPTY_CITY']:
            # Radiant Eight Trigrams / Shield Barrier Circle
            draw.ellipse([cx - 65, cy - 65, cx + 65, cy + 65], outline=accent_color, width=3)
            draw.ellipse([cx - 50, cy - 50, cx + 50, cy + 50], outline=(255, 255, 255), width=1)
            # Trigram radial rays
            for a in range(0, 360, 45):
                rad = math.radians(a)
                rx1 = cx + math.cos(rad) * 45
                ry1 = cy + math.sin(rad) * 45
                rx2 = cx + math.cos(rad) * 65
                ry2 = cy + math.sin(rad) * 65
                draw.line([(rx1, ry1), (rx2, ry2)], fill=accent_color, width=2)
            # Core Yin-Yang or Shield emblem
            draw.ellipse([cx - 25, cy - 25, cx + 25, cy + 25], fill=accent_color)
            
        elif motif in ['FIRE_SHIPS', 'WATER_FLOOD']:
            # River waves and blazing fire / water vortex
            for wave in range(5):
                wy = cy - 20 + wave * 25
                draw.arc([20, wy, IW - 20, wy + 50], 0, 180, fill=accent_color, width=4)
            # Flying sparks or water splashes
            for _ in range(35):
                fx = np.random.randint(10, IW - 10)
                fy = np.random.randint(10, IH - 10)
                draw.ellipse([fx, fy, fx + 5, fy + 5], fill=(255, 230, 100))
                
        elif motif in ['ARROW_RAIN', 'DUEL', 'CAVALRY_CHARGE', 'HORSE']:
            # Barrage of arrows / charging silhouettes
            for i in range(16):
                ax = 30 + i * 18
                ay = 20 + (i % 4) * 15
                draw.line([(ax, ay), (ax + 50, ay + 70)], fill=(220, 200, 160), width=2)
                draw.polygon([(ax + 50, ay + 70), (ax + 54, ay + 66), (ax + 46, ay + 74)], fill=(255, 255, 255))
            # Ground dust & war flags
            draw.polygon([(0, IH), (IW, IH), (IW, cy + 40), (0, cy + 60)], fill=(40, 25, 18))
            
        elif motif in ['SCROLL', 'DECREE', 'WINE', 'MOON_DANCE', 'CHAINS', 'DAGGERS', 'THUNDER', 'STRAW_BOATS']:
            # Classical scroll / vessel / talisman / chains
            draw.ellipse([cx - 60, cy - 40, cx + 60, cy + 40], outline=accent_color, width=3)
            draw.line([(cx - 70, cy), (cx + 70, cy)], fill=(255, 235, 150), width=2)
            for _ in range(25):
                px = cx + np.random.randint(-70, 70)
                py = cy + np.random.randint(-50, 50)
                draw.ellipse([px, py, px + 4, py + 4], fill=accent_color)
                
        # 3. Artistic Vignette & Brush Polish
        img = img.filter(ImageFilter.GaussianBlur(radius=0.8))
        enh_con = ImageEnhance.Contrast(img)
        img = enh_con.enhance(1.15)
        enh_col = ImageEnhance.Color(img)
        img = enh_col.enhance(1.20)
        
        # Save card art
        out_path = os.path.join('public/assets/cards', fname)
        img.save(out_path, 'JPEG', quality=92)
        print(f"Saved {out_path}")

if __name__ == '__main__':
    print("Generating Sanguosha card frames...")
    generate_sanguosha_frames()
    print("Generating Sanguosha card illustration paintings...")
    generate_card_art_paintings()
    print("All Sanguosha card assets generated successfully!")
