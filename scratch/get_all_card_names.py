with open('src/data/cards/card_registry.ts', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.findall(r'name:\s*[\'"]([^\'"]+)[\'"]', text)
print(f'Total card names: {len(matches)}')
from collections import OrderedDict
unique_names = list(OrderedDict.fromkeys(matches))
print(f'Unique card names ({len(unique_names)}):')
for i, n in enumerate(unique_names):
    print(f'{i+1}. {n}')
