from pathlib import Path
import numpy as np
from PIL import Image
import cv2

ROOT = Path(r"e:\Romance of the Three Kingdoms")
SRC = ROOT / "三国游戏整合素材库" / "【UI_-_暗黑国风卡牌边框】_c5c925aa.jpg"
OUT = ROOT / "public" / "assets" / "cards" / "frame_dark_guofeng.png"

def main():
    img = Image.open(SRC).convert("RGBA")
    arr = np.array(img)
    h, w = arr.shape[:2]
    rgb = arr[:, :, :3]
    lum = rgb.max(axis=2)

    # Bounding box of non-black frame pixels
    mask = lum > 14
    ys, xs = np.where(mask)
    y0, y1 = max(0, int(ys.min()) - 4), min(h, int(ys.max()) + 4)
    x0, x1 = max(0, int(xs.min()) - 4), min(w, int(xs.max()) + 4)
    crop = arr[y0:y1, x0:x1].copy()
    ch, cw = crop.shape[:2]

    # Floodfill exterior pure black background -> transparent
    gray = crop[:, :, :3].max(axis=2)
    is_black = (gray <= 18).astype(np.uint8)
    num_labels, labels = cv2.connectedComponents(is_black, connectivity=8)

    # Border labels = exterior background
    border_labels = set()
    border_labels.update(labels[0, :].tolist())
    border_labels.update(labels[-1, :].tolist())
    border_labels.update(labels[:, 0].tolist())
    border_labels.update(labels[:, -1].tolist())
    border_labels.discard(0)

    ext_mask = np.isin(labels, list(border_labels))
    crop[ext_mask, 3] = 0

    # Also locate the inner dark window (center region of the frame) and make it transparent
    # Inner window roughly spans x: 20%..80%, y: 24%..82%
    # Find largest dark connected component inside the center
    center_label = int(labels[ch // 2, cw // 2])
    inner_dark = (gray <= 46).astype(np.uint8)
    n2, lab2 = cv2.connectedComponents(inner_dark, connectivity=8)
    inner_center_label = int(lab2[ch // 2, cw // 2])

    # Build smooth inner window cutout using both floodfill and safe inner rounded rect
    inner_mask = np.zeros((ch, cw), dtype=np.uint8)
    if inner_center_label != 0:
        inner_mask[lab2 == inner_center_label] = 255
    # Restrict inner cutout safely away from ornate border frame (21%..79% x, 24%..82% y)
    safe_zone = np.zeros((ch, cw), dtype=np.uint8)
    cv2.rectangle(safe_zone, (int(cw * 0.21), int(ch * 0.25)), (int(cw * 0.79), int(ch * 0.81)), 255, -1)
    # Feather and apply transparent cutout inside safe zone where pixels are dark smoke/void
    cutout = cv2.bitwise_and(inner_mask, safe_zone)
    # Also ensure the middle art/text area is clear for card content (with smooth vignette border)
    core_clear = np.zeros((ch, cw), dtype=np.uint8)
    cv2.rectangle(core_clear, (int(cw * 0.23), int(ch * 0.27)), (int(cw * 0.77), int(ch * 0.79)), 255, -1)
    cutout = cv2.bitwise_or(cutout, core_clear)
    cutout_blur = cv2.GaussianBlur(cutout, (15, 15), 4.0)

    alpha = crop[:, :, 3].astype(np.float32)
    # Feather outer edges slightly
    ext_dil = cv2.dilate(ext_mask.astype(np.uint8) * 255, np.ones((3, 3), np.uint8), iterations=1)
    alpha = np.where(ext_mask, 0.0, alpha)
    alpha = alpha * (1.0 - cutout_blur.astype(np.float32) / 255.0)
    crop[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)

    out_img = Image.fromarray(crop, "RGBA")
    # Standardize aspect ratio slightly for poker card overlay (~440x620)
    out_img = out_img.resize((480, 680), Image.Resampling.LANCZOS)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    out_img.save(OUT)
    print(f"Saved {OUT} ({out_img.size}) from crop {(cw, ch)}")

    # Check zhao_yun/idle.png bottom edge alpha
    zy = ROOT / "public" / "assets" / "characters" / "zhao_yun" / "idle.png"
    if zy.exists():
        zarr = np.array(Image.open(zy).convert("RGBA"))
        print("zhao_yun shape:", zarr.shape, "bottom row max alpha:", int(zarr[-1, :, 3].max()), "non-zero corners:", int(zarr[0, 0, 3]), int(zarr[-1, 0, 3]), int(zarr[-1, -1, 3]))
        # Check lowest rows luminance where alpha > 0
        low_alpha = zarr[-40:, :, 3]
        print("zhao_yun bottom 40px nonzero count:", int((low_alpha > 0).sum()), "1..30 alpha count:", int(((low_alpha > 0) & (low_alpha < 30)).sum()))

if __name__ == "__main__":
    main()
