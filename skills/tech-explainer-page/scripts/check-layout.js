// Layout check for a tech explainer page. Paste into the browser console, pass the file's text to a browser tool's
// JavaScript runner, or run scripts/check-page.mjs (headless, for CI). It evaluates to a report object:
// { ok, issues, figures }. Each issue names what to fix and, where it can, by how many pixels.
(() => {
  const issues = [];
  const figures = [];
  const short = (s) => (s || "").replace(/\s+/g, " ").trim().slice(0, 50);
  const px = (n) => Math.ceil(n);
  const ids = new Map();
  for (const el of document.querySelectorAll("[id]")) ids.set(el.id, (ids.get(el.id) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) issues.push(`duplicate id "${id}" (${n}×): marker and anchor ids must be unique; prefix them with the figure's id`);

  const MAX_NODES = 9, MAX_ARROWS = 12, MAX_BENDS = 2, MIN_GAP = 40;

  [...document.querySelectorAll("svg[viewBox]")].forEach((svg, i) => {
    const vb = svg.viewBox.baseVal;
    if (vb.width < 100) return; // icons
    const title = svg.querySelector(":scope > title");
    const name = `svg#${svg.id || i + 1} (${short(title?.textContent || svg.getAttribute("aria-label")) || "untitled"})`;
    if (!title) issues.push(`${name}: add <title> as the SVG's first child (the claim) and a <desc> (how to read it)`);
    else if (!svg.querySelector(":scope > desc")) issues.push(`${name}: add a <desc> after the <title>`);
    if (svg.getAttribute("role") !== "img") issues.push(`${name}: add role="img"`);
    const scale = svg.getBoundingClientRect().width / vb.width;
    const smallest = Math.min(...[...svg.querySelectorAll("text")].map((t) => parseFloat(getComputedStyle(t).fontSize) || 13));
    if (scale > 0 && smallest * scale < 9)
      issues.push(`${name}: its ${smallest}px text renders at ${(smallest * scale).toFixed(1)}px on this ${document.documentElement.clientWidth}px screen; give the svg a min-width of ${Math.ceil(9 / smallest * vb.width)}px inside a scrolling figure`);

    // Ids inside a figure carry the figure's prefix, so two figures never share a marker.
    const inner = [...svg.querySelectorAll("[id]")];
    if (inner.length && !svg.id) issues.push(`${name}: give the <svg> an id (f1, f2, …) and prefix its inner ids with it`);
    else for (const el of inner) if (!el.id.startsWith(svg.id + "-"))
      issues.push(`${name}: inner id "${el.id}" should start with "${svg.id}-"`);

    const box = (r) => ({ el: r, x: +r.getAttribute("x") || 0, y: +r.getAttribute("y") || 0, w: +r.getAttribute("width") || 0, h: +r.getAttribute("height") || 0 });
    const rects = [...svg.querySelectorAll("rect")].map(box);
    const contains = (a, b) => a !== b && b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + a.w && b.y + b.h <= a.y + a.h;
    // A patch is a label background (stroke none, one or two lines high). A zone is a dashed rect around other boxes.
    const patch = (r) => r.el.getAttribute("stroke") === "none" && r.h <= 44;
    const solid = rects.filter((r) => !patch(r));
    const zone = (r) => r.el.hasAttribute("stroke-dasharray") && solid.some((o) => contains(r, o));
    const nodes = solid.filter((r) => !zone(r) && r.w >= 40 && r.h >= 30);
    const arrows = [...svg.querySelectorAll("[marker-end], [marker-start]")];
    figures.push({ figure: name, nodes: nodes.length, arrows: arrows.length });
    if (nodes.length > MAX_NODES || arrows.length > MAX_ARROWS)
      issues.push(`${name}: ${nodes.length} boxes and ${arrows.length} arrows (limit ${MAX_NODES} and ${MAX_ARROWS}): split it into an overview figure and one detail figure per group`);

    // Wiring: at most two bends, arrows drawn before the boxes, boxes at least 40px apart.
    for (const pl of svg.querySelectorAll("polyline[marker-end], polyline[marker-start]")) {
      const pts = (pl.getAttribute("points") || "").trim().split(/[\s,]+/).length / 2;
      if (pts - 2 > MAX_BENDS) issues.push(`${name}: an arrow has ${pts - 2} bends (max ${MAX_BENDS}): move a box so the route needs fewer`);
    }
    const after = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); // b comes after a
    const firstNode = nodes.reduce((f, n) => (!f || after(n.el, f.el) ? n : f), null);
    const late = firstNode ? arrows.filter((a) => after(firstNode.el, a)).length : 0;
    if (late) issues.push(`${name}: ${late} arrow(s) come after the first box in the source; draw all arrows first so the boxes (fill var(--bg)) cover their ends`);
    for (let a = 0; a < nodes.length; a++) for (let c = a + 1; c < nodes.length; c++) {
      const p = nodes[a], q = nodes[c];
      const gx = Math.max(q.x - (p.x + p.w), p.x - (q.x + q.w));
      const gy = Math.max(q.y - (p.y + p.h), p.y - (q.y + q.h));
      if (gx < 0 && gy < 0) issues.push(`${name}: two boxes overlap at (${p.x},${p.y}) and (${q.x},${q.y}); move one ${px(-Math.max(gx, gy)) + MIN_GAP}px`);
      else if (gy < 0 && gx < MIN_GAP) issues.push(`${name}: boxes at x=${p.x} and x=${q.x} are ${gx}px apart; move one ${MIN_GAP - gx}px sideways`);
      else if (gx < 0 && gy < MIN_GAP) issues.push(`${name}: boxes at y=${p.y} and y=${q.y} are ${gy}px apart; move one ${MIN_GAP - gy}px up or down`);
    }

    // Yellow never carries text or thin lines: it has too little contrast on a white ground.
    for (const t of svg.querySelectorAll("text, tspan")) if (/#ffe600|#b8a400|var\(--acc\)/i.test(t.getAttribute("fill") || ""))
      issues.push(`${name}: "${short(t.textContent)}" is yellow text; use #111 on a #ffe600 patch`);
    for (const el of svg.querySelectorAll("line, polyline, path")) {
      if (el.closest("marker")) continue;
      const stroke = el.getAttribute("stroke") || "";
      const width = parseFloat(el.getAttribute("stroke-width") || "1");
      if (/#ffe600|var\(--acc\)/i.test(stroke)) issues.push(`${name}: a line uses #ffe600; accent lines use #b8a400 at 3px`);
      else if (/#b8a400/i.test(stroke) && width < 3) issues.push(`${name}: a ${width}px accent line is too thin to read; use 3px`);
    }

    const texts = [...svg.querySelectorAll("text")].map((t) => ({ t, b: t.getBBox() })).filter((x) => x.b.width > 0);
    const inside = (b, r, pad = 1) => b.x >= r.x - pad && b.y >= r.y - pad && b.x + b.width <= r.x + r.w + pad && b.y + b.height <= r.y + r.h + pad;
    for (const { t, b } of texts) {
      const label = `"${short(t.textContent)}"`;
      if (b.x < 0) issues.push(`${name}: ${label} leaves the viewBox; move it right ${px(-b.x) + 20}px`);
      if (b.y < 0) issues.push(`${name}: ${label} leaves the viewBox; move it down ${px(-b.y) + 20}px`);
      if (b.x + b.width > vb.width + 1) issues.push(`${name}: ${label} leaves the viewBox; move it left ${px(b.x + b.width - vb.width) + 20}px or shorten it`);
      if (b.y + b.height > vb.height + 1) issues.push(`${name}: ${label} leaves the viewBox; raise it ${px(b.y + b.height - vb.height) + 20}px or make the viewBox taller`);
      if (rects.some((r) => patch(r) && inside(b, r))) continue; // label deliberately sits on a background patch
      for (const r of solid) {
        if (zone(r)) continue;
        const startsInside = b.x >= r.x - 1 && b.x <= r.x + r.w && b.y >= r.y - 1 && b.y + b.height <= r.y + r.h + 1;
        const over = b.x + b.width - (r.x + r.w);
        if (startsInside && over > 1)
          issues.push(`${name}: ${label} ends ${px(over)}px past its box edge ${r.x + r.w}; widen the box ${px(over) + 16}px or cut ~${Math.ceil((over + 16) / 7)} characters`);
      }
    }
    for (let a = 0; a < texts.length; a++) for (let c = a + 1; c < texts.length; c++) {
      const p = texts[a].b, q = texts[c].b;
      const ox = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x);
      const oy = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
      if (ox > 2 && oy > 2) issues.push(`${name}: "${short(texts[a].t.textContent)}" overlaps "${short(texts[c].t.textContent)}"; move one ${px(oy) + 4}px vertically or ${px(ox) + 4}px sideways`);
    }
  });

  for (const pin of document.querySelectorAll(".pin")) {
    const s = getComputedStyle(pin);
    if (s.display !== "inline-flex" || Math.round(pin.getBoundingClientRect().width) !== 22)
      issues.push(`pin "${short(pin.textContent)}" is restyled (display ${s.display}): a descendant selector in a mock-up leaks onto it; use ">"`);
  }

  const vw = document.documentElement.clientWidth;
  for (const el of document.querySelectorAll("body *")) {
    if (el.closest(".scroll, svg, figure")) continue; // these scroll sideways on purpose
    const r = el.getBoundingClientRect();
    if (r.width && r.right > vw + 1) { issues.push(`<${el.tagName.toLowerCase()} class="${el.className}"> is ${px(r.right - vw)}px wider than the ${vw}px screen; wrap it in .scroll or use .stack`); break; }
  }
  if (!document.querySelector('meta[name="claude:search"]')) issues.push('missing <meta name="claude:search">');
  return { ok: issues.length === 0, issues, figures };
})();
