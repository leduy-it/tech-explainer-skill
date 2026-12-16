// Layout check for a tech explainer page. Paste into the browser console, or pass the file's text to a browser
// tool's JavaScript runner. It evaluates to a report object: { ok, issues }. Each issue names what to fix.
(() => {
  const issues = [];
  const short = (s) => (s || "").replace(/\s+/g, " ").trim().slice(0, 50);
  const ids = new Map();
  for (const el of document.querySelectorAll("[id]")) ids.set(el.id, (ids.get(el.id) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) issues.push(`duplicate id "${id}" (${n}×): marker and anchor ids must be unique`);

  [...document.querySelectorAll("svg[viewBox]")].forEach((svg, i) => {
    const vb = svg.viewBox.baseVal;
    if (vb.width < 100) return; // icons
    const name = `svg#${i + 1} (${short(svg.getAttribute("aria-label")) || "no aria-label"})`;
    if (!svg.getAttribute("aria-label")) issues.push(`${name}: add role="img" and an aria-label that states the claim`);
    const rects = [...svg.querySelectorAll("rect")].map((r) => ({
      x: +r.getAttribute("x"), y: +r.getAttribute("y"), w: +r.getAttribute("width"), h: +r.getAttribute("height"),
      bg: (r.getAttribute("fill") || "").includes("--bg"),
    }));
    const texts = [...svg.querySelectorAll("text")].map((t) => ({ t, b: t.getBBox() })).filter((x) => x.b.width > 0);
    const inside = (b, r, pad = 1) => b.x >= r.x - pad && b.y >= r.y - pad && b.x + b.width <= r.x + r.w + pad && b.y + b.height <= r.y + r.h + pad;
    for (const { t, b } of texts) {
      const label = `"${short(t.textContent)}"`;
      if (b.x < 0 || b.y < 0 || b.x + b.width > vb.width + 1 || b.y + b.height > vb.height + 1)
        issues.push(`${name}: ${label} leaves the viewBox`);
      if (rects.some((r) => r.bg && inside(b, r))) continue; // label deliberately sits on a background patch
      for (const r of rects) {
        if (r.bg) continue;
        const startsInside = b.x >= r.x - 1 && b.x <= r.x + r.w && b.y >= r.y - 1 && b.y + b.height <= r.y + r.h + 1;
        if (startsInside && b.x + b.width > r.x + r.w + 1)
          issues.push(`${name}: ${label} ends at ${Math.round(b.x + b.width)}, past its box edge ${r.x + r.w}`);
      }
    }
    for (let a = 0; a < texts.length; a++) for (let c = a + 1; c < texts.length; c++) {
      const p = texts[a].b, q = texts[c].b;
      const ox = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x);
      const oy = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
      if (ox > 2 && oy > 2) issues.push(`${name}: "${short(texts[a].t.textContent)}" overlaps "${short(texts[c].t.textContent)}"`);
    }
  });

  for (const pin of document.querySelectorAll(".pin")) {
    const s = getComputedStyle(pin);
    if (s.display !== "inline-flex" || Math.round(pin.getBoundingClientRect().width) !== 22)
      issues.push(`pin "${short(pin.textContent)}" is restyled (display ${s.display}): a descendant selector in a mock-up leaks onto it; use ">"`);
  }

  const vw = document.documentElement.clientWidth;
  for (const el of document.querySelectorAll("body *")) {
    if (el.closest(".scroll, svg")) continue;
    const r = el.getBoundingClientRect();
    if (r.width && r.right > vw + 1) { issues.push(`<${el.tagName.toLowerCase()} class="${el.className}"> is wider than the screen (${Math.round(r.right)} > ${vw})`); break; }
  }
  if (!document.querySelector('meta[name="claude:search"]')) issues.push('missing <meta name="claude:search">');
  return { ok: issues.length === 0, issues };
})();
