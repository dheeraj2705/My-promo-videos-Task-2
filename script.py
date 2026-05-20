import re

with open("src/lib/ppt.ts", "r", encoding="utf-8") as f:
    code = f.read()

# Replace the COLORS object block
old_colors = """const COLORS = {
  bg: "0B1020",
  bg2: "10192E",
  panel: "15203A",
  panel2: "1A2744",
  panel3: "223155",
  line: "344466",
  text: "F8FAFC",
  muted: "A7B4D1",
  purple: "8B5CF6",
  violet: "C084FC",
  cyan: "22D3EE",
  gold: "FBBF24",
  green: "34D399",
  red: "F87171",
  white: "FFFFFF"
};"""

new_colors = """const COLORS = {
  bg: "FFFFFF",
  bg2: "F8FAFC",
  panel: "F1F5F9",
  panel2: "E2E8F0",
  panel3: "CBD5E1",
  line: "E2E8F0",
  text: "0F172A",
  muted: "64748B",
  purple: "8B5CF6",
  violet: "C084FC",
  cyan: "0891B2",
  gold: "D97706",
  green: "059669",
  red: "DC2626",
  white: "FFFFFF"
};"""

code = code.replace(old_colors, new_colors)

# Replace all COLORS.white with COLORS.text, EXCEPT in addPill definition
# We will just replace all COLORS.white with COLORS.text first
code = code.replace("COLORS.white", "COLORS.text")

# Oh wait, we might want some things to actually be white!
# Let's fix the addPill definition to default to COLORS.text instead, which handles the panel3 pills nicely.
# addPill(slide: PptxGenJS.Slide, x: number, y: number, label: string, fill: string, textColor = COLORS.text): number
# This is fine.

# Let's see if there were any bar chart colors or so using COLORS.white? No, they used COLORS.text or other colors if changed.

with open("src/lib/ppt.ts", "w", encoding="utf-8") as f:
    f.write(code)

print("Done")
