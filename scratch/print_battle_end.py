with open('src/ui/GameApp.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(1705, min(len(lines), 1835)):
    print(f'{i+1}: {lines[i]}', end='')
