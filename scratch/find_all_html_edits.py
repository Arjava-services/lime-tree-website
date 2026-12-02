import json

with open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.system_generated/logs/transcript.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        obj = json.loads(line)
        idx = obj.get('step_index', 0)
        tc_list = obj.get('tool_calls', [])
        for tc in tc_list:
            if 'index.html' in str(tc):
                print(f"Step {idx} {tc.get('name')}")
                if tc.get('name') == 'edit_file':
                    print("  target snippet:", str(tc['args'].get('Target'))[:80].replace('\n', ' '))
                    print("  replacement snippet:", str(tc['args'].get('Replacement'))[:80].replace('\n', ' '))
