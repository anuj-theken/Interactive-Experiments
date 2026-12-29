// Footer toy: cutting glasses stacked along the bottom of the footer.
// Move the pointer and chai pours from it into the glasses; click (or tap) for another glass.
// Glasses only stack where they leave the footer's text column clear: tall in the side gutters,
// a short shelf below the text everywhere else.
(function () {
  const foot = document.querySelector('.site-foot'), inner = foot && foot.querySelector('.sf-inner');
  if (!foot || !inner) return;

  // Every pour and every new glass takes a real reader's shade.
  const C = window.CHAICORE, SH = [];
  try { (window.CHAI || []).forEach(r => { const s = C.shade(C.fromReader(r)); if (s) SH.push(s.hex); }); } catch (e) {}
  if (!SH.length) SH.push('#B5702C', '#8A4A1E', '#C98E55');
  const pick = () => SH[Math.random() * SH.length | 0];

  const cv = document.createElement('canvas');
  cv.className = 'sf-toy'; cv.setAttribute('aria-hidden', 'true');
  foot.insertBefore(cv, foot.firstChild);
  const hint = document.createElement('p');
  hint.className = 'sf-toyhint';
  hint.textContent = matchMedia('(hover: none)').matches ? 'Tap to pour chai and add another glass.' : 'Move your pointer to pour chai. Click for another glass.';
  inner.appendChild(hint);
  const g = cv.getContext('2d');

  const GW = 22, GH = 28, PITCH = 27, FLOOR = 6, GRAV = 0.42;
  let W = 0, H = 0, dpr = 1, cols = [], x0 = 0, glasses = [], drops = [], splash = [];
  let pour = null, lastMove = 0, live = false, raf = 0, seeded = false;

  // Which columns may grow how high, given where the text sits.
  function layout() {
    const fr = foot.getBoundingClientRect(), ir = inner.getBoundingClientRect();
    W = fr.width; H = fr.height; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const pad = parseFloat(getComputedStyle(inner).paddingLeft) || 20;
    const tl = ir.left - fr.left + pad - 14, tr = ir.right - fr.left - pad + 14, tb = ir.bottom - fr.top - 16;
    const n = Math.max(1, Math.floor((W - 12) / PITCH)); x0 = (W - (n - 1) * PITCH) / 2;
    const old = cols; cols = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + i * PITCH, clear = x + GW / 2 < tl || x - GW / 2 > tr;
      const room = clear ? H - FLOOR - 40 : H - FLOOR - tb;
      cols.push({ x, max: Math.max(0, Math.min(clear ? 9 : 4, Math.floor(room / GH))), list: (old[i] && old[i].list) || [] });
    }
    // Columns that lost room after a resize drop their extra glasses.
    glasses = [];
    cols.forEach((c, i) => { c.list = c.list.slice(0, c.max); c.list.forEach((q, r) => { q.col = i; q.row = r; q.ty = rowY(r); if (q.landed) q.y = q.ty; glasses.push(q); }); });
    if (!seeded) seed();
  }
  const rowY = r => H - FLOOR - (r + 1) * GH;

  function add(ci, fromY, fill) {
    const c = cols[ci]; if (!c || c.list.length >= c.max) return null;
    const row = c.list.length, q = { col: ci, row, ty: rowY(row), y: fromY == null ? rowY(row) : fromY, vy: 0, landed: fromY == null,
      fill: fill || 0, hex: pick(), rot: (Math.random() - .5) * .07, jx: (Math.random() - .5) * 3, born: performance.now() };
    c.list.push(q); glasses.push(q); return q;
  }

  // A few untidy piles to start, mostly in the gutters, some already poured.
  function seed() {
    seeded = true;
    cols.forEach((c, i) => {
      const edge = Math.min(i, cols.length - 1 - i) / cols.length;
      const want = c.max > 4 ? Math.round(Math.max(0, (Math.sin(i * 1.7) + 1) * 2.2 - edge * 6 + Math.random() * 1.5)) : Math.random() < .3 ? 1 + (Math.random() < .3) : 0;
      for (let r = 0; r < Math.min(want, c.max); r++) add(i, null, r < want - 1 ? .55 + Math.random() * .35 : Math.random() < .4 ? .7 : 0);
    });
  }

  // The column nearest x that still has room.
  function nearest(x) {
    let best = -1, bd = 1e9;
    cols.forEach((c, i) => { const d = Math.abs(c.x - x); if (c.list.length < c.max && d < bd) { bd = d; best = i; } });
    return bd < PITCH * 6 ? best : -1;
  }

  function glassPath(w, h) { g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w * .34, h); g.lineTo(-w * .34, h); g.closePath(); }

  function drawGlass(q, t) {
    const c = cols[q.col]; if (!c) return;
    g.save(); g.translate(c.x + q.jx, q.y); g.rotate(q.landed ? q.rot : q.rot * 3);
    glassPath(GW, GH); g.fillStyle = 'rgba(255,252,244,.55)'; g.fill();
    if (q.fill > 0) {
      const lh = GH * Math.min(1, q.fill) * .9, top = GH - lh;
      g.save(); glassPath(GW, GH); g.clip();
      g.fillStyle = q.hex; g.fillRect(-GW, top, GW * 2, lh + 1);
      g.fillStyle = 'rgba(255,248,232,.55)'; g.fillRect(-GW, top, GW * 2, 1.6);
      g.restore();
    }
    // Ridges of a cutting glass.
    g.strokeStyle = 'rgba(36,26,17,.16)'; g.lineWidth = 1;
    for (const k of [-.22, 0, .22]) { g.beginPath(); g.moveTo(k * GW, GH * .5); g.lineTo(k * GW * .8, GH - 2); g.stroke(); }
    glassPath(GW, GH); g.strokeStyle = 'rgba(36,26,17,.75)'; g.lineWidth = 1.2; g.stroke();
    g.restore();
    // Steam off a full glass at the top of its pile.
    if (q.fill >= 1 && q.landed && cols[q.col].list[cols[q.col].list.length - 1] === q) {
      g.save(); g.strokeStyle = 'rgba(90,74,56,.35)'; g.lineWidth = 1.3; g.lineCap = 'round';
      for (let k = 0; k < 2; k++) {
        const ph = t / 700 + k * 2.1 + q.col, bx = c.x + q.jx + (k ? 4 : -4);
        g.beginPath();
        for (let s = 0; s <= 10; s++) { const yy = q.y - 3 - s * 1.6, xx = bx + Math.sin(ph + s * .55) * 2.4; s ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
        g.globalAlpha = .5 + .5 * Math.sin(ph * .7); g.stroke();
      }
      g.restore();
    }
  }

  function step(t) {
    raf = 0; if (!live) return;
    // Pour while the pointer has moved in the last moment.
    if (pour && t - lastMove < 160) for (let k = 0; k < 3; k++)
      drops.push({ x: pour.x + (Math.random() - .5) * 2.2, y: pour.y + 2, vx: pour.vx * .15 + (Math.random() - .5) * .25, vy: 1 + Math.random(), hex: pour.hex });
    for (const q of glasses) if (!q.landed) {
      q.vy += GRAV * 1.2; q.y += q.vy;
      if (q.y >= q.ty) { q.y = q.ty; if (q.vy > 3) q.vy *= -.22; else { q.vy = 0; q.landed = true; } }
    }
    const keep = [];
    for (const d of drops) {
      const py = d.y; d.vy += GRAV; d.x += d.vx; d.y += d.vy;
      const ci = Math.round((d.x - x0) / PITCH), c = cols[ci];
      let hit = false;
      if (c && Math.abs(d.x - (c.x)) < GW * .42) {
        const top = c.list[c.list.length - 1];
        const surf = top ? top.y : H - FLOOR;
        if (py <= surf && d.y >= surf) {
          hit = true;
          if (top && top.landed && top.fill < 1) {
            if (top.fill === 0) top.hex = d.hex;
            top.fill = Math.min(1, top.fill + .011);
          } else burst(d.x, surf, d.hex, 2);
        }
      }
      if (!hit && d.y >= H - FLOOR) { hit = true; burst(d.x, H - FLOOR, d.hex, 2); }
      if (!hit && d.y < H + 10) keep.push(d);
    }
    drops = keep.length > 500 ? keep.slice(-500) : keep;
    splash = splash.filter(s => { s.vy += GRAV * .6; s.x += s.vx; s.y += s.vy; s.life -= 1; return s.life > 0; });

    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    glasses.forEach(q => drawGlass(q, t));
    g.lineCap = 'round';
    for (const d of drops) { g.strokeStyle = d.hex; g.lineWidth = 2.6; g.beginPath(); g.moveTo(d.x - d.vx, d.y - Math.min(9, d.vy * 1.6)); g.lineTo(d.x, d.y); g.stroke(); }
    for (const s of splash) { g.fillStyle = s.hex; g.globalAlpha = s.life / 18; g.beginPath(); g.arc(s.x, s.y, 1.3, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    raf = requestAnimationFrame(step);
  }
  function burst(x, y, hex, n) { for (let i = 0; i < n; i++) splash.push({ x, y: y - 1, vx: (Math.random() - .5) * 2.4, vy: -1 - Math.random() * 1.8, hex, life: 18 }); }
  const kick = () => { if (live && !raf) raf = requestAnimationFrame(step); };

  const local = e => { const r = foot.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  foot.addEventListener('pointerenter', () => { pour = null; });
  foot.addEventListener('pointermove', e => {
    const p = local(e);
    if (!pour) pour = { x: p.x, y: p.y, vx: 0, hex: pick() };
    pour.vx = p.x - pour.x; pour.x = p.x; pour.y = p.y; lastMove = performance.now(); kick();
  });
  foot.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') pour = null; });
  // On a touch screen dragging scrolls the page, so a tap pours for a moment where it lands.
  foot.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    const p = local(e); pour = { x: p.x, y: p.y, vx: 0, hex: pick() }; lastMove = performance.now() + 700; kick();
  });
  foot.addEventListener('click', e => {
    if (e.target.closest('a, button, textarea, input, select, label') || String(getSelection())) return;
    const p = local(e), ci = nearest(p.x); if (ci < 0) return;
    const q = add(ci, Math.min(p.y - GH / 2, rowY(cols[ci].list.length)));
    if (q && pour) pour.hex = pick();
    kick();
  });

  new ResizeObserver(() => { layout(); kick(); }).observe(foot);
  new IntersectionObserver(es => { live = es[0].isIntersecting; kick(); }).observe(foot);
  layout();
})();
