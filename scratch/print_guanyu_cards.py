with open('src/data/cards/card_registry.ts', 'r', encoding='utf-8') as f:
    text = f.read()

import re
# check guanyuCards
start = text.find('export const guanyuCards')
if start == -1:
    start = text.find('const guanyuCards')
print(text[start:start+1000])
