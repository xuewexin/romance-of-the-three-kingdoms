with open('src/data/cards/card_registry.ts', 'r', encoding='utf-8') as f:
    text = f.read()

import re
# Find all card objects: id, name, type, cost, desc
card_pattern = re.compile(r'id:\s*[\'"]([^\'"]+)[\'"].*?name:\s*[\'"]([^\'"]+)[\'"].*?type:\s*[\'"]([^\'"]+)[\'"].*?cost:\s*(\d+)', re.DOTALL)
cards = card_pattern.findall(text)

print(f'Total cards found: {len(cards)}')
# Print unique cards
seen = set()
unique_cards = []
for cid, name, ctype, cost in cards:
    if cid not in seen:
        seen.add(cid)
        unique_cards.append((cid, name, ctype, cost))

print(f'Unique cards: {len(unique_cards)}')
for cid, name, ctype, cost in unique_cards:
    print(f'{cid:25} | {name:12} | {ctype:8} | Cost: {cost}')
