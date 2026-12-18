with open('src/ui/GameApp.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for line in lines[:35]:
    print(line, end='')
