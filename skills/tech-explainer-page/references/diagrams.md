# Drawing the diagrams

Draw a diagram when it shows a mechanism the reader would otherwise have to assemble from prose: where data flows,
which part talks to which, what changes, what state a thing moves through. Each figure makes one claim, stated in
its `<figcaption>` and repeated in the SVG's `<title>`.

## Contents

1. Canvas and grid
2. Building blocks
3. Arrows and labels
4. The accent hop
5. Patterns: architecture, lifecycle, decision flow
6. Checklist

## 1. Canvas and grid

- `viewBox="0 0 1000 H"`: width 1000 so coordinates are easy to reason about; pick H for the content (300 for one row,
  600 for three layers). CSS scales it to the column.
- **Budget: at most 9 boxes and 12 arrows per figure.** A figure past that is a wiring chart nobody reads. Split it:
  an overview figure where each group is one box, then one detail figure per group that matters, with the same names.
- Give each figure an id (`f1`, `f2`, …) and open it with a `<title>` (the claim) and a `<desc>` (how to read it):
  `<svg id="f1" viewBox="0 0 1000 300" role="img" aria-labelledby="f1-title f1-desc">`,
  then `<title id="f1-title">…</title><desc id="f1-desc">…</desc>`.
- Put everything in one group:
  `<g font-family="Hanken Grotesk, Helvetica Neue, Arial, sans-serif" font-size="13" fill="currentColor" stroke="currentColor">`.
  Helvetica Neue and Arial are similar grotesques, so the figure still reads when the web font cannot load (offline,
  blocked); the box-width rule below leaves room for the difference.
  Then each `<text>` needs `stroke="none"`, and every colour follows the page theme.
- Work on a 10px grid. Rows of boxes share `y` and height; columns share `x` and width; gaps are even and never under
  40px (40–80px), so every arrow has room for its label.
  Aligned edges are most of what makes a hand diagram look deliberate.
- Margins: keep 20px clear on every side of the viewBox.

## 2. Building blocks

| Thing | Markup | Meaning |
| --- | --- | --- |
| Process, service | `rect` `fill="var(--bg)"` `stroke-width="1.5"` | does work |
| Store, stateful part | `rect` `fill="var(--con)"` | holds data |
| Zone, ownership boundary | `rect` `fill="none"` `stroke-dasharray="6 4"` + bold 15px label top-left | who owns it |
| Optional, temporary | `rect` `stroke-dasharray="5 4"` | may not exist |
| External caller | plain box on the top row | starts the flow |

Box text: the title in bold at `y = top + 24`, then one fact per line every 22px, starting at `x = left + 16`.
Size the box to the lines: height = 24 + 22 × (lines − 1) + 20. A line fits about (width − 32) / 7 characters at
13px; split longer text into two lines or shorten it.

## 3. Arrows and labels

Define the markers once per SVG, prefixed with the figure's id. Every id inside a figure carries that prefix, so a
page with several figures never has two `ar` markers (the browser would draw every arrow with the first one).

```html
<defs>
<marker id="f1-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker>
<marker id="f1-ary" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#b8a400"/></marker>
</defs>
```

**Wiring rules:**

- **Draw order: arrows, then boxes, then text.** Put every `line`/`polyline` before the first box in the source.
  Boxes are filled (`var(--bg)` or `var(--con)`), so a line end that runs a little under a box is hidden, and no line
  ever crosses a box's text.
- **At most two bends per arrow** (a `polyline` of four points). If a route needs more, move a box instead.

- Start the line 2px outside the source box and end it 2px before the target, so the head touches the edge:
  `x1 = right + 2`, `x2 = left − 2`.
- Use `<line>` for straight hops and `<polyline points="…">` for right-angle routes around boxes. Use a `<path d="M… C…">`
  only for one curved connection that would otherwise cross a box.
- Encodings:
  - solid 1.5px: the main flow;
  - dashed 1.2px `stroke-dasharray="4 3"`: a check, a read, a background job, or the way back;
  - double head (`marker-start` + `marker-end`): a two-way exchange.
- **Label every arrow** with a verb or what moves ("writes", "ID token", "polls ≤30 s"), 12px, centred in the gap
  (`text-anchor="middle"`) 8px above a horizontal line, or 10px right of a vertical one.
- A gap narrower than its label: move the label above the boxes, shorten it, or put
  `<rect fill="var(--bg)" stroke="none">` behind it so it can cross a zone border cleanly.

## 4. The accent hop

One element per figure carries the yellow: the hop being added or changed, or the risk.

```html
<line x1="150" y1="263" x2="150" y2="307" stroke="#b8a400" stroke-width="3" marker-end="url(#ary)"/>
<rect x="160" y="273" width="112" height="24" fill="#ffe600" stroke="none"/>
<text x="166" y="290" stroke="none" fill="#111" font-size="12" font-weight="600">the change</text>
```

- Use the line colour `#b8a400`, the small `ary` marker (a 7px marker on a 3px line draws a huge head), and the label
  on a `#ffe600` rect with `#111` text. Those literal colours read on both themes.
- **Yellow never carries text or a thin line.** `#ffe600` on white has a contrast ratio near 1.3:1, so yellow text or a
  1px yellow line disappears on a white page and in print. Yellow is only a fill under `#111` text, or the 3px
  `#b8a400` accent line.
- A whole box can be the accent (`rect fill="#ffe600" stroke="none"`, text `fill="#111"`) when the thing itself is the
  news: a new step, a risk that is still open.

## 5. Patterns

**Architecture (layers, top to bottom):**

- Callers on the top row.
- Ownership zones as dashed rects below, side by side: who runs it.
- Inside each zone, processes on the left and stores (grey) on the right.
- A footnote line at the bottom for the one rule that applies to the whole drawing.

**Lifecycle (states, left to right):**

- One row of state boxes, 170–220px wide, the arrows labelled with the action that moves an item on.
- Way-back arrows run under the forward ones (dashed, the label below the line).
- Side effects sit in a lower row and point up into the state they affect.

**Decision flow:**

- Input on the left, then a grey question box.
- Branches leave to the right, upward and downward, each labelled with its answer.
- The new or changed branch carries the accent.

**Before and after:** draw the two side by side with the same grid. Only the edge that changes differs, and it
carries the accent.

## 6. Checklist before delivering

- At most 9 boxes and 12 arrows; otherwise an overview plus detail figures.
- Arrows come first in the source, have at most two bends, and every one has a label or an obvious single meaning.
- Boxes are at least 40px apart. No text crosses a line, a zone border or another text. No box line is wider than its box.
- Exactly one accent per figure, explained in the caption; no yellow text or thin yellow lines.
- The figure has an id, a `<title>` that matches the caption's claim and a `<desc>`; inner ids carry the figure's prefix.
- Run the layout check (SKILL.md, step 5) and fix everything it lists, then look at the screenshots.
