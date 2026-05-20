import re

with open("src/lib/ppt.ts", "r", encoding="utf-8") as f:
    code = f.read()

code = code.replace('color: "DCE7FF"', 'color: COLORS.text')

with open("src/lib/ppt.ts", "w", encoding="utf-8") as f:
    f.write(code)

print("Done")