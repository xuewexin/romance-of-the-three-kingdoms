with open('src/battle/BattleStateMachine.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(230, min(len(lines), 260)):
    print(f'{i+1}: {lines[i]}', end='')
