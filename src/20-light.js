/* ================= Light: the skies of Snow Rally, blended through one long day ================= */
/* light: sun [colour,power], hemi [sky,ground,power], sky [horizon,middle,zenith,glow], gk [wide glow,tight glow] */
const LIGHT={
 gold:{sv:[.66,.30,-.60],sun:['#ffc39c',5.2],hemi:['#a6b6d4','#a5a3a8',1.5],sky:[[.84,.81,.78],[.66,.715,.79],[.33,.46,.64],[1,.86,.70]],gk:[.6,.6],fog:.0027,mist:[8,.05,.0],cloud:.5,exp:1.36,flakes:.35,wind:3,sat:.9,ts:[.95,.985,1.05],th:[1.025,1,.965]},
 noon:{sv:[.42,.50,-.72],sun:['#fff0d8',4.9],hemi:['#93bdf0','#b7c6da',1.45],sky:[[.80,.88,.94],[.52,.73,.92],[.13,.36,.70],[1,.97,.90]],gk:[.5,.7],fog:.00115,mist:[2,.2,.0],cloud:.32,exp:1.08,flakes:.12,wind:5,sat:1.04,ts:[.95,.99,1.05],th:[1.01,1,.985]},
 peak:{sv:[-.58,.42,-.66],sun:['#ffe9cc',5.3],hemi:['#9fb8dc','#b3bac8',1.4],sky:[[.72,.82,.92],[.40,.62,.87],[.08,.24,.55],[1,.95,.85]],gk:[.5,.7],fog:.0017,mist:[20,.06,.35],cloud:.4,exp:1.2,flakes:.2,wind:7,sat:.88,ts:[.95,.985,1.05],th:[1.02,1,.97]},
 night:{sv:[-.38,.46,-.76],sun:['#a9c2f2',1.15],hemi:['#5673ab','#34436a',1.3],sky:[[.105,.15,.255],[.055,.09,.19],[.012,.022,.075],[.42,.52,.72]],gk:[.35,.4],fog:.0036,mist:[8,.05,.25],cloud:.3,exp:1.42,flakes:.5,wind:2,sat:1.02,ts:[.92,.98,1.08],th:[1.03,1,.95],night:1,aurora:1},
 storm:{sv:[.5,.42,-.72],sun:['#fff2e2',1.5],hemi:['#c9d0da','#a9a6a4',2.15],sky:[[.80,.795,.79],[.77,.775,.785],[.66,.68,.71],[.90,.87,.82]],gk:[.4,.2],fog:.0072,mist:[0,.02,1.2],cloud:.9,exp:1.02,flakes:1,wind:21,sat:.78,ts:[.98,.99,1.02],th:[1.01,1,.98]},
 dawn:{sv:[.80,.21,-.46],sun:['#ff9c72',6.2],hemi:['#a3a8d0','#b09ca6',1.42],sky:[[.95,.74,.69],[.74,.64,.76],[.29,.35,.60],[1,.70,.48]],gk:[.75,.8],fog:.0021,mist:[10,.045,1.1],cloud:.6,exp:1.26,flakes:.2,wind:3,sat:.86,ts:[.96,.97,1.06],th:[1.04,1,.96]},
 dusk:{sv:[.74,.18,-.62],sun:['#ff8440',6.4],hemi:['#969fc6','#a08c92',1.36],sky:[[.98,.65,.40],[.70,.53,.55],[.22,.27,.46],[1,.60,.26]],gk:[.85,.9],fog:.0029,mist:[8,.05,.45],cloud:.62,exp:1.32,flakes:.3,wind:2,sat:.86,ts:[.96,.975,1.06],th:[1.05,1,.93]}};
const HOURS=[[0,'night'],[5.7,'night'],[6.9,'dawn'],[8.2,'dawn'],[9.8,'gold'],[11.4,'noon'],[13.4,'noon'],[15,'gold'],[16.7,'gold'],[17.6,'dusk'],[18.3,'dusk'],[19.5,'night'],[24,'night']];
const hexC=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
for(const k in LIGHT){const l=LIGHT[k];l.sc=hexC(l.sun[0]);l.h0=hexC(l.hemi[0]);l.h1=hexC(l.hemi[1]);l.sp=l.sun[1];l.hp=l.hemi[2];l.night=l.night||0;l.aurora=l.aurora||0;l.fog*=.33;l.mist=[34,l.mist[1]*.6,l.mist[2]*.28]}
for(const[k,e]of[['gold',1.27],['noon',1.0],['dawn',1.16],['dusk',1.24]])LIGHT[k].exp=e; /* wide open snow is brighter than a forest road */
LIGHT.storm.fog*=1.5;LIGHT.storm.mist[2]=.5;LIGHT.night.sp=1.5;LIGHT.night.sat=.80;
const NUMK=['sp','hp','fog','cloud','exp','flakes','wind','sat','night','aurora'],ARRK=['sc','h0','h1','gk','mist','ts','th'];
function mixL(a,b,t){const o={};for(const k of NUMK)o[k]=lerp(a[k],b[k],t);for(const k of ARRK)o[k]=a[k].map((v,i)=>lerp(v,b[k][i],t));o.sky=a.sky.map((c,i)=>c.map((v,j)=>lerp(v,b.sky[i][j],t)));return o}
/* the sky for an hour of the day, with s = how much storm is over it. Hours are stretched so that every season's own sunrise and sunset meet the same colours */
const dayH=h=>{const{up,dn}=SN(),mid=(up+dn)/2;return h<up?h/up*6.5:h<mid?6.5+(h-up)/(mid-up)*6.05:h<dn?12.55+(h-mid)/(dn-mid)*6.05:18.6+(h-dn)/(24-dn)*5.4},clockH=H=>{const{up,dn}=SN(),mid=(up+dn)/2;return H<6.5?H/6.5*up:H<12.55?up+(H-6.5)/6.05*(mid-up):H<18.6?mid+(H-12.55)/6.05*(dn-mid):dn+(H-18.6)/5.4*(24-dn)};
function skyFor(h,s,fg=0){const q0=SN(),H1=dayH(h);
 let i=0;while(HOURS[i+1][0]<H1)i++;const a=HOURS[i],b=HOURS[i+1],o=mixL(LIGHT[a[1]],LIGHT[b[1]],sm(a[0],b[0],H1)),f=(H1-6.5)/12.1,day=f>0&&f<1,win=q0.sno;
 if(day){const q=f*Math.PI;o.sv=[Math.cos(q),.075+q0.el*Math.sin(q),.80*Math.sin(q)+.12];o.sp*=sm(0,.05,f)*sm(1,.95,f)}
 else{const g=(((H1-18.6)+24)%24)/11.9,q=Math.PI*(.24+.52*g);o.sv=[Math.cos(q),.52,.75*Math.sin(q)];o.sp=LIGHT.night.sp*sm(0,.08,g)*sm(1,.92,g);o.sc=LIGHT.night.sc}
 if(!win){/* bare earth takes the red of a low sun much more than snow does */{const m=(o.sc[0]+o.sc[1]+o.sc[2])/3;o.sc=o.sc.map(v=>lerp(v,m,.30))}o.h1=o.h1.map((v,j)=>v*q0.hem[j]);o.exp*=q0.ex;o.aurora*=.25;o.flakes=0;o.fog*=.80;o.sat=lerp(o.sat,1.06,.62);
 o.ts=o.ts.map(v=>lerp(v,1,.5))}
 /* the high dry air of the steppe: while the sun stands well up, the sky is a deep clean blue, in winter hardly less */if(day){const k=(win?.48:.66)*sm(.14,.52,Math.sin(f*Math.PI)),B=[[.80,.872,.925],[.45,.665,.895],[.105,.315,.665]];for(let i=0;i<3;i++)o.sky[i]=o.sky[i].map((v,j)=>lerp(v,B[i][j],k))}
 o.day=day;o.rain=0;if(s>0){const w=mixL(LIGHT.storm,LIGHT.storm,0),k=lerp(1,.13,o.night);w.night=o.night;w.aurora=0;w.exp=lerp(w.exp,o.exp,o.night);for(const c of w.sky)for(let j=0;j<3;j++)c[j]*=k*(o.night>.5&&j===2?1.5:1)*(win?1:.74);w.hp*=lerp(1,.5,o.night);w.sp*=lerp(1,.25,o.night)*sm(0,1,o.sp);
  if(!win){w.h1=w.h1.map((v,j)=>v*q0.hem[j]);w.exp*=1.12;w.wind=9;w.sat=.88}
  if(o.night<.5&&o.day){const wm=o.sky[0];for(const c of w.sky)for(let j=0;j<3;j++)c[j]=lerp(c[j],c[j]*wm[j]/Math.max(.3,(wm[0]+wm[1]+wm[2])/3),.6)}
  const q=mixL(o,w,s);q.sv=o.sv;q.day=o.day;q.rain=q0.rain*sm(.30,.62,s);return fogIn(q,fg)}return fogIn(o,fg)}
/* mist lying on the land: the sun becomes a pale disc and the hills fade out one behind the other */
function fogIn(o,k){if(k<=0)return o;const w=lerp(1,.16,o.night);o.fog=lerp(o.fog,.0095,k*k);o.mist=[34,o.mist[1],lerp(o.mist[2],.9,k)];o.sp*=1-.72*k;o.hp*=1+.22*k;o.cloud=lerp(o.cloud,.7,k);o.wind=lerp(o.wind,1,k);o.gk=[lerp(o.gk[0],.9,k),o.gk[1]*(1-.7*k)];for(const a of[o.sc,o.h0,o.h1]){const m=(a[0]+a[1]+a[2])/3;for(let j=0;j<3;j++)a[j]=lerp(a[j],m,k*.55)}o.sky.forEach((c,i)=>{const m=(c[0]+c[1]+c[2])/3,t=lerp(o.sky[0].reduce((a,b)=>a+b)/3,m,.25);for(let j=0;j<3;j++)c[j]=lerp(c[j],lerp(t,c[j],.35),k*(i===3?.4:.9))});return o}
