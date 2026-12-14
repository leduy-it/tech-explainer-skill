# tech-explainer-page

A Claude skill that turns a system, a plan or a proposal into one self-contained HTML page with hand-drawn inline SVG
diagrams. The style is crisp and editorial: Hanken Grotesk, black hairlines, a 2×2 figures grid, a sticky section
nav and a single yellow accent. Reviewers can read it in minutes, and a series of pages looks like one body of work.

Một skill cho Claude: biến một hệ thống, một kế hoạch hay một đề xuất thành một trang HTML có sơ đồ SVG vẽ tay, theo
cùng một phong cách (nét đen mảnh, một màu vàng nhấn, ô số liệu 2×2, menu mục dính trên đầu).

![Example page: header, key figures and navigation](docs/example.jpg)

![Example diagram: hot and cold storage tiers](docs/example-diagram.jpg)

## What it covers

- **Page structure.** A headline that states the conclusion, key figures, then sections in plain and grey bands, with
  sources and open items at the end.
- **Components.** Steps strip, proportion bars, decision table with the recommended option in yellow, role × action
  matrix, tables that stack on phones, two-column lists, and product mock-ups with numbered pins.
- **Diagram rules.** A 1000-wide grid; zones, process and store boxes; labelled arrows; one accent hop per figure;
  architecture, lifecycle and decision-flow patterns.
- **A layout check** (`scripts/check-layout.js`) that runs in the browser and reports text past its box, overlapping
  labels, broken pins and anything wider than the screen.

## Install

Claude Code (personal skills):

```bash
git clone https://github.com/leduy-it/tech-explainer-skill.git ~/.claude/skills/tech-explainer-page
```

Then ask for a page, for example "explain how our upload path works, with a diagram" or "vẽ diagram cho hệ thống
phân quyền như trang storage". To update, run `git pull` in that folder.

## Files

| Path | What |
| --- | --- |
| `SKILL.md` | When to use it, the workflow, writing and style rules, common bugs |
| `assets/template.html` | Page shell with all CSS and one of each section type |
| `references/components.md` | Markup for every component and when to use it |
| `references/diagrams.md` | How to draw the SVG diagrams |
| `scripts/check-layout.js` | Browser layout check |
| `examples/storage-tiering.html` | A complete example page (sample numbers) |

## License

MIT
