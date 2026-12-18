with open('src/vfx/VfxManager.ts', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r'spawnDamageText', text)]
for idx in matches:
    print(text[idx:idx+800])
    print('='*50)
