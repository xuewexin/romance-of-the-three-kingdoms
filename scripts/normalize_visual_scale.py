from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(r"e:\Romance of the Three Kingdoms\public\assets\characters")
CANVAS_W = 920
CANVAS_H = 640
TARGET_BODY_H = 430.0
BOTTOM_ANCHOR_Y = 616


def measure_idle_body(arr: np.ndarray):
    a = arr[:, :, 3] > 30
    ys, xs = np.where(a)
    if len(ys) == 0:
        return None
    y_min, y_max = int(ys.min()), int(ys.max())
    x_min, x_max = int(xs.min()), int(xs.max())

    # Measure core body height using rows with substantial solid width
    # (ignores thin spear tips, plumes, or isolated trailing cape corners)
    row_w = a.sum(axis=1)
    max_rw = max(1, int(row_w.max()))
    thresh = max(32, int(max_rw * 0.14))
    body_ys = np.where(row_w >= thresh)[0]
    if len(body_ys) >= 10:
        by0, by1 = int(body_ys.min()), int(body_ys.max())
    else:
        by0, by1 = y_min, y_max

    body_h = max(40, by1 - by0)

    # Core torso horizontal centroid (median x in middle 60% of body height)
    mid_y0 = by0 + int(body_h * 0.15)
    mid_y1 = by0 + int(body_h * 0.85)
    core_xs = np.where(a[mid_y0:mid_y1, :])[1]
    cx = float(np.median(core_xs)) if len(core_xs) > 0 else (x_min + x_max) / 2.0

    return {
        "y_min": y_min,
        "y_max": y_max,
        "x_min": x_min,
        "x_max": x_max,
        "body_h": body_h,
        "cx": cx,
    }


def main():
    folders = sorted([p for p in ROOT.iterdir() if p.is_dir()])
    for folder in folders:
        idle_path = folder / "idle.png"
        if not idle_path.exists():
            continue

        idle_img = Image.open(idle_path).convert("RGBA")
        idle_arr = np.array(idle_img)
        stats = measure_idle_body(idle_arr)
        if not stats:
            continue

        # Compute uniform scale for this character from idle.png core body height
        scale = TARGET_BODY_H / float(stats["body_h"])

        # Clamp scale only if extreme full height exceeds canvas vertical budget (> 610px)
        full_h = max(1, stats["y_max"] - stats["y_min"])
        if full_h * scale > 606:
            scale = 606.0 / float(full_h)

        # Also prevent overflowing 920px width if exceptionally wide
        full_w = max(1, stats["x_max"] - stats["x_min"])
        if full_w * scale > CANVAS_W - 24:
            scale = (CANVAS_W - 24) / float(full_w)

        pngs = sorted(folder.glob("*.png"))
        for png_path in pngs:
            im = Image.open(png_path).convert("RGBA")
            arr = np.array(im)
            a = arr[:, :, 3] > 20
            ys, xs = np.where(a)
            if len(ys) == 0:
                continue

            py0, py1 = int(ys.min()), int(ys.max()) + 1
            px0, px1 = int(xs.min()), int(xs.max()) + 1
            crop = im.crop((px0, py0, px1, py1))
            cw, ch = crop.size
            nw = max(1, int(round(cw * scale)))
            nh = max(1, int(round(ch * scale)))

            # Safety clamp per pose if an attack lunge stretches wider/taller
            pose_scale = 1.0
            if nw > CANVAS_W - 16:
                pose_scale = min(pose_scale, (CANVAS_W - 16) / float(nw))
            if nh > CANVAS_H - 16:
                pose_scale = min(pose_scale, (CANVAS_H - 16) / float(nh))
            if pose_scale < 1.0:
                nw = max(1, int(round(nw * pose_scale)))
                nh = max(1, int(round(nh * pose_scale)))

            resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)

            # Align bottom of character to BOTTOM_ANCHOR_Y and center horizontally around torso
            r_arr = np.array(resized)
            ra = r_arr[:, :, 3] > 25
            ry, rx = np.where(ra)
            if len(rx) > 0:
                mid_y0 = int(nh * 0.15)
                mid_y1 = max(mid_y0 + 1, int(nh * 0.85))
                mid_xs = np.where(ra[mid_y0:mid_y1, :])[1]
                core_cx = float(np.median(mid_xs)) if len(mid_xs) > 0 else nw / 2.0
            else:
                core_cx = nw / 2.0

            paste_x = int(round(CANVAS_W / 2.0 - core_cx))
            paste_x = max(8, min(CANVAS_W - nw - 8, paste_x))
            paste_y = max(8, BOTTOM_ANCHOR_Y - nh)

            canvas = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
            canvas.paste(resized, (paste_x, paste_y), resized)
            canvas.save(png_path)

        # Verify normalized idle body height
        new_arr = np.array(Image.open(idle_path).convert("RGBA"))
        new_stats = measure_idle_body(new_arr)
        nbh = new_stats["body_h"] if new_stats else 0
        print(f"{folder.name:22s} scale={scale:.2f} -> body_h={nbh:3d}px ({len(pngs)} poses)")


if __name__ == "__main__":
    main()
