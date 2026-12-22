---
name: tech-explainer-page
description: Build a one-page technical explainer in HTML with hand-drawn inline SVG diagrams, in a crisp editorial style (Hanken Grotesk, black hairlines, one yellow #ffe600 accent, 2×2 figures, sticky section nav). Use it whenever someone wants to explain, visualize or propose a system for other people to read — architecture, permission or identity model, storage layout, data flow, migration, rollout or implementation plan, incident review, "plan + UI mock-up for my lead" — including requests like "vẽ diagram", "visualize như trang storage", "giải thích hệ thống này", "draw how X works", "write this up as a page with diagrams", even when they only say "make a diagram" or "make it look like the last doc".
---

# Tech explainer page

One self-contained HTML page that a reviewer can read in a few minutes and act on. It opens with the
conclusion, shows the mechanism as a drawing, and keeps every number traceable. The look is fixed on
purpose (white ground, black hairlines, one yellow accent), so a series of these pages reads as one body of work and
nobody spends time on styling.

## What the page contains

Build it from `assets/template.html`. Its CSS already covers every component below, so copy it and only add
what a section needs.

1. **Header**: a headline that states the finding or decision, not the topic ("Dev và Prod mỗi bên một MinIO; SSD
   giữ data hot", not "Storage architecture"). Under it, a lead paragraph plus one short paragraph on what the
   reader must do. On the right, a 2×2 `.figs` grid of key figures; exactly one cell is `.hot` (yellow), the
   figure the reader must not miss.
2. **Sticky nav**: one row of section links, short nouns.
3. **Sections**, alternating plain and `.band` (grey) so the eye finds boundaries. Each `h2` states the point of the
   section. Typical order: mechanism (diagram) → numbers (bars) → sequence (steps or lifecycle diagram) → who does
   what (`.cols` with two ordered lists) → test results or evidence (table) → open items.
4. **Footer**: where the facts came from (commit, date, logs, measurements) and what was not measured.

Components and their markup are in `references/components.md`:

- figures grid
- steps strip
- proportion bars
- decision table with the recommended cell in yellow
- role × action matrix
- responsive `.stack` table
- two-column lists
- product mock-up frame with numbered pins

## Workflow

1. **Collect the facts first.** Read the code, configs, logs or docs the page is about before writing a word. Every
   number on the page should come from something you looked at; mark samples as samples and estimates as
   estimates. Write down what is observed and what is proposed separately, because the reader acts differently on them.
2. **Decide the one claim of each section**, then the headline. If a sentence says it faster than a drawing, write
   the sentence.
3. **Copy the template**, set `lang`, the `<title>`, the `claude:search` meta (2–4 plain sentences on what the page is),
   then fill the sections.
4. **Draw the diagrams** following `references/diagrams.md`. Read it before the first diagram. It covers the
   coordinate grid, zones, arrows, label placement, the accent hop and step order with blockers. Most layout
   bugs come from skipping it.
5. **Check the layout at 390px and 1280px, then look at it yourself.**
   - With Node 22+ and Chrome or Chromium on the machine, run `node scripts/check-page.mjs page.html --out <dir>`.
     It opens the page headless at both widths, runs `scripts/check-layout.js`, saves `<name>-390.png` and
     `<name>-1280.png`, and exits 1 on any issue, so it also works as a CI step. Nothing to install. In a Linux
     container, set `CHROME_FLAGS=--no-sandbox`; `--dark` checks the dark theme.
   - Otherwise open the file in the browser tool at each width and run `scripts/check-layout.js` through its
     JavaScript runner, then screenshot each figure and mock-up.
   - The report names each problem and how far to move it (box limits, bends, gaps, overflow, yellow text, ids).
     Fix it, then **look at both screenshots** for what a script cannot see: a figure too small to read on a phone,
     an accent on the wrong thing, a section that says nothing.
   - **At most two rounds of fixes.** If something is still wrong after the second, deliver and list it under open
     items rather than polishing forever.
6. **Deliver.** If an artifact or page publishing tool is available, publish the file and give the link; otherwise
   save it where the user keeps reports and give the path. Pages start private. Before anything goes public, remove
   internal hostnames, people's names and secrets.

## Writing rules

- Write in the user's language. UI strings inside a product mock-up stay in the product's language.
- Short sentences, one fact per sentence. Numbers carry units and dates. Say who acts ("Ops", "platform", "admin").
- Headings state their point. Avoid filler, slogans, emoji and numbered eyebrows ("01 / 02").
- Put decisions the reader must make in a table, with your recommendation in the yellow cell and the realistic
  alternative beside it.
- End with **open items**: what is untested, unknown or waiting on someone. A page that hides its gaps gets trusted
  once and never again.

## Style rules

- Tokens are in the template (`--bg`, `--ink`, `--mute`, `--con`, `--line`, `--acc`). Light and dark both work through
  `light-dark()`, so do not hard-code black or white outside the mock-ups.
- Yellow marks **one** thing per figure: the hop being changed, the risk, the recommended option. If everything is
  yellow, nothing is.
- Yellow is a fill, never text or a thin line: `#ffe600` on white is about 1.3:1 contrast. Text on yellow is `#111`;
  an accent line is `#b8a400` at 3px.
- Each figure stays within 9 boxes and 12 arrows; split a bigger one into an overview and detail figures.
- **A process figure shows order and blockers**: numbered steps (same number = parallel), a thick bar across the arrow
  wherever the next step must wait for something to complete, and a table of what each step waits for. See
  `references/diagrams.md`, section 6.
- Grey fill (`var(--con)`) marks stores and stateful parts; white boxes are processes; dashed rects are ownership
  zones or optional/temporary things.
- Mock-ups use the real product's tokens (colours, font, radius), stay light, and are inert: draw buttons as styled
  `<span>`s, not as working controls. Flag each one ("Mock-up · not in the product yet") and mark sample data.
- Keep the page usable at 360px: tables use `.stack` or sit in `.scroll`, grids use `minmax(0,1fr)`.
- The page must read without the network: the web font is optional (`--font` falls back to similar grotesques), and
  nothing else loads from outside the file.
- The template's print stylesheet hides the nav, keeps the yellow, drops the grey bands and keeps figures and tables
  whole. Keep new components inside it (`break-inside:avoid` on anything that must not split).

## Common bugs (seen in real pages)

- **A generic selector inside a mock-up leaks onto other parts.** For example `.fld span{display:block}` turns the
  numbered pins into blocks. Scope mock selectors with `>` (`.fld>span`) or a class.
- **Thick accent lines get huge arrowheads**, because markers scale with stroke width. Use the small `ary` marker for
  the 3px accent line.
- **Two figures share a marker id**, so the second figure's arrows use the first figure's marker (or vanish when that
  SVG is hidden). Prefix every id in a figure with the figure's id: `f2-ar`, `f2-ary`.
- **A figure is unreadable on a phone**: a 1000-wide SVG at 360px draws 13px text at about 4.5px. The template keeps
  figures at least 760px wide and lets them scroll sideways below that; the check flags text under 9px.
- **A line runs through a box's text**, because the line was drawn after the box. Draw arrows first, then boxes
  (filled), then text.
- **Labels cross zone borders or other lines.** Move them, or put a `var(--bg)` rect behind the text.
- **A text line is wider than its box.** Keep box text at 13px. One box line fits about (box width − 32) / 7
  characters; split longer lines or shorten them.

## Files

- `assets/template.html`: the page shell with all CSS, a header, the nav and one of each section type.
- `references/components.md`: markup for every component, with when to use each.
- `references/diagrams.md`: how to draw the SVGs (grid, zones, arrows, labels, accent, lifecycle and flow patterns).
- `scripts/check-layout.js`: in-page check for box and arrow limits, bends, gaps, draw order, text overflow, yellow
  misuse, figure ids and titles, broken pins and page width; each issue says how far to move things.
- `scripts/check-page.mjs`: runs that check headless at 390px and 1280px with screenshots; exit code for CI.
- `examples/storage-tiering.html`: a complete neutral example page to compare against.
