import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

def render_epic_three_kingdoms_seal(resolution=600):
    """
    Renders an authentic, game-art AAA concept illustration of the Imperial Jade Seal
    (传国玉玺: 受命于天 既寿永昌 · 金镶玉角 · 五龙交纽)
    Tailored to '乱世残卷 · 建安魔障' dark fantasy Three Kingdoms art style.
    """
    W, H = resolution, resolution
    
    # Grid coordinates in normalized space [-1.2, 1.2]
    # View is looking down 30 degrees, rotated 45 degrees (isometric standard)
    u_vals = np.linspace(-1.3, 1.3, W)
    v_vals = np.linspace(-1.3, 1.3, H)
    U, V = np.meshgrid(u_vals, v_vals)
    
    # Output RGBA buffers
    color_rgb = np.zeros((H, W, 3), dtype=np.float32)
    alpha = np.zeros((H, W), dtype=np.float32)
    depth = np.ones((H, W), dtype=np.float32) * 10.0
    
    # -------------------------------------------------------------
    # 1. GEOMETRY: 3D Heightmap & Voxel Model
    # -------------------------------------------------------------
    # Transform isometric (U, V) into 3D space:
    # Let seal center be at (0, 0, 0).
    # Cube: X in [-0.55, 0.55], Y in [-0.55, 0.55], Z in [-0.45, 0.25]
    # In isometric projection with pitch 32 deg, yaw 45 deg:
    # u = (X - Y) * cos(45 deg) = (X - Y) * 0.7071
    # v = (X + Y) * 0.7071 * sin(32 deg) - Z * cos(32 deg)
    
    # Let's project from 3D points to 2D image coordinates:
    cos_yaw = np.cos(np.radians(45))
    sin_yaw = np.sin(np.radians(45))
    cos_pitch = np.cos(np.radians(34))
    sin_pitch = np.sin(np.radians(34))
    
    # Center offset in pixel space:
    cx_pix = W * 0.50
    cy_pix = H * 0.52
    scale_pix = W * 0.46
    
    # -------------------------------------------------------------
    # 2. Procedural Heightfield & Normal Map for the Jade Seal
    # -------------------------------------------------------------
    # We construct the 3D surface $Z(u, v)$ for the visible faces of the seal:
    # - Top face: Z = 0.22
    # - Left-front face: X - Y surface
    # - Right-front face: X + Y surface
    # - Five Dragon Knot atop the top face
    
    # Coordinate system:
    # Screen X (right), Screen Y (down)
    # Let's compute 3D coordinates for each screen pixel:
    # Raymarching is fast because the shape is compact:
    
    # Step 1: Pre-calculate SDF components
    # SDF function in 3D:
    def scene_sdf(x, y, z):
        # 1. Cube Base: rounded box
        # Box bounds [-0.52, 0.52] in X, Y; [-0.42, 0.22] in Z
        bx = np.maximum(np.abs(x) - 0.52, 0.0)
        by = np.maximum(np.abs(y) - 0.52, 0.0)
        bz = np.maximum(np.abs(z - (-0.10)) - 0.32, 0.0)
        d_cube = np.sqrt(bx*bx + by*by + bz*bz) - 0.04
        
        # 2. Five Dragon Knob on top (Z in [0.18, 0.70])
        # Central main coiled dragon
        r_coil1 = np.sqrt(x*x + y*y)
        # Torus coil
        d_coil1 = np.sqrt((r_coil1 - 0.26)**2 + (z - 0.38)**2) - 0.12
        # Secondary inner intertwining coil
        r_coil2 = np.sqrt((x + 0.08)**2 + (y - 0.06)**2)
        d_coil2 = np.sqrt((r_coil2 - 0.18)**2 + (z - 0.50)**2) - 0.10
        
        # Dragon head: positioned at front-left (x = -0.22, y = -0.22, z = 0.55)
        dx_head = x - (-0.22)
        dy_head = y - (-0.22)
        dz_head = z - 0.55
        d_head = np.sqrt(dx_head*dx_head * 1.2 + dy_head*dy_head * 1.2 + dz_head*dz_head * 1.4) - 0.14
        
        # Dragon snout: extending forward-left
        dx_snout = x - (-0.36)
        dy_snout = y - (-0.36)
        dz_snout = z - 0.50
        d_snout = np.sqrt(dx_snout*dx_snout * 1.5 + dy_snout*dy_snout * 1.5 + dz_snout*dz_snout * 2.0) - 0.09
        
        # Dragon horns: sweeping backwards
        dx_horn = x - (-0.08)
        dy_horn = y - (-0.08)
        dz_horn = z - 0.72
        d_horn = np.sqrt(dx_horn*dx_horn * 2.0 + dy_horn*dy_horn * 2.0 + dz_horn*dz_horn * 0.8) - 0.07
        
        # Combine dragon shapes with smooth minimum (smin)
        k_blend = 0.08
        h1 = np.clip(0.5 + 0.5 * (d_coil2 - d_coil1) / k_blend, 0.0, 1.0)
        d_dragon = (1 - h1) * d_coil2 + h1 * d_coil1 - k_blend * h1 * (1 - h1)
        
        h2 = np.clip(0.5 + 0.5 * (d_head - d_dragon) / k_blend, 0.0, 1.0)
        d_dragon = (1 - h2) * d_head + h2 * d_dragon - k_blend * h2 * (1 - h2)
        
        h3 = np.clip(0.5 + 0.5 * (d_snout - d_dragon) / k_blend, 0.0, 1.0)
        d_dragon = (1 - h3) * d_snout + h3 * d_dragon - k_blend * h3 * (1 - h3)
        
        d_dragon = np.minimum(d_dragon, d_horn)
        
        # Combine cube base and dragon knob
        d_seal = np.minimum(d_cube, d_dragon)
        
        # 3. Gold Inlaid Chipped Corner:
        # Cut plane at front-right-top corner: (X > 0.32, Y > -0.15, Z > 0.08)
        is_gold = (x > 0.30) & (y > -0.18) & (z > 0.06) & ((x + y + z) > 0.40)
        
        # 4. Plinth base stand:
        # Z in [-0.58, -0.42]
        bx_p = np.maximum(np.abs(x) - 0.60, 0.0)
        by_p = np.maximum(np.abs(y) - 0.60, 0.0)
        bz_p = np.maximum(np.abs(z - (-0.50)) - 0.08, 0.0)
        d_plinth = np.sqrt(bx_p*bx_p + by_p*by_p + bz_p*bz_p) - 0.03
        
        return d_seal, d_plinth, is_gold
        
    print("Raymarching 3D volume for game art render...")
    
    # We do raycasting from camera to scene:
    # Camera setup:
    # Cam origin: rotated around Y by 45 deg, around X by 34 deg, distance 3.2
    # In world coordinates:
    cam_dist = 2.0
    # Rotation matrix:
    # R = R_x(pitch) * R_z(yaw)
    yaw_rad = np.radians(45)
    pitch_rad = np.radians(32)
    
    # Cam position:
    cam_pos = np.array([
        cam_dist * np.cos(pitch_rad) * np.sin(yaw_rad),
        -cam_dist * np.cos(pitch_rad) * np.cos(yaw_rad),
        cam_dist * np.sin(pitch_rad)
    ])
    
    # Target:
    target = np.array([0.0, 0.0, -0.05])
    
    # Cam forward, right, up:
    forward = target - cam_pos
    forward = forward / np.linalg.norm(forward)
    
    up_world = np.array([0.0, 0.0, 1.0])
    right = np.cross(forward, up_world)
    right = right / np.linalg.norm(right)
    
    up = np.cross(right, forward)
    up = up / np.linalg.norm(up)
    
    # Subsample grid for fast, crisp render (400x400)
    R_grid = 400
    u_cam = np.linspace(-0.62, 0.62, R_grid)
    v_cam = np.linspace(0.62, -0.62, R_grid)
    UC, VC = np.meshgrid(u_cam, v_cam)
    
    # Rays
    # ro: ray origin (cam_pos)
    # rd: ray direction
    rd_x = forward[0] + UC * right[0] + VC * up[0]
    rd_y = forward[1] + UC * right[1] + VC * up[1]
    rd_z = forward[2] + UC * right[2] + VC * up[2]
    
    rd_len = np.sqrt(rd_x*rd_x + rd_y*rd_y + rd_z*rd_z)
    rd_x /= rd_len
    rd_y /= rd_len
    rd_z /= rd_len
    
    # Sphere marching loop
    t = np.ones((R_grid, R_grid), dtype=np.float32) * 2.0
    hit_mask = np.zeros((R_grid, R_grid), dtype=bool)
    hit_gold = np.zeros((R_grid, R_grid), dtype=bool)
    hit_plinth = np.zeros((R_grid, R_grid), dtype=bool)
    
    for step in range(36):
        px = cam_pos[0] + t * rd_x
        py = cam_pos[1] + t * rd_y
        pz = cam_pos[2] + t * rd_z
        
        d_seal, d_plinth, is_gold = scene_sdf(px, py, pz)
        d_scene = np.minimum(d_seal, d_plinth)
        
        hit_curr = d_scene < 0.006
        hit_mask |= hit_curr & (~hit_mask)
        
        # Record materials
        is_p = (d_plinth < d_seal) & hit_curr
        hit_plinth |= is_p
        hit_gold |= is_gold & hit_curr & (~is_p)
        
        t += d_scene * 0.85
        # Stop rays that go too far
        t[t > 5.0] = 5.0
        
    print(f"Marching finished. Hit pixels: {np.sum(hit_mask)} / {R_grid*R_grid}")
    
    # Compute surface points and normals
    px = cam_pos[0] + t * rd_x
    py = cam_pos[1] + t * rd_y
    pz = cam_pos[2] + t * rd_z
    
    eps = 0.005
    d_s_px, d_p_px, _ = scene_sdf(px + eps, py, pz)
    d_s_mx, d_p_mx, _ = scene_sdf(px - eps, py, pz)
    d_s_py, d_p_py, _ = scene_sdf(px, py + eps, pz)
    d_s_my, d_p_my, _ = scene_sdf(px, py - eps, pz)
    d_s_pz, d_p_pz, _ = scene_sdf(px, py, pz + eps)
    d_s_mz, d_p_mz, _ = scene_sdf(px, py, pz - eps)
    
    d_px = np.minimum(d_s_px, d_p_px)
    d_mx = np.minimum(d_s_mx, d_p_mx)
    d_py = np.minimum(d_s_py, d_p_py)
    d_my = np.minimum(d_s_my, d_p_my)
    d_pz = np.minimum(d_s_pz, d_p_pz)
    d_mz = np.minimum(d_s_mz, d_p_mz)
    
    nx = d_px - d_mx
    ny = d_py - d_my
    nz = d_pz - d_mz
    n_len = np.sqrt(nx*nx + ny*ny + nz*nz) + 1e-6
    nx /= n_len
    ny /= n_len
    nz /= n_len
    
    # Shading Lights:
    # 1. Warm Golden Imperial Key Light from upper-left
    l_key = np.array([-0.55, -0.65, 0.75])
    l_key /= np.linalg.norm(l_key)
    
    # 2. Translucent Jade Subsurface Fill Light from center-back
    l_fill = np.array([0.40, 0.60, -0.30])
    l_fill /= np.linalg.norm(l_fill)
    
    # Dot products
    n_dot_l = np.maximum(0.0, nx * l_key[0] + ny * l_key[1] + nz * l_key[2])
    n_dot_fill = np.maximum(0.0, nx * l_fill[0] + ny * l_fill[1] + nz * l_fill[2])
    
    # View direction
    vx = -rd_x
    vy = -rd_y
    vz = -rd_z
    
    # Halfway vector for specular
    hx = l_key[0] + vx
    hy = l_key[1] + vy
    hz = l_key[2] + vz
    h_len = np.sqrt(hx*hx + hy*hy + hz*hz) + 1e-6
    hx /= h_len
    hy /= h_len
    hz /= h_len
    
    n_dot_h = np.maximum(0.0, nx * hx + ny * hy + nz * hz)
    
    # Fresnel / Rim Light
    n_dot_v = np.maximum(0.0, nx * vx + ny * vy + nz * vz)
    fresnel = (1.0 - n_dot_v) ** 3.0
    
    # Material Color buffers:
    out_r = np.zeros((R_grid, R_grid), dtype=np.float32)
    out_g = np.zeros((R_grid, R_grid), dtype=np.float32)
    out_b = np.zeros((R_grid, R_grid), dtype=np.float32)
    out_a = np.zeros((R_grid, R_grid), dtype=np.float32)
    
    # 1. BASE MATERIAL: Hetian Mutton-Fat & Imperial Emerald Jade
    # Jade base color: deep translucent mutton-fat white with emerald-teal veins
    # Procedural vein noise
    vein_noise = np.sin(px * 12.0 + py * 8.0) * np.cos(pz * 14.0 + px * 6.0)
    
    # Hetian Jade palette:
    # Core: (#68b896, #3d8065, #1e4a38)
    jade_r = 75.0 + 35.0 * vein_noise + pz * 40.0
    jade_g = 155.0 + 45.0 * vein_noise + pz * 50.0
    jade_b = 125.0 + 30.0 * vein_noise + pz * 35.0
    
    # Subsurface scattering (SSS) glow: jade lights up inside
    sss_glow = (n_dot_l * 0.65 + n_dot_fill * 0.45 + 0.30)
    jade_spec = (n_dot_h ** 38.0) * 110.0 # waxy translucent sheen
    
    # Apply jade shading
    out_r[hit_mask] = np.clip(jade_r[hit_mask] * sss_glow[hit_mask] + jade_spec[hit_mask] + fresnel[hit_mask] * 70.0, 0, 255)
    out_g[hit_mask] = np.clip(jade_g[hit_mask] * sss_glow[hit_mask] + jade_spec[hit_mask] + fresnel[hit_mask] * 95.0, 0, 255)
    out_b[hit_mask] = np.clip(jade_b[hit_mask] * sss_glow[hit_mask] + jade_spec[hit_mask] + fresnel[hit_mask] * 80.0, 0, 255)
    out_a[hit_mask] = 255.0
    
    # 2. MATERIAL: Pure Gold Inlay (金镶玉角)
    gold_spec = (n_dot_h ** 75.0) * 220.0 # high metallic glint
    gold_base_r = 255.0
    gold_base_g = 215.0
    gold_base_b = 30.0
    
    m_gold = hit_gold & hit_mask
    out_r[m_gold] = np.clip(gold_base_r * (n_dot_l[m_gold] * 0.75 + 0.35) + gold_spec[m_gold], 0, 255)
    out_g[m_gold] = np.clip(gold_base_g * (n_dot_l[m_gold] * 0.75 + 0.35) + gold_spec[m_gold], 0, 255)
    out_b[m_gold] = np.clip(gold_base_b * (n_dot_l[m_gold] * 0.65 + 0.20) + gold_spec[m_gold] * 0.4, 0, 255)
    
    # 3. MATERIAL: Imperial Carved Plinth & Vermilion Cinnabar Pad
    m_plinth = hit_plinth & hit_mask
    # Top of plinth (pz > -0.46) is Vermilion Cinnabar (朱砂封基)
    m_cinna = m_plinth & (pz > -0.46)
    out_r[m_cinna] = np.clip(185.0 * (n_dot_l[m_cinna] * 0.75 + 0.25), 0, 255)
    out_g[m_cinna] = np.clip(32.0 * (n_dot_l[m_cinna] * 0.75 + 0.25), 0, 255)
    out_b[m_cinna] = np.clip(32.0 * (n_dot_l[m_cinna] * 0.75 + 0.25), 0, 255)
    
    # Lower plinth is dark carved rosewood / bronze (#25120d)
    m_wood = m_plinth & (pz <= -0.46)
    out_r[m_wood] = np.clip(45.0 * (n_dot_l[m_wood] * 0.75 + 0.25) + 30.0 * fresnel[m_wood], 0, 255)
    out_g[m_wood] = np.clip(24.0 * (n_dot_l[m_wood] * 0.75 + 0.25) + 20.0 * fresnel[m_wood], 0, 255)
    out_b[m_wood] = np.clip(18.0 * (n_dot_l[m_wood] * 0.75 + 0.25) + 12.0 * fresnel[m_wood], 0, 255)
    
    # Flaming Crimson Dragon Eye highlight on the dragon head
    d_eye = np.sqrt((px - (-0.30))**2 + (py - (-0.26))**2 + (pz - 0.53)**2)
    m_eye = (d_eye < 0.055) & hit_mask
    out_r[m_eye] = 255.0
    out_g[m_eye] = 40.0
    out_b[m_eye] = 40.0
    
    # Pupillary amber core
    m_pupil = (d_eye < 0.025) & hit_mask
    out_r[m_pupil] = 255.0
    out_g[m_pupil] = 230.0
    out_b[m_pupil] = 100.0
    
    # Assemble into PIL Image
    rgb_arr = np.stack([out_r, out_g, out_b, out_a], axis=-1).astype(np.uint8)
    rendered_seal = Image.fromarray(rgb_arr, mode='RGBA')
    
    # Resize up to final canvas (600x600) with smooth anti-aliasing
    rendered_seal = rendered_seal.resize((W, H), Image.Resampling.LANCZOS)
    
    # -------------------------------------------------------------
    # 3. DIGITAL PAINTING ENHANCEMENT PASS (国风厚涂仙侠笔触)
    # -------------------------------------------------------------
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    cdraw = ImageDraw.Draw(canvas)
    
    # A. Celestial Dragon Golden Aura behind the seal
    cx, cy = W // 2, int(H * 0.52)
    aura = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    adraw = ImageDraw.Draw(aura)
    for r in range(240, 30, -18):
        alpha_val = int(50 * (1.0 - r / 240.0))
        adraw.ellipse([cx - r, cy - r - 45, cx + r, cy + r - 45], fill=(212, 175, 55, alpha_val))
    for r in range(160, 20, -15):
        alpha_val = int(70 * (1.0 - r / 160.0))
        adraw.ellipse([cx - r, cy - r - 60, cx + r, cy + r - 60], fill=(52, 211, 153, alpha_val))
    aura = aura.filter(ImageFilter.GaussianBlur(radius=28))
    canvas.paste(aura, (0, 0), aura)
    
    # B. Ground contact shadow
    shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow)
    sdraw.ellipse([cx - 200, cy + 130, cx + 200, cy + 200], fill=(0, 0, 0, 220))
    sdraw.ellipse([cx - 150, cy + 135, cx + 150, cy + 190], fill=(0, 0, 0, 250))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=15))
    canvas.paste(shadow, (0, 0), shadow)
    
    # C. Paste 3D Rendered Jade Seal Body
    canvas.paste(rendered_seal, (0, 0), rendered_seal)
    
    # D. Hand-painted Gold Inlay Filigree & Edge Linework (金雕与龙鳞描金)
    detail_overlay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    odraw = ImageDraw.Draw(detail_overlay)
    
    # Dragon horns gold filigree highlight
    odraw.line([(cx - 75, cy - 130), (cx - 45, cy - 195)], fill=(255, 240, 160, 230), width=3)
    odraw.line([(cx - 50, cy - 120), (cx - 20, cy - 185)], fill=(255, 215, 0, 210), width=2)
    
    # Dragon flowing whiskers (飞扬金鳞龙须)
    odraw.line([(cx - 110, cy - 70), (cx - 165, cy - 45), (cx - 205, cy - 15)], 
               fill=(255, 235, 140, 240), width=3)
    odraw.line([(cx - 105, cy - 60), (cx - 150, cy - 30), (cx - 185, cy + 5)], 
               fill=(212, 175, 55, 200), width=2)
               
    # Gold-inlaid corner star glint (金镶玉角璀璨星芒)
    gx, gy = cx + 130, cy - 50
    odraw.ellipse([gx - 8, gy - 8, gx + 8, gy + 8], fill=(255, 255, 255, 255))
    odraw.line([(gx - 26, gy), (gx + 26, gy)], fill=(255, 255, 230, 255), width=3)
    odraw.line([(gx, gy - 26), (gx, gy + 26)], fill=(255, 255, 230, 255), width=3)
    odraw.line([(gx - 16, gy - 16), (gx + 16, gy + 16)], fill=(255, 235, 140, 200), width=2)
    odraw.line([(gx - 16, gy + 16), (gx + 16, gy - 16)], fill=(255, 235, 140, 200), width=2)
    
    # Front Seal Script Relief Stamp on the Cinnabar Pad:
    # "受命于天 既寿永昌" in archaic bird-worm seal script
    chars_x = [cx - 115, cx - 85, cx - 55, cx - 25, cx + 25, cx + 55, cx + 85, cx + 115]
    for i, ch_x in enumerate(chars_x):
        ch_y = cy + 120 + int(abs(i - 3.5) * 4)
        # Seal stamp box
        odraw.rounded_rectangle([ch_x - 10, ch_y - 8, ch_x + 10, ch_y + 12], radius=3,
                                fill=(140, 22, 22, 230), outline=(255, 215, 0, 240), width=1)
        # Ancient character glyph relief
        odraw.line([(ch_x - 5, ch_y - 4), (ch_x + 5, ch_y - 4)], fill=(255, 240, 160, 255), width=2)
        odraw.line([(ch_x, ch_y - 4), (ch_x, ch_y + 8)], fill=(255, 240, 160, 255), width=2)
        odraw.arc([ch_x - 5, ch_y, ch_x + 5, ch_y + 8], 0, 180, fill=(255, 225, 100, 255), width=1)
        
    # E. Volumetric Dragon Energy Stream & Rising Embers (真龙神气与火光粒子)
    points = []
    for deg in range(0, 520, 10):
        rad = math.radians(deg)
        r = 190.0 - deg * 0.25
        px = cx + math.cos(rad) * r * 1.15
        py = cy + math.sin(rad) * r * 0.42 - (deg * 0.22)
        points.append((px, py))
        
    for i in range(len(points) - 1):
        alpha_stream = int(210 * (1.0 - i / len(points)))
        odraw.line([points[i], points[i+1]], fill=(255, 215, 0, alpha_stream), width=3)
        if i % 2 == 0:
            odraw.ellipse([points[i][0] - 2, points[i][1] - 2, points[i][0] + 2, points[i][1] + 2],
                          fill=(255, 255, 220, alpha_stream))
                          
    # Red-gold battle embers
    np.random.seed(999)
    for _ in range(45):
        ex = cx + int((np.random.rand() - 0.5) * 320)
        ey = cy + int((np.random.rand() - 0.5) * 280)
        es = np.random.rand() * 4.5 + 1.2
        ea = int(np.random.rand() * 200 + 55)
        odraw.ellipse([ex - es, ey - es, ex + es, ey + es], 
                      fill=(255, int(160 + np.random.rand() * 85), int(np.random.rand() * 40), ea))
                      
    canvas.paste(detail_overlay, (0, 0), detail_overlay)
    
    # F. Digital Thick-Paint Oil Post-Processing
    enh_col = ImageEnhance.Color(canvas)
    canvas = enh_col.enhance(1.22)
    
    enh_con = ImageEnhance.Contrast(canvas)
    canvas = enh_con.enhance(1.18)
    
    enh_shp = ImageEnhance.Sharpness(canvas)
    canvas = enh_shp.enhance(1.30)
    
    return canvas

if __name__ == '__main__':
    print("Rendering AAA Three Kingdoms Game Art Imperial Jade Seal...")
    seal = render_epic_three_kingdoms_seal(600)
    
    majestic_path = 'public/assets/ui/imperial_seal_majestic.png'
    seal.save(majestic_path, 'PNG')
    print(f"Saved game-art majestic seal to: {majestic_path}")
    
    header_seal = seal.resize((128, 128), Image.Resampling.LANCZOS)
    header_path = 'public/assets/ui/imperial_seal_header.png'
    header_seal.save(header_path, 'PNG')
    print(f"Saved game-art header seal to: {header_path}")
