"""按 manifest 中的帧 URL 列表下载武将七态立绘并规整为 480x640 RGBA PNG。

用法：
    python scripts/fetch_frames.py <json文件>

json 格式：{ "<slug>": { "attack": "<url>", "victory": "<url>" } }
只覆盖给出的状态，其余状态不动。人物位图必须由 AI 模型生成的真实 URL，
本脚本只做下载与尺寸规整，不生成任何美术内容。
"""
import io
import json
import pathlib
import sys
import urllib.request

from PIL import Image

BASE = pathlib.Path(__file__).resolve().parent.parent / "public" / "assets" / "characters"
STATES = ("idle", "attack", "defend", "crit", "ultimate", "defeat", "victory")


def fetch(url: str, dest: pathlib.Path) -> None:
    raw = urllib.request.urlopen(url, timeout=30).read()
    im = Image.open(io.BytesIO(raw)).convert("RGBA").resize((480, 640), Image.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "PNG", optimize=True)


def main() -> int:
    if len(sys.argv) < 2:
        print("usage: fetch_frames.py <json>")
        return 2

    spec = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    for slug, states in spec.items():
        for state, url in states.items():
            if state not in STATES:
                raise ValueError(f"unknown state: {state}")
            fetch(url, BASE / slug / f"{state}.png")
            print("saved", slug, state)

    for slug in spec:
        print(slug, "frames =", len(list((BASE / slug).glob("*.png"))))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
