import json

with open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.system_generated/logs/transcript.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        obj = json.loads(line)
        idx = obj.get('step_index', 0)
        if 2200 <= idx <= 2235:
            tc_list = obj.get('tool_calls', [])
            for tc in tc_list:
                if tc.get('name') == 'edit_file' and 'index.html' in tc.get('args', {}).get('Path', ''):
                    print(f"Step {idx} edit_file in index.html:")
                    print("Replacement snippet:\n", tc['args'].get('Replacement')[:500])
