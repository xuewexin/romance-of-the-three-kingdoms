with open('src/data/cards/card_registry.ts', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.findall(r'id:\s*[\'"]([^\'"]+)[\'"]', text)
print('Total cards registered:', len(matches))
print('Sample card ids:', matches[:20])

# Let's inspect card types
types = re.findall(r'type:\s*[\'"]([^\'"]+)[\'"]', text)
from collections import Counter
print('Card types count:', Counter(types))
