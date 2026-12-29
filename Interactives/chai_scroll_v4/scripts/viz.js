// Canvas renderer, ink on paper: outlined cells inside a tea strainer, outlined circles and links, an outline map.
(function () {
  const { N, Cluster, inPoly, circleShape } = window.Bubbles;
  const INK = '#121212', PAPER = '#ffffff';
  // motion tokens: one duration and easing for every scene change
  const MOTION = { dur: 0.75, stagger: 0.014, staggerMax: 0.16 };
  const ease = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  // label sizes, in px, never below the readable floor
  const TYPE = { label: 12.5, sub: 12, min: 11, pill: 12, mapTitle: 11.5, mapLabel: 17 };
  const FS = "'Archivo', 'Helvetica Neue', Arial, sans-serif", FSB = "'Archivo Bold', 'Archivo', Arial, sans-serif";

  let hatchCv = null;
  function hatch(ctx) {
    if (!hatchCv) {
      hatchCv = document.createElement('canvas'); hatchCv.width = hatchCv.height = 6;
      const c = hatchCv.getContext('2d'); c.strokeStyle = 'rgba(18,18,18,.6)'; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(-1, 7); c.lineTo(7, -1); c.moveTo(-1, 1); c.lineTo(1, -1); c.moveTo(5, 7); c.lineTo(7, 5); c.stroke();
    }
    return ctx.createPattern(hatchCv, 'repeat');
  }
  // grey between faint (s = 0) and ink (s = 1)
  const ink = s => { const v = Math.round(205 + (18 - 205) * Math.max(0, Math.min(1, s))); return `rgb(${v},${v},${v})`; };

  function pill(ctx, x, y, text, font, inverted) {
    ctx.font = font;
    const w = ctx.measureText(text).width + 12, h = 20;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
    ctx.fillStyle = inverted ? INK : PAPER; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = inverted ? PAPER : INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
  }

  class Viz {
    constructor(canvas, opts = {}) {
      this.cv = canvas; this.ctx = canvas.getContext('2d'); this.opts = opts;
      this.blobs = new Map(); this.links = new Map(); this.clusters = new Map(); this.marks = new Map();
      this.sc = null; this.mapA = 0; this.strA = 0; this.hover = null; this.w = 0; this.h = 0;
      new ResizeObserver(() => this.resize()).observe(canvas);
      this.resize();
      const move = e => {
        const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        let hit = null;
        [...this.blobs.entries()].reverse().some(([k, b]) => { if (b.ta > 0.5 && inPoly(b.pts, x, y)) { hit = k; return true; } return false; });
        this.hover = hit;
        canvas.style.cursor = hit && opts.onPick && (!opts.canPick || opts.canPick()) ? 'pointer' : '';
        if (opts.tip) {
          const b = hit && this.blobs.get(hit);
          if (b && b.meta && b.meta.tip) {
            opts.tip.innerHTML = b.meta.tip; opts.tip.hidden = false;
            const tw = opts.tip.offsetWidth;
            opts.tip.style.left = Math.min(Math.max(4, x - tw / 2), r.width - tw - 4) + 'px';
            opts.tip.style.top = Math.max(4, y - 58) + 'px';
          } else opts.tip.hidden = true;
        }
        return hit;
      };
      canvas.addEventListener('pointermove', move);
      canvas.addEventListener('pointerdown', e => { const hit = move(e); if (hit && opts.onPick) opts.onPick(this.blobs.get(hit).spice); });
      canvas.addEventListener('pointerleave', () => { this.hover = null; if (opts.tip) opts.tip.hidden = true; });
    }
    resize() {
      const r = this.cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width) return;
      const sx = this.w ? r.width / this.w : 1;
      this.w = r.width; this.h = r.height;
      this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (sx !== 1) this.blobs.forEach(b => { for (let i = 0; i < 2 * N; i++) b.pts[i] *= sx; });
    }
    get S() { return (Math.min(this.w, this.h) / 2) * 0.96; }
    set(sc) {
      this.sc = sc; this.sceneId = (this.sceneId || 0) + 1;
      const ids = new Set();
      (sc.clusters || []).forEach(c => {
        ids.add(c.id);
        let cl = this.clusters.get(c.id);
        if (!cl) { cl = new Cluster(c.id); this.clusters.set(c.id, cl); }
        cl.set(c.items, c.x, c.y, c.R);
      });
      [...this.clusters.keys()].forEach(k => { if (!ids.has(k)) this.clusters.delete(k); });
    }
    tick(t) {
      if (!this.sc || !this.w) return;
      const dt = Math.min(0.1, Math.max(0, t - (this.lastT == null ? t : this.lastT))); this.lastT = t;
      const k = tau => 1 - Math.exp(-dt / tau); // frame-rate independent smoothing
      const RM = Viz.reduced, DUR = RM ? 0.001 : MOTION.dur;
      const sc = this.sc, S = this.S, ox = this.w / 2, oy = this.h / 2;
      const shapes = [];
      this.clusters.forEach(cl => { cl.step(t, k(0.35), RM ? 0 : 1); shapes.push(...cl.shapes(S, ox, oy, 7, 0)); });
      (sc.circles || []).forEach(c => shapes.push(circleShape(c.key, c.spice, ox + c.x * S, oy + c.y * S, c.r * S, 0, c.meta)));
      const seen = new Set();
      shapes.forEach(s => {
        seen.add(s.key);
        let b = this.blobs.get(s.key);
        if (!b) {
          b = { pts: new Float32Array(2 * N), a: 0, s: 1 };
          for (let i = 0; i < N; i++) { b.pts[2 * i] = s.cx; b.pts[2 * i + 1] = s.cy; }
          this.blobs.set(s.key, b);
        }
        b.tgt = s.pts; b.meta = s.meta; b.spice = s.spice; b.circle = s.circle; b.ta = 1;
        b.ts = sc.focus ? (sc.focus.has(s.key) ? 2 : (sc.normal && sc.normal.has(s.key) ? 1 : 0)) : 1;
        b.sub = sc.subs ? sc.subs[s.spice] : null;
      });
      this.blobs.forEach((b, key) => {
        if (!seen.has(key) && b.ta !== 0) {
          const c = this.centre(b), t2 = new Float32Array(2 * N);
          for (let i = 0; i < N; i++) { t2[2 * i] = c[0]; t2[2 * i + 1] = c[1]; }
          b.tgt = t2; b.ta = 0;
        }
      });
      // a new scene starts one timed tween for every shape, staggered left to right
      if (this.sceneId !== this.tweenId) {
        this.tweenId = this.sceneId;
        [...this.blobs.values()].sort((p, q) => this.centre(p)[0] - this.centre(q)[0]).forEach((b, i) => {
          b.from = Float32Array.from(b.pts); b.a0 = b.a; b.s0 = b.s; b.t0 = t + (RM ? 0 : Math.min(MOTION.staggerMax, i * MOTION.stagger));
        });
      }
      this.blobs.forEach((b, key) => {
        if (!b.from) { b.from = Float32Array.from(b.pts); b.a0 = b.a; b.s0 = b.s; b.t0 = t; }
        const p = Math.max(0, Math.min(1, (t - b.t0) / DUR)), e = ease(p);
        for (let i = 0; i < 2 * N; i++) b.pts[i] = b.from[i] + (b.tgt[i] - b.from[i]) * e;
        b.a = b.a0 + (b.ta - b.a0) * e; b.s = b.s0 + (b.ts - b.s0) * e;
        if (!seen.has(key) && p >= 1) this.blobs.delete(key);
      });
      const lseen = new Set();
      (sc.links || []).forEach(l => {
        const kk = l.a + '|' + l.b; lseen.add(kk);
        let o = this.links.get(kk); if (!o) { o = { al: 0 }; this.links.set(kk, o); }
        o.p = l.a; o.q = l.b; o.n = l.n; o.hot = l.hot; o.label = l.label; o.ta = l.hot ? 1 : (l.faint ? 0.13 : 0.45);
      });
      this.links.forEach((o, kk) => { if (!lseen.has(kk)) o.ta = 0; o.al += (o.ta - o.al) * k(RM ? 0.001 : 0.22); if (!o.ta && o.al < 0.01) this.links.delete(kk); });
      const mseen = new Set();
      (sc.markers || []).forEach(m => {
        mseen.add(m.id);
        let o = this.marks.get(m.id); if (!o) { o = { a: 0, f: 0, x: m.x, y: m.y }; this.marks.set(m.id, o); }
        Object.assign(o, { tx: m.x, ty: m.y, R: m.R, tf: m.frac, title: m.title, label: m.label, side: m.side, ta: 1 });
      });
      const km = k(RM ? 0.001 : 0.25);
      this.marks.forEach((o, kk) => {
        if (!mseen.has(kk)) o.ta = 0;
        o.a += (o.ta - o.a) * km; o.f += (o.tf - o.f) * km; o.x += (o.tx - o.x) * km; o.y += (o.ty - o.y) * km;
        if (!o.ta && o.a < 0.01) this.marks.delete(kk);
      });
      const kf = k(RM ? 0.001 : 0.3);
      this.mapA += ((sc.map ? 1 : 0) - this.mapA) * kf;
      this.strA += ((sc.strainer ? 1 : 0) - this.strA) * kf;
      this.ctx.clearRect(0, 0, this.w, this.h);
      this.paint(this.ctx);
    }
    centre(b) { let x = 0, y = 0; for (let i = 0; i < N; i++) { x += b.pts[2 * i]; y += b.pts[2 * i + 1]; } return [x / N, y / N]; }
    area(b) { let A = 0; for (let i = 0; i < N; i++) { const j = (i + 1) % N; A += b.pts[2 * i] * b.pts[2 * j + 1] - b.pts[2 * j] * b.pts[2 * i + 1]; } return Math.abs(A / 2); }
    // smooth closed path through the midpoints, which softens every corner
    path(ctx, b) {
      const p = b.pts, mx = i => (p[2 * (i % N)] + p[2 * ((i + 1) % N)]) / 2, my = i => (p[2 * (i % N) + 1] + p[2 * ((i + 1) % N) + 1]) / 2;
      ctx.beginPath(); ctx.moveTo(mx(0), my(0));
      for (let i = 1; i <= N; i++) ctx.quadraticCurveTo(p[2 * (i % N)], p[2 * (i % N) + 1], mx(i), my(i));
      ctx.closePath();
    }
    strainer(ctx, cl, front) {
      const S = this.S, ox = this.w / 2, oy = this.h / 2, cx = ox + cl.x * S, cy = oy + cl.y * S, r = cl.R * S + 7;
      ctx.save(); ctx.globalAlpha = this.strA;
      if (!front) {
        // the mesh
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
        ctx.strokeStyle = 'rgba(18,18,18,.09)'; ctx.lineWidth = 0.7; ctx.beginPath();
        for (let d = -r; d <= r; d += 6) { ctx.moveTo(cx - r, cy + d); ctx.lineTo(cx + r, cy + d); ctx.moveTo(cx + d, cy - r); ctx.lineTo(cx + d, cy + r); }
        ctx.stroke(); ctx.restore(); return;
      }
      // handle, out to the lower right
      const a = Math.PI / 4, len = Math.min(r * 0.62, (Math.min(this.w, this.h) / 2) * 0.55), hw = Math.max(5, r * 0.045);
      ctx.translate(cx, cy); ctx.rotate(a);
      ctx.beginPath(); ctx.roundRect(r + 3, -hw, len, hw * 2, hw);
      ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(r + 3 + len - hw * 1.6, 0, hw * 0.45, 0, Math.PI * 2); ctx.stroke();
      // a small hook on the far side
      ctx.beginPath(); ctx.arc(-r - 3 - hw, 0, hw * 1.1, Math.PI * 0.3, Math.PI * 1.7, false); ctx.stroke();
      ctx.rotate(-a); ctx.translate(-cx, -cy);
      // the rim
      ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2); ctx.lineWidth = 0.8; ctx.stroke();
      ctx.restore();
    }
    paint(ctx) {
      const sc = this.sc, S = this.S, ox = this.w / 2, oy = this.h / 2, SP = window.SPICES;
      const strCl = sc.strainer ? this.clusters.get(sc.strainer) : null;
      if (this.mapA > 0.01 && sc.mapPaths) {
        ctx.save(); ctx.globalAlpha = this.mapA; ctx.beginPath();
        sc.mapPaths.forEach(ring => ring.forEach(([x, y], i) => (i ? ctx.lineTo(ox + x * S, oy + y * S) : ctx.moveTo(ox + x * S, oy + y * S))));
        ctx.fillStyle = '#F4F3EF'; ctx.fill(); ctx.strokeStyle = '#9A9A9A'; ctx.lineWidth = 0.8; ctx.stroke();
        ctx.restore();
      }
      if (strCl) this.strainer(ctx, strCl, false);
      // links
      this.links.forEach(l => {
        const A = this.blobs.get(l.p), B = this.blobs.get(l.q);
        if (!A || !B || l.al < 0.01) return;
        const p = this.centre(A), q = this.centre(B);
        ctx.save(); ctx.globalAlpha = Math.min(1, l.al * Math.min(A.a, B.a));
        ctx.strokeStyle = INK; ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(0.8, (0.002 + 0.03 * l.n / 74) * S);
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
        ctx.restore();
      });
      // shapes
      const order = [...this.blobs.entries()].sort((x, y) => x[1].s - y[1].s);
      order.forEach(([k, b]) => {
        if (b.a < 0.01) return;
        const f = Math.max(0, Math.min(1, b.s - 1)), hov = this.hover === k;
        ctx.save(); ctx.globalAlpha = b.a;
        this.path(ctx, b);
        ctx.fillStyle = PAPER; ctx.fill();
        if (f > 0.01) { ctx.globalAlpha = b.a * f; ctx.fillStyle = hatch(ctx); ctx.fill(); ctx.globalAlpha = b.a; }
        ctx.lineJoin = 'round'; ctx.strokeStyle = ink(b.s); ctx.lineWidth = 1 + f * 1.1 + (hov ? 1 : 0); ctx.stroke();
        ctx.restore();
      });
      // labels
      const sc2 = this.opts.scale || 1;
      order.forEach(([k, b]) => {
        if (b.a < 0.2) return;
        const sp = SP[b.spice] || SP.none, c = this.centre(b), A = this.area(b), side = Math.sqrt(A), f = Math.max(0, Math.min(1, b.s - 1));
        const sub = b.sub != null ? b.sub : (sc.pct && b.meta && b.meta.of ? Math.round(100 * b.meta.n / b.meta.of) + '%' : sc.count && b.meta ? String(b.meta.n) : '');
        ctx.save(); ctx.globalAlpha = b.a; ctx.textAlign = 'center';
        const rIn = Math.sqrt(A / Math.PI);
        if (sc.outside && b.circle && rIn <= 36 * sc2) {
          const r = rIn, up = c[1] < oy - S * 0.25, lh = 15 * sc2, lines = sub ? 2 : 1;
          const y = up ? c[1] - r - 6 - lines * lh : c[1] + r + 6;
          ctx.textBaseline = 'top';
          ctx.font = `800 ${TYPE.label * sc2}px ${FSB}`; ctx.fillStyle = ink(Math.max(b.s, 0.6)); ctx.fillText(sp.hi, c[0], y);
          if (sub) { ctx.font = `${TYPE.sub * sc2}px ${FS}`; ctx.fillStyle = ink(Math.max(b.s - 0.3, 0.55)); ctx.fillText(sub, c[0], y + lh); }
        } else if (side > 46 || (b.circle && rIn > 36 * sc2)) {
          const fs = Math.max(TYPE.min, Math.min(15, side * 0.13)) * sc2, two = sub && side > 58, y0 = c[1] - (two ? fs * 0.55 : 0);
          ctx.textBaseline = 'middle';
          if (f > 0.3) {
            ctx.font = `800 ${fs}px ${FSB}`;
            const w = Math.max(ctx.measureText(sp.hi).width, two ? ctx.measureText(sub).width : 0) + 12;
            ctx.fillStyle = PAPER; ctx.beginPath(); ctx.roundRect(c[0] - w / 2, y0 - fs * 0.8, w, two ? fs * 2.75 : fs * 1.6, 4); ctx.fill();
          }
          ctx.font = `800 ${fs}px ${FSB}`; ctx.fillStyle = ink(Math.max(b.s, 0.6)); ctx.fillText(sp.hi, c[0], y0);
          if (two) { ctx.font = `${Math.max(TYPE.min, fs * 0.88)}px ${FS}`; ctx.fillStyle = ink(Math.max(b.s - 0.3, 0.55)); ctx.fillText(sub, c[0], y0 + fs * 1.2); }
        }
        ctx.restore();
      });
      if (strCl) this.strainer(ctx, strCl, true);
      // counts on links
      this.links.forEach(l => {
        if (!l.label || l.al < 0.3) return;
        const A = this.blobs.get(l.p), B = this.blobs.get(l.q); if (!A || !B) return;
        const p = this.centre(A), q = this.centre(B);
        const ra = Math.sqrt(this.area(A) / Math.PI), rb = Math.sqrt(this.area(B) / Math.PI), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const t = (ra + (d - ra - rb) / 2) / d, px = p[0] + (q[0] - p[0]) * t, py = p[1] + (q[1] - p[1]) * t;
        // skip a count that would sit on top of another circle
        let blocked = false;
        this.blobs.forEach((o, key) => { if (!blocked && key !== l.p && key !== l.q && o.a > 0.5 && inPoly(o.pts, px, py)) blocked = true; });
        if (blocked) return;
        ctx.save(); ctx.globalAlpha = Math.min(1, l.al * Math.min(A.a, B.a));
        pill(ctx, px, py, String(l.n), `800 ${TYPE.pill}px ${FSB}`, l.hot);
        ctx.restore();
      });
      // map markers: the ring is everyone asked there, the hatched disc is the share using the spice
      this.marks.forEach(m => {
        if (m.a < 0.01) return;
        const x = ox + m.x * S, y = oy + m.y * S, R = m.R * S, r = R * Math.sqrt(Math.max(0, m.f));
        ctx.save(); ctx.globalAlpha = m.a;
        ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = hatch(ctx); ctx.fill(); ctx.lineWidth = 1.6; ctx.stroke();
        const dir = m.side === 'left' ? -1 : 1, lx = x + dir * (R + 9);
        ctx.textAlign = dir < 0 ? 'right' : 'left'; ctx.textBaseline = 'alphabetic';
        ctx.lineJoin = 'round'; ctx.strokeStyle = PAPER; ctx.lineWidth = 4;
        ctx.font = `800 ${TYPE.mapTitle}px ${FSB}`; ctx.strokeText(m.title.toUpperCase(), lx, y - 5); ctx.fillStyle = '#727272'; ctx.fillText(m.title.toUpperCase(), lx, y - 5);
        ctx.font = `bold ${TYPE.mapLabel}px 'Reckless', Georgia, serif`; ctx.strokeText(m.label, lx, y + 14); ctx.fillStyle = INK; ctx.fillText(m.label, lx, y + 14);
        ctx.restore();
      });
    }
  }

  Viz.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.Viz = Viz;
})();
