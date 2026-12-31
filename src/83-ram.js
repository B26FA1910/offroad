/* ================= TRQ V8 S: a full-size pickup measured from five photographs, with the outfit they show ================= */
/* Built the same way as the LIND 300 S (83-cast): panels laid out on measured surfaces, forward is +z in here. Nothing here touches the other cars. */
const RAM=(THREE=>{let LIN=0,RIM=3;
const Delaunator=CAST.Delaunator;
 // ---------- Surface maths ----------
 const AXLE_F = 1.80, AXLE_R = -1.885;           // wheelbase 3.685
 const lerp = (a, b, t) => a + (b - a) * t;
 const clamp01 = (t) => Math.max(0, Math.min(1, t));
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

 const PLAN = [
   [0, 2.600], [0.17, 2.597], [0.34, 2.582], [0.50, 2.553], [0.645, 2.503], [0.785, 2.420], [0.905, 2.300], [0.985, 2.150],
   [1.022, 1.960], [1.032, 1.750], [1.034, 1.450], [1.034, 1.100], [1.034, 0.700], [1.034, 0.300], [1.034, -0.100], [1.034, -0.500], [1.034, -0.900], [1.034, -1.300],
   [1.034, -1.700], [1.034, -2.100], [1.033, -2.450], [1.030, -2.720], [1.022, -2.900], [1.000, -3.010], [0.930, -3.075], [0.800, -3.088], [0.600, -3.092], [0.400, -3.095], [0.200, -3.096], [0, -3.096]
 ];
 const sideIn  = spline([[0.30, -0.055], [0.45, -0.034], [0.60, -0.016], [0.75, -0.004], [0.90, 0], [1.05, -0.001], [1.17, -0.004], [1.25, -0.010], [1.33, -0.018], [1.42, -0.032], [1.48, -0.046], [1.56, -0.066], [1.70, -0.11]]);
 const frontIn = spline([[0.30, -0.06], [0.45, -0.03], [0.62, -0.012], [0.80, -0.004], [0.95, 0.004], [1.10, 0.002], [1.20, -0.012], [1.30, -0.040], [1.45, -0.11], [1.70, -0.22]]);
 const rearIn  = spline([[0.30, -0.02], [0.60, -0.010], [0.80, 0.000], [1.00, 0.004], [1.20, 0.000], [1.40, -0.010], [1.55, -0.020], [1.70, -0.03]]);
 const PLAN_WF = PLAN.map(p => smooth(1.55, 2.30, p[1]));
 const PLAN_WR = PLAN.map(p => smooth(1.05, 2.25, -p[1]));

 function planAt(t, y) {           // t: 0 .. PLAN.length-1
   const n = PLAN.length - 1; t = Math.max(0, Math.min(n - 1e-9, t));
   const i = Math.floor(t), f = t - i, f2 = f * f, f3 = f2 * f;
   const w = [(1 - 3 * f + 3 * f2 - f3) / 6, (4 - 6 * f2 + 3 * f3) / 6, (1 + 3 * f + 3 * f2 - 3 * f3) / 6, f3 / 6];
   const ks = 1 + sideIn(y) / 1.034, df = frontIn(y), dr = rearIn(y);
   let x = 0, z = 0;
   for (let k = 0; k < 4; k++) {
     let j = i - 1 + k, sg = 1;
     if (j < 0) { j = -j; sg = -1; } else if (j > n) { j = 2 * n - j; sg = -1; }
     x += w[k] * sg * PLAN[j][0] * ks;
     z += w[k] * (PLAN[j][1] + df * PLAN_WF[j] - dr * PLAN_WR[j]);
   }
   return [x, z];
 }
 // Arc-length parameter u (metres along the outline at y = 0.8)
 const U_TAB = (() => {
   const N = 1200, n = PLAN.length - 1, tab = [0]; let p = planAt(0, 0.8);
   for (let i = 1; i <= N; i++) { const q = planAt(i / N * n, 0.8); tab.push(tab[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; }
   return tab;
 })();
 const U_MAX = U_TAB[U_TAB.length - 1];
 function uToT(u) {
   const N = U_TAB.length - 1; if (u <= 0) return 0; if (u >= U_MAX) return PLAN.length - 1;
   let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (U_TAB[m] <= u) a = m; else b = m; }
   return (a + (u - U_TAB[a]) / (U_TAB[b] - U_TAB[a])) / N * (PLAN.length - 1);
 }
 // side: z -> u (only used where the outline runs along the side)
 function zToU(z) { let a = 0.75, b = U_MAX - 0.95; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (planAt(uToT(m), 0.8)[1] > z) a = m; else b = m; } return (a + b) / 2; }

 // arch as a rounded box, measured from the axle
 const archD = (z, y, ax) => Math.pow(Math.pow(Math.abs(z - ax) / 0.600, 2.7) + Math.pow(Math.max(0, y - 0.4445) / 0.625, 2.7), 1 / 2.7);
 function sculpt(z, y) {
   let d = 0;
   // the wings swell out to the flares, the doors are pulled in between
   for (const ax of [AXLE_F, AXLE_R]) { const r = archD(z, y, ax); d += 0.034 * (1 - smooth(1.05, 1.52, r)) * smooth(1.44, 1.24, y); }
   const m = smooth(1.02, 0.80, z) * smooth(-0.98, -0.78, z);
   d += m * (-0.016 * Math.exp(-Math.pow((y - 0.80) / 0.09, 2)) + 0.006 * Math.exp(-Math.pow((y - 1.20) / 0.05, 2)));
   for (const [hz, hy] of [[0.267, 1.285], [-0.742, 1.305]]) { const r = Math.hypot(z - hz, (y - hy) * 1.3); if (r < 0.11) d -= 0.004 * (1 - smooth(0.03, 0.09, r)); }
   return d;
 }
 function body(u, y) {
   if (u < 0) { const m = body(-u, y); return [-m[0], y, m[2]]; }
   if (u > U_MAX) { const m = body(2 * U_MAX - u, y); return [-m[0], y, m[2]]; }
   const t = uToT(u), p = planAt(t, y), a = Math.abs(p[1]), s = a < 2.95 ? sculpt(p[1], y) * (p[1] > 0 ? smooth(2.36, 2.10, a) : smooth(2.95, 2.70, a)) : 0;
   let g = 0;                                                            // tailgate: a pressed lip on top, a crease low down
   if (p[1] < -3.0) g = -0.012 * smooth(0.80, 0.74, p[0]) * (smooth(1.10, 1.02, y) - smooth(0.98, 0.93, y));
   return [p[0] + s, y, p[1] + g];
 }
 // Bonnet: leading edge over the grille, raised middle, shoulders falling to the wings
 const hoodMid  = spline([[0.90, 1.520], [1.10, 1.512], [1.30, 1.500], [1.60, 1.478], [1.90, 1.440], [2.15, 1.398], [2.35, 1.355], [2.48, 1.318], [2.58, 1.270]]);
 const hoodSide = spline([[0.90, 1.440], [1.10, 1.434], [1.40, 1.412], [1.70, 1.380], [1.95, 1.338], [2.10, 1.300], [2.25, 1.262], [2.45, 1.215], [2.60, 1.190]]);
 function hood(x, z) {
   const a = Math.abs(x), r = smooth(2.40, 1.55, z);
   let y = lerp(hoodMid(z) - 0.030 * a * a, hoodSide(z), smooth(lerp(0.50, 0.46, r), lerp(0.80, 0.92, r), a));
   y += 0.034 * smooth(0.54, 0.36, a) * smooth(2.22, 1.90, z);                                  // the power bulge
   y -= 0.026 * smooth(0.40, 0.56, a) * smooth(0.83, 0.70, a) * smooth(1.02, 1.12, z) * smooth(1.72, 1.40, z);   // sunk vents either side
   y += 0.024 * smooth(0.37, 0.29, a) * smooth(2.12, 1.965, z) * smooth(1.25, 1.75, z);   // scoop lip
   return y;
 }
 const wingTop = spline([[0, 1.300], [0.35, 1.300], [0.60, 1.285], [0.80, 1.262], [1.00, 1.255], [1.25, 1.268], [1.50, 1.310], [1.80, 1.362], [2.00, 1.404], [2.20, 1.440], [2.60, 1.462], [2.90, 1.464], [3.40, 1.465]]);
 const bedTop = (u) => 1.548;
 const wingR = (u) => lerp(0.040, 0.075, smooth(0.65, 1.25, u));
 const bedR = (u) => 0.040;
 const bedIn = (x, z) => 1.552;
 const ROLL = { wing: [wingTop, wingR, hood], bed: [bedTop, bedR, bedIn] };
 const ROLL_BLEND = 0.10;
 function rollInfo(which, u) {
   const [top, rad] = ROLL[which], r = rad(u), y0 = top(u) - r, p = body(u, y0), q = body(u, y0 - 0.004), e = 0.008;
   const a = body(u - e, y0), b = body(u + e, y0); let tx = b[0] - a[0], tz = b[2] - a[2]; const tl = Math.hypot(tx, tz); tx /= tl; tz /= tl;
   const nx = -tz, nz = tx, a0 = Math.atan(-((p[0] - q[0]) * nx + (p[2] - q[2]) * nz) / 0.004);
   return { r, y0, p, nx, nz, a0, end: y0 + r * (Math.PI / 2 - a0) };
 }
 function rolled(which, u, s) {
   if (u < 0) { const m = rolled(which, -u, s); return [-m[0], m[1], m[2]]; }
   if (u > U_MAX) { const m = rolled(which, 2 * U_MAX - u, s); return [-m[0], m[1], m[2]]; }
   const [top, rad, inner] = ROLL[which];
   if (s <= top(u) - rad(u)) return body(u, s);
   const { r, y0, p, nx, nz, a0, end } = rollInfo(which, u);
   if (s <= end) {
     const th = a0 + (s - y0) / r, o = r * (Math.cos(th) - Math.cos(a0));
     return [p[0] + nx * o, y0 + r * (Math.sin(th) - Math.sin(a0)), p[2] + nz * o];
   }
   const o = -r * Math.cos(a0) - (s - end), x = p[0] + nx * o, z = p[2] + nz * o;
   return [x, lerp(y0 + r * (1 - Math.sin(a0)), inner(x, z), smooth(0, ROLL_BLEND, s - end)), z];
 }
 const wing  = (u, s) => rolled('wing', u, s);
 const bed = (u, s) => rolled('bed', u, s);
 const hoodMap = (x, z) => [x, hood(x, z), z];
 // Greenhouse section: from the waist over the cant rail to the middle of the roof, by arc length
 const CAB = [[1.012, 1.430], [0.996, 1.462], [0.964, 1.482], [0.940, 1.500], [0.918, 1.552], [0.880, 1.660], [0.842, 1.770], [0.804, 1.872], [0.782, 1.922], [0.748, 1.964], [0.690, 1.990], [0.600, 2.002], [0.450, 2.012], [0.250, 2.020], [0.100, 2.022], [0, 2.022]];
 const CS = [0]; for (let i = 1; i < CAB.length; i++) CS.push(CS[i - 1] + Math.hypot(CAB[i][0] - CAB[i - 1][0], CAB[i][1] - CAB[i - 1][1]));
 const cabX = spline(CAB.map((p, i) => [CS[i], p[0]])), cabY = spline(CAB.map((p, i) => [CS[i], p[1]])), S_MAX = CS[CS.length - 1];
 const yToS = (y) => { let a = 0, b = 0.62; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (cabY(m) < y) a = m; else b = m; } return (a + b) / 2; };
 const drop = spline([[-1.10, 0.050], [-0.95, 0.030], [-0.70, 0.010], [-0.30, 0.000], [0.10, 0.004], [0.40, 0.022], [0.70, 0.062], [0.90, 0.10]]);
 function cab(z, s) { if (s > S_MAX) { const m = cab(z, 2 * S_MAX - s); return [-m[0], m[1], m[2]]; } const y = cabY(s), k = smooth(1.55, 1.98, y); return [cabX(s) * (1 - 0.015 * k * smooth(0.0, 0.7, z)), y - drop(z) * k, z]; }
 // Windscreen: x across, t 0 (cowl) .. 1 (header); back window the same way
 const wsW = (t) => lerp(0.900, 0.700, t);
 function screen(x, t) { const k = x / wsW(t), b = 4 * t * (1 - t) * 0.022; return [x, lerp(1.500, 1.952, t) - 0.012 * k * k * t + b, lerp(1.300, 0.690, t) - lerp(0.150, 0.075, t) * k * k + b * 0.8]; }
 const bgW = (t) => lerp(0.845, 0.715, t);
 function back(x, t) { const k = x / bgW(t); return [x, lerp(1.440, 1.955, t) - 0.010 * k * k * t, lerp(-1.000, -0.965, t) + 0.030 * k * k]; }
 const zOf = (z, y) => [zToU(z), y];
 // Bumpers and other pieces with a plan of their own: arc-length curve through control points
 function planCurve(ctrl) {
   const T = ctrl.map((_, i) => i), fx0 = spline(ctrl.map((p, i) => [i, p[0]])), fz0 = spline(ctrl.map((p, i) => [i, p[1]])), fx = (t) => t < 0 ? -fx0(-t) : fx0(t), fz = (t) => fz0(Math.abs(t)), n = ctrl.length - 1, N = 400, tab = [0];
   for (let i = 1; i <= N; i++) tab.push(tab[i - 1] + Math.hypot(fx(i / N * n) - fx((i - 1) / N * n), fz(i / N * n) - fz((i - 1) / N * n)));
   const at = (u) => { const m = Math.abs(u); let a = 0, b = N; while (b - a > 1) { const c = (a + b) >> 1; if (tab[c] <= m) a = c; else b = c; } const t = (a + (m - tab[a]) / (tab[b] - tab[a] || 1)) / N * n, x = fx(t), z = fz(t), e = 1e-3, dx = fx(t + e) - fx(t - e), dz = fz(t + e) - fz(t - e), l = Math.hypot(dx, dz); return [Math.sign(u || 1) * x, z, Math.sign(u || 1) * -dz / l * smooth(0, 0.15, m), dx / l]; };
   at.max = tab[N]; at.ofX = (x) => { let a = 0, b = tab[N]; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (at(m)[0] < x) a = m; else b = m; } return (a + b) / 2; }; return at;
 }
 const PB = planCurve([[0, 2.740], [0.25, 2.727], [0.48, 2.690], [0.68, 2.615], [0.85, 2.500], [0.98, 2.360], [1.065, 2.210], [1.100, 2.080]]);
 const bmpIn = spline([[0.34, -0.10], [0.42, -0.045], [0.52, -0.010], [0.62, 0], [0.74, 0], [0.80, -0.010], [0.835, -0.035], [0.86, -0.075]]);
 const bmp = (u, y) => { const p = PB(u), d = bmpIn(y) * (y < 0.6 ? lerp(1, 0.6, smooth(0.6, 1.1, Math.abs(u))) : 1); return [p[0] + p[2] * d, y, p[1] + p[3] * d]; };
 const PR = planCurve([[0, -3.170], [0.30, -3.168], [0.60, -3.155], [0.84, -3.125], [0.98, -3.060], [1.055, -2.960], [1.080, -2.830], [1.085, -2.690]]);
 const rbIn = spline([[0.42, -0.11], [0.50, -0.06], [0.58, -0.015], [0.66, 0], [0.78, 0], [0.835, -0.010], [0.865, -0.035]]);
 const rbmp = (u, y) => { const p = PR(u), d = rbIn(y); return [p[0] - p[2] * d, y, p[1] - p[3] * d]; };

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
 // ---------- Full-size pickup: panels laid out on the measured surfaces ----------
 const flipG = (g) => { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; };
 hoodMap.flip = true; rbmp.flip = true;
 const GAP = 4.345, GATE = 6.505;                       // cab / box split, corner post / tailgate split
 const cabA = (a, z) => cab(z, S_MAX - a);              // greenhouse, measured from the middle of the roof
 cabA.flip = true;
 // wheel opening: superellipse with its own reach to the front and to the back
 const arch = (u0, af, ar, top, y0 = 0.52, n = 2.7) => Array.from({ length: 33 }, (_, i) => { const t = Math.PI * i / 32, c = Math.cos(t), s = Math.sin(t), p = 2 / n; return [u0 - Math.sign(c) * Math.pow(Math.abs(c), p) * (c > 0 ? af : ar), y0 + (top - y0) * Math.pow(Math.max(0, s), p)]; }); // front leg first
 const clipL = (l, f) => { const o = []; l.forEach((p, i) => { const q = l[(i + 1) % l.length], a = f(p), b = f(q); if (a >= 0) o.push([p[0], p[1]]); if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); o.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } }); return o; };
 const A_F = arch(1.53, 0.40, 0.56, 1.030), A_FO = arch(1.53, 0.455, 0.655, 1.160), A_R = arch(5.200, 0.545, 0.545, 1.075), A_RO = arch(5.200, 0.640, 0.640, 1.210);

 function buildCar(Q, lin = 0, o = {}) {
   LIN = lin; RIM = Q > 1.5 ? 2 : 3;
   const B = {}, bk = (k) => B[k] || (B[k] = new Bucket());
   const P = (mat, map, outer, holes, o = {}) => panel(bk(mat), map, outer, holes, Object.assign({}, o, { step: (o.step || 0.020) * Q }));
   const R = (mat, map, path, o) => ribbon(bk(mat), map, path, Object.assign({}, o, { step: (o.step || 0.02) * Q }));
   const line = (map, path, closed, w = 0.0045, off = 0) => R('seam', map, path, { w, off, h: Q > 1.5 ? 0.0032 : 0.0012, profile: 'flat', closed });
   const geo = (mat, g, m, mirror) => bk(mat).addGeometry(g, m, mirror);
   const at = (c, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
   const box = (mat, c, s, mirror, rx = 0, ry = 0, rz = 0) => geo(mat, new THREE.BoxGeometry(s[0], s[1], s[2]), at(c, rx, ry, rz), mirror);
   const SB = (m, c, h, o) => softBox(bk(m), c, h, Object.assign({ nu: Math.round(36 / Math.sqrt(Q)), nv: Math.round(20 / Math.sqrt(Q)), mirror: true }, o));
   const inv = (map, x, z, u, s) => { for (let i = 0; i < 50; i++) { const e = 1e-4, p = map(u, s), a = map(u + e, s), b = map(u, s + e), a1 = (a[0] - p[0]) / e, a2 = (a[2] - p[2]) / e, b1 = (b[0] - p[0]) / e, b2 = (b[2] - p[2]) / e, dx = x - p[0], dz = z - p[2], D = a1 * b2 - b1 * a2; let du = (dx * b2 - b1 * dz) / D, ds = (a1 * dz - dx * a2) / D; const L = Math.hypot(du, ds); if (L > 0.04) { du *= 0.04 / L; ds *= 0.04 / L; } u += du; s += ds; } return [u, s]; };
   const ring = (c, r, n = 20) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i / n * 6.2832), c[1] + r * Math.sin(i / n * 6.2832)]);
   const half = (l) => rpoly(l, false);
   const cowlZ = (x) => screen(x, 0)[2] + 0.034, flatW = (u) => rollInfo('wing', u).end + ROLL_BLEND + 0.006;
   const bis = (f, a, b) => { for (let i = 0; i < 44; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return (a + b) / 2; };

   // ===== Bonnet (black) and front wings (body colour) =====
   const shutC = curve([[0.746, 1.257], [0.860, 1.290], [1.020, 1.330], [1.225, 1.375], [1.450, 1.441], [1.700, 1.508], [2.000, 1.596], [2.373, 1.700]], 8);
   const shutS = (u) => { for (let i = 1; i < shutC.length; i++) if (shutC[i][0] >= u) { const a = shutC[i - 1], b = shutC[i]; return lerp(a[1], b[1], Math.max(0, (u - a[0]) / (b[0] - a[0]))); } return 1.64; };
   const behind = (p) => p[2] > cowlZ(p[0]), rowS = (u) => Math.max(flatW(u), shutS(u) + 0.045);
   const uS = bis(u => behind(wing(u, shutS(u))), 1.0, 2.3), uE = bis(u => behind(wing(u, rowS(u))), 1.0, 2.3);
   const shut = [...shutC.filter(p => p[0] < uS), [uS, shutS(uS)]], row = Array.from({ length: 91 }, (_, i) => { const u = uE * (1 - i / 90); return [u, rowS(u)]; });
   const lip = [[0, 1.361, 0], [0.430, 1.332, 0.10], [0.560, 1.316, 0.05], [0.660, 1.300, 0.05]];
   P('black', wing, [...half(lip), ...shut, ...row], null, { bevel: 0.006, skirt: 0.03 });
   const hoodIn = row.map(([u, s]) => { const p = wing(u, s - 0.006); return [p[0], p[2]]; }); hoodIn[hoodIn.length - 1][0] = 0;
   const xE = hoodIn[0][0], cowlIn = Array.from({ length: 12 }, (_, i) => [xE * i / 12, cowlZ(xE * i / 12)]);
   const scoop = rpoly([[0.292, 1.975, 0.03], [0.325, 2.035, 0.03], [0.262, 2.225, 0.05], [0.165, 2.225, 0.03], [0.128, 2.120, 0.03], [-0.128, 2.120, 0.03], [-0.165, 2.225, 0.03], [-0.262, 2.225, 0.05], [-0.325, 2.035, 0.03], [-0.292, 1.975, 0.03]]);
   const scoopH = half([[0, 1.975, 0], [0.292, 1.975, 0.03], [0.325, 2.035, 0.03], [0.262, 2.225, 0.05], [0.165, 2.225, 0.03], [0.128, 2.120, 0.03], [0, 2.120, 0]]);
   const zF = hoodIn[hoodIn.length - 1][1];
   P('black', hoodMap, [...cowlIn, ...hoodIn, ...scoopH.slice().reverse()], null, { bevel: (p) => inLoop(inset(scoop, -0.02), p[0], p[1]) && p[0] > 1e-6 ? 0.010 : 0, skirt: (p) => inLoop(inset(scoop, -0.02), p[0], p[1]) ? 0.05 : 0.004 });
   // scoop: raised eyebrow over a mesh, two nostrils in front
   P('dark', Object.assign((x, z) => [x, hood(x, 2.12) - 0.055 + (2.12 - z) * 0.10, z], { flip: true }), rpoly([[-0.35, 1.95, 0], [0.35, 1.95, 0], [0.30, 2.25, 0], [-0.30, 2.25, 0]]), null, { bevel: 0, skirt: 0, step: 0.05, mirror: false });
   { const face = (x, v) => [x, lerp(hood(x, 2.12) - 0.050, hood(x, 1.978) - 0.004, v), lerp(2.000, 1.980, v)];
     P('dark', face, rpoly([[-0.31, 0, 0], [0.31, 0, 0], [0.29, 1, 0], [-0.29, 1, 0]]), null, { bevel: 0, skirt: 0, step: 0.1, mirror: false });
     for (let i = -6; i <= 6; i++) for (const k of [0, 1]) R('meshDark', face, [[i * 0.046, 0.05 + k * 0.45], [i * 0.046 + 0.023, 0.27 + k * 0.45], [i * 0.046 + 0.046, 0.05 + k * 0.45]], { w: 0.006, h: 0.005, mirror: false, step: 0.2 }); }
   R('gloss', hoodMap, half([[0, 1.968, 0], [0.297, 1.968, 0.03], [0.334, 2.034, 0.03], [0.270, 2.235, 0.05]]), { w: 0.016, h: 0.006 });
   // heat extractors beside the bulge: metal surround, five blades
   { const v = rpoly([[0.470, 1.345, 0.03], [0.565, 1.330, 0.03], [0.800, 1.560, 0.03], [0.770, 1.700, 0.04], [0.600, 1.760, 0.04]]);
     P('ventMetal', hoodMap, v, null, { off: 0.003, bevel: 0.004, skirt: 0.01 });
     P('trim2', hoodMap, rpoly([[0.550, 1.430, 0.01], [0.590, 1.420, 0.01], [0.770, 1.585, 0.01], [0.748, 1.680, 0.02], [0.618, 1.722, 0.02]]), null, { off: 0.0055, bevel: 0.001, skirt: 0.004 });
     for (let i = 0; i < 5; i++) { const k = i / 4; R('ventMetal', hoodMap, [[lerp(0.576, 0.618, k), lerp(1.500, 1.690, k)], [[0.668, 0.716, 0.752, 0.746, 0.735][i], lerp(1.500, 1.690, k)]], { w: 0.030, h: 0.012, off: 0.004, profile: 'ridge' }); } }

   // wing + the painted corner under the lamp
   const cheekIn = half([[1.150, 0.850, 0], [0.650, 0.850, 0.012], [0.736, 1.010, 0.03], [0.862, 1.036, 0.04], [1.236, 1.060, 0.012], [1.244, 1.234, 0.012], [0.770, 1.240, 0]]);
   const foot = []; { let g = shut[shut.length - 1]; for (const [x, z] of [[0.835, 1.215], [0.880, 1.185], [0.925, 1.150], [0.960, 1.105], [0.978, 1.050]]) foot.push(g = inv(wing, x, z, g[0], g[1])); }
   const dfU = foot[foot.length - 1][0], doorF = curve([foot[foot.length - 1], [2.268, 1.380], [2.290, 1.240], [2.330, 1.040], [2.380, 0.840], [2.430, 0.700], [2.450, 0.585]], 6);
   const aF = A_F.filter(p => p[1] > 0.600), aFi = aF.slice(aF.findIndex(p => p[1] > 0.850));
   P('paint', wing, [...cheekIn, ...shut, ...foot.slice(0, -1), ...doorF.filter(p => p[1] > 0.772), [2.402, 0.768], [2.093, 0.768], ...aFi.slice().reverse().filter(p => p[1] > 0.768)], null, { bevel: 0.004, skirt: 0.016, step: 0.014 });
   P('sill', wing, [[2.096, 0.768], [2.402, 0.768], ...doorF.filter(p => p[1] < 0.766), [2.092, 0.585]], null, { bevel: 0.002, skirt: 0.014 });
   line(wing, shut, false, 0.006); line(wing, doorF);
   // slatted vent behind the front wheel
   P('trim2', wing, rpoly([[2.190, 0.960, 0.02], [2.262, 0.960, 0.02], [2.236, 1.180, 0.03], [2.178, 1.200, 0.03]]), null, { off: 0.004, bevel: 0.004, skirt: 0.01 });
   for (let i = 0; i < 5; i++) R('gloss', wing, [[2.196 - i * 0.002, 0.985 + i * 0.040], [2.248 - i * 0.004, 0.998 + i * 0.040]], { w: 0.018, h: 0.008, off: 0.004, profile: 'ridge' });

   // ===== Front mask: header, lamp surrounds and the frame of the mouth =====
   const mouth = [[0, 0.952, 0], [0.294, 0.950, 0.02], [0.372, 0.944, 0.03], [0.446, 0.890, 0.03], [0.560, 0.890, 0.03], [0.604, 0.920, 0.02], [0.654, 1.040, 0.03], [0.592, 1.184, 0.02], [0, 1.200, 0]];
   const mask = [...half([[0, 1.352, 0], [0.430, 1.324, 0.10], [0.560, 1.308, 0.05], [0.660, 1.292, 0.05], [0.752, 1.247, 0.05], [0.775, 1.234, 0], [1.240, 1.229, 0.004], [1.236, 1.200, 0.004], [0.640, 1.202, 0.004], [0.672, 1.074, 0.006], [0.795, 1.074, 0.02], [0.862, 1.034, 0.02], [0.876, 1.031, 0], [0.740, 1.004, 0.03], [0.655, 0.848, 0.01], [0.440, 0.848, 0.03], [0.372, 0.866, 0.03], [0.306, 0.906, 0.02], [0, 0.910, 0]])];
   P('satinBlk', wing, [...mask, ...half(mouth)], null, { off: 0.008, bevel: 0.007, skirt: 0.045 });
   R('gloss', body, half(mouth), { w: 0.010, h: 0.010, off: -0.004 });
   P('dark', body, half(mouth), null, { off: -0.060, bevel: 0, skirt: 0, step: 0.06 });
   const clipConvex = (a, b, poly) => { let t0 = 0, t1 = 1; const s = area2(poly) > 0 ? 1 : -1; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], nx = -(q[1] - p[1]) * s, ny = (q[0] - p[0]) * s, da = (a[0] - p[0]) * nx + (a[1] - p[1]) * ny, db = (b[0] - p[0]) * nx + (b[1] - p[1]) * ny; if (da < 0 && db < 0) return null; if (da < 0) t0 = Math.max(t0, da / (da - db)); else if (db < 0) t1 = Math.min(t1, da / (da - db)); } return t1 > t0 ? [[lerp(a[0], b[0], t0), lerp(a[1], b[1], t0)], [lerp(a[0], b[0], t1), lerp(a[1], b[1], t1)]] : null; };
   const comb = (mat, map, poly, px, py, yRow, o) => { const hf = px * 0.36, xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), k1 = Math.ceil(Math.max(...xs) / px) + 1;
     for (let k = 0; k <= k1; k++) for (let r = -12; r <= 12; r++) { const x = k * px, y = yRow + (r + (k & 1 ? 0.5 : 0)) * py; if (y < Math.min(...ys) - py || y > Math.max(...ys) + py) continue;
       for (const [a, b] of [[[k === 0 ? 0 : x - hf, y], [x + hf, y]], [[x + hf, y], [x + px - hf, y + py / 2]], [[x + hf, y], [x + px - hf, y - py / 2]]]) { const c = clipConvex(a, b, poly); if (c && Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) > 0.004) R(mat, map, c, Object.assign({ step: 0.06 }, o)); } } };
   const GM = { w: 0.0085, h: 0.016, off: -0.030, profile: 'bar' };
   comb('meshBlk', body, [[-0.01, 0.948], [0.372, 0.946], [0.372, 1.198], [-0.01, 1.202]], 0.107, 0.0520, 1.076, GM);
   comb('meshBlk', body, [[0.372, 0.946], [0.446, 0.890], [0.560, 0.890], [0.604, 0.920], [0.654, 1.040], [0.592, 1.184], [0.372, 1.198]], 0.107, 0.0520, 1.076, GM);
   // slot under the mouth
   P('dark', body, half([[0, 0.915, 0], [0.306, 0.912, 0], [0.380, 0.866, 0], [0.450, 0.850, 0], [1.10, 0.850, 0], [1.10, 0.760, 0], [0, 0.760, 0]]), null, { off: -0.040, bevel: 0, skirt: 0, step: 0.05 });
   comb('meshBlk', body, [[-0.01, 0.905], [0.300, 0.902], [0.392, 0.840], [-0.01, 0.836]], 0.060, 0.030, 0.872, { w: 0.005, h: 0.008, off: -0.030, profile: 'bar' });
   // bright edge along the top of the lamps
   R('gloss', wing, [[0.790, 1.236], [1.235, 1.232]], { w: 0.010, h: 0.006, off: 0.010 });

   // ===== Headlamps =====
   const lampO = rpoly([[0.642, 1.200, 0.004], [0.674, 1.077, 0.008], [0.796, 1.077, 0.02], [0.864, 1.038, 0.02], [1.128, 1.058, 0.012], [1.140, 1.199, 0.008]]);
   P('lampBack', body, inset(lampO, -0.006), null, { off: -0.036, bevel: 0, skirt: 0 });
   P('trim2', body, rpoly([[1.142, 1.202, 0], [1.130, 1.056, 0.01], [1.236, 1.064, 0.01], [1.240, 1.202, 0]]), null, { off: -0.028, bevel: 0, skirt: 0 });
   for (let i = 0; i < 5; i++) R('gloss', body, [[1.146, 1.084 + i * 0.024], [1.232, 1.086 + i * 0.024]], { w: 0.010, h: 0.016, off: -0.026, profile: 'ridge' });
   R('trim2', body, lampO, { w: 0.007, h: 0.010, off: -0.006, closed: true });
   // running light: a thick lower blade that steps up towards the grille
   P('drl', body, rpoly([[0.684, 1.083, 0.004], [0.800, 1.083, 0.02], [0.868, 1.045, 0.02], [1.122, 1.065, 0.01], [1.128, 1.108, 0.01], [0.892, 1.088, 0.03], [0.826, 1.111, 0.03], [0.676, 1.111, 0.004]]), null, { off: -0.010, bevel: 0.004, skirt: 0.016, step: 0.014 });
   R('drl', body, [[0.655, 1.191], [1.128, 1.190]], { w: 0.008, h: 0.008, off: -0.014 });
   R('drl', body, [[0.655, 1.186], [0.676, 1.112]], { w: 0.009, h: 0.008, off: -0.013 });
   // two boomerangs and the projector block
   R('ice', body, half([[1.075, 1.120, 0], [0.930, 1.110, 0.02], [0.884, 1.180, 0]]), { w: 0.008, h: 0.010, off: -0.018 });
   R('ice', body, half([[0.850, 1.122, 0], [0.716, 1.124, 0.02], [0.688, 1.178, 0]]), { w: 0.008, h: 0.010, off: -0.018 });
   [[1.030, 1.150, 0.100, 0.044], [0.936, 1.150, 0.050, 0.040]].forEach(([u, y, w, h]) => { const q = rpoly([[u - w / 2, y - h / 2, 0.008], [u + w / 2, y - h / 2, 0.008], [u + w / 2, y + h / 2, 0.008], [u - w / 2, y + h / 2, 0.008]]); P('lens', body, q, null, { off: -0.022, bevel: 0.005, skirt: 0.01, step: 0.014 }); });
   [0.835, 0.795, 0.755].forEach(u => P('beam', body, rpoly([[u - 0.014, 1.136, 0.004], [u + 0.014, 1.136, 0.004], [u + 0.012, 1.168, 0.010], [u - 0.012, 1.168, 0.010]]), null, { off: -0.018, bevel: 0.004, skirt: 0.01, step: 0.014 }));
   P('amber', body, rpoly([[1.108, 1.112, 0.006], [1.131, 1.114, 0.006], [1.134, 1.180, 0.01], [1.112, 1.176, 0.01]]), null, { off: -0.013, bevel: 0.004, skirt: 0.012, step: 0.014 });

   // ===== Doors =====
   const beltY = 1.466;
   const rearDoor = curve([[4.192, beltY], [4.232, 1.330], [4.240, 1.180], [4.205, 1.000], [4.130, 0.860], [4.060, 0.740], [4.030, 0.600]], 6);
   P('paint', body, [[dfU + 0.004, 1.448], [2.330, beltY], [GAP - 0.006, beltY], [GAP - 0.006, 0.768], ...[[2.408, 0.768]], ...doorF.slice().reverse().filter(p => p[1] > 0.772)], null, { bevel: 0.005, skirt: 0.016 });
   P('sill', body, [[2.408, 0.766], [GAP - 0.006, 0.766], [GAP - 0.006, 0.560], [2.452, 0.560]], null, { bevel: 0.003, skirt: 0.02 });
   line(body, curve([[3.140, beltY], [3.190, 1.340], [3.202, 1.180], [3.204, 1.000], [3.196, 0.840], [3.170, 0.720], [3.150, 0.600]], 6)); line(body, rearDoor);
   line(body, [[2.448, 0.598], [3.150, 0.600], [4.030, 0.600]]);
   [[0.267, 1.282], [-0.742, 1.300]].forEach(([z, y]) => { const u = zToU(z), f = frame(body, u, y); P('trim2', body, rpoly([[u - 0.088, y - 0.030, 0.026], [u + 0.088, y - 0.030, 0.026], [u + 0.088, y + 0.030, 0.026], [u - 0.088, y + 0.030, 0.026]]), null, { off: 0.004, bevel: 0.002, skirt: 0.005 });
     softBox(bk('hand'), V.mad(f.p, f.n, 0.026), [0.014, 0.021, 0.094], { e: 0.55, nu: 24, nv: 12, mirror: true }); });

   // ===== Box side, corner post, tailgate =====
   const aR = A_R.filter(p => p[1] > 0.560), topB = 1.524;
   P('paint', bed, [[GAP + 0.006, topB], [GATE - 0.004, topB], [GATE - 0.004, 0.905], [6.300, 0.900], [6.140, 0.880], [5.740, 0.860], ...aR.slice().reverse().filter(p => p[1] > 0.770), [4.640, 0.768], [GAP + 0.006, 0.768]].map(p => p), null, { bevel: 0.004, skirt: 0.016 });
   P('sill', bed, [[GAP + 0.006, 0.766], [4.640, 0.766], [4.655, 0.560], [GAP + 0.006, 0.560]], null, { bevel: 0.003, skirt: 0.02 });
   P('sill', bed, rpoly([[5.746, 0.858, 0], [6.140, 0.876, 0], [6.300, 0.896, 0], [6.300, 0.700, 0], [5.790, 0.560, 0], [5.748, 0.560, 0]]), null, { bevel: 0.002, skirt: 0.02 });
   line(bed, [[GAP, 1.500], [GAP, 0.565]], false, 0.013, 0.004);
   line(bed, [[GATE, 1.520], [GATE, 0.910]], false, 0.008, 0.001);
   const gateMap = (u, y) => { const p = body(u, y); return [p[0], p[1], p[2] - 0.014 * smooth(1.488, 1.512, y)]; };
   P('paint', gateMap, [[U_MAX, 0.915], [GATE + 0.004, 0.908], [GATE + 0.004, 1.528], [U_MAX, 1.532]], null, { bevel: 0.006, skirt: 0.02 });
   // gate handle
   { const h = rpoly([[7.150, 1.500, 0.012], [7.186, 1.400, 0.020], [2 * U_MAX - 7.186, 1.400, 0.020], [2 * U_MAX - 7.150, 1.500, 0.012]]);
     P('gloss', gateMap, h, null, { off: 0.004, bevel: 0.006, skirt: 0.01, mirror: false }); P('trim2', gateMap, rpoly([[7.205, 1.446, 0.01], [7.215, 1.414, 0.01], [2 * U_MAX - 7.215, 1.414, 0.01], [2 * U_MAX - 7.205, 1.446, 0.01]]), null, { off: 0.0105, bevel: 0.002, skirt: 0.004, mirror: false }); }
   R('trim2', body, [[U_MAX, 0.932], [6.72, 0.932]], { w: 0.014, h: 0.004, off: 0.001 });
   // rail caps and the folding cover
   { const plan = (x, z) => [x, 1.5505, z]; plan.flip = true; const zf = -1.062, edge = []; for (let i = 0; i <= 40; i++) { const u = lerp(GAP + 0.01, U_MAX, i / 40), p = body(u, 1.50), k = Math.abs(p[2]) > 3.02 ? 0.016 : 0.024; edge.push([Math.max(0, p[0] - k * (p[0] > 0.02 ? 1 : 0)), Math.max(p[2] + (Math.abs(p[2]) > 3.02 ? 0.010 : 0), -3.082)]); }
     edge[edge.length - 1][0] = 0;
     P('satinBlk', plan, [[0, zf], [edge[0][0], zf], ...edge], null, { bevel: 0.008, skirt: 0.03, step: 0.06 });
     P('cover', plan, half([[0, -1.10, 0], [0.885, -1.10, 0.02], [0.885, -3.030, 0.03], [0, -3.030, 0]]), null, { off: 0.016, bevel: 0.006, skirt: 0.014, step: 0.08 });
     [-1.58, -2.06, -2.54].forEach(z => R('seam', plan, half([[0, z, 0], [0.880, z, 0]]), { w: 0.010, h: 0.003, off: 0.0155, profile: 'flat', step: 0.2 })); }
   box('dark', [0, 1.115, -1.034], [1.93, 0.87, 0.030], false);

   // ===== Torn-paint livery: ragged patches over the box and the rear door =====
   if (!lin && !o.plain) {
     let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 - 0.5; };
     const jag = (l, amp, st = 0.035) => { const q = subdivide(l, st, false); return q.map((p, i) => { if (!i || i === q.length - 1) return p; const a = q[i - 1], b = q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = rnd() * 2 * amp * (rnd() > 0.28 ? 2 : 1); return [p[0] - (b[1] - a[1]) / L * k, p[1] + (b[0] - a[0]) / L * k]; }); };
     // stroke: a torn sliver along a line, thick in the middle
     const sliver = (a, b, w, amp = 0.35, bend = 0) => { const n = Math.max(6, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.030)), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, up = [], dn = []; for (let i = 0; i <= n; i++) { const t = i / n, m = Math.sin(Math.PI * Math.pow(t, 0.8)) , x = lerp(a[0], b[0], t) + nx * bend * m, y = lerp(a[1], b[1], t) + ny * bend * m, h1 = w * (0.06 + m * (0.5 + rnd() * amp * 2)), h2 = w * (0.06 + m * (0.5 + rnd() * amp * 2)); up.push([x + nx * h1, y + ny * h1]); dn.push([x - nx * h2, y - ny * h2]); } return [...up, ...dn.reverse()]; };
     const G0 = GAP - 0.012, G1 = GAP + 0.012, bot = 0.770, topS = 1.518;
     const LP = (mat, l, lay) => { for (const [map, f, t] of [[body, p => G0 - p[0], 1.460], [bed, p => p[0] - G1, topS]]) { let q = clipL(l, f); q = clipL(q, p => p[1] - bot); q = clipL(q, p => t - p[1]); if (q.length > 3 && Math.abs(area2(q)) > 6e-4) P(mat, map, q, null, { off: 0.0022 + lay * 0.0020, bevel: 0, skirt: 0, step: 0.03 }); } };
     const outR = arch(5.200, 0.600, 0.600, 1.165).filter(p => p[1] > bot + 0.002);   // tucked under the flare
     LP('decalBlk', [...jag([[4.180, 1.300], [3.960, 1.150], [3.760, 1.010], [3.560, 0.900], [3.300, 0.800], [3.180, bot]], 0.026), [4.600, bot], ...outR, ...jag([[5.800, 0.930], [5.880, 1.080], [5.900, 1.220], [6.020, 1.340], [5.960, 1.440], [5.800, 1.520]], 0.030), [4.900, 1.520], ...jag([[4.900, 1.520], [4.660, 1.470], [4.420, 1.380], [4.180, 1.300]], 0.020).slice(1, -1)], 0);
     // loose flakes ahead of the edge
     [[3.42, 0.93, 0.05], [3.20, 0.86, 0.045], [3.06, 0.80, 0.05], [2.96, 0.785, 0.03], [3.72, 1.09, 0.04], [4.02, 1.27, 0.035], [5.98, 1.18, 0.05], [5.92, 0.99, 0.04]].forEach(([u, y, r]) => LP('decalBlk', sliver([u - r, y + r * 0.55], [u + r, y - r * 0.5], r * 0.8, 0.5), 0));
     // red showing through
     [[[4.46, 1.14], [4.02, 0.92], 0.075], [[4.60, 1.28], [4.22, 1.06], 0.050], [[4.40, 0.96], [3.86, 0.80], 0.070], [[4.62, 1.02], [4.30, 0.86], 0.060], [[5.02, 1.42], [4.70, 1.22], 0.045], [[4.62, 0.88], [4.36, 0.79], 0.045], [[4.12, 1.06], [3.84, 0.92], 0.035], [[5.62, 1.45], [5.40, 1.30], 0.035], [[4.26, 1.20], [4.05, 1.07], 0.030]].forEach(([a, b, w]) => LP('paint', sliver(a, b, w, 0.42, 0.012), 1));
     // white streaks running down and forward
     LP('decalWht', sliver([4.60, 1.330], [3.62, 0.800], 0.085, 0.30, 0.030), 2); LP('decalWht', sliver([5.32, 1.510], [4.52, 1.330], 0.105, 0.34, 0.016), 2);
     [[[5.60, 1.50], [5.32, 1.30], 0.050], [[5.30, 1.36], [5.06, 1.24], 0.032], [[4.10, 0.96], [3.78, 0.785], 0.030], [[4.86, 1.32], [4.56, 1.20], 0.032], [[5.06, 1.48], [4.76, 1.42], 0.035], [[3.90, 1.02], [3.70, 0.92], 0.018], [[4.50, 1.06], [4.28, 0.94], 0.022]].forEach(([a, b, w]) => LP('decalWht', sliver(a, b, w, 0.45, 0.010), 2));
     [[[4.36, 1.20], [3.96, 0.98], 0.016], [[4.98, 1.440], [4.70, 1.375], 0.016]].forEach(([a, b, w]) => LP('decalBlk', sliver(a, b, w, 0.5), 3));
   }

   // ===== Flares =====
   const fOff = [0.040, 0.058, 0.080][o.fl || 0], fBev = o.fl === 2 ? 0.006 : 0.016, FL = o.fl === 2 ? 'steel' : 'flare';
   { const fo = A_FO.filter(p => p[1] > 0.565), fi = A_F.filter(p => p[1] > 0.565), fr = fo.filter(p => p[0] > 1.53 || p[1] > 0.848), fri = fi.filter(p => p[0] > 1.53 || p[1] > 0.848);
     P(FL, body, [...fr, [2.190, 0.560], [2.095, 0.560], ...fri.slice().reverse()], null, { off: fOff, bevel: fBev, skirt: fOff + 0.01 });
     const ro = A_RO.filter(p => p[1] > 0.565), ri = A_R.filter(p => p[1] > 0.565);
     P(FL, body, [...ro, [5.840, 0.560], [5.745, 0.560], ...ri.slice().reverse(), [4.655, 0.560], [4.560, 0.560]], null, { off: fOff, bevel: fBev, skirt: fOff + 0.01 });
     P('reflector', body, rpoly([[5.752, 0.950, 0.004], [5.790, 0.950, 0.004], [5.782, 0.982, 0.004], [5.745, 0.982, 0.004]]), null, { off: fOff + 0.0015, bevel: 0.002, skirt: 0.003 }); }

   // ===== Greenhouse =====
   { const s2a = (s) => S_MAX - s;
     const W = (t) => wsW(t) + 0.012, pil = []; for (let i = 0; i <= 14; i++) { const t = i / 14, g = screen(W(t), t); pil.push([s2a(yToS(Math.max(1.452, g[1] + drop(g[2]) * smooth(1.55, 1.98, g[1])))), g[2] + 0.006]); }
     const head = []; for (let i = 0; i <= 10; i++) { const x = lerp(0.660, 0, i / 10); head.push([x, screen(x, 1)[2] - 0.006]); }
     const zb = (s) => lerp(-1.018, -0.982, smooth(0.1, 0.6, s)), backE = [[0, zb(1)]]; for (let i = 1; i <= 16; i++) backE.push([s2a(lerp(S_MAX, 0.052, i / 16)), zb(lerp(S_MAX, 0.052, i / 16))]);
     const base = [[s2a(0.050), 0.0], [s2a(0.046), 0.80], [s2a(0.040), 1.05], [s2a(0.030), 1.180]];
     const Z = (z, s, r) => [s2a(s), z, r];
     const dlo = rpoly([Z(1.150, 0.094, 0.03), Z(0.600, 0.545, 0.10), Z(0.400, 0.588, 0.2), Z(-0.200, 0.604, 0.3), Z(-0.800, 0.604, 0.08), Z(-0.905, 0.520, 0.12), Z(-0.900, 0.250, 0.2), Z(-0.780, 0.094, 0.06)]);

     P('black', cabA, [...head.slice().reverse(), ...pil.slice().reverse().slice(1), ...base.slice().reverse(), ...backE.slice().reverse()], [dlo], { bevel: (p) => p[0] < 1e-6 ? 0 : 0.006, skirt: (p) => p[0] < 1e-6 ? 0 : 0.022, step: 0.017 });
     const panes = [rpoly([Z(1.050, 0.114, 0.02), Z(0.570, 0.512, 0.06), Z(0.390, 0.560, 0.12), Z(0.100, 0.572, 0.012), Z(0.140, 0.116, 0.012)]), rpoly([Z(0.020, 0.116, 0.012), Z(-0.020, 0.574, 0.012), Z(-0.760, 0.576, 0.07), Z(-0.865, 0.500, 0.10), Z(-0.858, 0.260, 0.2), Z(-0.755, 0.118, 0.05)])];
     P('gloss', cabA, inset(dlo, 0.004), panes, { off: -0.008, bevel: 0.002, skirt: 0.008, step: 0.016 });
     panes.forEach(p => P('glass', cabA, inset(p, -0.004), null, { off: -0.013, bevel: 0, skirt: 0, step: 0.024 }));
     R('satinBlk', cabA, inset(dlo, 0.005), { w: 0.014, h: 0.007, off: -0.003, closed: true });
     line(cabA, [Z(0.045, 0.05), Z(0.058, 0.09)].map(p => p.slice(0, 2))); line(cabA, [Z(0.088, 0.09), Z(0.040, 0.575)].map(p => p.slice(0, 2)), false, 0.005, -0.006);
     line(cabA, curve([Z(1.16, 0.050), Z(0.66, 0.556), Z(0.42, 0.622), Z(-0.20, 0.636), Z(-0.84, 0.632), Z(-0.945, 0.520), Z(-0.935, 0.250), Z(-0.860, 0.054)].map(p => p.slice(0, 2)), 8), false, 0.004);
     // pressed ribs along the roof
     [0.13, 0.33, 0.53].forEach(x => R('black', cabA, [[x, 0.40], [x, -0.86]], { w: 0.030, h: 0.007, off: -0.001, step: 0.05 }));
     line(cabA, [[0.655, 0.56], [0.655, -0.95]], false, 0.010);
     // shark fin
     const fin = (a, h) => { const an = -a * Math.PI * 2, y0 = cab(-0.60, S_MAX)[1] - 0.006, zf = lerp(-0.530, -0.690, Math.pow(h, 0.55)), zbk = lerp(-0.735, -0.722, h), w = lerp(0.050, 0.008, Math.pow(h, 0.5)), c = Math.cos(an), s = Math.sin(an); return [w * s * (0.55 - 0.45 * c), lerp(y0, 2.096, h), lerp(zbk, zf, 0.5 + 0.5 * c)]; };
     fin.flip = true; sheet(bk('gloss'), fin, 20, 8, { mirror: false, v1: 0.995 }); }

   // windscreen, cowl, wipers
   { const xe = (t) => wsW(t) + 0.004, H = (f, t0, t1, k = 10) => { const l = [[0, t0]]; for (let i = 0; i <= k; i++) { const t = lerp(t0, t1, i / k); l.push([f(t), t]); } l.push([0, t1]); return l; };
     const iq = H((t) => wsW(t) - 0.045, 0.085, 0.930), innerR = half(iq.map((p, i) => [p[0], p[1], i === 1 || i === iq.length - 2 ? 0.03 : 0]));
     P('gloss', screen, [...H(xe, -0.03, 1.0), ...innerR.slice().reverse()], null, { off: 0.001, bevel: 0.002, skirt: 0.006, step: 0.035 });
     P('glassF', screen, innerR, null, { bevel: 0, skirt: 0, step: 0.06 });
     const cowl = (x, v) => { const s0 = screen(x, 0.01), zc = cowlZ(x); return [x, lerp(s0[1] - 0.004, hood(x, zc) - 0.020, v), lerp(s0[2], zc + 0.012, v)]; };
     cowl.flip = true; P('trim', cowl, rpoly([[0, 0, 0], [0.90, 0, 0], [0.90, 1, 0], [0, 1, 0]]), null, { bevel: 0, skirt: 0, step: 0.07 });
     P('dark', screen, rpoly([[0, 0.96, 0], [0.12, 0.96, 0.02], [0.09, 0.83, 0.03], [0, 0.83, 0]]), null, { off: -0.02, bevel: 0.01, skirt: 0.05, step: 0.05 }); }
   // filler between the wing, the cowl and the foot of the pillar
   { const lo = [shut[shut.length - 1], ...foot].map(q => { const p = wing(...q); return [p[0] - 0.004, p[1] - 0.006, p[2] + 0.010]; }), hi = [[0.76, 1.492, 1.190], [0.82, 1.488, 1.165], [0.880, 1.484, 1.140], [0.925, 1.478, 1.110], [0.955, 1.470, 1.070], [0.975, 1.462, 1.030]];
     const m = (a, b) => { const f = clamp01(a) * 5, i = Math.min(4, Math.floor(f)), t = f - i; return [0, 1, 2].map(k => lerp(lerp(lo[i][k], lo[i + 1][k], t), lerp(hi[i][k], hi[i + 1][k], t), b)); }; sheet(bk('satinBlk'), m, 10, 2); }
   // back window with its sliding pane, high brake lamp
   back.flip = true;
   P('gloss', back, half([[0, -0.03, 0], [0.990, -0.03, 0], [0.952, 0.10, 0.03], [0.918, 0.20, 0.03], [0.878, 0.43, 0], [0.803, 0.86, 0.03], [0.772, 0.96, 0.03], [0.695, 1.030, 0.03], [0.450, 1.045, 0], [0, 1.060, 0]]), null, { bevel: 0.004, skirt: 0.02, step: 0.05 });
   P('glassR', back, half([[0, 0.07, 0], [bgW(0.07) - 0.02, 0.07, 0.04], [bgW(0.90) - 0.03, 0.90, 0.05], [0, 0.90, 0]]), null, { off: 0.003, bevel: 0.002, skirt: 0.004, step: 0.07 });
   R('seam', back, [[0.215, 0.07], [0.200, 0.90]], { w: 0.009, h: 0.003, off: 0.0035, profile: 'flat' });
   SB('trim', [0, 1.945, -1.000], [0.205, 0.024, 0.030], { e: 0.4, mirror: false }); SB('tail', [0, 1.945, -1.022], [0.130, 0.012, 0.012], { e: 0.3, mirror: false });

   // ===== Tail lamps =====
   { const surR = rpoly([[GATE - 0.012, 1.462, 0.004], [6.262, 1.452, 0.05], [6.165, 1.385, 0.05], [6.112, 1.240, 0.10], [6.100, 1.090, 0.03], [6.160, 1.052, 0.02], [GATE - 0.012, 1.058, 0.004]]), lens = rpoly([[GATE - 0.016, 1.452, 0.004], [6.300, 1.446, 0.05], [6.222, 1.388, 0.05], [6.182, 1.260, 0.10], [6.176, 1.110, 0.04], [6.235, 1.066, 0.03], [GATE - 0.016, 1.068, 0.004]]);
     P('gloss', body, surR, null, { off: 0.002, bevel: 0.004, skirt: 0.01 });
     [1.12, 1.17, 1.22, 1.27, 1.32].forEach((y, i) => R('trim2', body, [[6.114 + i * 0.006, y], [6.166 + i * 0.006, y + 0.006]], { w: 0.018, h: 0.007, off: 0.0025, profile: 'ridge' }));
     P('tail', body, lens, null, { off: 0.008, bevel: 0.008, skirt: 0.01 });
     R('tailBar', body, half([[GATE - 0.022, 1.426, 0], [6.318, 1.420, 0.06], [6.248, 1.366, 0.06], [6.214, 1.250, 0.10], [6.208, 1.120, 0.05], [6.262, 1.092, 0.04], [GATE - 0.022, 1.094, 0]]), { w: 0.024, h: 0.006, off: 0.008 });
     [[1.290, 1.392], [1.124, 1.226]].forEach(([a, b]) => { P('tailDk', body, rpoly([[GATE - 0.036, b, 0.012], [6.330 - (b > 1.3 ? 0 : 0.020), b - 0.004, 0.04], [6.282 - (b > 1.3 ? 0 : 0.012), a + 0.002, 0.03], [GATE - 0.036, a, 0.012]]), null, { off: 0.0105, bevel: 0.003, skirt: 0.004, step: 0.018 }); P('tail', body, rpoly([[GATE - 0.046, b - 0.012, 0.010], [6.350 - (b > 1.3 ? 0 : 0.020), b - 0.016, 0.03], [6.312 - (b > 1.3 ? 0 : 0.012), a + 0.014, 0.02], [GATE - 0.046, a + 0.012, 0.010]]), null, { off: 0.0145, bevel: 0.003, skirt: 0.004, step: 0.018 }); });
     R('smokeLt', body, [[GATE - 0.036, 1.258], [6.262, 1.257]], { w: 0.018, h: 0.004, off: 0.010 }); }

   // ===== Door mirrors: big towing housings =====
   SB('mcap', [1.190, 1.566, 0.828], [0.128, 0.094, 0.092], { e: 0.42, shape: (x, y, z) => [x, y * (1 - 0.10 * (x / 0.128)), z - 0.35 * x] });
   SB('gloss', [0.998, 1.500, 0.905], [0.100, 0.036, 0.056], { e: 0.5, shape: (x, y, z) => [x, y + x * 0.22, z - 0.20 * x] });
   P('satinBlk', (a, b) => [1.190 - a, 1.560 + b, 0.734 + 0.35 * a], rpoly([[-0.114, -0.074, 0.03], [0.112, -0.080, 0.03], [0.112, 0.080, 0.03], [-0.114, 0.070, 0.03]]), null, { bevel: 0.005, skirt: 0.03, step: 0.05 });
   P('mirror', (a, b) => [1.190 - a, 1.560 + b, 0.732 + 0.35 * a], rpoly([[-0.106, -0.062, 0.025], [0.100, -0.068, 0.025], [0.100, 0.068, 0.025], [-0.106, 0.058, 0.025]]), null, { bevel: 0.002, skirt: 0, step: 0.05 });
   SB('smokeLt', [1.234, 1.500, 0.888], [0.072, 0.014, 0.016], { e: 0.4, shape: (x, y, z) => [x, y, z - 0.42 * x] });

   // ===== Steps under the doors =====
   SB('S|satinBlk', [1.040, 0.500, 0.020], [0.068, 0.030, 1.130], { e: 0.22 });
   R('S|trim2', (a, b) => [1.040 + b, 0.531, a], [[-1.04, 0], [1.04, 0]], { w: 0.090, h: 0.003, step: 0.3 });
   [0.80, 0.02, -0.80].forEach(z => box('S|dark', [0.940, 0.530, z], [0.18, 0.030, 0.060], true));
   P('trim2', (a, b) => { const p = body(a, 0.565); return [p[0] - 0.02 - (0.565 - b) * 0.9, b, p[2]]; }, [[2.120, 0.565], [4.640, 0.565], [4.640, 0.440], [2.120, 0.440]], null, { bevel: 0, skirt: 0, step: 0.1 });

   // ===== Front bumper =====
   const FB = 'F|flare', cor = [[1.352, 0.848, 0.012], [1.330, 0.752, 0.03], [1.205, 0.620, 0.05], [1.085, 0.525, 0.05], [0.985, 0.492, 0.05], [0.805, 0.415, 0.04]];
   const fog = rpoly([[1.120, 0.742, 0.020], [0.826, 0.738, 0.015], [0.815, 0.706, 0.02], [0.872, 0.640, 0.03], [1.050, 0.652, 0.04]]);
   const slot = [[0, 0.742, 0], [0.612, 0.734, 0.02], [0.676, 0.690, 0.015], [0.670, 0.656, 0.015], [0.480, 0.652, 0.03], [0.405, 0.624, 0.03], [0, 0.630, 0]];
   const hook = rpoly([[0.494, 0.558, 0.028], [0.528, 0.600, 0.03], [0.690, 0.596, 0.03], [0.724, 0.544, 0.03], [0.690, 0.494, 0.03], [0.522, 0.492, 0.03]]);
   P(FB, bmp, [...half([[0, 0.846, 0], ...cor, [0.380, 0.456, 0], [0.352, 0.500, 0.04], [0.300, 0.556, 0.05], [0, 0.566, 0]]), ...half(slot).slice().reverse()], [fog, hook], { bevel: 0.006, skirt: 0.040 });
   P('F|gloss', bmp, half([[0, 0.568, 0], [0.302, 0.558, 0.05], [0.356, 0.500, 0.04], [0.384, 0.454, 0], [0.800, 0.412, 0], [0.720, 0.375, 0.03], [0, 0.385, 0]]), null, { off: -0.012, bevel: 0.004, skirt: 0.03 });
   P('F|dark', bmp, half([[0, 0.750, 0], [0.70, 0.742, 0], [0.70, 0.470, 0], [0, 0.470, 0]]), null, { off: -0.050, bevel: 0, skirt: 0, step: 0.06 });
   comb('F|meshBlk', bmp, [[-0.01, 0.744], [0.612, 0.736], [0.678, 0.690], [0.670, 0.654], [0.480, 0.650], [0.405, 0.622], [-0.01, 0.628]], 0.066, 0.032, 0.688, { w: 0.0052, h: 0.010, off: -0.034, profile: 'bar' });
   R('F|gloss', bmp, half(slot), { w: 0.008, h: 0.006, off: 0.000 });
   P('F|silverDk', bmp, half([[0, 0.722, 0], [0.074, 0.722, 0.008], [0.066, 0.640, 0.008], [0, 0.640, 0]]), null, { off: -0.010, bevel: 0.004, skirt: 0.03 });
   P('F|dark', bmp, inset(fog, -0.02), null, { off: -0.050, bevel: 0, skirt: 0, step: 0.05 }); R('F|gloss', bmp, fog, { w: 0.008, h: 0.006, closed: true, off: -0.002 });
   P('F|lens', bmp, rpoly([[1.075, 0.726, 0.012], [0.905, 0.724, 0.012], [0.895, 0.676, 0.014], [1.040, 0.672, 0.014]]), null, { off: -0.030, bevel: 0.006, skirt: 0.02, step: 0.018 });
   P('F|fog', bmp, rpoly([[1.050, 0.716, 0.008], [0.920, 0.714, 0.008], [0.914, 0.688, 0.008], [1.030, 0.684, 0.008]]), null, { off: -0.022, bevel: 0.003, skirt: 0.006, step: 0.018 });
   P('F|dark', bmp, inset(hook, -0.02), null, { off: -0.060, bevel: 0, skirt: 0, step: 0.05 });
   { const f = frame(bmp, 0.606, 0.545); SB('F|hookRed', V.mad(f.p, f.n, -0.012), [0.078, 0.018, 0.034], { e: 0.6, shape: (x, y, z) => [x, y, z - 0.30 * x] }); }
   [0.30].forEach(u => { const f = frame(bmp, u, 0.690); geo('F|gloss', new THREE.SphereGeometry(0.016, 14, 8), new THREE.Matrix4().setPosition(...V.mad(f.p, f.n, -0.020)), true); });
   { const m = (x, z) => [x, 0.836, z]; m.flip = true; const e = []; for (let i = 0; i <= 14; i++) { const p = PB(i / 14 * 1.34); e.push([p[0] - 0.05 * p[2], p[1] - 0.05 * p[3]]); } P('F|satinBlk', m, [[0, 2.30], ...e.slice(), [0.86, 2.08]], null, { bevel: 0, skirt: 0, step: 0.06 }); }
   P('F|satinBlk', bmp, half([[0, 0.852, 0], [1.346, 0.852, 0.004], [1.346, 0.838, 0.004], [0, 0.838, 0]]), null, { off: -0.030, bevel: 0, skirt: 0 });

   // ===== Rear bumper, plate, tow gear =====
   const RB = 'R|flare';
   P(RB, rbmp, half([[0, 0.722, 0], [0.400, 0.722, 0.03], [0.446, 0.866, 0.02], [1.380, 0.872, 0.015], [1.392, 0.640, 0.04], [1.330, 0.530, 0.06], [1.150, 0.500, 0.06], [0.560, 0.505, 0.06], [0.420, 0.580, 0.05], [0, 0.590, 0]]), null, { bevel: 0.010, skirt: 0.05 });
   { const top = (y) => { const m = (x, z) => [x, y, z]; m.flip = true; return m; };
     const pr = (u) => PR(u), a = PR.ofX(0.44), eg = []; for (let i = 0; i <= 14; i++) { const p = pr(lerp(a, 1.30, i / 14)); eg.push([p[0] - 0.028 * Math.abs(p[2]), p[1] + 0.028 * Math.abs(p[3])]); }
     P('R|flare', top(0.866), [[0.440, -2.980], ...eg, [0.98, -2.98]], null, { bevel: 0, skirt: 0, step: 0.05 });
     for (let i = 0; i < 3; i++) R('R|trim2', top(0.866), [[0.490, -3.055 - i * 0.028], [0.900 - i * 0.03, -3.035 - i * 0.024]], { w: 0.016, h: 0.004 });
     P('R|trim2', top(0.722), [[0, -3.02], [0.42, -3.02], [0.42, -3.162], [0, -3.166]], null, { bevel: 0, skirt: 0, step: 0.06 });
     P('R|satinBlk', (a, b) => [-a, b, -3.075], half([[0, 0.722, 0], [0.450, 0.722, 0], [0.450, 0.905, 0], [0, 0.905, 0]]), null, { bevel: 0, skirt: 0, step: 0.08 });
     box('R|flare', [0.436, 0.795, -3.110], [0.020, 0.145, 0.10], true); }
   P('plate', (a, b) => [-a, b, -3.090], half([[0, 0.752, 0], [0.155, 0.752, 0.008], [0.155, 0.898, 0.008], [0, 0.898, 0]]), null, { bevel: 0.004, skirt: 0.012, step: 0.06 });
   geo('R|dark', new THREE.CylinderGeometry(0.036, 0.036, 0.02, 20), at([-0.250, 0.830, -3.088], Math.PI / 2), false);
   box('dark', [0, 0.520, -2.980], [0.075, 0.075, 0.36], false); box('dark', [0, 0.60, -2.86], [0.90, 0.10, 0.10], false);
   { const tor = new THREE.TorusGeometry(0.062, 0.013, 8, 18, Math.PI); tor.rotateX(Math.PI / 2); geo('R|hookRed', tor.clone().rotateY(Math.PI), at([0.450, 0.545, -3.120]), true); }
   // twin tail pipes
   { const g = new THREE.LatheGeometry([[0.052, -0.02], [0.056, 0.10], [0.060, 0.30], [0.066, 0.302], [0.068, 0.29], [0.064, 0.05], [0.040, -0.05]].map(p => new THREE.Vector2(p[0], p[1])), 26); g.rotateX(-Math.PI / 2); flipG(g); geo('pipe', g, at([0.640, 0.480, -2.880], -0.06), true);
     geo('dark', new THREE.CylinderGeometry(0.056, 0.056, 0.004, 22), at([0.640, 0.485, -3.00], Math.PI / 2), true); geo('dark', new THREE.CylinderGeometry(0.036, 0.036, 0.90, 14), at([0.640, 0.500, -2.44], Math.PI / 2), true); }

   // ===== Underside =====
   P('well', (x, v) => { const z = cowlZ(x) + 0.012; return [x, lerp(1.0, hood(x, z) - 0.010, v), z]; }, rpoly([[0, 0, 0], [0.80, 0, 0], [0.80, 1, 0], [0, 1, 0]]), null, { bevel: 0, skirt: 0, step: 0.08 });   // bulkhead under the edge of the bonnet
   box('dark', [0, 0.62, 1.74], [0.94, 0.38, 1.30], false); box('dark', [0, 0.60, 0], [1.76, 0.07, 2.30], false); box('dark', [0, 0.86, -2.10], [1.04, 0.20, 1.86], false);
   box('dark', [0.46, 0.500, 0.02], [0.085, 0.15, 4.36], true); box('dark', [0.535, 0.560, -2.50], [0.060, 0.12, 0.80], true);
   [[AXLE_F, 0.500, o.fb === 1 || o.fb === 2], [AXLE_R, 0.520, 0]].forEach(([z, y, cut]) => { const c = new THREE.CylinderGeometry(0.555, 0.555, 0.44, 30, 1, true, cut ? Math.PI * 0.10 : -Math.PI * 0.08, Math.PI * (cut ? 0.98 : 1.16)); c.rotateZ(Math.PI / 2); geo('well', c, new THREE.Matrix4().setPosition(0.800, y, z), true); box('well', [0.585, cut ? 0.86 : 0.74, cut ? z - 0.08 : z], [0.03, cut ? 0.48 : 0.72, cut ? 0.98 : 1.14], true); });
   return B;
 }

 // ---------- 18-inch wheel: six split spokes behind a bolted bead ring ----------
 function buildWheel(Q, mud = 0) {
   // wide: the big mud tyre of the straight-on photograph, about a metre high and 0.40 wide; the rim grows with it
   const wide = mud > 0.03, B = {}, bk = (k) => B[k] || (B[k] = new Bucket()), r = 0.4445 + mud, seg = Math.round(84 / Math.sqrt(Q));
   const lathe = (mat, pts, s = seg) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s); g.rotateZ(-Math.PI / 2); g.computeVertexNormals(); bk(mat).addGeometry(g); };
   const blk = (w, h, l, x, a, sk, tilt, dr = 0) => { const g = new THREE.BoxGeometry(w, h, l); g.rotateY(sk); g.rotateZ(tilt); g.translate(x, r - h / 2 - Math.abs(Math.sin(tilt)) * 0.012 - dr, 0); g.rotateX(a); bk('rubber').addGeometry(g); };
   if (wide) {
     const side = [[0.262, 0.128], [0.280, 0.160], [0.312, 0.186], [0.360, 0.198], [0.405, 0.198], [r - 0.058, 0.192], [r - 0.034, 0.178]], tread = [[r - 0.022, 0.160], [r - 0.016, 0.110], [r - 0.014, 0.050]];
     const prof = [...side, ...tread]; lathe('groove', [...prof.map(p => [p[0], -p[1]]), ...prof.slice().reverse()]);
     lathe('rubber', side.slice(1, 6).reverse().map(p => [p[0] + 0.0004, p[1] + 0.0015])); lathe('rubber', side.slice(1, 6).map(p => [p[0] + 0.0004, -p[1] - 0.0015]));
     // two interlocking rows of slanted bars, a row of hooks, long lugs folding over the shoulder
     const n = 27, d = Math.PI / n;
     for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; [-1, 1].forEach(s => { const o = s > 0 ? d : 0;
       blk(0.080, 0.018, 0.056, s * 0.036, a + o, s * 0.62, 0); blk(0.034, 0.018, 0.052, s * 0.082, a + o + d * 0.62, -s * 0.30, -s * 0.03);
       blk(0.060, 0.020, 0.066, s * 0.114, a + o + d * 1.45, -s * 0.42, -s * 0.07, 0.002); blk(0.046, 0.024, i & 1 ? 0.090 : 0.076, s * 0.166, a + o + d * 0.9, 0, -s * 0.30, 0.004); blk(0.012, 0.046, i & 1 ? 0.074 : 0.060, s * 0.191, a + o + d * 0.9, 0, -s * 0.10, 0.022); }); }
   } else {
     const hw = 0.158, side = [[0.246, 0.112], [0.262, 0.138], [0.290, 0.154], [0.330, hw], [0.360, hw - 0.002], [0.392 + mud * 0.6, 0.152 + mud * 0.6], [0.418 + mud * 0.7, 0.140 + mud * 0.7]], tread = [[0.430 + mud * 0.7, 0.128 + mud * 0.7], [0.4335 + mud * 0.7, 0.090], [0.4345 + mud * 0.7, 0.040]];
     const prof = [...side, ...tread]; lathe('rubber', [...prof.map(p => [p[0], -p[1]]), ...prof.slice().reverse()]);
     const n = Q > 1.5 ? 26 : 36;
     for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, d = Math.PI / n; [-1, 1].forEach(s => { blk(0.052, 0.016, 0.066, s * 0.034, a + (s > 0 ? d : 0), s * 0.45, 0); blk(0.046, 0.018, 0.070, s * 0.089, a + (s > 0 ? 0 : d), -s * 0.25, -s * 0.05); blk(0.044, 0.020, 0.058, s * 0.133, a + (i & 1 ? 0.01 : -0.01) + (s > 0 ? d : 0), 0, -s * 0.40); }); }
   }
   // bead ring with its bolts
   lathe('ring', [[0.256, 0.122], [0.254, 0.138], [0.244, 0.146], [0.222, 0.146], [0.208, 0.136], [0.203, 0.122]]);
   for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, g = new THREE.CylinderGeometry(0.0062, 0.0062, 0.012, 6); g.rotateZ(-Math.PI / 2); g.translate(0.149, Math.cos(a) * 0.233, Math.sin(a) * 0.233); bk('bolt').addGeometry(g); }
   lathe('alloyDk', [[0.208, 0.128], [0.204, 0.09], [0.200, 0.0], [0.196, -0.11]]); lathe('dark', [[0.20, -0.10], [0.14, -0.03], [0.02, -0.03]]);
   lathe('disc', [[0.178, -0.012], [0.178, -0.002], [0.176, 0.004], [0.070, 0.004]]); { const c = new THREE.BoxGeometry(0.05, 0.16, 0.07); c.translate(0.004, 0, -0.150); bk('caliper').addGeometry(c); }
   // spokes: each leaves the hub as one and splits into two
   const beam = (p0, p1, w0, w1, x0, x1, dp) => { const dir = [p1[0] - p0[0], p1[1] - p0[1]], L = Math.hypot(...dir), nn = [-dir[1] / L, dir[0] / L], pos = [], idx = [], K = 5; for (let i = 0; i <= K; i++) { const t = i / K, c = [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t)], w = lerp(w0, w1, t), x = lerp(x0, x1, Math.pow(t, 0.7)); [[-1, -dp], [-1, -0.008], [-0.62, 0], [0.62, 0], [1, -0.008], [1, -dp]].forEach(([k, dx]) => pos.push([x + dx, c[0] + nn[0] * w * k, c[1] + nn[1] * w * k])); }
     for (let i = 0; i < K; i++) for (let k = 0; k < 5; k++) { const a = i * 6 + k; idx.push(a, a + 1, a + 7, a, a + 7, a + 6); }
     const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); g.setIndex(idx); const f = g.toNonIndexed(); f.computeVertexNormals(); let sx = 0; const N = f.attributes.normal; for (let i = 0; i < N.count; i++) sx += N.getX(i); if (sx < 0) { const P = f.attributes.position.array; for (let i = 0; i < P.length; i += 9) for (let k = 0; k < 3; k++) { const t = P[i + 3 + k]; P[i + 3 + k] = P[i + 6 + k]; P[i + 6 + k] = t; } f.computeVertexNormals(); } bk('alloy').addGeometry(f); };
   const pt = (rr, a) => [Math.cos(a) * rr, Math.sin(a) * rr];
   for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.26; [-1, 1].forEach(s => { beam(pt(0.050, a + s * 0.16), pt(0.112, a + s * 0.165), 0.0125, 0.0115, 0.070, 0.098, 0.040); beam(pt(0.108, a + s * 0.165), pt(0.206, a + s * 0.105), 0.0100, 0.0095, 0.098, 0.124, 0.036); beam(pt(0.108, a + s * 0.165), pt(0.206, a + s * 0.395), 0.0100, 0.0105, 0.098, 0.124, 0.036); }); }
   lathe('alloy', [[0.080, 0.020], [0.078, 0.060], [0.066, 0.068], [0.040, 0.074], [0.036, 0.088], [0.030, 0.092], [0.0, 0.092]], 36);
   for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, g = new THREE.CylinderGeometry(0.0095, 0.0105, 0.026, 6); g.rotateZ(-Math.PI / 2); g.translate(0.078, Math.cos(a) * 0.056, Math.sin(a) * 0.056); bk('chrome').addGeometry(g); }
   if (wide) for (const key in B) if (key !== 'rubber' && key !== 'groove') { const p = B[key].p; for (let q = 0; q < p.length; q += 3) { p[q] += p[q] > 0 ? 0.030 : 0; p[q + 1] *= 1.08; p[q + 2] *= 1.08; } }
   return B;
 }

 // ---------- Steel and lamps bolted to the pickup, after the photographs ----------
 function buildKit(Q, o) {
   LIN = 0; RIM = Q > 1.5 ? 2 : 3;
   const B = {}, bk = (k) => B[k] || (B[k] = new Bucket());
   const P = (mat, map, outer, holes, q = {}) => panel(bk(mat), map, outer, holes, Object.assign({}, q, { step: (q.step || 0.05) * Q }));
   const R = (mat, map, path, q) => ribbon(bk(mat), map, path, Object.assign({}, q, { step: (q.step || 0.06) * Q }));
   const at = (c, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
   const geo = (mat, g, m, mirror) => bk(mat).addGeometry(g, m, mirror);
   const box = (mat, c, s, mirror, rx = 0, ry = 0, rz = 0) => geo(mat, new THREE.BoxGeometry(s[0], s[1], s[2]), at(c, rx, ry, rz), mirror);
   const cyl = (mat, r0, r1, l, m, mirror, n = 20) => geo(mat, new THREE.CylinderGeometry(r0, r1, l, n), m, mirror);
   const half = (l) => rpoly(l, false);
   // flat facets between two rails, turned away from a point inside
   const fold = (mat, a, b, c, mirror = true) => { for (let i = 0; i < a.length - 1; i++) { let q = [a[i], a[i + 1], b[i + 1], b[i]], n = V.cross(V.sub(q[1], q[0]), V.sub(q[3], q[0])); if (Math.hypot(...n) < 1e-9) n = V.cross(V.sub(q[2], q[1]), V.sub(q[3], q[1])); n = V.unit(n); const g = [0, 1, 2].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4 - c[k]); let ix = [0, 1, 2, 0, 2, 3]; if (V.dot(n, g) < 0) { n = n.map(v => -v); ix = [0, 2, 1, 0, 3, 2]; } bk(mat).add(q, [n, n, n, n], ix, mirror); } };
   const tube = (mat, pts, r, mirror, bend = 0.09) => { const v = pts.map(p => new THREE.Vector3(...p)), path = new THREE.CurvePath(); let a = v[0]; for (let i = 1; i < v.length - 1; i++) { const d0 = v[i].clone().sub(v[i - 1]), d1 = v[i + 1].clone().sub(v[i]), k = Math.min(bend, d0.length() * 0.45, d1.length() * 0.45), p = v[i].clone().addScaledVector(d0.normalize(), -k), q = v[i].clone().addScaledVector(d1.normalize(), k); path.add(new THREE.LineCurve3(a, p)); path.add(new THREE.QuadraticBezierCurve3(p, v[i], q)); a = q; } path.add(new THREE.LineCurve3(a, v[v.length - 1])); geo(mat, new THREE.TubeGeometry(path, Math.max(4, Math.round(path.getLength() / 0.035 / Math.sqrt(Q))), r, Math.max(8, Math.round(14 / Math.sqrt(Q)))), null, mirror); };
   const bolt = (c, rx, ry, mirror = true, r = 0.010) => { const m = at(c, rx, ry).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); cyl('bolt', r, r, 0.010, m, mirror, 6); };
   // round driving lamp: finned can, bezel, honeycomb of cells behind a glowing ring
   const lamp = (c, r, ry = 0, mirror = false, rx = 0) => { const m = (d) => at(c, rx, ry).multiply(new THREE.Matrix4().makeTranslation(0, 0, d)), rot = new THREE.Matrix4().makeRotationX(Math.PI / 2);
     cyl('trim2', r, r * 0.62, r * 0.95, m(-r * 0.50).multiply(rot), mirror, 24); geo('gloss', new THREE.TorusGeometry(r * 0.97, r * 0.075, 8, 28), m(0), mirror); geo('lampDim', new THREE.CircleGeometry(r * 0.93, 26), m(0.001), mirror); geo('lampLit', new THREE.TorusGeometry(r * 0.80, r * 0.060, 6, 28), m(0.003), mirror); box9('lampLit', [r * 1.42, r * 0.085, 0.004], m(0.006), mirror);
     for (const [n, d] of [[1, 0], [6, 0.34], [10, 0.60]]) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.2832; geo('lampCell', new THREE.TorusGeometry(r * 0.115, r * 0.028, 4, 6), m(0.004).multiply(new THREE.Matrix4().makeTranslation(Math.cos(a) * d * r, Math.sin(a) * d * r, 0)), mirror); } };
   const box9 = (mat, s, m, mirror) => geo(mat, new THREE.BoxGeometry(...s), m, mirror);
   const pw = (t) => (x) => { x = Math.abs(x); for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const a = t[i - 1], b = t[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return t[t.length - 1][1]; };
   const yaw = (zf, x) => Math.atan2(zf(x - 0.02) - zf(x + 0.02), 0.04);

   // ===== Front: folded steel, open lamp bay in the middle, plated wings =====
   if (o.fb === 1 || o.fb === 2) {
     const zf = pw([[0, 2.830], [0.400, 2.830], [0.500, 2.775], [0.800, 2.600], [1.050, 2.310], [1.120, 2.120]]), F = (x, y) => [x, y, zf(x)], S = 'steel';
     const top = [[0, 0.832], [0.400, 0.832], [0.500, 0.858], [0.800, 0.868], [1.050, 0.868], [1.120, 0.862]], bot = [[0, 0.600], [0.400, 0.600], [0.500, 0.612], [0.800, 0.690], [1.050, 0.786], [1.120, 0.800]];
     const bay = rpoly([[-0.352, 0.822, 0.01], [0.352, 0.822, 0.01], [0.378, 0.615, 0.012], [-0.378, 0.615, 0.012]]);
     const T3 = top.map(p => F(...p)), B3 = bot.map(p => F(...p)), mv = (l, y, z, x = 0) => l.map((p, i) => [Math.max(0, p[0] - (i ? x : 0)), p[1] + y, p[2] + z]);
     fold(S, T3, B3, [0, 0.7, 1.2]);
     const T1 = mv(T3, 0.030, -0.045, 0.012), T2 = mv(T3, 0.030, -0.215, 0.05); fold(S, T3, T1, [0, 0.7, 1.2]); fold(S, T1, T2, [0, 0.7, 1.8]);
     const B1 = mv(B3, -0.050, -0.070, 0.012), B2 = mv(B3, -0.040, -0.200, 0.05); fold(S, B3, B1, [0, 0.9, 1.5]); fold(S, B1, B2, [0, 0.9, 2.2]);
     fold(S, [T3[5], T1[5], T2[5]], [B3[5], B1[5], B2[5]], [0, 0.8, 2.0]);
     fold('trim2', T2, mv(T2, -0.30, -0.02), [0, 0.8, 4]);                                      // dark back
     // bay with its louvres
     P('dark', F, bay, null, { off: 0.0025, bevel: 0.001, skirt: 0.002, mirror: false }); R(S, F, bay, { w: 0.014, h: 0.012, off: 0, profile: 'bar', closed: true, mirror: false });
     for (let i = 0; i < 5; i++) { const y = 0.648 + i * 0.036; R('trim', F, [[-0.366 + i * 0.004, y], [0.366 - i * 0.004, y]], { w: 0.014, h: 0.010, off: 0.002, profile: 'ridge', mirror: false }); }
     for (const x of [0.392, 0.386]) bolt([x, x === 0.392 ? 0.610 : 0.818, 2.834], 0, 0);
     if (o.fb === 2) [-0.212, 0, 0.212].forEach(x => { lamp([x, 0.722, 2.872], 0.082); box(S, [x, 0.632, 2.835], [0.050, 0.030, 0.060], false); });
     // wing plates: louvres, a round port, a red cube lamp
     P('trim', F, rpoly([[0.470, 0.835, 0.01], [1.000, 0.846, 0.02], [0.985, 0.790, 0.02], [0.800, 0.716, 0.03], [0.560, 0.650, 0.02], [0.470, 0.650, 0.01]]), null, { off: 0.004, bevel: 0.002, skirt: 0.006, step: 0.06 });
     for (const [x, y] of [[0.488, 0.818], [0.488, 0.668], [0.965, 0.832], [0.790, 0.732], [0.640, 0.692]]) bolt([x, y, zf(x) + 0.008], 0, yaw(zf, x));
     for (let i = 0; i < 4; i++) R('dark', F, [[0.720 + i * 0.012, 0.756 + i * 0.022], [0.862 + i * 0.012, 0.772 + i * 0.022]], { w: 0.011, h: 0.002, off: 0.0055, profile: 'flat' });
     { const p = F(0.935, 0.812), m = at([p[0], p[1], p[2] + 0.006], 0, yaw(zf, 0.935)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); cyl('gloss', 0.017, 0.019, 0.016, m, true, 18); }
     { const x = 0.625, a = yaw(zf, x), m = (dx, dy, d) => at([x, 0.752, zf(x)], 0, a).multiply(new THREE.Matrix4().makeTranslation(dx, dy, d)); box9('trim2', [0.098, 0.098, 0.040], m(0, 0, 0.018), true); for (const i of [-1, 1]) for (const j of [-1, 1]) { box9('cubeRed', [0.038, 0.038, 0.008], m(i * 0.0215, j * 0.0215, 0.038), true); geo('chrome', new THREE.TorusGeometry(0.012, 0.0035, 5, 10), m(i * 0.0215, j * 0.0215, 0.043), true); } }
     { const x = 1.080, a = yaw(zf, x); box9('amber', [0.070, 0.024, 0.008], at([x, 0.834, zf(x) + 0.004], 0, a), true); }
     // skid plate, frame horns, red shackles
     const K0 = [[0, 0.555, 2.765], [0.400, 0.555, 2.765]], K1 = [[0, 0.425, 2.650], [0.372, 0.425, 2.650]], K2 = [[0, 0.385, 2.300], [0.340, 0.385, 2.300]]; fold(S, K0, K1, [0, 0.7, 2.2]); fold(S, K1, K2, [0, 0.7, 2.3]);
     fold(S, [[0.400, 0.555, 2.765], [0.372, 0.425, 2.650], [0.340, 0.385, 2.300]], [[0.470, 0.590, 2.700], [0.440, 0.480, 2.560], [0.390, 0.430, 2.260]], [0.1, 0.8, 2.3]);
     { const sk = (x, t) => [x, lerp(0.545, 0.435, t), lerp(2.756, 2.659, t)]; sk.flip = true; for (let i = 0; i < 4; i++) R('dark', sk, [[0.060 + i * 0.010, 0.20 + i * 0.18], [0.270 - i * 0.022, 0.20 + i * 0.18]], { w: 0.09, h: 0.002, off: 0.001, profile: 'flat' }); for (const x of [0.350, 0.300]) bolt([x, x > 0.32 ? 0.535 : 0.440, x > 0.32 ? 2.754 : 2.668], -0.86, 0); }
     box('trim2', [0.520, 0.540, 2.560], [0.070, 0.090, 0.26], true); { const t = new THREE.TorusGeometry(0.040, 0.014, 8, 16, Math.PI * 1.25); t.rotateZ(-Math.PI * 0.625 - Math.PI / 2); t.rotateY(-Math.PI / 2 + 0.25); geo('hookRed', t, at([0.520, 0.530, 2.725]), true); cyl('hookRed', 0.013, 0.013, 0.095, at([0.520, 0.545, 2.700], 0, 0, Math.PI / 2), true, 10); }
     // what the plastic used to hide
     box('dark', [0, 0.700, 2.380], [1.56, 0.24, 0.16], false); box('trim2', [0.46, 0.500, 2.300], [0.09, 0.14, 0.60], true); tube('steel', [[0.50, 0.80, 2.38], [0.90, 0.80, 2.27]], 0.02, true);
     if (o.winch) { box('chrome', [0, 0.505, 2.745], [0.270, 0.070, 0.020], false, -0.86); box('dark', [0, 0.507, 2.754], [0.170, 0.026, 0.012], false, -0.86); const t = new THREE.TorusGeometry(0.030, 0.0095, 7, 14, Math.PI * 1.6); geo('hookRed', t, at([0, 0.440, 2.775]), false); box('hookRed', [0, 0.480, 2.770], [0.030, 0.040, 0.026], false); }
   }

   // ===== Rear: folded steel up to the wheels, light strips, step in the middle =====
   if (o.rb) {
     const zf = pw([[0, 3.185], [0.480, 3.185], [0.840, 3.150], [1.020, 3.010], [1.100, 2.800], [1.110, 2.640]]), F = (x, y) => [x, y, -zf(x)], S = 'steel'; F.flip = true;
     const top = [[0, 0.730], [0.400, 0.730], [0.480, 0.862], [0.840, 0.868], [1.020, 0.874], [1.100, 0.878], [1.110, 0.876]], bot = [[0, 0.600], [0.400, 0.600], [0.480, 0.560], [0.840, 0.570], [1.020, 0.620], [1.100, 0.700], [1.110, 0.730]];
     const T3 = top.map(p => F(...p)), B3 = bot.map(p => F(...p)), mv = (l, y, z, x = 0) => l.map((p, i) => [Math.max(0, p[0] - (i ? x : 0)), p[1] + y, p[2] + z]);
     fold(S, T3, B3, [0, 0.72, -1.4]); const T1 = mv(T3, 0.022, 0.034, 0.010), T2 = mv(T3, 0.022, 0.170, 0.05); fold(S, T3, T1, [0, 0.4, -1.4]); fold(S, T1, T2, [0, 0.4, -2.4]);
     const B1 = mv(B3, -0.042, 0.060, 0.012), B2 = mv(B3, -0.036, 0.200, 0.05); fold(S, B3, B1, [0, 1.0, -1.6]); fold(S, B1, B2, [0, 1.0, -2.4]); fold(S, [T3[6], T1[6], T2[6]], [B3[6], B1[6], B2[6]], [0, 0.8, -2.4]);
     // step pads
     const flat = (y) => { const m = (x, z) => [x, y, z]; m.flip = true; return m; };
     P('trim2', flat(0.890), rpoly([[0.500, -3.140, 0.01], [0.860, -3.108, 0.02], [0.930, -3.035, 0.02], [0.500, -3.035, 0.01]]), null, { bevel: 0.002, skirt: 0.004, step: 0.1 }); for (let i = 0; i < 9; i++) R('trim', flat(0.8925), [[0.520 + i * 0.040, -3.120 + i * 0.003], [0.520 + i * 0.040, -3.045]], { w: 0.010, h: 0.004 });
     P('trim2', flat(0.7525), rpoly([[-0.360, -3.142, 0.01], [0.360, -3.142, 0.01], [0.360, -3.030, 0.01], [-0.360, -3.030, 0.01]]), null, { bevel: 0, skirt: 0, step: 0.1, mirror: false });
     fold(S, [[0.392, 0.752, -3.02], [0.480, 0.884, -3.02]], [[0.392, 0.752, -3.151], [0.480, 0.884, -3.151]], [1.0, 0.6, -3.0]);
     // a second plate across the lower middle with its ears
     P(S, Object.assign((x, y) => { const p = F(x, y); return [p[0], p[1], p[2] - 0.004]; }, { flip: true }), half([[0, 0.700, 0], [0.420, 0.700, 0.01], [0.500, 0.640, 0.01], [0.480, 0.575, 0.01], [0, 0.605, 0]]).map(p => p), null, { bevel: 0.003, skirt: 0.010 });
     { const G = (x, y) => { const p = F(x, y); return [p[0], p[1], p[2]]; }; G.flip = true;
       const strip = rpoly([[0.535, 0.800, 0.010], [0.905, 0.812, 0.010], [0.890, 0.735, 0.010], [0.550, 0.728, 0.010]]); P('dark', G, strip, null, { off: 0.002, bevel: 0.001, skirt: 0.003, step: 0.06 }); R(S, G, strip, { w: 0.010, h: 0.008, profile: 'bar', closed: true });
       for (const x0 of [0.565, 0.732]) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = x0 + i * 0.028, y = 0.754 + j * 0.027 + (x - 0.55) * 0.012; P('lampWht', G, rpoly([[x - 0.011, y - 0.010, 0.004], [x + 0.011, y - 0.010, 0.004], [x + 0.011, y + 0.010, 0.004], [x - 0.011, y + 0.010, 0.004]]), null, { off: 0.006, bevel: 0.002, skirt: 0.004 }); }
       for (const [x, y] of [[0.505, 0.840], [0.700, 0.845], [0.900, 0.850], [0.520, 0.600], [0.860, 0.610], [0.380, 0.680]]) bolt([x, y, -zf(x) - 0.006], 0, 0);
       for (const x of [0.500, 0.940]) { const p = F(x, 0.660), a = -yaw(zf, x); cyl('gloss', 0.016, 0.018, 0.014, at([p[0], p[1], p[2] - 0.004], 0, a).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), true, 16); }
       { const p = F(1.062, 0.800); box9('reflector', [0.060, 0.032, 0.010], at([p[0] + 0.004, p[1], p[2] - 0.002], 0, -yaw(zf, 1.062)), true); } }
     // plate board, hitch, shackles
     P('trim2', (a, b) => [-a, b, -3.080], half([[0, 0.740, 0], [0.460, 0.740, 0], [0.460, 0.915, 0], [0, 0.915, 0]]), null, { bevel: 0, skirt: 0, step: 0.1 });
     box('steel', [0, 0.520, -3.060], [0.115, 0.115, 0.22], false); box('dark', [0, 0.520, -3.171], [0.066, 0.066, 0.004], false); box('trim2', [0, 0.560, -2.95], [0.90, 0.05, 0.12], false); box('dark', [0, 0.720, -2.780], [1.90, 0.24, 0.18], false);
     { const t = new THREE.TorusGeometry(0.040, 0.014, 8, 16, Math.PI * 1.25); t.rotateZ(-Math.PI * 0.625 - Math.PI / 2); t.rotateY(Math.PI / 2); geo('hookRed', t, at([0.330, 0.520, -3.180]), true); box('steel', [0.330, 0.548, -3.130], [0.036, 0.080, 0.09], true); }
   }

   // ===== Bar over the box: two legs a side with slotted plates between them =====
   if (o.rb > 1 && !o.tent) {
     const X = (y) => lerp(0.945, 0.800, (y - 1.56) / 0.50), S = 'steel', y1 = 2.055;
     tube(S, [[X(1.565), 1.565, -1.700], [X(1.80), 1.800, -1.560], [X(y1), y1, -1.330], [0, y1 + 0.045, -1.300]], 0.034, true, 0.13);
     tube(S, [[X(1.565), 1.565, -1.185], [X(1.80), 1.800, -1.180], [X(y1 - 0.02), y1 - 0.02, -1.165], [0, y1 + 0.022, -1.150]], 0.030, true, 0.12);
     for (const x of [0.30, 0.66]) box(S, [x, y1 + 0.028, -1.235], [0.050, 0.012, 0.150], true);
     const zR = (y) => y < 1.80 ? lerp(-1.690, -1.560, (y - 1.565) / 0.235) : lerp(-1.560, -1.360, (y - 1.80) / 0.235), pl = (z, y) => [X(y) + 0.006, y, z], pi = (z, y) => [X(y) - 0.006, y, z]; pl.flip = true;
     const out = [[-1.195, 1.590], [-1.190, 1.985], [zR(1.985) + 0.015, 1.985], [zR(1.80) + 0.010, 1.800], [zR(1.590) + 0.010, 1.590]], slots = Array.from({ length: 6 }, (_, i) => { const y = 1.665 + i * 0.052, a = -1.245, b = zR(y) + 0.075; return rpoly([[a, y + 0.016, 0.010], [a, y - 0.012, 0.010], [b, y - 0.018, 0.010], [b + 0.008, y + 0.010, 0.010]]); });
     P(S, pl, out, slots, { bevel: 0.002, skirt: 0.010, step: 0.05 }); P(S, pi, out, slots, { bevel: 0, skirt: 0, step: 0.05 });
     for (const z of [-1.700, -1.185]) { box(S, [0.945, 1.568, z], [0.090, 0.016, 0.130], true); bolt([0.945, 1.578, z + 0.045], Math.PI / 2, 0); bolt([0.945, 1.578, z - 0.045], Math.PI / 2, 0); }
   }

   // ===== Lamps of the photographs: four on the roof, pods at the pillars, markers in the scoop =====
   if (o.lt === 4) {
     const y = o.rack ? 2.205 : 2.092, z = o.rack ? 0.660 : 0.520; tube('steel', [[-0.40, y - 0.072, z - 0.03], [0.40, y - 0.072, z - 0.03]], 0.013, false); if (!o.rack) box('steel', [0.36, y - 0.094, z - 0.03], [0.05, 0.036, 0.05], true);
     [-0.279, -0.093, 0.093, 0.279].forEach(x => { lamp([x, y, z + 0.02], 0.075); box('steel', [x, y - 0.070, z - 0.018], [0.040, 0.026, 0.040], false); });
     lamp([0.905, 1.590, 1.215], 0.058, 0.10, true); tube('steel', [[0.930, 1.470, 1.150], [0.910, 1.535, 1.180]], 0.012, true);
     for (const x of [-0.180, 0, 0.180]) { const h = hood(x, 1.978) - 0.022; geo('amberLit', new THREE.BoxGeometry(0.070, 0.020, 0.012), at([x, h, 1.994], -0.15), false); }
     for (const x of [0.215]) { const f = frame(body, x, 1.030); box9('amberLit', [0.190, 0.020, 0.010], at(V.mad(f.p, f.n, -0.022), 0, 0.09), true); box9('trim2', [0.205, 0.032, 0.012], at(V.mad(f.p, f.n, -0.030), 0, 0.09), true); }
   }

   // ===== Tube step in place of the running board =====
   if (o.sd === 2) {
     tube('steel', [[0.930, 0.540, 1.120], [1.085, 0.505, 1.000], [1.095, 0.500, 0.60], [1.095, 0.500, -0.80], [1.085, 0.505, -1.060], [0.930, 0.540, -1.170]], 0.030, true, 0.12);
     box('steel', [1.010, 0.512, -0.04], [0.120, 0.012, 1.82], true); for (let i = 0; i < 26; i++) for (const e of [-1, 0, 1]) box('bolt', [1.010 + e * 0.036, 0.5205, -0.88 + i * 0.067 + (e ? 0 : 0.033)], [0.022, 0.006, 0.013], true);
     for (const z of [0.78, 0.0, -0.86]) box('steel', [0.930, 0.510, z], [0.24, 0.030, 0.05], true);
   }
   // rivets of the cut arches
   if (o.fl === 2) for (const [ax, u0, q] of [[A_FO, 1.53, 0], [A_RO, 5.200, 1]]) { const l = ax.filter(p => p[1] > 0.88); l.forEach((p, i) => { if (i % 2) return; const u = lerp(p[0], u0, 0.045), y = p[1] - 0.030, f = frame(body, u, y), c = V.mad(f.p, f.n, 0.0815); geo('bolt', new THREE.SphereGeometry(0.0095, 8, 5), new THREE.Matrix4().setPosition(...c), true); }); }
   return B;
 }
return{buildCar,buildWheel,buildKit,hood,S_MAX}})(T);
/* what each surface is in the game: flag of the car shader, colour, open sky it sees, 1 if seen from both sides */
const RAMM={paint:[1,'#ffffff',1],black:[3,'#0c0d10',1],gloss:[3,'#0a0b0d',1],mcap:[3,'#0b0c0f',1],hand:[3,'#0b0c0f',1],satinBlk:[0,'#1b1d20',1],flare:[0,'#25282c',1],sill:[3,'#101114',.8],trim:[0,'#15181c',.9],trim2:[0,'#0c0e11',.75,1],dark:[0,'#07080a',.35],well:[0,'#0a0b0c',.25,1],seam:[0,'#0a0a0c',.4],
 meshBlk:[0,'#24272b',.9],meshDark:[0,'#2b2f34',.7],ventMetal:[6,'#c4c8cc',1],silverDk:[0,'#707377',.9],cover:[0,'#17181b',1],decalBlk:[0,'#121316',1],decalWht:[0,'#e4e3df',1],plate:[0,'#101317',.9],mirror:[9,'#0a0c0e',1],pipe:[6,'#26282b',.9,1],hookRed:[0,'#b01a18',1],
 lampBack:[3,'#0a0d12',.7],drl:[5,'#f4f8fb',1],ice:[6,'#c4d2e4',1],lens:[5,'#aebac6',1],beam:[5,'#f2f6fa',1],fog:[5,'#fff6e0',1],amber:[7,'#ff9418',1],tailBar:[4,'#ff4a30',1],tail:[4,'#8e0f14',1],tailDk:[3,'#380c13',1],smokeLt:[5,'#d9dcde',1],reflector:[0,'#8a1512',1],glassR:[3,'#0c1015',1],
 steel:[8,'#ffffff',1],lampDim:[7,'lc',1],lampLit:[5,'lc',1],lampCell:[0,'#5a3a10',1],cubeRed:[4,'#c01c18',1],amberLit:[7,'#ffa020',1],lampWht:[5,'#e8eef2',1],
 rubber:[0,'#1b1c1d',1],groove:[0,'#0c0d0e',.6],ring:[2,'#ffffff',1],bolt:[6,'#8a8d90',1],alloy:[0,'#141518',1],alloyDk:[0,'#0b0c0d',.6,1],disc:[6,'#8d8986',.6],caliper:[0,'#3b2320',.6],chrome:[6,'#d5d8db',1]};
/* pour finished panels into a Skin; the body is turned half round to face -z. Parts marked F, R, S (plastic bumpers, running boards) make room for steel */
function ramPour(S0,ao,B,turn,cf){for(const key in B){const g=key[1]==='|'?key[0]:'',k=g?key.slice(2):key;if(k==='glass'||k==='glassF')continue;if(g==='F'&&(cf.fb===1||cf.fb===2)||g==='R'&&cf.rb||g==='S'&&cf.sd)continue;const b=B[key],[f,c,o,two]=RAMM[k],n=b.p.length/3;c.startsWith('lc')?col.set(cf.lc).multiplyScalar(+c.slice(2)||1):col.set(c);
 for(const s of two?[1,-1]:[1]){const o0=S0.p.length/3;for(let i=0;i<n;i++){const y=b.p[i*3+1],ny=b.n[i*3+1]*s;S0.p.push(b.p[i*3]*turn,y,b.p[i*3+2]*turn);S0.n.push(b.n[i*3]*turn*s,ny,b.n[i*3+2]*turn*s);S0.c.push(col.r,col.g,col.b);S0.f.push(f);if(ao)ao.push(o*(turn<0?clamp(1.04-Math.max(0,-ny)*.40-sm(.55,.32,y)*.22,.1,1):1),0)}
  for(let i=0;i<b.i.length;i+=3)s>0?S0.i.push(b.i[i]+o0,b.i[i+1]+o0,b.i[i+2]+o0):S0.i.push(b.i[i]+o0,b.i[i+2]+o0,b.i[i+1]+o0)}}}
/* the torn-paint livery is this car's own version of the "raid" wrap */
const ramO=cf=>({fb:cf.fb,rb:cf.rb,rf:cf.rf,lt:cf.lt,sd:cf.sd,fl:cf.fl,winch:cf.up.winch,rack:cf.rf>0&&cf.rf<4,tent:cf.rf===4,plain:cf.wrap!=='raid'});
function ramInto(S0,S1,cf){const O=ramO(cf),B=RAM.buildCar(2.2,0,O),ao=[];ramPour(S0,ao,B,-1,cf);for(const k of['glass','glassF']){const b=B[k],o=S1.p.length/3;for(let i=0;i<b.p.length;i+=3){S1.p.push(-b.p[i],b.p[i+1],-b.p[i+2]);S1.n.push(-b.n[i],b.n[i+1],-b.n[i+2]);S1.c.push(0,0,0);S1.f.push(b.e[i/3])}for(const i of b.i)S1.i.push(i+o)}
 /* a dark lining a finger behind the outer skin */
 {const L=RAM.buildCar(5,1,O);col.set('#15181b');for(const k of['paint','black','sill']){const b=L[k],o=S0.p.length/3;for(let i=0;i<b.p.length;i+=3){const x=b.n[i],y=b.n[i+1],z=b.n[i+2];S0.p.push(-b.p[i]+x*.012,b.p[i+1]-y*.012,-b.p[i+2]+z*.012);S0.n.push(x,-y,z);S0.c.push(col.r,col.g,col.b);S0.f.push(0);ao.push(.42,0)}for(let i=0;i<b.i.length;i+=3)S0.i.push(b.i[i]+o,b.i[i+2]+o,b.i[i+1]+o)}}
 return ao}
const ramBolt=(S0,cf)=>ramPour(S0,null,RAM.buildKit(2.2,ramO(cf)),-1,cf);
/* its own wheel, worn with the bead-lock rim: the ring takes the rim colour */
const ramWheel=(bk,mud,ice)=>once('ramWheel'+bk+mud+!!ice,()=>{const B=RAM.buildWheel(2,mud),S0=new Skin(),ao=[],c0=RAMM.caliper[1];RAMM.caliper[1]=['#3b2320','#c2261d','#e0a312','#c2261d'][bk];ramPour(S0,ao,B,1,{lc:'#ffffff'});RAMM.caliper[1]=c0;if(ice)studs(S0,ao,.4445+mud,.199);return S0.geoA(ao)});
const ramHood=(x,z)=>RAM.hood(x,-z);
/* raised air intake: along the wing, up the pillar, the head above the roof line */
function ramSnork(E){const{m,bolt}=E,k='#17191b',q=-1;castSweep(m,castBetween([[1.030,1.205,-1.640,.040,.014],[1.042,1.215,-1.580,.076,.040],[1.050,1.235,-1.480,.096,.060],[1.052,1.275,-1.350,.102,.068],[1.040,1.375,-1.235,.096,.066],[1.005,1.500,-1.135,.086,.058],[.930,1.680,-.965,.076,.052],[.862,1.850,-.790,.070,.050],[.830,1.985,-.660,.064,.050],[.822,2.060,-.615,.058,.050]],5),q,k,18);castSweep(m,castBetween([[1.106,1.235,-1.500,.010,.006],[1.122,1.270,-1.360,.016,.008],[1.108,1.375,-1.250,.014,.008]],4),q,'#202326',8);
 const y=2.085,x=q*.826;castSweepZ(m,[[x,y,-.545,.045,.034],[x,y,-.563,.078,.044],[x,y,-.620,.094,.050],[x,y,-.700,.098,.052],[x,y,-.725,.092,.047]],k);m.box(x,y,-.7265,.160,.074,.004,'#050606');for(let i=-5;i<6;i++)m.box(x+i*.0148,y,-.730,.0028,.074,.005,'#2a2d31');for(let i=-2;i<3;i++)m.box(x,y+i*.0145,-.730,.160,.0028,.005,'#2a2d31');for(const[X,Y,Z]of[[1.095,1.185,-1.520],[1.105,1.330,-1.390]])bolt(q*X,Y,Z,'x',.008)}
/* true size: 5916 x 2235 x 2055 mm, wheelbase 3685, track 1885, tyres 35 x 12.5 R18. The running gear is that of the TRQ V8. The outline is what parts, cabin and collisions go by */
/* tx: the mud tyres here are wider and stand further out, as in the straight-on photograph: [extra radius, extra half track] */
CARS.chono={cast:2,tx:{mt:[.0355,.100],claw:[.030,.100],big:[.015,.100]},mn:'TRQ V8 S',en:'TRQ V8 S',c:'V8 компрессортой, зурагнаас загварчилсан',ce:'Supercharged V8, modelled from photographs',zf:-1.80,zr:1.885,ht:.9425,wr:.4445,f:-2.76,t:3.10,hw:1.034,si:.52,be:1.455,ho:[1.29,1.475],co:-1.26,ws:-.62,ro:2.022,rb:[1.02,.975],tu:.44,r:.13,ex:2.7,fb:.05,fw:.085,sp:[-.045,.80],prof:[[.40,.05],[.60,.016],[.90,0],[1.17,.004],[1.33,.018],[1.46,.044]],nose:[[.40,.10],[.60,.02],[.80,.02],[1.0,.10],[1.29,.16]],nc:.36,fc:0,dome:0,yo:0,bed:1.560,ga:.50,gw:[.90,1.25,3.08,.88,1.12,-2.40],
 mass:3000,eng:'v8s',kw:522,nm:880,rl:[750,6200,4000],gr:[4.7,3.1,2.1,1.67,1.0,.70],fd:3.55,lo:2.64,vm:53,tank:125,l100:21,wade:.87,cy:.845,sus:1.35,lock:2,ax:'i'};
CARK.push('chono');
