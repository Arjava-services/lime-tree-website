import os

user_dir = r"C:\Users\Santhosh\.gemini\antigravity\brain\7d060c15-3f14-445e-8fb0-595ed295fbff\.user_uploaded"
for f in os.listdir(user_dir):
    p = os.path.join(user_dir, f)
    print(f, os.path.getsize(p))
