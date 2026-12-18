with open('src/data/cards/card_registry.ts', 'r', encoding='utf-8') as f:
    text = f.read()

import re
funcs = re.findall(r'export function (\w+)', text)
print('Exported functions in card_registry:', funcs)

vars_ = re.findall(r'export const (\w+)', text)
print('Exported constants in card_registry:', vars_)
