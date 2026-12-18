with open('src/data/cards/card_registry.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for line in lines[:30]:
    print(line, end='')
