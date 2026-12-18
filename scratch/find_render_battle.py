with open('src/ui/GameApp.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'renderBattleScreen():' in l:
        print(f'Found at line {i+1}')
        for j in range(i, min(len(lines), i + 70)):
            print(f'{j+1}: {lines[j]}', end='')
        break
