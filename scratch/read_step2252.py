import json

with open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.system_generated/logs/transcript.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        obj = json.loads(line)
        if obj.get('step_index') == 2252:
            tc = obj.get('tool_calls', [])[0]
            print("Target:\n", tc['args'].get('Target'))
            print("="*40)
            print("Replacement:\n", tc['args'].get('Replacement'))
