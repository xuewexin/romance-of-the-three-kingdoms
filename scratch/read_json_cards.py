import json

for name in ['guanyu', 'zhugeliang', 'ganning']:
    path = f'data/cards/{name}.json'
    try:
        with open(path, 'r', encoding='utf-8') as f:
            cards = json.load(f)
            print(f'=== {name}.json ({len(cards)} cards) ===')
            for c in cards:
                print(f"  {c.get('id'):20} | {c.get('name'):10} | {c.get('type')}")
    except Exception as e:
        print(f"Error reading {path}: {e}")
