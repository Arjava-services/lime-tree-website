import json

with open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.system_generated/logs/transcript.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        obj = json.loads(line)
        idx = obj.get('step_index', 0)
        if 2240 <= idx <= 2265:
            tool_calls = obj.get('tool_calls', [])
            if tool_calls:
                for tc in tool_calls:
                    print(f"Step {idx}: {tc.get('name')} -> {list(tc.get('args', {}).keys())}")
                    if 'CommandLine' in tc.get('args', {}):
                        print("  cmd:", tc.get('args', {}).get('CommandLine')[:100])
                    if 'Path' in tc.get('args', {}):
                        print("  path:", tc.get('args', {}).get('Path'))
            elif obj.get('type') == 'PLANNER_RESPONSE':
                thinking = obj.get('thinking', '')
                if thinking:
                    print(f"Step {idx} thinking: {thinking[:100]}...")
            elif obj.get('type') == 'USER_INPUT':
                print(f"Step {idx} USER_INPUT: {obj.get('content')}")
