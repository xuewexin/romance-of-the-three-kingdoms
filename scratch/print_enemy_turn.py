with open('src/battle/BattleStateMachine.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(684, min(len(lines), 735)):
    print(f'{i+1}: {lines[i]}', end='')
