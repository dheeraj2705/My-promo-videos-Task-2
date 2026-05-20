import re

with open("src/lib/ppt.ts", "r", encoding="utf-8") as f:
    text = f.read()

matches = re.findall(r'color:\s*["\'][0-9A-Fa-f]{6}["\']', text, re.IGNORECASE)
for m in matches:
    print(m)
