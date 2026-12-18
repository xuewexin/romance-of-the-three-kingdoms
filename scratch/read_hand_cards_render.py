with open('src/ui/GameApp.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(1770, min(len(lines), 1820)):
    print(f'{i+1}: {lines[i]}', end='')
