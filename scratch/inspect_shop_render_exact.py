with open('src/ui/GameApp.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(1955, min(len(lines), 1985)):
    print(f'{i+1}: {lines[i]}', end='')
