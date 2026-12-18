with open('src/battle/BattleStateMachine.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for line in lines[:25]:
    print(line, end='')
