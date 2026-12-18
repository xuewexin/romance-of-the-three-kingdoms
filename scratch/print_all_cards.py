with open('src/data/cards/card_registry.ts', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r'export function getAllCards', text)]
for idx in matches:
    print(text[idx:idx+1200])
