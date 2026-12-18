import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

def generate_imperial_jade_seal(size=600):
    """
    Procedurally paints an authentic, high-end Three Kingdoms game concept art
    Imperial Jade Seal (传国玉玺: 受命于天 既寿永昌 · 金镶玉角 · 五龙交纽)
    styled specifically for '乱世残卷' dark fantasy Three Kingdoms aesthetics.
    """
    W, H = size, size
    
    # 1. Heightmap and normal generation for 3D isometric Jade Seal
    # Coordinates centered at (W//2, H//2 + 20)
    cx, cy = W // 2, H // 2 + 15
    
    # Base dimensions for 3/4 isometric perspective
    # Top face: parallelogram
    # Front-left face: parallelogram
    # Front-right face: parallelogram
    # Bottom plinth
    
    # We will build layered rendering:
    # Layer A: Background Celestial Dragon Aura & Smoke
    # Layer B: Pedestal & Vermilion Cinnabar Inscription Base
    # Layer C: Jade Seal Cubic Body (with Relief Engravings & SSS)
    # Layer D: Gold-Inlaid Chipped Corner (金镶玉) with high metallic luster
    # Layer E: Sculpted Five-Dragon Knob (五龙盘踞交纽) atop the seal
    # Layer F: Golden Dragon War-Qi Aura & Embers
    # Layer G: Digital Painting Brush Texture & Highlights
    
    # Canvas
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    
    # --- LAYER A: Celestial Dragon Aura & Ambient Glow ---
    aura = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    adraw = ImageDraw.Draw(aura)
    # Golden-emerald divine radiance behind seal
    for r in range(220, 40, -15):
        alpha = int(45 * (1.0 - r / 220.0))
        adraw.ellipse([cx - r, cy - r - 40, cx + r, cy + r - 40], 
                      fill=(212, 175, 55, alpha))
    for r in range(160, 20, -12):
        alpha = int(60 * (1.0 - r / 160.0))
        adraw.ellipse([cx - r, cy - r - 60, cx + r, cy + r - 60], 
                      fill=(52, 211, 153, alpha))
    aura = aura.filter(ImageFilter.GaussianBlur(radius=25))
    canvas.paste(aura, (0, 0), aura)
    
    # --- LAYER B: Carved Rosewood & Cinnabar Plinth ---
    # Isometric vertices for the bottom base
    plinth_img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    pdraw = ImageDraw.Draw(plinth_img)
    
    # Ground shadow under plinth
    pdraw.ellipse([cx - 180, cy + 140, cx + 180, cy + 200], fill=(0, 0, 0, 200))
    pdraw.ellipse([cx - 140, cy + 145, cx + 140, cy + 190], fill=(0, 0, 0, 240))
    plinth_img = plinth_img.filter(ImageFilter.GaussianBlur(radius=12))
    canvas.paste(plinth_img, (0, 0), plinth_img)
    
    plinth_solid = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    pdraw = ImageDraw.Draw(plinth_solid)
    
    # Three-tiered Imperial Plinth (紫檀描金双层须弥座)
    # Tier 1 (Lowest bronze-lacquer stand)
    b_pts = [
        (cx, cy + 175),           # bottom front
        (cx + 170, cy + 115),     # bottom right
        (cx + 170, cy + 95),      # top right
        (cx, cy + 155),           # top front
        (cx - 170, cy + 95),      # top left
        (cx - 170, cy + 115)      # bottom left
    ]
    # Front-left face of base
    pdraw.polygon([(cx - 170, cy + 95), (cx, cy + 155), (cx, cy + 175), (cx - 170, cy + 115)],
                  fill=(28, 16, 12, 255), outline=(184, 134, 11, 200))
    # Front-right face of base
    pdraw.polygon([(cx, cy + 155), (cx + 170, cy + 95), (cx + 170, cy + 115), (cx, cy + 175)],
                  fill=(18, 10, 8, 255), outline=(139, 90, 43, 200))
    
    # Tier 2 (Vermilion Cinnabar Pad - 朱砂印泥封基)
    # Front-left face
    pdraw.polygon([(cx - 150, cy + 78), (cx, cy + 132), (cx, cy + 146), (cx - 150, cy + 92)],
                  fill=(160, 28, 28, 255), outline=(218, 165, 32, 220))
    # Front-right face
    pdraw.polygon([(cx, cy + 132), (cx + 150, cy + 78), (cx + 150, cy + 92), (cx, cy + 146)],
                  fill=(115, 18, 18, 255), outline=(184, 134, 11, 220))
    # Top face of cinnabar pad
    pdraw.polygon([(cx, cy + 132), (cx + 150, cy + 78), (cx, cy + 24), (cx - 150, cy + 78)],
                  fill=(185, 38, 38, 255), outline=(255, 215, 0, 180))
                  
    # Golden relief filigree along plinth edge
    for i in range(12):
        t = i / 12.0
        # left edge line points
        lx = int((1 - t) * (cx - 145) + t * cx)
        ly = int((1 - t) * (cy + 82) + t * (cy + 136))
        pdraw.line([(lx, ly), (lx, ly + 8)], fill=(255, 215, 0, 220), width=2)
        # right edge line points
        rx = int((1 - t) * cx + t * (cx + 145))
        ry = int((1 - t) * (cy + 136) + t * (cy + 82))
        pdraw.line([(rx, ry), (rx, ry + 8)], fill=(212, 175, 55, 180), width=2)
        
    canvas.paste(plinth_solid, (0, 0), plinth_solid)
    
    # --- LAYER C: 3D Isometric Hetian Jade Cubic Seal ---
    # The cube dimensions:
    # Center-front bottom corner: (cx, cy + 125)
    # Left bottom corner: (cx - 135, cy + 75)
    # Right bottom corner: (cx + 135, cy + 75)
    # Center-back bottom corner: (cx, cy + 25)
    # Height of cube: H_cube = 105 px
    H_cube = 105
    
    jade_img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    jdraw = ImageDraw.Draw(jade_img)
    
    # Vertices of the Jade Block
    V_f_b = (cx, cy + 125)               # front bottom
    V_l_b = (cx - 135, cy + 75)          # left bottom
    V_r_b = (cx + 135, cy + 75)          # right bottom
    V_b_b = (cx, cy + 25)                # back bottom
    
    V_f_t = (cx, cy + 125 - H_cube)      # front top (cx, cy + 20)
    V_l_t = (cx - 135, cy + 75 - H_cube) # left top (cx - 135, cy - 30)
    V_r_t = (cx + 135, cy + 75 - H_cube) # right top (cx + 135, cy - 30)
    V_b_t = (cx, cy + 25 - H_cube)       # back top (cx, cy - 80)
    
    # 1. Left Face of Jade Cube (lit by soft ambient & key light)
    # Rich Hetian Emerald & Mutton-Fat Jade gradient
    left_poly = [V_l_b, V_f_b, V_f_t, V_l_t]
    # Draw textured left face with jade marbling
    jdraw.polygon(left_poly, fill=(58, 120, 96, 255))
    
    # 2. Right Face of Jade Cube (in shadow, deep imperial jade)
    right_poly = [V_f_b, V_r_b, V_r_t, V_f_t]
    jdraw.polygon(right_poly, fill=(30, 68, 54, 255))
    
    # 3. Top Face of Jade Cube
    top_poly = [V_f_t, V_r_t, V_b_t, V_l_t]
    jdraw.polygon(top_poly, fill=(88, 168, 136, 255))
    
    # Render rich Hetian Jade marble texture onto the faces
    # We create a procedural jade noise layer
    np.random.seed(42)
    noise = np.random.rand(H, W) * 40.0
    jade_arr = np.array(jade_img, dtype=np.float32)
    
    # Add green-cyan translucency and subsurface scattering
    for y in range(H):
        for x in range(W):
            if jade_arr[y, x, 3] > 0:
                n = noise[y, x]
                # Light falloff from top-left
                dist_factor = (x * 0.4 - y * 0.3 + 120.0) / 250.0
                dist_factor = np.clip(dist_factor, -0.3, 0.4)
                
                # SSS Jade green tint
                jade_arr[y, x, 0] = np.clip(jade_arr[y, x, 0] * (1.0 + dist_factor) + n * 0.5, 20, 240)
                jade_arr[y, x, 1] = np.clip(jade_arr[y, x, 1] * (1.0 + dist_factor) + n * 0.7 + 10, 50, 255)
                jade_arr[y, x, 2] = np.clip(jade_arr[y, x, 2] * (1.0 + dist_factor) + n * 0.6 + 8, 40, 245)
                
    jade_img = Image.fromarray(np.uint8(jade_arr))
    jdraw = ImageDraw.Draw(jade_img)
    
    # Engrave Han Dynasty Cloud-Dragon (云雷螭龙纹) on Left Face
    for i in range(5):
        y_offset = (cy - 10) + i * 22
        x_start = cx - 115 + i * 8
        x_end = cx - 15 - i * 4
        # Gold inlaid incised line
        jdraw.line([(x_start, y_offset - 20), (x_end, y_offset + 25)], 
                   fill=(218, 165, 32, 160), width=2)
        # Ancient spiral cloud hook
        jdraw.arc([x_start + 15, y_offset - 5, x_start + 45, y_offset + 15], 
                  0, 270, fill=(255, 215, 0, 190), width=2)
                  
    # Engrave Archaic Seal Script / Taotie motif on Right Face
    for i in range(5):
        y_offset = (cy - 10) + i * 22
        x_start = cx + 15 + i * 4
        x_end = cx + 115 - i * 8
        jdraw.line([(x_start, y_offset + 25), (x_end, y_offset - 20)], 
                   fill=(184, 134, 11, 140), width=2)
        jdraw.arc([x_end - 45, y_offset - 5, x_end - 15, y_offset + 15], 
                  90, 360, fill=(212, 175, 55, 170), width=2)
                  
    # Subsurface Translucent Edges (玉质透光倒角高光)
    jdraw.line([V_l_t, V_f_t], fill=(180, 240, 215, 230), width=3)
    jdraw.line([V_f_t, V_r_t], fill=(130, 210, 180, 180), width=2)
    jdraw.line([V_f_b, V_f_t], fill=(195, 245, 225, 240), width=3) # front sharp ridge
    jdraw.line([V_l_b, V_f_b], fill=(140, 215, 185, 190), width=2)
    jdraw.line([V_f_b, V_r_b], fill=(90, 160, 135, 160), width=2)
    
    canvas.paste(jade_img, (0, 0), jade_img)
    
    # --- LAYER D: The Historic Gold-Inlaid Chipped Corner (金镶玉角) ---
    # Location: Front-Right Top Corner of the Jade Block
    # V_r_t = (cx + 135, cy + 75 - H_cube) = (cx + 135, cy - 30)
    # Historical account: 王莽逼汉元帝皇后投玺于殿，缺其一角，命尚方良工以黄金镶之
    gold_img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(gold_img)
    
    gx = cx + 135
    gy = cy - 30
    
    # Golden chipped corner facets (multi-plane beveled pure gold repair)
    # The gold piece covers the corner from 45px inwards on top face, front-right face, and back-right face
    p_gold_corner = [
        (gx, gy),                           # corner apex
        (gx - 45, gy - 18),                 # back edge on top face
        (gx - 35, gy + 12),                 # center of top fracture
        (gx - 30, gy + 45),                 # down front-right face edge
        (gx, gy + 32),                      # right vertical edge
        (gx + 4, gy + 5)                    # right corner bevel
    ]
    # Gold base fill
    gdraw.polygon(p_gold_corner, fill=(255, 215, 0, 255), outline=(255, 245, 160, 255), width=2)
    
    # Gold facet 1 (top reflective facet)
    gdraw.polygon([(gx, gy), (gx - 45, gy - 18), (gx - 35, gy + 12)], 
                  fill=(255, 235, 90, 255))
    # Gold facet 2 (front vertical facet in light)
    gdraw.polygon([(gx, gy), (gx - 35, gy + 12), (gx - 30, gy + 45), (gx, gy + 32)], 
                  fill=(225, 180, 25, 255))
                  
    # Engraved Han Dynasty Cloud filigree (饕餮云纹) on the gold inlay
    gdraw.arc([gx - 32, gy + 5, gx - 12, gy + 25], 0, 360, fill=(184, 134, 11, 230), width=2)
    gdraw.line([(gx - 30, gy + 18), (gx - 8, gy + 12)], fill=(255, 255, 220, 255), width=2)
    gdraw.line([(gx - 25, gy + 28), (gx - 5, gy + 22)], fill=(255, 255, 230, 255), width=2)
    
    # Specular glint on gold apex
    gdraw.ellipse([gx - 18, gy + 4, gx - 10, gy + 12], fill=(255, 255, 255, 255))
    gdraw.line([(gx - 22, gy + 8), (gx - 6, gy + 8)], fill=(255, 255, 255, 255), width=2)
    gdraw.line([(gx - 14, gy), (gx - 14, gy + 16)], fill=(255, 255, 255, 255), width=2)
    
    canvas.paste(gold_img, (0, 0), gold_img)
    
    # --- LAYER E: Sculpted Five-Dragon Knob (五龙盘踞交龙纽) ---
    # Historical record: 方圆四寸，上纽五龙，其背螭龙穿伏其间
    # Top face center is around (cx, cy - 30)
    # The five coiled dragons intertwine, with the dominant central dragon head rearing up towards upper-left
    dragon_img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ddraw = ImageDraw.Draw(dragon_img)
    
    d_cx = cx
    d_cy = cy - 35
    
    # 1. Back dragon body coils (darker jade with gold inlay scales)
    # Left coiled body
    ddraw.polygon([(d_cx - 75, d_cy - 10), (d_cx - 40, d_cy - 50), (d_cx - 10, d_cy - 35), (d_cx - 50, d_cy)],
                  fill=(42, 92, 74, 255), outline=(218, 165, 32, 180), width=2)
    # Right coiled body
    ddraw.polygon([(d_cx + 10, d_cy - 35), (d_cx + 55, d_cy - 48), (d_cx + 75, d_cy - 10), (d_cx + 35, d_cy)],
                  fill=(30, 68, 54, 255), outline=(184, 134, 11, 160), width=2)
    # Back arched dragon spine
    ddraw.polygon([(d_cx - 35, d_cy - 45), (d_cx, d_cy - 75), (d_cx + 35, d_cy - 45), (d_cx, d_cy - 30)],
                  fill=(55, 118, 95, 255), outline=(255, 215, 0, 200), width=2)
                  
    # 2. Main Central Dragon Body (front-left prominent coil)
    # Coiled serpentine mass with jade volume
    ddraw.ellipse([d_cx - 65, d_cy - 25, d_cx + 25, d_cy + 35], 
                  fill=(72, 148, 120, 255), outline=(180, 240, 215, 200), width=2)
    ddraw.ellipse([d_cx - 10, d_cy - 20, d_cx + 65, d_cy + 30], 
                  fill=(48, 105, 84, 255), outline=(140, 210, 175, 180), width=2)
                  
    # 3. Majestic Dragon Head (盘龙神首)
    # Facing 3/4 front-left, rearing with imperial majesty
    dh_x = d_cx - 25
    dh_y = d_cy - 45
    
    # Dragon Jaws / Snout (龙吻 / 额面)
    # Upper head and snout
    p_snout = [
        (dh_x - 38, dh_y - 12),     # snout tip
        (dh_x - 15, dh_y - 28),     # brow
        (dh_x + 12, dh_y - 25),     # crown
        (dh_x + 22, dh_y - 10),     # back of jaw
        (dh_x - 5, dh_y + 8),       # open mouth inner
        (dh_x - 28, dh_y - 2)       # upper lip
    ]
    ddraw.polygon(p_snout, fill=(85, 172, 138, 255), outline=(218, 165, 32, 240), width=2)
    
    # Lower Jaw (下颚威严张开)
    p_jaw = [
        (dh_x - 30, dh_y + 12),     # lower chin
        (dh_x - 5, dh_y + 8),       # mouth crease
        (dh_x + 15, dh_y + 15),     # lower throat
        (dh_x - 10, dh_y + 20)      # beard base
    ]
    ddraw.polygon(p_jaw, fill=(58, 122, 98, 255), outline=(184, 134, 11, 200), width=2)
    
    # Dragon Teeth / Fangs (玉琢龙齿)
    ddraw.polygon([(dh_x - 26, dh_y - 2), (dh_x - 22, dh_y + 4), (dh_x - 18, dh_y - 2)], fill=(255, 255, 255, 255))
    ddraw.polygon([(dh_x - 22, dh_y + 12), (dh_x - 18, dh_y + 5), (dh_x - 14, dh_y + 12)], fill=(255, 255, 255, 255))
    
    # Flaming Crimson Dragon Eyes (真龙赤金神眸)
    # Eye socket
    ddraw.ellipse([dh_x - 12, dh_y - 18, dh_x, dh_y - 8], fill=(139, 0, 0, 255))
    # Glowing pupil
    ddraw.ellipse([dh_x - 10, dh_y - 16, dh_x - 2, dh_y - 10], fill=(255, 50, 50, 255))
    ddraw.ellipse([dh_x - 8, dh_y - 15, dh_x - 4, dh_y - 11], fill=(255, 220, 100, 255))
    
    # Regal Dragon Horns (金雕玉龙角)
    # Main left horn sweeping up and back
    p_horn_left = [
        (dh_x + 6, dh_y - 22),
        (dh_x + 28, dh_y - 58),
        (dh_x + 36, dh_y - 54),
        (dh_x + 16, dh_y - 18)
    ]
    ddraw.polygon(p_horn_left, fill=(255, 215, 0, 255), outline=(255, 245, 180, 255), width=1)
    # Main right horn
    p_horn_right = [
        (dh_x - 2, dh_y - 24),
        (dh_x + 8, dh_y - 65),
        (dh_x + 16, dh_y - 62),
        (dh_x + 6, dh_y - 20)
    ]
    ddraw.polygon(p_horn_right, fill=(218, 165, 32, 255), outline=(255, 235, 120, 255), width=1)
    
    # Flowing Dragon Whiskers (龙须飘逸如云)
    ddraw.line([(dh_x - 32, dh_y - 6), (dh_x - 55, dh_y + 8), (dh_x - 70, dh_y + 25)], 
               fill=(255, 225, 120, 230), width=3)
    ddraw.line([(dh_x - 30, dh_y - 2), (dh_x - 50, dh_y + 18), (dh_x - 62, dh_y + 38)], 
               fill=(212, 175, 55, 180), width=2)
               
    # Dragon Claws grasping the jade cube edge (五爪金龙神爪)
    # Front-left claw grasping front top edge
    p_claw_l = [
        (cx - 55, cy + 15),
        (cx - 45, cy + 30),
        (cx - 38, cy + 18),
        (cx - 30, cy + 32),
        (cx - 24, cy + 16)
    ]
    ddraw.polygon(p_claw_l, fill=(255, 215, 0, 255), outline=(184, 134, 11, 240), width=2)
    
    # 4. Dragon Scale Texture & Glimmers (龙鳞金芒金纹)
    for i in range(16):
        sx = int(d_cx - 50 + np.sin(i * 0.7) * 45)
        sy = int(d_cy - 15 + np.cos(i * 0.5) * 28)
        ddraw.arc([sx - 6, sy - 4, sx + 6, sy + 4], 0, 180, fill=(255, 230, 110, 210), width=2)
        
    canvas.paste(dragon_img, (0, 0), dragon_img)
    
    # --- LAYER F: The Imperial Inscription "受命于天 既寿永昌" in Vermilion-Gold ---
    # Placed on the front-facing cinnabar bevel
    inscr_img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    idraw = ImageDraw.Draw(inscr_img)
    
    # Seal script bird-worm decorative glyphs on the front-left plinth
    # Eight ancient characters: 受 命 于 天 · 既 寿 永 昌
    # Rendered as glowing ancient seal script intaglio with golden glow
    chars_pos = [
        (cx - 120, cy + 96),   # 受
        (cx - 95, cy + 106),   # 命
        (cx - 70, cy + 116),   # 于
        (cx - 45, cy + 126),   # 天
        (cx + 25, cy + 126),   # 既
        (cx + 50, cy + 116),   # 寿
        (cx + 75, cy + 106),   # 永
        (cx + 100, cy + 96)    # 昌
    ]
    
    for (gx, gy) in chars_pos:
        # Archaic square intaglio stamp block
        idraw.rounded_rectangle([gx - 9, gy - 7, gx + 9, gy + 11], radius=2,
                                fill=(120, 20, 20, 220), outline=(255, 215, 0, 230), width=1)
        # Seal script stylized core symbol
        idraw.line([(gx - 5, gy - 3), (gx + 5, gy - 3)], fill=(255, 235, 140, 255), width=2)
        idraw.line([(gx, gy - 3), (gx, gy + 7)], fill=(255, 235, 140, 255), width=2)
        idraw.line([(gx - 4, gy + 7), (gx + 4, gy + 7)], fill=(255, 235, 140, 255), width=2)
        idraw.arc([gx - 4, gy, gx + 4, gy + 6], 0, 180, fill=(255, 215, 0, 255), width=1)
        
    canvas.paste(inscr_img, (0, 0), inscr_img)
    
    # --- LAYER G: True Game Art Atmosphere: Volumetric Rays & Swirling Dragon Mist ---
    vfx_img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    vdraw = ImageDraw.Draw(vfx_img)
    
    # Golden dragon energy stream coiling around the seal
    # Spiral parametric curve
    points = []
    for deg in range(0, 540, 8):
        rad = math.radians(deg)
        r = 170.0 - deg * 0.22
        px = cx + math.cos(rad) * r * 1.15
        py = (cy - 10) + math.sin(rad) * r * 0.45 - (deg * 0.18)
        points.append((px, py))
        
    for i in range(len(points) - 1):
        alpha = int(180 * (1.0 - i / len(points)))
        vdraw.line([points[i], points[i+1]], fill=(255, 215, 0, alpha), width=3)
        if i % 3 == 0:
            # Golden energy spark
            vdraw.ellipse([points[i][0] - 2, points[i][1] - 2, points[i][0] + 2, points[i][1] + 2],
                          fill=(255, 255, 200, alpha))
                          
    # Red-gold ember specks rising from seal
    np.random.seed(123)
    for _ in range(35):
        ex = cx + int((np.random.rand() - 0.5) * 280)
        ey = cy + int((np.random.rand() - 0.5) * 240)
        es = np.random.rand() * 4 + 1
        ea = int(np.random.rand() * 180 + 75)
        ec = (255, int(150 + np.random.rand() * 90), int(np.random.rand() * 60), ea)
        vdraw.ellipse([ex - es, ey - es, ex + es, ey + es], fill=ec)
        
    vfx_blur = vfx_img.filter(ImageFilter.GaussianBlur(radius=2))
    canvas.paste(vfx_blur, (0, 0), vfx_blur)
    canvas.paste(vfx_img, (0, 0), vfx_img)
    
    # --- LAYER H: Digital Painting Post-Processing (游戏厚涂笔触感与暗金对比度) ---
    # Enhance contrast and saturation to give that punchy AAA DBG Roguelike item illustration look
    enhancer_col = ImageEnhance.Color(canvas)
    canvas = enhancer_col.enhance(1.18)
    
    enhancer_con = ImageEnhance.Contrast(canvas)
    canvas = enhancer_con.enhance(1.12)
    
    enhancer_shp = ImageEnhance.Sharpness(canvas)
    canvas = enhancer_shp.enhance(1.25)
    
    return canvas

if __name__ == '__main__':
    print('Generating authentic Three Kingdoms game art Imperial Jade Seal...')
    seal_art = generate_imperial_jade_seal(600)
    
    # Save majestic 600x600 for start cover & modals
    majestic_path = 'public/assets/ui/imperial_seal_majestic.png'
    seal_art.save(majestic_path, 'PNG')
    print(f'Successfully saved game-art majestic seal to: {majestic_path}')
    
    # Save crisp 128x128 for top military header
    header_art = seal_art.resize((128, 128), Image.Resampling.LANCZOS)
    header_path = 'public/assets/ui/imperial_seal_header.png'
    header_art.save(header_path, 'PNG')
    print(f'Successfully saved game-art header seal to: {header_path}')
