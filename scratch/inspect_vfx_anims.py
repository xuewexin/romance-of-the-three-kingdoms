with open('src/vfx/VfxManager.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(110, 180):
    print(f'{i+1}: {lines[i]}', end='')
