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
  architecture, lifecycle and decision-flow patterns. Process figures number their steps, mark every blocker and list
  what each step waits for.
- **A layout check** (`scripts/check-layout.js`) that runs in the page and reports figures over 9 boxes or 12 arrows,
  routes with more than two bends, boxes closer than 40px, text past its box, yellow text, shared marker ids and
  anything wider than the screen, each with how far to move it. `scripts/check-page.mjs` runs it headless at 390px
  and 1280px with screenshots and a CI exit code, using the Chrome already installed (Node 22+, no npm packages).

## Install

Claude Code, one command in a terminal (Claude Code 2.1.275 or later):

```bash
claude plugin install tech-explainer-page --marketplace leduy-it/tech-explainer-skill
```

Or inside a Claude Code session:

```text
/plugin install tech-explainer-page --marketplace leduy-it/tech-explainer-skill
```

On older Claude Code, add the marketplace first, then install:

```text
/plugin marketplace add leduy-it/tech-explainer-skill
/plugin install tech-explainer-page@leduy-it
```

Update later with `claude plugin update tech-explainer-page@leduy-it`.

**Claude apps (claude.ai, Desktop):** download `tech-explainer-page.skill` from the
[latest release](https://github.com/leduy-it/tech-explainer-skill/releases/latest) and upload it where you manage
skills (Settings → Capabilities).

**Without plugins** (a plain skills folder, or another agent that reads `SKILL.md`):

```bash
git clone --depth 1 https://github.com/leduy-it/tech-explainer-skill /tmp/tech-explainer-skill && cp -R /tmp/tech-explainer-skill/skills/tech-explainer-page ~/.claude/skills/
```

Then ask for a page, for example "explain how our upload path works, with a diagram" or "vẽ diagram cho hệ thống
phân quyền như trang storage".

## Files

| Path | What |
| --- | --- |
| `.claude-plugin/` | Plugin manifest and the one-plugin marketplace that lists it |
| `skills/tech-explainer-page/SKILL.md` | When to use it, the workflow, writing and style rules, common bugs |
| `skills/tech-explainer-page/assets/template.html` | Page shell with all CSS and one of each section type |
| `skills/tech-explainer-page/references/components.md` | Markup for every component and when to use it |
| `skills/tech-explainer-page/references/diagrams.md` | How to draw the SVG diagrams |
| `skills/tech-explainer-page/scripts/check-layout.js` | Browser layout check |
| `skills/tech-explainer-page/scripts/check-page.mjs` | Headless check at 390px and 1280px, screenshots, CI exit code |
| `skills/tech-explainer-page/examples/storage-tiering.html` | A complete example page (sample numbers) |

## License

MIT
