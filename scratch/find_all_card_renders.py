with open('src/ui/GameApp.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'battle-card' in l or 'card-type-' in l or 'card-name' in l:
        print(f'{i+1}: {l.strip()[:100]}')
