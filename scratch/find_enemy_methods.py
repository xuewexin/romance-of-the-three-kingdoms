with open('src/battle/BattleStateMachine.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'enemy' in l.lower() and ('turn' in l.lower() or 'action' in l.lower() or 'execute' in l.lower()):
        print(f'{i+1}: {l.strip()}')
