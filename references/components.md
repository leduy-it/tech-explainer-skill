# Components

Every component's CSS is already in `assets/template.html`. This file gives the markup and says when each one earns
its place. Pick the one that shows the shape of the fact: a share of a whole → bars; an order → steps; who can do
what → matrix; a choice → decision table; a screen → mock-up.

## Contents

1. Figures grid
2. Steps strip
3. Proportion bars
4. Decision table
5. Responsive table (`.stack`)
6. Role × action matrix
7. Two columns of lists
8. Product mock-up with pins
9. Small inline marks

## 1. Figures grid (header only)

Four numbers with unit and scope. One `.hot` cell: the figure the reader must not miss (work to do, a risk, the
decision count). Words like "0 code" or "6 lớp" are fine when the count is the point.

```html
<div class="figs" role="list">
<div role="listitem"><b>8T SSD</b><span>Dev 1T · Prod 6.4T · DB 0.6T</span></div>
<div role="listitem"><b>30T HDD</b><span>Dev 2T · Prod 20T cold + 8T backup</span></div>
<div role="listitem" class="hot"><b>3 tasks</b><span>Ops must do before cutover</span></div>
<div role="listitem"><b>0 code</b><span>to split Dev/Prod; config only</span></div>
</div>
```

## 2. Steps strip

Use it for an ordered sequence of three to six steps: request gates, a timeline, rollout stages. Mark at most two
steps `.hot`. The grid wraps by itself. For an exact count per row, set `style="grid-template-columns:repeat(5,minmax(0,1fr))"`
and let the template's media queries collapse it.

```html
<div class="steps" role="list">
<div role="listitem"><b>1 · Identity alive</b><p>Account enabled, session not expired.</p><span class="code">401 disabled</span></div>
<div role="listitem" class="hot"><b>2 · In the project</b><p>Not a member: 404, as if it did not exist.</p><span class="code">404</span></div>
<div role="listitem"><b>3 · Role allows</b><p>Checked against the matrix.</p><span class="code">403 role_missing</span></div>
</div>
```

## 3. Proportion bars

A budget or a split of one total. Widths are percentages of the total and must add up to 100. Use `.d` (white),
`.p` (grey) and `.k` (yellow) for the part that matters. A segment too narrow for its label gets a `title` and a
`.note` line under the bar.

```html
<div class="bars">
<div class="bar"><h3>SSD 8T (hot)</h3>
<div class="track">
<div class="seg d" style="width:12.5%"><b>1T</b>Dev</div>
<div class="seg p" style="width:80%"><b>6.4T</b>Prod</div>
<div class="seg k" style="width:7.5%" title="Databases 0.6T"></div>
</div>
<p class="note" style="margin-top:6px">Yellow: databases and other volumes, 0.6T.</p>
</div>
</div>
```

Two-segment bars work well for counts ("58 failed / 11 succeeded").

## 4. Decision table

Each question the reader must settle. Put the recommendation in `td.rec` (yellow) and the realistic alternative
beside it. Number the rows so a reply can say "OK to 1–4, not 5".

```html
<table class="stack">
<thead><tr><th>#</th><th>Question</th><th>Recommended</th><th>Alternative</th></tr></thead>
<tbody>
<tr><td>1</td><td>How long does an invitation live?</td><td class="rec">14 days; revocable while pending.</td><td>No expiry.</td></tr>
</tbody></table>
```

## 5. Responsive table

Any table with more than four columns, or with long cells, gets `class="stack"`. Below 600px each row becomes a
card labelled by the column names; the script in the template's `<head>` adds the labels. Wide numeric tables can
instead sit in `<div class="scroll">`.

## 6. Role × action matrix

Who can do what. Group rows with `tr.grp`, use `●` for allowed and leave the cell empty for denied. Yellow `.g`
marks the cells that only the top role has. Wrap the table in `.scroll`.

```html
<div class="scroll"><table class="mx">
<thead><tr><th>Action</th><th>Meaning</th><th class="r">viewer</th><th class="r">member</th><th class="r">admin</th></tr></thead>
<tbody>
<tr class="grp"><td colspan="5">Read</td></tr>
<tr><td><code>data:read</code></td><td>Read datasets</td><td class="y">●</td><td class="y">●</td><td class="y">●</td></tr>
<tr class="grp"><td colspan="5">Platform</td></tr>
<tr><td><code>platform:admin</code></td><td>Administer</td><td class="n"></td><td class="n"></td><td class="y g">●</td></tr>
</tbody></table></div>
```

## 7. Two columns of lists

"Who does what", "changed / unchanged", "why X / why Y". Use ordered lists when the order matters, and start each
item with a bold action.

```html
<div class="cols">
<div><h3>Ops, required before cutover</h3><ol><li><b>Keep bucket names.</b> Stored addresses contain them.</li></ol></div>
<div><h3>Platform, to build</h3><ol><li><b>Tag cold data.</b> Batch, resumable.</li></ol></div>
</div>
```

## 8. Product mock-up with pins

Use it for a proposed screen that a reviewer should picture. Copy the product's real tokens: colours, font, radius,
control heights. Read them from the product's CSS; don't guess. Keep the mock inert: buttons are styled `<span>`s.
Flag it, number the parts that matter with `.pin`, and explain each pin in a `.notes` list beside the frame.

```html
<div class="shot">
<div><span class="mockflag">Mock-up · not in the product yet</span>
<div class="frame" role="img" aria-label="Mock-up of the sign-in card with two options">
<div class="urlbar"><i></i><i></i><i></i><span>app.example.com/login</span></div>
<div class="mk-stage"> … product-styled markup … <span class="pin">1</span> … </div>
</div></div>
<div><h3>Notes</h3>
<ol class="notes"><li><span class="pin">1</span><span>What this control does and what it needs.</span></li></ol>
</div>
</div>
```

Scope the product styles under a prefix (`.mk-…`) and use child selectors (`.mk-field>span`). A bare descendant
selector like `.field span` also restyles the pins and chips inside it: it is the most common mock-up bug.

Pins for notes that point at nothing in the mock use a grey dot:
`<span class="pin" style="background:var(--con);color:var(--ink)">·</span>`.

## 9. Small inline marks

- `<span class="tag">term</span>`: the one key term of a paragraph, or a status like "Hiện tại".
- `<p class="note">`: provenance, sample-data flags, small caveats.
- `<code>`: identifiers, settings, paths, error codes.
