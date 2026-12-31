/* ================= JIMNO S, PRIDO 120 S, RAPTAR S, WRENGLO S, G-KLAS S, TONK 300 S: six cars measured from photographs, with the outfits they show ================= */
/* One workshop for all six: surfaces, panels, lamps, steel. Forward is +z in here, fleetInto turns it round. Nothing here touches the other cars. */
const FLEET=(THREE=>{const Delaunator=CAST.Delaunator;
 // ---------- Shared workshop for cars measured from photographs ----------
 let LIN = 0, RIM = 2, U_MAX = 0;
 const lerp = (a, b, t) => a + (b - a) * t, clamp01 = (t) => Math.max(0, Math.min(1, t));
 const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
 // Natural cubic spline through (x, y) knots
 function spline(knots) {
   const n = knots.length, x = knots.map(k => k[0]), y = knots.map(k => k[1]);
   const m = new Array(n).fill(0), l = new Array(n).fill(1), mu = new Array(n).fill(0), z = new Array(n).fill(0);
   for (let i = 1; i < n - 1; i++) {
     const h0 = x[i] - x[i - 1], h1 = x[i + 1] - x[i];
     const a = 3 * ((y[i + 1] - y[i]) / h1 - (y[i] - y[i - 1]) / h0);
     l[i] = 2 * (x[i + 1] - x[i - 1]) - h0 * mu[i - 1];
     mu[i] = h1 / l[i]; z[i] = (a - h0 * z[i - 1]) / l[i];
   }
   for (let i = n - 2; i > 0; i--) m[i] = z[i] - mu[i] * m[i + 1];
   return (t) => {
     let i = 0; while (i < n - 2 && t > x[i + 1]) i++;
     if (t <= x[0]) { const h = x[1] - x[0]; return y[0] + (t - x[0]) * ((y[1] - y[0]) / h - h * (m[1] + 2 * m[0]) / 3); }
     const h = x[i + 1] - x[i], b = (y[i + 1] - y[i]) / h - h * (m[i + 1] + 2 * m[i]) / 3, d = t - x[i];
     if (t >= x[n - 1]) { const s = b + 2 * m[i] * h + (m[i + 1] - m[i]) * h; return y[n - 1] + (t - x[n - 1]) * s; }
     return y[i] + d * (b + d * (m[i] + d * (m[i + 1] - m[i]) / (3 * h)));
   };
 }
 const pwl = (t) => (x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const a = t[i - 1], b = t[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return t[t.length - 1][1]; };
 const BLEND = 0.10;
 /* surfaces of one car. S.plan: half outline from the middle of the nose round to the middle of the tail; S.side/front/rear: how far each height sits in */
 function surfaces(S) {
   const PLAN = S.plan, nP = PLAN.length - 1, sideIn = spline(S.side), frontIn = spline(S.front), rearIn = spline(S.rear), hw = S.hw, yr = S.yr || 0.8;
   const WF = PLAN.map(p => smooth(S.wf[0], S.wf[1], p[1])), WR = PLAN.map(p => smooth(S.wr[0], S.wr[1], -p[1]));
   function planAt(t, y) {
     t = Math.max(0, Math.min(nP - 1e-9, t)); const i = Math.floor(t), f = t - i, f2 = f * f, f3 = f2 * f;
     const w = [(1 - 3 * f + 3 * f2 - f3) / 6, (4 - 6 * f2 + 3 * f3) / 6, (1 + 3 * f + 3 * f2 - 3 * f3) / 6, f3 / 6], ks = 1 + sideIn(y) / hw, df = frontIn(y), dr = rearIn(y); let x = 0, z = 0;
     for (let k = 0; k < 4; k++) { let j = i - 1 + k, sg = 1; if (j < 0) { j = -j; sg = -1; } else if (j > nP) { j = 2 * nP - j; sg = -1; } x += w[k] * sg * PLAN[j][0] * ks; z += w[k] * (PLAN[j][1] + df * WF[j] - dr * WR[j]); }
     return [x, z];
   }
   const TAB = (() => { const N = 1200, tab = [0]; let p = planAt(0, yr); for (let i = 1; i <= N; i++) { const q = planAt(i / N * nP, yr); tab.push(tab[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } return tab; })(), UM = TAB[1200];
   const uToT = (u) => { if (u <= 0) return 0; if (u >= UM) return nP; let a = 0, b = 1200; while (b - a > 1) { const m = (a + b) >> 1; if (TAB[m] <= u) a = m; else b = m; } return (a + (u - TAB[a]) / (TAB[b] - TAB[a])) / 1200 * nP; };
   const uz = S.uz || [0.7, 0.7], zToU = (z) => { let a = uz[0], b = UM - uz[1]; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (planAt(uToT(m), yr)[1] > z) a = m; else b = m; } return (a + b) / 2; };
   const zAt = (u) => planAt(uToT(u), yr)[1];
   function body(u, y) {
     if (u < 0) { const m = body(-u, y); return [-m[0], y, m[2]]; } if (u > UM) { const m = body(2 * UM - u, y); return [-m[0], y, m[2]]; }
     const p = planAt(uToT(u), y), d = S.sculpt ? S.sculpt(p[1], y, p[0]) : [0, 0]; return [p[0] + d[0] * smooth(0.6 * hw, 0.92 * hw, p[0]), y, p[1] + d[1]];
   }
   const topZ = spline(S.topZ), ROLL = { wing: [S.wingTop, S.wingR, S.hood], top: [(u) => topZ(zAt(u)), S.topR, S.roof] }; if (S.bedTop) ROLL.bed = [S.bedTop, () => 0.035, () => S.bedY];
   function rollInfo(which, u) {
     const [top, rad] = ROLL[which], r = rad(u), y0 = top(u) - r, p = body(u, y0), q = body(u, y0 - 0.004), e = 0.008, a = body(u - e, y0), b = body(u + e, y0); let tx = b[0] - a[0], tz = b[2] - a[2]; const tl = Math.hypot(tx, tz); tx /= tl; tz /= tl;
     let nx = -tz, nz = tx; const q0 = S.square && S.square[which];
     if (q0) { // a corner tighter than the roll: the two faces move in by themselves and meet on a mitre, so nothing folds over
       const [W, zc] = q0, sg = Math.sign(zc), X = hw * (1 + sideIn(y0) / hw) * (q0[2] || 1), zz = planAt(sg > 0 ? 0 : nP, y0)[1], c = smooth(W * 3, W * 1.6, Math.abs(p[2] - zz)); if (c > 0) { const wx = smooth(X - W, X - 0.004, p[0]), wz = smooth(W, 0.004, Math.abs(p[2] - zz) - (q0[3] || 0)) * sg; nx = lerp(nx, wx, c); nz = lerp(nz, wz, c); } }
     const a0 = Math.atan(-((p[0] - q[0]) * nx + (p[2] - q[2]) * nz) / 0.004); return { r, y0, p, nx, nz, a0, end: y0 + r * (Math.PI / 2 - a0) };
   }
   const memo = {};
   function rolled(which, u, s) {
     if (u < 0) { const m = rolled(which, -u, s); return [-m[0], m[1], m[2]]; } if (u > UM) { const m = rolled(which, 2 * UM - u, s); return [-m[0], m[1], m[2]]; }
     const [top, rad, inner] = ROLL[which]; if (s <= top(u) - rad(u)) return body(u, s);
     const k = which + u, I = memo[k] || (memo[k] = rollInfo(which, u)), { r, y0, p, nx, nz, a0, end } = I;
     if (s <= end) { const th = a0 + (s - y0) / r, o = r * (Math.cos(th) - Math.cos(a0)); return [p[0] + nx * o, y0 + r * (Math.sin(th) - Math.sin(a0)), p[2] + nz * o]; }
     const o = -r * Math.cos(a0) - (s - end), x = p[0] + nx * o, z = p[2] + nz * o; return [x, lerp(y0 + r * (1 - Math.sin(a0)), inner(x, z), smooth(0, BLEND, s - end)), z];
   }
   const wing = (u, s) => rolled('wing', u, s), top = (u, s) => rolled('top', u, s), bed = (u, s) => rolled('bed', u, s);
   const hoodMap = (x, z) => [x, S.hood(x, z), z], roofMap = (x, z) => [x, S.roof(x, z), z]; hoodMap.flip = roofMap.flip = true;
   // outer face of the side at a height and a length
   const sideS = (z, y) => { const u = zToU(z); let a = 0.6, b = rollInfo('top', u).end; for (let i = 0; i < 36; i++) { const m = (a + b) / 2; if (top(u, m)[1] < y) a = m; else b = m; } return [u, (a + b) / 2]; };
   const C = S.scr, wT = spline(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [t, top(...sideS(lerp(C.eb[1], C.et[1], t), lerp(C.eb[0], C.et[0], t)))[0] - 0.006]; }));
   const screen = (x, t) => { const k = x / wT(t), k2 = Math.pow(Math.abs(k), 2.4), b = 4 * t * (1 - t) * (C.bulge || 0.012); return [x, lerp(lerp(C.b[0], C.t[0], t), lerp(C.eb[0], C.et[0], t), k2) + b * 0.4, lerp(lerp(C.b[1], C.t[1], t), lerp(C.eb[1], C.et[1], t), k2) + b]; };
   return { S, U: UM, zToU, zAt, body, wing, top, bed, hoodMap, roofMap, screen, wT, sideS, end: (w, u) => rollInfo(w, u).end, flat: (w, u) => rollInfo(w, u).end + BLEND + 0.006, hood: S.hood, roof: S.roof, C };
 }
 // plan curve of a bumper: distance along it, with normals
 function planCurve(ctrl) {
   const fx0 = spline(ctrl.map((p, i) => [i, p[0]])), fz0 = spline(ctrl.map((p, i) => [i, p[1]])), fx = (t) => t < 0 ? -fx0(-t) : fx0(t), fz = (t) => fz0(Math.abs(t)), n = ctrl.length - 1, N = 400, tab = [0];
   for (let i = 1; i <= N; i++) tab.push(tab[i - 1] + Math.hypot(fx(i / N * n) - fx((i - 1) / N * n), fz(i / N * n) - fz((i - 1) / N * n)));
   const at = (u) => { const m = Math.abs(u), g = Math.sign(u || 1); let a = 0, b = N; while (b - a > 1) { const c = (a + b) >> 1; if (tab[c] <= m) a = c; else b = c; } const t = (a + (m - tab[a]) / (tab[b] - tab[a] || 1)) / N * n, e = 1e-3, dx = fx(t + e) - fx(t - e), dz = fz(t + e) - fz(t - e), l = Math.hypot(dx, dz); return [g * fx(t), fz(t), g * -dz / l * smooth(0, 0.12, m), dx / l]; };
   at.max = tab[N]; return at;
 }
 // a bumper skin: plan curve plus how far each height sits in; sg -1 for the rear one
 const bumperMap = (PB, inn, sg = 1) => { const f = spline(inn), m = (u, y) => { const p = PB(u), d = f(y); return [p[0] + sg * p[2] * d, y, p[1] + sg * p[3] * d]; }; if (sg < 0) m.flip = true; return m; };
 // wheel opening: front leg first; reach to the front, to the back, top, foot
 const arch = (u0, af, ar, top, y0, n = 2.6) => Array.from({ length: 33 }, (_, i) => { const t = Math.PI * i / 32, c = Math.cos(t), s = Math.sin(t), p = 2 / n; return [u0 - Math.sign(c) * Math.pow(Math.abs(c), p) * (c > 0 ? af : ar), y0 + (top - y0) * Math.pow(Math.max(0, s), p)]; });
 const clipL = (l, f) => { const o = []; l.forEach((p, i) => { const q = l[(i + 1) % l.length], a = f(p), b = f(q); if (a >= 0) o.push([p[0], p[1]]); if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); o.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } }); return o; };
 const half = (l) => rpoly(l, false), rect = (x0, y0, x1, y1, r = 0) => rpoly([[x0, y0, r], [x1, y0, r], [x1, y1, r], [x0, y1, r]]), rev = (l) => l.slice().reverse();
 const ring = (c, r, n = 24, ry = r) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i / n * 6.2831853), c[1] + ry * Math.sin(i / n * 6.2831853)]);
 const flat = (y) => { const m = (x, z) => [x, typeof y === 'function' ? y(x, z) : y, z]; m.flip = true; return m; };
 /* a set of tools that fills buckets for one car */
 function tools(Q, lin, sf) {
   LIN = lin; RIM = Q > 1.5 ? 2 : 3; U_MAX = sf.U; const B = {}, bk = (k) => B[k] || (B[k] = new Bucket());
   const P = (mat, map, outer, holes, o = {}) => panel(bk(mat), map, outer, holes, Object.assign({}, o, { step: (o.step || 0.020) * Q }));
   const R = (mat, map, path, o) => ribbon(bk(mat), map, path, Object.assign({}, o, { step: (o.step || 0.02) * Q }));
   const line = (map, path, closed, w = 0.0045, off = 0) => R('seam', map, path, { w, off, h: Q > 1.5 ? 0.0032 : 0.0012, profile: 'flat', closed });
   const mv = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), geo = (mat, g, m, mirror) => bk(mat).addGeometry(g, m, mirror);
   const at = (c, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)), rX = (a) => new THREE.Matrix4().makeRotationX(a);
   const box = (mat, c, s, mirror, rx = 0, ry = 0, rz = 0) => geo(mat, new THREE.BoxGeometry(...s), at(c, rx, ry, rz), mirror), boxM = (mat, s, m, mirror) => geo(mat, new THREE.BoxGeometry(...s), m, mirror);
   const cyl = (mat, r0, r1, l, m, mirror, n = 20) => geo(mat, new THREE.CylinderGeometry(r0, r1, l, n), m, mirror);
   const SB = (m, c, h, o) => softBox(bk(m), c, h, Object.assign({ nu: Math.round(34 / Math.sqrt(Q)), nv: Math.round(18 / Math.sqrt(Q)), mirror: true }, o));
   const inv = (map, x, z, u, s) => { for (let i = 0; i < 50; i++) { const e = 1e-4, p = map(u, s), a = map(u + e, s), b = map(u, s + e), a1 = (a[0] - p[0]) / e, a2 = (a[2] - p[2]) / e, b1 = (b[0] - p[0]) / e, b2 = (b[2] - p[2]) / e, dx = x - p[0], dz = z - p[2], D = a1 * b2 - b1 * a2; let du = (dx * b2 - b1 * dz) / D, ds = (a1 * dz - dx * a2) / D; const L = Math.hypot(du, ds); if (L > 0.03) { du *= 0.03 / L; ds *= 0.03 / L; } u += du; s += ds; } return [u, s]; };
   // flat facets between two rails, turned away from a point inside
   const fold = (mat, a, b, c, mirror = true) => { for (let i = 0; i < a.length - 1; i++) { const q = [a[i], a[i + 1], b[i + 1], b[i]]; let n = V.cross(V.sub(q[1], q[0]), V.sub(q[3], q[0])); if (Math.hypot(...n) < 1e-9) n = V.cross(V.sub(q[2], q[1]), V.sub(q[3], q[1])); n = V.unit(n); const g = [0, 1, 2].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4 - c[k]); let ix = [0, 1, 2, 0, 2, 3]; if (V.dot(n, g) < 0) { n = n.map(v => -v); ix = [0, 2, 1, 0, 3, 2]; } bk(mat).add(q, [n, n, n, n], ix, mirror); } };
   const tube = (mat, pts, r, mirror, bend = 0.09) => { const v = pts.map(p => new THREE.Vector3(...p)), path = new THREE.CurvePath(); let a = v[0]; for (let i = 1; i < v.length - 1; i++) { const d0 = v[i].clone().sub(v[i - 1]), d1 = v[i + 1].clone().sub(v[i]), k = Math.min(bend, d0.length() * 0.45, d1.length() * 0.45), p = v[i].clone().addScaledVector(d0.normalize(), -k), q = v[i].clone().addScaledVector(d1.normalize(), k); path.add(new THREE.LineCurve3(a, p)); path.add(new THREE.QuadraticBezierCurve3(p, v[i], q)); a = q; } path.add(new THREE.LineCurve3(a, v[v.length - 1])); geo(mat, new THREE.TubeGeometry(path, pts.length < 3 ? 2 : Math.max(4, Math.round(path.getLength() / 0.035 / Math.sqrt(Q))), r, Math.max(7, Math.round(13 / Math.sqrt(Q)))), null, mirror); for (const e of [pts[0], pts[pts.length - 1]]) if (!mirror || Math.abs(e[0]) > 1e-3) geo(mat, new THREE.SphereGeometry(r * 0.99, 8, 5), mv(...e), mirror); };
   const bolt = (c, rx = 0, ry = 0, mirror = true, r = 0.009) => cyl('bolt', r, r, 0.010, at(c, rx, ry).multiply(rX(Math.PI / 2)), mirror, 6);
   // rounded pipe of changing section: stations [x, y, z, width, depth]; width runs across the car
   const duct = (mat, st, mirror = false, n = 14, e = 0.6) => { const pos = [], nor = [], idx = [], sp = (v) => Math.sign(v) * Math.pow(Math.abs(v), e), pts = []; for (let i = 0; i < st.length - 1; i++) for (let k = 0; k < 4; k++) { const f = k / 4, g = (j) => { const a = st[Math.max(0, i - 1)][j], b = st[i][j], c = st[i + 1][j], d = st[Math.min(st.length - 1, i + 2)][j]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); }; pts.push([0, 1, 2, 3, 4].map(g)); } pts.push(st[st.length - 1]);
     const N = pts.length; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], T = V.unit(V.sub(b, a)); let X = V.unit(V.mad([1, 0, 0], T, -T[0])); const Y = V.cross(T, X); for (let k = 0; k < n; k++) { const an = k / n * 6.2831853, c = sp(Math.cos(an)) * p[3] / 2, s = sp(Math.sin(an)) * p[4] / 2; pos.push([0, 1, 2].map(j => p[j] + X[j] * c + Y[j] * s)); nor.push(V.unit([0, 1, 2].map(j => X[j] * Math.cos(an) / p[3] + Y[j] * Math.sin(an) / p[4]))); } });
     for (let i = 0; i < N - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n, c = b + n, d = a + n; idx.push(a, b, c, a, c, d); } const cap = (i, s) => { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], T = V.unit(V.sub(b, a)).map(v => v * s), o = pos.length; for (let k = 0; k < n; k++) { pos.push(pos[i * n + k]); nor.push(T); } for (let k = 1; k < n - 1; k++) s > 0 ? idx.push(o, o + k, o + k + 1) : idx.push(o, o + k + 1, o + k); }; cap(0, -1); cap(N - 1, 1); bk(mat).add(pos, nor, idx, mirror); };
   // round driving lamp: finned can, bezel, cells behind a glowing ring
   const lamp = (c, r, ry = 0, mirror = false, rx = 0, k = 'lamp') => { const m = (d) => at(c, rx, ry).multiply(mv(0, 0, d)), rot = rX(Math.PI / 2); cyl('trim2', r, r * 0.62, r * 0.95, m(-r * 0.50).multiply(rot), mirror, 22); geo('gloss', new THREE.TorusGeometry(r * 0.97, r * 0.075, 7, 26), m(0), mirror); geo(k + 'Dim', new THREE.CircleGeometry(r * 0.93, 24), m(0.001), mirror); geo(k + 'Lit', new THREE.TorusGeometry(r * 0.80, r * 0.060, 5, 26), m(0.003), mirror); boxM(k + 'Lit', [r * 1.42, r * 0.085, 0.004], m(0.006), mirror);
     for (const [n, d] of [[1, 0], [6, 0.34], [10, 0.60]]) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.2832; geo('lampCell', new THREE.TorusGeometry(r * 0.115, r * 0.028, 4, 6), m(0.004).multiply(mv(Math.cos(a) * d * r, Math.sin(a) * d * r, 0)), mirror); } };
   // square four-cell work lamp
   const cube = (c, s, ry = 0, mirror = false, rx = 0, k = 'lamp') => { const m = (x, y, z) => at(c, rx, ry).multiply(mv(x, y, z)); boxM('trim2', [s, s, s * 0.55], m(0, 0, -s * 0.28), mirror); for (const i of [-1, 1]) for (const j of [-1, 1]) { boxM(k + 'Dim', [s * 0.40, s * 0.40, 0.006], m(i * s * 0.225, j * s * 0.225, 0.003), mirror); geo(k + 'Lit', new THREE.TorusGeometry(s * 0.13, s * 0.035, 5, 10), m(i * s * 0.225, j * s * 0.225, 0.007), mirror); } };
   // light bar: reflector cells in a slim case
   const bar = (c, w, h, ry = 0, mirror = false, rx = 0, k = 'lamp') => { const m = (x, y, z) => at(c, rx, ry).multiply(mv(x, y, z)), n = Math.round(w / (h * 0.62)); boxM('trim2', [w, h, h * 0.9], m(0, 0, -h * 0.45), mirror); boxM('dark', [w - h * 0.24, h * 0.76, 0.003], m(0, 0, 0.001), mirror); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w - h * 0.24) / n; boxM(k + 'Dim', [(w - h * 0.24) / n * 0.86, h * 0.62, 0.004], m(x, 0, 0.004), mirror); geo(k + 'Lit', new THREE.CircleGeometry(h * 0.17, 8), m(x, 0, 0.0065), mirror); } };
   const shackle = (c, r = 0.040, back = 1, mirror = true, k = 'hook') => { const t = new THREE.TorusGeometry(r, r * 0.34, 7, 15, Math.PI * 1.3); t.rotateZ(-Math.PI * 0.65 - Math.PI / 2); geo(k, t, at(c, 0.12 * back, 0.35), mirror); cyl(k, r * 0.30, r * 0.30, r * 2.5, at([c[0], c[1] + r * 0.72, c[2]], 0, 0.35).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)), mirror, 9); };
   const clipC = (a, b, poly) => { let t0 = 0, t1 = 1; const s = area2(poly) > 0 ? 1 : -1; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], nx = -(q[1] - p[1]) * s, ny = (q[0] - p[0]) * s, da = (a[0] - p[0]) * nx + (a[1] - p[1]) * ny, db = (b[0] - p[0]) * nx + (b[1] - p[1]) * ny; if (da < 0 && db < 0) return null; if (da < 0) t0 = Math.max(t0, da / (da - db)); else if (db < 0) t1 = Math.min(t1, da / (da - db)); } return t1 > t0 ? [[lerp(a[0], b[0], t0), lerp(a[1], b[1], t0)], [lerp(a[0], b[0], t1), lerp(a[1], b[1], t1)]] : null; };
   // honeycomb over a convex half opening
   const comb = (mat, map, poly, px, py, yRow, o) => { const hf = px * 0.36, xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), k1 = Math.ceil(Math.max(...xs) / px) + 1; for (let k = 0; k <= k1; k++) for (let r = -14; r <= 14; r++) { const x = k * px, y = yRow + (r + (k & 1 ? 0.5 : 0)) * py; if (y < Math.min(...ys) - py || y > Math.max(...ys) + py) continue; for (const [a, b] of [[[k === 0 ? 0 : x - hf, y], [x + hf, y]], [[x + hf, y], [x + px - hf, y + py / 2]], [[x + hf, y], [x + px - hf, y - py / 2]]]) { const c = clipC(a, b, poly); if (c && Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) > 0.004) R(mat, map, c, Object.assign({ step: 0.06 }, o)); } } };
   // round headlamp on any surface: bowl, bezel, running-light ring, projector and flutes
   const eye = (map, c, r, o = {}) => { const f = frame(map, c[0], c[1]), z = f.n, up = V.unit(V.mad([0, 1, 0], z, -z[1])), x = V.cross(up, z), M = new THREE.Matrix4().set(x[0], up[0], z[0], f.p[0], x[1], up[1], z[1], f.p[1], x[2], up[2], z[2], f.p[2], 0, 0, 0, 1), m = (d) => M.clone().multiply(mv(0, 0, (o.off || 0) + d));
     geo('trim2', new THREE.TorusGeometry(r * 1.03, r * 0.075, 7, 30), m(0.002), true); geo('lampBack', new THREE.CircleGeometry(r, 28), m(-0.004), true); geo('lampChr', new THREE.TorusGeometry(r * 0.93, r * 0.045, 5, 30), m(0.000), true); if (o.ring !== 0) geo('drl', new THREE.TorusGeometry(r * 0.80, r * 0.055, 6, 30), m(0.003), true);
     if (o.led) { boxM('drl', [r * 1.35, r * 0.12, 0.006], m(0.004), true); for (const s of [1, -1]) { const g = new THREE.RingGeometry(r * 0.20, r * 0.62, 18, 1, s > 0 ? 0.18 : Math.PI + 0.18, Math.PI - 0.36); geo('lampChr', g, m(0.001), true); geo('lens', new THREE.SphereGeometry(r * 0.20, 12, 7), m(-0.006).multiply(mv(0, s * r * 0.36, 0)), true); } } else { geo('lens', new THREE.SphereGeometry(r * 0.40, 18, 10), m(-0.014), true); geo('lampChr', new THREE.TorusGeometry(r * 0.42, r * 0.05, 5, 24), m(0.002), true); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; boxM('lampChr', [r * 0.26, r * 0.035, 0.004], m(0).multiply(new THREE.Matrix4().makeRotationZ(a)).multiply(mv(r * 0.61, 0, 0)), true); } } };
   const HC = (x) => sf.screen(x, 0)[2] + 0.03, bis = (f, a, b) => { for (let i = 0; i < 44; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return (a + b) / 2; };
   return { Q, sf, B, bk, P, R, line, geo, at, mv, rX, box, boxM, cyl, SB, inv, fold, tube, bolt, duct, lamp, cube, bar, shackle, comb, eye, bis, cowlZ: HC, half };
 }
 // where an offset line crosses itself round a tight corner, cut the loop off
 const uncross = (l) => { for (let i = 0; i < l.length - 3; i++) for (let j = l.length - 2; j > i + 1; j--) { const [a, b, c, d] = [l[i], l[i + 1], l[j], l[j + 1]], r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], D = r[0] * q[1] - r[1] * q[0]; if (Math.abs(D) < 1e-12) continue; const e = [c[0] - a[0], c[1] - a[1]], k = (e[0] * q[1] - e[1] * q[0]) / D, m = (e[0] * r[1] - e[1] * r[0]) / D; if (k >= 0 && k <= 1 && m >= 0 && m <= 1) return [...l.slice(0, i + 1), [a[0] + r[0] * k, a[1] + r[1] * k], ...l.slice(j + 1)]; } return l; };
 /* skins every car has: bonnet, wings, roof, glass in front, wheel wells, floor */
 // bonnet and wings meet along `shut` = [[u, s], ...] on the rolled wing; lip = front edge of the bonnet from the middle out
 function bonnet(t, o) {
   const { P, line, inv, bis, cowlZ, sf } = t, { wing, hoodMap } = sf, sh = curve(o.shut, 8), sAt = pwl(sh), behind = (p) => p[2] > cowlZ(p[0]), rowS = (u) => Math.max(sf.flat('wing', u), sAt(u) + 0.045), u0 = o.shut[0][0], u1 = o.shut[o.shut.length - 1][0];
   const uS = bis(u => behind(wing(u, sAt(u))), u0, u1), uE = bis(u => behind(wing(u, rowS(u))), 0.3, u1), shut = [...sh.filter(p => p[0] < uS), [uS, sAt(uS)]], row = Array.from({ length: 81 }, (_, i) => { const u = uE * (1 - i / 80); return [u, rowS(u)]; });
   P(o.mat, wing, [...half(o.lip), ...shut, ...row], null, { bevel: 0.006, skirt: 0.03, rows: o.round ? [0, 0.34, 0.67, 1, 1.5, 2.1, 2.8, 3.5].map(k => (u) => { const a = sf.S.wingTop(Math.abs(u)) - sf.S.wingR(u), b = sf.end('wing', Math.abs(u)); return a + (b - a) * k; }) : null });
   const inn = uncross(row.map(([u, s]) => { const p = wing(u, s - 0.006); return [p[0], p[2]]; })); inn[inn.length - 1][0] = 0; const xE = inn[0][0], cowlIn = Array.from({ length: 12 }, (_, i) => [xE * i / 12, cowlZ(xE * i / 12)]);
   const hole = o.hole || null; P(o.mat, hoodMap, [...cowlIn, ...inn, ...(hole ? rev(hole) : [])], null, { bevel: 0, skirt: (p) => p[1] > cowlIn[0][1] + 0.05 ? 0.004 : 0.02, step: 0.024, cols: o.cols });
   line(wing, shut, false, 0.0055); return { shut, uS, sS: sAt(uS), sAt };
 }
 // foot of the wing along the cowl, out to the front edge of the door: points (x, z)
 const footOf = (t, start, pts) => { const o = []; let g = start; for (const [x, z] of pts) o.push(g = t.inv(t.sf.wing, x, z, g[0], g[1])); return o; };
 // edge of the windscreen on the side of the car, bottom to top, as (u, s)
 const pillarOf = (sf, gap = 0.004, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, C = sf.C; return sf.sideS(lerp(C.eb[1], C.et[1], k) - gap, lerp(C.eb[0], C.et[0], k)); });
 // where the rolled roof edge hands over to the roof sheet, from u0 to u1
 const rowOf = (sf, u0, u1, n = 70) => Array.from({ length: n + 1 }, (_, i) => { const u = lerp(u0, u1, i / n); return [u, sf.flat('top', u)]; });
 function roofSheet(t, mat, row, o = {}) { const { P, sf } = t; let inn = row.map(([u, s]) => { const p = sf.top(u, s - 0.006); return [p[0], p[2]]; }); inn = uncross(inn); if (o.rear !== 0) inn[inn.length - 1][0] = 0; const hd = []; for (let i = 0; i < 10; i++) { const x = inn[0][0] * i / 10; hd.push([x, Math.min(sf.screen(x, 1)[2] - 0.004, 9)]); } const z1 = inn[0][1]; hd.push([inn[0][0], z1]); P(mat, sf.roofMap, [...hd, ...inn.slice(1), ...(o.tail || [])], null, { bevel: 0, skirt: 0.004, step: 0.034 }); }
 function windscreen(t, o = {}) {
   const { P, R, sf } = t, { screen, wT } = sf, H = (f, t0, t1, k = 10) => { const l = [[0, t0]]; for (let i = 0; i <= k; i++) { const v = lerp(t0, t1, i / k); l.push([f(v), v]); } l.push([0, t1]); return l; }, e = o.edge || 0.04, iq = H((v) => wT(v) - e, o.b || 0.07, o.t || 0.94), inn = half(iq.map((p, i) => [p[0], p[1], i === 1 || i === iq.length - 2 ? 0.03 : 0]));
   P('gloss', screen, [...H((v) => wT(v) - 0.002, -0.03, 1.0), ...rev(inn)], null, { off: 0.001, bevel: 0.002, skirt: 0.006, step: 0.035 }); P('glassF', screen, inn, null, { bevel: 0, skirt: 0, step: 0.06 });
   const xw = o.cowlX || wT(0) - 0.01, cowl = (x, v) => { const s0 = screen(x, 0.01), zc = t.cowlZ(x); return [x, lerp(s0[1] - 0.004, sf.hood(x, zc) - 0.014, v), lerp(s0[2] - 0.002, zc + 0.012, v)]; }; cowl.flip = true; P('trim', cowl, rect(0, 0, xw, 1), null, { bevel: 0, skirt: 0, step: 0.07 });
   P('well', (x, v) => { const z = t.cowlZ(x) + 0.012; return [x, lerp(0.75, sf.hood(x, z) - 0.010, v), z]; }, rect(0, 0, xw * 0.94, 1), null, { bevel: 0, skirt: 0, step: 0.08 });
   // brow between the glass and the roof
   { const w1 = wT(1) - 0.004, m = (x, v) => { const s1 = screen(x, 1), z = s1[2] - 0.010, y1 = lerp(sf.roof(x, z), s1[1] + 0.012, smooth(0.80, 1, x / w1)), k = v * Math.PI / 2; return [x, lerp(s1[1] - 0.004, y1, Math.sin(k)), s1[2] + 0.006 - 0.022 * (1 - Math.cos(k))]; }; P(o.head || 'roofBlk', m, [[0, 0], [w1 * 0.5, 0], [w1, 0], [w1, 1], [w1 * 0.5, 1], [0, 1]], null, { bevel: 0, skirt: 0, step: 0.05 }); }
   { const e = screen(wT(1) - 0.012, 1); t.SB(o.head || 'roofBlk', [e[0], e[1] + 0.004, e[2] - 0.014], [0.020, 0.016, 0.026], { e: 0.6, nu: 12, nv: 8 }); }
   P('dark', screen, rpoly([[0, 0.97, 0], [0.10, 0.97, 0.02], [0.08, 0.86, 0.03], [0, 0.86, 0]]), null, { off: -0.02, bevel: 0.01, skirt: 0.04, step: 0.05 });
 }
 // one window: rubber round it, black frame, tinted pane
 function pane(t, map, l, o = {}) { const { P, R } = t; P('gloss', map, inset(l, o.k || 0.002), [inset(l, o.w || 0.016)], { off: -0.006, bevel: 0.002, skirt: 0.006, step: 0.02 }); P(o.mat || 'glass', map, inset(l, (o.w || 0.016) - 0.004), null, { off: -0.010, bevel: 0, skirt: 0, step: o.step || 0.026 }); R('trim2', map, l, { w: 0.010, h: 0.005, off: -0.002, closed: true }); }
 const onSide = (sf, l) => rpoly(l.map(([z, y, r]) => [sf.zToU(z), y, r || 0.02]));
 function underside(t, o) {
   const { geo, box, P } = t, { axles, r, x0, x1, y } = o; for (const [i, z] of axles.entries()) { const cut = i === 0 && o.cutF || i === 1 && o.cutR, c = new THREE.CylinderGeometry(r, r, x1 - x0, 28, 1, true, i === 0 && cut ? Math.PI * 0.10 : -Math.PI * 0.06, Math.PI * (cut ? 0.96 : 1.12)); c.rotateZ(Math.PI / 2); geo('well', c, new THREE.Matrix4().setPosition((x0 + x1) / 2, y, z), true); box('well', [x0 - 0.01, y + 0.28, z], [0.02, 0.62, r * 1.7], true); }
   const [zf, zr] = axles; box('dark', [0, o.fl, (zf + zr) / 2], [x1 * 1.86, 0.06, zf - zr - r * 1.7], false); box('dark', [0, y + 0.10, zf + 0.02], [x0 * 1.7, 0.36, r * 2.1], false); box('dark', [0, y + 0.18, zr - 0.05], [x0 * 1.7, 0.34, r * 2.3], false); box('dark', [x0 * 0.86, o.fl - 0.07, o.rail ? (o.rail[0] + o.rail[1]) / 2 : 0], [0.08, 0.12, o.rail ? o.rail[0] - o.rail[1] : 3], true);
 }
 // moulded wheel-arch flare: rounds over the opening
 function flare(t, mat, map, outer, inner, off, o = {}) { t.P(mat, map, [...outer, ...rev(inner)], null, { off, bevel: o.bevel === undefined ? 0.014 : o.bevel, skirt: off + (o.deep || 0.012), step: o.step || 0.022 }); if (o.bolts) { const k = o.bolts, n = outer.length; outer.forEach((p, i) => { if (i % 3 !== 1) return; const q = inner[Math.min(inner.length - 1, Math.round(i / n * inner.length))], f = frame(map, lerp(p[0], q[0], 0.22), lerp(p[1], q[1], 0.22)); t.geo('bolt', new THREE.SphereGeometry(k, 7, 5), new THREE.Matrix4().setPosition(...V.mad(f.p, f.n, off + 0.001)), true); }); } }
 const handle = (t, z, y, o = {}) => { const { P, sf, bk } = t, u = sf.zToU(z), f = frame(sf.body, u, y), w = o.w || 0.085, h = o.h || 0.027; if (LIN) return; P(o.dish || 'trim2', sf.body, rect(u - w, y - h, u + w, y + h, h * 0.9), null, { off: 0.002, bevel: 0.001, skirt: 0.004, step: 0.02 }); softBox(bk(o.mat || 'hand'), V.mad(f.p, f.n, 0.022), [0.012, h * 0.62, w * 0.98], { e: 0.5, nu: 20, nv: 10, mirror: true }); };
 function mirrorOf(t, o) { const [x, y, z] = o.c, [a, b, c] = o.h, k = o.rake || 0.25, g = (o.e || 0.42) > 0.5 ? 0.76 : 0.89; t.SB(o.mat || 'mcap', [x, y, z], [a, b, c], { e: o.e || 0.42, shape: (p, q, r) => [p, q, r - k * p] }); t.SB(o.armMat || 'gloss', o.arm, o.armH, { e: 0.5, shape: (p, q, r) => [p, q + p * (o.armUp || 0), r] }); const M = (p, q) => [x - p, y + q, z - c * 0.94 + k * p]; t.P('satinBlk', M, rect(-a * g, -b * g, a * g * 0.96, b * g, 0.03 + 0.04 * (g < 0.8)), null, { bevel: 0.004, skirt: 0.02, step: 0.05 }); t.P('mirror', (p, q) => { const m = M(p, q); m[2] -= 0.005; return m; }, rect(-a * g * 0.90, -b * g * 0.88, a * g * 0.86, b * g * 0.88, 0.025 + 0.035 * (g < 0.8)), null, { bevel: 0.002, skirt: 0, step: 0.05 }); }
 /* ---------- wheels: tyre r, w; rim radius rr; style of the disc ---------- */
 function wheelOf(Q, o) {
   const B = {}, bk = (k) => B[k] || (B[k] = new Bucket()), { r, w, rr, style } = o, hw = w / 2, seg = Math.round(80 / Math.sqrt(Q));
   const lathe = (mat, pts, s = seg) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s); g.rotateZ(-Math.PI / 2); g.computeVertexNormals(); bk(mat).addGeometry(g); };
   const blk = (bw, h, l, x, a, sk, tilt, dr = 0) => { const g = new THREE.BoxGeometry(bw, h, l); g.rotateY(sk); g.rotateZ(tilt); g.translate(x, r - h / 2 - Math.abs(Math.sin(tilt)) * 0.012 - dr, 0); g.rotateX(a); bk('rubber').addGeometry(g); }, H = r - rr;
   const mud = o.mud, d0 = mud ? 0.017 : 0.010, side = [[rr + 0.006, hw * 0.64], [rr + H * 0.12, hw * 0.82], [rr + H * 0.32, hw * 0.94], [rr + H * 0.55, hw], [rr + H * 0.78, hw * 0.985], [r - 0.030, hw * 0.90]], prof = [...side, [r - d0 - 0.006, hw * 0.80], [r - d0, hw * 0.55], [r - d0 + 0.002, hw * 0.25]];
   lathe('groove', [...prof.map(p => [p[0], -p[1]]), ...rev(prof)]); lathe('rubber', rev(side.slice(0, 6)).map(p => [p[0] + 0.0004, p[1] + 0.0015])); lathe('rubber', side.slice(0, 6).map(p => [p[0] + 0.0004, -p[1] - 0.0015]));
   R2: { const n = mud ? Math.round(r * 54) : Math.round(r * 74), d = Math.PI / n, k = hw / 0.2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; for (const s of [-1, 1]) { const q = s > 0 ? d : 0, p = r * 2 * d; if (mud) { blk(0.080 * k, 0.018, p * 0.47, s * 0.036 * k, a + q, s * 0.62, 0); blk(0.034 * k, 0.018, p * 0.43, s * 0.082 * k, a + q + d * 0.62, -s * 0.30, -s * 0.03); blk(0.060 * k, 0.020, p * 0.55, s * 0.114 * k, a + q + d * 1.45, -s * 0.42, -s * 0.07, 0.002); blk(0.046 * k, 0.024, p * (i & 1 ? 0.74 : 0.62), s * 0.166 * k, a + q + d * 0.9, 0, -s * 0.30, 0.004); blk(0.012, 0.044, p * (i & 1 ? 0.62 : 0.50), s * 0.191 * k, a + q + d * 0.9, 0, -s * 0.10, 0.020); } else { blk(0.056 * k, 0.012, p * 0.62, s * 0.034 * k, a + q, s * 0.40, 0); blk(0.050 * k, 0.012, p * 0.74, s * 0.098 * k, a + q + d, -s * 0.22, -s * 0.04); blk(0.054 * k, 0.014, p * 0.80, s * 0.160 * k, a + q + d * 0.6, 0, -s * 0.24, 0.002); } } } }
   const L = o.lip === undefined ? hw * 0.80 : o.lip, D = o.dish === undefined ? 0.02 : o.dish; // face of the rim, depth of the disc
   lathe('alloyDk', [[rr - 0.004, L * 0.96], [rr - 0.012, L * 0.6], [rr - 0.022, 0], [rr - 0.020, -L]]); lathe('dark', [[rr - 0.012, -L * 0.7], [rr * 0.6, -0.04], [0.02, -0.04]]);
   if (o.ring) { lathe('ring', [[rr + 0.014, L * 0.90], [rr + 0.012, L * 1.06], [rr + 0.002, L * 1.12], [rr - 0.030, L * 1.12], [rr - 0.040, L * 1.05], [rr - 0.042, L * 0.90]]); const n = o.bolts || 18; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, g = new THREE.CylinderGeometry(0.0058, 0.0058, 0.010, 6); g.rotateZ(-Math.PI / 2); g.translate(L * 1.12 + 0.002, Math.cos(a) * (rr - 0.014), Math.sin(a) * (rr - 0.014)); bk('bolt').addGeometry(g); } }
   else lathe(o.lipMat || 'alloy', [[rr + 0.010, L * 0.86], [rr + 0.010, L * 1.00], [rr + 0.002, L * 1.05], [rr - 0.012, L * 1.02], [rr - 0.018, L * 0.86], [rr - 0.022, L * 0.5]]);
   lathe('disc', [[rr * 0.80, -0.012], [rr * 0.80, 0.0], [rr * 0.30, 0.0]]); { const c = new THREE.BoxGeometry(0.05, rr * 0.75, 0.06); c.translate(0.004, 0, -rr * 0.68); bk('caliper').addGeometry(c); }
   const pt = (q, a) => [Math.cos(a) * q, Math.sin(a) * q], yF = (q) => lerp(L - D, L * 0.94, Math.pow(clamp01((q - rr * 0.28) / (rr * 0.66)), 1.6));
   const beam = (mat, p0, p1, w0, w1, dp = 0.034, dx = 0) => { const dir = [p1[0] - p0[0], p1[1] - p0[1]], l = Math.hypot(...dir), nn = [-dir[1] / l, dir[0] / l], pos = [], idx = [], K = 4; for (let i = 0; i <= K; i++) { const t = i / K, c = [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t)], ww = lerp(w0, w1, t), x = yF(Math.hypot(...c)) + dx; [[-1, -dp], [-1, -0.007], [-0.62, 0], [0.62, 0], [1, -0.007], [1, -dp]].forEach(([k, e]) => pos.push([x + e, c[0] + nn[0] * ww * k, c[1] + nn[1] * ww * k])); }
     for (let i = 0; i < K; i++) for (let k = 0; k < 5; k++) { const a = i * 6 + k; idx.push(a, a + 1, a + 7, a, a + 7, a + 6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); g.setIndex(idx); const f = g.toNonIndexed(); f.computeVertexNormals(); let sx = 0; const N = f.attributes.normal; for (let i = 0; i < N.count; i++) sx += N.getX(i); if (sx < 0) { const A = f.attributes.position.array; for (let i = 0; i < A.length; i += 9) for (let k = 0; k < 3; k++) { const t = A[i + 3 + k]; A[i + 3 + k] = A[i + 6 + k]; A[i + 6 + k] = t; } f.computeVertexNormals(); } bk(mat).addGeometry(f); };
   const n = o.n || 6, out = rr * 0.945;
   if (style === 'steel') { // pressed disc with a ring of round or long windows
     const x = L - D; lathe('alloy', [[out, x - 0.010], [rr * 0.86, x + 0.004], [rr * 0.80, x + 0.010]]); lathe('alloy', [[rr * 0.50, x + 0.014], [rr * 0.42, x + 0.022], [rr * 0.34, x + 0.018], [rr * 0.30, x + 0.002], [rr * 0.27, x]]); const m = o.windows || 8; for (let i = 0; i < m; i++) { const a = (i + 0.5) / m * 6.2832; beam('alloy', pt(rr * 0.48, a), pt(rr * 0.82, a), rr * 0.50 * Math.PI / m * 0.62, rr * 0.82 * Math.PI / m * 0.62, 0.02, x + 0.012 - yF(rr * 0.65)); }
   } else if (style === 'split') for (let k = 0; k < n; k++) { const a = k * 6.2832 / n + 0.26, s0 = 0.85 / n; for (const s of [-1, 1]) { beam('alloy', pt(rr * 0.20, a + s * s0), pt(rr * 0.54, a + s * s0), rr * 0.055, rr * 0.050); beam('alloy', pt(rr * 0.52, a + s * s0), pt(out, a + s * s0 * 0.62), rr * 0.044, rr * 0.040); beam('alloy', pt(rr * 0.52, a + s * s0), pt(out, a + s * s0 * 2.4), rr * 0.044, rr * 0.048); } }
   else if (style === 'spoke') for (let k = 0; k < n; k++) { const a = k * 6.2832 / n; beam('alloy', pt(rr * 0.22, a), pt(out, a), rr * (o.s0 || 0.12), rr * (o.s1 || 0.16)); if (o.face) { beam(o.face, pt(rr * 0.34, a), pt(out * 0.99, a), rr * (o.s0 || 0.12) * 0.55, rr * (o.s1 || 0.16) * 0.72, 0.008, 0.0025); } }
   else if (style === 'y') for (let k = 0; k < n; k++) { const a = k * 6.2832 / n, g = 3.1416 / n; beam('alloy', pt(rr * 0.22, a), pt(rr * 0.60, a), rr * 0.085, rr * 0.075); for (const s of [-1, 1]) { beam('alloy', pt(rr * 0.57, a), pt(out, a + s * g * 0.62), rr * 0.065, rr * 0.070); if (o.face) beam(o.face, pt(rr * 0.60, a + s * 0.02), pt(out * 0.99, a + s * g * 0.62), rr * 0.040, rr * 0.050, 0.008, 0.0025); } if (o.face) beam(o.face, pt(rr * 0.32, a), pt(rr * 0.60, a), rr * 0.050, rr * 0.050, 0.008, 0.0025); }
   lathe('alloy', rev([[0, 0.018], [rr * 0.13, 0.018], [rr * 0.155, 0.012], [rr * 0.17, 0], [rr * 0.27, -0.004], [rr * 0.31, -0.012], [rr * 0.32, -0.05]].map(p => [p[0], p[1] + L - D])), 32); for (let i = 0; i < (o.lugs || 5); i++) { const a = i * 6.2832 / (o.lugs || 5), g = new THREE.CylinderGeometry(0.0085, 0.0095, 0.022, 6); g.rotateZ(-Math.PI / 2); g.translate(L - D + 0.006, Math.cos(a) * rr * 0.225, Math.sin(a) * rr * 0.225); bk('chrome').addGeometry(g); }
   return B;
 }
 // small round lamp sunk in a bumper, drawn into a group
 function eyeOf(t, g, map, c, r) { const f = frame(map, c[0], c[1]), q = Math.atan2(f.n[0], f.n[2]), m = (d) => t.at(V.mad(f.p, f.n, d), 0, q); t.geo(g + 'gloss', new THREE.TorusGeometry(r * 1.10, r * 0.13, 7, 24), m(-0.004), true); t.geo(g + 'lampBack', new THREE.CircleGeometry(r * 1.08, 22), m(-0.018), true); t.geo(g + 'fog', new THREE.SphereGeometry(r * 0.92, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2), m(-0.022).multiply(t.rX(Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(1, 0.4, 1)), true); }
 // ---------- Mesh helpers ----------
 const V = {
   sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
   mad: (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
   dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
   cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
   unit: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
 };
 // Collects triangles for one material; can add the mirrored (right-hand) copy at the same time
 class Bucket {
   constructor() { this.p = []; this.n = []; this.e = []; this.i = []; }
   add(pos, nor, idx, mirror, rim = 0) { // the first `rim` points lie on the outline
     for (const m of mirror ? [1, -1] : [1]) {
       const o = this.p.length / 3;
       for (let k = 0; k < pos.length; k++) {
         this.p.push(pos[k][0] * m, pos[k][1], pos[k][2]);
         this.n.push(nor[k][0] * m, nor[k][1], nor[k][2]);
         this.e.push(k < rim ? 1 : 0);
       }
       for (let k = 0; k < idx.length; k += 3) {
         if (m > 0) this.i.push(o + idx[k], o + idx[k + 1], o + idx[k + 2]);
         else this.i.push(o + idx[k], o + idx[k + 2], o + idx[k + 1]);
       }
     }
   }
   addGeometry(g, mat4, mirror) {
     if (mat4) g.applyMatrix4(mat4);
     const P = g.attributes.position, N = g.attributes.normal, pos = [], nor = [];
     for (let k = 0; k < P.count; k++) { pos.push([P.getX(k), P.getY(k), P.getZ(k)]); nor.push([N.getX(k), N.getY(k), N.getZ(k)]); }
     this.add(pos, nor, g.index ? Array.from(g.index.array) : pos.map((_, k) => k), mirror);
   }
 }
 // Position + frame of a surface map (a, b) -> [x, y, z]
 function frame(map, a, b) {
   const e = 1e-3, p = map(a, b), l = map(a - e, b), r = map(a + e, b), d = map(a, b - e), t = map(a, b + e);
   const pa = V.sub(r, l), pb = V.sub(t, d); let n = V.unit(V.cross(pa, pb)); if (map.flip) n = [-n[0], -n[1], -n[2]];
   return { p, n, pa: pa.map(v => v / (2 * e)), pb: pb.map(v => v / (2 * e)) };
 }
 // Polygon with rounded corners: [[x, y, radius], ...]
 function rpoly(pts, closed = true) {
   const out = [], n = pts.length;
   for (let i = 0; i < n; i++) {
     const c = pts[i], r = c[2] || 0;
     if (!r || (!closed && (i === 0 || i === n - 1))) { out.push([c[0], c[1]]); continue; }
     const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
     const la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]);
     const ua = [(a[0] - c[0]) / la, (a[1] - c[1]) / la], ub = [(b[0] - c[0]) / lb, (b[1] - c[1]) / lb];
     const half = Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2;
     const d = Math.min(r / Math.tan(half), la * 0.48, lb * 0.48);
     const p0 = [c[0] + ua[0] * d, c[1] + ua[1] * d], p2 = [c[0] + ub[0] * d, c[1] + ub[1] * d], w = Math.sin(half);
     const seg = Math.max(3, Math.min(14, Math.ceil(d / 0.006)));
     for (let k = 0; k <= seg; k++) { // rational quadratic = true circular arc
       const t = k / seg, A = (1 - t) * (1 - t), B2 = 2 * t * (1 - t) * w, C = t * t, s = A + B2 + C;
       out.push([(A * p0[0] + B2 * c[0] + C * p2[0]) / s, (A * p0[1] + B2 * c[1] + C * p2[1]) / s]);
     }
   }
   return out;
 }
 // Smooth curve through points (Catmull-Rom)
 function curve(pts, seg = 8) {
   const out = [], n = pts.length;
   for (let i = 0; i < n - 1; i++) {
     const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
     const d = (a, b) => Math.max(1e-6, Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1])));
     const d1 = d(p0, p1), d2 = d(p1, p2), d3 = d(p2, p3);
     const T = (k, s) => { // centripetal tangents
       if (s === 0) return i === 0 ? p2[k] - p1[k] : ((p1[k] - p0[k]) / d1 - (p2[k] - p0[k]) / (d1 + d2) + (p2[k] - p1[k]) / d2) * d2;
       return i === n - 2 ? p2[k] - p1[k] : ((p2[k] - p1[k]) / d2 - (p3[k] - p1[k]) / (d2 + d3) + (p3[k] - p2[k]) / d3) * d2;
     };
     for (let j = 0; j < seg; j++) {
       const t = j / seg, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2];
       out.push([0, 1].map(k => h[0] * p1[k] + h[1] * T(k, 0) + h[2] * p2[k] + h[3] * T(k, 1)));
     }
   }
   out.push([pts[n - 1][0], pts[n - 1][1]]);
   return out;
 }
 const area2 = (l) => { let s = 0; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; };
 function subdivide(l, step, closed = true) {
   const out = [], n = l.length;
   for (let i = 0; i < (closed ? n : n - 1); i++) {
     const a = l[i], b = l[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 1e-6) continue;
     const k = Math.max(1, Math.ceil(d / step)); for (let j = 0; j < k; j++) out.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]);
   }
   if (!closed) out.push(l[n - 1].slice(0, 2));
   return out;
 }
 function thin(l, min) { const out = []; for (const p of l) { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) >= min) out.push(p); } if (out.length > 3 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < min) out.pop(); return out; }
 function inset(l, d) { // shrink (d > 0) or grow (d < 0) a closed loop
   l = thin(l, 1e-4); const s = area2(l) > 0 ? 1 : -1, n = l.length;
   return l.map((p, i) => {
     const a = l[(i + n - 1) % n], b = l[(i + 1) % n];
     const u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
     const n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv]; let m = [n1[0] + n2[0], n1[1] + n2[1]]; const lm = Math.hypot(...m); m = [m[0] / lm, m[1] / lm];
     const k = d * s / Math.max(0.5, m[0] * n1[0] + m[1] * n1[1]);
     return [p[0] + m[0] * k, p[1] + m[1] * k];
   });
 }
 const inLoop = (l, x, y) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const a = l[i], b = l[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
 // Triangulated sheet that follows a surface map, with a rolled edge and a return flange
 function panel(bucket, map, outer, holes, o = {}) {
   const step = o.step || 0.018, off = o.off || 0, bevel = LIN ? 0 : o.bevel === undefined ? 0.004 : o.bevel, skirt = LIN ? 0 : o.skirt === undefined ? 0.012 : o.skirt, mirror = o.mirror !== false;
   const onAxis = (p) => mirror && (Math.abs(p[0]) < 1e-6 || Math.abs(p[0] - U_MAX) < 1e-6);
   const loops = [outer, ...(holes || [])].map((l, k) => { l = subdivide(thin(l, LIN ? 0.006 : Math.min(0.003, step * 0.25)), step * 0.85); return (area2(l) > 0) === (k === 0) ? l : l.reverse(); });
   const pts = [], cell = step, near = new Map(), key = (x, y) => Math.floor(x / cell) * 73856093 ^ Math.floor(y / cell) * 19349663;
   loops.forEach(l => l.forEach(p => { pts.push(p); const k = key(p[0], p[1]); if (!near.has(k)) near.set(k, []); near.get(k).push(p); }));
   const nb = pts.length, edges = []; loops.forEach(l => l.forEach((p, i) => edges.push([p, l[(i + 1) % l.length]])));
   let y0 = 1e9, y1 = -1e9; for (const p of loops[0]) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
   const dy = step * 0.866;
   // rows of points that follow a tight bend, so that the bend stays round on a coarse grid
   if ((o.rows || o.cols) && !LIN) { let u0 = 1e9, u1 = -1e9; for (const p of loops[0]) { u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); } const du = step * 0.7, put = (u, s) => { let inside = false; for (const l of loops) if (inLoop(l, u, s)) inside = !inside; if (!inside) return; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = near.get(key(u + i * cell, s + j * cell)); if (c) for (const q of c) if (!q.r && Math.hypot(q[0] - u, q[1] - s) < step * 0.30) return; } const p = [u, s]; p.r = 1; pts.push(p); const k = key(u, s); if (!near.has(k)) near.set(k, []); near.get(k).push(p); };
     for (const f of o.rows || []) for (let u = u0 + du * 0.5; u < u1; u += du) put(u, f(u)); for (const x of o.cols || []) for (let s = y0 + du * 0.5; s < y1; s += du) put(x, s); }
   for (let y = y0 + dy * 0.6, r = 0; y < y1; y += dy, r++) {
     const xs = []; for (const [a, b] of edges) if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
     xs.sort((a, b) => a - b);
     for (let k = 0; k + 1 < xs.length; k += 2) for (let x = (Math.floor(xs[k] / step) + (r & 1 ? 0.5 : 0)) * step; x < xs[k + 1]; x += step) {
       if (x <= xs[k]) continue; let ok = true;
       for (let i = -1; i <= 1 && ok; i++) for (let j = -1; j <= 1 && ok; j++) { const c = near.get(key(x + i * cell, y + j * cell)); if (c) for (const q of c) if (Math.hypot(q[0] - x, q[1] - y) < step * 0.55) { ok = false; break; } }
       if (ok) pts.push([x, y]);
     }
   }
   const D = Delaunator.from(pts).triangles, idx = [];
   for (let k = 0; k < D.length; k += 3) {
     const a = D[k], b = D[k + 1], c = D[k + 2];
     if (a < nb && b < nb && c < nb) { const cx = (pts[a][0] + pts[b][0] + pts[c][0]) / 3, cy = (pts[a][1] + pts[b][1] + pts[c][1]) / 3; let inside = false; for (const l of loops) if (inLoop(l, cx, cy)) inside = !inside; if (!inside) continue; }
     const ccw = (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[c][0] - pts[a][0]) * (pts[b][1] - pts[a][1]);
     if (Math.abs(ccw) < 1e-12) continue;
     if ((ccw > 0) !== !!map.flip) idx.push(a, b, c); else idx.push(a, c, b);
   }
   const fr = pts.map(p => frame(map, p[0], p[1])), pos = fr.map(f => V.mad(f.p, f.n, off)), nor = fr.map(f => f.n);
   // rolled rim
   let base = 0;
   if (bevel || skirt) for (const l of loops) {
     const n = l.length, K = RIM, rings = K + (skirt ? 2 : 1), start = pos.length;
     for (let i = 0; i < n; i++) {
       const p = l[i], a = l[(i + n - 1) % n], b = l[(i + 1) % n], ax = onAxis(p);
       const nrm = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], L = Math.hypot(x, y) || 1; return [y / L, -x / L]; };
       const n1 = nrm(a, p), n2 = nrm(p, b); let m = [n1[0] + n2[0], n1[1] + n2[1]]; if (ax) m[0] = 0;
       if (Math.hypot(...m) < 1e-6) m = n1; const f = fr[base + i], q = pos[base + i];
       let t = [0, 1, 2].map(k => f.pa[k] * m[0] + f.pb[k] * m[1]); t = V.unit(V.mad(t, f.n, -V.dot(t, f.n)));
       const r = typeof bevel === 'function' ? bevel(p) : bevel;
       for (let k = 0; k <= K; k++) {
         const an = k / K * Math.PI / 2, s = Math.sin(an), c = Math.cos(an);
         pos.push(V.mad(V.mad(q, t, r * s), f.n, -r * (1 - c))); nor.push(V.unit(V.mad([f.n[0] * c, f.n[1] * c, f.n[2] * c], t, s)));
       }
       if (skirt) { pos.push(V.mad(V.mad(q, t, r), f.n, -r - (typeof skirt === 'function' ? skirt(p) : skirt))); nor.push(t); }
     }
     for (let i = 0; i < n; i++) {
       const j = (i + 1) % n; if (onAxis(l[i]) && onAxis(l[j])) continue;
       for (let k = 0; k < rings - 1; k++) {
         const A = start + i * rings + k, B = A + 1, C = start + j * rings + k + 1, E = C - 1;
         if (map.flip) idx.push(A, C, B, A, E, C); else idx.push(A, B, C, A, C, E);
       }
     }
     base += n;
   }
   bucket.add(pos, nor, idx, mirror, nb);
 }
 // Moulding that follows a path on a surface map
 const PROFILE = {
   flat: [[-0.5, 1], [0.5, 1]],
   round: [[-0.5, -0.4], [-0.5, 0.35], [-0.38, 0.75], [-0.18, 0.96], [0, 1], [0.18, 0.96], [0.38, 0.75], [0.5, 0.35], [0.5, -0.4]],
   bar: [[-0.5, -1.4], [-0.5, 0.2], [-0.30, 1], [0.30, 1], [0.5, 0.2], [0.5, -1.4]],
   ridge: [[-0.5, -1.6], [-0.5, 0], [-0.5, 0], [0.08, 1], [0.08, 1], [0.5, 0], [0.5, 0], [0.5, -1.6]]
 };
 function ribbon(bucket, map, path, o) {
   const closed = !!o.closed, w = o.w, h = o.h, off = o.off || 0, prof = PROFILE[o.profile || 'round'], mirror = o.mirror !== false;
   let l = subdivide(closed ? thin(path, 5e-4) : path, o.step || 0.02, closed); const n = l.length, m = prof.length, pos = [], nor = [], idx = [];
   for (let i = 0; i < n; i++) {
     const p = l[i], a = closed ? l[(i + n - 1) % n] : l[Math.max(0, i - 1)], b = closed ? l[(i + 1) % n] : l[Math.min(n - 1, i + 1)];
     const dir = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], L = Math.hypot(x, y); return L ? [x / L, y / L] : null; };
     const d1 = dir(a, p) || dir(p, b), d2 = dir(p, b) || d1; let d = [d1[0] + d2[0], d1[1] + d2[1]]; const L = Math.hypot(...d) || 1; d = [d[0] / L, d[1] / L];
     if (mirror && (Math.abs(p[0]) < 1e-6 || Math.abs(p[0] - U_MAX) < 1e-6)) d = [Math.sign(d[0]) || 1, 0];
     const mit = 1 / Math.max(0.6, d[0] * d1[0] + d[1] * d1[1]), f = frame(map, p[0], p[1]);
     let t = [0, 1, 2].map(k => f.pa[k] * d[1] - f.pb[k] * d[0]); t = V.unit(V.mad(t, f.n, -V.dot(t, f.n)));
     const ww = typeof w === 'function' ? w(i / (n - 1)) : w;
     for (let k = 0; k < m; k++) {
       const q = prof[k]; pos.push(V.mad(V.mad(f.p, t, q[0] * ww * mit), f.n, off + q[1] * h));
       const u = prof[Math.max(0, k - 1)], v = prof[Math.min(m - 1, k + 1)];
       let tx, ty; if (o.profile === 'ridge') { const s = k >> 1; tx = (prof[s * 2 + 1][0] - prof[s * 2][0]) * ww; ty = (prof[s * 2 + 1][1] - prof[s * 2][1]) * h; } else { tx = (v[0] - u[0]) * ww; ty = (v[1] - u[1]) * h; }
       const tl = Math.hypot(tx, ty) || 1; nor.push(V.unit(V.mad([f.n[0] * tx / tl, f.n[1] * tx / tl, f.n[2] * tx / tl], t, -ty / tl)));
     }
   }
   for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < m - 1; k++) {
     if (o.profile === 'ridge' && (k & 1)) continue;
     const A = i * m + k, B = A + 1, C = ((i + 1) % n) * m + k + 1, E = C - 1;
     if (map.flip) idx.push(A, C, B, A, E, C); else idx.push(A, B, C, A, C, E);
   }
   bucket.add(pos, nor, idx, mirror);
 }
 // Regular grid over any map, normals by finite differences
 function sheet(bucket, map, nu, nv, o = {}) {
   const pos = [], nor = [], idx = [], u0 = o.u0 || 0, u1 = o.u1 === undefined ? 1 : o.u1, v0 = o.v0 || 0, v1 = o.v1 === undefined ? 1 : o.v1;
   for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const f = frame(map, lerp(u0, u1, i / nu), lerp(v0, v1, j / nv)); pos.push(f.p); nor.push(f.n); }
   for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = b + nu + 1, d = a + nu + 1; if (map.flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); }
   bucket.add(pos, nor, idx, o.mirror !== false);
 }
 // Soft-edged block (superellipsoid): centre, half sizes, squareness 0..1, optional tilt about X
 function softBox(bucket, c, h, o = {}) {
   const e = o.e || 0.35, sp = (v) => Math.sign(v) * Math.pow(Math.abs(v), e), T = o.tilt || 0, ct = Math.cos(T), st = Math.sin(T);
   const nu = o.nu || 24, nv = o.nv || 14, pos = [], nor = [], idx = [], ip = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 - e);
   for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
     const a = i / nu * Math.PI * 2, b = (j / nv - 0.5) * Math.PI, cb = Math.cos(b), sb = Math.sin(b), ca = Math.cos(a), sa = Math.sin(a);
     let x = h[0] * sp(cb) * sp(ca), y = h[1] * sp(sb), z = h[2] * sp(cb) * sp(sa);
     let n = V.unit([ip(cb) * ip(ca) / h[0], ip(sb) / h[1], ip(cb) * ip(sa) / h[2]]);
     if (o.shape) [x, y, z] = o.shape(x, y, z);
     pos.push([c[0] + x, c[1] + y * ct - z * st, c[2] + y * st + z * ct]); nor.push([n[0], n[1] * ct - n[2] * st, n[1] * st + n[2] * ct]);
   }
   for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, q = d + 1; idx.push(a, q, b, a, d, q); }
   bucket.add(pos, nor, idx, !!o.mirror);
 }
 const CAR={};
 // ================= Outfits: steel, racks, lamps =================
 /* folded steel shell. cols: face line [x, z] from the middle out; top/bot: [x, y] at the same x; sg 1 front, -1 rear; ch: chamfers up and down */
 function shell(t, mat, o) {
   const { fold } = t, sg = o.sg || 1, zf = pwl(o.cols), F = (x, y) => [x, y, sg * zf(x)]; if (sg < 0) F.flip = true; const c0 = o.cols[0][1], mvp = (l, y, z, x = 0) => l.map((p, i) => [Math.max(0, p[0] - (i ? x : 0)), p[1] + y, p[2] - sg * z]), T = o.top.map(p => F(...p)), Bt = o.bot.map(p => F(...p)), [cu, cd] = o.ch || [[0.028, 0.040], [-0.042, 0.055]], dp = o.depth || 0.20, inz = sg * (c0 - 1.2), my = (o.top[0][1] + o.bot[0][1]) / 2;
   fold(mat, T, Bt, [0, my, inz]); const T1 = mvp(T, cu[0], cu[1], 0.010), T2 = mvp(T, cu[0], dp, 0.05), B1 = mvp(Bt, cd[0], cd[1], 0.010), B2 = mvp(Bt, cd[0] * 0.9, dp, 0.05), n = T.length - 1; fold(mat, T, T1, [0, my - 0.3, inz]); fold(mat, T1, T2, [0, my - 1, inz]); fold(mat, Bt, B1, [0, my + 0.3, inz]); fold(mat, B1, B2, [0, my + 1, inz]); fold(mat, [T[n], T1[n], T2[n]], [Bt[n], B1[n], B2[n]], [0, my, sg * (c0 - 0.6)]); fold('trim2', T2, mvp(B2, 0, 0.004), [0, my, sg * (c0 + 2)]);
   return { F, zf, yaw: (x) => sg * Math.atan2(zf(x - 0.02) - zf(x + 0.02), 0.04), pt: (x, y, d = 0) => { const a = Math.atan2(zf(x - 0.02) - zf(x + 0.02), 0.04); return [x + Math.sin(a) * d, y, sg * (zf(x) + Math.cos(a) * d)]; } };
 }
 const sweepUp = (t, K, k = 'trim2') => { // raised intake: along the wing, up the pillar, a ram head
   const p = K.snork.path, h = p[p.length - 1]; t.duct(k, p, false, 16, 0.55); const x = h[0], y = h[1] + 0.02, z = h[2]; t.duct(k, [[x, y - 0.05, z, 0.075, 0.075], [x, y + 0.02, z, 0.085, 0.085], [x, y + 0.06, z + 0.02, 0.10, 0.10]], false, 16, 0.7); t.SB(k, [x, y + 0.095, z + 0.015], [0.066, 0.060, 0.075], { e: 0.35, mirror: false }); t.box('dark', [x, y + 0.095, z + 0.090], [0.108, 0.094, 0.004], false); for (let i = -3; i <= 3; i++) { t.box('satinBlk', [x + i * 0.0155, y + 0.095, z + 0.093], [0.003, 0.094, 0.005], false); if (Math.abs(i) < 3) t.box('satinBlk', [x, y + 0.095 + i * 0.016, z + 0.093], [0.108, 0.003, 0.005], false); }
   for (const [X, Y, Z] of K.snork.bolts || []) t.cyl('bolt', 0.009, 0.009, 0.010, t.at([X, Y, Z], 0, 0, Math.PI / 2), false, 6);
 };
 function deck(t, K, o) { // roof platform; returns the height things stand on
   const { box, tube, SB, P, geo, at, cyl } = t, r = K.roof, y = r.y + 0.085, L = r.z0 - r.z1, zm = (r.z0 + r.z1) / 2, w = r.w, S = 'steel'; box(S, [w, y, zm], [0.034, 0.044, L], true); for (const z of [r.z0, r.z1]) box(S, [0, y, z], [w * 2 + 0.034, 0.044, 0.034], false); const n = Math.max(6, Math.round(L / 0.17)); for (let i = 1; i < n; i++) box(S, [0, y + 0.012, lerp(r.z0, r.z1, i / n)], [w * 2, 0.014, 0.066], false);
   for (let i = 0; i < (r.legs || 3); i++) { const z = lerp(r.z0 - 0.14, r.z1 + 0.14, i / ((r.legs || 3) - 1)); box(S, [w + 0.012, y - 0.055, z], [0.022, 0.095, 0.085], true, 0, 0, -0.16); box(S, [w + 0.028, y - 0.100, z], [0.040, 0.014, 0.090], true); }
   if (o.rf === 2) { tube(S, [[0, y + 0.115, r.z0 + 0.01], [w, y + 0.115, r.z0 + 0.01], [w, y + 0.115, r.z1], [0, y + 0.115, r.z1]], 0.014, true, 0.10); for (let i = 0; i < 6; i++) box(S, [w, y + 0.065, lerp(r.z0 - 0.08, r.z1 + 0.05, i / 5)], [0.012, 0.10, 0.020], true); for (const x of [0, 0.32]) box(S, [x, y + 0.065, r.z1], [0.018, 0.10, 0.012], x > 0); }
   return y + 0.020;
 }
 const bag = (t, c, h, straps = 2) => { t.SB('fabric', c, h, { e: 0.42, mirror: false, nu: 30, nv: 14, shape: (x, y, z) => [x + 0.008 * Math.sin(z * 31 + y * 20), y + 0.010 * Math.sin(x * 23 + z * 17) * smooth(-h[1], h[1], y), z] }); for (let i = 0; i < straps; i++) { const z = c[2] + (i - (straps - 1) / 2) * h[2] * 1.1; t.SB('trim2', [c[0], c[1], z], [h[0] * 1.012, h[1] * 1.03, 0.016], { e: 0.42, mirror: false, nu: 26, nv: 12 }); } };
 function roofLoad(t, K, o) {
   const { box, SB, tube, cyl, at, P } = t, r = K.roof; if (!o.rf) return null; const y = deck(t, K, o), L = r.z0 - r.z1, zm = (r.z0 + r.z1) / 2, w = r.w;
   if (o.rf === 2) { bag(t, [-w * 0.42, y + 0.115, zm - L * 0.16], [w * 0.50, 0.115, L * 0.24]); bag(t, [w * 0.46, y + 0.095, zm - L * 0.20], [w * 0.42, 0.095, L * 0.20]); SB('fabric', [w * 0.40, y + 0.075, zm + L * 0.18], [w * 0.36, 0.075, 0.13], { e: 0.30, mirror: false }); }
   if (o.rf === 3) { box('trim2', [w + 0.105, y + 0.040, zm], [0.115, 0.115, L * 1.02], false); SB('fabric', [w + 0.105, y + 0.044, zm], [0.066, 0.066, L * 0.515], { e: 0.25, mirror: false }); bag(t, [-w * 0.10, y + 0.100, zm - L * 0.20], [w * 0.80, 0.100, L * 0.22], 3); }
   if (o.rf === 4) { const h = 0.135; SB('fabric', [0, y + h, zm - L * 0.04], [w * 0.98, h, L * 0.46], { e: 0.22, mirror: false, nu: 40, nv: 16, shape: (x, yy, z) => [x, yy + 0.014 * Math.sin(z * 9) * smooth(-h, h, yy) + 0.006 * Math.sin(x * 21 + z * 13) * smooth(0, h, yy), z] }); for (const k of [-0.30, 0.02, 0.33]) SB('trim2', [0, y + h, zm + L * k], [w * 0.992, h * 1.05, 0.018], { e: 0.22, mirror: false }); box('steel', [0, y + 0.012, zm - L * 0.04], [w * 1.98, 0.026, L * 0.94], false); }
   return y;
 }
 function lampsOn(t, K, o, y) {
   const { bar, lamp, cube, tube, box } = t, r = K.roof, z = y ? r.z0 + 0.045 : K.brow[1], Y = y ? y - 0.005 : K.brow[0];
   if (o.lt === 1 || o.lt === 4 && !K.lt4) { const w = Math.min(1.10, r.w * 1.8); bar([0, Y + 0.045, z + 0.035], w, 0.062); box('steel', [w * 0.42, Y + 0.012, z], [0.03, 0.06, 0.03], true); }
   if (o.lt === 2) { tube('steel', [[-r.w * 0.86, Y + 0.004, z - 0.02], [r.w * 0.86, Y + 0.004, z - 0.02]], 0.012, false); for (const x of [-0.80, -0.30, 0.30, 0.80]) lamp([x * r.w * 0.94, Y + 0.090, z + 0.03], 0.074); }
   if (o.lt === 3 || o.lt === 4 && !K.lt4) { const [a, b, c] = K.pil; cube([a, b, c], 0.078, 0.18, true); box('steel', [a, b - 0.055, c - 0.03], [0.026, 0.05, 0.04], true); }
   if (o.lt === 4 && K.lt4) K.lt4(t, o, Y, z);
 }
 function can(t, c, k = 'canRed', ry = 0, w = 0.085, h = 0.175, d = 0.135) { t.SB(k, c, [w, h, d], { e: 0.20, mirror: false }); t.box('trim2', [c[0], c[1] + h + 0.012, c[2]], [0.022, 0.022, d * 1.2], false); t.cyl('trim2', 0.022, 0.022, 0.03, t.at([c[0], c[1] + h + 0.01, c[2] + d * 0.62]), false, 12); }
 function extras(t, K, o, y) { // recovery boards, jack and spade, fuel
   const { box, SB, cyl, at, tube } = t, r = K.roof, Y = y || r.y + 0.03, L = r.z0 - r.z1, zm = (r.z0 + r.z1) / 2;
   if (o.boards) { const x = -(r.w + (y ? 0.055 : -0.10)); for (const k of [0, 1]) { SB('board', [x - k * 0.034, Y + 0.115, zm + 0.02], [0.013, 0.150, 0.56], { e: 0.16, mirror: false }); for (let i = 0; i < 9; i++) for (const j of [-1, 0, 1]) box('trim2', [x - k * 0.034 - 0.0135, Y + 0.115 + j * 0.085, zm + 0.02 + (i - 4) * 0.115], [0.003, 0.045, 0.070], false); } }
   if (o.tools) { const x = r.w * (y ? 0.86 : 0.55), z = zm + L * 0.10, h = Y + (y ? 0.03 : 0.02); tube('wood', [[x, h, z + 0.45], [x, h, z - 0.25]], 0.014, false); SB('steel', [x, h, z - 0.40], [0.085, 0.012, 0.125], { e: 0.45, mirror: false }); box('hook', [x - 0.13, h + 0.004, z], [0.028, 0.034, 0.95], false); box('trim2', [x - 0.13, h + 0.004, z + 0.30], [0.055, 0.055, 0.12], false); }
   for (let i = 0; i < (o.cans || 0); i++) can(t, K.can ? K.can(i, y) : [-r.w * 0.62 + i * 0.20, Y + 0.175, r.z1 + 0.20], K.canK);
 }
 function sides(t, K, o) {
   const { box, tube, SB } = t, s = K.step; if (!s) return; const L = s.z0 - s.z1, zm = (s.z0 + s.z1) / 2;
   if (o.sd === 1) { box('steel', [s.x - 0.02, s.y, zm], [0.085, 0.085, L], true); box('steel', [s.x + 0.028, s.y + 0.018, zm], [0.012, 0.10, L * 0.97], true); for (let i = 0; i < 7; i++) t.bolt([s.x + 0.036, s.y + 0.03, lerp(s.z0 - 0.08, s.z1 + 0.08, i / 6)], 0, Math.PI / 2); for (const k of [0.8, 0.5, 0.2]) box('trim2', [s.x - 0.12, s.y, lerp(s.z1, s.z0, k)], [0.20, 0.05, 0.05], true); }
   if (o.sd === 2) { tube('steel', [[s.x - 0.14, s.y + 0.03, s.z0 + 0.02], [s.x - 0.01, s.y, s.z0 - 0.09], [s.x, s.y, zm], [s.x - 0.01, s.y, s.z1 + 0.09], [s.x - 0.14, s.y + 0.03, s.z1 - 0.02]], 0.024, true, 0.10); tube('steel', [[s.x - 0.10, s.y + 0.045, s.z0 - 0.05], [s.x - 0.10, s.y + 0.045, s.z1 + 0.05]], 0.020, true); for (let i = 0; i < 7; i++) box('steel', [s.x - 0.05, s.y + 0.022, lerp(s.z0 - 0.16, s.z1 + 0.16, i / 6)], [0.10, 0.012, 0.034], true, 0, 0, -0.42); for (const k of [0.8, 0.2]) box('trim2', [s.x - 0.18, s.y + 0.03, lerp(s.z1, s.z0, k)], [0.16, 0.045, 0.05], true); }
 }
 function hoodBits(t, K, o) { const h = t.sf.hoodMap, z = K.vent; if (o.hd === 1) for (const s of [0, 1]) { t.P('trim2', h, rect(0.16, z - 0.13, 0.36, z + 0.13, 0.03), null, { off: 0.003, bevel: 0.002, skirt: 0.004, step: 0.05 }); for (let i = 0; i < 5; i++) t.R('satinBlk', h, [[0.18, z - 0.10 + i * 0.05], [0.34, z - 0.10 + i * 0.05]], { w: 0.030, h: 0.012, off: 0.004, profile: 'ridge' }); if (s) break; }
   if (o.hd === 2) { const y = t.sf.hood(0, z); t.SB(t.scoopK || 'paint', [0, y + 0.004, z], [0.20, 0.060, 0.20], { e: 0.42, mirror: false, shape: (x, yy, q) => [x, yy * smooth(-0.24, 0.10, q), q] }); t.box('dark', [0, y + 0.028, z + 0.194], [0.30, 0.040, 0.006], false); for (let i = -4; i <= 4; i++) t.box('trim2', [i * 0.034, y + 0.028, z + 0.198], [0.004, 0.040, 0.004], false); } }
 // a wheel carrier on the rear steel: pivot post, arm, hub plate
 function carrier(t, K) { const { tube, box, cyl, at } = t, c = K.spare, q = K.pivot; cyl('steel', 0.034, 0.034, 0.13, at([q[0], q[1], q[2]]), false, 16); tube('steel', [[q[0], q[1] + 0.03, q[2]], [q[0] * 0.80, q[1] + 0.045, q[2] - 0.03], [c[0], q[1] + 0.045, q[2] - 0.03], [-q[0] * 0.55, q[1] + 0.045, q[2] - 0.03]], 0.027, false, 0.05); tube('steel', [[q[0] * 0.72, q[1] + 0.05, q[2] - 0.03], [c[0] + 0.10, c[1] - 0.05, c[2] + 0.13], [c[0] - 0.02, c[1], c[2] + 0.13]], 0.024, false, 0.08); box('steel', [c[0], (q[1] + c[1]) / 2, c[2] + 0.13], [0.09, c[1] - q[1], 0.03], false); cyl('steel', 0.085, 0.085, 0.16, at([c[0], c[1], c[2] + 0.07], Math.PI / 2), false, 18); }
 function ladder(t, x, z0, z1, y0, y1, w = 0.13, n = 5) { const { tube } = t; for (const s of [-1, 1]) tube('steel', [[x + s * w, y0, z0], [x + s * w, y1 - 0.06, z1], [x + s * w, y1, z1 + 0.08]], 0.014, false, 0.06); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; tube('steel', [[x - w, lerp(y0, y1 - 0.08, k), lerp(z0, z1, k)], [x + w, lerp(y0, y1 - 0.08, k), lerp(z0, z1, k)]], 0.011, false); } }
 const flaps = (t, l) => { for (const [x, y0, y1, z] of l) t.box('trim2', [x, (y0 + y1) / 2, z], [0.22, y1 - y0, 0.008], true, 0.06); };
 /* everything bolted on, for any car: K says where things go, K.front and K.rear hold the steel of the photographs */
 function kitOf(Q, sf, K, o) {
   const t = tools(Q, 0, sf); t.scoopK = K.scoopK; if (o.fb && o.fb !== 3) K.front(t, o); if (o.fb === 3) { const f = K.tubeF; t.tube('steel', [[f[0] * 0.70, f[1], f[3] - 0.10], [f[0], f[1] + 0.02, f[3]], [f[0], f[2], f[3] - 0.03], [0, f[2], f[3] - 0.02]], 0.030, true, 0.10); t.tube('steel', [[f[0], (f[1] + f[2]) / 2, f[3] - 0.01], [0, (f[1] + f[2]) / 2, f[3]]], 0.022, true); t.lamp([0.17, (f[1] + f[2]) / 2 + 0.05, f[3] + 0.06], 0.070, 0, true); }
   if (o.rb) K.rear(t, o); const y = roofLoad(t, K, o); if (o.lt) lampsOn(t, K, o, y); extras(t, K, o, y); if (o.snork) sweepUp(t, K); sides(t, K, o); hoodBits(t, K, o); if (K.extra) K.extra(t, o, y); return t.B;
 }
 // ================= Small box jeep: 3645 x 1645 x 1720, wheelbase 2250, tyres 195/80 R15 =================
 CAR.chandaga = (() => {
   const JM = spline([[0.50, 1.222], [0.75, 1.214], [1.0, 1.196], [1.25, 1.170], [1.45, 1.144], [1.57, 1.122], [1.66, 1.096]]);
   const ZF = 1.125, ZR = -1.125, WR = 0.3465;
   const sf = surfaces({ hw: 0.735, yr: 0.8, wf: [0.95, 1.50], wr: [0.90, 1.55], uz: [0.72, 0.66],
     plan: [[0, 1.668], [0.15, 1.668], [0.30, 1.664], [0.44, 1.657], [0.56, 1.640], [0.645, 1.606], [0.700, 1.550], [0.724, 1.465], [0.733, 1.34], [0.735, 1.15], [0.735, 0.85], [0.735, 0.5], [0.735, 0.15], [0.735, -0.2], [0.735, -0.55], [0.735, -0.9], [0.735, -1.2], [0.735, -1.38], [0.734, -1.49], [0.724, -1.572], [0.690, -1.622], [0.625, -1.644], [0.50, -1.652], [0.33, -1.656], [0.16, -1.657], [0, -1.657]],
     side: [[0.40, -0.030], [0.55, -0.010], [0.70, 0], [0.90, 0], [1.05, -0.002], [1.13, -0.007], [1.17, -0.016], [1.22, -0.026], [1.35, -0.042], [1.50, -0.062], [1.62, -0.080], [1.75, -0.104]],
     front: [[0.40, -0.04], [0.60, -0.01], [0.80, 0], [0.95, 0], [1.05, -0.006], [1.12, -0.03], [1.25, -0.08], [1.75, -0.30]], rear: [[0.40, 0], [0.70, 0], [1.0, 0], [1.17, -0.004], [1.40, -0.030], [1.60, -0.055], [1.75, -0.075]],
     sculpt: (z, y) => { let d = 0; for (const a of [ZF, ZR]) d += 0.012 * smooth(0.62, 0.42, Math.abs(z - a)) * smooth(1.02, 0.88, y); d -= 0.010 * Math.exp(-Math.pow((y - 0.70) / 0.035, 2)) * smooth(0.55, 0.40, z) * smooth(-0.62, -0.45, z); return [d, 0]; },
     wingTop: pwl([[0, 1.100], [0.55, 1.102], [0.75, 1.112], [1.0, 1.130], [1.4, 1.152], [1.9, 1.178], [2.2, 1.186], [9, 1.186]]), wingR: () => 0.030,
     hood: (x, z) => { const a = Math.abs(x); return JM(z) - 0.030 * a * a - 0.012 * smooth(0.50, 0.62, a) + 0.006 * smooth(0.30, 0.24, a) * smooth(1.56, 1.40, z); },
     topZ: [[-1.75, 1.668], [-1.4, 1.682], [-0.8, 1.694], [-0.2, 1.694], [0.2, 1.676], [0.45, 1.650], [0.8, 1.60]], topR: () => 0.042,
     roof: (x, z) => 1.716 - 0.040 * x * x - 0.06 * Math.pow(Math.max(0, z + 0.05), 2) * 2.4 - 0.020 * Math.pow(Math.max(0, -1.0 - z), 2) + (Math.abs(x) < 0.52 ? 0.004 * Math.cos(x * 34) * smooth(0.30, 0.15, z) * smooth(-1.50, -1.35, z) : 0),
     scr: { b: [1.222, 0.800], eb: [1.196, 0.655], t: [1.655, 0.455], et: [1.632, 0.385], bulge: 0.010 } });
   const { zToU, body, wing, top } = sf, PF = planCurve([[0, 1.812], [0.25, 1.808], [0.45, 1.788], [0.60, 1.745], [0.71, 1.680], [0.785, 1.590], [0.818, 1.480], [0.822, 1.390]]), PRr = planCurve([[0, -1.748], [0.30, -1.746], [0.55, -1.738], [0.69, -1.715], [0.775, -1.660], [0.815, -1.575], [0.822, -1.480]]);
   const bmp = bumperMap(PF, [[0.42, -0.10], [0.50, -0.03], [0.57, 0], [0.70, 0.004], [0.79, -0.004], [0.825, -0.022]]), rb = bumperMap(PRr, [[0.40, -0.06], [0.46, -0.02], [0.53, 0], [0.68, 0], [0.72, -0.012], [0.745, -0.035]], -1);
   const uF = zToU(ZF), uR = zToU(ZR), AF = arch(uF, 0.385, 0.395, 0.830, 0.42, 3.4), AFo = arch(uF, 0.470, 0.500, 0.945, 0.42, 3.2), AR = arch(uR, 0.390, 0.385, 0.835, 0.42, 3.4), ARo = arch(uR, 0.490, 0.470, 0.965, 0.42, 3.2);
   const W1 = onSide(sf, [[0.545, 1.205, 0.03], [0.375, 1.600, 0.05], [-0.205, 1.622, 0.035], [-0.205, 1.205, 0.035]]), W2 = onSide(sf, [[-0.475, 1.215, 0.04], [-0.475, 1.612, 0.04], [-1.185, 1.606, 0.05], [-1.185, 1.215, 0.05]]);
   const GE = sf.U - 0.645; // hinge line of the tail door
   function build(Q, lin, o = {}) {
     const t = tools(Q, lin, sf), { P, R, line, box, SB, geo, at, comb, eye, bolt, cyl } = t, pl = lin;
     // bonnet, wings, front face
     const bn = bonnet(t, { mat: 'paint', lip: [[0, 1.070, 0], [0.40, 1.070, 0], [0.56, 1.071, 0]], shut: [[0.60, 1.072], [0.75, 1.078], [0.95, 1.094], [1.30, 1.112], [1.70, 1.130], [2.05, 1.142], [2.30, 1.146]] });
     const uD = zToU(0.585), dF = curve([[uD, 1.150], [uD + 0.004, 1.05], [uD + 0.030, 0.92], [uD + 0.075, 0.78], [uD + 0.115, 0.64], [uD + 0.125, 0.505]], 5), dR = curve([[zToU(-0.300), 1.665], [zToU(-0.318), 1.20], [zToU(-0.318), 0.90], [zToU(-0.314), 0.62], [zToU(-0.300), 0.50]], 5);
     const af = AF.filter(p => p[1] > 0.50), sh = bn.sAt, S0 = 0.012;
     P('paint', wing, [[0, 1.066], ...[0.2, 0.4, 0.6].map(u => [u, 1.067]), ...curve([[0.62, 1.067], [0.75, 1.073], [0.95, 1.089], [1.30, 1.107], [1.70, 1.125], [2.05, 1.137], [uD - 0.004, 1.142]], 5), ...dF.slice(1).map(p => [p[0] - 0.003, p[1]]), [uF + 0.40, 0.505], ...rev(af).filter(p => p[0] > uF || p[1] > 0.785), [0.80, 0.780], [0, 0.780], [0, 0.884], [0.630, 0.886], [0.690, 0.920], [0.696, 1.020], [0.645, 1.042], [0, 1.044]], null, { bevel: 0.004, skirt: 0.014 });
     line(wing, dF);
     // grey mask with round lamps
     const m0 = half([[0, 1.056, 0], [0.655, 1.054, 0.030], [0.716, 1.030, 0.030], [0.710, 0.905, 0.035], [0.640, 0.874, 0.040], [0, 0.872, 0]]), g0 = half([[0, 1.022, 0], [0.306, 1.022, 0.018], [0.316, 0.910, 0.020], [0, 0.908, 0]]);
     if (!pl) {
       P(o.fb && o.fb !== 3 ? 'satinBlk' : 'mask', wing, [...m0, ...rev(g0)], [ring([0.492, 0.960], 0.088, 30)], { off: 0.010, bevel: 0.006, skirt: 0.030, step: 0.018 }); R(o.fb && o.fb !== 3 ? 'satinBlk' : 'mask', body, ring([0.492, 0.960], 0.096, 30), { w: 0.018, h: 0.014, off: 0.008, closed: true });
       R('trim2', body, half([[0.345, 1.040, 0], [0.352, 0.892, 0.02], [0.25, 0.888, 0]]), { w: 0.006, h: 0.002, off: 0.0105, profile: 'flat' });
       P('dark', body, g0, null, { off: -0.035, bevel: 0, skirt: 0, step: 0.05 }); comb('meshBlk', body, [[-0.01, 0.908], [0.316, 0.910], [0.306, 1.022], [-0.01, 1.022]], 0.058, 0.0370, 0.966, { w: 0.0065, h: 0.012, off: -0.010, profile: 'bar' }); R(o.fb && o.fb !== 3 ? 'satinBlk' : 'mask', body, half([[0, 1.028, 0], [0.312, 1.028, 0.02], [0.323, 0.904, 0.02], [0, 0.902, 0]]), { w: 0.012, h: 0.010, off: 0.008 });
       eye(body, [0.492, 0.960], 0.084, { off: 0.006, ring: o.lt === 4 ? 1 : 0 });
       P('amber', wing, ring([0.660, 1.000], 0.030, 18), null, { off: 0.014, bevel: 0.008, skirt: 0.008, step: 0.012 }); R('trim2', wing, ring([0.660, 1.000], 0.033, 18), { w: 0.006, h: 0.006, off: 0.010, closed: true });
       R('trim2', body, [[0.50, 0.838], [0, 0.838]], { w: 0.016, h: 0.002, off: 0.001, profile: 'flat' });
     }
     // side: doors, quarter and tail corner in one skin, windows cut out
     const pil = pillarOf(sf), foot = footOf(t, [bn.uS, bn.sS], [[0.640, 0.735], [0.690, 0.690], [0.712, 0.640], [0.716, 0.600]]), u1 = zToU(0.380), gut = (u) => sf.end('top', u) - 0.030, gr = Array.from({ length: 60 }, (_, i) => { const u = lerp(pil[pil.length - 1][0] + 0.004, GE, i / 59); return [u, gut(u)]; }), ar = AR.filter(p => p[1] > 0.50);
     P('paint', top, [[uD + 0.002, 1.146], [uD - 0.020, 1.185], ...pil.slice(1), ...gr, [GE, 0.735], [uR + 0.39, 0.735], ...rev(ar).filter(p => p[0] < uR || p[1] > 0.735), [uR - 0.40, 0.470], [uD + 0.128, 0.470], ...rev(dF).slice(0, -1).map(p => [p[0] + 0.003, p[1]])], [W1, W2], { bevel: 0.005, skirt: 0.016 });
     if (!pl && !o.plain) { // a dark lower door with two bare lines, crossed bars and an empty frame above it
       const z = zToU, D = (l) => P('decalBlk', body, l, null, { off: 0.0026, bevel: 0, skirt: 0, step: 0.03 }), q = (a, b, c, d) => D([[z(a), c], [z(b), c], [z(b), d], [z(a), d]]); q(0.400, -0.285, 0.545, 0.612); q(0.420, -0.285, 0.620, 0.676); q(0.440, -0.285, 0.684, 0.740);
       const x0 = -0.020, x1 = -0.285, y0 = 0.800, y1 = 0.965, xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, w = 0.017, g = 0.009; q(x0, x1, ym - w, ym + w); q(xm + w, xm - w, ym + w, y1); q(xm + w, xm - w, y0, ym - w); for (const a of [1, -1]) for (const b of [1, -1]) { const X = (k) => z(xm + a * k), Y = (k) => ym + b * k, L = (x0 - x1) / 2, H = (y1 - y0) / 2, i = w + g, d = 0.014, f = (l) => D(area2(l) > 0 ? l : rev(l)); f([[X(i + d * 1.8), Y(i)], [X(L), Y(i)], [X(L), Y(H - d)]]); f([[X(i), Y(i + d)], [X(i), Y(H)], [X(L - d * 1.8), Y(H)]]); }
       R('decalBlk', body, rect(z(0.365), 0.812, z(0.075), 0.955, 0.012), { w: 0.006, h: 0.0028, profile: 'flat', closed: true }); D(rect(z(0.355), 0.892, z(0.195), 0.945, 0.004)); q(0.182, 0.176, 0.818, 0.950);
     }
     line(top, dR); line(body, [[zToU(-0.300), 0.500], [uD + 0.13, 0.503]]); { const wl = [pil[pil.length - 1][0], sf.S.topZ]; line(top, curve([[pil[2][0] + 0.030, pil[2][1]], [pil[8][0] + 0.030, pil[8][1]], [zToU(0.33), 1.652], [zToU(0.0), 1.668], [zToU(-0.300), 1.665]], 6), false, 0.004); }
     pane(t, top, W1); pane(t, top, W2); if (!pl) { R('gloss', top, [[zToU(0.300), 1.212], [zToU(0.300), 1.604]], { w: 0.016, h: 0.004, off: -0.009 }); R('paint', top, inset(W2, -0.030), { w: 0.010, h: 0.004, off: -0.001, closed: true }); }
     // wing filler under the pillar
     { const lo = [[bn.uS, bn.sS], ...foot].map(q => { const p = wing(...q); return [p[0] - 0.003, p[1] - 0.004, p[2] + 0.008]; }), hi = [0, 0.02, 0.05, 0.09, 0.13].map(k => { const p = top(...sf.sideS(lerp(sf.C.eb[1], sf.C.et[1], k) - 0.01, lerp(sf.C.eb[0], sf.C.et[0], k))); return [p[0] - 0.012, p[1] - 0.02, p[2]]; }); const n = Math.min(lo.length, hi.length) - 1, m = (a, b) => { const f = clamp01(a) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; return [0, 1, 2].map(k => lerp(lerp(lo[i][k], lo[i + 1][k], q), lerp(hi[i][k], hi[i + 1][k], q), b)); }; sheet(t.bk("well"), m, 8, 2); }
     // black roof with its drip rails
     { const uA = pil[pil.length - 1][0] + 0.002, row = rowOf(sf, uA, sf.U, 80), lo = row.map(([u]) => [u, gut(u) + 0.004]); P('roofBlk', top, [...lo, ...rev(row)], null, { bevel: 0.004, skirt: (p) => p[1] < sf.end('top', p[0]) ? 0.014 : 0.002, step: 0.026 }); roofSheet(t, 'roofBlk', row); R('satinBlk', top, lo, { w: 0.016, h: 0.016, off: 0.000, step: 0.05 }); }
     // tail door: window, handle, hinges, spare carrier
     const gw = [[sf.U, 1.632, 0], [GE + 0.110, 1.628, 0.035], [GE + 0.080, 1.225, 0.035], [sf.U, 1.220, 0]], gwH = half(gw); P('paint', top, [[sf.U, 0.735], [GE + 0.004, 0.735], [GE + 0.004, 1.655], [sf.U, 1.662], ...gwH, ], null, { bevel: 0.005, skirt: 0.014 });
     P('gloss', top, half([[sf.U, 1.636, 0], [GE + 0.106, 1.632, 0.035], [GE + 0.076, 1.221, 0.035], [sf.U, 1.216, 0]]), null, { off: -0.004, bevel: 0.002, skirt: 0.006, step: 0.04 }); P('glassR', top, half([[sf.U, 1.605, 0], [GE + 0.135, 1.602, 0.03], [GE + 0.108, 1.250, 0.03], [sf.U, 1.246, 0]]), null, { off: -0.0025, bevel: 0.001, skirt: 0.002, step: 0.05 });
     if (!pl) {
       const z0 = -1.672; P('paint', Object.assign((a, b) => [0.545 - a, b, body(zToU(-1.4) + 0.62, b)[2] - 0.001], { flip: false }), rect(-0.070, 0.965, 0.070, 1.055, 0.02), null, { bevel: 0.004, skirt: 0.01, mirror: false }); SB('hand', [0.545, 1.012, z0 - 0.006], [0.056, 0.020, 0.013], { e: 0.4, mirror: false }); // handle on the left
       for (const y of [1.255, 0.840]) SB('satinBlk', [-0.655, y, -1.655], [0.045, 0.046, 0.022], { e: 0.3, mirror: false });
       SB('trim', [0, 1.688, -1.640], [0.100, 0.024, 0.020], { e: 0.35, mirror: false }); SB('tail', [0, 1.688, -1.658], [0.062, 0.013, 0.008], { e: 0.3, mirror: false });
       if (!(o.rb > 1)) { cyl('dark', 0.095, 0.12, 0.05, at([-0.10, 0.93, -1.675], Math.PI / 2), false); }
       // little things: repeater, side strakes, fuel lid, aerial
       P('amber', wing, rect(zToU(0.800) - 0.016, 0.925, zToU(0.800) + 0.016, 0.965, 0.010), null, { off: 0.004, bevel: 0.004, skirt: 0.005, step: 0.012 }); for (let i = 0; i < 3; i++) R('trim2', wing, [[zToU(0.73), 1.052 + i * 0.022], [zToU(0.66), 1.050 + i * 0.022]], { w: 0.008, h: 0.002, profile: 'flat' });
       line(body, inset(rect(zToU(-0.52), 0.985, zToU(-0.67), 1.125, 0.03), 0), true); geo('trim2', new THREE.CylinderGeometry(0.0022, 0.0035, 0.34, 6), at([-0.50, 1.86, -1.45], -0.45, 0, 0), false); SB('trim2', [-0.50, 1.712, -1.385], [0.016, 0.014, 0.030], { mirror: false });
       R('trim2', body, [[uD + 0.13, 0.480], [uR - 0.41, 0.480]], { w: 0.040, h: 0.010, off: 0.002, profile: 'bar' });
     }
     // flares
     { const off = [0.050, 0.068, 0.085][o.fl || 0], mat = o.fl ? 'flareK' : 'flare', b = o.fl ? 0.0085 : 0, fo = AFo.filter(p => p[1] > 0.440 && (p[0] > uF || p[1] > 0.80)), fi = AF.filter(p => p[1] > 0.440 && (p[0] > uF || p[1] > 0.80)); flare(t, mat, body, fo, fi, off, { bolts: b, bevel: o.fl === 2 ? 0.006 : 0.016 }); const ro = ARo.filter(p => p[1] > 0.440 && (p[0] < uR || p[1] > 0.73)), ri = AR.filter(p => p[1] > 0.440 && (p[0] < uR || p[1] > 0.73)); flare(t, mat, body, ro, ri, off, { bolts: b, bevel: o.fl === 2 ? 0.006 : 0.016 }); }
     handle(t, -0.215, 1.010, { w: 0.062, h: 0.034, mat: 'paint', dish: 'paint' }); windscreen(t, { cowlX: 0.64 });
     mirrorOf(t, { c: [0.865, 1.240, 0.500], h: [0.098, 0.088, 0.062], rake: 0.22, e: 0.40, arm: [0.735, 1.180, 0.525], armH: [0.050, 0.026, 0.035] });
     if (!pl) {
       // plastic bumpers
       const lo = half([[0, 0.722, 0], [0.395, 0.722, 0.018], [0.395, 0.606, 0.018], [0, 0.606, 0]]), fg = ring([0.650, 0.655], 0.052, 24);
       P('F|flare', bmp, [...half([[0, 0.824, 0], [PF.max, 0.826, 0.01], [PF.max - 0.03, 0.62, 0.05], [PF.max - 0.12, 0.50, 0.05], [0.72, 0.470, 0.04], [0.50, 0.500, 0.04], [0.44, 0.465, 0.03], [0, 0.460, 0]]), ...rev(lo)], [fg], { bevel: 0.010, skirt: 0.04 });
       P('F|dark', bmp, lo, null, { off: -0.04, bevel: 0, skirt: 0, step: 0.05 }); comb('F|meshBlk', bmp, [[-0.01, 0.606], [0.395, 0.606], [0.395, 0.722], [-0.01, 0.722]], 0.052, 0.034, 0.664, { w: 0.006, h: 0.010, off: -0.014, profile: 'bar' });
       eyeOf(t, 'F|', bmp, [0.650, 0.655], 0.042); P('F|trim2', bmp, half([[0, 0.598, 0], [0.43, 0.598, 0.02], [0.52, 0.530, 0.02], [0.47, 0.480, 0.02], [0, 0.480, 0]]), null, { off: 0.010, bevel: 0.010, skirt: 0.02 });
       P('plate', (a, b) => [a, b, 1.850], rect(-0.180, 0.482, 0.180, 0.590, 0.008), null, { bevel: 0.004, skirt: 0.02, step: 0.06, mirror: false });
       P('F|flare', flat(0.822), [[0, 1.60], [0.66, 1.58], [0.72, 1.40], [0.80, 1.40], ...[1, 0.8, 0.6, 0.4, 0.2, 0].map(k => { const p = PF(PF.max * k); return [Math.max(0, p[0] - 0.02 * p[2]), p[1] - 0.02 * p[3]]; })], null, { bevel: 0, skirt: 0, step: 0.06 });
       const tl = rpoly([[0.400, 0.655, 0.012], [0.770, 0.650, 0.012], [0.770, 0.545, 0.012], [0.400, 0.540, 0.012]]);
       P('R|flare', rb, half([[0, 0.742, 0], [PRr.max, 0.744, 0.01], [PRr.max - 0.02, 0.62, 0.04], [PRr.max - 0.10, 0.475, 0.05], [0.60, 0.440, 0.04], [0, 0.440, 0]]), [tl], { bevel: 0.010, skirt: 0.05 });
       P('R|dark', rb, inset(tl, -0.01), null, { off: -0.030, bevel: 0, skirt: 0 }); P('R|tail', rb, inset(tl, 0.006), null, { off: -0.006, bevel: 0.006, skirt: 0.02 }); P('R|smokeLt', rb, rect(0.500, 0.556, 0.625, 0.640, 0.016), null, { off: -0.001, bevel: 0.005, skirt: 0.01 }); P('R|tailBar', rb, rect(0.650, 0.560, 0.755, 0.636, 0.010), null, { off: 0.000, bevel: 0.005, skirt: 0.01 });
       P('R|flare', flat(0.740), [[0, -1.62], ...[0, 0.2, 0.4, 0.6, 0.8, 1].map(k => { const p = PRr(PRr.max * k); return [Math.max(0, p[0] - 0.03 * Math.abs(p[2])), p[1] + 0.03 * Math.abs(p[3])]; }), [0.70, -1.47], [0.66, -1.60]], null, { bevel: 0, skirt: 0, step: 0.06 });
       P('plate', (a, b) => [-a, b, o.rb ? -1.785 : -1.762], rect(-0.180, 0.488, 0.180, 0.600, 0.008), null, { bevel: 0.004, skirt: 0.02, step: 0.06, mirror: false });
       box('S|trim2', [0.735, 0.455, -0.05], [0.05, 0.05, 1.10], true);
     }
     underside(t, { axles: [ZF, ZR], r: 0.43, x0: 0.46, x1: 0.715, y: 0.40, fl: 0.46, rail: [1.55, -1.60], cutF: o.fb === 1 || o.fb === 2, cutR: o.rb > 0 });
     return t.B;
   }
   const K = {
     roof: { w: 0.585, y: 1.690, z0: 0.300, z1: -1.480, legs: 3 }, brow: [1.700, 0.36], pil: [0.700, 1.262, 0.700], vent: 1.15, step: { x: 0.800, y: 0.420, z0: 0.62, z1: -0.60 }, tubeF: [0.42, 0.56, 1.00, 1.90], spare: [-0.10, 0.985, -1.845], pivot: [-0.66, 0.735, -1.80],
     snork: { path: [[-0.752, 0.985, 0.98, 0.030, 0.012], [-0.768, 0.995, 0.94, 0.050, 0.070], [-0.778, 1.020, 0.84, 0.058, 0.086], [-0.775, 1.090, 0.75, 0.056, 0.084], [-0.755, 1.200, 0.675, 0.052, 0.074], [-0.725, 1.380, 0.590, 0.050, 0.062], [-0.700, 1.560, 0.500, 0.050, 0.060], [-0.694, 1.680, 0.455, 0.056, 0.060], [-0.694, 1.740, 0.440, 0.070, 0.070]], bolts: [[-0.812, 1.00, 0.90], [-0.806, 1.08, 0.80]] },
     can: (i) => [0.800, 1.330, -0.62 - i * 0.22],
     front(t, o) { // flat plate bumper with small round lamps and a thin guard
       const { P, R, box, tube, bolt, lamp, bar } = t, sh = shell(t, 'steel', { cols: [[0, 1.850], [0.42, 1.850], [0.60, 1.800], [0.775, 1.655], [0.815, 1.520]], top: [[0, 0.795], [0.42, 0.795], [0.60, 0.795], [0.775, 0.795], [0.815, 0.795]], bot: [[0, 0.590], [0.42, 0.590], [0.60, 0.600], [0.775, 0.660], [0.815, 0.690]], depth: 0.20 }), { F, zf, yaw, pt } = sh;
       const slot = rect(0.06, 0.700, 0.40, 0.752, 0.024); P('dark', F, slot, null, { off: 0.0015, bevel: 0, skirt: 0.002 }); R('steel', F, slot, { w: 0.008, h: 0.006, closed: true }); for (let i = 0; i < 6; i++) box('satinBlk', [0.09 + i * 0.056, 0.726, 1.852], [0.004, 0.048, 0.003], true);
       P('trim2', F, rpoly([[0, 0.672, 0], [0.33, 0.672, 0.02], [0.30, 0.600, 0.02], [0, 0.600, 0]], false), null, { off: 0.003, bevel: 0.002, skirt: 0.004 }); t.fold('steel2', [[0, 0.590, 1.845], [0.36, 0.590, 1.845]], [[0, 0.455, 1.700], [0.32, 0.455, 1.700]], [0, 0.6, 1.4]);
       for (const x of [0.520, 0.700]) lamp(pt(x, x < 0.6 ? 0.700 : 0.735, 0.012), x < 0.6 ? 0.042 : 0.030, yaw(x), true, 0, 'wlamp'); for (const [x, y] of [[0.44, 0.775], [0.44, 0.612], [0.62, 0.620], [0.765, 0.775]]) bolt(pt(x, y, 0.004), 0, yaw(x)); t.shackle([0.36, 0.560, 1.900], 0.032);
       if (o.fb === 2) { tube('steel', [[0.36, 0.800, 1.800], [0.35, 0.905, 1.835], [0.28, 0.945, 1.835], [0, 0.945, 1.840]], 0.017, true, 0.06); bar([0, 0.868, 1.848], 0.44, 0.052); } if (o.winch) { box('chrome', [0, 0.640, 1.858], [0.20, 0.050, 0.014], false); box('dark', [0, 0.640, 1.866], [0.13, 0.020, 0.006], false); t.shackle([0, 0.575, 1.89], 0.020, 1, false); }
       box('dark', [0, 0.62, 1.55], [1.30, 0.20, 0.20], false);
     },
     rear(t, o) {
       const { P, R, box, tube, bolt, lamp, cyl, at } = t, sh = shell(t, 'steel', { sg: -1, cols: [[0, 1.790], [0.50, 1.790], [0.70, 1.740], [0.800, 1.620], [0.818, 1.500]], top: [[0, 0.725], [0.50, 0.725], [0.70, 0.725], [0.800, 0.725], [0.818, 0.725]], bot: [[0, 0.570], [0.50, 0.570], [0.70, 0.590], [0.800, 0.640], [0.818, 0.660]], depth: 0.16 }), { pt, yaw } = sh;
       for (const [x, k, r] of [[0.600, 'tail', 0.040], [0.495, 'amber', 0.032]]) { const p = pt(x, 0.655, 0.006), m = at(p, 0, Math.PI + yaw(x)); t.geo('trim2', new THREE.TorusGeometry(r * 1.05, r * 0.16, 7, 22), m, true); t.geo(k, new THREE.SphereGeometry(r, 18, 6, 0, 6.2832, 0, 1.57), m.clone().multiply(t.rX(Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(1, 0.35, 1)), true); } { const p = pt(0.395, 0.628, 0.006); t.geo('smokeLt', new THREE.SphereGeometry(0.026, 14, 5, 0, 6.2832, 0, 1.57), at(p, 0, Math.PI).multiply(t.rX(Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(1, 0.4, 1)), true); }
       for (const x of [0.10, 0.30, 0.68]) bolt(pt(x, 0.705, 0.004), 0, yaw(x)); box('steel', [0, 0.500, -1.74], [0.10, 0.10, 0.22], false); box('dark', [0, 0.500, -1.852], [0.056, 0.056, 0.003], false); cyl('chrome', 0.024, 0.024, 0.04, at([0, 0.575, -1.90]), false, 14); box('steel', [0, 0.528, -1.88], [0.055, 0.022, 0.10], false); t.shackle([0.30, 0.520, -1.82], 0.032, -1); box('dark', [0, 0.62, -1.58], [1.30, 0.18, 0.16], false);
       if (o.rb > 1) carrier(t, K); if (o.rb > 2) { ladder(t, 0.500, -1.705, -1.650, 0.76, 1.735, 0.105, 5); can(t, [0.800, 1.330, -0.72], 'canBlk', 0, 0.045, 0.150, 0.105); box('steel', [0.752, 1.330, -0.72], [0.02, 0.40, 0.26], false); }
     },
     extra(t, o) { if (o.fb) { // tread plate on the corners, flaps behind the wheels
         const { P, R, sf } = t, w = sf.wing, z = sf.zToU; if (o.fl) { const l = rpoly([[z(1.500), 0.830, 0.01], [z(1.505), 1.060, 0.02], [z(1.230), 1.066, 0.02], [z(1.300), 0.985, 0.02], [z(1.430), 0.940, 0.02]]); P('trim2', w, l, null, { off: 0.004, bevel: 0.002, skirt: 0.005 }); for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const u = z(1.480) + i * 0.034 + (j & 1) * 0.017, y = 0.86 + j * 0.044; if (inLoop(inset(l, 0.014), u, y)) R('bolt', w, [[u - 0.008, y - 0.008], [u + 0.008, y + 0.008]], { w: 0.006, h: 0.002, off: 0.004, profile: 'flat' }); } const g = rpoly([[GE - 0.012, 0.76, 0.01], [GE - 0.012, 1.05, 0.02], [GE - 0.135, 1.05, 0.03], [GE - 0.135, 0.76, 0.01]]); P('trim2', sf.body, g, null, { off: 0.003, bevel: 0.002, skirt: 0.005 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const u = GE - 0.118 + i * 0.030 + (j & 1) * 0.013, y = 0.785 + j * 0.039; R('bolt', sf.body, [[u - 0.008, y - 0.008], [u + 0.008, y + 0.008]], { w: 0.006, h: 0.002, off: 0.003, profile: 'flat' }); } }
         flaps(t, [[0.70, 0.20, 0.50, 0.655], [0.70, 0.20, 0.56, -1.560]]); } } };
   const kit = (Q, o) => kitOf(Q, sf, K, o);
   return { sf, build, kit, K, wheel: (Q, o) => wheelOf(Q, Object.assign({ r: WR, w: 0.200, rr: 0.196, style: 'y', n: 5, face: 'silverDk', dish: 0.03, lugs: 5 }, o)) };
 })();
 // ================= Seven-seat wagon: 4850 x 1875 x 1895, wheelbase 2790, tyres 265/65 R17 =================
 CAR.buga = (() => {
   const ZF = 1.395, ZR = -1.395, WR = 0.388, HM = spline([[0.60, 1.312], [0.85, 1.300], [1.10, 1.280], [1.40, 1.248], [1.70, 1.202], [1.95, 1.146], [2.10, 1.098], [2.22, 1.045], [2.35, 0.97]]);
   const sf = surfaces({ hw: 0.905, yr: 0.8, wf: [1.05, 1.95], wr: [1.35, 2.15], uz: [1.05, 0.98],
     plan: [[0, 2.262], [0.16, 2.260], [0.32, 2.248], [0.46, 2.222], [0.58, 2.178], [0.69, 2.108], [0.78, 2.018], [0.848, 1.905], [0.886, 1.780], [0.902, 1.630], [0.905, 1.45], [0.905, 1.2], [0.905, 0.9], [0.905, 0.5], [0.905, 0.1], [0.905, -0.3], [0.905, -0.7], [0.905, -1.1], [0.905, -1.5], [0.904, -1.80], [0.900, -1.98], [0.886, -2.125], [0.850, -2.235], [0.780, -2.300], [0.670, -2.335], [0.52, -2.352], [0.35, -2.361], [0.17, -2.365], [0, -2.366]],
     side: [[0.38, -0.035], [0.50, -0.012], [0.65, 0], [0.85, 0], [1.00, -0.004], [1.12, -0.014], [1.20, -0.028], [1.27, -0.048], [1.40, -0.086], [1.55, -0.132], [1.66, -0.168], [1.80, -0.216]],
     front: [[0.40, -0.05], [0.60, -0.02], [0.80, 0], [0.90, -0.008], [1.00, -0.040], [1.08, -0.090], [1.16, -0.165], [1.35, -0.38], [1.80, -0.9]], rear: [[0.38, 0], [0.80, 0], [1.00, 0.004], [1.15, -0.012], [1.25, -0.036], [1.40, -0.092], [1.55, -0.158], [1.68, -0.220], [1.80, -0.28]].map(p => [p[0], -Math.abs(p[1])]),
     sculpt: (z, y) => { let d = 0.010 * smooth(0.750, 0.715, y) * smooth(0.95, 0.80, z) * smooth(-1.10, -0.95, z); for (const a of [ZF, ZR]) d += 0.020 * smooth(0.80, 0.55, Math.abs(z - a)) * smooth(1.12, 0.95, y); d += 0.006 * Math.exp(-Math.pow((y - 1.085) / 0.05, 2)); return [d, 0]; },
     wingTop: pwl([[0, 1.080], [0.45, 1.082], [0.65, 1.098], [0.85, 1.128], [1.10, 1.165], [1.40, 1.198], [1.80, 1.224], [2.30, 1.245], [9, 1.25]]), wingR: (u) => lerp(0.045, 0.085, smooth(0.6, 1.3, u)),
     hood: (x, z) => { const a = Math.abs(x); return HM(z) - 0.035 * a * a - lerp(0.020, 0.060, smooth(2.1, 1.0, z)) * smooth(0.50, 0.90, a) + 0.010 * Math.exp(-Math.pow((a - lerp(0.58, 0.44, smooth(1.0, 2.1, z))) / 0.09, 2)); },
     topZ: [[-2.4, 1.700], [-2.0, 1.735], [-1.5, 1.762], [-0.9, 1.780], [-0.4, 1.778], [0.0, 1.756], [0.25, 1.722], [0.6, 1.65]], topR: () => 0.075,
     roof: (x, z) => 1.812 - 0.050 * x * x - 0.115 * Math.pow(Math.max(0, z + 0.35), 2) - 0.045 * Math.pow(Math.max(0, -0.9 - z), 2),
     scr: { b: [1.300, 0.990], eb: [1.262, 0.735], t: [1.735, 0.325], et: [1.692, 0.215], bulge: 0.020 } });
   const { zToU, body, wing, top } = sf, U = sf.U, uF = zToU(ZF), uR = zToU(ZR), GE = U - 0.688;
   const PF = planCurve([[0, 2.362], [0.22, 2.356], [0.42, 2.332], [0.58, 2.286], [0.72, 2.205], [0.83, 2.090], [0.900, 1.955], [0.930, 1.820], [0.936, 1.700]]), PRr = planCurve([[0, -2.488], [0.30, -2.484], [0.55, -2.468], [0.74, -2.425], [0.860, -2.345], [0.920, -2.225], [0.936, -2.080], [0.936, -1.915]]);
   const bmp = bumperMap(PF, [[0.38, -0.10], [0.44, -0.045], [0.52, -0.012], [0.60, 0], [0.74, 0], [0.82, -0.012], [0.87, -0.040], [0.905, -0.085]]), rb = bumperMap(PRr, [[0.38, -0.09], [0.44, -0.045], [0.52, -0.012], [0.60, 0], [0.70, 0], [0.76, -0.010], [0.80, -0.035], [0.83, -0.07]], -1);
   const AF = arch(uF, 0.440, 0.470, 0.905, 0.42, 2.5), AFo = arch(uF, 0.545, 0.590, 1.030, 0.42, 2.5), AR = arch(uR, 0.470, 0.440, 0.900, 0.42, 2.5), ARo = arch(uR, 0.590, 0.540, 1.025, 0.42, 2.5);
   const W1 = onSide(sf, [[0.660, 1.236, 0.04], [0.470, 1.440, 0.4], [0.250, 1.598, 0.16], [0.020, 1.648, 0.3], [-0.262, 1.662, 0.025], [-0.262, 1.240, 0.025]]), W2 = onSide(sf, [[-0.340, 1.240, 0.025], [-0.340, 1.664, 0.025], [-1.085, 1.662, 0.025], [-1.085, 1.246, 0.025]]), W3 = onSide(sf, [[-1.165, 1.248, 0.03], [-1.165, 1.660, 0.03], [-1.905, 1.640, 0.07], [-1.985, 1.500, 0.10], [-1.900, 1.345, 0.10], [-1.640, 1.256, 0.08]]);
   const LAMP = rpoly([[0.602, 0.897, 0.02], [0.628, 0.960, 0.05], [0.700, 1.050, 0.08], [0.820, 1.098, 0.08], [1.040, 1.142, 0.05], [1.215, 1.166, 0.012], [1.165, 1.105, 0.05], [1.075, 0.990, 0.10], [1.010, 0.899, 0.03]]), GR = half([[0, 1.050, 0], [0.420, 1.046, 0.035], [0.462, 1.010, 0.03], [0.425, 0.880, 0.045], [0, 0.868, 0]]);
   const TAIL = rpoly([[GE - 0.010, 1.420, 0.008], [GE - 0.085, 1.408, 0.05], [GE - 0.175, 1.260, 0.12], [GE - 0.222, 1.120, 0.06], [GE - 0.215, 1.020, 0.03], [GE - 0.010, 1.012, 0.008]]);
   function build(Q, lin, o = {}) {
     const t = tools(Q, lin, sf), { P, R, line, box, SB, geo, at, cyl } = t, pl = lin;
     const bn = bonnet(t, { mat: 'paint', lip: [[0, 1.062, 0], [0.42, 1.058, 0.03], [0.50, 1.040, 0.03]], shut: [[0.510, 1.040], [0.600, 1.044], [0.700, 1.072], [0.820, 1.116], [1.040, 1.160], [1.240, 1.200], [1.55, 1.262], [1.90, 1.325], [2.35, 1.400]] });
     const z1 = 0.838, uD = zToU(z1), dF = curve([[uD, 1.220], [uD + 0.004, 1.08], [uD + 0.010, 0.92], [uD + 0.024, 0.76], [uD + 0.040, 0.60], [uD + 0.060, 0.470]], 5), foot = footOf(t, [bn.uS, bn.sS], [[0.790, 0.900], [0.835, 0.850], [0.862, 0.830]]), af = AF.filter(p => p[1] > 0.47);
     P('paint', wing, [[0, 1.058], [0.418, 1.054], ...curve([[0.508, 1.036], [0.600, 1.040], [0.703, 1.068], [0.822, 1.112], [1.040, 1.156], [1.240, 1.196], [1.55, 1.258], [1.90, 1.321], [bn.uS, bn.sS]].filter((p, i, a) => i === a.length - 1 || p[0] < bn.uS - 0.02), 5), ...foot, ...dF.map(p => [p[0] - 0.003, p[1]]), ...rev(af).filter(p => p[0] > uF || p[1] > 0.842), [0.9, 0.838], [0, 0.838], [0, 0.862], ...rev(inset([...GR, [0, 0.95]], -0.004)).filter(p => p[0] > 0.02), [0, 1.056]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4), [inset(LAMP, -0.003)], { bevel: 0.004, skirt: 0.014 });
     line(wing, dF);
     if (!pl) {
       // grille: bright frame, eight blades over black
       P('dark', body, GR, null, { off: -0.055, bevel: 0, skirt: 0, step: 0.06 }); R(o.fb && o.fb !== 3 ? 'gloss' : 'chrome', body, GR, { w: 0.030, h: 0.014, off: 0.001 }); R('trim2', body, inset([...GR, [0, 0.95]], 0.020).filter(p => p[0] > 0.02), { w: 0.012, h: 0.010, off: -0.010 });
       for (const y of [0.915, 0.962, 1.008]) R('trim2', body, [[0, y], [0.435, y]], { w: 0.007, h: 0.014, off: -0.030, profile: 'bar' }); for (let i = 0; i < 5; i++) { const x = i * 0.094 + (i ? 0 : 0); if (x < 0.41) R(o.fb && o.fb !== 3 ? 'satinBlk' : 'silver', body, [[x + (i ? 0.004 : 0), 1.036], [x * 0.965, 0.886]], { w: 0.026, h: 0.022, off: -0.012, mirror: i > 0 }); }
       // headlamps: clear cover over a deep bowl, amber turn signal
       P('lampBack', wing, inset(LAMP, -0.002), null, { off: -0.050, bevel: 0, skirt: 0 }); P('lampChr', wing, inset(LAMP, 0.004), [ring([0.800, 0.985], 0.062, 26), ring([0.985, 1.060], 0.036, 20), ring([0.960, 0.940], 0.026, 18)], { off: -0.030, bevel: 0.004, skirt: 0.02, step: 0.02 }); R('trim2', wing, LAMP, { w: 0.008, h: 0.012, off: -0.004, closed: true });
       for (let i = 0; i < 9; i++) { const x = 0.752 + i * 0.012; R('lens', wing, [[x, 0.985 - Math.sqrt(Math.max(0, 0.0036 - (x - 0.8) ** 2))], [x, 0.985 + Math.sqrt(Math.max(0.0001, 0.0036 - (x - 0.8) ** 2))]], { w: 0.0115, h: 0.012, off: -0.036, profile: 'ridge' }); } P('beam', wing, ring([0.800, 0.985], 0.022, 16), null, { off: -0.020, bevel: 0.006, skirt: 0.008, step: 0.012 }); R('lampChr', wing, ring([0.800, 0.985], 0.062, 26), { w: 0.010, h: 0.010, off: -0.030, closed: true });
       P('amber', wing, ring([0.985, 1.060], 0.036, 20), null, { off: -0.018, bevel: 0.010, skirt: 0.012, step: 0.012 }); P('lens', wing, ring([0.960, 0.940], 0.026, 18), null, { off: -0.024, bevel: 0.008, skirt: 0.01, step: 0.012 }); R('ice', wing, half([[1.180, 1.146, 0], [0.830, 1.076, 0.06], [0.660, 0.985, 0.05], [0.622, 0.912, 0]]), { w: 0.006, h: 0.006, off: -0.022 });
     }
     // the whole side in one skin
     const pil = pillarOf(sf), uP = pil[pil.length - 1][0], row = rowOf(sf, uP + 0.004, U, 90), rowS = row.filter(p => p[0] < GE), ar = AR.filter(p => p[1] > 0.47);
     P('paint', top, [[uD + 0.003, 1.222], [uD - 0.012, 1.252], ...pil.slice(1), ...rowS, [GE, sf.flat('top', GE)], [GE, 0.780], [uR + 0.52, 0.780], ...rev(ar).filter(p => p[0] < uR || p[1] > 0.780), [uR - 0.44, 0.440], [uD + 0.070, 0.440], ...rev(dF).slice(0, -1).map(p => [p[0] + 0.003, p[1]])], [W1, W2, W3, inset(TAIL, -0.002)], { bevel: (p) => p[1] > sf.end('top', Math.min(p[0], U)) ? 0 : 0.004, skirt: (p) => p[1] > sf.end('top', Math.min(p[0], U)) ? 0.002 : 0.015 });
     const d2 = zToU(-0.300), d3 = zToU(-1.125); line(top, curve([[d2, 1.690], [d2, 1.20], [d2, 0.90], [d2 + 0.004, 0.62], [d2 + 0.012, 0.462]], 5)); line(top, curve([[d3, 1.690], [d3, 1.30], [d3 + 0.004, 1.15], [d3 - 0.040, 1.02], [d3 - 0.115, 0.86], [d3 - 0.150, 0.72], [d3 - 0.160, 0.60]], 5)); line(body, [[uD + 0.062, 0.462], [d3 - 0.17, 0.462]]); line(top, curve([[pil[2][0] + 0.024, pil[2][1]], [pil[7][0] + 0.024, pil[7][1]], [uP + 0.03, 1.702], [zToU(-0.10), 1.708], [d2, 1.702], [d3, 1.700]], 6), false, 0.004);
     for (const w of [W1, W2, W3]) pane(t, top, w, { w: 0.013 }); if (!pl) { R('gloss', top, [[zToU(-0.93), 1.252], [zToU(-0.93), 1.655]], { w: 0.020, h: 0.004, off: -0.008 }); const G = Array.from({ length: 50 }, (_, i) => { const u = lerp(uP + 0.01, GE - 0.02, i / 49); return [u, sf.end('top', u) - 0.012]; }); line(top, G, false, 0.009); }
     roofSheet(t, 'paint', row); P('paint', top, [[GE - 0.003, 1.690], ...row.filter(p => p[0] > GE - 0.003), [U, 1.690]], null, { bevel: 0, skirt: 0.004 });
     { const lo = [[bn.uS, bn.sS], ...foot].map(q => { const p = wing(...q); return [p[0] - 0.003, p[1] - 0.004, p[2] + 0.008]; }), hi = [0, 0.02, 0.05, 0.08].map(k => { const p = top(...sf.sideS(lerp(sf.C.eb[1], sf.C.et[1], k) - 0.01, lerp(sf.C.eb[0], sf.C.et[0], k))); return [p[0] - 0.012, p[1] - 0.02, p[2]]; }), n = 3, m = (a, b) => { const f = clamp01(a) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; return [0, 1, 2].map(k => lerp(lerp(lo[i][k], lo[i + 1][k], q), lerp(hi[i][k], hi[i + 1][k], q), b)); }; sheet(t.bk('well'), m, 8, 2); }
     // tail door
     P('paint', top, [[U, 0.700], [GE + 0.004, 0.700], [GE + 0.004, 1.218], [U, 1.212]], null, { bevel: 0.005, skirt: 0.014 });
     P('gloss', top, half([[U, 1.688, 0], [GE + 0.010, 1.684, 0.03], [GE + 0.004, 1.224, 0.02], [U, 1.218, 0]]), null, { off: 0.000, bevel: 0.003, skirt: 0.012, step: 0.04 }); P('glassR', top, half([[U, 1.655, 0], [GE + 0.105, 1.648, 0.05], [GE + 0.080, 1.262, 0.05], [U, 1.256, 0]]), null, { off: 0.0015, bevel: 0.001, skirt: 0.002, step: 0.05 });
     if (!pl) {
       const ch = half([[U, 1.030, 0], [U - 0.330, 1.024, 0.012], [U - 0.395, 1.000, 0.01], [U - 0.330, 0.990, 0.012], [U, 0.994, 0]]); P('chrome', body, ch, null, { off: 0.012, bevel: 0.006, skirt: 0.014 }); line(body, half([[U, 0.735, 0], [U - 0.300, 0.745, 0.05], [U - 0.375, 0.985, 0.02]]), false, 0.004); if (!(o.rb > 1)) P('plate', (a, b) => [-a, b, -2.378], rect(-0.255, 0.855, 0.255, 0.980, 0.008), null, { bevel: 0.004, skirt: 0.016, step: 0.06, mirror: false });
       P('trim2', (a, b) => { const p = body(U + a, b); return p; }, rect(0.500, 0.880, 0.600, 0.955, 0.012), null, { off: 0.001, bevel: 0.002, skirt: 0.004, mirror: false }); SB('paint', [0.548, 0.930, -2.362], [0.046, 0.014, 0.010], { e: 0.4, mirror: false });
       // lamps at the back
       P('tailDk', body, TAIL, null, { off: 0.004, bevel: 0.008, skirt: 0.016 }); P('tail', body, rpoly([[GE - 0.022, 1.402, 0.01], [GE - 0.070, 1.396, 0.03], [GE - 0.128, 1.290, 0.08], [GE - 0.150, 1.232, 0.02], [GE - 0.022, 1.228, 0.01]]), null, { off: 0.010, bevel: 0.006, skirt: 0.008 }); P('tailBar', body, rpoly([[GE - 0.034, 1.385, 0.01], [GE - 0.060, 1.382, 0.02], [GE - 0.092, 1.300, 0.05], [GE - 0.106, 1.250, 0.012], [GE - 0.034, 1.246, 0.01]]), null, { off: 0.0145, bevel: 0.004, skirt: 0.004, step: 0.016 });
       for (const [y0, y1, w] of [[1.128, 1.212, 0.176], [1.032, 1.114, 0.194]]) P('smokeLt', body, rect(GE - w, y0, GE - 0.024, y1, 0.036), null, { off: 0.010, bevel: 0.009, skirt: 0.008, step: 0.018 });
       SB('tail', [0, 1.752, -2.150], [0.170, 0.012, 0.012], { e: 0.4, mirror: false }); R('trim', top, [[U + 0.36, 1.275], [U + 0.02, 1.262]], { w: 0.016, h: 0.020, mirror: false });
       P('amber', body, rect(zToU(0.945) - 0.018, 0.990, zToU(0.945) + 0.018, 1.022, 0.008), null, { off: 0.003, bevel: 0.004, skirt: 0.006, step: 0.012 }); line(body, rect(zToU(-1.72) - 0.075, 1.040, zToU(-1.72) + 0.075, 1.190, 0.045), true);
       // rails along the roof
       const rl = (x) => { const y = (z) => sf.roof(x, z); t.duct('T|satinBlk', [[x, y(0.02) + 0.006, 0.02, 0.040, 0.020], [x, y(-0.08) + 0.050, -0.08, 0.040, 0.034], [x, y(-0.30) + 0.068, -0.30, 0.038, 0.032], [x, y(-1.0) + 0.074, -1.0, 0.038, 0.032], [x, y(-1.55) + 0.066, -1.55, 0.038, 0.032], [x, y(-1.78) + 0.046, -1.78, 0.040, 0.034], [x, y(-1.90) + 0.004, -1.90, 0.040, 0.020]], true, 12); for (const z of [-0.62, -1.30]) box('T|satinBlk', [x, y(z) + 0.034, z], [0.032, 0.06, 0.09], true); }; rl(0.600);
     }
     // moulded arches: body colour from the factory, black and riveted with the kit
     { const f = o.fl || 0, off = [0.026, 0.060, 0.080][f], mat = f ? 'flareK' : 'paint', q = { bolts: f ? 0.0085 : 0, bevel: f === 2 ? 0.006 : f ? 0.014 : 0.022 }; flare(t, mat, body, AFo.filter(p => p[1] > 0.46 && (p[0] > uF || p[1] > 0.80)), AF.filter(p => p[1] > 0.46 && (p[0] > uF || p[1] > 0.80)), off, q); flare(t, mat, body, ARo.filter(p => p[1] > 0.46), AR.filter(p => p[1] > 0.46), off, q); }
     handle(t, -0.180, 1.105, { w: 0.080, h: 0.026, mat: 'chrome', dish: 'paint' }); handle(t, -1.005, 1.112, { w: 0.080, h: 0.026, mat: 'chrome', dish: 'paint' }); windscreen(t, { cowlX: 0.77, head: 'paint' });
     mirrorOf(t, { c: [1.020, 1.292, 0.555], h: [0.112, 0.078, 0.082], rake: 0.30, e: 0.62, mat: 'paint', arm: [0.885, 1.236, 0.600], armH: [0.055, 0.022, 0.045], armUp: 0.2 });
     if (!pl) {
       const it = half([[0, 0.700, 0], [0.400, 0.700, 0.02], [0.418, 0.570, 0.02], [0, 0.565, 0]]), fg = rpoly([[0.590, 0.668, 0.012], [0.905, 0.676, 0.02], [0.840, 0.606, 0.03], [0.590, 0.602, 0.02]]);
       P('F|paint', bmp, [...half([[0, 0.862, 0], [0.55, 0.868, 0.05], [PF.max, 0.892, 0.01], [PF.max - 0.02, 0.70, 0.08], [PF.max - 0.16, 0.50, 0.12], [0.95, 0.425, 0.05], [0, 0.405, 0]]), ...rev(it)], [fg], { bevel: 0.008, skirt: 0.035 }); P('F|dark', bmp, it, null, { off: -0.05, bevel: 0, skirt: 0, step: 0.06 }); for (let i = 0; i < 3; i++) R('F|trim', bmp, [[0, 0.600 + i * 0.034], [0.405, 0.600 + i * 0.034]], { w: 0.010, h: 0.030, off: -0.030, profile: 'bar' });
       P('F|trim2', bmp, inset(fg, -0.01), null, { off: -0.030, bevel: 0, skirt: 0 }); P('F|fog', bmp, rpoly([[0.672, 0.664, 0.010], [0.885, 0.668, 0.015], [0.830, 0.612, 0.02], [0.672, 0.610, 0.010]]), null, { off: -0.012, bevel: 0.006, skirt: 0.014 }); line(bmp, half([[0.10, 0.415, 0], [0.13, 0.470, 0.01], [0.24, 0.470, 0.01], [0.27, 0.418, 0]]));
       P('F|paint', flat(0.858), [[0, 2.16], [0.52, 2.12], [0.78, 1.96], [0.86, 1.78], ...[1, 0.85, 0.7, 0.55, 0.4, 0.25, 0].map(k => { const p = PF(PF.max * k); return [Math.max(0, p[0] - 0.045 * p[2]), p[1] - 0.045 * p[3]]; })], null, { bevel: 0, skirt: 0, step: 0.06 });
       const rr = rect(0.735, 0.580, 0.930, 0.690, 0.012); P('R|paint', rb, half([[0, 0.812, 0], [PRr.max, 0.815, 0.01], [PRr.max - 0.03, 0.60, 0.08], [PRr.max - 0.18, 0.450, 0.10], [0, 0.410, 0]]), [rr], { bevel: 0.010, skirt: 0.05 }); P('R|tail', rb, rr, null, { off: -0.004, bevel: 0.005, skirt: 0.02 }); P('R|trim2', rb, half([[0, 0.795, 0], [0.700, 0.795, 0.01], [0.690, 0.750, 0.02], [0, 0.745, 0]]), null, { off: 0.003, bevel: 0.003, skirt: 0.006 }); for (let i = 0; i < 3; i++) R('R|trim', rb, [[0, 0.758 + i * 0.012], [0.68, 0.758 + i * 0.012]], { w: 0.005, h: 0.002, off: 0.003, profile: 'flat' }); line(rb, half([[0, 0.520, 0], [0.62, 0.528, 0.03], [0.68, 0.445, 0]]));
       P('R|paint', flat(0.800), [[0, -2.33], ...[0, 0.2, 0.4, 0.6, 0.8, 1].map(k => { const p = PRr(PRr.max * k); return [Math.max(0, p[0] - 0.036 * Math.abs(p[2])), p[1] + 0.036 * Math.abs(p[3])]; }), [0.86, -1.95], [0.80, -2.26]], null, { bevel: 0, skirt: 0, step: 0.06 });
       SB('S|satinBlk', [0.965, 0.395, -0.02], [0.085, 0.026, 0.880], { e: 0.24 }); for (let i = 0; i < 9; i++) box('S|trim2', [0.985, 0.423, -0.70 + i * 0.17], [0.085, 0.004, 0.10], true); for (const z of [0.6, -0.6]) box('S|dark', [0.86, 0.42, z], [0.16, 0.03, 0.05], true); R('trim2', body, [[uD + 0.07, 0.448], [uR - 0.45, 0.448]], { w: 0.030, h: 0.008, off: 0.002, profile: 'bar' }); flaps(t, [[0.80, 0.22, 0.50, 0.905], [0.80, 0.22, 0.50, -1.880]]);
     }
     underside(t, { axles: [ZF, ZR], r: 0.50, x0: 0.58, x1: 0.885, y: 0.43, fl: 0.46, rail: [1.90, -2.05], cutF: o.fb === 1 || o.fb === 2 || o.fb === 4, cutR: o.rb > 0 }); return t.B;
   }
   const K = {
     roof: { w: 0.640, y: 1.785, z0: 0.120, z1: -1.950, legs: 4 }, brow: [1.775, 0.24], pil: [0.800, 1.315, 0.800], vent: 1.45, step: { x: 0.985, y: 0.400, z0: 0.84, z1: -0.86 }, tubeF: [0.50, 0.50, 1.06, 2.47], spare: [0.10, 1.090, -2.640], pivot: [-0.72, 0.800, -2.540],
     snork: { path: [[-0.918, 1.045, 1.28, 0.030, 0.012], [-0.938, 1.055, 1.22, 0.056, 0.080], [-0.952, 1.080, 1.10, 0.066, 0.100], [-0.948, 1.130, 0.98, 0.064, 0.098], [-0.922, 1.215, 0.86, 0.060, 0.090], [-0.880, 1.360, 0.68, 0.056, 0.078], [-0.830, 1.530, 0.46, 0.054, 0.072], [-0.790, 1.680, 0.30, 0.056, 0.070], [-0.780, 1.790, 0.23, 0.070, 0.074]], bolts: [[-0.990, 1.07, 1.12], [-0.986, 1.13, 1.00]] },
     can: (i) => [0.640 - i * 0.185, 1.010, -2.630],
     front(t, o) {
       const { P, R, box, tube, bolt, lamp, bar } = t, sh = shell(t, 'steel', { cols: [[0, 2.440], [0.460, 2.440], [0.600, 2.370], [0.800, 2.200], [0.930, 1.960], [0.955, 1.800]], top: [[0, 0.850], [0.460, 0.850], [0.600, 0.862], [0.800, 0.870], [0.930, 0.872], [0.955, 0.870]], bot: [[0, 0.610], [0.460, 0.610], [0.600, 0.620], [0.800, 0.680], [0.930, 0.750], [0.955, 0.765]], depth: 0.24 }), { F, zf, yaw, pt } = sh;
       const K0 = [[0, 0.568, 2.386], [0.450, 0.568, 2.386], [0.590, 0.580, 2.318]], K1 = [[0, 0.420, 2.255], [0.420, 0.420, 2.255], [0.540, 0.470, 2.200]], K2 = [[0, 0.385, 1.90], [0.400, 0.385, 1.90], [0.520, 0.440, 1.88]]; t.fold('steel2', K0, K1, [0, 0.7, 1.7]); t.fold('steel2', K1, K2, [0, 0.9, 2.0]); for (let i = 0; i < 4; i++) box('dark', [0.06 + i * 0.108, 0.494, 2.3225], [0.062, 0.040, 0.004], true, -0.86);
       P('dark', F, rpoly([[0.500, 0.782, 0.02], [0.800, 0.806, 0.03], [0.780, 0.716, 0.03], [0.520, 0.690, 0.02]]), null, { off: 0.002, bevel: 0.001, skirt: 0.003 }); R('steel', F, rpoly([[0.500, 0.782, 0.02], [0.800, 0.806, 0.03], [0.780, 0.716, 0.03], [0.520, 0.690, 0.02]]), { w: 0.012, h: 0.010, closed: true }); for (let i = 0; i < 4; i++) { const x = 0.560 + i * 0.062; lamp(pt(x, 0.742 + i * 0.006, 0.010), 0.025, yaw(x), true, 0, 'wlamp'); }
       P('plate', (a, b) => [a, b, 2.449], rect(-0.260, 0.655, 0.260, 0.770, 0.008), null, { bevel: 0.004, skirt: 0.012, step: 0.06, mirror: false }); for (const [x, y] of [[0.43, 0.825], [0.43, 0.635], [0.64, 0.650], [0.90, 0.850]]) bolt(pt(x, y, 0.004), 0, yaw(x)); t.shackle([0.385, 0.560, 2.450], 0.036);
       if (o.fb === 2) { tube('steel', [[0.560, 0.880, 2.330], [0.470, 0.960, 2.395], [0.380, 1.000, 2.410], [0, 1.000, 2.420]], 0.025, true, 0.09); tube('steel', [[0.300, 0.870, 2.380], [0.330, 0.995, 2.405]], 0.018, true); } if (o.fb === 2 || o.lt === 4) bar([0, 0.918, 2.440], 0.60, 0.060, 0, false, 0, 'wlamp');
       if (o.winch) { box('chrome', [0, 0.585, 2.420], [0.26, 0.060, 0.016], false, -0.5); box('dark', [0, 0.588, 2.430], [0.17, 0.024, 0.008], false, -0.5); t.shackle([0, 0.520, 2.455], 0.026, 1, false); } box('dark', [0, 0.70, 2.02], [1.50, 0.26, 0.24], false);
     },
     rear(t, o) {
       const { P, box, tube, bolt, cyl, at, cube } = t, sh = shell(t, 'steel', { sg: -1, cols: [[0, 2.545], [0.560, 2.545], [0.780, 2.470], [0.900, 2.300], [0.950, 2.080], [0.955, 1.960]], top: [[0, 0.780], [0.560, 0.780], [0.780, 0.790], [0.900, 0.800], [0.950, 0.805], [0.955, 0.805]], bot: [[0, 0.560], [0.560, 0.560], [0.780, 0.585], [0.900, 0.640], [0.950, 0.690], [0.955, 0.710]], depth: 0.20 }), { pt, yaw } = sh;
       { const p = pt(0.700, 0.680, 0.010); cube(p, 0.085, Math.PI + yaw(0.700), true, 0, 'wlamp'); } for (const x of [0.10, 0.50, 0.86]) bolt(pt(x, 0.762, 0.004), 0, yaw(x)); { const p = pt(0.830, 0.700, 0.006); box('tail', p, [0.090, 0.050, 0.012], true, 0, yaw(0.830)); }
       box('steel', [0, 0.500, -2.470], [0.12, 0.12, 0.24], false); box('dark', [0, 0.500, -2.592], [0.066, 0.066, 0.003], false); t.shackle([0.400, 0.600, -2.585], 0.036, -1); tube('steel', [[0.800, 0.800, -2.420], [0.800, 0.905, -2.400], [0.955, 0.905, -2.120], [0.965, 0.800, -2.000]], 0.022, true, 0.07); box('dark', [0, 0.66, -2.24], [1.54, 0.20, 0.20], false);
       if (o.rb > 1) carrier(t, K); if (o.rb > 2) { ladder(t, -0.560, -2.440, -2.160, 0.83, 1.850, 0.115, 6); box('steel', [0.640, 0.830, -2.620], [0.22, 0.03, 0.20], false); box('steel', [0.640, 0.930, -2.520], [0.20, 0.20, 0.02], false); can(t, [0.640, 1.010, -2.630]); }
     },
     lt4(t, o, Y, z) { const { bar, P, fold, box } = t, r = K.roof; if (o.rf) { const w = r.w + 0.03, y0 = Y - 0.105, y1 = Y + 0.075; fold('steel2', [[0, y0, z + 0.150], [w - 0.10, y0, z + 0.130], [w, y0, z - 0.02]], [[0, y1, z + 0.035], [w - 0.10, y1, z + 0.020], [w, y1, z - 0.10]], [0, Y, z - 0.5]); fold('steel2', [[0, y1, z + 0.035], [w - 0.10, y1, z + 0.020], [w, y1, z - 0.10]], [[0, y1, z - 0.05], [w - 0.10, y1, z - 0.07], [w, y1, z - 0.18]], [0, Y - 1, z]); for (const s of [1, -1]) bar([s * 0.390, Y - 0.005, z + 0.100], 0.30, 0.062, 0, false, -0.60, 'wlamp'); fold('steel2', [[w, y0 + 0.02, z - 0.02], [w, y0 + 0.05, r.z1]], [[w, y1, z - 0.10], [w, y1 - 0.02, r.z1 + 0.04]], [0, Y, z - 1]); for (let i = 0; i < 9; i++) t.cyl('dark', 0.018, 0.018, 0.003, t.at([w + 0.001, Y - 0.010, z - 0.24 - i * 0.19], 0, 0, Math.PI / 2), true, 14); } else { bar([0.36, Y + 0.05, z + 0.03], 0.34, 0.062, 0, true, 0, 'wlamp'); box('steel', [0.36, Y + 0.01, z], [0.03, 0.06, 0.03], true); } } };
   const kit = (Q, o) => kitOf(Q, sf, K, o);
   return { sf, build, kit, K, wheel: (Q, o) => wheelOf(Q, Object.assign({ r: WR, w: 0.262, rr: 0.222, style: 'spoke', n: 6, s0: 0.13, s1: 0.21, dish: 0.035, lugs: 6 }, o)) };
 })();
 // ================= Wide crew-cab pickup: 5910 x 2210 x 2040, wheelbase 3685 =================
 CAR.nachin = (() => {
   const ZF = 1.830, ZR = -1.855, WR = 0.4445, HM = spline([[1.00, 1.535], [1.30, 1.518], [1.60, 1.492], [1.90, 1.455], [2.20, 1.408], [2.42, 1.362], [2.56, 1.322], [2.66, 1.275], [2.75, 1.21]]);
   const sf = surfaces({ hw: 1.015, yr: 0.8, wf: [1.60, 2.35], wr: [1.30, 2.60], uz: [1.05, 1.15], bedTop: () => 1.520, bedY: 1.526,
     plan: [[0, 2.702], [0.20, 2.700], [0.38, 2.692], [0.54, 2.672], [0.68, 2.636], [0.80, 2.572], [0.895, 2.476], [0.960, 2.350], [0.998, 2.195], [1.013, 2.020], [1.015, 1.80], [1.015, 1.5], [1.015, 1.1], [1.015, 0.7], [1.015, 0.3], [1.015, -0.1], [1.015, -0.5], [1.015, -0.9], [1.015, -1.3], [1.015, -1.7], [1.015, -2.1], [1.014, -2.45], [1.010, -2.74], [0.998, -2.915], [0.965, -3.020], [0.895, -3.068], [0.770, -3.082], [0.58, -3.088], [0.38, -3.091], [0.18, -3.092], [0, -3.092]],
     side: [[0.45, -0.045], [0.60, -0.018], [0.75, -0.004], [0.90, 0], [1.10, -0.002], [1.25, -0.010], [1.38, -0.026], [1.46, -0.048], [1.52, -0.076], [1.62, -0.120], [1.75, -0.176], [1.88, -0.232], [2.00, -0.284]],
     front: [[0.45, -0.05], [0.70, -0.010], [0.90, 0], [1.10, -0.004], [1.25, -0.022], [1.32, -0.050], [1.45, -0.13], [2.0, -0.5]], rear: [[0.45, -0.02], [0.80, 0], [1.10, 0], [1.40, -0.006], [1.52, -0.014], [2.0, -0.04]],
     sculpt: (z, y, x) => { let d = 0; for (const a of [ZF, ZR]) { const r = Math.pow(Math.pow(Math.abs(z - a) / 0.62, 2.6) + Math.pow(Math.max(0, y - 0.45) / 0.68, 2.6), 1 / 2.6); d += 0.026 * (1 - smooth(1.05, 1.45, r)) * smooth(1.46, 1.28, y); } const m = smooth(1.05, 0.85, z) * smooth(-1.02, -0.85, z); d += m * (-0.014 * Math.exp(-Math.pow((y - 0.86) / 0.07, 2))); const g = z < -3.0 ? -0.012 * smooth(0.84, 0.78, x) * (smooth(1.14, 1.10, y) - smooth(1.36, 1.40, y)) : 0; return [d, -g * 0]; },
     wingTop: pwl([[0, 1.300], [0.55, 1.302], [0.80, 1.312], [1.05, 1.330], [1.35, 1.366], [1.75, 1.410], [2.20, 1.444], [2.60, 1.468], [9, 1.475]]), wingR: (u) => lerp(0.035, 0.062, smooth(0.8, 1.5, u)),
     hood: (x, z) => { const a = Math.abs(x), r = smooth(2.5, 1.5, z); return HM(z) - 0.018 * a * a - 0.030 * smooth(0.46, 0.60, a) * smooth(2.66, 2.40, z) - 0.034 * r * smooth(0.74, 0.96, a) - 0.010 * smooth(0.30, 0.22, a) * smooth(2.35, 1.9, z); },
     topZ: [[-1.15, 1.955], [-0.9, 1.978], [-0.5, 1.992], [0.0, 1.985], [0.35, 1.962], [0.60, 1.925], [0.9, 1.86]], topR: () => 0.060,
     roof: (x, z) => 2.030 - 0.038 * x * x - 0.085 * Math.pow(Math.max(0, z + 0.05), 2) - 0.09 * Math.pow(Math.max(0, -0.6 - z), 2),
     scr: { b: [1.545, 1.365], eb: [1.505, 1.140], t: [1.972, 0.665], et: [1.938, 0.560], bulge: 0.020 } });
   const { zToU, body, wing, top, bed } = sf, U = sf.U, uF = zToU(ZF), uR = zToU(ZR), ZC = -1.060, GAP = zToU(-1.085), GE = U - 0.800;
   const PF = planCurve([[0, 2.780], [0.30, 2.772], [0.52, 2.742], [0.70, 2.680], [0.85, 2.580], [0.965, 2.450], [1.040, 2.300], [1.070, 2.160]]), PRr = planCurve([[0, -3.165], [0.35, -3.162], [0.65, -3.150], [0.86, -3.112], [0.985, -3.030], [1.050, -2.900], [1.070, -2.760], [1.072, -2.640], [1.070, -2.470]]);
   const bmp = bumperMap(PF, [[0.38, -0.12], [0.46, -0.05], [0.56, -0.010], [0.65, 0], [0.78, 0], [0.84, -0.018], [0.875, -0.05]]), rb = bumperMap(PRr, [[0.48, -0.09], [0.55, -0.045], [0.62, -0.010], [0.70, 0], [0.82, 0], [0.87, -0.012], [0.90, -0.035]], -1);
   const AF = arch(uF, 0.455, 0.550, 1.035, 0.50, 2.7), AFo = arch(uF, 0.550, 0.650, 1.175, 0.50, 2.7), AR = arch(uR, 0.545, 0.545, 1.075, 0.50, 2.7), ARo = arch(uR, 0.645, 0.640, 1.215, 0.50, 2.7);
   const W1 = onSide(sf, [[0.945, 1.420, 0.04], [0.520, 1.832, 0.25], [0.360, 1.900, 0.12], [0.090, 1.918, 0.02], [0.060, 1.486, 0.02], [0.420, 1.480, 0.05], [0.500, 1.420, 0.05]]), W2 = onSide(sf, [[-0.030, 1.488, 0.02], [0.000, 1.920, 0.02], [-0.700, 1.916, 0.05], [-0.800, 1.820, 0.08], [-0.825, 1.500, 0.05]]);
   const LAMP = rpoly([[0.690, 1.268, 0.006], [0.930, 1.276, 0.02], [1.115, 1.252, 0.035], [1.080, 0.985, 0.04], [1.020, 0.930, 0.03], [0.690, 0.925, 0.006]]), TAIL = rpoly([[GE - 0.012, 1.395, 0.015], [GE - 0.195, 1.392, 0.04], [GE - 0.320, 1.380, 0.03], [GE - 0.255, 1.030, 0.06], [GE - 0.200, 1.005, 0.03], [GE - 0.012, 1.005, 0.015]]);
   const MOUTH = half([[0, 1.262, 0], [0.640, 1.258, 0.02], [0.655, 0.945, 0.02], [0, 0.938, 0]]);
   function build(Q, lin, o = {}) {
     const t = tools(Q, lin, sf), { P, R, line, box, SB, geo, at, cyl, comb } = t, pl = lin, dec = !lin && !o.plain;
     const bn = bonnet(t, { mat: 'paint', lip: [[0, 1.300, 0], [0.50, 1.300, 0.05], [0.690, 1.293, 0]], shut: [[0.720, 1.292], [0.90, 1.300], [1.110, 1.322], [1.40, 1.372], [1.75, 1.432], [2.10, 1.488], [2.55, 1.560]] });
     const uD = zToU(0.985), dF = curve([[uD - 0.010, 1.452], [uD, 1.300], [uD + 0.020, 1.080], [uD + 0.070, 0.860], [uD + 0.120, 0.700], [uD + 0.140, 0.590]], 5), foot = footOf(t, [bn.uS, bn.sS], [[0.880, 1.235], [0.930, 1.170], [0.955, 1.090], [0.962, 1.020]]), af = AF.filter(p => p[1] > 0.59);
     P('paint', wing, [[0.684, 1.287], ...curve([[0.720, 1.287], [0.90, 1.295], [1.110, 1.317], [1.40, 1.367], [1.75, 1.427], [2.10, 1.483], [bn.uS, bn.sS]].filter((p, i, a) => i === a.length - 1 || p[0] < bn.uS - 0.03), 5), ...foot, ...dF.map(p => [p[0] - 0.003, p[1]]), ...rev(af).filter(p => p[0] > uF || p[1] > 0.868), [1.06, 0.862], [0, 0.862], [0, 0.898], [0.684, 0.905]], [inset(LAMP, -0.003)], { bevel: 0.004, skirt: 0.014 });
     line(wing, dF); if (!pl) { P('paint', wing, [[0, 1.296], [0.690, 1.290], [0.690, 1.272], [0, 1.276]], null, { bevel: 0.003, skirt: 0.010 }); }
     if (!pl) {
       // black mask: frame, honeycomb, plain cross bar, three amber markers
       P('satinBlk', body, [...half([[0, 1.284, 0], [0.684, 1.280, 0], [0.684, 0.908, 0], [0, 0.900, 0]]), ...rev(MOUTH)], null, { off: 0.010, bevel: 0.006, skirt: 0.05 }); P('dark', body, MOUTH, null, { off: -0.060, bevel: 0, skirt: 0, step: 0.06 });
       comb('meshBlk', body, [[-0.01, 0.938], [0.655, 0.945], [0.640, 1.258], [-0.01, 1.262]], 0.086, 0.046, 1.100, { w: 0.0095, h: 0.020, off: -0.022, profile: 'bar' }); P('satinBlk', body, half([[0, 1.142, 0], [0.560, 1.140, 0.012], [0.640, 1.128, 0.012], [0.640, 1.082, 0.012], [0.560, 1.070, 0.012], [0, 1.068, 0]]), null, { off: 0.004, bevel: 0.006, skirt: 0.03 }); R('silverDk', body, half([[0, 0.952, 0], [0.630, 0.958, 0.02], [0.648, 1.000, 0]]), { w: 0.018, h: 0.012, off: 0.004 });
       for (const x of [0, 0.300]) { const f = frame(body, x, 1.268); t.boxM('trim2', [0.125, 0.030, 0.020], at(V.mad(f.p, f.n, 0.012), 0, Math.atan2(f.n[0], f.n[2])), x > 0); t.boxM('amberLit', [0.105, 0.016, 0.006], at(V.mad(f.p, f.n, 0.024), 0, Math.atan2(f.n[0], f.n[2])), x > 0); }
       // headlamps: bright bracket outside, twin projectors inside
       P('lampBack', wing, inset(LAMP, -0.002), null, { off: -0.040, bevel: 0, skirt: 0 }); R('trim2', wing, LAMP, { w: 0.010, h: 0.014, off: -0.006, closed: true }); const D = (d, w, k, off) => R(k, wing, half([[0.700, 1.262 - d, 0], [0.930, 1.264 - d, 0.02], [1.092 - d * 1.2, 1.238 - d, 0.035], [1.062 - d * 1.2, 0.992, 0.04], [1.022 - d, 0.948, 0]]), { w, h: 0.012, off }); D(0.018, 0.030, o.plain ? 'drl' : 'amberLit', -0.012); D(0.048, 0.006, 'lampChr', -0.020);
       const fr = rect(0.735, 0.965, 0.975, 1.205, 0.03); R('lampChr', wing, fr, { w: 0.007, h: 0.010, off: -0.018, closed: true }); for (const y of [1.028, 1.142]) { P('satinBlk', wing, rect(0.775, y - 0.044, 0.945, y + 0.044, 0.014), [ring([0.875, y], 0.034, 20)], { off: -0.022, bevel: 0.004, skirt: 0.012 }); const f = frame(wing, 0.875, y); geo('lens', new THREE.SphereGeometry(0.032, 16, 9), at(V.mad(f.p, f.n, -0.028)), true); geo('beam', new THREE.TorusGeometry(0.033, 0.0035, 5, 20), at(V.mad(f.p, f.n, -0.020), 0, Math.atan2(f.n[0], f.n[2])), true); P('beam', wing, rect(0.790, y - 0.022, 0.828, y + 0.022, 0.006), null, { off: -0.018, bevel: 0.003, skirt: 0.006, step: 0.014 }); } R('amber', wing, [[0.780, 1.085], [0.940, 1.085]], { w: 0.007, h: 0.006, off: -0.018 });
       // bonnet: black extractor in front of the cowl
       const v = half([[0, 1.480, 0], [0.360, 1.470, 0.03], [0.430, 1.720, 0.05], [0.300, 1.850, 0.04], [0, 1.865, 0]]); P('trim2', sf.hoodMap, v, null, { off: 0.004, bevel: 0.003, skirt: 0.008, step: 0.04 }); for (let i = 0; i < 6; i++) R('satinBlk', sf.hoodMap, half([[0, 1.535 + i * 0.054, 0], [0.24, 1.532 + i * 0.054, 0.02], [0.335 + (i < 4 ? i * 0.012 : -0.02), 1.505 + i * 0.054, 0]]), { w: 0.032, h: 0.014, off: 0.005, profile: 'ridge' });
     }
     // cab and doors
     const pil = pillarOf(sf), uP = pil[pil.length - 1][0], uC = zToU(ZC), row = rowOf(sf, uP + 0.004, uC, 60);
     P('paint', top, [[uD - 0.007, 1.452], [uD - 0.030, 1.496], ...pil.slice(1), ...row, [uC, 1.500], [uC + 0.004, 0.560], [uD + 0.146, 0.560], ...rev(dF).slice(0, -1).map(p => [p[0] + 0.003, p[1]])], [W1, W2], { bevel: (p) => p[1] > sf.end('top', p[0]) ? 0 : 0.005, skirt: (p) => p[1] > sf.end('top', p[0]) ? 0.002 : 0.018 });
     const d2 = zToU(0.030), d3 = zToU(-0.895); line(top, curve([[d2, 1.945], [d2 + 0.004, 1.46], [d2 + 0.010, 1.10], [d2 + 0.004, 0.80], [d2 - 0.010, 0.590]], 5)); line(top, curve([[d3 - 0.04, 1.90], [d3, 1.80], [d3 + 0.022, 1.45], [d3 + 0.022, 1.20], [d3 - 0.030, 0.96], [d3 - 0.120, 0.76], [d3 - 0.150, 0.590]], 5)); line(body, [[uD + 0.142, 0.588], [d3 - 0.15, 0.588]]); line(top, curve([[pil[2][0] + 0.026, pil[2][1]], [pil[8][0] + 0.026, pil[8][1]], [uP + 0.04, 1.938], [zToU(0.0), 1.950], [d3 - 0.04, 1.940]], 6), false, 0.004);
     pane(t, top, W1, { w: 0.014 }); pane(t, top, W2, { w: 0.014 }); roofSheet(t, 'paint', row, { rear: 0, tail: [[0.4, ZC + 0.004], [0, ZC + 0.004]] }); if (!pl) R('trim2', top, [[zToU(-0.655), 1.500], [zToU(-0.640), 1.905]], { w: 0.012, h: 0.004, off: -0.008 });
     { const lo = [[bn.uS, bn.sS], ...foot].map(q => { const p = wing(...q); return [p[0] - 0.003, p[1] - 0.004, p[2] + 0.008]; }), n = lo.length - 1, hi = [0, 0.02, 0.05, 0.08, 0.10].map(k => { const p = top(...sf.sideS(lerp(sf.C.eb[1], sf.C.et[1], k) - 0.01, lerp(sf.C.eb[0], sf.C.et[0], k))); return [p[0] - 0.012, p[1] - 0.02, p[2]]; }), m = (a, b) => { const f = clamp01(a) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; return [0, 1, 2].map(k => lerp(lerp(lo[i][k], lo[i + 1][k], q), lerp(hi[i][k], hi[i + 1][k], q), b)); }; sheet(t.bk('well'), m, 8, 2); }
     // back wall of the cab
     { const xs = spline(Array.from({ length: 9 }, (_, i) => { const s = lerp(1.46, sf.end('top', uC), i / 8), p = top(uC, s); return [p[1], p[0]]; })), yT = top(uC, sf.end('top', uC))[1], wall = (x, y) => [x, y, ZC + 0.004 + 0.004 * Math.pow(Math.abs(x) / 0.9, 3)]; wall.flip = true; const e = []; for (let i = 0; i <= 12; i++) { const y = lerp(1.44, yT, i / 12); e.push([xs(y) - 0.002, y]); } for (let i = 0; i <= 6; i++) { const x = (e[12][0] - 0.05) * (1 - i / 6); e.push([x, sf.roof(x, ZC) + 0.001]); }
       P('paint', wall, [[0, 1.44], ...e], null, { bevel: 0, skirt: 0.01, step: 0.05 }); P('gloss', wall, half([[0, 1.468, 0], [0.800, 1.468, 0.03], [0.700, 1.905, 0.05], [0, 1.925, 0]]), null, { off: 0.003, bevel: 0.003, skirt: 0.006, step: 0.06 }); P('glassR', wall, half([[0, 1.500, 0], [0.755, 1.500, 0.04], [0.668, 1.875, 0.05], [0, 1.893, 0]]), null, { off: 0.0045, bevel: 0.001, skirt: 0.002, step: 0.08 }); if (!pl) { R('seam', wall, [[0.215, 1.500], [0.200, 1.885]], { w: 0.009, h: 0.003, off: 0.005, profile: 'flat' }); SB('trim', [0, 1.968, ZC + 0.010], [0.230, 0.026, 0.030], { e: 0.4, mirror: false }); SB('tail', [0, 1.968, ZC - 0.012], [0.120, 0.012, 0.012], { e: 0.3, mirror: false }); } }
     // box
     const ar = AR.filter(p => p[1] > 0.56);
     P('paint', bed, [[GAP + 0.006, 1.500], [GE - 0.004, 1.500], [GE - 0.004, 0.930], [uR + 0.62, 0.900], ...rev(ar).filter(p => p[0] < uR || p[1] > 0.895), [uR - 0.548, 0.560], [GAP + 0.006, 0.560]], [inset(TAIL, -0.002)], { bevel: 0.004, skirt: 0.016 }); line(bed, [[GAP, 1.495], [GAP, 0.565]], false, 0.013, 0.004); line(bed, [[GE, 1.495], [GE, 0.935]], false, 0.007, 0.001);
     P('paint', body, [[U, 0.930], [GE + 0.004, 0.930], [GE + 0.004, 1.495], [U, 1.500]], null, { bevel: 0.006, skirt: 0.02 });
     P('trim2', body, [[uR + 0.540, 0.890], [zToU(-2.780), 0.905], [zToU(-2.780), 0.620], [uR + 0.546, 0.560]], null, { off: -0.004, bevel: 0, skirt: 0, step: 0.06 });
     box('dark', [0, 1.10, -1.076], [1.88, 0.84, 0.024], false);
     if (!pl) {
       P('satinBlk', body, half([[U, 1.352, 0], [GE + 0.018, 1.346, 0.012], [GE + 0.018, 1.112, 0.012], [U, 1.106, 0]]), null, { off: 0.006, bevel: 0.006, skirt: 0.012, step: 0.04 }); for (const y of [1.185, 1.270]) R('trim2', body, [[U, y], [GE + 0.05, y]], { w: 0.010, h: 0.002, off: 0.0065, profile: 'flat' }); P('trim2', body, rect(U - 0.110, 1.392, U + 0.110, 1.452, 0.016), null, { off: 0.003, bevel: 0.003, skirt: 0.006, mirror: false });
       { const plan = flat(1.523), zf = -1.100, ed = []; for (let i = 0; i <= 40; i++) { const u = lerp(GAP + 0.01, U, i / 40), p = body(u, 1.48); ed.push([Math.max(0, p[0] - (p[0] > 0.02 ? 0.018 : 0)), Math.max(p[2] + (p[2] < -3.0 ? 0.012 : 0), -3.072)]); } ed[40][0] = 0; P('satinBlk', plan, [[0, zf], [ed[0][0], zf], ...ed], null, { bevel: 0.008, skirt: 0.03, step: 0.06 }); P('cover', plan, half([[0, -1.14, 0], [0.865, -1.14, 0.02], [0.865, -3.020, 0.03], [0, -3.020, 0]]), null, { off: 0.014, bevel: 0.006, skirt: 0.014, step: 0.08 }); [-1.61, -2.08, -2.55].forEach(z => R('seam', plan, [[0, z], [0.860, z]], { w: 0.010, h: 0.003, off: 0.0135, profile: 'flat', step: 0.2 })); }
       // tail lamps: bright bracket, red field, clear block
       P('tailDk', body, TAIL, null, { off: 0.003, bevel: 0.006, skirt: 0.014 }); R('tailBar', body, inset(TAIL, 0.022), { w: 0.020, h: 0.007, off: 0.004, closed: true }); P('tail', body, rpoly([[GE - 0.045, 1.352, 0.01], [GE - 0.245, 1.350, 0.03], [GE - 0.228, 1.262, 0.02], [GE - 0.045, 1.262, 0.01]]), null, { off: 0.008, bevel: 0.005, skirt: 0.007 }); P('smokeLt', body, rpoly([[GE - 0.045, 1.246, 0.01], [GE - 0.150, 1.246, 0.01], [GE - 0.150, 1.158, 0.01], [GE - 0.045, 1.158, 0.01]]), null, { off: 0.008, bevel: 0.005, skirt: 0.007 }); P('tail', body, rpoly([[GE - 0.045, 1.142, 0.01], [GE - 0.215, 1.142, 0.02], [GE - 0.195, 1.052, 0.03], [GE - 0.045, 1.052, 0.01]]), null, { off: 0.008, bevel: 0.005, skirt: 0.007 });
       line(body, ring([zToU(-1.32), 1.300], 0.085, 30), true); for (let i = 0; i < 7; i++) R('trim2', wing, [[zToU(1.115) - i * 0.004, 0.985 + i * 0.048], [zToU(1.115) + 0.085 - i * 0.004, 0.985 + i * 0.048]], { w: 0.020, h: 0.007, off: 0.001, profile: 'ridge' }); P('trim2', top, rpoly([[zToU(1.33), 1.395, 0.01], [zToU(1.02), 1.432, 0.01], [zToU(1.03), 1.372, 0.02]]), null, { off: 0.004, bevel: 0.003, skirt: 0.006 });
       for (const x of [0.36, -0.36]) SB('trim2', [x, 2.026, -0.30], [0.03, 0.010, 0.05], { mirror: false }); geo('trim2', new THREE.CylinderGeometry(0.0025, 0.0040, 0.62, 6), at([-0.880, 1.780, 1.230], 0.05, 0, 0), false);
       if (dec) { // second colour: a band round the bonnet, a hockey stick behind the cab
         const H = sf.hoodMap, b0 = curve([[0.560, 1.36], [0.560, 1.80], [0.555, 2.15], [0.500, 2.36], [0.380, 2.445], [0.200, 2.470], [0, 2.474]], 8), b1 = curve([[0, 2.420], [0.190, 2.416], [0.350, 2.392], [0.440, 2.320], [0.485, 2.12], [0.480, 1.80], [0.470, 1.36]], 8); P('stripe', H, [...b0, ...b1], null, { off: 0.0025, bevel: 0, skirt: 0, step: 0.034 });
         const LP = (l) => { for (const [map, f, tp] of [[body, p => GAP - 0.012 - p[0], 1.440], [bed, p => p[0] - GAP - 0.012, 1.495]]) { let q = clipL(l, f); q = clipL(q, p => tp - p[1]); q = clipL(q, p => p[1] - 0.575); if (q.length > 3 && Math.abs(area2(q)) > 6e-4) P('stripe', map, q, null, { off: 0.0025, bevel: 0, skirt: 0, step: 0.034 }); } };
         LP([...curve([[GAP + 0.150, 1.60], [GAP + 0.060, 1.300], [GAP + 0.030, 1.05], [GAP - 0.020, 0.850], [GAP - 0.160, 0.735], [GAP - 0.420, 0.690], [GAP - 1.20, 0.668], [uD + 0.180, 0.655]], 6), [uD + 0.215, 0.575], [GAP - 0.30, 0.575], ...curve([[GAP - 0.080, 0.600], [GAP + 0.060, 0.720], [GAP + 0.130, 0.900], [GAP + 0.170, 1.10], [GAP + 0.230, 1.320], [GAP + 0.330, 1.60]], 6)]);
       }
     }
     // arches
     { const f = o.fl || 0, off = [0.046, 0.062, 0.084][f], mat = f === 2 ? 'steel' : 'flare', q = { bevel: f === 2 ? 0.006 : 0.016, bolts: f ? 0.0095 : 0 }, c = (p) => p[1] > 0.545 && (p[0] > uF || p[1] > 0.83); flare(t, mat, body, AFo.filter(c), AF.filter(c), off, q); flare(t, mat, body, ARo.filter(p => p[1] > 0.545), AR.filter(p => p[1] > 0.545), off, q);
       if (!pl) { P('amber', body, rpoly([[uF - 0.525, 0.900, 0.008], [uF - 0.462, 0.900, 0.008], [uF - 0.440, 0.990, 0.008], [uF - 0.490, 0.990, 0.008]]), null, { off: off + 0.003, bevel: 0.003, skirt: 0.006 }); P('reflector', body, rpoly([[uR + 0.560, 0.92, 0.006], [uR + 0.605, 0.92, 0.006], [uR + 0.590, 0.99, 0.006], [uR + 0.545, 0.99, 0.006]]), null, { off: off + 0.003, bevel: 0.002, skirt: 0.004 }); } }
     handle(t, 0.175, 1.275, { w: 0.092, h: 0.030, mat: 'paint', dish: 'paint' }); handle(t, -0.755, 1.290, { w: 0.092, h: 0.030, mat: 'paint', dish: 'paint' }); windscreen(t, { cowlX: 0.86, head: 'paint' });
     mirrorOf(t, { c: [1.185, 1.540, 0.840], h: [0.125, 0.098, 0.086], rake: 0.30, e: 0.40, mat: 'paint', arm: [0.985, 1.480, 0.900], armH: [0.090, 0.034, 0.050], armUp: 0.15 }); if (!pl) t.SB('trim2', [1.185, 1.462, 0.855], [0.112, 0.024, 0.070], { e: 0.4 });
     if (!pl) {
       const it = half([[0, 0.760, 0], [0.560, 0.756, 0.03], [0.520, 0.640, 0.03], [0, 0.636, 0]]), fg = rpoly([[0.720, 0.760, 0.015], [1.030, 0.770, 0.02], [1.000, 0.670, 0.03], [0.720, 0.655, 0.015]]), hk = rect(0.440, 0.520, 0.640, 0.602, 0.03);
       P('F|flare', bmp, [...half([[0, 0.862, 0], [PF.max, 0.868, 0.01], [PF.max - 0.03, 0.76, 0.03], [PF.max - 0.19, 0.60, 0.05], [0.92, 0.490, 0.05], [0.60, 0.430, 0.04], [0, 0.420, 0]]), ...rev(it)], [fg, hk], { bevel: 0.007, skirt: 0.04 }); P('F|dark', bmp, it, null, { off: -0.05, bevel: 0, skirt: 0, step: 0.06 }); comb('F|meshBlk', bmp, [[-0.01, 0.636], [0.520, 0.640], [0.560, 0.756], [-0.01, 0.760]], 0.066, 0.034, 0.698, { w: 0.0055, h: 0.010, off: -0.030, profile: 'bar' });
       P('F|dark', bmp, inset(fg, -0.015), null, { off: -0.050, bevel: 0, skirt: 0 }); P('F|fog', bmp, rect(0.770, 0.685, 0.935, 0.740, 0.012), null, { off: -0.022, bevel: 0.006, skirt: 0.014 }); P('F|dark', bmp, inset(hk, -0.015), null, { off: -0.050, bevel: 0, skirt: 0 }); { const f = frame(bmp, 0.540, 0.558); SB('F|hook', V.mad(f.p, f.n, -0.012), [0.074, 0.017, 0.032], { e: 0.6 }); }
       P('F|satinBlk', flat(0.852), [[0, 2.55], [0.60, 2.52], [0.90, 2.28], [0.93, 2.14], ...[1, 0.85, 0.7, 0.55, 0.4, 0.25, 0].map(k => { const p = PF(PF.max * k); return [Math.max(0, p[0] - 0.04 * p[2]), p[1] - 0.04 * p[3]]; })], null, { bevel: 0, skirt: 0, step: 0.06 });
       P('R|flare', rb, half([[0, 0.760, 0], [0.395, 0.760, 0.03], [0.445, 0.896, 0.02], [PRr.max, 0.900, 0.012], [PRr.max - 0.02, 0.680, 0.05], [PRr.max - 0.20, 0.560, 0.06], [0.560, 0.535, 0.05], [0.420, 0.600, 0.05], [0, 0.610, 0]]), null, { bevel: 0.010, skirt: 0.05 }); P('R|flare', flat(0.892), [[0.430, -3.00], [0.430, -3.135], ...[0.38, 0.50, 0.63, 0.77, 0.90].map(k => { const p = PRr(PRr.max * k); return [p[0] - 0.034 * Math.abs(p[2]), p[1] + 0.034 * Math.abs(p[3])]; }), [0.97, -2.70], [0.96, -2.98]], null, { bevel: 0, skirt: 0, step: 0.06 }); P('R|trim2', flat(0.758), [[0, -3.02], [0.41, -3.02], [0.41, -3.155], [0, -3.158]], null, { bevel: 0, skirt: 0, step: 0.08 }); P('R|satinBlk', (a, b) => [-a, b, -3.076], half([[0, 0.755, 0], [0.44, 0.755, 0], [0.44, 0.925, 0], [0, 0.925, 0]]), null, { bevel: 0, skirt: 0, step: 0.1 });
       P('plate', (a, b) => [-a, b, -3.090], rect(-0.155, 0.775, 0.155, 0.915, 0.008), null, { bevel: 0.004, skirt: 0.012, step: 0.06, mirror: false }); box('dark', [0, 0.540, -2.99], [0.08, 0.08, 0.30], false); for (const [x, y] of [[0.62, 0.715], [0.90, 0.72]]) { const f = frame(rb, x, y); cyl('R|gloss', 0.015, 0.015, 0.008, at(f.p, 0, Math.atan2(f.n[0], f.n[2])).multiply(t.rX(Math.PI / 2)), true, 14); }
       { const g = new THREE.LatheGeometry([[0.060, -0.02], [0.066, 0.12], [0.070, 0.30], [0.077, 0.302], [0.079, 0.28], [0.074, 0.05], [0.045, -0.05]].map(p => new THREE.Vector2(...p)), 26); g.rotateX(-Math.PI / 2); geo('pipe', g, at([0.690, 0.545, -2.890], -0.05), true); cyl('dark', 0.066, 0.066, 0.004, at([0.690, 0.550, -3.02], Math.PI / 2), true, 20); cyl('dark', 0.036, 0.036, 0.80, at([0.690, 0.545, -2.48], Math.PI / 2), true, 12); }
       SB('S|satinBlk', [1.030, 0.500, 0.000], [0.080, 0.026, 1.120], { e: 0.22 }); R('S|trim2', (a, b) => [1.035 + b, 0.527, a], [[-1.02, 0], [1.02, 0]], { w: 0.10, h: 0.003, step: 0.3 }); for (const z of [0.80, 0.0, -0.80]) box('S|dark', [0.93, 0.53, z], [0.18, 0.03, 0.06], true);
     }
     underside(t, { axles: [ZF, ZR], r: 0.560, x0: 0.62, x1: 1.000, y: 0.50, fl: 0.58, rail: [2.20, -2.90], cutF: o.fb === 1 || o.fb === 2 || o.fb === 4, cutR: o.rb > 0 }); return t.B;
   }
   const K = {
     roof: { w: 0.660, y: 2.005, z0: 0.350, z1: -0.930, legs: 3 }, brow: [2.005, 0.46], pil: [0.905, 1.590, 1.240], vent: 2.10, step: { x: 1.080, y: 0.500, z0: 1.12, z1: -1.14 }, tubeF: [0.58, 0.56, 1.14, 2.88],
     snork: { path: [[-1.036, 1.215, 1.66, 0.030, 0.014], [-1.058, 1.225, 1.60, 0.060, 0.076], [-1.072, 1.245, 1.50, 0.070, 0.096], [-1.066, 1.290, 1.37, 0.068, 0.100], [-1.040, 1.385, 1.255, 0.064, 0.094], [-0.990, 1.520, 1.12, 0.058, 0.084], [-0.930, 1.690, 0.93, 0.054, 0.074], [-0.876, 1.850, 0.75, 0.054, 0.070], [-0.850, 1.980, 0.63, 0.058, 0.070], [-0.846, 2.060, 0.60, 0.070, 0.074]], bolts: [[-1.110, 1.24, 1.52], [-1.106, 1.30, 1.38]] },
     can: (i) => [-0.62 + i * 0.21, 1.720, -1.95],
     front(t, o) {
       const { P, R, box, tube, bolt, lamp, cube } = t, S = 'steel', sh = shell(t, S, { cols: [[0, 2.880], [0.480, 2.880], [0.620, 2.810], [0.860, 2.640], [1.060, 2.390], [1.120, 2.200]], top: [[0, 0.840], [0.480, 0.840], [0.620, 0.862], [0.860, 0.874], [1.060, 0.876], [1.120, 0.872]], bot: [[0, 0.610], [0.480, 0.610], [0.620, 0.630], [0.860, 0.715], [1.060, 0.800], [1.120, 0.815]], ch: [[0.032, 0.050], [-0.050, 0.070]], depth: 0.24 }), { F, zf, yaw, pt } = sh;
       const bay = rpoly([[-0.430, 0.828, 0.012], [0.430, 0.828, 0.012], [0.452, 0.622, 0.014], [-0.452, 0.622, 0.014]]); P('dark', F, bay, null, { off: 0.0025, bevel: 0.001, skirt: 0.002, mirror: false }); R(S, F, bay, { w: 0.014, h: 0.012, profile: 'bar', closed: true, mirror: false }); for (let i = 0; i < 4; i++) R('trim', F, [[-0.440 + i * 0.004, 0.655 + i * 0.044], [0.440 - i * 0.004, 0.655 + i * 0.044]], { w: 0.014, h: 0.010, off: 0.002, profile: 'ridge', mirror: false });
       if (o.fb === 2) for (const x of [-0.315, -0.105, 0.105, 0.315]) lamp([x, 0.726, 2.924], 0.086); // four in the bay
       // faceted shoulders and louvred wings
       const f0 = [[0.500, 0.841, 2.889], [0.560, 0.745, 2.915], [0.500, 0.613, 2.889]], f1 = [[0.694, 0.864, 2.781], [0.694, 0.755, 2.781], [0.694, 0.652, 2.781]]; t.fold('steel2', [[0.462, 0.840, 2.882], [0.468, 0.735, 2.884], [0.474, 0.612, 2.882]], f0, [0, 0.7, 2.0]); t.fold('steel2', f0, f1, [0.4, 0.7, 2.4]);
       P('trim', F, rpoly([[0.700, 0.852, 0.01], [1.040, 0.862, 0.02], [1.030, 0.812, 0.02], [0.860, 0.742, 0.03], [0.700, 0.690, 0.02]]), null, { off: 0.004, bevel: 0.002, skirt: 0.006, step: 0.06 }); for (let i = 0; i < 3; i++) R('dark', F, [[0.850 + i * 0.020, 0.778 + i * 0.024], [0.990 + i * 0.012, 0.800 + i * 0.022]], { w: 0.012, h: 0.002, off: 0.0055, profile: 'flat' }); cube(pt(0.760, 0.785, 0.034), 0.088, yaw(0.760), true, 0, 'wlamp'); for (const [x, y] of [[0.715, 0.838], [0.715, 0.705], [1.010, 0.850], [0.860, 0.758]]) bolt(pt(x, y, 0.008), 0, yaw(x)); { const p = pt(1.050, 0.845, 0.006); t.cyl('gloss', 0.017, 0.017, 0.010, t.at(p, 0, yaw(1.05)).multiply(t.rX(Math.PI / 2)), true, 14); }
       const K0 = [[0, 0.560, 2.806], [0.480, 0.560, 2.806]], K1 = [[0, 0.420, 2.670], [0.440, 0.420, 2.670]], K2 = [[0, 0.380, 2.320], [0.400, 0.380, 2.320]]; t.fold('silver2', K0, K1, [0, 0.7, 2.2]); t.fold('silver2', K1, K2, [0, 0.8, 2.3]); t.fold('steel2', [K0[1], K1[1], K2[1]], [[0.560, 0.590, 2.730], [0.520, 0.480, 2.580], [0.450, 0.430, 2.300]], [0.1, 0.8, 2.3]); for (let i = 0; i < 3; i++) box('dark', [0.200, 0.530 - i * 0.040, 2.779 - i * 0.039], [0.26 - i * 0.02, 0.010, 0.006], true, -0.80);
       for (const x of [0.560]) { box('trim2', [x, 0.545, 2.62], [0.07, 0.09, 0.26], true); } t.shackle([0.560, 0.545, 2.790], 0.042, 1, true, 'hookK'); box('dark', [0, 0.720, 2.40], [1.60, 0.24, 0.16], false);
       if (o.winch) { box('chrome', [0, 0.500, 2.772], [0.27, 0.065, 0.018], false, -0.80); box('dark', [0, 0.503, 2.780], [0.17, 0.026, 0.010], false, -0.80); t.shackle([0, 0.440, 2.800], 0.028, 1, false); }
     },
     rear(t, o) {
       const { P, R, box, tube, bolt, cyl, at, cube, bar } = t, S = 'steel', sh = shell(t, S, { sg: -1, cols: [[0, 3.190], [0.480, 3.190], [0.840, 3.155], [1.020, 3.010], [1.095, 2.800], [1.105, 2.640]], top: [[0, 0.750], [0.400, 0.750], [0.480, 0.880], [0.840, 0.886], [1.020, 0.892], [1.105, 0.896]], bot: [[0, 0.610], [0.480, 0.580], [0.840, 0.590], [1.020, 0.640], [1.095, 0.720], [1.105, 0.750]].slice(0, 6), depth: 0.18 }), { pt, yaw, F } = sh;
       bar(pt(0.690, 0.790, 0.010), 0.300, 0.062, Math.PI + yaw(0.690), true, 0, 'wlamp'); for (const x of [0.52, 0.86]) bolt(pt(x, 0.862, 0.004), 0, yaw(x)); bolt(pt(0.52, 0.605, 0.004)); P('trim2', flat(0.916), rpoly([[0.500, -3.130, 0.01], [0.860, -3.095, 0.02], [0.930, -3.020, 0.02], [0.500, -3.020, 0.01]]), null, { bevel: 0.002, skirt: 0.004, step: 0.1 }); P('trim2', (a, b) => [-a, b, -3.080], half([[0, 0.75, 0], [0.46, 0.75, 0], [0.46, 0.93, 0], [0, 0.93, 0]]), null, { bevel: 0, skirt: 0, step: 0.1 });
       box(S, [0, 0.540, -3.080], [0.115, 0.115, 0.22], false); box('dark', [0, 0.540, -3.191], [0.066, 0.066, 0.004], false); t.shackle([0.360, 0.600, -3.230], 0.040, -1, true, 'hookK'); box('dark', [0, 0.74, -2.80], [1.90, 0.24, 0.18], false);
       if (o.rb > 1 && o.rf !== 4) { // chase rack leaning on the cab
         const X = (y) => lerp(0.925, 0.780, (y - 1.53) / 0.52), y1 = 2.045; tube(S, [[X(1.54), 1.540, -2.180], [X(1.75), 1.750, -1.760], [X(y1), y1, -1.240], [0, y1 + 0.020, -1.215]], 0.032, true, 0.12); tube(S, [[X(1.54), 1.540, -1.175], [X(y1 - 0.02), y1 - 0.02, -1.165]], 0.028, true); tube(S, [[X(1.80), 1.800, -1.640], [X(1.80), 1.800, -1.180]], 0.020, true); tube(S, [[0.40, 1.54, -1.19], [0.40, y1, -1.19]], 0.018, true); for (const z of [-2.180, -1.175]) box(S, [0.925, 1.543, z], [0.090, 0.016, 0.130], true);
         const pl = (z, y) => [X(y) + 0.004, y, z]; P('steel2', Object.assign(pl, { flip: true }), [[-1.200, 1.600], [-1.195, 1.785], [-1.655, 1.785], [-1.990, 1.600]], [rpoly([[-1.260, 1.750, 0.012], [-1.600, 1.750, 0.012], [-1.660, 1.712, 0.012], [-1.260, 1.712, 0.012]]), rpoly([[-1.260, 1.680, 0.012], [-1.715, 1.680, 0.012], [-1.790, 1.640, 0.012], [-1.260, 1.640, 0.012]])], { bevel: 0.002, skirt: 0.006, step: 0.05 }); }
     },
     lt4(t, o, Y, z) { const { lamp, box, tube } = t, bk = o.rb > 1 && o.rf !== 4 && !o.rf, y = o.rf ? Y + 0.085 : bk ? 2.155 : 2.115, zz = o.rf ? z + 0.03 : bk ? -1.160 : -0.700; tube('steel', [[-0.66, y - 0.080, zz - 0.03], [0.66, y - 0.080, zz - 0.03]], 0.014, false); for (const x of [-0.60, -0.30, 0, 0.30, 0.60]) { lamp([x, y, zz], 0.082); box('steel', [x, y - 0.075, zz - 0.035], [0.04, 0.03, 0.04], false); } if (!bk && !o.rf) box('steel', [0.60, y - 0.100, zz - 0.03], [0.05, 0.05, 0.05], true); } };
   const kit = (Q, o) => kitOf(Q, sf, K, o);
   return { sf, build, kit, K, wheel: (Q, o) => wheelOf(Q, Object.assign({ r: WR, w: 0.318, rr: 0.240, style: 'split', n: 6, dish: 0.045, lugs: 6 }, o)) };
 })();
 // ================= Open-frame trail jeep, four doors: 4785 x 1894 x 1868, wheelbase 3008, tyres 33 x 11.5 R17 =================
 CAR.shiluus = (() => {
   const ZF = 1.504, ZR = -1.504, WR = 0.419, HM = spline([[0.60, 1.322], [0.85, 1.314], [1.10, 1.300], [1.40, 1.274], [1.70, 1.236], [1.90, 1.200], [2.02, 1.166], [2.10, 1.125]]);
   const sf = surfaces({ hw: 0.750, yr: 0.8, wf: [1.35, 1.98], wr: [1.40, 2.08], uz: [0.72, 0.68],
     plan: [[0, 2.092], [0.15, 2.090], [0.30, 2.080], [0.43, 2.062], [0.54, 2.034], [0.610, 1.992], [0.642, 1.930], [0.655, 1.840], [0.664, 1.72], [0.676, 1.55], [0.692, 1.35], [0.712, 1.12], [0.732, 0.90], [0.745, 0.68], [0.750, 0.45], [0.750, 0.15], [0.750, -0.2], [0.750, -0.55], [0.750, -0.9], [0.750, -1.25], [0.750, -1.6], [0.750, -1.85], [0.748, -2.02], [0.738, -2.115], [0.705, -2.162], [0.640, -2.180], [0.50, -2.186], [0.33, -2.189], [0.16, -2.190], [0, -2.190]],
     side: [[0.50, -0.016], [0.65, -0.005], [0.85, 0], [1.05, -0.001], [1.20, -0.008], [1.30, -0.020], [1.45, -0.046], [1.60, -0.074], [1.75, -0.104], [1.90, -0.136]],
     front: [[0.50, -0.02], [0.75, -0.002], [0.90, 0], [1.05, -0.010], [1.13, -0.026], [1.25, -0.07], [1.90, -0.4]], rear: [[0.50, 0], [0.80, 0], [1.20, 0], [1.28, -0.006], [1.50, -0.040], [1.70, -0.074], [1.90, -0.110]],
     sculpt: (z, y) => [0.007 * smooth(1.055, 1.075, y) * smooth(1.21, 1.19, y) * smooth(0.66, 0.62, z) * smooth(-1.05, -1.02, z), 0],
     wingTop: pwl([[0, 1.146], [0.50, 1.150], [0.70, 1.166], [0.95, 1.196], [1.30, 1.240], [1.70, 1.276], [2.10, 1.300], [2.50, 1.312], [9, 1.315]]), wingR: () => 0.045,
     hood: (x, z) => { const a = Math.abs(x); return HM(z) - 0.030 * a * a - 0.016 * smooth(0.50, 0.68, a) + 0.018 * smooth(0.36, 0.28, a) * smooth(1.98, 1.72, z); },
     topZ: [[-2.25, 1.790], [-1.8, 1.810], [-1.1, 1.824], [-0.3, 1.830], [0.2, 1.824], [0.46, 1.800], [0.8, 1.76]], topR: () => 0.048,
     roof: (x, z) => 1.866 - 0.036 * x * x - 0.10 * Math.pow(Math.max(0, z - 0.05), 2) - 0.05 * Math.pow(Math.max(0, -1.4 - z), 2) - 0.007 * smooth(0.020, 0.008, Math.abs(z + 0.24)),
     square: { top: [0.24, -1], wing: [0.24, 1, 0.880, 0.06] },
     scr: { b: [1.345, 0.880], eb: [1.322, 0.765], t: [1.800, 0.590], et: [1.778, 0.505], bulge: 0.008 } });
   const { zToU, body, wing, top } = sf, U = sf.U, GE = U - 0.545, uH = zToU(-1.010), TL = 1.262; // tail door edge, end of the rear door, top of the tub
   const PF = planCurve([[0, 2.375], [0.30, 2.370], [0.52, 2.350], [0.70, 2.305], [0.83, 2.235], [0.905, 2.150], [0.935, 2.060]]), PRr = planCurve([[0, -2.315], [0.35, -2.312], [0.60, -2.300], [0.77, -2.262], [0.87, -2.190], [0.910, -2.090], [0.918, -1.985]]);
   const bmp = bumperMap(PF, [[0.50, -0.06], [0.55, -0.015], [0.60, 0], [0.72, 0], [0.765, -0.015], [0.79, -0.045]]), rb = bumperMap(PRr, [[0.46, -0.06], [0.51, -0.015], [0.56, 0], [0.68, 0], [0.725, -0.015], [0.75, -0.045]], -1);
   // the flat wings: line of the top edge, front to back (z, y)
   const FW = rpoly([[2.055, 0.905, 0], [1.985, 0.975, 0.08], [1.700, 1.040, 0.30], [1.230, 1.040, 0.16], [0.980, 0.800, 0.10], [0.900, 0.545, 0]], false), RW = rpoly([[-0.985, 0.545, 0], [-1.075, 0.800, 0.12], [-1.240, 1.035, 0.14], [-1.790, 1.035, 0.16], [-2.020, 0.840, 0.12], [-2.075, 0.660, 0]], false);
   const W1 = onSide(sf, [[0.545, 1.330, 0.04], [0.385, 1.700, 0.05], [0.300, 1.752, 0.05], [-0.128, 1.760, 0.035], [-0.128, 1.330, 0.035]]), W2 = onSide(sf, [[-0.345, 1.330, 0.035], [-0.345, 1.762, 0.035], [-0.890, 1.760, 0.045], [-0.890, 1.330, 0.035]]), W3 = onSide(sf, [[-1.095, 1.345, 0.05], [-1.095, 1.752, 0.05], [-1.860, 1.736, 0.05], [-1.900, 1.345, 0.05]]);
   const SLOT = (x) => rpoly([[x - 0.030, 0.822, 0.016], [x + 0.030, 0.822, 0.016], [x + 0.033, 1.070, 0.020], [x - 0.033, 1.070, 0.020]]), LX = 0.480, LY = 0.978;
   function shelf(t, mat, path, xi, xo, th, o = {}) { // a wing that stands out from the tub: top, rolled edge, lip
     const l = subdivide(path, 0.030 * Math.sqrt(t.Q), false), n = l.length, nn = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; }), pr = [[0, 0], [0.62, 0], [0.90, 0.004], [0.965, 0.012], [0.995, 0.028], [1, 0.045], [1, th], [0.96, th + 0.004], [0.96, 0.05], [0, 0.03]], pos = [], nor = [], idx = [], m = pr.length;
     l.forEach((p, i) => { const g = nn[i][1] < 0 || (Math.abs(nn[i][1]) < 1e-6 && 0) ? [-nn[i][0], -nn[i][1]] : nn[i], s = i < n * 0.5 ? 1 : -1, e = [nn[i][0] * o.sg, nn[i][1] * o.sg]; const x0 = xi(p[0]), k = o.taper ? Math.min(1, 0.80 + 0.20 * smooth(0, 5, Math.min(i, n - 1 - i))) : 1; for (const [a, d] of pr) pos.push([lerp(x0, lerp(x0, xo, k), a), p[1] - e[1] * d, p[0] - e[0] * d]); });
     for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = b + m, d = a + m, o0 = pos.length, q = [pos[a], pos[b], pos[c], pos[d]]; let N = V.cross(V.sub(q[1], q[0]), V.sub(q[3], q[0])); idx.push([a, b, c, d, N]); }
     const acc = pos.map(() => [0, 0, 0]); for (const [a, b, c, d, N] of idx) for (const k of [a, b, c, d]) acc[k] = V.mad(acc[k], N, 1); const mid = Math.floor(n / 2) * m, up = acc[mid][1] > 0 ? 1 : -1; const nr = acc.map(v => V.unit(v).map(c => c * up)); const id = []; for (const [a, b, c, d] of idx) up > 0 ? id.push(a, b, c, a, c, d) : id.push(a, c, b, a, d, c); t.bk(mat).add(pos, nr, id, true);
     if (o.bolts) for (let i = 3; i < n - 2; i += 4) t.geo('bolt', new THREE.SphereGeometry(0.009, 7, 5), t.mv(xo + 0.001, l[i][1] - nn[i][1] * o.sg * th * 0.62, l[i][0] - nn[i][0] * o.sg * th * 0.62), true);
   }
   function build(Q, lin, o = {}) {
     const t = tools(Q, lin, sf), { P, R, line, box, SB, geo, at, cyl, comb, eye } = t, pl = lin, dec = !lin && !o.plain, hz = (l) => l.map(([z, y]) => [zToU(z), y]);
     const bn = bonnet(t, { mat: 'paint', lip: [[0, 1.128, 0], [0.42, 1.124, 0.05], [0.560, 1.108, 0]], shut: [[0.600, 1.094], [0.700, 1.082], [0.90, 1.100], [1.25, 1.138], [1.65, 1.172], [2.05, 1.200], [2.45, 1.216]] });
     const uD = zToU(0.672), dF = curve([[uD, 1.300], [uD, 1.10], [uD, 0.85], [uD + 0.006, 0.66], [uD + 0.030, 0.585]], 5), foot = footOf(t, [bn.uS, bn.sS], [[0.668, 0.850], [0.694, 0.780], [0.704, 0.715]]), fw = FW.filter(p => p[1] > 0.56 && p[0] < 1.90);
     P('paint', wing, [...curve([[0.660, 1.080], [0.700, 1.078], [0.90, 1.096], [1.25, 1.134], [1.65, 1.168], [2.05, 1.196], [bn.uS, bn.sS]].filter((p, i, a) => i === a.length - 1 || p[0] < bn.uS - 0.03), 5), ...foot, ...dF.map(p => [p[0] - 0.003, p[1]]), ...rev(hz(fw)).map(p => [p[0], p[1] - 0.012]).filter(p => p[1] > 0.60), [0.700, 0.900], [0.660, 0.900]], null, { bevel: 0.004, skirt: 0.014 }); line(wing, dF);
     // face: seven slots and two round lamps
     const face = half([[0, 1.120, 0], [0.42, 1.116, 0.05], [0.575, 1.094, 0.06], [0.640, 1.000, 0.06], [0.636, 0.890, 0.06], [0.590, 0.770, 0.06], [0.500, 0.715, 0.05], [0, 0.708, 0]]), hs = SLOT(0).filter(p => p[0] >= 0), h0 = [[0, 0.822], ...hs.filter(p => p[1] < 0.95), ...hs.filter(p => p[1] >= 0.95), [0, 1.070]];
     P('paint', body, [...face, ...h0], pl ? null : [SLOT(0.107), SLOT(0.214), SLOT(0.321), ring([LX, LY], 0.106, 30)], { off: 0.012, bevel: 0.014, skirt: 0.055, step: 0.018 });
     P('paint', wing, [[0, 1.124], [0.50, 1.118], [0.640, 1.080], [0.640, 1.03], [0.52, 1.100], [0, 1.108]], null, { bevel: 0, skirt: 0, off: -0.004 });
     if (!pl) {
       P('dark', body, half([[0, 1.09, 0], [0.37, 1.09, 0], [0.37, 0.80, 0], [0, 0.80, 0]]), null, { off: -0.040, bevel: 0, skirt: 0, step: 0.06 }); comb('meshBlk', body, [[-0.01, 0.815], [0.36, 0.815], [0.36, 1.078], [-0.01, 1.078]], 0.036, 0.024, 0.946, { w: 0.0045, h: 0.010, off: -0.020, profile: 'flat' }); for (const x of [0, 0.107, 0.214, 0.321]) R('trim2', body, x ? SLOT(x) : h0, { w: 0.007, h: 0.008, off: -0.002, closed: x > 0 });
       P('trim2', body, ring([LX, LY], 0.108, 30), null, { off: -0.028, bevel: 0, skirt: 0 }); eye(body, [LX, LY], 0.086, { off: 0.008, led: 1 });
       box('trim2', [0.655, 1.098, 1.800], [0.030, 0.060, 0.050], true); box('trim2', [0.668, 1.140, 1.795], [0.016, 0.050, 0.030], true); // bonnet catches
     }
     // doors with their frames, body colour
     const pil = pillarOf(sf), uP = pil[pil.length - 1][0], gut = (u) => sf.end('top', u) - 0.036, gr = Array.from({ length: 40 }, (_, i) => { const u = lerp(uP + 0.004, uH - 0.003, i / 39); return [u, gut(u)]; }), rw = hz(RW).map(p => [p[0], p[1] - 0.012]), rwF = rw.filter(p => p[0] < uH - 0.003);
     P('paint', top, [[uD + 0.003, 1.302], [uD - 0.010, 1.326], ...pil.slice(1), ...gr, [uH - 0.003, 0.90], ...rev(rwF).filter(p => p[1] < 0.89), [zToU(-0.985), 0.560], [uD + 0.034, 0.560], ...rev(dF).slice(0, -1).map(p => [p[0] + 0.003, p[1]])], [W1, W2], { bevel: 0.005, skirt: 0.016 });
     const d2 = zToU(-0.236); line(top, [[d2, gut(d2)], [d2, 0.68], [d2 + 0.012, 0.590]], false, 0.006); line(body, [[uD + 0.032, 0.586], [zToU(-0.95), 0.586]], false, 0.005); line(top, curve([[pil[2][0] + 0.030, pil[2][1]], [pil[8][0] + 0.030, pil[8][1]], [zToU(0.360), 1.790], [d2, 1.796]], 6), false, 0.004); pane(t, top, W1); pane(t, top, W2); if (!pl) R('gloss', top, [[zToU(-0.745), 1.338], [zToU(-0.745), 1.752]], { w: 0.016, h: 0.004, off: -0.009 });
     { const lo = [[bn.uS, bn.sS], ...foot].map(q => { const p = wing(...q); return [p[0] - 0.003, p[1] - 0.004, p[2] + 0.008]; }), n = lo.length - 1, hi = [0, 0.02, 0.05, 0.08].map(k => { const p = top(...sf.sideS(lerp(sf.C.eb[1], sf.C.et[1], k) - 0.01, lerp(sf.C.eb[0], sf.C.et[0], k))); return [p[0] - 0.012, p[1] - 0.02, p[2]]; }), m = (a, b) => { const f = clamp01(a) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; return [0, 1, 2].map(k => lerp(lerp(lo[i][k], lo[i + 1][k], q), lerp(hi[i][k], hi[i + 1][k], q), b)); }; sheet(t.bk('well'), m, 8, 2); }
     // tub behind the doors
     const rwT = rw.filter(p => p[0] > uH + 0.003); P('paint', body, [[uH + 0.003, TL], [GE, TL], [GE, 0.735], [zToU(-2.06), 0.700], ...rev(rwT).filter(p => p[1] > 0.700), [uH + 0.003, 0.90]], null, { bevel: 0.005, skirt: 0.016 }); P('paint', body, [[U, 0.735], [GE + 0.004, 0.735], [GE + 0.004, TL], [U, TL]], null, { bevel: 0.005, skirt: 0.014 });
     // hard top: black, with its own gutter, quarter windows and lift glass
     { const row = rowOf(sf, uP, U, 90), lo = row.filter(p => p[0] < uH - 0.002).map(([u]) => [u, gut(u) + 0.004]), hatch = half([[U, 1.745, 0], [GE + 0.020, 1.740, 0.05], [GE - 0.012, 1.296, 0.03], [U, 1.292, 0]]);
       P('roofBlk', top, [...lo, [uH + 0.002, gut(uH) + 0.004], [uH + 0.002, TL + 0.005], [U, TL + 0.005], ...rev(hatch), ...rev(row)], [W3], { bevel: (p) => p[1] > sf.end('top', Math.min(p[0], U)) ? 0 : 0.005, skirt: (p) => p[1] > sf.end('top', Math.min(p[0], U)) ? 0.002 : 0.014, step: 0.026 }); roofSheet(t, 'roofBlk', row); pane(t, top, W3); line(top, [[zToU(-0.24), gut(d2) + 0.01], [zToU(-0.24), sf.flat('top', d2)]], false, 0.010); R('satinBlk', top, lo, { w: 0.012, h: 0.012, step: 0.05 });
       P('gloss', top, half([[U, 1.750, 0], [GE + 0.014, 1.746, 0.05], [GE - 0.018, 1.288, 0.03], [U, 1.284, 0]]), null, { off: 0.004, bevel: 0.003, skirt: 0.014, step: 0.05 }); P('glassR', top, half([[U, 1.722, 0], [GE + 0.045, 1.718, 0.05], [GE + 0.020, 1.318, 0.03], [U, 1.314, 0]]), null, { off: 0.0055, bevel: 0.001, skirt: 0.002, step: 0.06 }); }
     // flat wings
     { const f = o.fl || 0, mat = ['paint', 'flareK', 'steel'][f], xo = [0.938, 0.965, 0.955][f], th = [0.062, 0.075, 0.050][f], xi = (z) => body(zToU(Math.min(1.86, z)), 0.95)[0] - 0.012; shelf(t, mat, FW, xi, xo, th, { sg: -1, taper: f < 2, bolts: f > 0 }); shelf(t, mat, RW, xi, xo, th, { sg: -1, taper: f < 2, bolts: f > 0 }); shelf(t, 'trim2', FW.map(p => [p[0], p[1] - 0.020]), xi, xo - 0.030, th + 0.018, { sg: -1 }); shelf(t, 'trim2', RW.map(p => [p[0], p[1] - 0.020]), xi, xo - 0.030, th + 0.018, { sg: -1 });
       if (!pl) { SB('trim2', [0.800, 0.905, 2.030], [0.130, 0.040, 0.022], { e: 0.30 }); SB('drl', [0.765, 0.906, 2.046], [0.080, 0.018, 0.012], { e: 0.30 }); SB('amber', [0.890, 0.906, 2.040], [0.036, 0.020, 0.014], { e: 0.35 }); } }
     if (!pl) {
       // square lamps on the corners, hinges, handles, vents, filler
       SB('gloss', [0.665, 1.040, -2.186], [0.092, 0.125, 0.034], { e: 0.24 }); const tl = (a, b) => [0.665 - a, 1.040 + b, -2.222]; P('tailDk', tl, rect(-0.078, -0.110, 0.078, 0.110, 0.016), null, { bevel: 0.003, skirt: 0.01 }); R('tailBar', tl, rect(-0.064, -0.096, 0.064, 0.096, 0.012), { w: 0.018, h: 0.006, off: 0.001, closed: true }); P('tail', tl, rect(-0.046, 0.010, 0.046, 0.078, 0.008), null, { off: 0.001, bevel: 0.003, skirt: 0.003 }); P('smokeLt', tl, rect(-0.046, -0.078, 0.046, -0.006, 0.008), null, { off: 0.001, bevel: 0.003, skirt: 0.003 }); SB('tail', [0.758, 1.040, -2.175], [0.008, 0.070, 0.022], { e: 0.3 });
       for (const [z, ys] of [[0.660, [1.130, 0.745]], [-0.225, [1.130, 0.745]]]) for (const y of ys) { const u = zToU(z), f = frame(body, u, y); SB('paint', V.mad(f.p, f.n, 0.012), [0.014, 0.034, 0.040], { e: 0.3 }); cyl('paint', 0.011, 0.011, 0.078, at(V.mad(frame(body, zToU(z + 0.040), y).p, f.n, 0.016)), true, 10); for (const k of [-1, 1]) cyl('trim2', 0.006, 0.006, 0.004, at([V.mad(f.p, f.n, 0.027)[0], y + k * 0.018, z - 0.008], 0, 0, Math.PI / 2), true, 8); }
       P('trim2', wing, rect(zToU(0.840) - 0.052, 1.020, zToU(0.840) + 0.052, 1.095, 0.02), null, { off: 0.003, bevel: 0.003, skirt: 0.006 }); for (let i = 0; i < 3; i++) R('satinBlk', wing, [[zToU(0.840) - 0.040, 1.038 + i * 0.020], [zToU(0.840) + 0.040, 1.038 + i * 0.020]], { w: 0.014, h: 0.007, off: 0.003, profile: 'ridge' }); P('trim2', body, ring([zToU(-1.940), 1.135], 0.066, 26), null, { off: 0.003, bevel: 0.004, skirt: 0.008 }); R('satinBlk', body, ring([zToU(-1.940), 1.135], 0.050, 22), { w: 0.008, h: 0.006, off: 0.004, closed: true });
       SB('trim', [0, 1.800, -2.090], [0.110, 0.020, 0.028], { e: 0.35, mirror: false }); SB('tail', [0, 1.800, -2.116], [0.070, 0.011, 0.008], { e: 0.3, mirror: false }); for (const x of [0.36]) box('trim2', [x, 1.772, -2.098], [0.050, 0.070, 0.024], true); SB('hand', [0.440, 1.060, -2.212], [0.018, 0.090, 0.020], { e: 0.4, mirror: false }); for (const y of [1.180, 0.830]) SB('paint', [-0.545, y, -2.200], [0.080, 0.028, 0.014], { e: 0.3, mirror: false }); R('trim', top, [[U + 0.24, 1.318], [U - 0.05, 1.330]], { w: 0.014, h: 0.020, mirror: false }); if (!(o.rb > 1)) { cyl('dark', 0.10, 0.12, 0.10, at([-0.06, 1.000, -2.235], Math.PI / 2), false); P('plate', (a, b) => [-a, b, -2.206], rect(-0.40, 0.800, -0.18, 0.905, 0.006), null, { bevel: 0.003, skirt: 0.012, step: 0.08, mirror: false }); }
       geo('trim2', new THREE.CylinderGeometry(0.0022, 0.0036, 0.70, 6), at([-0.690, 1.560, 0.980], -0.10, 0, 0), false);
       if (dec) { // rays from the sill up to the tail, over a torn dark patch
         let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 - 0.5; }, z = zToU, LP = (m, l, k) => { let q = clipL(l, p => uH - 0.012 - p[0]); q = clipL(q, p => p[1] - 0.606); q = clipL(q, p => 1.255 - p[1]); q = clipL(q, p => p[0] - d2 - 0.008); const q2 = clipL(clipL(clipL(l, p => d2 - 0.008 - p[0]), p => p[1] - 0.606), p => p[0] - uD - 0.04); let q3 = clipL(l, p => p[0] - uH - 0.012); q3 = clipL(q3, p => p[1] - 1.052); q3 = clipL(q3, p => 1.250 - p[1]); q3 = clipL(q3, p => z(-1.86) - p[0]); for (const g of [q, q2, q3]) if (g.length > 2 && Math.abs(area2(g)) > 5e-4) P(m, body, g, null, { off: 0.0024 + k * 0.0018, bevel: 0, skirt: 0, step: 0.034 }); };
         const jag = []; for (let i = 0; i <= 26; i++) { const k = i / 26; jag.push([lerp(z(0.610), z(-0.30), k), lerp(0.800, 0.905, Math.pow(k, 1.6)) + rnd() * 0.024 * (i % 2 ? 1 : -1)]); } LP('decalBlk', [...jag, [z(-0.72), 1.30], [z(-1.02), 1.30], [z(-1.02), 0.95], [z(-0.95), 0.60], [z(0.58), 0.60]], 0); for (let i = 0; i < 7; i++) { const u = z(0.55) + i * 0.115, y = 0.842 + i * 0.012 + rnd() * 0.02; LP('decalBlk', [[u - 0.035, y], [u, y + 0.007], [u + 0.040, y + 0.002], [u, y - 0.005]], 0); }
         const ray = (m, y0, y1, w0, w1, k, s = 0.30, e = -1.86) => { const a = z(s), b = z(-0.62), c = z(e); LP(m, [[a, y0], [b, lerp(y0, y1, 0.46)], [c, y1], [c, y1 - w1], [b + 0.02, lerp(y0, y1, 0.46) - lerp(w0, w1, 0.5)], [a + 0.03, y0 - w0]], k); };
         ray('decalGrey', 0.700, 1.420, 0.030, 0.110, 1, 0.42); ray('decalWht', 0.668, 1.330, 0.018, 0.070, 1, 0.36); ray('decalRed', 0.650, 1.275, 0.014, 0.060, 2, 0.30); ray('decalBlu', 0.640, 1.215, 0.010, 0.026, 2, 0.24); ray('decalWht', 0.625, 1.160, 0.012, 0.060, 1, 0.10); ray('decalRed', 0.622, 1.100, 0.010, 0.040, 2, -0.05); ray('decalBlu', 0.735, 1.500, 0.008, 0.022, 2, 0.20); ray('decalGrey', 0.612, 1.045, 0.010, 0.050, 1, -0.20);
         P('decalBlk', sf.hoodMap, half([[0, 1.120, 0], [0.225, 1.120, 0.03], [0.190, 1.760, 0.05], [0, 1.800, 0]]), null, { off: 0.0024, bevel: 0, skirt: 0, step: 0.034 }); R('decalRed', sf.hoodMap, half([[0.232, 1.115, 0], [0.197, 1.765, 0.05], [0, 1.808, 0]]), { w: 0.009, h: 0.0028, profile: 'flat' });
       }
     }
     handle(t, -0.105, 1.150, { w: 0.080, h: 0.025 }); handle(t, -0.880, 1.165, { w: 0.080, h: 0.025 }); windscreen(t, { cowlX: 0.655, head: 'paint' });
     mirrorOf(t, { c: [0.925, 1.385, 0.520], h: [0.096, 0.108, 0.060], rake: 0.18, e: 0.34, mat: 'trim2', arm: [0.800, 1.265, 0.545], armH: [0.080, 0.024, 0.032], armUp: 0.35, armMat: 'trim2' });
     if (!pl) {
       const fg = ring([0.600, 0.668], 0.052, 24); P('F|flare', bmp, half([[0, 0.785, 0], [PF.max - 0.02, 0.785, 0.02], [PF.max, 0.755, 0.02], [PF.max - 0.03, 0.620, 0.04], [0.80, 0.560, 0.05], [0.46, 0.540, 0.04], [0, 0.535, 0]]), [fg], { bevel: 0.010, skirt: 0.05 }); eyeOf(t, 'F|', bmp, [0.600, 0.668], 0.042); P('F|flare', flat(0.780), [[0, 2.06], [0.55, 2.02], ...[1, 0.85, 0.7, 0.55, 0.4, 0.25, 0].map(k => { const p = PF(PF.max * k); return [Math.max(0, p[0] - 0.03 * p[2]), p[1] - 0.03 * p[3]]; })].filter((p, i) => i !== 2 || true), null, { bevel: 0, skirt: 0, step: 0.06 }); P('plate', (a, b) => [a, b, 2.382], rect(-0.180, 0.600, 0.180, 0.710, 0.008), null, { bevel: 0.004, skirt: 0.012, step: 0.08, mirror: false }); { const g = new THREE.TorusGeometry(0.036, 0.012, 7, 15, Math.PI); g.rotateY(Math.PI / 2); geo('F|hook', g, at([0.340, 0.785, 2.260]), true); }
       P('R|flare', rb, half([[0, 0.742, 0], [PRr.max, 0.742, 0.02], [PRr.max - 0.02, 0.60, 0.04], [PRr.max - 0.12, 0.500, 0.04], [0, 0.485, 0]]), null, { bevel: 0.010, skirt: 0.05 }); P('R|flare', flat(0.738), [[0, -2.16], ...[0, 0.2, 0.4, 0.6, 0.8, 1].map(k => { const p = PRr(PRr.max * k); return [Math.max(0, p[0] - 0.03 * Math.abs(p[2])), p[1] + 0.03 * Math.abs(p[3])]; }), [0.745, -2.00], [0.735, -2.14]], null, { bevel: 0, skirt: 0, step: 0.06 }); P('R|tail', rb, rect(0.640, 0.590, 0.760, 0.630, 0.008), null, { off: 0.001, bevel: 0.003, skirt: 0.004 });
       SB('S|satinBlk', [0.800, 0.505, -0.040], [0.070, 0.034, 0.880], { e: 0.24 }); box('trim2', [0.735, 0.545, -0.04], [0.05, 0.05, 1.82], true); { const g = new THREE.CylinderGeometry(0.055, 0.055, 0.62, 16); g.rotateZ(Math.PI / 2); geo('pipe', g, at([0.02, 0.560, -2.02]), false); }
     }
     underside(t, { axles: [ZF, ZR], r: 0.510, x0: 0.46, x1: 0.700, y: 0.50, fl: 0.55, rail: [2.20, -2.10], cutF: true, cutR: o.rb > 0 }); return t.B;
   }
   const K = {
     roof: { w: 0.600, y: 1.832, z0: 0.300, z1: -1.700, legs: 4 }, brow: [1.835, 0.44], pil: [0.715, 1.385, 0.900], vent: 1.40, step: { x: 0.835, y: 0.500, z0: 0.86, z1: -0.94 }, tubeF: [0.42, 0.62, 1.02, 2.46], spare: [-0.050, 1.075, -2.450], pivot: [-0.68, 0.755, -2.360],
     snork: { path: [[-0.700, 1.105, 1.16, 0.030, 0.012], [-0.718, 1.115, 1.11, 0.054, 0.070], [-0.732, 1.140, 1.01, 0.062, 0.088], [-0.740, 1.200, 0.925, 0.060, 0.084], [-0.745, 1.300, 0.850, 0.056, 0.076], [-0.738, 1.460, 0.755, 0.054, 0.066], [-0.728, 1.640, 0.665, 0.054, 0.064], [-0.724, 1.780, 0.615, 0.058, 0.066], [-0.724, 1.870, 0.600, 0.070, 0.072]], bolts: [[-0.768, 1.13, 1.03], [-0.776, 1.20, 0.94]] },
     can: (i) => [0.815, 1.520, -1.30 - i * 0.24],
     front(t, o) { // short bumper: open wheels, winch in the middle, a hoop on top
       const { P, R, box, tube, bolt, cube, cyl, at } = t, S = 'steel', full = o.fb === 1, x1 = full ? 0.860 : 0.660, sh = shell(t, S, { cols: full ? [[0, 2.440], [0.500, 2.440], [0.660, 2.390], [0.860, 2.240]] : [[0, 2.440], [0.560, 2.440], [0.660, 2.400]], top: full ? [[0, 0.790], [0.500, 0.790], [0.660, 0.790], [0.860, 0.785]] : [[0, 0.790], [0.560, 0.790], [0.660, 0.790]], bot: full ? [[0, 0.585], [0.500, 0.585], [0.660, 0.610], [0.860, 0.700]] : [[0, 0.585], [0.480, 0.585], [0.660, 0.690]].map((p, i) => i === 1 ? [0.560, 0.600] : p), depth: 0.30 }), { pt } = sh;
       cube([0.205, 0.690, 2.462], 0.082, 0, true); for (const x of [0.30, 0.52]) bolt([x, 0.765, 2.443]); t.fold('steel2', [[0, 0.543, 2.385], [0.500, 0.543, 2.385]], [[0, 0.415, 2.250], [0.430, 0.415, 2.250]], [0, 0.7, 1.9]); t.fold('steel2', [[0, 0.415, 2.250], [0.430, 0.415, 2.250]], [[0, 0.400, 1.950], [0.400, 0.400, 1.950]], [0, 0.8, 2.0]); for (const x of [-0.24, 0, 0.24]) { const g = new THREE.CircleGeometry(0.042, 4); g.scale(1.5, 0.9, 1); t.geo('dark', g, at([x, 0.482, 2.3225], 0.81), false); }
       box(S, [0.420, 0.690, 2.462], [0.022, 0.080, 0.050], true); t.shackle([0.420, 0.655, 2.500], 0.040, 1, true, 'chrome'); // hawse and winch
       { const s = rect(-0.150, 0.655, 0.150, 0.725, 0.034); P('chrome', (a, b) => [a, b, 2.452], s, [rect(-0.085, 0.678, 0.085, 0.702, 0.011)], { bevel: 0.006, skirt: 0.012, mirror: false }); box('dark', [0, 0.690, 2.445], [0.18, 0.03, 0.004], false); } if (o.winch || o.fb === 2) { t.SB('trim2', [0, 0.850, 2.300], [0.130, 0.056, 0.080], { e: 0.3, mirror: false }); cyl('trim2', 0.045, 0.045, 0.30, at([0, 0.840, 2.200], 0, 0, Math.PI / 2), false, 16); if (o.winch) t.shackle([0, 0.675, 2.490], 0.026, 1, false); }
       if (o.fb === 2) tube(S, [[0.470, 0.800, 2.340], [0.440, 0.915, 2.375], [0.370, 0.965, 2.385], [0, 0.965, 2.390]], 0.024, true, 0.08); box('dark', [0, 0.690, 2.170], [0.92, 0.18, 0.26], false); box('trim2', [0.36, 0.60, 2.10], [0.08, 0.12, 0.40], true); { const g = new THREE.CylinderGeometry(0.030, 0.030, 1.30, 12); g.rotateZ(Math.PI / 2); t.geo('trim2', g, at([0, 0.430, 1.720]), false); }
     },
     rear(t, o) {
       const { P, R, box, tube, bolt, cube, cyl, at } = t, S = 'steel', sh = shell(t, S, { sg: -1, cols: [[0, 2.360], [0.560, 2.360], [0.740, 2.310], [0.870, 2.180], [0.895, 2.020]], top: [[0, 0.745], [0.560, 0.745], [0.740, 0.745], [0.870, 0.745], [0.895, 0.745]], bot: [[0, 0.560], [0.560, 0.560], [0.740, 0.580], [0.870, 0.640], [0.895, 0.660]], depth: 0.18 }), { pt, yaw } = sh;
       cube(pt(0.480, 0.655, 0.024), 0.070, Math.PI, true, 0, 'wlamp'); for (const x of [0.12, 0.34, 0.66]) bolt(pt(x, 0.725, 0.004), 0, yaw(x)); tube(S, [[0.600, 0.690, -2.350], [0.660, 0.690, -2.420], [0.860, 0.690, -2.330], [0.955, 0.690, -2.140], [0.930, 0.690, -2.010]], 0.028, true, 0.07); tube(S, [[0.600, 0.610, -2.350], [0.660, 0.610, -2.420], [0.850, 0.615, -2.330], [0.945, 0.625, -2.150], [0.920, 0.640, -2.020]], 0.026, true, 0.07); box(S, [0, 0.490, -2.300], [0.115, 0.115, 0.24], false); box('dark', [0, 0.490, -2.421], [0.066, 0.066, 0.003], false); t.shackle([0.300, 0.600, -2.400], 0.036, -1); box('dark', [0, 0.65, -2.10], [1.40, 0.18, 0.18], false);
       if (o.rb > 1) { carrier(t, K); const c = K.spare; tube(S, [[c[0], c[1] + 0.05, c[2] + 0.14], [c[0], c[1] + 0.50, c[2] + 0.14], [c[0], c[1] + 0.56, c[2] + 0.02]], 0.018, false, 0.05); cube([c[0], c[1] + 0.590, c[2] - 0.030], 0.080, Math.PI, false, 0, 'wlamp'); P('plate', (a, b) => [-a, b, -2.375], rect(-0.42, 0.600, -0.60 + 0.42, 0.715, 0.006), null, { bevel: 0.003, skirt: 0.012, step: 0.08, mirror: false }); } if (o.rb > 2) { ladder(t, 0.560, -2.260, -2.170, 0.80, 1.880, 0.100, 6); can(t, [0.830, 1.470, -1.42], 'canBlk', 0, 0.045, 0.170, 0.130); box(S, [0.770, 1.470, -1.42], [0.02, 0.40, 0.30], false); }
     },
     lt4(t, o, Y, z) { const { lamp, box, tube, cube } = t, w = o.rf ? K.roof.w : 0.62, y = Y + 0.085; tube('steel', [[-w, y - 0.076, z], [w, y - 0.076, z]], 0.014, false); if (o.rf) tube('steel', [[-w, y - 0.09, z - 0.02], [-w + 0.02, y + 0.080, z - 0.02], [w - 0.02, y + 0.080, z - 0.02], [w, y - 0.09, z - 0.02]], 0.014, false, 0.05); for (let i = -3; i <= 3; i++) { lamp([i * w * 0.292, y, z + 0.045], 0.072, 0, false, 0, 'wlamp'); box('steel', [i * w * 0.292, y - 0.070, z + 0.01], [0.034, 0.03, 0.04], false); } const [a, b, c] = K.pil; cube([a, b, c], 0.095, 0.12, true); box('steel', [a, b - 0.062, c - 0.02], [0.03, 0.05, 0.04], true); } };
   const kit = (Q, o) => kitOf(Q, sf, K, o);
   return { sf, build, kit, K, wheel: (Q, o) => wheelOf(Q, Object.assign({ r: WR, w: 0.290, rr: 0.222, style: 'y', n: 6, dish: 0.035, lugs: 5 }, o)) };
 })();
 // ================= Upright box wagon: 4817 x 1931 x 1969, wheelbase 2890, tyres 295/40 R22 =================
 CAR.bukh = (() => {
   const ZF = 1.445, ZR = -1.445, WR = 0.397, HM = spline([[0.60, 1.262], [0.85, 1.250], [1.10, 1.231], [1.40, 1.201], [1.70, 1.163], [1.90, 1.131], [2.02, 1.108], [2.12, 1.082]]);
   const sf = surfaces({ hw: 0.872, yr: 0.8, wf: [1.45, 2.02], wr: [1.40, 2.00], uz: [0.90, 0.88],
     plan: [[0, 2.118], [0.16, 2.117], [0.32, 2.112], [0.46, 2.102], [0.60, 2.088], [0.72, 2.072], [0.80, 2.052], [0.842, 2.018], [0.860, 1.955], [0.866, 1.86], [0.871, 1.70], [0.872, 1.50], [0.872, 1.2], [0.872, 0.9], [0.872, 0.6], [0.872, 0.3], [0.872, 0], [0.872, -0.3], [0.872, -0.6], [0.872, -0.9], [0.872, -1.2], [0.872, -1.5], [0.872, -1.75], [0.871, -1.92], [0.862, -2.02], [0.830, -2.075], [0.760, -2.096], [0.62, -2.101], [0.46, -2.103], [0.30, -2.104], [0.15, -2.104], [0, -2.104]],
     side: [[0.45, -0.020], [0.60, -0.005], [0.80, 0], [1.10, 0], [1.25, -0.006], [1.50, -0.040], [1.70, -0.074], [1.85, -0.099], [1.97, -0.120]],
     front: [[0.45, -0.02], [0.70, 0], [0.95, 0], [1.05, -0.008], [1.12, -0.03], [1.95, -0.5]], rear: [[0.45, 0], [0.80, 0], [1.15, 0], [1.30, -0.006], [1.60, -0.036], [1.97, -0.074]],
     sculpt: (z, y) => [-0.011 * smooth(1.177, 1.190, y) - 0.005 * smooth(0.806, 0.794, y) * smooth(-2.0, -1.9, z), 0],
     wingTop: pwl([[0, 1.083], [0.80, 1.082], [1.05, 1.088], [1.40, 1.112], [1.80, 1.140], [2.20, 1.162], [2.6, 1.172], [9, 1.174]]), wingR: () => 0.022,
     hood: (x, z) => { const a = Math.abs(x); return HM(z) - 0.016 * a * a - lerp(0.050, 0.012, smooth(0.9, 2.05, z)) * smooth(0.650, 0.735, a) + 0.017 * smooth(0.45, 0.39, a) * smooth(2.02, 1.80, z); },
     topZ: [[-2.2, 1.892], [-1.7, 1.902], [-1.0, 1.907], [-0.3, 1.906], [0.2, 1.892], [0.45, 1.868], [0.8, 1.82]], topR: () => 0.052,
     roof: (x, z) => 1.950 - 0.040 * x * x - 0.16 * Math.pow(Math.max(0, z + 0.10), 2) - 0.03 * Math.pow(Math.max(0, -1.6 - z), 2) + (Math.abs(x) < 0.56 ? 0.004 * Math.cos(x * 27) * smooth(0.30, 0.10, z) * smooth(-1.95, -1.75, z) : 0),
     square: { top: [0.26, -1], wing: [0.26, 1, 0.985, 0.055] },
     scr: { b: [1.268, 0.795], eb: [1.258, 0.735], t: [1.856, 0.525], et: [1.846, 0.475], bulge: 0.008 } });
   const { zToU, body, wing, top } = sf, U = sf.U, GE = U - 0.585, uF = zToU(ZF), uR = zToU(ZR);
   const PF = planCurve([[0, 2.288], [0.30, 2.284], [0.55, 2.264], [0.72, 2.216], [0.84, 2.136], [0.915, 2.030], [0.945, 1.930], [0.952, 1.850]]), PRr = planCurve([[0, -2.242], [0.35, -2.240], [0.62, -2.224], [0.79, -2.170], [0.890, -2.070], [0.935, -1.950], [0.945, -1.840]]);
   const bmp = bumperMap(PF, [[0.31, -0.10], [0.37, -0.035], [0.44, -0.006], [0.52, 0], [0.62, 0], [0.665, -0.008], [0.70, -0.030]]), rb = bumperMap(PRr, [[0.44, -0.07], [0.49, -0.022], [0.55, 0], [0.66, 0], [0.695, -0.010], [0.722, -0.035]], -1);
   const AF = arch(uF, 0.455, 0.425, 0.892, 0.40, 3.6), AFo = arch(uF, 0.600, 0.560, 0.972, 0.40, 4.0), AR = arch(uR, 0.440, 0.435, 0.905, 0.40, 3.6), ARo = arch(uR, 0.600, 0.590, 0.985, 0.40, 4.0);
   const W1 = onSide(sf, [[0.600, 1.300, 0.05], [0.395, 1.742, 0.05], [-0.030, 1.765, 0.04], [-0.030, 1.285, 0.06], [0.560, 1.283, 0.05]]), W2 = onSide(sf, [[-0.345, 1.282, 0.05], [-0.345, 1.768, 0.05], [-0.880, 1.770, 0.05], [-0.880, 1.282, 0.05]]), W3 = onSide(sf, [[-1.165, 1.285, 0.05], [-1.165, 1.770, 0.05], [-1.860, 1.768, 0.05], [-1.860, 1.285, 0.05]]);
   function build(Q, lin, o = {}) {
     const t = tools(Q, lin, sf), { P, R, line, box, SB, geo, at, mv, cyl, comb, eye } = t, pl = lin, z = zToU;
     const lip = 1.050, shut = [[0.790, 1.050], [0.90, 1.052], [1.05, 1.057], [1.40, 1.081], [1.80, 1.109], [2.20, 1.131], [2.45, 1.139], [2.80, 1.142]];
     const bn = bonnet(t, { mat: 'paint', lip: [[0, lip, 0], [0.40, lip, 0], [0.70, lip, 0]], shut, round: 1, cols: [0.385, 0.405, 0.425, 0.455, 0.645, 0.668, 0.692, 0.716, 0.740] });
     if (!pl) { const h = sf.hoodMap, zc = t.cowlZ(0.70); R('seam', h, [[0.706, 2.020], [0.706, 1.50], [0.706, zc + 0.03]], { w: 0.007, h: 0.0016, off: 0.003, profile: 'flat' }); R('seam', h, [[0.706, 2.022], [0.40, 2.052], [0, 2.064]], { w: 0.007, h: 0.0016, off: 0.003, profile: 'flat' }); for (const x of [0.415]) R('paint', h, [[x + 0.02, 1.86], [x, 1.0]], { w: 0.010, h: 0.003, profile: 'ridge' }); }
     // face and wings in one skin
     const uD = z(0.726), foot = footOf(t, [bn.uS, bn.sS], [[0.760, 0.800], [0.790, 0.765], [0.815, 0.745]]), LX = 0.632, LY = 0.918, g0 = half([[0, 1.018, 0], [0.424, 1.014, 0.035], [0.434, 0.800, 0.050], [0.380, 0.772, 0.040], [0, 0.770, 0]]), af = AF.filter(p => p[1] > 0.56);
     P('paint', wing, [[0, lip - 0.004], [0.40, lip - 0.004], [0.76, lip - 0.004], ...shut.filter(p => p[0] < bn.uS - 0.03).map(p => [p[0], p[1] - 0.004]), [bn.uS, bn.sS], ...foot, [uD - 0.003, 1.10], [uD - 0.003, 0.560], [uF + 0.45, 0.560], ...rev(af).filter(p => p[0] > uF || p[1] > 0.69), [0, 0.690], ...g0], pl ? null : [ring([LX, LY], 0.112, 34)], { bevel: 0.006, skirt: 0.030, step: 0.022 });
     line(wing, [[uD, 1.135], [uD, 0.560]]);
     if (!pl) {
       // grille of upright bars with a blank disc, round lamps in square corners, indicators on the wings
       P('dark', body, half([[0, 1.03, 0], [0.45, 1.03, 0], [0.45, 0.76, 0], [0, 0.76, 0]]), null, { off: -0.036, bevel: 0, skirt: 0, step: 0.06 }); comb('meshBlk', body, [[-0.01, 0.775], [0.425, 0.780], [0.424, 1.014], [-0.01, 1.014]], 0.030, 0.020, 0.896, { w: 0.004, h: 0.008, off: -0.034, profile: 'flat' });
       const bl = !!(o.fb && o.fb !== 3); for (let i = 0; i < 7; i++) { const x = 0.030 + i * 0.0585; R(bl ? 'satinBlk' : 'chrome', body, [[x, 0.784], [x, 1.006]], { w: 0.014, h: 0.020, off: -0.016, profile: 'ridge' }); } R(bl ? 'gloss' : 'silver', body, half([[0, 1.020, 0], [0.426, 1.016, 0.035], [0.436, 0.799, 0.050], [0.381, 0.770, 0.040], [0, 0.768, 0]]), { w: 0.011, h: 0.010, off: 0.002 });
       { const f = frame(body, 0, 0.898), m = (d) => mv(0, 0.898, f.p[2] + d); cyl('gloss', 0.096, 0.100, 0.030, m(0.002).multiply(t.rX(Math.PI / 2)), false, 36); geo('silver', new THREE.TorusGeometry(0.094, 0.0045, 6, 36), m(0.017), false); }
       P('trim2', body, ring([LX, LY], 0.114, 32), null, { off: -0.030, bevel: 0, skirt: 0 }); eye(body, [LX, LY], 0.098, { off: 0.004 }); geo('drl', new THREE.TorusGeometry(0.097, 0.0075, 7, 40), at(V.mad(frame(body, LX, LY).p, frame(body, LX, LY).n, 0.007), 0, Math.atan2(frame(body, LX, LY).n[0], frame(body, LX, LY).n[2])), true);
       R('seam', body, rpoly([[0.468, 1.044, 0.02], [0.468, 0.800, 0.02], [0.500, 0.772, 0.02], [0.790, 0.772, 0.04], [0.800, 1.044, 0.02]], false), { w: 0.006, h: 0.0018, profile: 'flat' });
       SB('trim2', [0.770, 1.106, 1.875], [0.060, 0.018, 0.105], { e: 0.5 }); SB('smokeLt', [0.770, 1.132, 1.880], [0.046, 0.046, 0.086], { e: 0.62, shape: (x, y, q) => [x, y, q] }); SB('amber', [0.770, 1.122, 1.870], [0.026, 0.024, 0.040], { e: 0.6 });
     }
     // doors, quarter and corner post: one skin, windows cut out
     const pil = pillarOf(sf), uP = pil[pil.length - 1][0], gut = (u) => sf.end('top', u) - 0.046, gr = Array.from({ length: 60 }, (_, i) => { const u = lerp(uP + 0.004, GE, i / 59); return [u, gut(u)]; }), ar = AR.filter(p => p[1] > 0.56);
     P('paint', top, [[uD, 1.140], [uD - 0.012, 1.200], ...pil.slice(1), ...gr, [GE, 0.720], [uR + 0.44, 0.720], ...rev(ar).filter(p => p[0] < uR || p[1] > 0.720), [uR - 0.45, 0.545], [uD, 0.545]], [W1, W2, W3], { bevel: 0.005, skirt: 0.016 });
     const dl = (a, y0, y1) => line(top, [[z(a), y0], [z(a), (y0 + y1) / 2], [z(a), y1]], false, 0.006); dl(-0.275, gut(z(-0.275)), 0.562); { const k = AR.filter(p => p[0] < uR).map(p => [p[0] - 0.040, p[1] + 0.02]).filter(p => p[1] > 0.57 && p[0] < z(-1.03)); line(top, [[z(-1.030), gut(z(-1.030))], [z(-1.030), 1.10], [z(-1.030), 0.95], ...rev(k)], false, 0.006); } line(body, [[uD, 0.562], [z(-0.92), 0.562]], false, 0.005);
     pane(t, top, W1); pane(t, top, W2); pane(t, top, W3); if (!pl) { R('gloss', top, [[z(0.330), 1.292], [z(0.330), 1.750]], { w: 0.014, h: 0.004, off: -0.009 }); P('gloss', top, onSide(sf, [[-1.918, 1.300, 0.016], [-1.918, 1.768, 0.016], [-1.962, 1.768, 0.016], [-1.962, 1.300, 0.016]]), null, { off: 0.004, bevel: 0.004, skirt: 0.008 }); for (const W of [W1, W2, W3]) R('paint', top, inset(W, -0.022), { w: 0.012, h: 0.006, off: -0.001, closed: true }); }
     // filler between wing, bulkhead and pillar
     { const lo = [[bn.uS, bn.sS], ...foot].map(q => { const p = wing(...q); return [p[0] - 0.003, p[1] - 0.004, p[2] + 0.008]; }), hi = [0, 0.03, 0.06, 0.10].map(k => { const p = top(...sf.sideS(lerp(sf.C.eb[1], sf.C.et[1], k) - 0.01, lerp(sf.C.eb[0], sf.C.et[0], k))); return [p[0] - 0.012, p[1] - 0.02, p[2]]; }), n = Math.min(lo.length, hi.length) - 1, m = (a, b) => { const f = clamp01(a) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; return [0, 1, 2].map(k => lerp(lerp(lo[i][k], lo[i + 1][k], q), lerp(hi[i][k], hi[i + 1][k], q), b)); }; sheet(t.bk('well'), m, 8, 2); }
     // roof cap over a drip rail
     { const row = rowOf(sf, uP + 0.002, U, 100), lo = row.map(([u]) => [u, gut(u) + 0.004]); P('paint', top, [...lo, ...rev(row)], null, { bevel: 0.004, skirt: (p) => p[1] < sf.end('top', Math.min(p[0], U)) ? 0.014 : 0.002, step: 0.026 }); roofSheet(t, 'paint', row); R('paint', top, lo.map(p => [p[0], p[1] + 0.012]), { w: 0.026, h: 0.018, step: 0.05 }); R('seam', top, lo.map(p => [p[0], p[1] - 0.004]), { w: 0.010, h: 0.006, step: 0.05, profile: 'flat' }); }
     // tail: door hinged on the left, glass, lamps under the door corners
     const gw = [[U, 1.812, 0], [GE + 0.100, 1.806, 0.055], [GE + 0.092, 1.292, 0.055], [U, 1.286, 0]]; P('paint', top, [[U, 0.720], [GE + 0.004, 0.720], ...gr.slice(-1).map(p => [GE + 0.004, p[1]]), [U, gut(U)], ...half(gw)], null, { bevel: 0.005, skirt: 0.014 });
     P('gloss', top, half([[U, 1.816, 0], [GE + 0.096, 1.810, 0.055], [GE + 0.088, 1.288, 0.055], [U, 1.282, 0]]), null, { off: -0.004, bevel: 0.002, skirt: 0.006, step: 0.04 }); P('glassR', top, half([[U, 1.790, 0], [GE + 0.122, 1.784, 0.045], [GE + 0.114, 1.314, 0.045], [U, 1.308, 0]]), null, { off: -0.0025, bevel: 0.001, skirt: 0.002, step: 0.05 });
     line(top, [[GE, 0.725], [GE, 1.3], [GE, gut(GE)]], false, 0.006);
     if (!pl) {
       const bk = (a, b) => [a, b, -2.106]; bk.flip = true; const B2 = (x, y, d) => [x, y, body(U - 0.3, y)[2] - d];
       P('trim', top, half([[U, 1.856, 0], [U - 0.300, 1.852, 0.02], [U - 0.255, 1.816, 0.02], [U, 1.816, 0]]), null, { off: 0.012, bevel: 0.008, skirt: 0.02, step: 0.04 }); P('tail', top, half([[U, 1.846, 0], [U - 0.250, 1.843, 0.008], [U - 0.250, 1.826, 0.008], [U, 1.826, 0]]), null, { off: 0.0135, bevel: 0.003, skirt: 0.004, step: 0.05 });
       for (const y of [1.250, 0.870]) SB('satinBlk', B2(0.590, y, 0.012), [0.044, 0.040, 0.024], { e: 0.28, mirror: false }); P('trim2', (a, b) => [-0.480 - a, b, -2.1065], rect(-0.100, 0.990, 0.100, 1.080, 0.016), null, { bevel: 0.002, skirt: 0.004, mirror: false }); SB('gloss', [-0.480, 1.060, -2.112], [0.092, 0.020, 0.012], { e: 0.4, mirror: false }); R('silver', (a, b) => [-0.480 - a, b, -2.108], [[-0.098, 0.988], [0.098, 0.988]], { w: 0.006, h: 0.004, mirror: false });
       const tl = (a, b) => { const p = body(U - 0.690 + a, b); return [p[0], b, p[2] - 0.020]; }; P('gloss', tl, rect(-0.150, 0.728, 0.146, 0.846, 0.018), null, { bevel: 0.005, skirt: 0.022, step: 0.02 }); P('tailDk', tl, rect(-0.142, 0.735, 0.138, 0.839, 0.016), null, { off: 0.002, bevel: 0.003, skirt: 0.004, step: 0.02 }); R('tailBar', tl, rpoly([[0.118, 0.822, 0.008], [-0.122, 0.822, 0.020], [-0.122, 0.752, 0.020], [0.118, 0.752, 0.008]], false), { w: 0.017, h: 0.006, off: 0.003 }); P('tail', tl, rect(-0.095, 0.775, 0.118, 0.800, 0.006), null, { off: 0.003, bevel: 0.002, skirt: 0.002, step: 0.03 });
       // moulding along the flanks, chrome line at the waist, handles, side vents of the wing, hinges
       const zs = [[1.905, -1.985]]; for (const [a, b] of zs) { const l = []; for (let i = 0; i <= 40; i++) l.push([z(lerp(a, b, i / 40)), 1.006]); R('gloss', body, l, { w: 0.050, h: 0.016, profile: 'bar', step: 0.05 }); R(bl0(o) ? 'satinBlk' : 'silver', body, l, { w: 0.010, h: 0.003, off: 0.0162, profile: 'flat', step: 0.05 }); }
       for (const x of [0.726, -0.275, -1.030]) R('seam', body, [[z(x), 0.978], [z(x), 1.034]], { w: 0.008, h: 0.002, off: 0.0165, profile: 'flat' }); for (const [a, l] of [[-0.110, 1], [-0.920, 1]]) { const f = frame(body, z(a), 1.008); SB('hand', V.mad(f.p, f.n, 0.040), [0.014, 0.017, 0.098], { e: 0.42 }); cyl('gloss', 0.021, 0.021, 0.020, at(V.mad(frame(body, z(a - 0.085), 1.008).p, f.n, 0.052), 0, 0, Math.PI / 2), true, 14); }
       for (const h of [0.720, -0.281]) for (const y of [1.105, 0.700]) { const f = frame(body, z(h), y); SB('black', V.mad(f.p, f.n, 0.006), [0.012, 0.038, 0.012], { e: 0.4 }); }
       P('gloss', wing, rpoly([[z(0.945), 1.112, 0.01], [z(0.800), 1.120, 0.01], [z(0.800), 1.062, 0.01], [z(0.900), 1.062, 0.01]]), null, { off: 0.003, bevel: 0.003, skirt: 0.006 }); for (let i = 0; i < 4; i++) R('satinBlk', wing, [[z(0.905 - i * 0.026), 1.070], [z(0.905 - i * 0.026), 1.106]], { w: 0.012, h: 0.007, off: 0.003, profile: 'ridge' });
       line(body, rect(z(-1.62) - 0.09, 1.045, z(-1.62) + 0.09, 1.150, 0.02), true);
       if (!(o.rb > 1)) { SB('trim2', [FSX, 1.17, -2.150], [0.12, 0.12, 0.07], { e: 0.4, mirror: false }); if (o.cov) { // drum over the spare: dark rim, body-coloured band, blank face
           const m = (d) => at([FSX, 1.170, -2.330 + d], -Math.PI / 2), L = (mat, pts) => geo(mat, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 56), m(0), false); L('black', [[0.405, -0.175], [0.415, -0.12], [0.415, 0.080], [0.408, 0.135], [0.388, 0.172], [0.372, 0.180]]); L('silver', [[0.373, 0.1795], [0.366, 0.1835], [0.360, 0.1800]]); L('paint', [[0.361, 0.180], [0.330, 0.184], [0.300, 0.183], [0.292, 0.176]]); L('gloss', [[0.293, 0.178], [0.20, 0.1815], [0.10, 0.1830], [0, 0.1835]]); } }
       geo('trim2', new THREE.CylinderGeometry(0.0022, 0.0036, 0.30, 6), at([0.52, 2.055, -1.72], -0.55, 0, 0), false);
     }
     // broad square flares in the body colour
     { const off = [0.080, 0.122, 0.100][o.fl || 0], mat = o.fl === 2 ? 'steel' : 'paint', b = o.fl === 2 ? 0.009 : 0, gx = o.fl ? 0.03 : 0, gO = (A, u) => A.map(p => [u + (p[0] - u) * (1 + gx * 1.3), p[1] + gx * smooth(0.5, 0.9, p[1])]), fo = gO(AFo, uF).filter(p => p[1] > 0.445 && (p[0] > uF || p[1] > 0.700)), fi = AF.filter(p => p[1] > 0.445 && (p[0] > uF || p[1] > 0.700)), ro = gO(ARo, uR).filter(p => p[1] > 0.445 && (p[0] < uR || p[1] > 0.722)), ri = AR.filter(p => p[1] > 0.445 && (p[0] < uR || p[1] > 0.722)); for (const [a, c, u] of [[fo, fi, uF], [ro, ri, uR]]) { flare(t, mat, body, a, c, off, { bolts: b, bevel: 0.012, deep: 0.060 }); if (!pl) { const mid = a.map((p, i) => { const q = c[Math.min(c.length - 1, Math.round(i / (a.length - 1) * (c.length - 1)))]; return [lerp(p[0], q[0], 0.42), lerp(p[1], q[1], 0.42)]; }); R(mat, body, mid, { w: 0.022, h: 0.007, off: off - 0.001, profile: 'ridge' }); R('trim2', body, c, { w: 0.016, h: 0.010, off: off - 0.012 }); } } }
     windscreen(t, { cowlX: 0.800, head: 'paint', edge: 0.066, b: 0.06, t: 0.92 }); if (!pl) { const w = sf.wT, e = (v) => w(v) - 0.034; R('paint', sf.screen, half([[0, 0.985, 0], [e(0.985), 0.985, 0], [e(0.5), 0.5, 0], [e(0.0), 0.0, 0], [0, 0.0, 0]]), { w: 0.052, h: 0.008, off: 0.007, profile: 'bar' }); }
     mirrorOf(t, { c: [0.990, 1.345, 0.585], h: [0.118, 0.080, 0.066], rake: 0.26, e: 0.55, mat: 'mcap', arm: [0.862, 1.262, 0.610], armH: [0.046, 0.055, 0.034], armUp: 0.25 });
     if (!pl) {
       const f = o.fb === 2 ? '' : 'F|', PM = PF.max, si = rpoly([[0.500, 0.628, 0.015], [0.955, 0.618, 0.03], [0.945, 0.480, 0.04], [0.860, 0.428, 0.03], [0.600, 0.428, 0.03], [0.505, 0.478, 0.03]]), ci = half([[0, 0.560, 0], [0.350, 0.560, 0.015], [0.330, 0.470, 0.02], [0, 0.468, 0]]);
       P(f + 'paint', bmp, [...half([[0, 0.700, 0], [PM, 0.700, 0.01], [PM, 0.470, 0.03], [PM - 0.10, 0.370, 0.04], [0.60, 0.345, 0.04], [0.40, 0.375, 0.04], [0, 0.372, 0]]), ...rev(ci)], [si], { bevel: 0.010, skirt: 0.040 }); P(f + 'dark', bmp, ci, null, { off: -0.040, bevel: 0, skirt: 0, step: 0.05 }); P(f + 'dark', bmp, inset(si, -0.01), null, { off: -0.038, bevel: 0, skirt: 0, step: 0.05 });
       comb(f + 'meshBlk', bmp, [[-0.01, 0.469], [0.330, 0.471], [0.350, 0.560], [-0.01, 0.560]], 0.034, 0.022, 0.515, { w: 0.004, h: 0.008, off: -0.020, profile: 'flat' }); comb(f + 'meshBlk', bmp, inset(si, 0.002), 0.034, 0.022, 0.530, { w: 0.004, h: 0.008, off: -0.022, profile: 'flat' }); for (const y of [0.578, 0.526]) R(f + 'paint', bmp, [[0.515, y], [0.90, y - 0.004]], { w: 0.018, h: 0.012, off: -0.008 }); R(f + 'gloss', bmp, si, { w: 0.010, h: 0.006, off: 0.001, closed: true });
       P(f + 'trim2', bmp, half([[0, 0.366, 0], [0.42, 0.368, 0], [0.61, 0.338, 0.03], [PM - 0.10, 0.360, 0.03], [PM - 0.13, 0.330, 0.02], [0.60, 0.305, 0.03], [0.38, 0.335, 0.03], [0, 0.335, 0]]), null, { off: 0.004, bevel: 0.006, skirt: 0.03 }); P(f + 'drl', bmp, rect(0.660, 0.352, 0.880, 0.366, 0.006), null, { off: 0.012, bevel: 0.003, skirt: 0.010 });
       P(f + 'paint', flat(0.698), [[0, 2.08], [0.74, 2.04], [0.80, 1.98], [0.86, 1.86], ...[1, 0.85, 0.7, 0.55, 0.4, 0.25, 0].map(k => { const p = PF(PM * k); return [Math.max(0, p[0] - 0.026 * p[2]), p[1] - 0.026 * p[3]]; })], null, { bevel: 0, skirt: 0, step: 0.06 }); if (o.fb !== 1 && o.fb !== 4) P('plate', (a, b) => [a, b, 2.304], rect(-0.260, 0.575, 0.260, 0.685, 0.008), null, { bevel: 0.004, skirt: 0.016, step: 0.08, mirror: false });
       const RM = PRr.max; P('R|paint', rb, half([[0, 0.718, 0], [RM, 0.718, 0.01], [RM, 0.590, 0.04], [RM - 0.12, 0.500, 0.05], [0.60, 0.478, 0.03], [0, 0.478, 0]]), null, { bevel: 0.010, skirt: 0.05 }); P('R|paint', flat(0.714), [[0, -2.07], ...[0, 0.2, 0.4, 0.6, 0.8, 1].map(k => { const p = PRr(RM * k); return [Math.max(0, p[0] - 0.03 * Math.abs(p[2])), p[1] + 0.03 * Math.abs(p[3])]; }), [0.86, -1.84], [0.85, -2.00], [0.80, -2.07]], null, { bevel: 0, skirt: 0, step: 0.06 });
       P('R|trim2', rb, half([[0, 0.506, 0], [0.62, 0.506, 0.02], [0.66, 0.470, 0.02], [0, 0.452, 0]]), null, { off: 0.004, bevel: 0.006, skirt: 0.03 }); P('R|tail', rb, rect(0.560, 0.636, 0.760, 0.662, 0.010), null, { off: 0.002, bevel: 0.004, skirt: 0.006 }); for (const x of [0.310, 0.450]) line2(t, rb, x); P('plate', (a, b) => [-a, b, o.rb ? -2.400 : -2.258], rect(-0.260, 0.560, 0.260, 0.680, 0.008), null, { bevel: 0.004, skirt: 0.016, step: 0.08, mirror: false });
       // side pipes with tread, tail pipes ahead of the rear wheels
       for (const dy of [0, 0.030]) SB('S|silver', [0.895, 0.432 + dy, 0.015], [0.052 - dy * 0.5, 0.012, 0.830], { e: 0.35 }); SB('S|satinBlk', [0.870, 0.447, 0.015], [0.060, 0.026, 0.845], { e: 0.30 }); box('trim2', [0.815, 0.505, 0.015], [0.10, 0.070, 1.70], true); for (const k of [0, 1]) { const g = new THREE.CylinderGeometry(0.040, 0.040, 0.16, 18, 1, true); g.rotateZ(Math.PI / 2); g.scale(1, 0.72, 1); geo('chrome', g, mv(0.850, 0.352, -0.665 - k * 0.095), true); const c = new THREE.CircleGeometry(0.037, 16); c.rotateY(Math.PI / 2); c.scale(1, 0.72, 1); geo('dark', c, mv(0.9285, 0.352, -0.665 - k * 0.095), true); }
     }
     if (!pl) { box('dark', [0.760, 0.560, 1.985], [0.15, 0.24, 0.12], true); box('dark', [0.760, 0.600, -2.010], [0.15, 0.18, 0.12], true); }
     underside(t, { axles: [ZF, ZR], r: 0.505, x0: 0.52, x1: 0.850, y: 0.44, fl: 0.50, rail: [2.10, -2.10], cutF: o.fb === 1 || o.fb === 4, cutR: o.rb > 0 }); return t.B;
   }
   const FSX = 0.150, bl0 = (o) => !!(o.fb && o.fb !== 3), line2 = (t, m, x) => t.R('R|seam', m, [[x, 0.708], [x, 0.510]], { w: 0.006, h: 0.0016, profile: 'flat' });
   const SN = [[-0.905, 1.050, 1.16, 0.024, 0.012], [-0.900, 1.062, 1.11, 0.044, 0.090], [-0.898, 1.086, 1.01, 0.052, 0.104], [-0.896, 1.140, 0.90, 0.052, 0.100], [-0.890, 1.250, 0.800, 0.052, 0.096], [-0.872, 1.420, 0.715, 0.052, 0.094], [-0.845, 1.620, 0.630, 0.052, 0.092], [-0.820, 1.780, 0.565, 0.052, 0.090], [-0.812, 1.850, 0.540, 0.050, 0.088]];
   const K = {
     roof: { w: 0.650, y: 1.945, z0: 0.300, z1: -1.900, legs: 4 }, brow: [1.935, 0.40], pil: [0.800, 1.215, 0.980], vent: 1.12, step: { x: 0.930, y: 0.430, z0: 0.86, z1: -0.84 }, tubeF: [0.46, 0.56, 1.00, 2.40], spare: [0.080, 1.170, -2.330], pivot: [-0.74, 0.735, -2.300], canK: 'canBlk', scoopK: 'trim',
     snork: { path: SN, bolts: [[-0.927, 1.10, 1.03], [-0.925, 1.17, 0.90]] },
     can: (i, y) => [-0.42 + i * 0.205, (y || 1.96) + 0.180, 0.12],
     front(t, o) {
       const { P, R, box, tube, bolt, cyl, at, lamp, cube, bar } = t, S = 'steel';
       if (o.fb === 2) { // guard round grille and lamps, four round lamps, winch cradle under a hoop
         const z = 2.350, r = 0.021; tube(S, [[0.430, 1.092, z], [0.880, 1.092, z - 0.075], [0.945, 1.045, z - 0.13], [0.945, 0.775, z - 0.13], [0.880, 0.722, z - 0.075], [0.430, 0.722, z]], r, true, 0.09); tube(S, [[0.430, 1.092, z], [0, 1.092, z + 0.006]], r, true); tube(S, [[0.430, 0.740, z], [0, 0.740, z + 0.006]], r, true); box(S, [0.430, 0.850, z - 0.004], [0.020, 0.560, 0.085], true); for (const y of [0.62, 0.80, 0.98, 1.06]) t.cyl('bolt', 0.010, 0.010, 0.010, at([0.443, y, z + 0.012], 0, 0, Math.PI / 2), true, 6); box(S, [0.430, 0.590, z - 0.10], [0.022, 0.14, 0.20], true);
         for (let i = 0; i < 6; i++) tube(S, [[0.520 + i * 0.056, 0.735, z - 0.040 - Math.max(0, i - 3) * 0.02], [0.520 + i * 0.056, 1.080, z - 0.040 - Math.max(0, i - 3) * 0.02]], 0.0035, true); box(S, [0, 0.805, z], [0.84, 0.030, 0.016], false);
         lamp([0.205, 0.925, z + 0.050], 0.088, 0, true, 0, 'wlamp'); lamp([0.440, 0.655, z + 0.105], 0.086, 0, true, 0, 'wlamp'); box(S, [0.205, 0.822, z + 0.015], [0.040, 0.030, 0.05], true); box(S, [0.440, 0.560, z + 0.03], [0.040, 0.030, 0.12], true);
         tube(S, [[0.560, 0.355, 2.290], [0.500, 0.395, 2.390], [0.270, 0.600, 2.430], [0.200, 0.625, 2.435], [0, 0.625, 2.435]], 0.027, true, 0.08); const F = (x, y) => [x, y, 2.440]; P(S, F, half([[0, 0.450, 0], [0.420, 0.450, 0.02], [0.520, 0.420, 0.02], [0.460, 0.330, 0.02], [0, 0.320, 0]]), [ring([0.250, 0.385], 0.026, 18), ring([0.330, 0.385], 0.022, 16)], { bevel: 0.004, skirt: 0.05 }); box(S, [0.46, 0.39, 2.33], [0.08, 0.10, 0.22], true); box('dark', [0, 0.385, 2.405], [0.80, 0.09, 0.02], false);
         { const s = rect(-0.150, 0.350, 0.150, 0.425, 0.036); P('silver', (a, b) => [a, b, 2.452], s, [rect(-0.085, 0.376, 0.085, 0.400, 0.011)], { bevel: 0.006, skirt: 0.012, mirror: false }); } cyl('trim2', 0.052, 0.052, 0.24, at([0, 0.515, 2.385], 0, 0, Math.PI / 2), false, 18); for (const x of [0.20]) t.SB('trim2', [x, 0.520, 2.385], [0.078, 0.068, 0.075], { e: 0.3 }); for (let i = -5; i <= 5; i++) t.geo('silverDk', new THREE.TorusGeometry(0.054, 0.006, 5, 18), at([i * 0.0195, 0.515, 2.385], 0, Math.PI / 2), false); if (o.winch) t.shackle([0, 0.360, 2.492], 0.026, 1, false);
         t.geo('trim2', new THREE.CylinderGeometry(0.006, 0.009, 1.05, 8), at([-0.800, 1.640, 2.235], -0.02), false); t.cyl('trim2', 0.020, 0.024, 0.14, at([-0.800, 1.150, 2.235]), false, 12); return;
       }
       const full = o.fb === 1, sh = shell(t, S, { cols: full ? [[0, 2.375], [0.500, 2.375], [0.720, 2.300], [0.900, 2.110], [0.950, 1.930]] : [[0, 2.375], [0.500, 2.375], [0.700, 2.310]], top: full ? [[0, 0.735], [0.500, 0.735], [0.720, 0.735], [0.900, 0.735], [0.950, 0.735]] : [[0, 0.735], [0.500, 0.735], [0.700, 0.735]], bot: full ? [[0, 0.480], [0.500, 0.480], [0.720, 0.520], [0.900, 0.620], [0.950, 0.660]] : [[0, 0.480], [0.500, 0.480], [0.700, 0.600]], depth: 0.26 }), { pt, yaw } = sh;
       if (full) cube(pt(0.700, 0.660, 0.020), 0.080, yaw(0.700), true); bar([0, 0.660, 2.392], 0.52, 0.055); for (const x of [0.30, 0.46, 0.62]) bolt(pt(x, 0.715, 0.004), 0, yaw(x)); t.shackle([0.360, 0.520, 2.420], 0.038); t.fold('steel2', [[0, 0.440, 2.320], [0.460, 0.440, 2.320]], [[0, 0.340, 2.060], [0.420, 0.340, 2.060]], [0, 0.7, 1.9]); if (o.winch) { P('silver', (a, b) => [a, b, 2.384], rect(-0.140, 0.520, 0.140, 0.590, 0.03), [rect(-0.080, 0.543, 0.080, 0.567, 0.011)], { bevel: 0.005, skirt: 0.012, mirror: false }); t.shackle([0, 0.520, 2.425], 0.024, 1, false); } tube(S, [[0.420, 0.750, 2.260], [0.420, 0.900, 2.310], [0.350, 0.950, 2.320], [0, 0.950, 2.325]], 0.022, true, 0.08); box('dark', [0, 0.60, 2.13], [1.40, 0.18, 0.22], false);
     },
     rear(t, o) {
       const { box, bolt, cube, tube } = t, S = 'steel', sh = shell(t, S, { sg: -1, cols: [[0, 2.330], [0.560, 2.330], [0.760, 2.270], [0.900, 2.110], [0.945, 1.900]], top: [[0, 0.722], [0.560, 0.722], [0.760, 0.722], [0.900, 0.722], [0.945, 0.722]], bot: [[0, 0.500], [0.560, 0.500], [0.760, 0.530], [0.900, 0.600], [0.945, 0.630]], depth: 0.18 }), { pt, yaw } = sh; cube(pt(0.620, 0.610, 0.018), 0.070, Math.PI + yaw(0.620), true, 0, 'wlamp'); for (const x of [0.34, 0.50, 0.72]) bolt(pt(x, 0.700, 0.004), 0, yaw(x)); t.P('tail', (a, b) => { const p = pt(0.800 - a, b, 0.004); return p; }, rect(-0.060, 0.640, 0.050, 0.665, 0.006), null, { bevel: 0.002, skirt: 0.004 }); t.shackle([0.420, 0.545, -2.375], 0.036, -1); box(S, [0, 0.440, -2.24], [0.110, 0.110, 0.26], false); box('dark', [0, 0.440, -2.372], [0.062, 0.062, 0.003], false); box('dark', [0, 0.62, -2.06], [1.50, 0.18, 0.20], false);
       if (o.rb > 1) carrier(t, K); if (o.rb > 2) { ladder(t, -0.640, -2.160, -2.075, 0.80, 1.975, 0.095, 6); can(t, [0.905, 1.500, -1.42], 'canBlk', 0, 0.045, 0.180, 0.135); box(S, [0.845, 1.500, -1.42], [0.02, 0.42, 0.32], false); }
     },
     lt4(t, o, Y, z) { // visor over the screen with a lamp strip in each end; a covered bar under the rack
       const { bar, box } = t, V0 = (x, v) => { const a = Math.abs(x), d = smooth(0.40, 0.56, a), y = 1.860 + v * (0.062 + 0.040 * d); return [x, y, 0.600 + 0.016 * d - v * 0.120 - 0.055 * a * a]; }; t.P('trim2', V0, half([[0, 0, 0], [0.760, 0, 0.02], [0.742, 1, 0.02], [0, 1, 0]]), null, { bevel: 0.006, skirt: 0.06, step: 0.04 }); t.P('trim2', (x, v) => { const p = V0(x, 1); return [p[0], p[1] - 0.002 + v * 0.010, p[2] - v * 0.16]; }, rect(0, 0, 0.742, 1), null, { bevel: 0, skirt: 0.004, step: 0.06 }); bar([0.560, 1.912, 0.575], 0.215, 0.044, 0.07, true, -0.75, 'wlamp'); if (o.rf) { bar([0, Y + 0.030, z + 0.045], 1.10, 0.062); }
     },
     extra(t, o, y) {
       if (o.snork) sweepSide(t); const { SB, box, P } = t; if (o.tools) { // hard cases over the rear side window
         const X = (yy, d) => -(0.872 - 0.10 * smooth(1.17, 1.9, yy) + d); for (const [a, b] of [[1.360, 0.150], [1.655, 0.125]]) { SB('canBlk', [X(a, 0.075), a, -1.515], [0.052, b, 0.300], { e: 0.22, mirror: false }); for (const k of [-0.18, 0, 0.18]) SB('trim2', [X(a, 0.124), a, -1.515 + k], [0.010, b * 0.82, 0.040], { e: 0.25, mirror: false }); for (const k of [-0.2, 0.2]) box('satinBlk', [X(a, 0.130), a + b * 0.9, -1.515 + k], [0.016, 0.045, 0.05], false); } box('steel', [X(1.5, 0.012), 1.510, -1.515], [0.018, 0.62, 0.62], false); }
       if (o.fl) flaps(t, [[0.86, 0.24, 0.56, 0.905], [0.86, 0.24, 0.60, -1.985]]); } };
   function sweepSide(t) { const p = SN.map(q => [-q[0], ...q.slice(1)]); t.duct('trim2', p, false, 16, 0.55); } // the other side wears the same duct
   const kit = (Q, o) => kitOf(Q, sf, K, o);
   return { sf, build, kit, K, wheel: (Q, o) => wheelOf(Q, Object.assign({ r: WR, w: 0.290, rr: 0.279, lugs: 5 }, o.ring ? { style: 'steel', windows: 8, dish: 0.045 } : { style: 'y', n: 7, dish: 0.030 }, o)) };
 })();
 // ================= Round-shouldered box jeep: 4760 x 1930 x 1903, wheelbase 2750, tyres 265/65 R17 =================
 CAR.dorgo = (() => {
   const ZF = 1.375, ZR = -1.375, WR = 0.388, HM = spline([[0.60, 1.318], [0.95, 1.288], [1.30, 1.250], [1.65, 1.206], [1.90, 1.168], [2.02, 1.144], [2.14, 1.112]]);
   const sf = surfaces({ hw: 0.888, yr: 0.8, wf: [1.20, 1.95], wr: [1.35, 2.00], uz: [0.95, 0.90],
     plan: [[0, 2.138], [0.16, 2.136], [0.32, 2.128], [0.46, 2.114], [0.58, 2.094], [0.68, 2.064], [0.755, 2.016], [0.812, 1.940], [0.848, 1.84], [0.868, 1.70], [0.880, 1.50], [0.886, 1.25], [0.888, 0.95], [0.888, 0.6], [0.888, 0.3], [0.888, 0], [0.888, -0.3], [0.888, -0.6], [0.888, -0.9], [0.888, -1.2], [0.888, -1.5], [0.887, -1.75], [0.882, -1.90], [0.866, -2.02], [0.826, -2.100], [0.750, -2.138], [0.62, -2.150], [0.46, -2.154], [0.30, -2.155], [0.15, -2.155], [0, -2.155]],
     side: [[0.45, -0.030], [0.60, -0.008], [0.80, 0], [1.00, 0], [1.15, -0.004], [1.25, -0.018], [1.35, -0.044], [1.50, -0.080], [1.68, -0.124], [1.85, -0.168]],
     front: [[0.45, -0.03], [0.70, 0], [0.95, 0], [1.05, -0.006], [1.14, -0.03], [1.95, -0.5]], rear: [[0.45, 0], [0.80, 0], [1.20, 0], [1.34, -0.012], [1.55, -0.050], [1.85, -0.115]],
     sculpt: (z, y) => [-0.012 * Math.exp(-Math.pow((y - 0.70) / 0.10, 2)) * smooth(0.75, 0.45, z) * smooth(-0.85, -0.55, z), 0],
     wingTop: pwl([[0, 1.116], [0.60, 1.114], [0.85, 1.112], [1.15, 1.120], [1.55, 1.146], [1.95, 1.184], [2.35, 1.222], [2.8, 1.240], [9, 1.245]]), wingR: () => 0.050,
     hood: (x, z) => { const a = Math.abs(x); return HM(z) - 0.060 * a * a - 0.012 * smooth(0.62, 0.80, a) + 0.016 * smooth(0.52, 0.42, a) * smooth(2.08, 1.75, z); },
     topZ: [[-2.25, 1.762], [-1.8, 1.782], [-1.1, 1.794], [-0.3, 1.794], [0.1, 1.784], [0.38, 1.764], [0.8, 1.72]], topR: () => 0.055,
     roof: (x, z) => 1.826 - 0.045 * x * x - 0.13 * Math.pow(Math.max(0, z + 0.05), 2) - 0.05 * Math.pow(Math.max(0, -1.5 - z), 2) + (Math.abs(x) < 0.5 ? 0.003 * Math.cos(x * 30) * smooth(0.2, 0, z) * smooth(-1.9, -1.7, z) : 0),
     scr: { b: [1.330, 0.950], eb: [1.298, 0.775], t: [1.762, 0.480], et: [1.732, 0.385], bulge: 0.014 } });
   const { zToU, body, wing, top } = sf, U = sf.U, GE = U - 0.612, uF = zToU(ZF), uR = zToU(ZR);
   const PF = planCurve([[0, 2.318], [0.30, 2.312], [0.52, 2.292], [0.70, 2.240], [0.83, 2.150], [0.915, 2.030], [0.952, 1.900], [0.958, 1.800]]), PRr = planCurve([[0, -2.262], [0.35, -2.260], [0.62, -2.244], [0.79, -2.190], [0.895, -2.090], [0.945, -1.950], [0.955, -1.800]]);
   const bmp = bumperMap(PF, [[0.31, -0.18], [0.40, -0.10], [0.48, -0.025], [0.54, 0], [0.70, 0.004], [0.75, -0.008], [0.79, -0.035]]), rb = bumperMap(PRr, [[0.46, -0.07], [0.52, -0.020], [0.57, 0], [0.71, 0], [0.75, -0.010], [0.785, -0.035]], -1);
   const AF = arch(uF, 0.500, 0.440, 0.880, 0.40, 3.0), AFo = arch(uF, 0.660, 0.560, 1.040, 0.40, 3.2), AR = arch(uR, 0.500, 0.440, 0.920, 0.40, 3.0), ARo = arch(uR, 0.640, 0.590, 1.050, 0.40, 3.2);
   const W1 = onSide(sf, [[0.655, 1.288, 0.04], [0.330, 1.665, 0.09], [0.180, 1.700, 0.10], [-0.215, 1.714, 0.05], [-0.190, 1.303, 0.05]]), W2 = onSide(sf, [[-0.405, 1.308, 0.05], [-0.420, 1.716, 0.05], [-1.100, 1.716, 0.06], [-1.092, 1.326, 0.05]]), W3 = onSide(sf, [[-1.360, 1.338, 0.06], [-1.345, 1.714, 0.06], [-1.925, 1.706, 0.07], [-1.940, 1.348, 0.06]]);
   const LX = 0.560, LY = 0.945;
   function build(Q, lin, o = {}) {
     const t = tools(Q, lin, sf), { P, R, line, box, SB, geo, at, mv, cyl, comb, eye } = t, pl = lin, z = zToU, lip = 1.062, bk = !!(o.fb && o.fb !== 3);
     const shut = [[0.80, 1.060], [0.95, 1.062], [1.15, 1.068], [1.55, 1.094], [1.95, 1.132], [2.35, 1.170], [2.60, 1.182], [3.0, 1.190]], bn = bonnet(t, { mat: 'paint', lip: [[0, lip + 0.052, 0], [0.45, lip + 0.050, 0], [0.64, lip + 0.040, 0.06], [0.735, lip + 0.006, 0.05]], shut, round: 1, cols: [0.415, 0.445, 0.475, 0.505, 0.53] });
     const uD = z(0.700), dF = curve([[z(0.745), 1.200], [z(0.742), 1.05], [z(0.720), 0.85], [z(0.700), 0.68], [z(0.690), 0.545]], 5), foot = footOf(t, [bn.uS, bn.sS], [[0.735, 0.850], [0.775, 0.810], [0.800, 0.780]]), af = AF.filter(p => p[1] > 0.55), fc = (d) => rpoly([[0, 1.102 + d, 0], [0.45, 1.100 + d, 0], [0.655 + d, 1.090 + d, 0.05], [0.735 + d, 1.030, 0.06], [0.735 + d, 0.850, 0.06], [0.660 + d, 0.786 - d, 0.05], [0.42, 0.780 - d, 0], [0, 0.780 - d, 0]], false);
     P('paint', wing, [[0, 1.105], [0.45, 1.103], [0.655, 1.094], ...curve([[0.735, lip + 0.002], ...shut.map(p => [p[0], p[1] - 0.004])], 6).filter(p => p[0] < bn.uS - 0.03 && p[0] > 0.70), [bn.uS, bn.sS], ...foot, ...dF.map(p => [p[0] - 0.003, p[1]]), [uF + 0.46, 0.550], ...rev(af).filter(p => p[0] > uF || p[1] > 0.735), [0, 0.735], ...rev(fc(0.006)).slice().reverse().reverse()], null, { bevel: 0.004, skirt: 0.014 });
     line(wing, dF);
     if (!pl) {
       // black face: rounded frame, four bars over a mesh, round lamps cut by a light strip that runs out over the wing
       const op = half([[0, 1.070, 0], [0.420, 1.066, 0.03], [0.420, 0.822, 0.03], [0, 0.818, 0]]); P('gloss', wing, [...fc(0), ...rev(op)], [ring([LX, LY], 0.118, 34)], { off: 0.014, bevel: 0.012, skirt: 0.040, step: 0.02 });
       P('dark', body, half([[0, 1.08, 0], [0.43, 1.08, 0], [0.43, 0.81, 0], [0, 0.81, 0]]), null, { off: -0.030, bevel: 0, skirt: 0, step: 0.06 }); comb('meshBlk', body, [[-0.01, 0.820], [0.418, 0.822], [0.418, 1.064], [-0.01, 1.068]], 0.036, 0.024, 0.945, { w: 0.0045, h: 0.010, off: -0.020, profile: 'flat' });
       for (const y of [1.018, 0.968, 0.918, 0.868]) R('satinBlk', body, [[0, y], [0.414, y - 0.004]], { w: 0.024, h: 0.030, off: -0.012, profile: 'bar' }); for (let i = 0; i < 4; i++) box('silverDk', [0.09 + i * 0.085, 0.893, 2.122 - i * 0.004], [0.030, 0.010, 0.006], true);
       P('trim2', body, ring([LX, LY], 0.120, 32), null, { off: -0.028, bevel: 0, skirt: 0 }); eye(body, [LX, LY], 0.098, { off: 0.012, ring: 0 }); for (const dy of [0.048, -0.048]) { const l = []; for (let i = 0; i <= 8; i++) { const a = lerp(-0.8, 0.8, i / 8); l.push([LX + Math.sin(a) * 0.062, LY + dy + Math.sign(dy) * (Math.cos(a) * 0.020)]); } R('lampChr', body, l, { w: 0.010, h: 0.008, off: 0.010 }); }
       const st = []; for (let i = 0; i <= 14; i++) st.push([lerp(0.440, 0.955, i / 14), LY + 0.004]); R('drl', wing, st, { w: 0.026, h: 0.018, off: 0.022 }); R('silver', wing, [[0.700, LY - 0.012], [0.955, LY - 0.012]], { w: 0.008, h: 0.016, off: 0.018 }); P('amber', wing, rect(0.870, LY - 0.007, 0.948, LY + 0.013, 0.006), null, { off: 0.040, bevel: 0.002, skirt: 0.004, step: 0.02 });
     }
     // doors, quarter and corner in one skin
     const pil = pillarOf(sf), uP = pil[pil.length - 1][0], gut = (u) => sf.end('top', u) - 0.040, gr = Array.from({ length: 60 }, (_, i) => { const u = lerp(uP + 0.004, GE, i / 59); return [u, gut(u)]; }), ar = AR.filter(p => p[1] > 0.55);
     P('paint', top, [[dF[0][0] + 0.003, 1.205], [z(0.752), 1.250], ...pil.slice(1), ...gr, [GE, 0.770], [uR + 0.44, 0.770], ...rev(ar).filter(p => p[0] < uR || p[1] > 0.770), [uR - 0.51, 0.520], [z(0.690), 0.520], ...rev(dF).slice(0, -1).map(p => [p[0] + 0.003, p[1]])], [W1, W2, W3], { bevel: 0.005, skirt: 0.016 });
     { const d2 = curve([[z(-0.305), gut(z(-0.305))], [z(-0.300), 1.40], [z(-0.290), 1.10], [z(-0.255), 0.80], [z(-0.235), 0.560]], 5), k = AR.filter(p => p[0] < uR).map(p => [p[0] - 0.040, p[1] + 0.02]).filter(p => p[1] > 0.57 && p[0] < z(-1.12)); line(top, d2, false, 0.006); line(top, [...curve([[z(-1.205), gut(z(-1.205))], [z(-1.205), 1.40], [z(-1.190), 1.20], [z(-1.140), 1.02]], 6), ...rev(k)], false, 0.006); line(body, [[z(0.685), 0.540], [z(-0.88), 0.540]], false, 0.005); }
     pane(t, top, W1); pane(t, top, W2); pane(t, top, W3); if (!pl) { R('gloss', top, [[z(-0.880), 1.322], [z(-0.885), 1.710]], { w: 0.022, h: 0.004, off: -0.009 }); R('gloss', top, [[z(0.360), 1.300], [z(0.360), 1.640]], { w: 0.014, h: 0.004, off: -0.009 }); for (const W of [W1, W2]) R('trim2', top, [W[0], W[W.length - 1]].length ? W.filter(p => p[1] < 1.34) : W, { w: 0.020, h: 0.008, off: -0.001 }); }
     { const lo = [[bn.uS, bn.sS], ...foot].map(q => { const p = wing(...q); return [p[0] - 0.003, p[1] - 0.004, p[2] + 0.008]; }), hi = [0, 0.03, 0.06, 0.10].map(k => { const p = top(...sf.sideS(lerp(sf.C.eb[1], sf.C.et[1], k) - 0.01, lerp(sf.C.eb[0], sf.C.et[0], k))); return [p[0] - 0.012, p[1] - 0.02, p[2]]; }), n = Math.min(lo.length, hi.length) - 1, m = (a, b) => { const f = clamp01(a) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; return [0, 1, 2].map(k => lerp(lerp(lo[i][k], lo[i + 1][k], q), lerp(hi[i][k], hi[i + 1][k], q), b)); }; sheet(t.bk('well'), m, 8, 2); }
     { const row = rowOf(sf, uP + 0.002, U, 100), lo = row.map(([u]) => [u, gut(u) + 0.002]); P('paint', top, [...lo, ...rev(row)], null, { bevel: 0, skirt: (p) => p[1] < sf.end('top', Math.min(p[0], U)) ? 0.010 : 0.002, step: 0.026 }); roofSheet(t, 'paint', row); }
     // rails on the roof
     if (!o.rf) { const Y = (q) => sf.roof(0.630, q); for (const [a, b] of [[0.13, -1.83]]) { geo('T|satinBlk', new THREE.BoxGeometry(0.036, 0.030, 1.72), at([0.630, 1.876, -0.850]), true); for (const [q, w] of [[0.055, 1], [-1.750, -1]]) { const g = new THREE.BoxGeometry(0.038, 0.030, 0.22); geo('T|satinBlk', g, at([0.630, 1.845, q - 0.012 * w], 0.30 * w), true); } for (const q of [-0.55, -1.15]) box('T|satinBlk', [0.630, 1.840, q], [0.034, 0.070, 0.090], true); box('T|satinBlk', [0.630, 1.812, -0.85], [0.030, 0.012, 1.90], true); } }
     // tail gate: glass right across, lamps upright on the corners
     const gw = [[U, 1.745, 0], [GE + 0.040, 1.738, 0.04], [GE + 0.012, 1.352, 0.03], [U, 1.346, 0]]; P('paint', top, [[U, 0.770], [GE + 0.004, 0.770], [GE + 0.004, gut(GE)], [U, gut(U)], ...half(gw)], null, { bevel: 0.005, skirt: 0.014 });
     P('gloss', top, half([[U, 1.749, 0], [GE + 0.036, 1.742, 0.04], [GE + 0.008, 1.348, 0.03], [U, 1.342, 0]]), null, { off: -0.003, bevel: 0.002, skirt: 0.006, step: 0.04 }); P('glassR', top, half([[U, 1.722, 0], [GE + 0.066, 1.716, 0.035], [GE + 0.040, 1.374, 0.03], [U, 1.368, 0]]), null, { off: -0.0015, bevel: 0.001, skirt: 0.002, step: 0.05 }); line(top, [[GE, 0.775], [GE, 1.3], [GE, gut(GE)]], false, 0.006);
     if (!pl) {
       P('paint', top, half([[U, 1.792, 0], [GE + 0.050, 1.784, 0.03], [GE + 0.060, 1.752, 0.02], [U, 1.756, 0]]), null, { off: 0.030, bevel: 0.012, skirt: 0.04, step: 0.04 }); P('tail', top, half([[U, 1.783, 0], [U - 0.200, 1.782, 0.006], [U - 0.200, 1.766, 0.006], [U, 1.767, 0]]), null, { off: 0.0315, bevel: 0.003, skirt: 0.004, step: 0.05 });
       const a = U - 0.628, b = U - 0.836, lp = (d, y0, y1) => rect(b + d, y0, a - d, y1, 0.026); P('trim2', body, lp(0, 0.925, 1.238), null, { off: 0.020, bevel: 0.008, skirt: 0.030, step: 0.02 }); P('tailDk', body, lp(0.022, 0.946, 1.216), null, { off: 0.024, bevel: 0.006, skirt: 0.010, step: 0.02 }); for (const k of [0.17, 0.50, 0.83]) P('tail', body, rect(lerp(b, a, k) - 0.026, 0.962, lerp(b, a, k) + 0.026, 1.202, 0.012), null, { off: 0.027, bevel: 0.006, skirt: 0.008, step: 0.02 }); P('smokeLt', body, rect(lerp(b, a, 0.50) - 0.022, 0.970, lerp(b, a, 0.50) + 0.022, 1.050, 0.008), null, { off: 0.029, bevel: 0.003, skirt: 0.006, step: 0.02 }); for (const k of [0.335, 0.665]) R('tailBar', body, [[lerp(b, a, k), 0.965], [lerp(b, a, k), 1.200]], { w: 0.007, h: 0.004, off: 0.026 });
       SB('hand', [0.470, 1.055, -2.190], [0.020, 0.130, 0.024], { e: 0.34, mirror: false }); for (const y of [1.200, 0.880]) SB('trim2', [-0.625, y, -2.158], [0.042, 0.044, 0.022], { e: 0.3, mirror: false }); R('trim2', top, [[U + 0.26, 1.700], [U - 0.05, 1.712]], { w: 0.022, h: 0.026, off: 0.002, mirror: false });
       P('paint', body, rect(z(-1.665) - 0.080, 1.072, z(-1.665) + 0.080, 1.250, 0.030), null, { off: 0.002, bevel: 0.002, skirt: 0.003, step: 0.03 }); line(body, rect(z(-1.665) - 0.084, 1.068, z(-1.665) + 0.084, 1.254, 0.032), true);
       if (!(o.rb > 1)) cyl('dark', 0.11, 0.13, 0.12, at([-0.02, 1.130, -2.200], Math.PI / 2), false); SB('paint', [0.03, 1.860, -1.55], [0.028, 0.030, 0.075], { e: 0.5, mirror: false, shape: (x, y, q) => [x, y, q - y * 0.9] });
       if (!o.plain) { // dry brush strokes over the doors, a dark sweep behind the front wheel
         let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 - 0.5; }, D = (l) => { let q = clipL(l, p => z(-1.10) - p[0]); q = clipL(q, p => p[0] - z(0.66)); q = clipL(q, p => p[1] - 0.565); if (q.length > 2) P('decalBlk', body, area2(q) > 0 ? q : rev(q), null, { off: 0.0026, bevel: 0, skirt: 0, step: 0.03 }); }, stroke = (a, b, w0, w1, n = 14) => { const A = [], B = [], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); for (let i = 0; i <= n; i++) { const k = i / n, w = lerp(w0, w1, k) * (0.72 + 0.28 * Math.sin(k * 3.1)) + rnd() * 0.012, bow = 0.05 * Math.sin(k * 3.14) * L; A.push([a[0] + dx * k - dy / L * (w + bow), a[1] + dy * k + dx / L * (w + bow)]); B.push([a[0] + dx * k - dy / L * (bow - w), a[1] + dy * k + dx / L * (bow - w)]); } D([...A, ...rev(B)]); };
         for (let i = 0; i < 9; i++) { const k = i / 8, a = 0.585 - i * 0.185, y0 = 0.600 + 0.05 * (i & 1), h = 0.20 + 0.24 * Math.sin(k * 2.6) + rnd() * 0.05; stroke([z(a), y0], [z(a - 0.105 - 0.05 * k), y0 + h], 0.018 + 0.016 * Math.sin(k * 3.0), 0.005); stroke([z(a + 0.045), y0 - 0.02], [z(a - 0.015), y0 + h * 0.42], 0.007, 0.002, 7); } for (let i = 0; i < 12; i++) stroke([z(0.60 - i * 0.135), 0.585 + rnd() * 0.03], [z(0.54 - i * 0.135), 0.592 + rnd() * 0.03], 0.006, 0.002, 4);
         const h = half([[0, 1.02, 0], [0.30, 1.02, 0.03], [0.25, 1.90, 0.05], [0, 1.94, 0]]); P('decalBlk', sf.hoodMap, h, null, { off: 0.0045, bevel: 0, skirt: 0, step: 0.034 }); }
     }
     { const off = [0.078, 0.100, 0.092][o.fl || 0], mat = ['flare', 'flareK', 'steel'][o.fl || 0], b = o.fl ? 0.0085 : 0, cut = (A, u, sg, lo) => A.filter(p => p[1] > 0.445 && ((p[0] - u) * sg > 0 || p[1] > lo)), pr = [[cut(AFo, uF, 1, 0.760), cut(AF, uF, 1, 0.760)], [cut(ARo, uR, -1, 0.765), cut(AR, uR, -1, 0.765)]]; for (const [a, c] of pr) { flare(t, mat, body, a, c, off, { bolts: b, bevel: o.fl === 2 ? 0.008 : 0.022, deep: 0.050 }); if (!pl) R(mat, body, a.map((p, i) => { const q = c[Math.min(c.length - 1, Math.round(i / (a.length - 1) * (c.length - 1)))]; return [lerp(p[0], q[0], 0.46), lerp(p[1], q[1], 0.46)]; }), { w: 0.026, h: 0.008, off: off - 0.001, profile: 'ridge' }); } }
     handle(t, -0.075, 1.140, { w: 0.088, h: 0.027 }); handle(t, -1.005, 1.160, { w: 0.088, h: 0.027 }); windscreen(t, { cowlX: 0.760, head: 'gloss', edge: 0.045 });
     mirrorOf(t, { c: [0.975, 1.365, 0.610], h: [0.086, 0.102, 0.060], rake: 0.20, e: 0.34, mat: 'trim2', arm: [0.885, 1.245, 0.635], armH: [0.085, 0.024, 0.034], armUp: 0.30, armMat: 'trim2' });
     if (!pl) {
       const PM = PF.max, fg = rect(0.655, 0.592, 0.800, 0.690, 0.016); P('F|flare', bmp, half([[0, 0.752, 0], [0.50, 0.752, 0.02], [0.56, 0.788, 0.03], [PM, 0.790, 0.02], [PM, 0.560, 0.04], [PM - 0.10, 0.480, 0.05], [0.62, 0.455, 0.04], [0.44, 0.330, 0.04], [0, 0.325, 0]]), [fg], { bevel: 0.010, skirt: 0.05 }); P('F|gloss', bmp, inset(fg, -0.008), null, { off: -0.024, bevel: 0, skirt: 0 }); eyeOf(t, 'F|', bmp, [0.715, 0.641], 0.034);
       P('F|silverDk', bmp, rect(0.412, 0.560, 0.510, 0.735, 0.012), null, { off: 0.008, bevel: 0.006, skirt: 0.012 }); P('F|trim2', bmp, half([[0, 0.545, 0], [0.38, 0.545, 0.01], [0.36, 0.480, 0.02], [0, 0.480, 0]]), null, { off: 0.003, bevel: 0.004, skirt: 0.008 }); for (let i = 0; i < 4; i++) R('F|satinBlk', bmp, [[0.05 + i * 0.11, 0.44], [0.05 + i * 0.09, 0.355]], { w: 0.050, h: 0.010, off: 0.002, profile: 'bar' });
       P('F|flare', flat(0.750), [[0, 2.09], [0.62, 2.04], ...[0.60, 0.45, 0.3, 0.15, 0].map(k => { const p = PF(PM * k); return [Math.max(0, p[0] - 0.028 * p[2]), p[1] - 0.028 * p[3]]; })], null, { bevel: 0, skirt: 0, step: 0.06 }); P('F|flare', flat(0.787), [[0.60, 2.09], [0.72, 2.00], [0.82, 1.85], [0.86, 1.78], ...[1, 0.85, 0.7, 0.55, 0.50].map(k => { const p = PF(PM * k); return [p[0] - 0.028 * p[2], p[1] - 0.028 * p[3]]; })], null, { bevel: 0, skirt: 0, step: 0.06 }); if (!bk) P('plate', (a, b) => [a, b, 2.334], rect(-0.250, 0.600, 0.250, 0.735, 0.010), null, { bevel: 0.005, skirt: 0.018, step: 0.08, mirror: false });
       const RM = PRr.max; P('R|flare', rb, half([[0, 0.725, 0], [0.30, 0.725, 0.03], [0.40, 0.782, 0.04], [RM, 0.784, 0.02], [RM, 0.600, 0.04], [RM - 0.12, 0.520, 0.05], [0.60, 0.500, 0.03], [0, 0.500, 0]]), null, { bevel: 0.010, skirt: 0.05 }); P('R|flare', flat(0.780), [[0.36, -2.10], ...[0.34, 0.5, 0.65, 0.8, 0.9, 1].map(k => { const p = PRr(RM * k); return [Math.max(0, p[0] - 0.03 * Math.abs(p[2])), p[1] + 0.03 * Math.abs(p[3])]; }), [0.86, -1.80], [0.86, -2.02], [0.80, -2.11]], null, { bevel: 0, skirt: 0, step: 0.06 }); P('R|flare', flat(0.722), [[0, -2.12], [0, -2.235], [0.37, -2.232], [0.37, -2.12]], null, { bevel: 0, skirt: 0, step: 0.06 }); R('R|satinBlk', rb, [[0, 0.655], [RM - 0.30, 0.655]], { w: 0.010, h: 0.006, off: 0.001, profile: 'flat' });
       P('R|tail', rb, rect(0.760, 0.600, 0.820, 0.715, 0.008), null, { off: 0.003, bevel: 0.004, skirt: 0.006 }); if (!o.rb) P('plate', (a, b) => [-a, b, -2.274], rect(-0.560, 0.555, -0.060, 0.685, 0.008), null, { bevel: 0.004, skirt: 0.020, step: 0.08, mirror: false });
       SB('S|satinBlk', [0.905, 0.415, -0.025], [0.080, 0.030, 0.850], { e: 0.24 }); for (let i = 0; i < 12; i++) box('S|trim2', [0.915, 0.446, 0.70 - i * 0.132], [0.090, 0.006, 0.070], true); box('trim2', [0.810, 0.480, -0.025], [0.08, 0.07, 1.66], true); { const g = new THREE.CylinderGeometry(0.085, 0.085, 0.52, 18); g.rotateZ(Math.PI / 2); geo('pipe', g, mv(0.10, 0.430, -1.950), false); }
     }
     if (!pl) { box('dark', [0.760, 0.660, 1.985], [0.15, 0.18, 0.13], true); box('dark', [0.760, 0.660, -2.020], [0.15, 0.18, 0.13], true); { const e = sf.screen(sf.wT(1) - 0.065, 1); SB('gloss', [e[0], e[1] + 0.012, e[2] - 0.030], [0.075, 0.016, 0.034], { e: 0.5, shape: (x, y, q) => [x, y - x * 0.20, q - x * 0.35] }); } SB('trim2', [0.800, 1.215, 0.800], [0.050, 0.050, 0.070], { e: 0.6, shape: (x, y, q) => [x, y - q * 0.5, q] }); }
     underside(t, { axles: [ZF, ZR], r: 0.500, x0: 0.50, x1: 0.850, y: 0.44, fl: 0.50, rail: [2.10, -2.10], cutF: bk, cutR: o.rb > 0 }); return t.B;
   }
   const K = {
     roof: { w: 0.640, y: 1.822, z0: 0.200, z1: -1.860, legs: 4 }, brow: [1.805, 0.34], pil: [0.770, 1.335, 0.960], vent: 1.35, step: { x: 0.925, y: 0.415, z0: 0.82, z1: -0.87 }, tubeF: [0.42, 0.58, 1.06, 2.42], spare: [-0.020, 1.180, -2.440], pivot: [-0.72, 0.800, -2.310],
     snork: { path: [[-0.876, 1.085, 1.10, 0.030, 0.012], [-0.892, 1.098, 1.05, 0.054, 0.080], [-0.906, 1.130, 0.96, 0.066, 0.100], [-0.908, 1.200, 0.870, 0.066, 0.098], [-0.890, 1.310, 0.790, 0.062, 0.088], [-0.846, 1.460, 0.680, 0.060, 0.078], [-0.800, 1.620, 0.550, 0.060, 0.076], [-0.782, 1.740, 0.470, 0.064, 0.076], [-0.780, 1.830, 0.450, 0.074, 0.080]], bolts: [[-0.940, 1.13, 0.98], [-0.942, 1.21, 0.86]] },
     front(t, o) { // compact plate bumper: hoop over the grille, winch, two square lamps, shackles
       const { P, box, tube, bolt, cube, cyl, at, bar } = t, S = 'steel', full = o.fb === 1, sh = shell(t, S, { cols: full ? [[0, 2.390], [0.480, 2.390], [0.720, 2.300], [0.900, 2.110], [0.955, 1.900]] : [[0, 2.390], [0.480, 2.390], [0.720, 2.300], [0.840, 2.190]], top: full ? [[0, 0.755], [0.480, 0.755], [0.720, 0.780], [0.900, 0.780], [0.955, 0.780]] : [[0, 0.755], [0.480, 0.755], [0.720, 0.775], [0.840, 0.775]], bot: full ? [[0, 0.505], [0.480, 0.505], [0.720, 0.545], [0.900, 0.640], [0.955, 0.680]] : [[0, 0.505], [0.480, 0.505], [0.720, 0.585], [0.840, 0.665]], depth: 0.26 }), { pt, yaw } = sh;
       cube(pt(0.620, 0.680, 0.020), 0.092, yaw(0.620), true, 0, 'wlamp'); for (const [x, y] of [[0.30, 0.735], [0.46, 0.735], [0.52, 0.560], [0.74, 0.745]]) bolt(pt(x, y, 0.004), 0, yaw(x)); { const F = (x, y) => [x, y, 2.3915]; for (let i = 0; i < 4; i++) t.P('dark', F, rpoly([[0.16 + i * 0.066, 0.535, 0.008], [0.20 + i * 0.066, 0.535, 0.008], [0.22 + i * 0.066, 0.585, 0.008], [0.18 + i * 0.066, 0.585, 0.008]]), null, { bevel: 0, skirt: 0.001 }); }
       { P('silverDk', (a, b) => [a, b, 2.400], rect(-0.145, 0.615, 0.145, 0.690, 0.034), [rect(-0.082, 0.640, 0.082, 0.664, 0.011)], { bevel: 0.006, skirt: 0.012, mirror: false }); box('dark', [0, 0.652, 2.394], [0.17, 0.03, 0.004], false); if (o.winch) { t.shackle([0, 0.625, 2.440], 0.026, 1, false); t.SB('trim2', [0, 0.820, 2.270], [0.150, 0.060, 0.075], { e: 0.3, mirror: false }); } }
       t.fold('steel2', [[0, 0.463, 2.335], [0.440, 0.463, 2.335]], [[0, 0.350, 2.080], [0.400, 0.350, 2.080]], [0, 0.7, 1.9]); t.shackle([0.400, 0.530, 2.440], 0.040, 1, true, 'chrome'); box(S, [0.400, 0.560, 2.405], [0.022, 0.070, 0.050], true);
       if (o.fb !== 4) { tube(S, [[0.560, 0.780, 2.270], [0.560, 0.930, 2.330], [0.490, 1.010, 2.345], [0, 1.010, 2.352]], 0.026, true, 0.09); } box('dark', [0, 0.640, 2.140], [1.40, 0.20, 0.22], false);
     },
     rear(t, o) {
       const { box, bolt, cube, tube } = t, S = 'steel', sh = shell(t, S, { sg: -1, cols: [[0, 2.345], [0.560, 2.345], [0.780, 2.280], [0.910, 2.120], [0.958, 1.880]], top: [[0, 0.745], [0.560, 0.780], [0.780, 0.782], [0.910, 0.782], [0.958, 0.782]], bot: [[0, 0.530], [0.560, 0.530], [0.780, 0.560], [0.910, 0.620], [0.958, 0.650]], depth: 0.18 }), { pt, yaw } = sh; t.P('tail', (a, b) => pt(0.690 - a, b, 0.004), rect(-0.024, 0.610, 0.024, 0.720, 0.006), null, { bevel: 0.002, skirt: 0.004 }); cube(pt(0.560, 0.660, 0.018), 0.066, Math.PI + yaw(0.560), true, 0, 'wlamp'); for (const x of [0.20, 0.44, 0.80]) bolt(pt(x, 0.720, 0.004), 0, yaw(x)); t.shackle([0.300, 0.590, -2.392], 0.038, -1, true, 'chrome'); t.P('plate', (a, b) => [-a, b, -2.352], rect(-0.170, 0.590, 0.170, 0.700, 0.006), null, { bevel: 0.003, skirt: 0.012, step: 0.08, mirror: false }); box(S, [0, 0.470, -2.26], [0.110, 0.110, 0.26], false); box('dark', [0, 0.470, -2.392], [0.062, 0.062, 0.003], false); box('dark', [0, 0.65, -2.08], [1.50, 0.18, 0.20], false);
       if (o.rb > 1) carrier(t, K); if (o.rb > 2) { ladder(t, 0.560, -2.200, -2.110, 0.84, 1.850, 0.095, 6); can(t, [0.905, 1.500, -1.62], 'canBlk', 0, 0.045, 0.165, 0.130); box(S, [0.840, 1.500, -1.62], [0.02, 0.40, 0.30], false); }
       { const b = t.sf.body, a = t.sf.U - 0.628, c = t.sf.U - 0.836; for (const y of [0.985, 1.080, 1.175]) t.R(S, b, [[a + 0.008, y], [c - 0.008, y]], { w: 0.009, h: 0.010, off: 0.046 }); for (const k of [0.33, 0.67]) t.R(S, b, [[lerp(a, c, k), 0.935], [lerp(a, c, k), 1.228]], { w: 0.009, h: 0.010, off: 0.044 }); }
     },
     extra(t, o, y) {
       const { box, SB, P, tube } = t, r = K.roof; if (o.rf === 1) { // flat rack with wedge sides and a hard-cased awning along the left
         const L = r.z0 - r.z1, zm = (r.z0 + r.z1) / 2; SB('satinBlk', [r.w + 0.115, y + 0.040, zm + 0.02], [0.070, 0.064, L * 0.53], { e: 0.18, mirror: false }); for (const s of [1, -1]) box('trim2', [r.w + 0.115, y + 0.040, zm + 0.02 + s * L * 0.532], [0.146, 0.134, 0.020], false); box('silverDk', [r.w + 0.186, y + 0.062, zm + 0.02], [0.003, 0.006, L * 1.04], false); for (const k of [0.32, -0.32]) box('steel', [r.w + 0.03, y - 0.005, zm + L * k], [0.12, 0.03, 0.05], false);
         for (const s of [1, -1]) t.fold('steel2', [[s * (r.w + 0.020), y + 0.030, r.z0], [s * (r.w + 0.020), y + 0.030, r.z1 + 0.25], [s * (r.w + 0.020), y + 0.005, r.z1 - 0.06]], [[s * (r.w + 0.045), y - 0.085, r.z0 + 0.04], [s * (r.w + 0.045), y - 0.085, r.z1 + 0.25], [s * (r.w + 0.045), y - 0.060, r.z1 - 0.04]], [0, y, zm], false); }
       if (o.fl || o.fb) flaps(t, [[0.84, 0.24, 0.56, 0.870], [0.84, 0.24, 0.60, -1.900]]); } };
   const kit = (Q, o) => kitOf(Q, sf, K, o);
   return { sf, build, kit, K, wheel: (Q, o) => wheelOf(Q, Object.assign({ r: WR, w: 0.262, rr: 0.216, lugs: 6 }, o.ring ? { style: 'steel', windows: 12, dish: 0.040 } : { style: 'spoke', n: 6, s0: 0.10, s1: 0.24, face: 'silver', dish: 0.028 }, o)) };
 })();
 return CAR})(T);
/* what each surface is in the game: flag of the car shader, colour, open sky it sees, 1 if seen from both sides */
const FLM={paint:[1,'#ffffff',1],stripe:[2,'#ffffff',1],black:[3,'#0c0d10',1],gloss:[3,'#0a0b0d',1],mcap:[3,'#0b0c0f',1],hand:[3,'#0b0c0f',1],mask:[0,'#5a5d60',1],roofBlk:[0,'#17191c',1],satinBlk:[0,'#1b1d20',1],flare:[0,'#25282c',1],flareK:[0,'#1a1c1f',1],sill:[3,'#101114',.8],trim:[0,'#15181c',.9],trim2:[0,'#0c0e11',.75,1],dark:[0,'#07080a',.35],well:[0,'#0a0b0c',.25,1],seam:[0,'#0a0a0c',.4],
 meshBlk:[0,'#24272b',.9],silver:[6,'#aeb3b8',1],silverDk:[0,'#707377',.9],silver2:[0,'#707377',.9,1],chrome:[6,'#d5d8db',1],cover:[0,'#17181b',1],decalBlk:[0,'#121316',1],decalWht:[0,'#d2d1cc',1],decalRed:[0,'#a82a22',1],decalBlu:[0,'#4f93c4',1],decalGrey:[0,'#4a4844',1],plate:[0,'#101317',.9],mirror:[9,'#0a0c0e',1],pipe:[6,'#26282b',.9,1],hook:[0,'#b01a18',1],hookK:[2,'#ffffff',1],
 lampBack:[3,'#0a0d12',.7],lampChr:[6,'#aeb8c2',1],drl:[5,'#f4f8fb',1],ice:[6,'#c4d2e4',1],lens:[5,'#aebac6',1],beam:[5,'#f2f6fa',1],fog:[5,'#fff6e0',1],amber:[7,'#ff9418',1],amberLit:[7,'#ffa020',1],tailBar:[4,'#ff4a30',1],tail:[4,'#8e0f14',1],tailDk:[3,'#380c13',1],smokeLt:[5,'#d9dcde',1],reflector:[0,'#8a1512',1],glassR:[3,'#0c1015',1],
 steel:[8,'#ffffff',1],steel2:[8,'#ffffff',1,1],lampDim:[7,'lc',1],lampLit:[5,'lc',1],lampCell:[0,'lc.35',1],wlampDim:[7,'#b9c6d2',1],wlampLit:[5,'#ffffff',1],fabric:[0,'#1a1b1d',1],board:[0,'#d8611a',1],wood:[0,'#9c7044',1],canRed:[0,'#a81f18',1],canBlk:[0,'#1c1d1f',1],
 rubber:[0,'#1b1c1d',1],groove:[0,'#0c0d0e',.6],ring:[2,'#ffffff',1],bolt:[6,'#8a8d90',1],alloy:[0,'#141518',1],alloyDk:[0,'#0b0c0d',.6,1],disc:[6,'#8d8986',.6],caliper:[0,'#3b2320',.6]};
/* parts marked F, R, S, T (plastic bumpers, running boards, roof rails) make room for what is bolted on in their place */
function fleetPour(S0,ao,B,turn,cf){for(const key in B){const g=key[1]==='|'?key[0]:'',k=g?key.slice(2):key;if(k==='glass'||k==='glassF'||g==='F'&&cf.fb&&cf.fb!==3||g==='R'&&cf.rb||g==='S'&&cf.sd||g==='T'&&cf.rf)continue;const b=B[key],[f,c,o,two]=FLM[k],n=b.p.length/3;c.startsWith('lc')?col.set(cf.lc).multiplyScalar(+c.slice(2)||1):col.set(c);
 for(const s of two?[1,-1]:[1]){const o0=S0.p.length/3;for(let i=0;i<n;i++){const y=b.p[i*3+1],ny=b.n[i*3+1]*s;S0.p.push(b.p[i*3]*turn,y,b.p[i*3+2]*turn);S0.n.push(b.n[i*3]*turn*s,ny,b.n[i*3+2]*turn*s);S0.c.push(col.r,col.g,col.b);S0.f.push(f);if(ao)ao.push(o*(turn<0?clamp(1.04-Math.max(0,-ny)*.40-sm(.55,.32,y)*.22,.1,1):1),0)}
  for(let i=0;i<b.i.length;i+=3)s>0?S0.i.push(b.i[i]+o0,b.i[i+1]+o0,b.i[i+2]+o0):S0.i.push(b.i[i]+o0,b.i[i+2]+o0,b.i[i+1]+o0)}}}
/* the stripes and decals of the photographs are these cars' own version of the "raid" wrap */
const fleetO=cf=>({fb:cf.fb,rb:cf.rb,rf:cf.rf,lt:cf.lt,hd:cf.hd,fl:cf.fl,sd:cf.sd,winch:cf.up.winch,snork:cf.up.snork,boards:cf.up.boards,tools:cf.up.tools,cans:cf.up.cans,plain:cf.wrap!=='raid',cov:tyreR(cf).toFixed(2)===CARS[cf.id].wr.toFixed(2)});
function fleetInto(S0,S1,cf){const O=fleetO(cf),A=FLEET[cf.id],B=A.build(2.2,0,O),ao=[];fleetPour(S0,ao,B,-1,cf);for(const k of['glass','glassF']){const b=B[k],o=S1.p.length/3;for(let i=0;i<b.p.length;i+=3){S1.p.push(-b.p[i],b.p[i+1],-b.p[i+2]);S1.n.push(-b.n[i],b.n[i+1],-b.n[i+2]);S1.c.push(0,0,0);S1.f.push(b.e[i/3])}for(const i of b.i)S1.i.push(i+o)}
 /* a dark lining a finger behind the outer skin */
 {const L=A.build(5,1,O);col.set('#15181b');for(const k of['paint','roofBlk','black','sill']){const b=L[k];if(!b)continue;const o=S0.p.length/3;for(let i=0;i<b.p.length;i+=3){const x=b.n[i],y=b.n[i+1],z=b.n[i+2];S0.p.push(-b.p[i]+x*.012,b.p[i+1]-y*.012,-b.p[i+2]+z*.012);S0.n.push(x,-y,z);S0.c.push(col.r,col.g,col.b);S0.f.push(0);ao.push(.42,0)}for(let i=0;i<b.i.length;i+=3)S0.i.push(b.i[i]+o,b.i[i+2]+o,b.i[i+1]+o)}}
 return ao}
/* where the spare rides, in the panels' frame: on the tail or its carrier, high and far enough back for the tyre that is on; under the tail when there is no carrier */
const FLSP={chandaga:{x:-.10,y:.93,z:-1.665,top:[.742,.742],face:-1.80},shiluus:{x:-.06,y:1.10,z:-2.215,top:[.745,.750],face:-2.370},buga:{under:[0,.560,1.985],x:.10,y:1.09,top:[0,.840],face:-2.590},bukh:{x:.15,y:1.17,z:-2.130,top:[.722,.735],face:-2.345},dorgo:{x:-.02,y:1.13,z:-2.165,top:[.735,.792],face:-2.360}};
function fleetKit({cf,S0}){const A=FLEET[cf.id],q=FLSP[cf.id],on=cf.rb>1,R=tyreR(cf),w=fleetW(cf);let sp=[0,.600,2.40,1];if(q){if(on||!q.under){const y=Math.max(q.y,q.top[on?1:0]+R+.012),z=on?q.face-w/2+.030:q.z-w/2-.012;A.K.spare=[q.x,y,z];sp=[-q.x,y,-z,0]}else sp=[...q.under,1]}fleetPour(S0,null,A.kit(2.2,fleetO(cf)),-1,cf);return sp}
/* their own wheels: the bead-lock rim wears a ring in the rim colour, "multi" is the wheel from the factory */
const FLWH={chandaga:[.200,.215,.240],buga:[.262,.262,.290],nachin:[.318,.318,.340],shiluus:[.290,.290,.355],bukh:[.290,.290,.340],dorgo:[.262,.262,.330]},fleetW=cf=>FLWH[cf.id][cf.tyre==='at'?0:cf.rim==='lock'?2:1];
const fleetWheel=cf=>{const bk=cf.up.brake|0,mud=cf.tyre==='mt',r=tyreR(cf),ring=cf.rim==='lock',w=fleetW(cf);return once('fleetWheel'+[cf.id,bk,mud,ring,r.toFixed(3)],()=>{const o={mud,ring,r,w};if(ring){o.rr=FLWR[cf.id];o.face='alloy'}else if(cf.id==='buga')o.face='silver';const B=FLEET[cf.id].wheel(2,o),S0=new Skin(),ao=[],c0=FLM.caliper[1];FLM.caliper[1]=['#3b2320','#c2261d','#e0a312','#c2261d'][bk];fleetPour(S0,ao,B,1,{lc:'#ffffff'});FLM.caliper[1]=c0;return S0.geoA(ao)})},FLWR={chandaga:.205,buga:.222,nachin:.240,shiluus:.240,bukh:.240,dorgo:.225};
/* height a load stands at, on the rack or on the bare roof */
const fleetTop=cf=>{const r=FLEET[cf.id].K.roof;return r.y+(cf.rf?.107+(cf.rf===4?.270:cf.rf===2?.02:0):.035)};
/* true sizes: 3645 x 1645 x 1720, 4850 x 1875 x 1895, 5910 x 2210 x 2040, 4785 x 1894 x 1868, 4817 x 1931 x 1969 and 4760 x 1930 x 1903 mm. Running gear is that of the car each one follows. The outline is what parts, cabin and collisions go by; wn is the side windows as they are in the panels */
Object.assign(CARS,{
 chandaga:{cast:3,tx:{mt:[.0335,.020],claw:[.020,.015],big:[0,.010]},mn:'JIMNO S',en:'JIMNO S',c:'Жижигхэн, зурагнаас загварчилсан',ce:'Tiny, modelled from photographs',zf:-1.125,zr:1.125,ht:.700,wr:.3465,f:-1.80,t:1.72,hw:.745,si:.46,be:1.190,ho:[1.08,1.215],co:-.760,ws:-.385,ro:1.716,rb:[1.655,1.56],tu:.20,r:.09,ex:2.8,fb:.03,fw:.075,sp:[.34],wn:[[[-.535,1.210],[.200,1.210],[.200,1.612],[-.365,1.600]],[[.480,1.220],[1.180,1.220],[1.180,1.602],[.480,1.606]]],prof:[[.40,.040],[.55,.020],[.70,.010],[.90,.010],[1.10,.014],[1.20,.034]],nose:[[.40,.16],[.60,.13],[.80,.12],[1.0,.13],[1.12,.16]],nc:.16,fc:0,dome:0,yo:0,ga:.435,gw:[.66,.62,1.78,.49,.96,-1.70],
  mass:1135,eng:'i4',kw:75,nm:130,rl:[900,6200,4000],gr:[4.4,2.3,1.52,1.0,.80],fd:4.1,lo:2.0,vm:38,tank:40,l100:7,wade:.66,cy:.695,sus:1.05,lock:1,ax:'s'},
 buga:{cast:3,tx:{mt:[.017,.025],claw:[.005,.020],big:[0,.010]},mn:'PRIDO 120 S',en:'PRIDO 120 S',c:'V6 бензин, зурагнаас загварчилсан',ce:'V6 petrol, modelled from photographs',zf:-1.395,zr:1.395,ht:.7875,wr:.388,f:-2.36,t:2.44,hw:.920,si:.43,be:1.225,ho:[1.05,1.265],co:-.950,ws:-.255,ro:1.812,rb:[2.32,2.02],tu:.32,r:.13,ex:2.3,fb:.05,fw:.055,sp:[.30,1.12,1.94],wn:[[[-.630,1.246],[.258,1.246],[.258,1.652],[-.130,1.636]],[[.345,1.246],[1.080,1.252],[1.080,1.656],[.345,1.658]],[[1.170,1.256],[1.760,1.310],[1.885,1.632],[1.170,1.654]]],prof:[[.40,.040],[.60,.012],[.85,.008],[1.00,.016],[1.12,.028],[1.24,.056]],nose:[[.40,.14],[.60,.11],[.80,.10],[.95,.13],[1.08,.22]],nc:.32,fc:0,dome:0,yo:0,ga:.460,gw:[.80,1.10,2.36,.76,.97,-2.10],
  mass:2150,eng:'v6',kw:200,nm:380,rl:[800,6000,4000],gr:[4.1,2.6,1.7,1.2,1.0,.72],fd:3.9,lo:2.57,vm:48,tank:87,l100:13,wade:.82,cy:.765,sus:1.05,lock:1,ax:'i'},
 nachin:{cast:3,tx:{mt:[.0055,.020],claw:[0,.015],big:[0,.010]},mn:'RAPTAR S',en:'RAPTAR S',c:'Цөлийн пикап, зурагнаас загварчилсан',ce:'Desert pickup, modelled from photographs',zf:-1.830,zr:1.855,ht:.940,wr:.4445,f:-2.76,t:3.12,hw:1.020,si:.52,be:1.460,ho:[1.30,1.500],co:-1.325,ws:-.595,ro:2.030,rb:[1.05,.98],tu:.44,r:.13,ex:2.9,fb:.05,fw:.085,sp:[-.015,.80],wn:[[[-.850,1.500],[-.066,1.494],[-.092,1.906],[-.370,1.885]],[[.034,1.496],[.815,1.508],[.728,1.898],[.006,1.912]]],prof:[[.40,.05],[.60,.022],[.90,.010],[1.17,.010],[1.33,.022],[1.46,.050]],nose:[[.40,.12],[.60,.08],[.80,.06],[1.0,.06],[1.29,.10]],nc:.36,fc:0,dome:0,yo:0,bed:1.526,ga:.520,gw:[.92,1.20,3.10,.82,1.08,-2.56],
  mass:2710,eng:'v6t',kw:336,nm:690,rl:[850,6000,3000],gr:[4.7,3.0,2.1,1.5,1.0,.70],fd:4.1,lo:2.64,vm:53,tank:136,l100:17,wade:.86,cy:.830,sus:1.50,lock:2,ax:'i'},
 shiluus:{cast:3,tx:{mt:[.061,.045],claw:[.045,.040],big:[.020,.030]},mn:'WRENGLO S',en:'WRENGLO S',c:'Дөрвөн хаалгатай, зурагнаас загварчилсан',ce:'Four doors, modelled from photographs',zf:-1.504,zr:1.504,ht:.800,wr:.419,f:-2.37,t:2.29,hw:.760,si:.52,be:1.310,ho:[1.16,1.330],co:-.845,ws:-.520,ro:1.866,rb:[2.185,2.09],tu:.20,r:.09,ex:5.0,fb:.05,fw:.178,sp:[.235,.99,1.95],wn:[[[-.535,1.336],[.124,1.336],[.124,1.754],[-.335,1.738]],[[.350,1.336],[.885,1.336],[.885,1.754],[.350,1.756]],[[1.100,1.352],[1.890,1.352],[1.850,1.730],[1.100,1.746]]],prof:[[.40,.040],[.60,.020],[.85,.010],[1.10,.010],[1.20,.018],[1.32,.036]],nose:[[.40,.33],[.60,.29],[.80,.28],[1.0,.29],[1.13,.32]],nc:.12,fc:0,dome:0,yo:0,ga:.510,gw:[.67,1.04,2.24,.48,.98,-2.08],
  mass:2050,eng:'v6',kw:210,nm:353,rl:[800,6600,4200],gr:[4.7,2.6,1.67,1.25,1.0,.77],fd:4.1,lo:4.0,vm:46,tank:81,l100:14,wade:.82,cy:.790,sus:1.30,lock:3,ax:'s'},
 bukh:{cast:3,tx:{mt:[.063,.045],claw:[.045,.040],big:[.020,.030]},mn:'G-KLAS S',en:'G-KLAS S',c:'V8 хос турбо, зурагнаас загварчилсан',ce:'Twin-turbo V8, modelled from photographs',zf:-1.445,zr:1.445,ht:.819,wr:.397,f:-2.29,t:2.245,hw:.872,si:.50,be:1.255,ho:[1.10,1.262],co:-.755,ws:-.455,ro:1.945,rb:[2.09,2.01],tu:.17,r:.08,ex:4.0,fb:.05,fw:.090,sp:[.275,1.03,1.95],prof:[[.45,.040],[.60,.020],[.85,.010],[1.10,.010],[1.20,.020],[1.26,.030]],nose:[[.45,.22],[.60,.19],[.80,.18],[1.0,.19],[1.08,.22]],nc:.08,fc:0,dome:0,yo:0,ga:.505,gw:[.68,.79,2.16,.632,.918,-2.11],wn:[[[-.585,1.294],[.022,1.294],[.022,1.756],[-.388,1.734]],[[.354,1.292],[.872,1.292],[.872,1.760],[.354,1.760]],[[1.174,1.294],[1.852,1.294],[1.852,1.760],[1.174,1.762]]],
  mass:2560,eng:'v8t',kw:430,nm:850,rl:[750,6500,2900],gr:[5.3,3.2,2.2,1.65,1.2,1.0,.8],fd:3.1,lo:2.93,vm:56,tank:100,l100:16,wade:.82,cy:.825,sus:1.05,lock:3,ax:'s'},
 dorgo:{cast:3,tx:{mt:[.062,.050],claw:[.045,.040],big:[.020,.030]},mn:'TONK 300 S',en:'TONK 300 S',c:'Хайбрид, зурагнаас загварчилсан',ce:'Hybrid, modelled from photographs',zf:-1.375,zr:1.375,ht:.804,wr:.388,f:-2.32,t:2.265,hw:.888,si:.47,be:1.300,ho:[1.12,1.318],co:-.905,ws:-.400,ro:1.822,rb:[2.13,2.03],tu:.27,r:.12,ex:3.0,fb:.05,fw:.080,sp:[.30,1.21,2.00],prof:[[.45,.045],[.60,.022],[.85,.010],[1.05,.010],[1.18,.022],[1.30,.045]],nose:[[.45,.26],[.60,.21],[.80,.20],[1.0,.21],[1.12,.26]],nc:.22,fc:0,dome:0,yo:0,ga:.515,gw:[.73,1.08,2.18,.56,.945,-2.17],wn:[[[-.640,1.298],[.182,1.312],[.204,1.704],[-.292,1.670]],[[.412,1.318],[1.082,1.334],[1.090,1.706],[.426,1.706]],[[1.370,1.348],[1.930,1.358],[1.915,1.696],[1.355,1.704]]],
  mass:2110,eng:'hyb',kw:255,nm:640,rl:[850,6000,2600],gr:[5.0,3.1,2.0,1.45,1.0,.74],fd:3.4,lo:2.64,vm:46,tank:80,l100:9,wade:.86,cy:.785,sus:1.10,lock:3,ax:'i'}});
for(const k of['chandaga','buga','nachin','shiluus','bukh','dorgo'])CARK.push(k);
