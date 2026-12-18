"""把指定 slug 的立绘进度在 manifest 中标记为 done。

用法：python scripts/mark_done.py liu_bei zhao_yun ...
"""
import json
import pathlib
import sys

p = pathlib.Path(__file__).resolve().parent / "character_art_manifest.json"
m = json.loads(p.read_text(encoding="utf-8"))
for slug in sys.argv[1:]:
    if slug not in m["characters"]:
        raise SystemExit(f"unknown slug: {slug}")
    m["characters"][slug]["status"] = "done"
p.write_text(json.dumps(m, ensure_ascii=False, indent=2), encoding="utf-8")
done = [k for k, v in m["characters"].items() if v["status"] == "done"]
print("done", len(done), "/", len(m["characters"]))
print("pending:", [k for k, v in m["characters"].items() if v["status"] != "done"])
