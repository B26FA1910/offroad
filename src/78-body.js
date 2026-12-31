/* ================= The cars: their measures, and its outline as a distance field ================= */
/* Forward is -z, y = 0 is the ground under standard tyres. All lengths in metres.
   zf zr axles, ht half track, wr tyre radius, f t nose and tail, hw half width, si sill, be belt, ho bonnet height [nose, cowl], co base and ws top of the windscreen, ro roof, rb rear glass [base, top],
   tu lean of the side glass, r corner radius, ex squareness of the arches, fw how far the arches stand out, sp pillars behind each side window, prof how the door skin leans in by height, nose the same for the front, nc how round the front is seen from above */
/* true size: 4985 x 1980 x 1945 mm, wheelbase 2850. The outline is what parts, cabin and collisions go by; the panels themselves are in 83-cast */
const CARS={shonkhor:{mn:'LIND 300 S',en:'LIND 300 S',c:'V6 дизель, үйлдвэрийн төрх',ce:'V6 diesel, factory look',zf:-1.45,zr:1.40,ht:.822,wr:.40,f:-2.4925,t:2.4925,hw:.955,si:.40,be:1.335,ho:[1.20,1.345],co:-.95,ws:-.40,ro:1.885,rb:[2.30,2.08],tu:.32,r:.13,ex:2.6,fb:.05,fw:.030,sp:[.25,1.09,1.80],prof:[[.30,.05],[.42,.025],[.58,.006],[.85,0],[1.0,.002],[1.10,.008],[1.20,.022],[1.28,.046],[1.34,.066]],nose:[[.30,.06],[.45,0],[.62,0],[.80,.02],[1.0,.045],[1.13,.07]],nc:.30,fc:0,dome:1,
 mass:2550,eng:'v6d',kw:225,nm:700,rl:[800,4400,2900],gr:[4.9,3.2,2.1,1.5,1.0,.75],fd:3.3,lo:2.7,vm:52,tank:110,l100:11,wade:.76,cy:.74,sus:1,lock:2,ax:'i'}};
const CARK=['shonkhor'];
const pnorm=(a,b,e)=>Math.pow(Math.pow(Math.abs(a),e)+Math.pow(Math.abs(b),e),1/e);
/* piecewise straight, gently rounded */
const pol=(p,v)=>{if(v<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(v<p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0])}return p[p.length-1][1]};
/* the solid shape, and the hollow shell with its openings */
function bodyF(s){const{f,t,hw,si,be,co,ws,ro,rb,tu,ex,bed}=s,[h0,h1]=s.ho,arch=s.wr+.100,ws1=ws-co,wsy=ro-be,wl=Math.hypot(ws1,wsy),rs=rb[0]-rb[1],rl1=Math.hypot(rs,wsy),tl=Math.hypot(tu,1),in0=s.open?.02:.045,cabR=bed?rb[0]:t;
 const top=(z,a)=>{if(z<co)return lerp(h0,h1,sm(f,co,z)*.4+(z-f)/(co-f)*.6);return bed&&z>cabR?bed:be};
 /* bonnet: raised wings and a dome or scoop between them */
 const hood=(z,a)=>{const k=sm(co+.05,co-.12,z);if(!k)return 0;let y=s.fc*sm(hw*.60,hw*.74,a);if(s.dome){const w=s.dome>1?.36:.42;y+=(s.dome>1?.030:.018)*sm(w+.05,w-.03,a)*sm(f+.10,f+.34,z)*(s.dome===2?sm(-.02,.05,a-.07)*.6+.4:1);if(s.dome===3)y+=.050*sm(.27,.22,a)*sm(f+.42,f+.50,z)*sm(co+.0,co-.34,z)}return y*k};
 const mk=low=>(x,y,z)=>{const a=Math.abs(x),e0=(z-f)/.55,e1=(t-z)/.55,plan=hw-(e0<1?.045*(1-e0)*(1-e0):0)-(e1<1?.035*(1-e1)*(1-e1):0);
  let d=a-plan+pol(s.prof,y);const c=(a/hw),c2=c*c;d=smax(d,y-top(z,a)-hood(z,a)+.030*c2+(low&&z<co+.12?low:0),z<co?.10:.05);
  d=smax(d,si+.30*Math.max(0,f+.62-z)+.26*Math.max(0,z-t+.60)-y,.05);d=smax(d,f+pol(s.nose,y)+s.nc*c2*c-z,s.r*.7+.03);d=smax(d,z-t+.05*c2*c+(bed?0:.02+.05*sm(.55,.42,y)+.02*sm(1.0,1.15,y)),s.r*.6+.02);
  /* grille set back, a crease pressed along the doors, a hollow above the sill */
  if(s.gl&&z<f+.12)d=smax(d,-rbox(x,y-(s.gl[1]+s.gl[2])/2,z-f,s.gl[0]+.006,(s.gl[2]-s.gl[1])/2+.006,.030+s.nc*.13,.012),.010);
  if(a>hw*.6){const mz=sm(f+.35,f+.8,z)*sm(t-.25,t-.6,z);d+=mz*(.010*Math.max(0,1-Math.abs(y-(be-.205))/.040)+.012*sm(si+.36,si+.27,y)*sm(si+.10,si+.18,y))}
  if(bed)d=smax(d,-rbox(x,y-(bed+.12),z-(cabR+.09+t-.07)/2,hw-.085,.46,(t-.07-cabR-.09)/2,.03),.018);
  if(!s.open){let g=smax((-(z-co)*wsy+(y-be)*ws1)/wl,((z-rb[0])*wsy+(y-be)*rs)/rl1,.08);g=smax(g,(a-(hw-in0)+(y-be)*tu)/tl,s.r*.62);g=smax(g,y-ro+.050*Math.pow(a/hw,2.4)+.020*((z-(ws+rb[1])/2)/((rb[1]-ws)/2+.2))**2,s.r*.75);d=smin(d,Math.max(g,be-.16-y),.022)}
  for(const q of[s.zf,s.zr]){const ay=y-s.wr;let o=smax(pnorm(ay*.99,z-q,ex)-(arch+.090),a-(hw+s.fw-.05*sm(arch*.4,arch+.05,ay)-.02*sm(.1,-.3,ay)),.022);o=smax(o,hw-.30-a,.04);o=smax(o,s.wr-.02-y,.03);d=smin(d,o,s.fb||.035)}
  for(const q of[s.zf,s.zr])d=smax(d,-smax(pnorm(y-s.wr,z-q,ex)-arch,hw-.36-a,.03),.016);
  return d};
 const B=mk(0),BW=mk(.16);/* the second without the bonnet in the way, for laying the windscreen */
 /* side windows, as convex outlines in (z, y) */
 const y0=be+.036,y1=ro-.092,wins=s.wn?[...s.wn]:[];if(!s.open&&!s.wn){const fl=y=>co+.20+(y-be)*ws1/wsy,rl=y=>rb[0]-.12-(y-be)*rs/wsy;let z0=null;s.sp.forEach((z,i)=>{const last=i===s.sp.length-1,a0=i?[z0+.045,z0+.045]:[fl(y0),fl(y1)],e=last&&!bed?[Math.min(z,rl(y0)),Math.min(z-.02,rl(y1))]:[z-.045,z-.045];wins.push([[a0[0],y0],[e[0],y0],[e[1],y1],[a0[1],y1]]);z0=z})}
 const planes=wins.map(p=>p.map((a,i)=>{const b=p[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return[dy/l,-dx/l,-(a[0]*dy-a[1]*dx)/l]}));
 const wy0=be+.045,wy1=ro-.075-s.r*.30,fw0=hw-in0-.075-s.r*.42,fw1=hw-in0-(ro-be)*tu-.080-s.r*.42;
 const F=(x,y,z)=>{let d=B(x,y,z);if(d>.30)return d;const a=Math.abs(x);
  if(s.open){let c=rbox(x,y-1.10,z-(co+.10+t-.10)/2,hw-.075,.36,(t-.10-co-.10)/2,.05);c=Math.max(c,.74-y);return smax(d,-c,.02)}
  if(y>.60&&z>co-.05&&z<cabR+.05){let g=smax((-(z-co)*wsy+(y-be)*ws1)/wl,((z-rb[0])*wsy+(y-be)*rs)/rl1,.12);g=smax(g,(a-(hw-in0)+(y-be)*tu)/tl,s.r*.62+.10);g=smax(g,y-ro+.050*Math.pow(a/hw,2.4)+.012,s.r*.75+.08)+.056;const lo=rbox(x,y-(be+.70)/2,z-(co+.16+cabR-.12)/2,hw-.115,(be-.70)/2+.02,(cabR-.12-co-.16)/2,.04);let c=Math.min(Math.max(g,be-.05-y),lo);
   if(a>.4)for(const p of planes){let w=-9;for(const q of p)w=smax(w,q[0]*z+q[1]*y+q[2],.045);c=Math.min(c,Math.max(w,hw*.5-a))}
   {let w=smax(smax(wy0-y,y-wy1,.05),a-lerp(fw0,fw1,clamp((y-be)/(ro-be),0,1)),.06);c=Math.min(c,Math.max(w,z-ws-.06),Math.max(w,(bed?rb[1]:rb[1])-.02-z))}
   d=smax(d,-c,.012)}return d};
 return{B,BW,F,wins,wy0,wy1,fw0,fw1,arch,y0,y1}}

/* ---- trim that follows the skin: a flat outline pressed onto the body and raised by h ---- */
const rr=(x0,y0,x1,y1,r=.02,n=4)=>{const o=[];for(const[cx,cy,a]of[[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2],[x1-r,y0+r,3]])for(let i=0;i<=n;i++){const e=(a+i/n)*Math.PI/2;o.push([cx+Math.cos(e)*r,cy+Math.sin(e)*r])}return o};
const circ=(x,y,r,n=22)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*r]);
class Trim{constructor(s,B,S0){Object.assign(this,{s,B,S0});this.yo=0;this.pj={front:[(u,v)=>[u,v+this.yo,s.f-.35],[0,0,1]],rear:[(u,v)=>[u,v+this.yo,s.t+.35],[0,0,-1]],top:[(u,v)=>[u,s.ro+.4,v],[0,-1,0]],left:[(u,v)=>[-1.35,v,u],[1,0,0]],right:[(u,v)=>[1.35,v,u],[-1,0,0]]}}
 at(side,u,v,off=0){const[q,D]=this.pj[side];let[x,y,z]=q(u,v);for(let i=0;i<34;i++){const d=this.B(x,y,z);if(Math.abs(d)<.0008)break;const t=clamp(d*.9,-.06,.16);x+=D[0]*t;y+=D[1]*t;z+=D[2]*t}return[x-D[0]*off,y-D[1]*off,z-D[2]*off]}
 pad(side,o,h,k,f=0,bev=.006,rings=1){const m=new Mesher(),n=o.length;let cx=0,cy=0;for(const[a,b]of o){cx+=a/n;cy+=b/n}let ar=0;for(let i=0;i<n;i++){const a=o[i],b=o[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}const flip=(ar>0)!==(side==='front'||side==='left'||side==='top');const pts=flip?o:[...o].reverse();
  const ring=(q,off)=>pts.map(([a,b])=>{const l=Math.hypot(a-cx,b-cy)||1,e=q<0?0:1;return q<0?this.at(side,a-(a-cx)/l*-q,b-(b-cy)/l*-q,off):this.at(side,cx+(a-cx)*q,cy+(b-cy)*q,off)});
  const R0=[ring(1,-.006),ring(1,h-bev),ring(-bev,h)];for(let i=1;i<rings;i++)R0.push(ring(1-i/rings,h));const c=this.at(side,cx,cy,h);
  for(let j=0;j<R0.length-1;j++)for(let i=0;i<n;i++){const a=R0[j][i],b=R0[j][(i+1)%n],d=R0[j+1][i],e=R0[j+1][(i+1)%n];m.quad(a,b,e,d,k)}const L=R0.at(-1);for(let i=0;i<n;i++)m.tri(L[i],L[(i+1)%n],c,k);this.S0.mesh(m,f);return this}
 /* the same on both sides of the car, or left and right of the middle */
 both(side,o,...a){this.pad(side,o,...a);this.pad(side,o.map(([u,v])=>[-u,v]),...a);return this}
 sides(o,...a){this.pad('left',o,...a);this.pad('right',o,...a);return this}}
