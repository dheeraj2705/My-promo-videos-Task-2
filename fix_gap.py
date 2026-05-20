import re

with open("src/lib/ppt.ts", "r", encoding="utf-8") as f:
    code = f.read()

# Let's replace the whole gapSlide generation block with one that includes a table!

old_gap_slide = """  const gapSlide = pptx.addSlide();
  addHeader(gapSlide, "Gap Analysis", "Topics and formats competitors are not covering", 8, 12);

  gapSlide.addShape("roundRect", {
    x: 0.72,
    y: 1.38,
    w: 12.0,
    h: 4.95,
    fill: { color: COLORS.panel2 },
    line: { color: COLORS.line, pt: 1 }
  });

  gapSlide.addText("Priority opportunities", {
    x: 0.98,
    y: 1.62,
    w: 2.4,
    h: 0.2,
    fontFace: "Aptos",
    fontSize: 8.8,
    color: COLORS.muted,
    margin: 0
  });

  const gapHighlights = report.gaps.slice(0, 6);

  gapHighlights.forEach((gap, index) => {
    const row = Math.floor(index / 2);
    const col = index % 2;
    const x = 0.98 + col * 5.85;
    const y = 1.92 + row * 1.58;
    gapSlide.addShape("roundRect", {
      x,
      y,
      w: 5.42,
      h: 1.4,
      fill: { color: COLORS.panel },
      line: { color: COLORS.line, pt: 1 }
    });
    // removed colored badge; keep numeric label
    gapSlide.addText(`${index + 1}`, {
      x: x + 0.12,
      y: y + 0.19,
      w: 0.48,
      h: 0.16,
      fontFace: "Aptos",
      fontSize: 8,
      bold: true,
      color: COLORS.text,
      align: "center",
      margin: 0
    });
    gapSlide.addText(gap, {
      x: x + 0.72,
      y: y + 0.1,
      w: 4.45,
      h: 0.52,
      fontFace: "Aptos Display",
      fontSize: 9.3,
      bold: true,
      color: COLORS.text,
      margin: 0,
      fit: "shrink"
    });
    gapSlide.addText("Why it matters: this creates room for stronger positioning, better retention, and a more differentiated content mix.", {
      x: x + 0.72,
      y: y + 0.66,
      w: 4.5,
      h: 0.34,
      fontFace: "Aptos",
      fontSize: 8.1,
      color: COLORS.muted,
      margin: 0,
      fit: "shrink"
    });
  });

  gapSlide.addText("What the set is missing overall", {
    x: 0.98,
    y: 5.85,
    w: 3.0,
    h: 0.18,
    fontFace: "Aptos",
    fontSize: 8.7,
    color: COLORS.muted,
    margin: 0
  });
  gapSlide.addText(report.gaps.join(" | "), {
    x: 0.98,
    y: 6.0,
    w: 11.1,
    h: 0.24,
    fontFace: "Aptos",
    fontSize: 7.8,
    color: COLORS.text,
    margin: 0,
    fit: "shrink"
  });"""

new_gap_slide = """  const gapSlide = pptx.addSlide();
  addHeader(gapSlide, "Gap Analysis", "Topics and formats competitors are not covering", 8, 12);

  const tableHeaders = [
    { text: "CATEGORY", options: { fontFace: "Aptos Display", fontSize: 9.5, color: COLORS.white, bold: true, fill: { color: COLORS.bg2 } } },
    ...report.companies.map((c) => ({
      text: c.company.toUpperCase(),
      options: { fontFace: "Aptos Display", fontSize: 9.5, color: COLORS.gold, bold: true, align: "center" as const, fill: { color: COLORS.bg2 } }
    }))
  ];

  const tableRows = report.contentMix?.categories.map((category) => {
    return [
      { text: category, options: { fontFace: "Aptos", fontSize: 9, bold: true, color: COLORS.text, fill: { color: COLORS.panel } } },
      ...report.companies.map((c) => {
        const companyMix = report.contentMix?.mix.find((m) => m.company === c.company);
        const hasCategory = companyMix && companyMix.topics.includes(category);
        return {
          text: hasCategory ? "Present" : "Gap",
          options: {
            fontFace: "Aptos",
            fontSize: 9,
            align: "center" as const,
            color: hasCategory ? COLORS.muted : COLORS.text,
            bold: !hasCategory,
            fill: { color: hasCategory ? COLORS.panel2 : COLORS.panel3 }
          }
        };
      })
    ];
  }) ?? [];

  gapSlide.addTable([tableHeaders, ...tableRows], {
    x: 0.72,
    y: 1.38,
    w: 12.0,
    colW: [2.5, ...report.companies.map(() => 9.5 / report.companies.length)],
    border: { pt: 0.5, color: COLORS.line },
    margin: 0.1
  });

  const gapHighlights = report.gaps.slice(0, 4);

  gapHighlights.forEach((gap, index) => {
    const row = Math.floor(index / 2);
    const col = index % 2;
    const x = 0.72 + col * 6.05;
    const y = 4.8 + row * 1.05;
    gapSlide.addShape("roundRect", {
      x,
      y,
      w: 5.95,
      h: 0.95,
      fill: { color: COLORS.panel },
      line: { color: COLORS.line, pt: 1 }
    });
    gapSlide.addText(`${index + 1}`, {
      x: x + 0.1,
      y: y + 0.1,
      w: 0.35,
      h: 0.15,
      fontFace: "Aptos",
      fontSize: 8,
      bold: true,
      color: COLORS.text,
      align: "center",
      margin: 0
    });
    gapSlide.addText(gap, {
      x: x + 0.55,
      y: y + 0.05,
      w: 5.3,
      h: 0.45,
      fontFace: "Aptos",
      fontSize: 8.5,
      bold: true,
      color: COLORS.text,
      margin: 0,
      fit: "shrink"
    });
    gapSlide.addText("Why it matters: this creates room for stronger positioning and better retention.", {
      x: x + 0.55,
      y: y + 0.52,
      w: 5.3,
      h: 0.35,
      fontFace: "Aptos",
      fontSize: 7.8,
      color: COLORS.muted,
      margin: 0,
      fit: "shrink"
    });
  });"""

if old_gap_slide in code:
    code = code.replace(old_gap_slide, new_gap_slide)
    with open("src/lib/ppt.ts", "w", encoding="utf-8") as f:
        f.write(code)
    print("Replaced gap slide successfully")
else:
    print("Could not find the gap slide code block")
