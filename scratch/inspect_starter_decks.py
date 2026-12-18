with open('src/data/generals.ts', 'r', encoding='utf-8') as f:
    text = f.read()

import re
starter_cards = re.findall(r'starterDeck:\s*\[(.*?)\]', text, re.DOTALL)
print('Starter decks count:', len(starter_cards))
all_starter_card_ids = set()
for sd in starter_cards:
    for cid in re.findall(r'[\'"]([^\'"]+)[\'"]', sd):
        all_starter_card_ids.add(cid)

print('Unique starter card ids:', sorted(list(all_starter_card_ids)))
