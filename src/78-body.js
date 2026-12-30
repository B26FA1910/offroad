/* ================= Ten vehicles of our own, each moulded from a distance field ================= */
/* Forward is -z, y = 0 is the ground under standard tyres. All lengths in metres.
   zf zr axles, ht half track, wr tyre radius, f t nose and tail, hw half width, si sill, be belt, ho bonnet height [nose, cowl], co base and ws top of the windscreen, ro roof, rb rear glass [base, top],
   tu lean of the side glass, r corner radius, ex squareness of the arches, fw how far the arches stand out, sp pillars behind each side window, prof how the door skin leans in by height, nose the same for the front, nc how round the front is seen from above */
const CARS={
 sarlag:{mn:'LIND 300',en:'LIND 300',c:'V6 дизель, том жийп',ce:'V6 diesel, full-size wagon',zf:-1.43,zr:1.42,ht:.825,wr:.41,f:-2.34,t:2.46,hw:.945,si:.43,be:1.18,ho:[1.08,1.185],co:-.90,ws:-.16,ro:1.90,rb:[2.40,2.12],tu:.15,r:.15,ex:3.0,fb:0.1,fw:.045,sp:[.20,1.20,2.02],prof:[[.42,.07],[.60,.016],[.72,.004],[.90,.0],[1.04,.010],[1.12,.030],[1.20,.075]],nose:[[.42,.13],[.60,.02],[.72,0],[.98,.02],[1.10,.09]],nc:.20,fc:.012,dome:1,
  mass:2550,eng:'v6d',kw:225,nm:700,rl:[800,4400,2900],gr:[4.9,3.2,2.1,1.5,1.0,.75],fd:3.3,lo:2.7,vm:52,tank:110,l100:11,wade:.76,cy:.74,sus:1,lock:1,ax:'i'},
 huleg:{mn:'LIND 80',en:'LIND 80',c:'Шулуун 6 дизель, хуучны бат бөх',ce:'Inline six diesel, old and solid',zf:-1.42,zr:1.43,ht:.80,wr:.415,f:-2.26,t:2.40,hw:.915,si:.46,be:1.15,ho:[1.06,1.14],co:-.84,ws:-.30,ro:1.88,rb:[2.36,2.22],tu:.11,r:.11,ex:2.5,fw:.060,sp:[.16,1.14,2.06],prof:[[.42,.05],[.60,.008],[.80,.0],[.98,.004],[1.08,.018],[1.18,.05]],nose:[[.42,.09],[.60,.0],[.80,0],[1.0,.015],[1.08,.05]],nc:.10,fc:0,dome:0,
  mass:2400,eng:'i6d',kw:125,nm:380,rl:[700,4000,2100],gr:[4.5,2.45,1.5,1.0,.78],fd:4.1,lo:2.5,vm:43,tank:95,l100:13,wade:.75,cy:.75,sus:1.12,lock:2,ax:'s'},
 irves:{mn:'WRENGLO',en:'WRENGLO',c:'Задгай, богино, хад авирагч',ce:'Open, short, made for rocks',zf:-1.24,zr:1.22,ht:.80,wr:.44,f:-1.96,t:1.88,hw:.80,si:.54,be:1.18,ho:[1.08,1.16],co:-.60,ws:-.36,ro:1.86,rb:[1.86,1.80],tu:.06,r:.07,ex:7,fw:.145,sp:[.42],prof:[[.50,.03],[.64,.0],[.92,.0],[1.08,.006],[1.20,.03]],nose:[[.50,.06],[.66,0],[1.0,0],[1.10,.04]],nc:.10,fc:0,dome:1,open:1,
  mass:1900,eng:'v6',kw:210,nm:350,rl:[800,6600,4200],gr:[4.7,2.6,1.67,1.25,1.0,.77],fd:4.1,lo:4.0,vm:44,tank:70,l100:15,wade:.76,cy:.72,sus:1.3,lock:3,ax:'s'},
 zeer:{mn:'PAJARO',en:'PAJARO',c:'Раллийн цуст, хурдан, хөнгөн',ce:'Rally-raid blood, light and quick',zf:-1.31,zr:1.27,ht:.81,wr:.41,f:-2.14,t:2.02,hw:.90,si:.44,be:1.12,ho:[.97,1.125],co:-.80,ws:.00,ro:1.80,rb:[1.98,1.52],tu:.20,r:.20,ex:2.3,fw:.075,sp:[.40,1.50],prof:[[.42,.09],[.60,.022],[.76,.0],[.92,.004],[1.04,.026],[1.14,.075]],nose:[[.42,.16],[.58,.03],[.70,0],[.90,.04],[1.0,.13]],nc:.26,fc:.02,dome:2,
  mass:2050,eng:'i4d',kw:142,nm:441,rl:[800,4600,2300],gr:[4.2,2.4,1.5,1.0,.78],fd:4.1,lo:1.9,vm:50,tank:88,l100:10,wade:.76,cy:.70,sus:1.15,lock:2,ax:'i'},
 manul:{mn:'JIMNO',en:'JIMNO',c:'Жижигхэн, хөнгөн, хаана ч багтана',ce:'Tiny, light, fits anywhere',zf:-1.13,zr:1.12,ht:.685,wr:.355,f:-1.74,t:1.72,hw:.745,si:.44,be:1.08,ho:[.99,1.055],co:-.70,ws:-.44,ro:1.72,rb:[1.68,1.60],tu:.07,r:.10,ex:2.8,fw:.080,sp:[.34,1.36],prof:[[.42,.04],[.58,.006],[.78,.0],[.98,.004],[1.10,.03]],nose:[[.42,.08],[.58,.01],[.72,0],[.94,.01],[1.02,.05]],nc:.12,fc:0,dome:0,
  mass:1100,eng:'i4',kw:75,nm:130,rl:[900,6200,4000],gr:[4.4,2.3,1.52,1.0,.80],fd:4.1,lo:2.0,vm:38,tank:40,l100:7,wade:.60,cy:.64,sus:1.0,lock:1,ax:'s'},
 argali:{mn:'TONK 300',en:'TONK 300',c:'Хайбрид, тэнцвэртэй',ce:'Hybrid, calm and strong',zf:-1.38,zr:1.37,ht:.82,wr:.42,f:-2.24,t:2.32,hw:.935,si:.45,be:1.19,ho:[1.10,1.175],co:-.86,ws:-.30,ro:1.91,rb:[2.28,2.16],tu:.10,r:.13,ex:4.2,fw:.060,sp:[.16,1.12,1.98],prof:[[.42,.06],[.58,.010],[.74,.0],[1.02,.0],[1.12,.014],[1.22,.05]],nose:[[.42,.10],[.58,.01],[.74,0],[1.02,.004],[1.12,.05]],nc:.13,fc:.010,dome:1,
  mass:2350,eng:'hyb',kw:255,nm:640,rl:[850,6000,2600],gr:[5.0,3.1,2.0,1.45,1.0,.74],fd:3.4,lo:2.64,vm:46,tank:80,l100:9,wade:.80,cy:.73,sus:1.05,lock:3,ax:'i'},
 burged:{mn:'RAPTAR',en:'RAPTAR',c:'Цөлийн пикап, урт дүүжинтэй',ce:'Desert pickup, long-travel suspension',zf:-1.62,zr:1.66,ht:.905,wr:.445,f:-2.50,t:2.70,hw:.965,si:.50,be:1.21,ho:[1.13,1.215],co:-.98,ws:-.30,ro:1.92,rb:[1.02,.86],tu:.13,r:.13,ex:3.4,fw:.110,sp:[.12,.80],prof:[[.46,.08],[.64,.014],[.80,.0],[1.0,.004],[1.10,.022],[1.22,.06]],nose:[[.46,.12],[.62,.01],[.76,0],[1.04,.01],[1.15,.07]],nc:.15,fc:.030,dome:2,bed:1.27,
  mass:2450,eng:'v6t',kw:290,nm:580,rl:[850,6000,3000],gr:[4.7,3.0,2.1,1.5,1.0,.70],fd:4.1,lo:2.64,vm:50,tank:105,l100:16,wade:.80,cy:.76,sus:1.45,lock:2,ax:'i'},
 mazaalai:{mn:'TRQ V8',en:'TRQ V8',c:'V8 компрессортой, 700 морь',ce:'Supercharged V8, 700 horses',zf:-1.72,zr:1.78,ht:.925,wr:.45,f:-2.64,t:2.88,hw:.985,si:.51,be:1.27,ho:[1.22,1.30],co:-1.04,ws:-.34,ro:1.99,rb:[1.10,.94],tu:.12,r:.14,ex:3.0,fw:.115,sp:[.10,.86],prof:[[.46,.08],[.66,.012],[.82,.0],[1.04,.0],[1.16,.026],[1.28,.07]],nose:[[.46,.12],[.62,.01],[.78,0],[1.10,.0],[1.24,.08]],nc:.12,fc:.042,dome:3,bed:1.34,
  mass:2900,eng:'v8s',kw:522,nm:880,rl:[750,6200,4000],gr:[4.7,3.1,2.1,1.67,1.0,.70],fd:3.55,lo:2.64,vm:53,tank:125,l100:21,wade:.81,cy:.79,sus:1.35,lock:2,ax:'i'},
 handgai:{mn:'G-KLAS',en:'G-KLAS',c:'V8 хос турбо, тансаг',ce:'Twin-turbo V8, luxury',zf:-1.44,zr:1.44,ht:.83,wr:.415,f:-2.22,t:2.40,hw:.935,si:.46,be:1.23,ho:[1.16,1.215],co:-.92,ws:-.50,ro:1.96,rb:[2.38,2.32],tu:.05,r:.075,ex:2.7,fb:0.05,fw:.065,sp:[.14,1.16,2.12],prof:[[.42,.05],[.58,.006],[.74,.0],[1.10,.0],[1.18,.006],[1.25,.03]],nose:[[.42,.06],[.58,.004],[.74,0],[1.08,.0],[1.17,.03]],nc:.07,fc:0,dome:1,
  mass:2500,eng:'v8t',kw:430,nm:850,rl:[750,6500,2900],gr:[5.3,3.2,2.2,1.65,1.2,1.0,.8],fd:3.1,lo:2.93,vm:56,tank:100,l100:16,wade:.76,cy:.77,sus:1,lock:3,ax:'s'},
 tahi:{mn:'PRIDO 120',en:'PRIDO 120',c:'V6 бензин, тав тухтай',ce:'V6 petrol, at home on long roads',zf:-1.40,zr:1.39,ht:.81,wr:.40,f:-2.28,t:2.38,hw:.915,si:.43,be:1.14,ho:[1.02,1.14],co:-.88,ws:-.06,ro:1.85,rb:[2.32,1.96],tu:.18,r:.19,ex:2.3,fb:0.1,fw:.050,sp:[.22,1.18,1.94],prof:[[.42,.08],[.58,.020],[.72,.0],[.86,.006],[1.00,.020],[1.08,.034],[1.18,.09]],nose:[[.42,.15],[.58,.03],[.70,0],[.92,.02],[1.04,.11]],nc:.25,fc:.022,dome:1,
  mass:2150,eng:'v6',kw:200,nm:380,rl:[800,6000,4000],gr:[4.1,2.6,1.7,1.2,1.0,.72],fd:3.9,lo:2.57,vm:48,tank:87,l100:13,wade:.76,cy:.71,sus:1.05,lock:1,ax:'i'}};
const CARK=Object.keys(CARS);
/* a trail stance for all of them: bigger tyres, a higher body, a wider track, tighter corners. gr is the grille set back into the nose [half width, bottom, top] */
{const GR={sarlag:[.42,.76,1.01],huleg:[.40,.80,.99],irves:[.60,.79,1.04],zeer:[.36,.71,.86],argali:[.38,.895,1.02],burged:[.50,.82,1.07],mazaalai:[.52,.84,1.15],handgai:[.39,.82,1.06],tahi:[.36,.77,.91]},L=.10;
 for(const k in CARS){const s=CARS[k],w=k==='manul'?.050:.060;s.wr+=w;s.si+=L;s.be+=L-.015;s.ho=s.ho.map(v=>v+L-.01);s.ro+=L-.05;s.prof=s.prof.map(([y,d])=>[y+L,d]);s.nose=s.nose.map(([y,d])=>[y+L-.01,d]);if(s.bed)s.bed+=L-.015;s.ht+=.050;s.fw+=.030;s.r*=.70;s.cy+=.055;s.wade+=.06;s.yo=L-.01;if(GR[k])s.gl=[GR[k][0],GR[k][1]+s.yo,GR[k][2]+s.yo]}}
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
 const y0=be+.036,y1=ro-.092,wins=[];if(!s.open){const fl=y=>co+.20+(y-be)*ws1/wsy,rl=y=>rb[0]-.12-(y-be)*rs/wsy;let z0=null;s.sp.forEach((z,i)=>{const last=i===s.sp.length-1,a0=i?[z0+.045,z0+.045]:[fl(y0),fl(y1)],e=last&&!bed?[Math.min(z,rl(y0)),Math.min(z-.02,rl(y1))]:[z-.045,z-.045];wins.push([[a0[0],y0],[e[0],y0],[e[1],y1],[a0[1],y1]]);z0=z})}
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

/* ---- the drawing on the skin: r = panel gaps, g = second colour, b = black plastic. Side view on top, then nose, tail and bonnet ---- */
const AK=365,AW=2048,AH=1536,AY=2.25;
function skinMap(s,G,own){const c=document.createElement('canvas');c.width=AW;c.height=AH;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,AW,AH);g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round';
 const side=()=>{g.setTransform(AK,0,0,-AK,2.8*AK,AY*AK)},nose=q=>g.setTransform(AK,0,0,-AK,(q?3:1)*AK,804+2*AK),bon=()=>g.setTransform(AK,0,0,AK,1464,804+2.8*AK),P=(p,close)=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));if(close)g.closePath()},gap=(p,w=.008,cl)=>{g.strokeStyle='#f00';g.lineWidth=w;P(p,cl);g.stroke()},blk=(p)=>{g.fillStyle='#00f';P(p,1);g.fill()},str=p=>{g.fillStyle='#0f0';P(p,1);g.fill()};
 const{zf,zr,wr,be,si,co,ws,ro,rb,f,t,hw}=s,ar=G.arch,yb=si+.075,dz=co+.20,E=1/s.ex;
 /* a line kept clear of a wheel arch */
 const arcTo=(q,sg,y)=>{const a=ar+.10,dy=Math.abs(y-wr);return dy<a?q+sg*Math.pow(Math.max(0,Math.pow(a,s.ex)-Math.pow(dy,s.ex)),E):null};
 side();const doors=[[Math.max(dz,arcTo(zf,1,.7)||dz),s.sp[0]]];if(s.sp.length>1&&!(CARS.zeer===s||CARS.manul===s))doors.push([s.sp[0],s.bed?s.rb[0]-.10:s.sp[1]]);
 doors.forEach(([a,b],i)=>{const L=[];const yt=be+.012;L.push([a+(i?0:.05),yt],[a,be-.10]);for(let y=be-.10;y>yb;y-=.03){const q=arcTo(zf,1,y);L.push([q!==null&&!i?Math.max(a,q):a,y])}L.push([a+.02,yb]);const R1=[];for(let y=yb;y<be;y+=.03){const q=arcTo(zr,-1,y);R1.push([q!==null?Math.min(b,q):b,y])}L.push([R1[0][0]-.02,yb]);L.push(...R1);L.push([b,yt]);gap(L)});
 gap([[co-.02,be+.02],[co-.05,be-.06],[lerp(co,f,.5),lerp(s.ho[0],s.ho[1],.5)-.075],[f+.16,s.ho[0]-.085]],.007); /* bonnet edge */
 {const z=f+.40,L=[];for(let y=s.ho[0]-.09;y>si+.05;y-=.03){const q=arcTo(zf,-1,y);L.push([q!==null?Math.min(z,q):z,y])}gap(L);const z2=t-.30,M=[];for(let y=1.06;y>si+.05;y-=.03){const q=arcTo(zr,1,y);M.push([q!==null?Math.max(z2,q):z2,y])}gap(M)}
 {const z=zr+.02,y=be-.17;gap(rr(z-.075,y-.075,z+.075,y+.075,.03),.006,1)} /* fuel flap */
 blk([[f-.1,0],[t+.1,0],[t+.1,si+.055],[f-.1,si+.055]]);
 nose(0);gap([[-hw+.16,s.ho[0]-.045],[hw-.16,s.ho[0]-.045]],.008);blk([[-1,0],[1,0],[1,.66],[.62,.66],[.52,.74],[-.52,.74],[-.62,.66],[-1,.66]]);
 nose(1);blk([[-1,0],[1,0],[1,.70],[-1,.70]]);{const w=hw-.13;if(s.bed)gap([[-w,.74],[w,.74],[w,s.bed+.02],[-w,s.bed+.02]],.008,1);else gap([[-w,.78],[w,.78],[w,be+.05],[-w,be+.05]],.008,1)}
 bon();gap([[hw-.115,-2.8],[hw-.085,co-.04],[0,co-.03]],.008);if(s.dome>1)gap([[.30,f+.55],[.33,co-.22]],.004);
 s.draw?.({g,side,nose,bon,P,gap,blk,str,G});
 const o=own?c:(()=>{const q=document.createElement('canvas');q.width=AW/2;q.height=AH/2;q.getContext('2d').drawImage(c,0,0,AW/2,AH/2);return q})(),x=new T.CanvasTexture(o);x.anisotropy=8;x.flipY=false;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;return x}
