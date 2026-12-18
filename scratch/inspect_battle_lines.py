with open('src/ui/GameApp.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'renderBattleScreen' in l:
        for j in range(i, min(len(lines), i + 180)):
            if 'battlefield' in lines[j] or 'hp-bar' in lines[j] or 'hand-card' in lines[j]:
                print(f'{j+1}: {lines[j].strip()[:90]}')
        break
