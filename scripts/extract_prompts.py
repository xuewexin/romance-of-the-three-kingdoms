"""从 trajectory 中提取历史生成提示词，便于回答“每个角色用了什么提示词”。

用法：python scripts/extract_prompts.py <keywords...>
只打印命中关键词的 prompt 原文片段，不做任何改写。
"""
import json
import pathlib
import re
import sys

TRAJ = pathlib.Path(
    r"C:\Users\J1523\AppData\Local\Doubao\User Data\Default\.doubao\agent_mode"
    r"\workspace\.sessions\38453350714731522\agents\m_0cwet888RBa\system\trajectory.jsonl"
)


def main() -> int:
    keys = sys.argv[1:]
    seen = set()
    with TRAJ.open(encoding="utf-8") as f:
        for line in f:
            for m in re.finditer(r'"prompt"\s*:\s*"((?:[^"\\]|\\.)*)"', line):
                raw = m.group(1)
                try:
                    text = json.loads('"' + raw + '"')
                except json.JSONDecodeError:
                    text = raw
                if any(k in text for k in keys) and text not in seen:
                    seen.add(text)
                    print("---")
                    print(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
