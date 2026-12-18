with open('src/types.ts', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r'export interface CardData', text)]
for idx in matches:
    print(text[idx:idx+400])
