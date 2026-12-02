import json

with open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.system_generated/logs/transcript.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        obj = json.loads(line)
        idx = obj.get('step_index', 0)
        if 2250 <= idx <= 2275:
            tc_list = obj.get('tool_calls', [])
            for tc in tc_list:
                print(f"Step {idx}: {tc.get('name')} {tc.get('args')}")
