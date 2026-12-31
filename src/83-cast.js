/* ================= LIND 300 S: a full-size wagon measured from two photographs ================= */
/* The other cars are moulded from a distance field; this one is laid out as panels on measured surfaces, so that its lamps, grille, glass and seams sit where the photographs show them.
   Inside this file forward is +z, as the panels were measured; castInto turns it round for the game. Nothing here touches the other cars. */
const CAST=(THREE=>{let LIN=0,RIM=3;/* bare sheets only; edge rings */
/* Delaunator 5.0.0, ISC licence, (c) Mapbox */
const Delaunator=(()=>{const module={exports:{}},exports=module.exports;!function(t,i){"object"==typeof exports&&"undefined"!=typeof module?module.exports=i():"function"==typeof define&&define.amd?define(i):(t="undefined"!=typeof globalThis?globalThis:t||self).Delaunator=i()}(this,(function(){"use strict";const t=134217729;function i(t,i,s,e,n){let h,r,l,o,a=i[0],f=e[0],c=0,u=0;f>a==f>-a?(h=a,a=i[++c]):(h=f,f=e[++u]);let _=0;if(c<t&&u<s)for(f>a==f>-a?(r=a+h,l=h-(r-a),a=i[++c]):(r=f+h,l=h-(r-f),f=e[++u]),h=r,0!==l&&(n[_++]=l);c<t&&u<s;)f>a==f>-a?(r=h+a,o=r-h,l=h-(r-o)+(a-o),a=i[++c]):(r=h+f,o=r-h,l=h-(r-o)+(f-o),f=e[++u]),h=r,0!==l&&(n[_++]=l);for(;c<t;)r=h+a,o=r-h,l=h-(r-o)+(a-o),a=i[++c],h=r,0!==l&&(n[_++]=l);for(;u<s;)r=h+f,o=r-h,l=h-(r-o)+(f-o),f=e[++u],h=r,0!==l&&(n[_++]=l);return 0===h&&0!==_||(n[_++]=h),_}function s(t){return new Float64Array(t)}const e=s(4),n=s(8),h=s(12),r=s(16),l=s(4);function o(s,o,a,f,c,u){const _=(o-u)*(a-c),d=(s-c)*(f-u),g=_-d;if(0===_||0===d||_>0!=d>0)return g;const y=Math.abs(_+d);return Math.abs(g)>=33306690738754716e-32*y?g:-function(s,o,a,f,c,u,_){let d,g,y,w,b,A,k,M,p,x,S,T,z,U,m,K,L,v;const F=s-c,P=a-c,E=o-u,H=f-u;U=F*H,A=t*F,k=A-(A-F),M=F-k,A=t*H,p=A-(A-H),x=H-p,m=M*x-(U-k*p-M*p-k*x),K=E*P,A=t*E,k=A-(A-E),M=E-k,A=t*P,p=A-(A-P),x=P-p,L=M*x-(K-k*p-M*p-k*x),S=m-L,b=m-S,e[0]=m-(S+b)+(b-L),T=U+S,b=T-U,z=U-(T-b)+(S-b),S=z-K,b=z-S,e[1]=z-(S+b)+(b-K),v=T+S,b=v-T,e[2]=T-(v-b)+(S-b),e[3]=v;let I=function(t,i){let s=i[0];for(let e=1;e<t;e++)s+=i[e];return s}(4,e),N=22204460492503146e-32*_;if(I>=N||-I>=N)return I;if(b=s-F,d=s-(F+b)+(b-c),b=a-P,y=a-(P+b)+(b-c),b=o-E,g=o-(E+b)+(b-u),b=f-H,w=f-(H+b)+(b-u),0===d&&0===g&&0===y&&0===w)return I;if(N=11093356479670487e-47*_+33306690738754706e-32*Math.abs(I),I+=F*w+H*d-(E*y+P*g),I>=N||-I>=N)return I;U=d*H,A=t*d,k=A-(A-d),M=d-k,A=t*H,p=A-(A-H),x=H-p,m=M*x-(U-k*p-M*p-k*x),K=g*P,A=t*g,k=A-(A-g),M=g-k,A=t*P,p=A-(A-P),x=P-p,L=M*x-(K-k*p-M*p-k*x),S=m-L,b=m-S,l[0]=m-(S+b)+(b-L),T=U+S,b=T-U,z=U-(T-b)+(S-b),S=z-K,b=z-S,l[1]=z-(S+b)+(b-K),v=T+S,b=v-T,l[2]=T-(v-b)+(S-b),l[3]=v;const j=i(4,e,4,l,n);U=F*w,A=t*F,k=A-(A-F),M=F-k,A=t*w,p=A-(A-w),x=w-p,m=M*x-(U-k*p-M*p-k*x),K=E*y,A=t*E,k=A-(A-E),M=E-k,A=t*y,p=A-(A-y),x=y-p,L=M*x-(K-k*p-M*p-k*x),S=m-L,b=m-S,l[0]=m-(S+b)+(b-L),T=U+S,b=T-U,z=U-(T-b)+(S-b),S=z-K,b=z-S,l[1]=z-(S+b)+(b-K),v=T+S,b=v-T,l[2]=T-(v-b)+(S-b),l[3]=v;const q=i(j,n,4,l,h);U=d*w,A=t*d,k=A-(A-d),M=d-k,A=t*w,p=A-(A-w),x=w-p,m=M*x-(U-k*p-M*p-k*x),K=g*y,A=t*g,k=A-(A-g),M=g-k,A=t*y,p=A-(A-y),x=y-p,L=M*x-(K-k*p-M*p-k*x),S=m-L,b=m-S,l[0]=m-(S+b)+(b-L),T=U+S,b=T-U,z=U-(T-b)+(S-b),S=z-K,b=z-S,l[1]=z-(S+b)+(b-K),v=T+S,b=v-T,l[2]=T-(v-b)+(S-b),l[3]=v;const D=i(q,h,4,l,r);return r[D-1]}(s,o,a,f,c,u,y)}const a=Math.pow(2,-52),f=new Uint32Array(512);class c{static from(t,i=w,s=b){const e=t.length,n=new Float64Array(2*e);for(let h=0;h<e;h++){const e=t[h];n[2*h]=i(e),n[2*h+1]=s(e)}return new c(n)}constructor(t){const i=t.length>>1;if(i>0&&"number"!=typeof t[0])throw new Error("Expected coords to contain numbers.");this.coords=t;const s=Math.max(2*i-5,0);this._triangles=new Uint32Array(3*s),this._halfedges=new Int32Array(3*s),this._hashSize=Math.ceil(Math.sqrt(i)),this._hullPrev=new Uint32Array(i),this._hullNext=new Uint32Array(i),this._hullTri=new Uint32Array(i),this._hullHash=new Int32Array(this._hashSize).fill(-1),this._ids=new Uint32Array(i),this._dists=new Float64Array(i),this.update()}update(){const{coords:t,_hullPrev:i,_hullNext:s,_hullTri:e,_hullHash:n}=this,h=t.length>>1;let r=1/0,l=1/0,f=-1/0,c=-1/0;for(let i=0;i<h;i++){const s=t[2*i],e=t[2*i+1];s<r&&(r=s),e<l&&(l=e),s>f&&(f=s),e>c&&(c=e),this._ids[i]=i}const _=(r+f)/2,y=(l+c)/2;let w,b,A,k=1/0;for(let i=0;i<h;i++){const s=u(_,y,t[2*i],t[2*i+1]);s<k&&(w=i,k=s)}const M=t[2*w],p=t[2*w+1];k=1/0;for(let i=0;i<h;i++){if(i===w)continue;const s=u(M,p,t[2*i],t[2*i+1]);s<k&&s>0&&(b=i,k=s)}let x=t[2*b],S=t[2*b+1],T=1/0;for(let i=0;i<h;i++){if(i===w||i===b)continue;const s=d(M,p,x,S,t[2*i],t[2*i+1]);s<T&&(A=i,T=s)}let z=t[2*A],U=t[2*A+1];if(T===1/0){for(let i=0;i<h;i++)this._dists[i]=t[2*i]-t[0]||t[2*i+1]-t[1];g(this._ids,this._dists,0,h-1);const i=new Uint32Array(h);let s=0;for(let t=0,e=-1/0;t<h;t++){const n=this._ids[t];this._dists[n]>e&&(i[s++]=n,e=this._dists[n])}return this.hull=i.subarray(0,s),this.triangles=new Uint32Array(0),void(this.halfedges=new Uint32Array(0))}if(o(M,p,x,S,z,U)<0){const t=b,i=x,s=S;b=A,x=z,S=U,A=t,z=i,U=s}const m=function(t,i,s,e,n,h){const r=s-t,l=e-i,o=n-t,a=h-i,f=r*r+l*l,c=o*o+a*a,u=.5/(r*a-l*o);return{x:t+(a*f-l*c)*u,y:i+(r*c-o*f)*u}}(M,p,x,S,z,U);this._cx=m.x,this._cy=m.y;for(let i=0;i<h;i++)this._dists[i]=u(t[2*i],t[2*i+1],m.x,m.y);g(this._ids,this._dists,0,h-1),this._hullStart=w;let K=3;s[w]=i[A]=b,s[b]=i[w]=A,s[A]=i[b]=w,e[w]=0,e[b]=1,e[A]=2,n.fill(-1),n[this._hashKey(M,p)]=w,n[this._hashKey(x,S)]=b,n[this._hashKey(z,U)]=A,this.trianglesLen=0,this._addTriangle(w,b,A,-1,-1,-1);for(let h,r,l=0;l<this._ids.length;l++){const f=this._ids[l],c=t[2*f],u=t[2*f+1];if(l>0&&Math.abs(c-h)<=a&&Math.abs(u-r)<=a)continue;if(h=c,r=u,f===w||f===b||f===A)continue;let _=0;for(let t=0,i=this._hashKey(c,u);t<this._hashSize&&(_=n[(i+t)%this._hashSize],-1===_||_===s[_]);t++);_=i[_];let d,g=_;for(;d=s[g],o(c,u,t[2*g],t[2*g+1],t[2*d],t[2*d+1])>=0;)if(g=d,g===_){g=-1;break}if(-1===g)continue;let y=this._addTriangle(g,f,s[g],-1,-1,e[g]);e[f]=this._legalize(y+2),e[g]=y,K++;let k=s[g];for(;d=s[k],o(c,u,t[2*k],t[2*k+1],t[2*d],t[2*d+1])<0;)y=this._addTriangle(k,f,d,e[f],-1,e[k]),e[f]=this._legalize(y+2),s[k]=k,K--,k=d;if(g===_)for(;d=i[g],o(c,u,t[2*d],t[2*d+1],t[2*g],t[2*g+1])<0;)y=this._addTriangle(d,f,g,-1,e[g],e[d]),this._legalize(y+2),e[d]=y,s[g]=g,K--,g=d;this._hullStart=i[f]=g,s[g]=i[k]=f,s[f]=k,n[this._hashKey(c,u)]=f,n[this._hashKey(t[2*g],t[2*g+1])]=g}this.hull=new Uint32Array(K);for(let t=0,i=this._hullStart;t<K;t++)this.hull[t]=i,i=s[i];this.triangles=this._triangles.subarray(0,this.trianglesLen),this.halfedges=this._halfedges.subarray(0,this.trianglesLen)}_hashKey(t,i){return Math.floor(function(t,i){const s=t/(Math.abs(t)+Math.abs(i));return(i>0?3-s:1+s)/4}(t-this._cx,i-this._cy)*this._hashSize)%this._hashSize}_legalize(t){const{_triangles:i,_halfedges:s,coords:e}=this;let n=0,h=0;for(;;){const r=s[t],l=t-t%3;if(h=l+(t+2)%3,-1===r){if(0===n)break;t=f[--n];continue}const o=r-r%3,a=l+(t+1)%3,c=o+(r+2)%3,u=i[h],d=i[t],g=i[a],y=i[c];if(_(e[2*u],e[2*u+1],e[2*d],e[2*d+1],e[2*g],e[2*g+1],e[2*y],e[2*y+1])){i[t]=y,i[r]=u;const e=s[c];if(-1===e){let i=this._hullStart;do{if(this._hullTri[i]===c){this._hullTri[i]=t;break}i=this._hullPrev[i]}while(i!==this._hullStart)}this._link(t,e),this._link(r,s[h]),this._link(h,c);const l=o+(r+1)%3;n<f.length&&(f[n++]=l)}else{if(0===n)break;t=f[--n]}}return h}_link(t,i){this._halfedges[t]=i,-1!==i&&(this._halfedges[i]=t)}_addTriangle(t,i,s,e,n,h){const r=this.trianglesLen;return this._triangles[r]=t,this._triangles[r+1]=i,this._triangles[r+2]=s,this._link(r,e),this._link(r+1,n),this._link(r+2,h),this.trianglesLen+=3,r}}function u(t,i,s,e){const n=t-s,h=i-e;return n*n+h*h}function _(t,i,s,e,n,h,r,l){const o=t-r,a=i-l,f=s-r,c=e-l,u=n-r,_=h-l,d=f*f+c*c,g=u*u+_*_;return o*(c*g-d*_)-a*(f*g-d*u)+(o*o+a*a)*(f*_-c*u)<0}function d(t,i,s,e,n,h){const r=s-t,l=e-i,o=n-t,a=h-i,f=r*r+l*l,c=o*o+a*a,u=.5/(r*a-l*o),_=(a*f-l*c)*u,d=(r*c-o*f)*u;return _*_+d*d}function g(t,i,s,e){if(e-s<=20)for(let n=s+1;n<=e;n++){const e=t[n],h=i[e];let r=n-1;for(;r>=s&&i[t[r]]>h;)t[r+1]=t[r--];t[r+1]=e}else{let n=s+1,h=e;y(t,s+e>>1,n),i[t[s]]>i[t[e]]&&y(t,s,e),i[t[n]]>i[t[e]]&&y(t,n,e),i[t[s]]>i[t[n]]&&y(t,s,n);const r=t[n],l=i[r];for(;;){do{n++}while(i[t[n]]<l);do{h--}while(i[t[h]]>l);if(h<n)break;y(t,n,h)}t[s+1]=t[h],t[h]=r,e-n+1>=h-s?(g(t,i,n,e),g(t,i,s,h-1)):(g(t,i,s,h-1),g(t,i,n,e))}}function y(t,i,s){const e=t[i];t[i]=t[s],t[s]=e}function w(t){return t[0]}function b(t){return t[1]}return c}));
return module.exports})();
 // ---------- Surface maths ----------
 const AXLE_F = 1.45, AXLE_R = -1.40;            // wheelbase 2.850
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

 // Half plan outline (front centre -> side -> rear centre), B-spline control polygon [x, z]
 const PLAN = [
   [0, 2.462], [0.16, 2.460], [0.32, 2.452], [0.47, 2.437], [0.61, 2.410], [0.745, 2.368], [0.862, 2.306],
   [0.936, 2.212], [0.960, 2.085], [0.960, 1.920], [0.963, 1.700], [0.965, 1.400], [0.966, 1.050], [0.967, 0.700],
   [0.967, 0.350], [0.967, 0.000], [0.967, -0.350], [0.966, -0.700], [0.965, -1.050], [0.963, -1.400], [0.960, -1.700],
   [0.957, -1.940], [0.946, -2.130], [0.910, -2.285], [0.815, -2.385], [0.660, -2.425], [0.500, -2.450], [0.330, -2.462], [0.160, -2.468], [0, -2.470]
 ];
 const sideIn  = spline([[0.25, -0.075], [0.40, -0.030], [0.55, -0.012], [0.70, -0.004], [0.85, 0], [1.00, -0.002], [1.10, -0.009], [1.20, -0.028], [1.28, -0.056], [1.36, -0.088], [1.50, -0.134], [1.65, -0.190], [1.76, -0.236], [1.90, -0.30]]);
 const frontIn = spline([[0.25, -0.052], [0.36, -0.016], [0.45, 0.000], [0.58, 0.004], [0.70, -0.006], [0.80, -0.018], [0.95, -0.038], [1.08, -0.058], [1.15, -0.074], [1.30, -0.12], [1.9, -0.3]]);
 const rearIn  = spline([[0.25, -0.060], [0.40, -0.012], [0.50, 0.012], [0.62, 0.012], [0.74, -0.012], [0.86, -0.034], [1.00, -0.040], [1.15, -0.048], [1.25, -0.066], [1.35, -0.096], [1.50, -0.148], [1.65, -0.200], [1.80, -0.258], [1.90, -0.30]]);
 const PLAN_WF = PLAN.map(p => smooth(1.55, 2.30, p[1]));
 const PLAN_WR = PLAN.map(p => smooth(1.05, 2.25, -p[1]));

 function planAt(t, y) {           // t: 0 .. PLAN.length-1
   const n = PLAN.length - 1; t = Math.max(0, Math.min(n - 1e-9, t));
   const i = Math.floor(t), f = t - i, f2 = f * f, f3 = f2 * f;
   const w = [(1 - 3 * f + 3 * f2 - f3) / 6, (4 - 6 * f2 + 3 * f3) / 6, (1 + 3 * f + 3 * f2 - 3 * f3) / 6, f3 / 6];
   const ks = 1 + sideIn(y) / 0.965, df = frontIn(y), dr = rearIn(y);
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
 function zToU(z) { let a = 0.6, b = U_MAX - 0.6; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (planAt(uToT(m), 0.8)[1] > z) a = m; else b = m; } return (a + b) / 2; }

 // Sculpting added on top of the smooth hull
 function sculpt(z, y) {
   let d = 0;
   // blistered fenders around both wheels
   for (const [ax, k] of [[AXLE_F, 1], [AXLE_R, 0.9]]) {
     const r = Math.hypot((z - ax) * 0.94, y - 0.42);
     d += 0.012 * k * (1 - smooth(0.62, 0.76, r)) * smooth(0.42, 0.62, y);
   }
   // lower door: tuck then rib
   const m = smooth(-0.78, -0.55, z) * (1 - smooth(0.62, 0.86, z));
   d += m * (-0.012 * Math.exp(-Math.pow((y - 0.665) / 0.045, 2)) + 0.013 * Math.exp(-Math.pow((y - 0.575) / 0.05, 2)));
   // scoops behind the door handles
   for (const [hz, hy] of [[-0.117, 1.156], [-1.049, 1.190]]) { const r = Math.hypot(z - hz, y - hy); if (r < 0.09) d -= 0.013 * (1 - smooth(0.018, 0.062, r)); }
   return d;
 }
 function body(u, y) {
   if (u < 0) { const m = body(-u, y); return [-m[0], y, m[2]]; }                    // mirror across the centre line
   if (u > U_MAX) { const m = body(2 * U_MAX - u, y); return [-m[0], y, m[2]]; }
   const t = uToT(u), p = planAt(t, y), s = Math.abs(p[1]) < 2.12 ? sculpt(p[1], y) * smooth(2.12, 1.95, Math.abs(p[1])) : 0;
   const bar = 0.032 * smooth(1.30, 1.74, y) * smooth(0.50, -0.55, p[1]) * smooth(0, 0.6, p[0]);
   const cor = smooth(0.735, 0.690, y) * smooth(0.45, 0.85, u) * smooth(1.42, 1.12, u);      // bumper corner stands proud below the crease
   let gate = 0;                                                                             // tailgate: proud upper skin, tucked lower edge above the bumper step
   if (p[1] < -2.1) { gate = smooth(0.774, 0.748, p[0]) * 0.045 * smooth(0.805, 0.735, y) * smooth(0.688, 0.716, y) - smooth(0.82, 0.68, p[0]) * ((0.010 * smooth(0.80, 0.98, y) + 0.016 * smooth(1.046, 1.062, y)) * smooth(1.345, 1.295, y)); }
   return [p[0] + s + bar + 0.0222 * cor, y, p[1] + 0.026 * cor + gate];
 }
 // Bonnet: twin raised lobes, sunken middle, lower shoulders towards the wings
 const hoodLobe  = spline([[0.80, 1.362], [1.10, 1.361], [1.38, 1.352], [1.65, 1.336], [1.91, 1.318], [2.08, 1.300], [2.20, 1.276], [2.32, 1.236], [2.42, 1.185]]);
 const hoodDip   = spline([[0.80, 0.006], [1.10, 0.016], [1.38, 0.028], [1.65, 0.038], [1.91, 0.046], [2.12, 0.050], [2.24, 0.040], [2.40, 0.012]]);
 const hoodSide  = spline([[0.80, 1.346], [0.95, 1.334], [1.15, 1.300], [1.35, 1.276], [1.60, 1.254], [1.80, 1.240], [2.00, 1.226], [2.15, 1.212], [2.40, 1.180]]);
 function hood(x, z) {
   const a = Math.abs(x), r = smooth(2.15, 1.10, z), L = hoodLobe(z) - 0.030 * a * a;
   const mid = L - hoodDip(z) * (1 - smooth(0.13, lerp(0.29, 0.34, r), a));
   return lerp(mid, hoodSide(z), smooth(lerp(0.555, 0.50, r), lerp(0.735, 0.86, r), a));
 }
 // Height at which the side rolls over the top, as a function of u: wing (front) and cabin
 const wingTop = spline([[0, 1.228], [0.40, 1.232], [0.58, 1.226], [0.76, 1.208], [0.95, 1.202], [1.15, 1.206], [1.30, 1.217], [1.52, 1.236], [1.87, 1.264], [2.02, 1.284], [2.18, 1.350], [2.40, 1.470]]);
 const roofSide = spline([[2.60, 1.770], [2.90, 1.818], [3.30, 1.852], [3.90, 1.870], [4.50, 1.868], [5.00, 1.845], [5.30, 1.822], [5.60, 1.800], [6.40, 1.790]]);
 const wingR = (u) => lerp(0.066, 0.075, smooth(0.75, 1.25, u));
 const roofR = (u) => lerp(0.070, 0.050, smooth(5.0, 5.4, u));
 const roofMid = spline([[-2.40, 1.812], [-2.20, 1.836], [-1.90, 1.866], [-1.40, 1.892], [-0.80, 1.904], [-0.20, 1.900], [0.10, 1.884], [0.30, 1.854], [0.50, 1.800]]);
 function roof(x, z) { return roofMid(z) - 0.034 * Math.pow(Math.abs(x) / 0.62, 2.4); }
 const ROLL = { wing: [wingTop, wingR, hood], cabin: [roofSide, roofR, roof] };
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
 const cabin = (u, s) => rolled('cabin', u, s);
 const hoodMap = (x, z) => [x, hood(x, z), z];
 const roofMap = (x, z) => [x, roof(x, z), z];
 // Windscreen: x across, t 0 (cowl) .. 1 (header)
 function screen(x, t) {
   const k = x / lerp(0.83, 0.665, t);
   const z0 = 1.055 - 0.125 * k * k, z1 = 0.455 - 0.085 * k * k, y0 = 1.352 - 0.006 * k * k, y1 = 1.815 - 0.030 * k * k;
   const b = 0.030 * 4 * t * (1 - t);
   return [x, lerp(y0, y1, t) + b * 0.75, lerp(z0, z1, t) + b * 0.6];
 }
 const MAPS = { body, wing, cabin, hood: hoodMap, roof: roofMap, screen };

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
 const flipG = (g) => { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; };

 // ---------- Traced outlines (u, height) measured from the reference photo ----------
 hoodMap.flip = true; roofMap.flip = true;
 const T = {
   archF: [[2.320, 0.370], [2.292, 0.440], [2.254, 0.541], [2.195, 0.652], [2.114, 0.775], [2.030, 0.864], [1.966, 0.905], [1.888, 0.923], [1.750, 0.926], [1.608, 0.919], [1.513, 0.899], [1.455, 0.864], [1.400, 0.813], [1.349, 0.730], [1.317, 0.645], [1.301, 0.547], [1.301, 0.440]],
   flareF: [[2.350, 0.370], [2.338, 0.450], [2.313, 0.566], [2.274, 0.677], [2.209, 0.811], [2.120, 0.914], [2.040, 0.970], [1.942, 0.995], [1.800, 1.000], [1.662, 0.998], [1.550, 0.982], [1.455, 0.940], [1.360, 0.850], [1.290, 0.748], [1.248, 0.655], [1.240, 0.560], [1.262, 0.490], [1.301, 0.445]],
   archR: [[5.066, 0.462], [5.051, 0.527], [5.010, 0.640], [4.964, 0.735], [4.905, 0.836], [4.822, 0.910], [4.724, 0.940], [4.600, 0.946], [4.488, 0.943], [4.374, 0.927], [4.274, 0.875], [4.194, 0.760], [4.150, 0.640], [4.128, 0.500], [4.120, 0.370]],
   flareR: [[5.112, 0.462], [5.104, 0.540], [5.071, 0.673], [5.040, 0.800], [4.972, 0.925], [4.863, 0.998], [4.740, 1.019], [4.600, 1.022], [4.445, 1.014], [4.315, 0.975], [4.215, 0.885], [4.130, 0.735], [4.098, 0.600], [4.086, 0.480], [4.082, 0.370]],
   doorFront: [[2.383, 1.350], [2.330, 1.300], [2.332, 1.262], [2.362, 1.216], [2.380, 1.154], [2.383, 1.017], [2.391, 0.776], [2.408, 0.600], [2.426, 0.520], [2.427, 0.474], [2.427, 0.370]],
   dlo: [[2.402, 1.355, 0.020], [2.560, 1.298, 0.14], [4.560, 1.342, 0.07], [5.095, 1.478, 0.05], [5.158, 1.545, 0.05], [5.135, 1.728, 0.10], [4.960, 1.786, 0.14], [4.314, 1.819, 0.8], [3.300, 1.796, 0.8], [2.990, 1.764, 0.16], [2.850, 1.706, 0.12], [2.555, 1.503, 0.5]],
   panes: [
     [[2.545, 1.340, 0.012], [2.640, 1.324, 0.06], [3.322, 1.334, 0.010], [3.392, 1.774, 0.012], [3.090, 1.752, 0.12], [2.900, 1.690, 0.10], [2.610, 1.490, 0.3]],
     [[3.492, 1.337, 0.010], [4.026, 1.346, 0.010], [4.046, 1.789, 0.010], [3.550, 1.780, 0.012]],
     [[4.056, 1.347, 0.008], [4.268, 1.352, 0.008], [4.222, 1.792, 0.008], [4.076, 1.790, 0.008]],
     [[4.338, 1.358, 0.010], [4.530, 1.364, 0.07], [5.062, 1.500, 0.05], [5.110, 1.556, 0.045], [5.090, 1.710, 0.09], [4.935, 1.760, 0.12], [4.330, 1.793, 0.012]]
   ],
   lamp: [[0.640, 1.128, 0], [0.850, 1.134, 0], [1.150, 1.138, 0], [1.222, 1.138, 0.03], [1.281, 1.104, 0.012], [1.241, 1.042, 0.1], [1.196, 0.985, 0.045], [1.140, 0.972, 0.05], [0.931, 0.961, 0], [0.636, 0.951, 0], [0.655, 1.018, 0.02], [0.692, 1.050, 0.02], [0.690, 1.100, 0.03]],
   lampGlass: [[0.704, 1.118, 0.01], [0.850, 1.122, 0], [1.150, 1.125, 0], [1.212, 1.124, 0.02], [1.258, 1.098, 0.012], [1.220, 1.040, 0.08], [1.182, 1.003, 0.04], [1.130, 0.992, 0.05], [0.931, 0.984, 0], [0.654, 0.974, 0.006], [0.668, 1.022, 0.02], [0.706, 1.052, 0.02]],
   drl: [[0.664, 1.017, 0], [0.927, 1.027, 0], [0.995, 1.031, 0.045], [1.030, 1.060, 0.03], [1.064, 1.110, 0], [1.106, 1.110, 0], [1.078, 1.050, 0.05], [1.052, 1.004, 0.05], [0.985, 0.995, 0.05], [0.929, 0.993, 0], [0.660, 0.982, 0]],
   frost: [[1.110, 1.110, 0], [1.206, 1.112, 0.02], [1.243, 1.092, 0.01], [1.208, 1.040, 0.05], [1.172, 1.008, 0.04], [1.125, 1.000, 0.03], [1.062, 0.999, 0.01], [1.084, 1.050, 0.05]],
   // tail lamp, traced from the second (rear) photo; the tailgate seam splits it near u = 5.60
   tail: [[5.984, 1.290, 0.004], [5.595, 1.295, 0], [5.459, 1.293, 0.05], [5.366, 1.280, 0.05], [5.264, 1.246, 0.02], [5.246, 1.220, 0.02], [5.284, 1.095, 0.008], [5.607, 1.099, 0], [5.860, 1.097, 0.008]]
 };

 function buildCar(Q, lin = 0) { LIN = lin; RIM = Q > 1.5 ? 2 : 3; // Q = mesh size multiplier (1 = full detail)
   const B = {}, bk = (k) => B[k] || (B[k] = new Bucket());
   const P = (mat, map, outer, holes, o = {}) => panel(bk(mat), map, outer, holes, Object.assign({}, o, { step: (o.step || 0.018) * Q }));
   const R = (mat, map, path, o) => ribbon(bk(mat), map, path, Object.assign({}, o, { step: (o.step || 0.02) * Q }));
   const line = (map, path, closed, w = 0.0036, mirror = true) => R(w < 0.003 ? 'seamLt' : 'seam', map, path, { w, mirror, h: Q > 1.5 ? 0.0030 : 0.0012, profile: 'flat', closed });
   const geo = (mat, g, m, mirror) => bk(mat).addGeometry(g, m, mirror);
   const box = (mat, c, s, mirror, rx = 0, ry = 0, rz = 0) => geo(mat, new THREE.BoxGeometry(s[0], s[1], s[2]), new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)), mirror);
   // surface coordinates (u, s) whose plan position is (x, z)
   const inv = (map, x, z, u, s) => { for (let i = 0; i < 40; i++) { const e = 1e-4, p = map(u, s), a = map(u + e, s), b = map(u, s + e), a1 = (a[0] - p[0]) / e, a2 = (a[2] - p[2]) / e, b1 = (b[0] - p[0]) / e, b2 = (b[2] - p[2]) / e, dx = x - p[0], dz = z - p[2], D = a1 * b2 - b1 * a2; let du = (dx * b2 - b1 * dz) / D, ds = (a1 * dz - dx * a2) / D; const L = Math.hypot(du, ds); if (L > 0.04) { du *= 0.04 / L; ds *= 0.04 / L; } u += du; s += ds; } return [u, s]; };
   const flat = (which) => (u) => rollInfo(which, u).end + ROLL_BLEND + 0.006;   // where the side sheet hands over to bonnet / roof
   const flatW = flat('wing'), flatC = flat('cabin');
   const glassX = (t) => lerp(0.838, 0.668, t);
   const cowlZ = (x) => screen(x, 0)[2] + 0.042;

   // ===== Bonnet and front wings =====
   const shutXZ = [[0.883, 1.175], [0.850, 1.108], [0.810, 1.045], [0.768, cowlZ(0.768)]];
   let g = [2.02, 1.30]; const shutIn = shutXZ.map(([x, z]) => (g = inv(wing, x, z, g[0], g[1])));
   const shut = curve([[1.157, 1.141], [1.172, 1.156], [1.202, 1.172], [1.273, 1.195], [1.493, 1.216], [1.680, 1.227], [1.872, 1.236], [1.950, 1.243], ...shutIn], 6);
   // rear edge of the bonnet on the wing map, until it meets the flat part
   let uE = 2.0; { let a = 1.7, b = 2.6; for (let i = 0; i < 40; i++) { uE = (a + b) / 2; const p = wing(uE, flatW(uE)); if (p[2] > cowlZ(p[0])) a = uE; else b = uE; } }
   const endP = wing(uE, flatW(uE)), cowlEdge = [];
   { let q = shutIn[shutIn.length - 1]; for (let i = 1; i < 5; i++) { const x = lerp(0.768, endP[0], i / 5); q = inv(wing, x, cowlZ(x), q[0], q[1]); cowlEdge.push(q); } }
   const flatRow = []; for (let i = 0; i <= 90; i++) { const u = uE * (1 - i / 90); flatRow.push([u, flatW(u)]); }
   const hoodLip = [[0, 1.157, 0], [0.485, 1.152, 0.05], [0.632, 1.131, 0.06], [0.850, 1.137, 0], [1.150, 1.141, 0]];
   P('paint', wing, [...rpoly(hoodLip, false), ...shut, ...cowlEdge, ...flatRow], null, { bevel: 0.005, skirt: 0.03 });
   const hoodIn = flatRow.map(([u, s]) => { const p = wing(u, s - 0.006); return [p[0], p[2]]; }); hoodIn[hoodIn.length - 1][0] = 0;
   const cowlIn = []; for (let i = 0; i < 12; i++) { const x = endP[0] * i / 12; cowlIn.push([x, cowlZ(x)]); }
   P('paint', hoodMap, [...cowlIn, ...hoodIn], null, { bevel: 0, skirt: 0 });
   line(wing, shut);

   // Front bumper and wing share one continuous skin
   const pillarBase = [2.300, 1.350];
   const wingTopEdge = [[0.846, 0.945], [0.825, cowlZ(0.825) - 0.004], [0.785, cowlZ(0.785)]]; g = [2.25, 1.37];
   const wte = wingTopEdge.map(([x, z]) => (g = inv(wing, x, z, g[0], g[1])));
   const lampR = rpoly(T.lamp), ventEdge = [[0.920, 0.958, 0], [0.883, 0.744, 0.03], [0.868, 0.700, 0.02], [0.725, 0.651, 0.01], [0.683, 0.663, 0.02], [0.509, 0.657, 0], [0, 0.664, 0]];
   const lampOuter = lampR.slice(lampR.findIndex(p => p[0] >= 1.149), lampR.findIndex((p, i) => i > 20 && p[0] <= 0.932));
   const fogOuter = rpoly([[0.723, 0.538, 0.004], [0.803, 0.587, 0.01], [0.825, 0.597, 0.02], [1.062, 0.602, 0.03], [1.098, 0.590, 0.03], [1.130, 0.480, 0.03], [1.105, 0.446, 0.04], [1.040, 0.438, 0.03], [0.830, 0.438, 0.04], [0.792, 0.455, 0.03]]);
   const bumper = [[0, 0.648], ...rpoly([[0, 0.648, 0], [0.490, 0.641, 0.03], [0.533, 0.630, 0.03], [0.698, 0.424, 0.004], [0.780, 0.345, 0.004], [0.882, 0.340, 0], [1.190, 0.334, 0.05], [1.260, 0.352, 0.05], [1.301, 0.440, 0.05]], false).slice(1),
     ...curve(T.archF.slice().reverse(), 5), ...curve(T.doorFront.slice().reverse(), 5), pillarBase, ...wte, ...shut.slice().reverse().filter(p => p[0] > 1.157), ...lampOuter, ...rpoly(ventEdge, false)];
   P('paint', wing, bumper, [fogOuter], { bevel: 0.003, skirt: 0.014 });

   // ===== Side, roof edge and tail: one continuous skin =====
   const pillar = []; g = [2.32, 1.36];
   for (let i = 0; i <= 14; i++) { const t = i / 14 * 0.90, G = screen(glassX(t), t); let a = 2.0, b = 3.4; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (cabin(m, G[1])[2] > G[2] - 0.034) a = m; else b = m; } pillar.push([(a + b) / 2, G[1]]); }
   const headerZ = (x) => screen(x, 1)[2] - 0.004; let uR = 0; { let a = 2.6, b = 3.4; for (let i = 0; i < 40; i++) { uR = (a + b) / 2; const p = cabin(uR, flatC(uR)); if (p[2] > headerZ(p[0])) a = uR; else b = uR; } }
   const rP = cabin(uR, flatC(uR)), header = []; g = [uR, flatC(uR)];
   for (let i = 1; i <= 7; i++) { const x = lerp(rP[0], 0.655, i / 7); g = inv(cabin, x, headerZ(x) - 0.004 * i / 7, g[0], g[1]); header.unshift(g); }
   const roofRow = []; for (let i = 0; i <= 110; i++) { const u = lerp(uR, U_MAX, i / 110); roofRow.push([u, flatC(u)]); }
   const rg = U_MAX;
   const gx = (x, y, rad = 0) => { let a = 5.0, b = U_MAX; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (body(m, y)[0] > x) a = m; else b = m; } return [a, y, rad]; }; // tail: u for a given x
   const rearGlass = [[rg, 1.738, 0], gx(0.655, 1.746, 0.02), gx(0.752, 1.346, 0.012), [rg, 1.339, 0]];
   const recess = [[rg, 1.106, 0], gx(0.383, 1.106, 0.02), gx(0.445, 1.068, 0.012), gx(0.398, 0.878, 0.05), gx(0.345, 0.850, 0.05), [rg, 0.845, 0]];
   const pillarTop = curve([pillar[pillar.length - 1], lerp2(pillar[pillar.length - 1], header[0], 0.5), header[0]], 4);
   function lerp2(a, b, t) { return [lerp(a[0], b[0], t) - 0.008, lerp(a[1], b[1], t) + 0.004]; }
   const side = [...curve(T.doorFront.slice().reverse(), 5), [2.352, 1.335], [2.312, 1.334], ...pillar.slice(1), ...pillarTop.slice(1), ...header.slice(1), ...roofRow, ...rpoly(rearGlass, false), ...rpoly(recess, false),
     [rg, 0.440], ...rpoly([[rg, 0.440, 0], [5.600, 0.436, 0.1], [5.400, 0.392, 0.1], [5.215, 0.348, 0.07], [5.108, 0.400, 0.06], [5.066, 0.462, 0]], false).slice(1), ...curve(T.archR, 5).slice(1)];
   const isPillar = (p) => p[0] < uR + 0.02 && p[1] > 1.330 && !(p[0] > 2.345 && p[1] < 1.36);
   const dlo = rpoly(T.dlo), dloOut = inset(dlo, -0.012), tail = rpoly(T.tail);
   P('paint', cabin, side, [dlo, tail], { bevel: (p) => isPillar(p) && !inLoop(dloOut, p[0], p[1]) ? lerp(0.030, 0.014, smooth(uR - 0.16, uR - 0.02, p[0])) : 0.003, skirt: 0.014 });
   const roofIn = roofRow.map(([u, s]) => { const p = cabin(u, s - 0.006); return [p[0], p[2]]; }); roofIn[roofIn.length - 1][0] = 0;
   const headIn = []; for (let i = 0; i < 12; i++) { const x = rP[0] * i / 12; headIn.push([x, headerZ(x)]); }
   P('paint', roofMap, [...headIn, ...roofIn], null, { bevel: (p) => p[1] > 0.3 ? 0.014 : 0, skirt: 0.01 });
   // sunroof glass
   P('gloss', roofMap, [...rpoly([[0, 0.300, 0], [0.440, 0.285, 0.05], [0.440, -0.520, 0.05], [0, -0.520, 0]], false)], null, { off: 0.002, bevel: 0.002, skirt: 0.004 });
   R('seam', roofMap, rpoly([[0, -0.110, 0], [0.440, -0.110, 0]], false), { w: 0.010, h: 0.0035, profile: 'flat' });

   // ===== Wheel-arch flares, seams, fuel door =====
   P('paint', body, [...curve(T.flareF, 5), ...curve(T.archF.slice().reverse(), 5)], null, { off: 0.0105, bevel: 0.007, skirt: 0.03 });
   P('paint', body, [...curve(T.flareR, 5), ...curve(T.archR.slice().reverse(), 5)], null, { off: 0.0105, bevel: 0.007, skirt: 0.03 });
   line(wing, curve(T.doorFront, 5));
   line(cabin, curve([[3.412, 1.312], [3.426, 1.274], [3.468, 1.225], [3.482, 1.143], [3.472, 1.000], [3.464, 0.850], [3.456, 0.700], [3.438, 0.600], [3.409, 0.490]], 6));
   line(cabin, curve([[4.390, 1.342], [4.474, 1.301], [4.530, 1.241], [4.541, 1.133], [4.520, 1.030], [4.516, 1.015]], 6));
   line(body, curve([[2.427, 0.474], [3.409, 0.490], [4.066, 0.486], [4.094, 0.500]], 6));
   line(body, curve([[1.281, 1.104], [1.330, 1.075], [1.445, 0.961], [1.462, 0.945]], 6));
   line(body, [[0.876, 0.716], [1.265, 0.716]]);
   line(body, curve([[0.700, 0.420], [0.790, 0.413], [0.830, 0.395], [0.882, 0.343]], 5));
   line(cabin, rpoly([[4.690, 1.274, 0.02], [4.905, 1.274, 0.03], [4.985, 1.158, 0.03], [4.970, 1.122, 0.02], [4.715, 1.118, 0.03], [4.698, 1.170, 0.03]]), true, 0.0036, false);
   line(body, rpoly([[0.954, 0.922, 0.012], [1.026, 0.925, 0.012], [1.020, 0.893, 0.012], [0.952, 0.890, 0.012]]), true, 0.0024);
   const ring = (c, r, n = 20) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i / n * 6.2832), c[1] + r * Math.sin(i / n * 6.2832)]);
   [[0.945, 0.762], [6.115, 0.658], [5.603, 0.663]].forEach(p => line(body, ring(p, 0.010), true, 0.0024));
   // seams at the back: bumper top, tailgate
   line(cabin, rpoly([[5.288, 1.094, 0], [5.298, 1.030, 0.025], [5.240, 1.020, 0.05], [4.905, 0.985, 0]], false)); line(body, [[5.432, 0.566], [5.112, 0.512]]);
   line(cabin, [[5.562, 1.350], [5.592, 1.296]], false, 0.0046); line(cabin, curve([[5.608, 1.098], [5.617, 0.930], [5.618, 0.806]], 6), false, 0.0046);
   line(cabin, [gx(0.450, 1.056), gx(0.700, 1.057), [5.612, 1.057]]);

   // ===== Grille =====
   P('gloss', wing, [[0, 1.155], ...rpoly([[0, 1.155, 0], [0.485, 1.150, 0.05], [0.628, 1.129, 0.04], [0.692, 1.102, 0.03], [0.694, 1.050, 0.03], [0.656, 1.020, 0.02], [0.634, 0.948, 0], [0.596, 0.802, 0.03], [0.478, 0.755, 0.04], [0, 0.750, 0]], false).slice(1),
     ...rpoly([[0, 0.778, 0], [0.469, 0.780, 0.03], [0.573, 0.822, 0.03], [0.632, 1.081, 0.02], [0.507, 1.119, 0.04], [0, 1.123, 0]], false)], null, { off: 0.002, bevel: 0.006, skirt: 0.05 });
   const frameC = rpoly([[0, 1.1215, 0], [0.505, 1.1180, 0.04], [0.631, 1.0800, 0.02], [0.572, 0.8230, 0.035], [0.469, 0.7810, 0.03], [0, 0.7795, 0]], false);
   R('chrome', body, frameC, { w: 0.020, h: 0.013, off: -0.002 });
   P('dark', body, rpoly([[0, 1.125, 0], [0.505, 1.122, 0], [0.636, 1.082, 0], [0.576, 0.820, 0], [0.470, 0.776, 0], [0, 0.775, 0]]), null, { off: -0.055, bevel: 0, skirt: 0, step: 0.05 });
   // honeycomb, 0.1005 m column pitch x 0.0592 m row pitch
   const clipConvex = (a, b, poly) => { let t0 = 0, t1 = 1; const s = area2(poly) > 0 ? 1 : -1; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], nx = -(q[1] - p[1]) * s, ny = (q[0] - p[0]) * s, da = (a[0] - p[0]) * nx + (a[1] - p[1]) * ny, db = (b[0] - p[0]) * nx + (b[1] - p[1]) * ny; if (da < 0 && db < 0) return null; if (da < 0) t0 = Math.max(t0, da / (da - db)); else if (db < 0) t1 = Math.min(t1, da / (da - db)); } return t0 < t1 ? [[lerp(a[0], b[0], t0), lerp(a[1], b[1], t0)], [lerp(a[0], b[0], t1), lerp(a[1], b[1], t1)]] : null; };
   const honeycomb = (mat, poly, px, py, x0, yRow, o) => {
     const hf = px * 0.378, xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), k1 = Math.ceil((Math.max(...xs) - x0) / px) + 1;
     for (let k = 0; k <= k1; k++) for (let r = -30; r <= 30; r++) {
       const x = x0 + k * px, y = yRow + (r + (k & 1 ? 0.5 : 0)) * py; if (y < Math.min(...ys) - py || y > Math.max(...ys) + py) continue;
       const segs = [[[k === 0 && x0 === 0 ? 0 : x - hf, y], [x + hf, y]], [[x + hf, y], [x + px - hf, y + py / 2]], [[x + hf, y], [x + px - hf, y - py / 2]]];
       for (const [a, b] of segs) { const c = clipConvex(a, b, poly); if (c && Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) > 0.002) R(mat, body, c, Object.assign({ step: 0.05 }, o)); }
     }
   };
   honeycomb('mesh', [[-0.01, 1.1215], [0.505, 1.118], [0.631, 1.080], [0.572, 0.823], [0.469, 0.781], [-0.01, 0.7795]], 0.1005, 0.0592, 0, 0.904, { w: 0.0092, h: 0.010, off: -0.022, profile: 'bar' });
   // short bright bars either side + camera eye
   P('satin', body, rpoly([[0.440, 1.008, 0.004], [0.452, 1.013, 0], [0.618, 1.017, 0], [0.606, 0.972, 0], [0.446, 0.967, 0.004]]), null, { off: -0.004, bevel: 0.004, skirt: 0.02 });
   P('chrome', body, rpoly([[0.462, 1.018, 0.002], [0.474, 1.030, 0.004], [0.622, 1.034, 0], [0.618, 1.020, 0]]), null, { off: -0.010, bevel: 0.003, skirt: 0.02 });
   geo('dark', new THREE.CylinderGeometry(0.019, 0.022, 0.03, 20), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0.874, 2.415), false);
   geo('gloss', new THREE.SphereGeometry(0.012, 16, 10), new THREE.Matrix4().setPosition(0, 0.874, 2.427), false);

   // Body-colour "U" under the grille with its notched sides
   const U = [[0, 0.748], ...rpoly([[0, 0.748, 0], [0.479, 0.753, 0.04], [0.600, 0.801, 0.03], [0.638, 0.946, 0.004], [0.744, 0.947, 0.004], [0.740, 0.921, 0.004], [0.700, 0.905, 0.008], [0.686, 0.893, 0.006], [0.726, 0.883, 0.004], [0.721, 0.848, 0.004], [0.690, 0.838, 0.008], [0.676, 0.827, 0.006], [0.717, 0.812, 0.004], [0.710, 0.776, 0.004], [0.678, 0.764, 0.008], [0.664, 0.755, 0.006], [0.704, 0.747, 0.004], [0.701, 0.738, 0.004], [0.475, 0.712, 0.06], [0, 0.706, 0]], false).slice(1)];
   P('paint', body, U, null, { off: 0.004, bevel: 0.006, skirt: 0.03 });
   // side gills and the dark strip below
   P('trim', body, rpoly([[0, 1.00, 0], [0.70, 1.00, 0], [1.10, 0.99, 0], [1.15, 0.42, 0], [0, 0.42, 0]]), null, { off: -0.034, bevel: 0, skirt: 0, step: 0.03 });
   [[0.690, 0.894, 0.903, 0.918], [0.682, 0.829, 0.890, 0.850], [0.668, 0.757, 0.876, 0.782], [0.655, 0.694, 0.862, 0.716]].forEach(([a, b, c, d]) => R('gloss', body, [[a, b], [(a + c) / 2, (b + d) / 2 + 0.002], [c, d]], { w: 0.024, h: 0.020, off: -0.018, profile: 'ridge' }));
   R('gloss', body, [[0, 0.684], [0.50, 0.688], [0.66, 0.694]], { w: 0.012, h: 0.012, off: -0.026 });
   R('gloss', body, [[0.898, 0.956], [0.862, 0.742], [0.848, 0.700]], { w: 0.010, h: 0.020, off: -0.022 });
   [0.18, 0.56].forEach(u => { const f = frame(body, u, 0.684); geo('dark', new THREE.CylinderGeometry(0.010, 0.010, 0.012, 16), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(f.p[0], f.p[1], f.p[2] - 0.010), true); });

   // Lower intake
   P('trim', body, [[0, 0.646], ...rpoly([[0, 0.646, 0], [0.490, 0.639, 0.03], [0.531, 0.628, 0.03], [0.694, 0.424, 0], [0.594, 0.418, 0], [0.508, 0.606, 0.03], [0.466, 0.621, 0.02], [0, 0.628, 0]], false).slice(1)], null, { off: -0.004, bevel: 0.005, skirt: 0.03 });
   [[[-0.01, 0.546], [0.470, 0.5513], [0.470, 0.470], [-0.01, 0.466]], [[0.470, 0.5513], [0.535, 0.552], [0.605, 0.430], [0.575, 0.430], [0.470, 0.470]]].forEach(q => honeycomb('meshDark', q, 0.052, 0.030, 0, 0.50, { w: 0.005, h: 0.006, off: -0.026, profile: 'bar' }));
   R('gloss', body, [[0, 0.592], [0.49, 0.596]], { w: 0.008, h: 0.010, off: -0.028 });
   R('chrome', body, [[0.10, 0.556], [0.532, 0.560]], { w: 0.021, h: 0.016, off: -0.024, profile: 'ridge' });
   const plateMap = (z) => { const m = (a, b) => [a, b, z]; return m; };
   P('plate', plateMap(2.4925), rpoly([[0, 0.446, 0], [0.262, 0.446, 0.008], [0.262, 0.564, 0.008], [0, 0.564, 0]]), null, { bevel: 0.005, skirt: 0.022, step: 0.05 });
   // Skid plate
   P('silver', body, [[0, 0.451], ...rpoly([[0, 0.451, 0], [0.470, 0.455, 0.03], [0.520, 0.431, 0.03], [0.566, 0.415, 0.03], [0.692, 0.418, 0.004], [0.770, 0.346, 0.004], [0.640, 0.342, 0.05], [0, 0.332, 0]], false).slice(1)], null, { off: 0.008, bevel: 0.010, skirt: 0.05 });
   [[[0.050, 0.424], [0.205, 0.425], [0.250, 0.362], [0.030, 0.360]], [[0.290, 0.425], [0.440, 0.424], [0.530, 0.366], [0.335, 0.363]]].forEach(q => P('silverDk', body, rpoly(q.map(p => [...p, 0.012])), null, { off: 0.0112, bevel: 0, skirt: 0 }));

   // Fog lamps
   const fogIn = rpoly([[0.806, 0.574, 0.006], [0.828, 0.584, 0.02], [1.058, 0.590, 0.02], [1.080, 0.576, 0.02], [1.096, 0.490, 0.025], [1.070, 0.466, 0.02], [0.860, 0.467, 0.012], [0.832, 0.494, 0.02], [0.790, 0.545, 0.01]]);
   P('bright', body, inset(fogOuter, 0.004), [fogIn], { off: -0.001, bevel: 0.004, skirt: 0.03 });
   P('gloss', body, inset(fogIn, -0.004), null, { off: -0.030, bevel: 0, skirt: 0 });
   honeycomb('meshDark', [[0.83, 0.578], [0.965, 0.580], [0.965, 0.472], [0.862, 0.470], [0.80, 0.545]], 0.040, 0.026, 0.80, 0.525, { w: 0.004, h: 0.005, off: -0.026, profile: 'ridge' });
   R('chrome', body, ring([1.030, 0.532], 0.034, 28), { w: 0.006, h: 0.010, off: -0.022, closed: true });
   P('lens', body, ring([1.030, 0.532], 0.033, 28), null, { off: -0.018, bevel: 0.004, skirt: 0.01, step: 0.012 });
   [[0, 0], ...ring([0, 0], 0.019, 6)].forEach(([a, b]) => P('fog', body, ring([1.030 + a, 0.532 + b], 0.0078, 12), null, { off: -0.012, bevel: 0.002, skirt: 0.004, step: 0.01 }));

   // ===== Headlamps =====
   const lampG = rpoly(T.lampGlass);
   P('gloss', wing, inset(lampR, 0.002), [lampG], { off: 0.001, bevel: 0.004, skirt: 0.035, step: 0.014 });
   P('lampBack', wing, inset(lampG, -0.004), null, { off: -0.034, bevel: 0, skirt: 0 });
   P('drl', wing, rpoly(T.drl), null, { off: -0.010, bevel: 0.003, skirt: 0.014, step: 0.012 });
   P('frost', wing, rpoly(T.frost), null, { off: -0.014, bevel: 0.003, skirt: 0.014, step: 0.012 });
   R('ice', wing, curve([[0.690, 1.036], [0.927, 1.043], [0.985, 1.049], [1.018, 1.076], [1.042, 1.110]], 6), { w: 0.012, h: 0.012, off: -0.020 });
   [[0.768, 0.060], [0.868, 0.062], [0.966, 0.062]].forEach(([u, w], k) => {
     const y = 1.081 + k * 0.001, q = rpoly([[u - w / 2, y - 0.023, 0.008], [u + w / 2, y - 0.023, 0.008], [u + w / 2 + 0.004, y + 0.023, 0.008], [u - w / 2 + 0.002, y + 0.023, 0.008]]);
     R('chrome', wing, q, { w: 0.005, h: 0.012, off: -0.022, closed: true });
     P('lens', wing, inset(q, 0.002), null, { off: -0.022, bevel: 0.004, skirt: 0.01, step: 0.012 });
     [-1, 0, 1].forEach(i => P('beam', wing, rpoly([[u + i * w * 0.29 - 0.007, y - 0.013, 0.003], [u + i * w * 0.29 + 0.007, y - 0.013, 0.003], [u + i * w * 0.29 + 0.007, y + 0.013, 0.003], [u + i * w * 0.29 - 0.007, y + 0.013, 0.003]]), null, { off: -0.017, bevel: 0.002, skirt: 0.004, step: 0.01 }));
   });

   // ===== Glass =====
   const xe = (t) => glassX(t) + 0.012 - 0.008 * smooth(0.90, 1, t), half = (f, t0, t1, k = 10) => { const l = [[0, t0]]; for (let i = 0; i <= k; i++) { const t = lerp(t0, t1, i / k); l.push([f(t), t]); } l.push([0, t1]); return l; };
   const inner = half((t) => glassX(t) - 0.040, 0.085, 0.935), innerR = rpoly(inner.map((p, i) => [p[0], p[1], i === 1 || i === inner.length - 2 ? 0.03 : 0]), false);
   P('gloss', screen, [...half(xe, -0.02, 0.992), ...innerR.slice().reverse()], null, { off: 0.001, bevel: 0.002, skirt: 0.004, step: 0.03 });
   R('trim', screen, Array.from({ length: 12 }, (_, i) => [glassX(i / 11 * 0.985) + 0.018, i / 11 * 0.985]), { w: 0.050, h: 0.010, off: -0.016 });
   P('glassF', screen, innerR, null, { bevel: 0, skirt: 0, step: 0.05 });
   const cowl = (x, v) => { const s0 = screen(x, 0.01), zc = cowlZ(x); return [x, lerp(s0[1] - 0.004, hood(x, zc) - 0.016, v), lerp(s0[2], zc + 0.012, v)]; };
   P('trim', cowl, rpoly([[0, 0, 0], [0.842, 0, 0], [0.842, 1, 0], [0, 1, 0]]), null, { bevel: 0, skirt: 0, step: 0.06 });
   R('trim', screen, [[0.70, 0.030], [0.10, 0.075]], { w: 0.014, h: 0.022, mirror: false }); R('trim', screen, [[0.02, 0.026], [-0.62, 0.070]], { w: 0.014, h: 0.022, mirror: false });
   P('dark', screen, rpoly([[0, 0.94, 0], [0.12, 0.94, 0.02], [0.09, 0.80, 0.03], [0, 0.80, 0]]), null, { off: -0.02, bevel: 0.01, skirt: 0.05, step: 0.04 });

   const panes = T.panes.map(p => rpoly(p));
   P('gloss', cabin, inset(dlo, 0.004), panes, { off: -0.007, bevel: 0.002, skirt: 0.006, step: 0.022 });
   panes.forEach(p => P('glass', cabin, inset(p, -0.003), null, { off: -0.011, bevel: 0, skirt: 0, step: 0.035 }));
   R('chrome', cabin, inset(dlo, 0.006), { w: 0.014, h: 0.008, off: -0.003, closed: true });
   { const lineC = (s) => lerp(4.326, 4.318, (s - 1.35) / 0.45), src = inset(dlo, 0.012), poly = [];
     src.forEach((p, i) => { const q = src[(i + 1) % src.length], a = p[0] - lineC(p[1]), b = q[0] - lineC(q[1]); if (a >= 0) poly.push(p); if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); poly.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } });
     P('brightTrim', cabin, poly, [inset(panes[3], -0.009)], { off: -0.0045, bevel: 0.003, skirt: 0.006 }); }
   R('seam', cabin, [[3.414, 1.322], [3.459, 1.790]], { w: 0.005, h: 0.001, off: -0.007, profile: 'flat' });
   R('seam', cabin, [[4.303, 1.350], [4.272, 1.802]], { w: 0.005, h: 0.001, off: -0.007, profile: 'flat' });
   // rear window: flush dark glass out to the tailgate seam, wiper parked to the right
   P('gloss', cabin, inset([...rpoly(rearGlass, false)], -0.004).map(p => [Math.min(p[0], rg), p[1]]), [], { off: -0.012, bevel: 0, skirt: 0, step: 0.05 });
   P('glassR', cabin, rpoly([[rg, 1.734, 0], gx(0.650, 1.742, 0.02), gx(0.747, 1.350, 0.014), [rg, 1.343, 0]], false), null, { off: -0.002, bevel: 0.002, skirt: 0.006, step: 0.05 });
   const across = (x, y) => { const q = gx(Math.abs(x), y); return [x > 0 ? q[0] : 2 * rg - q[0], y]; };
   R('trim', cabin, [across(0.045, 1.398), across(-0.10, 1.401), across(-0.25, 1.401), across(-0.428, 1.398)], { w: (t) => lerp(0.030, 0.012, t), h: 0.020, mirror: false });
   { const f = frame(cabin, rg, 1.384); softBox(bk('trim'), [0.020, f.p[1], f.p[2] - 0.010], [0.032, 0.018, 0.016], { e: 0.6 }); }

   // ===== Tail =====
   const seamU = (s) => lerp(5.608, 5.593, (s - 1.104) / 0.185), split = 1.156;
   const lampPart = (gate, y0, y1) => { const e = inset(tail, 0.009), out = []; for (let i = 0; i < e.length; i++) { // clip the lens outline to one side of the seam and one height band
       out.push(e[i]); } let poly = out;
     const clip = (f) => { const o = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = f(p), b = f(q); if (a >= 0) o.push(p); if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); o.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } }); poly = o; };
     clip(p => gate ? p[0] - seamU(p[1]) - 0.0045 : seamU(p[1]) - 0.0045 - p[0]); clip(p => p[1] - y0); clip(p => y1 - p[1]); return poly; };
   P('gloss', cabin, inset(tail, 0.002), null, { off: 0.001, bevel: 0.003, skirt: 0.03 });
   [true, false].forEach(g => { P('tailDk', cabin, lampPart(g, split + 0.0015, 2), null, { off: 0.005, bevel: 0.003, skirt: 0.006 }); P('tailSmoke', cabin, lampPart(g, 0, split - 0.0015), null, { off: 0.005, bevel: 0.003, skirt: 0.006 }); });
   P('tailBar', cabin, rpoly([[5.955, 1.268, 0.004], [5.862, 1.268, 0.008], [5.816, 1.211, 0.03], [5.612, 1.207, 0], [5.614, 1.165, 0], [5.882, 1.163, 0.02]]), null, { off: 0.0062, bevel: 0.002, skirt: 0.004, step: 0.014 });
   P('tailBar', cabin, rpoly([[5.588, 1.206, 0], [5.493, 1.208, 0.02], [5.483, 1.264, 0.006], [5.430, 1.262, 0.006], [5.438, 1.163, 0.018], [5.592, 1.163, 0]]), null, { off: 0.0062, bevel: 0.002, skirt: 0.004, step: 0.014 });
   P('tail', cabin, rpoly([[5.422, 1.272, 0], [5.366, 1.266, 0.03], [5.280, 1.238, 0.02], [5.260, 1.218, 0.015], [5.277, 1.161, 0.004], [5.430, 1.161, 0]]), null, { off: 0.0058, bevel: 0.002, skirt: 0.004, step: 0.014 });
   [1.222, 1.194].forEach(s => R('tailDk', cabin, [[5.392, s], [5.330, s - 0.001]], { w: 0.007, h: 0.002, off: 0.0060 }));
   [1.140, 1.121].forEach(s => { R('smokeLt', cabin, [[5.628, s], [5.835 + (s - 1.121) * 0.9, s]], { w: 0.009, h: 0.0015, off: 0.0052 }); R('smokeLt', cabin, [[5.452, s], [5.588, s]], { w: 0.009, h: 0.0015, off: 0.0052 }); });

   // number-plate recess under the handle ridge
   const recDepth = (y) => 0.004 + 0.036 * smooth(0.845, 0.925, y) + 0.024 * smooth(0.93, 1.10, y);
   const recMap = (a, b) => { const lo = body(a, 0.845), hi = body(a, 1.120), k = (b - 0.845) / 0.275; return [lerp(lo[0], hi[0], k), b, lerp(lo[2], hi[2], k) + recDepth(b)]; };
   P('paint', recMap, inset(rpoly(recess, false), -0.010).map(p => [Math.min(p[0], rg), p[1]]), null, { bevel: 0, skirt: 0 });
   const plZ = (y) => recMap(rg, y)[2] - 0.016, pz0 = plZ(0.927), pz1 = plZ(1.050);
   P('plate', (a, b) => [-a, b, lerp(pz0, pz1, (b - 0.927) / 0.123)], rpoly([[0, 0.927, 0], [0.272, 0.927, 0.008], [0.272, 1.050, 0.008], [0, 1.050, 0]]), null, { bevel: 0.004, skirt: 0.014, step: 0.05 });
   { const path = rpoly(recess, false), n = path.length - 1, wall = (t, v) => { const f = Math.max(0, Math.min(n - 1e-6, t * n)), i = Math.floor(f), q = [lerp(path[i][0], path[i + 1][0], f - i), lerp(path[i][1], path[i + 1][1], f - i)], a = body(...q), b = recMap(...q); return [a[0], a[1], lerp(a[2] + 0.004, b[2] + 0.002, v)]; };
     for (let k = 0; k < n; k++) { const m = (t, v) => wall((k + t) / n, v); const A = m(0, 0), Bp = m(1, 0), C = m(1, 1), D = m(0, 1); let nn = V.unit(V.cross(V.sub(Bp, A), V.sub(D, A))); const inw = [-(A[0] + Bp[0]) / 2, 0.98 - (A[1] + Bp[1]) / 2, 0], ok = V.dot(nn, inw) > 0; if (!ok) nn = nn.map(v => -v); bk('wallPaint').add([A, Bp, C, D], [nn, nn, nn, nn], ok ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2], true); } }
   geo('dark', new THREE.CylinderGeometry(0.013, 0.015, 0.030, 18), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0.135, 1.092, body(rg, 1.10)[2] + 0.020), false);

   // black load-sill step between tailgate and bumper
   { const sill = (a, b) => { const k = clamp01((b - 0.688) / 0.050), lo = body(a, 0.686), hi = body(a, 0.738); return b > 0.738 ? body(a, b) : [lerp(lo[0], hi[0], k), b, lerp(lo[2], hi[2], k)]; };
     P('trim2', sill, rpoly([[rg, 0.741, 0], gx(0.706, 0.733, 0.006), gx(0.752, 0.803, 0), gx(0.786, 0.806, 0), gx(0.746, 0.698, 0.03), [rg, 0.686, 0]]), null, { off: 0.013, bevel: 0.003, skirt: 0.03, step: 0.012 }); }
   // bumper: bright strip, reflectors with louvres, body-colour lower guard
   P('finPaint', body, rpoly([[rg, 0.606, 0], [5.818, 0.608, 0.03], [5.672, 0.500, 0.01], [5.598, 0.437, 0.004], [rg, 0.440, 0]]), null, { off: 0.0055, bevel: 0.006, skirt: 0.03 });
   P('finPaint', body, rpoly([[6.150, 0.443, 0], [6.150, 0.486, 0.012], [5.876, 0.506, 0.03], [5.815, 0.488, 0.03], [5.760, 0.443, 0]]), null, { off: 0.0095, bevel: 0.006, skirt: 0.01 });
   R('seam', body, curve([[6.205, 0.602], [6.207, 0.520], [6.185, 0.442]], 6), { w: 0.0036, h: 0.0008, off: 0.0057, profile: 'flat' });
   P('gloss', body, rpoly([[5.772, 0.616, 0], [5.488, 0.618, 0.01], [5.444, 0.510, 0.01], [5.662, 0.512, 0]]), null, { off: 0.0015, bevel: 0.002, skirt: 0.02 });
   P('reflector', body, rpoly([[5.768, 0.612, 0.002], [5.494, 0.613, 0.006], [5.482, 0.588, 0.002], [5.736, 0.587, 0.002]]), null, { off: 0.005, bevel: 0.002, skirt: 0.004 });
   [0.574, 0.558, 0.542, 0.526].forEach((s, i) => R('trim', body, [[5.720 - i * 0.017, s], [5.478 - i * 0.006, s]], { w: 0.009, h: 0.010, off: 0.001, profile: 'ridge' }));
   R('bright', body, rpoly([[rg, 0.616, 0], [5.815, 0.618, 0.03], [5.669, 0.508, 0.012], [5.436, 0.503, 0.016], [5.482, 0.624, 0.006]], false), { w: 0.018, h: 0.009, off: 0.001 });

   // ===== Roof spoiler, shark fin =====
   { const te = (a) => 1.816 - 0.038 * Math.pow(a / 0.67, 2.4), teZ = (x) => -2.238 + 0.090 * Math.pow(Math.abs(x) / 0.67, 2.2);
     const spoil = (x, z) => { const a = Math.abs(x), k = smooth(-1.99, -2.15, z); return [x, lerp(roof(x, z) - 0.012 * (1 - smooth(-1.96, -2.02, z)), te(a), k) + 0.004, z]; }; spoil.flip = true;
     const edge = []; for (let i = 0; i <= 14; i++) { const x = 0.655 * i / 14; edge.push([x, teZ(x)]); }
     P('paint', spoil, [[0, -1.950], [0.640, -1.950], [0.692, -2.035], [0.682, -2.100], ...edge.reverse()], null, { bevel: (p) => p[1] > -1.96 ? 0.002 : 0.010, skirt: (p) => p[1] > -1.96 ? 0.01 : lerp(0.018, 0.024, smooth(0.62, 0.68, p[0])) });
     line(cabin, curve([[5.560, 1.752], [5.500, 1.800], [5.470, 1.850], [5.470, 1.900]], 6), false, 0.0042);
     // dark underside, sloping back to the top of the glass
     const under = (x, v) => { const a = Math.abs(x), y0 = te(a) - 0.026, z0 = teZ(x) + 0.004, q = gx(Math.min(a, 0.66), 1.716), g = body(q[0], 1.716); return [x, lerp(y0, 1.716 - 0.006 * (a > 0.6 ? -(a - 0.6) * 8 : 0), v), lerp(z0, g[2] - 0.006, v)]; };
     sheet(bk('trim2'), under, 24, 2, { u0: 0, u1: 0.655 });
     P('dark', under, rpoly([[0, 0.12, 0], [0.200, 0.12, 0.02], [0.180, 0.70, 0.02], [0, 0.70, 0]]), null, { off: 0.004, bevel: 0.003, skirt: 0.004, step: 0.03 }); P('reflector', under, rpoly([[0, 0.28, 0], [0.165, 0.28, 0], [0.160, 0.52, 0], [0, 0.52, 0]]), null, { off: 0.0075, bevel: 0.001, skirt: 0.004, step: 0.03 });
     // fin: slim blade, steep at the back, long slope to the front
     const fin = (a, h) => { const an = -a * Math.PI * 2, y0 = roof(0, -1.83) - 0.004, zf = lerp(-1.745, -1.900, Math.pow(h, 0.50)), zb = lerp(-1.928, -1.920, h), w = lerp(0.052, 0.008, Math.pow(h, 0.45)), c = Math.cos(an), s = Math.sin(an); return [w * s * (0.55 - 0.45 * c), lerp(y0, 1.944, h), lerp(zb, zf, 0.5 + 0.5 * c)]; };
     sheet(bk('finPaint'), fin, 28, 14, { mirror: false, v1: 0.995 }); }

   // ===== Roof rails =====
   { const s = new THREE.Shape(), top = curve([[-1.900, 1.840], [-1.850, 1.880], [-1.765, 1.904], [-1.350, 1.930], [-0.900, 1.938], [-0.560, 1.938], [-0.330, 1.932], [-0.150, 1.912], [-0.050, 1.880], [0.040, 1.838]], Q > 1.5 ? 4 : 18);
     s.moveTo(top[0][0], 1.835); top.forEach(p => s.lineTo(p[0], p[1])); s.lineTo(0.04, 1.835); s.closePath();
     const hole = (a, b, ya, yb) => { const h = new THREE.Path(), up = top.filter(p => p[0] > a + 0.03 && p[0] < b - 0.03); h.moveTo(a, 1.840); h.lineTo(b, 1.840); up.slice().reverse().forEach(p => h.lineTo(p[0], p[1] - 0.019)); h.closePath(); return h; };
     s.holes.push(hole(-1.700, -1.040), hole(-0.960, -0.330));
     const gx = new THREE.ExtrudeGeometry(s, { depth: 0.034, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 6 });
     geo('rail', gx, new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)).setPosition(0.648, 0, 0), true); }

   // ===== Door mirrors =====
   { const M = [1.072, 1.374, 0.560], A = [0.128, 0.094, 0.082];
     const shell = (a, t) => { const an = -a * Math.PI * 2, yn = t, k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(yn), 2.8)), 1 / 2.8), sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
       const c = sp(Math.cos(an), 0.62), s = sp(Math.sin(an), 0.75), kx = lerp(1, k, yn > 0 ? 1 : 0.55), out = smooth(-0.9, 1.1, c * kx);
       const x = M[0] + A[0] * c * kx, y = M[1] + A[1] * yn * (yn > 0 ? 1.06 - 0.40 * out : 1 - 0.18 * out), z = M[2] + A[2] * s * k * (s > 0 ? 1 : 0.55) - 0.055 * out * out;
       return [x, y, z]; };
     const n = Math.round(48 / Math.sqrt(Q)), sh = (mat, v0, v1, m) => sheet(bk(mat), shell, n, Math.max(3, Math.round(m / Math.sqrt(Q))), { v0, v1 });
     sh('mcap', -0.42, 0.9995, 22); { const q = shell(0, 1); softBox(bk('mcap'), [q[0], q[1] - 0.0030, q[2]], [0.022, 0.0046, 0.018], { e: 1, nu: 12, nv: 6, mirror: true }); } sh('gloss', -0.9995, -0.43, 10);
     R('seam', shell, [[0.50, -0.30], [0.75, -0.30], [1.0, -0.30], [1.06, -0.30]], { w: 0.0045, h: 0.001, profile: 'flat', step: 0.01 });
     R('gloss', shell, curve([[0.86, 0.13], [0.92, 0.16], [1.0, 0.18], [1.08, 0.18]], 6), { w: 0.014, h: 0.002, step: 0.01 }); R('amber', shell, curve([[0.88, 0.14], [0.94, 0.165], [1.0, 0.18], [1.07, 0.18]], 6), { w: 0.007, h: 0.004, step: 0.01 });
     P('gloss', (a, b) => [M[0] - a, M[1] + b, M[2] - 0.046 - 0.10 * Math.max(0, -a)], rpoly([[-0.118, -0.082, 0.04], [0.120, -0.086, 0.04], [0.120, 0.082, 0.05], [-0.100, 0.064, 0.05]]), null, { bevel: 0.006, skirt: 0.03, step: 0.04 });
     P('mirror', (a, b) => [M[0] - a, M[1] + b, M[2] - 0.052 - 0.10 * Math.max(0, -a)], rpoly([[-0.100, -0.062, 0.03], [0.100, -0.066, 0.03], [0.100, 0.066, 0.03], [-0.085, 0.048, 0.03]]), null, { bevel: 0.002, skirt: 0, step: 0.04 });
     // stalk: from the door skin up to the housing
     const base = [[2.525, 1.246], [2.640, 1.236], [2.622, 1.166], [2.590, 1.160]].map(p => V.mad(cabin(...p), frame(cabin, ...p).n, -0.004)), tip = [[0.985, 1.296, 0.625], [1.030, 1.296, 0.560], [1.030, 1.284, 0.535], [0.965, 1.284, 0.560]];
     const mid = base.map((p, i) => [lerp(p[0], tip[i][0], 0.45) + 0.022, lerp(p[1], tip[i][1], 0.45) - 0.004, lerp(p[2], tip[i][2], 0.45)]);
     const ringP = [base, mid, tip], pos = [], nor = [], idx = [];
     for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const a = ringP[r][i], b = ringP[r][(i + 1) % 4], c = ringP[r + 1][(i + 1) % 4], d = ringP[r + 1][i]; let nn = V.unit(V.cross(V.sub(b, a), V.sub(d, a))); const ctr = [0, 1, 2].map(k => (ringP[r][0][k] + ringP[r][2][k] + ringP[r + 1][0][k] + ringP[r + 1][2][k]) / 4), out = V.dot(nn, V.sub([0, 1, 2].map(k => (a[k] + b[k] + c[k] + d[k]) / 4), ctr)) > 0; if (!out) nn = nn.map(v => -v); const o = pos.length; pos.push(a, b, c, d); nor.push(nn, nn, nn, nn); if (out) idx.push(o, o + 1, o + 2, o, o + 2, o + 3); else idx.push(o, o + 2, o + 1, o, o + 3, o + 2); }
     bk('stalk').add(pos, nor, idx, true); }

   // ===== Door handles =====
   [[3.312, 1.158], [4.244, 1.192]].forEach(([u, s]) => { const f = frame(cabin, u, s), p = V.mad(f.p, f.n, 0.017); softBox(bk('hand'), p, [0.014, 0.0185, 0.120], { e: 0.62, nu: 32, nv: 16, mirror: true, shape: (x, y, z) => [x - 0.012 * Math.pow(z / 0.120, 2), y, z] }); });

   // ===== Side steps, sills, mud flaps =====
   { const top = (a, b) => [b, 0.388 - 0.012 * smooth(0.90, 0.99, b), a]; top.flip = false;
     const plan = rpoly([[0.850, 0.860, 0], [0.850, 0.950, 0.02], [0.800, 0.9786, 0.05], [-0.800, 0.9786, 0.05], [-0.905, 0.955, 0.03], [-0.905, 0.860, 0]]);
     const pm = top;
     P('paint', pm, plan, null, { bevel: 0.012, skirt: 0.036, step: 0.04 });
     P('trim', pm, rpoly([[0.720, 0.870, 0], [0.700, 0.958, 0.03], [-0.780, 0.958, 0.03], [-0.800, 0.870, 0]]), null, { off: 0.003, bevel: 0.002, skirt: 0.004, step: 0.05 });
     for (let i = 0; i < 4; i++) R('dark', pm, [[0.66, 0.892 + i * 0.017], [-0.74, 0.892 + i * 0.017]], { w: 0.006, h: 0.003, off: 0.005 });
     box('trim', [0.88, 0.340, -0.04], [0.16, 0.05, 1.66], true); }
   box('trim', [0.868, 0.400, 0.872], [0.15, 0.22, 0.018], true, -0.06); box('trim', [0.858, 0.385, -1.955], [0.20, 0.27, 0.018], true, -0.05);

   // ===== Wheel houses, floor, underbody =====
   [AXLE_F, AXLE_R].forEach(z => { const c = new THREE.CylinderGeometry(0.535, 0.535, 0.40, 40, 1, true, -Math.PI * 0.08, Math.PI * 1.16); c.rotateZ(Math.PI / 2); c.scale(1, 1, 1); geo('well', c, new THREE.Matrix4().setPosition(0.735, 0.40, z), true); box('well', [0.52, 0.62, z], [0.03, 0.76, 1.10], true); });
   box('dark', [0, 0.40, 0], [1.02, 0.33, 4.40], false); box('dark', [0, 0.52, -0.02], [1.76, 0.30, 1.76], false); box('dark', [0, 0.78, 1.62], [1.00, 0.50, 1.26], false);
   box('dark', [0, 0.92, 0.985], [1.62, 0.66, 0.05], false); box('dark', [0, 0.69, -0.62], [1.70, 0.05, 3.10], false);
   geo('dark', new THREE.CylinderGeometry(0.045, 0.045, 1.5, 12), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(0, 0.36, AXLE_R), false); geo('dark', new THREE.SphereGeometry(0.13, 16, 12), new THREE.Matrix4().setPosition(0, 0.365, AXLE_R), false);
   box('dark', [0, 0.2475, 1.85], [0.60, 0.025, 0.70], false, 0.0); box('dark', [0, 0.27, 0.4], [0.30, 0.07, 1.6], false);
   geo('dark', new THREE.CylinderGeometry(0.034, 0.034, 0.16, 20, 1, true), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0.52, 0.395, -2.36), false);

   return B;
 }

 // ---------- 20-inch wheel ----------
 function buildWheel(Q) {
   const B = {}, bk = (k) => B[k] || (B[k] = new Bucket()), r = 0.400, seg = Math.round(96 / Math.sqrt(Q));
   const lathe = (mat, pts, s = seg) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s); g.rotateZ(-Math.PI / 2); g.computeVertexNormals(); bk(mat).addGeometry(g); }; // x = outboard
   // tyre: bead -> sidewall -> shoulder -> tread with grooves
   const half = [[0.283, 0.118], [0.292, 0.129], [0.310, 0.138], [0.334, 0.1425], [0.346, 0.1420], [0.349, 0.1395], [0.353, 0.1412], [0.366, 0.1385], [0.379, 0.1320], [0.388, 0.1230], [0.3945, 0.1080]];
   const tread = [[0.3965, 0.094], [0.3985, 0.080]]; [0.074, 0.028].forEach((c) => { tread.push([0.3990, c + 0.006], [0.3885, c + 0.004], [0.3885, c - 0.004], [0.4000, c - 0.006]); });
   const prof = [...half, ...tread]; lathe('rubber', [...prof.slice().reverse().map(p => [p[0], -p[1]]).reverse(), ...prof.slice().reverse()].map(p => [Math.min(p[0], r), p[1]]));
   // tread sipes
   const n = Q > 1.5 ? 24 : 72; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; [[0.110, 0.024, 0.3932, 0.16], [0.051, 0.030, 0.4002, 0.22], [0, 0.030, 0.4004, -0.22], [-0.051, 0.030, 0.4002, 0.22], [-0.110, 0.024, 0.3932, 0.16]].forEach(([x, w, rr, sk], k) => { const g = new THREE.PlaneGeometry(w, 0.0042); g.rotateX(-Math.PI / 2); g.rotateY(sk); if (Math.abs(x) > 0.1) g.rotateZ(-Math.sign(x) * 0.36); g.translate(x, rr + 0.0004, 0); g.rotateX(a + (k & 1) * 0.03); bk('dark').addGeometry(g); }); }
   // rim lip and barrel
   lathe('alloy', [[0.262, 0.094], [0.266, 0.108], [0.274, 0.119], [0.281, 0.1215], [0.2855, 0.119], [0.2855, 0.110]]);
   lathe('alloyDk', [[0.232, -0.10], [0.240, -0.02], [0.252, 0.060], [0.262, 0.096]]);
   lathe('dark', [[0.02, -0.02], [0.16, -0.02], [0.24, -0.09]]);
   lathe('disc', [[0.075, 0.010], [0.176, 0.010], [0.178, 0.004], [0.178, -0.006]]); { const c = new THREE.BoxGeometry(0.05, 0.15, 0.075); c.translate(0.012, 0, -0.165); bk('caliper').addGeometry(c); }
   // 12 blades in 6 mirrored pairs, each with a machined face and a deep flank
   const st = [[0.050, 0.0135, 0.072], [0.085, 0.0145, 0.079], [0.120, 0.0170, 0.087], [0.155, 0.0215, 0.094], [0.190, 0.0270, 0.100], [0.225, 0.0335, 0.105], [0.250, 0.0385, 0.109], [0.268, 0.0430, 0.111]];
   for (let k = 0; k < 12; k++) {
     const hand = k & 1 ? 1 : -1, a0 = (Math.floor(k / 2) + 0.5) * Math.PI / 3 + hand * 0.248;
     const ringAt = ([rr, w, x], i) => { const t = i / (st.length - 1), sway = hand * 0.007 * Math.sin(t * Math.PI), ridge = hand * w * lerp(-0.15, 0.62, smooth(0, 0.75, t));
       const pt = (d, xx) => { const y = rr, z = d + sway; const c = Math.cos(a0), s = Math.sin(a0); return [xx, y * c - z * s, y * s + z * c]; };
       return [pt(-w, x - 0.050), pt(-w, x - (hand > 0 ? 0.002 : 0.015)), pt(ridge, x + 0.004), pt(w, x - (hand > 0 ? 0.015 : 0.002)), pt(w, x - 0.050)]; };
     const rings = st.map(ringAt), face = hand > 0 ? 1 : 2;
     for (let f = 0; f < 4; f++) { const pos = [], idx = []; rings.forEach(q => pos.push(q[f], q[f + 1])); for (let i = 0; i < rings.length - 1; i++) { const o = i * 2; idx.push(o, o + 1, o + 3, o, o + 3, o + 2); }
       const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); g.setIndex(idx); g.computeVertexNormals();
       const N = g.attributes.normal; let sx = 0; for (let i = 0; i < N.count; i++) sx += f === 1 || f === 2 ? N.getX(i) : 0; if ((f === 1 || f === 2) && sx < 0) flipG(g); bk(f === face ? 'alloy' : f === 1 || f === 2 ? 'alloyMid' : 'alloyDk').addGeometry(g); }
   }
   // hub, plain cap, 6 lug nuts
   lathe('alloyMid', [[0.0, 0.078], [0.036, 0.078], [0.040, 0.074], [0.056, 0.070], [0.090, 0.060], [0.096, 0.030]], 48); lathe('alloy', [[0.034, 0.080], [0.037, 0.0835], [0.041, 0.0835], [0.044, 0.078]], 48); lathe('alloyDk', [[0.0, 0.0825], [0.026, 0.0820], [0.034, 0.0790]], 40);
   for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, g = new THREE.CylinderGeometry(0.0105, 0.0115, 0.026, 6); g.rotateZ(-Math.PI / 2); g.translate(0.072, Math.cos(a) * 0.070, Math.sin(a) * 0.070); bk('chrome').addGeometry(g); }
   return B;
 }
return{buildCar,buildWheel}})(T);

/* what each surface of the model is in the game: flag of the car shader, colour, how much open sky it sees, 1 if it is seen from both sides */
const CASTM={paint:[1,'#ffffff',1],mcap:[1,'#ffffff',1],hand:[1,'#ffffff',1],finPaint:[1,'#ffffff',1],wallPaint:[1,'#ffffff',.75,1],gloss:[3,'#0d1013',1],stalk:[3,'#0b0d10',.8,1],trim:[0,'#15181c',.9],trim2:[0,'#0c0e11',.7,1],dark:[0,'#07080a',.35],well:[0,'#0a0b0c',.25,1],seam:[0,'#141518',.45],seamLt:[0,'#6d6f73',.8],
 chrome:[6,'#dfe3e8',1],bright:[6,'#e4e6e8',1],brightTrim:[6,'#eef0f0',1],satin:[6,'#c3c6c9',1],mesh:[6,'#c6cacf',.85],meshDark:[0,'#2b2f34',.7],silver:[0,'#d2d4d6',1],silverDk:[0,'#a5a8ab',.9],plate:[0,'#101317',.9],rail:[0,'#2a2d31',1],mirror:[9,'#0a0c0e',1],
 lampBack:[3,'#0b0d10',.7],lens:[5,'#b9c2ca',1],beam:[5,'#f2f6fa',1],drl:[5,'#f4f8fb',1],fog:[5,'#fff6e0',1],frost:[0,'#9a9ea1',1],ice:[6,'#c4d2e4',1],amber:[7,'#ff9418',1],
 tailBar:[4,'#ff2a1e',1],tail:[4,'#8e0f14',1],tailDk:[3,'#380c13',1],tailSmoke:[3,'#24262a',1],smokeLt:[5,'#d9dcde',1],reflector:[0,'#7a1210',1],glassR:[3,'#0c1015',1],
 rubber:[0,'#1a1b1c',1,1],alloy:[2,'#ffffff',1],alloyMid:[2,'#a3a3a2',.95],alloyDk:[2,'#4a4b4d',.6,1],disc:[6,'#8d8986',.6,1],caliper:[0,'#3b2320',.6]};
/* pour the finished panels into a Skin: the body faces -z here, so everything is turned half round. Glass goes to its own skin, with its rim marked */
/* with a steel bumper the plastic one, the corners of the wings under it and the bright grille come off; with the tube step the plastic one */
const castDrop=(cf,k,x,y,z)=>{x=Math.abs(x);const bar=cf.fb===1||cf.fb===2;if(bar&&(z<-1.70&&y<.795||z<-2.2&&x<.70&&y<1.135&&y>.755&&(k==='mesh'||k==='satin'||k==='chrome')))return true;if(cf.rb&&z>1.76&&y<.722&&k!=='dark'&&k!=='well')return true;if(cf.rf&&k==='rail')return true;return cf.sd&&y<.40&&x>.80&&z>-.95&&z<1.0&&(k==='paint'||k==='trim'||k==='dark')};
function castPour(S0,ao,k,b,dx=0,turn=-1,cf=null){const M=cf&&cf.fl===1&&(k==='mcap'||k==='hand')?CASTM.gloss:CASTM[k],[f,c,o,two]=M,A=S0.p.length/3,n=b.p.length/3;col.set(c);for(const s of two?[1,-1]:[1]){const o0=S0.p.length/3;for(let i=0;i<n;i++){const y=b.p[i*3+1],ny=b.n[i*3+1]*s;let z=b.p[i*3+2]*turn;/* the floor ends behind the wheels when nothing hides it */if(cf&&(cf.fb===1||cf.fb===2)&&z<-1.75&&y<.60&&(k==='dark'||k==='well'))z=-1.30;if(cf&&cf.rb&&z>1.75&&y<.60&&(k==='dark'||k==='well'))z=1.30;S0.p.push(b.p[i*3]*turn+dx,y,z);S0.n.push(b.n[i*3]*turn*s,ny,b.n[i*3+2]*turn*s);S0.c.push(col.r,col.g,col.b);S0.f.push(f);ao.push(o*(turn<0?clamp(1.04-Math.max(0,-ny)*.40-sm(.46,.28,y)*.22,.1,1):1),0)}for(let i=0;i<b.i.length;i+=3)if(cf&&castDrop(cf,k,...[0,1,2].map(e=>turn*(e===1?turn:1)*(b.p[b.i[i]*3+e]+b.p[b.i[i+1]*3+e]+b.p[b.i[i+2]*3+e])/3)))continue;else s>0?S0.i.push(b.i[i]+o0,b.i[i+1]+o0,b.i[i+2]+o0):S0.i.push(b.i[i]+o0,b.i[i+2]+o0,b.i[i+1]+o0)}return A}
function castInto(S0,S1,cf){const B=CAST.buildCar(2.2),ao=[];for(const k in B){const b=B[k];if(k==='glass'||k==='glassF'){const o=S1.p.length/3;for(let i=0;i<b.p.length;i+=3){S1.p.push(-b.p[i],b.p[i+1],-b.p[i+2]);S1.n.push(-b.n[i],b.n[i+1],-b.n[i+2]);S1.c.push(0,0,0);S1.f.push(b.e[i/3])}for(const i of b.i)S1.i.push(i+o)}else castPour(S0,ao,k,b,0,-1,cf)}
 /* a dark lining a finger behind the paint, from a coarser sheet, so that the shell is not hollow when looked into */
 {const b=CAST.buildCar(5,1).paint,o=S0.p.length/3;col.set('#15181b');for(let i=0;i<b.p.length;i+=3){const x=b.n[i],y=b.n[i+1],z=b.n[i+2];S0.p.push(-b.p[i]+x*.012,b.p[i+1]-y*.012,-b.p[i+2]+z*.012);S0.n.push(x,-y,z);S0.c.push(col.r,col.g,col.b);S0.f.push(0);ao.push(.42,0)}for(let i=0;i<b.i.length;i+=3)if(!castDrop(cf,'paint',...[0,1,2].map(e=>(e===1?1:-1)*(b.p[b.i[i]*3+e]+b.p[b.i[i+1]*3+e]+b.p[b.i[i+2]*3+e])/3)))S0.i.push(b.i[i]+o,b.i[i+2]+o,b.i[i+1]+o)}
 return ao}
/* its own twelve-spoke 20-inch wheel, worn with the road tyre; better brakes show as a coloured caliper */
const castWheel=bk=>once('castWheel'+bk,()=>{const B=CAST.buildWheel(2),S0=new Skin(),ao=[];for(const k in B)castPour(S0,ao,k,B[k],0,1);if(bk){col.set(['','#c2261d','#e0a312','#c2261d'][bk]);const n=B.caliper.p.length/3;let o=0;for(const k in B){if(k==='caliper')break;o+=B[k].p.length/3*(CASTM[k][3]?2:1)}for(let i=o;i<o+n;i++){S0.c[i*3]=col.r;S0.c[i*3+1]=col.g;S0.c[i*3+2]=col.b}}return S0.geoA(ao)});
/* a surface without drawn seams: the model has its own */
const castMap=()=>{const c=document.createElement('canvas');c.width=c.height=4;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,4,4);const x=new T.CanvasTexture(c);x.flipY=false;return x};
/* true size, no trail stance: 4985 x 1980 x 1945 mm, wheelbase 2850. Under the bonnet it is the LIND 300. The outline below is what parts, cabin and collisions go by */
CARS.shonkhor={cast:1,mn:'LIND 300 S',en:'LIND 300 S',c:'V6 дизель, үйлдвэрийн төрх',ce:'V6 diesel, factory look',zf:-1.45,zr:1.40,ht:.822,wr:.40,f:-2.4925,t:2.4925,hw:.955,si:.40,be:1.335,ho:[1.20,1.345],co:-.95,ws:-.40,ro:1.885,rb:[2.30,2.08],tu:.32,r:.13,ex:2.6,fb:.05,fw:.030,sp:[.25,1.09,1.80],prof:[[.30,.05],[.42,.025],[.58,.006],[.85,0],[1.0,.002],[1.10,.008],[1.20,.022],[1.28,.046],[1.34,.066]],nose:[[.30,.06],[.45,0],[.62,0],[.80,.02],[1.0,.045],[1.13,.07]],nc:.30,fc:0,dome:1,yo:0,
 mass:2550,eng:'v6d',kw:225,nm:700,rl:[800,4400,2900],gr:[4.9,3.2,2.1,1.5,1.0,.75],fd:3.3,lo:2.7,vm:52,tank:110,l100:11,wade:.76,cy:.74,sus:1,lock:1,ax:'i'};
CARK.push('shonkhor');FACE.shonkhor=()=>{};
