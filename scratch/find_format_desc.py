with open('src/ui/GameApp.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'formatCardDescription' in l and 'private' in l:
        for j in range(max(0, i-5), min(len(lines), i + 35)):
            print(f'{j+1}: {lines[j]}', end='')
        break
