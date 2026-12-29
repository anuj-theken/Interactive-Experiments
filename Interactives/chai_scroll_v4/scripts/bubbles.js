// Bubble engine: weighted (power) Voronoi cells inside circles, which can morph into plain circles.
// Every shape is a ring of N points sampled by angle, so any shape can tween into any other.
(function () {
  const TAU = Math.PI * 2, N = 64;

  // ---------- geometry ----------
  const circleCache = new Map();
  function circlePoly(r) {
    const k = Math.round(r * 1000);
    if (circleCache.has(k)) return circleCache.get(k);
    const P = [];
    for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; P.push([Math.cos(a) * r, Math.sin(a) * r]); }
    if (circleCache.size > 400) circleCache.clear();
    circleCache.set(k, P);
    return P;
  }
  // keep the side where a*x + b*y <= c
  function clip(P, a, b, c) {
    const out = [];
    for (let i = 0, n = P.length; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      const fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c;
      if (fp <= 0) out.push(p);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) {
        const t = fp / (fp - fq);
        out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
    return out;
  }
  // power diagram of sites S (weights W) inside the unit circle; shift pulls every edge inwards
  function cells(S, W, shift) {
    const base = circlePoly(Math.max(0.02, 1 - shift));
    return S.map((s, i) => {
      let P = base;
      for (let j = 0; j < S.length && P.length; j++) {
        if (j === i) continue;
        const nx = S[j][0] - s[0], ny = S[j][1] - s[1];
        const L = Math.hypot(nx, ny) || 1e-9;
        let c = (S[j][0] ** 2 + S[j][1] ** 2) - (s[0] ** 2 + s[1] ** 2) - W[j] + W[i];
        c -= shift * 2 * L;
        P = clip(P, 2 * nx, 2 * ny, c);
      }
      return P;
    });
  }
  function areaCent(P) {
    let A = 0, cx = 0, cy = 0;
    for (let i = 0, n = P.length; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], cr = p[0] * q[1] - q[0] * p[1];
      A += cr; cx += (p[0] + q[0]) * cr; cy += (p[1] + q[1]) * cr;
    }
    A /= 2;
    if (Math.abs(A) < 1e-10) return { A: 0, cx: P[0] ? P[0][0] : 0, cy: P[0] ? P[0][1] : 0 };
    return { A: Math.abs(A), cx: cx / (6 * A), cy: cy / (6 * A) };
  }
  // sample a convex polygon at N angles from (cx, cy); writes into out, mapped by (ox, oy, sc)
  function resample(P, cx, cy, out, ox, oy, sc) {
    for (let k = 0; k < N; k++) {
      const a = (k / N) * TAU, dx = Math.cos(a), dy = Math.sin(a);
      let best = 0;
      for (let i = 0, n = P.length; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1];
        const det = ex * dy - dx * ey;
        if (Math.abs(det) < 1e-12) continue;
        const rx = p[0] - cx, ry = p[1] - cy;
        const t = (ex * ry - ey * rx) / det;
        const u = (dx * ry - dy * rx) / det;
        if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) { best = t; break; }
      }
      out[2 * k] = ox + (cx + dx * best) * sc;
      out[2 * k + 1] = oy + (cy + dy * best) * sc;
    }
  }

  // ---------- a cluster: one round cup of cells ----------
  class Cluster {
    constructor(id) {
      this.id = id; this.sites = new Map();
      this.x = this.tx = 0; this.y = this.ty = 0; this.R = 0; this.tR = 0; this.fresh = true;
    }
    set(items, x, y, R) {
      this.tx = x; this.ty = y; this.tR = R;
      if (this.fresh) { this.x = x; this.y = y; this.R = R * 0.2; this.fresh = false; }
      const keep = new Set();
      items.forEach((it, i) => {
        keep.add(it.key);
        let s = this.sites.get(it.key);
        if (!s) {
          const a = Math.random() * TAU, r = 0.15 + Math.random() * 0.55;
          let minW = 0; this.sites.forEach(o => { minW = Math.min(minW, o.w); });
          s = { x: Math.cos(a) * r, y: Math.sin(a) * r, w: minW - 0.01, ph: Math.random() * TAU };
          this.sites.set(it.key, s);
        }
        s.v = it.v; s.meta = it;
      });
      [...this.sites.keys()].forEach(k => { if (!keep.has(k)) this.sites.delete(k); });
    }
    step(t, ease, motion = 1) {
      this.x += (this.tx - this.x) * ease; this.y += (this.ty - this.y) * ease; this.R += (this.tR - this.R) * ease;
      const list = [...this.sites.values()];
      if (!list.length) return;
      if (list.length === 1) { list[0].x *= 0.9; list[0].y *= 0.9; return; }
      let tot = 0;
      const tv = list.map(s => { const v = s.v * (1 + 0.018 * motion * Math.sin(t * 0.5 + s.ph)); tot += v; return v; });
      const area = Math.PI * 0.995;
      for (let it = 0; it < 3; it++) {
        const S = list.map(s => [s.x, s.y]), W = list.map(s => s.w);
        const P = cells(S, W, 0);
        list.forEach((s, i) => {
          const g = areaCent(P[i]), At = area * tv[i] / tot;
          if (g.A > 0) { s.x += (g.cx - s.x) * 0.55; s.y += (g.cy - s.y) * 0.55; }
          s.w += (At - g.A) * 0.7;
        });
        // drift, like something floating in a pot
        list.forEach(s => {
          s.x += 0.0006 * motion * Math.sin(t * 0.35 + s.ph); s.y += 0.0006 * motion * Math.cos(t * 0.45 + s.ph * 1.3);
          const d = Math.hypot(s.x, s.y); if (d > 0.9) { s.x *= 0.9 / d; s.y *= 0.9 / d; }
        });
        // keep every site inside its own cell
        for (let i = 0; i < list.length; i++) for (let j = 0; j < list.length; j++) {
          if (i === j) continue;
          const a = list[i], b = list[j], d2 = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
          if (a.w - b.w > 0.9 * d2) a.w = b.w + 0.9 * d2;
        }
        let m = Infinity; list.forEach(s => { m = Math.min(m, s.w); }); list.forEach(s => { s.w -= m; });
      }
    }
    // display shapes, in px. S: px per unit, (ox, oy): px origin
    shapes(S, ox, oy, gap, rr) {
      const list = [...this.sites.entries()];
      const Rpx = this.R * S, cx = ox + this.x * S, cy = oy + this.y * S;
      const shift = Rpx > 1 ? (gap / 2 + rr) / Rpx : 0;
      const P = cells(list.map(([, s]) => [s.x, s.y]), list.map(([, s]) => s.w), shift);
      return list.map(([k, s], i) => {
        const pts = new Float32Array(2 * N), g = areaCent(P[i]);
        if (g.A > 1e-7) resample(P[i], g.cx, g.cy, pts, cx, cy, Rpx);
        else for (let j = 0; j < N; j++) { pts[2 * j] = cx + s.x * Rpx; pts[2 * j + 1] = cy + s.y * Rpx; }
        const fullA = g.A * Rpx * Rpx;
        return { key: this.id + ':' + k, spice: k, pts, rr, meta: s.meta, cx: cx + g.cx * Rpx, cy: cy + g.cy * Rpx, area: fullA };
      });
    }
  }

  function circleShape(key, spice, x, y, r, rr, meta) {
    const pts = new Float32Array(2 * N), rad = Math.max(0.5, r - rr);
    for (let k = 0; k < N; k++) { const a = (k / N) * TAU; pts[2 * k] = x + Math.cos(a) * rad; pts[2 * k + 1] = y + Math.sin(a) * rad; }
    return { key, spice, pts, rr, meta, cx: x, cy: y, area: Math.PI * r * r, circle: true };
  }

  function inPoly(pts, x, y) {
    let c = false;
    for (let i = 0, j = N - 1; i < N; j = i++) {
      const xi = pts[2 * i], yi = pts[2 * i + 1], xj = pts[2 * j], yj = pts[2 * j + 1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  window.Bubbles = { N, Cluster, circleShape, inPoly };
})();
