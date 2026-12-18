with open('src/vfx/VfxManager.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(860, min(len(lines), 920)):
    print(f'{i+1}: {lines[i]}', end='')
