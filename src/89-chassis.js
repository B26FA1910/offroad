/* ================= Chassis: what each car weighs, how that weight lies on its axles, and what carries it ================= */
/* kg: kerb weight of the car each one follows, from its maker's papers; wf: share of it on the front axle. F, R: 'i' two arms to every wheel, 's' one solid axle.
   uf ur: kilos that rise and fall with a wheel. sf sr: how far a spring has given under the standing car, tf tr: travel [down, up], all in metres. bf br: anti-roll bars, in parts of the springs */
const CHAS={
 shonkhor:{kg:2525,wf:.530,F:'i',R:'s',uf:64,ur:104,sf:.200,sr:.205,tf:[.145,.135],tr:[.195,.155],bf:1.25,br:.85},
 chono:{kg:2921,wf:.574,F:'i',R:'s',uf:78,ur:132,sf:.225,sr:.230,tf:[.185,.165],tr:[.225,.185],bf:1.20,br:.80},
 chandaga:{kg:1095,wf:.517,F:'s',R:'s',uf:47,ur:44,sf:.180,sr:.185,tf:[.165,.125],tr:[.175,.135],bf:1.50,br:1.10},
 buga:{kg:2140,wf:.530,F:'i',R:'s',uf:57,ur:90,sf:.195,sr:.200,tf:[.140,.130],tr:[.185,.150],bf:1.25,br:.90},
 nachin:{kg:2604,wf:.568,F:'i',R:'s',uf:72,ur:118,sf:.235,sr:.240,tf:[.195,.170],tr:[.235,.190],bf:1.15,br:.85},
 shiluus:{kg:2018,wf:.530,F:'s',R:'s',uf:86,ur:92,sf:.200,sr:.205,tf:[.200,.150],tr:[.210,.160],bf:1.50,br:1.10},
 bukh:{kg:2429,wf:.529,F:'i',R:'s',uf:66,ur:110,sf:.190,sr:.200,tf:[.135,.130],tr:[.190,.155],bf:1.40,br:.95},
 dorgo:{kg:2305,wf:.520,F:'i',R:'s',uf:60,ur:92,sf:.195,sr:.200,tf:[.140,.130],tr:[.185,.150],bf:1.30,br:.95}};
for(const k in CHAS){CARS[k].mass=CHAS[k].kg;CARS[k].ax=CHAS[k].F}
/* the springs of a solid axle stand closer together than its wheels: this is what lets one wheel hang while the other climbs */
const SEAT=.62;
/* one end of the car, ready to be worked out: springs, dampers, stops, the mass that moves */
function axleOf(id,a,Mk,lift){const C=CHAS[id],[dn,up]=a?C.tr:C.tf,st=a?C.sr:C.sf,F=Mk*GRAV*(a?1-C.wf:C.wf)/2,K=F/st,u=a?C.ur:C.uf,cc=2*Math.sqrt(K*F/GRAV),solid=(a?C.R:C.F)==='s';
 return{solid,K,F,u,/* wheel and hub at the ends, the tube between them */g:solid?.80*u:u,o:solid?.20*u:0,rs:solid?SEAT:1,ext:.36+lift+dn,pre:st-dn,bump:dn+up,cb:.30*cc,cr:.62*cc,ab:(a?C.br:C.bf)*K}}

/* ---- stones and trunks within reach, found once for every picture: wheels and belly ask only these ---- */
let NG=[];function gatherG(){NG.length=0;const px=me.p.x,pz=me.p.z,R0=4.6,a=Math.floor((px-R0-3)/CS),b=Math.floor((px+R0+3)/CS),c=Math.floor((pz-R0-3)/CS),d=Math.floor((pz+R0+3)/CS);
 for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const q=cell(i,j);for(const r of q.r){if(r.solid)continue;const R1=r.k*Math.max(r.a,1),dx=r.x-px,dz=r.z-pz,l=R0+R1;if(dx*dx+dz*dz>l*l)continue;NG.push({x:r.x,z:r.z,R:R1,c:Math.cos(r.yaw),s:Math.sin(r.yaw),ia:1/(r.k*r.a*.96),ib:1/(r.k*.96),y:r.y,h:r.k*r.b*.93,log:0})}
  for(const l of q.l){const dx=px-l.x,dz=pz-l.z,u=dx*l.c-dz*l.s,v=dx*l.s+dz*l.c;if(Math.abs(u)>l.hl+R0||Math.abs(v)>l.R+R0)continue;NG.push({x:l.x,z:l.z,R:l.R,c:l.c,s:l.s,hl:l.hl,y:snowY(l.x,l.z)+l.R*LOGK,log:1})}}}
/* the ground under the car: earth, mud, or the top of what lies on it */
function under(x,z){let y=snowY(x,z)+mudRel(x,z);for(let i=0;i<NG.length;i++){const o=NG[i],dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c;if(o.log){if(u<o.hl&&u>-o.hl&&v<o.R&&v>-o.R){const e=o.y+Math.sqrt(o.R*o.R-v*v);if(e>y)y=e}}else{const p=u*o.ia,q=v*o.ib,e=1-p*p-q*q;if(e>0){const f=o.y+o.h*Math.sqrt(e);if(f>y)y=f}}}return y}
const lies=(x,z,r)=>{for(let i=0;i<NG.length;i++){const o=NG[i],dx=x-o.x,dz=z-o.z;if(o.log){const u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c;if(Math.abs(u)<o.hl+r&&Math.abs(v)<o.R+r)return true}else{const l=o.R+r;if(dx*dx+dz*dz<l*l)return true}}return false};
/* ---- a round tyre on uneven ground does not feel points but whatever lifts it highest. TR: height it is carried at, the way it is pushed, whether it stands on stone ---- */
const TRU=[-.90,-.76,-.60,-.42,-.22,0,.22,.42,.60,.76,.90],TRL=TRU.map(u=>Math.sqrt(1-u*u)-1),TRE=new Float32Array(11),TR={y:0,g0:0,n:new T.Vector3(),hard:0,gf:0,gb:0};
function tread(x,z,fx,fz,R1,hw){const g0=under(x,z);TR.g0=g0;TR.hard=0;
 if(!NG.length||!lies(x,z,R1+.12)){/* open ground: five points tell enough */const w=R1*.68,gf=under(x+fx*w,z+fz*w),gb=under(x-fx*w,z-fz*w),gr=under(x-fz*.2,z+fx*.2),gl=under(x+fz*.2,z-fx*.2),lf=clamp((gf-gb)/(2*w),-1.6,1.6),ls=clamp((gr-gl)/.40,-1.6,1.6);TR.y=Math.max(g0,gf-.267*R1,gb-.267*R1,(gr+gl)/2-.02);TR.n.set(-fx*lf+fz*ls,1,-fz*lf-fx*ls).normalize();return}
 let hi=-1e9,k0=5;for(let k=0;k<11;k++){const u=TRU[k]*R1,e=(k===5?g0:under(x+fx*u,z+fz*u))+TRL[k]*R1;TRE[k]=e;if(e>hi){hi=e;k0=k}}
 /* the edges of the tread, under the hub and where it presses hardest */let sd=0;for(const k of k0===5?[5]:[5,k0]){const u=TRU[k]*R1,cx=x+fx*u,cz=z+fz*u,l=TRL[k]*R1-.022,r=under(cx-fz*hw,cz+fx*hw)+l,q=under(cx+fz*hw,cz-fx*hw)+l;if(r>hi){sd=clamp((r-TRE[k])/hw,0,1);hi=r;k0=k}if(q>hi){sd=-clamp((q-TRE[k])/hw,0,1);hi=q;k0=k}}
 /* rubber closes around an edge: everything nearly as high pushes too */let s=0,U1=0;for(let k=0;k<11;k++){const w=TRE[k]-hi+.055;if(w>0){s+=w*w;U1+=w*w*TRU[k]}}U1=s>0?U1/s:TRU[k0];const t=clamp(U1/Math.sqrt(Math.max(.05,1-U1*U1)),-1.15,1.15);
 TR.y=hi;TR.hard=hi-TRL[k0]*R1>snowY(x+fx*TRU[k0]*R1,z+fz*TRU[k0]*R1)+mudRel(x+fx*TRU[k0]*R1,z+fz*TRU[k0]*R1)+.03?1:0;TR.n.set(-fx*t+fz*sd*.6,1,-fz*t-fx*sd*.6).normalize()}
/* dampers let fast knocks through and hold slow movement; coming back they are twice as firm, so that a spring does not throw the car. up: speed at which the body rises. While it does, they yield to the wheel and hold the body, as dampers do that read the road */
const damp=(v,X,k,up)=>v>0?(v<.20?v*X.cb:.20*X.cb+(v-.20)*X.cb*.14)*k*(up>0?1-.4*Math.min(1,up):1):(v>-.28?v*X.cr:-.28*X.cr+(v+.28)*X.cr*.34)*k*(up>0?1+1.3*Math.min(1,up):1);
/* rubber stops: soft at first, then hard; they give back less than they took */
const stopF=(q,v,X)=>{const x=q-X.bump;if(x<=0)return 0;const e=x/.13;return X.F*(.35*e+.9*e*e*e*e)*(v<0?.40:1)};
/* one axle for a step h, in four small ones: both wheels with their tyres, springs, dampers, stops and the bar between them. K1 D1: springs and dampers as worn as they are; bar: how much of the anti-roll bar works */
const SUB=4;function axleStep(X,L,R1,h,K1,D1,bar,by){const hs=h/SUB,W2=[L,R1],det=X.g*X.g-X.o*X.o;let nL=0,nR=0,sL=0,sR=0;
 for(let q=0;q<SUB;q++){const cL=X.ext-L.d,cR=X.ext-R1.d,rL=L.vw-L.vm,rR=R1.vw-R1.vm,ch=(cL+cR)/2,cd=(cL-cR)/2,rh=(rL+rR)/2,rd=(rL-rR)/2;
  const P=(c,r,up)=>{let f=Math.max(0,K1*X.K*(c+X.pre))+damp(r,X,D1,up)+stopF(c,r,X);if(c<.012){/* at the end of its travel the strap holds the wheel */const e=.012-c;f=Math.min(f,X.F*.4)-X.F*14*e+Math.min(0,r)*X.cr*.8}return f};
  const PL=P(ch+X.rs*cd,rh+X.rs*rd,L.vm),PR=P(ch-X.rs*cd,rh-X.rs*rd,R1.vm),b=clamp(X.ab*bar*cd,-.60*X.F,.60*X.F),m=(PL+PR)/2,e=X.rs*(PL-PR)/2+b,NL=m+e,NR=m-e;
  for(const o of W2){const pen=o.he+o.Rf-(o.my-o.d*by);o.fn=pen>0&&o.up?clamp(o.kt*pen*o.nn.y-o.ct*(o.vh+o.vw*by*o.nn.y),0,MASS*26):0}
  const fL=L.fn*L.nb+L.fy-NL,fR=R1.fn*R1.nb+R1.fy-NR,aL=(X.g*fL-X.o*fR)/det,aR=(X.g*fR-X.o*fL)/det;L.vw+=hs*aL;R1.vw+=hs*aR;
  for(const o of W2){o.d+=hs*(o.vm-o.vw);o.my+=hs*o.vmy;const mx=X.ext+(X.solid?.10:.004),mn=X.ext-X.bump-.20;if(o.d>mx){o.d=mx;if(o.vw<o.vm)o.vw=o.vm}else if(o.d<mn){o.d=mn;if(o.vw>o.vm)o.vw=o.vm}
   const c=X.ext-o.d;if(c>X.bump+.06){const v=Math.max(-o.vm,(o.vw-o.vm)*.42);if(v>1.6)sting=Math.max(sting,v)}}
  nL+=L.fn;nR+=R1.fn;sL+=NL;sR+=NR}
 L.n=nL/SUB;R1.n=nR/SUB;L.N=sL/SUB;R1.N=sR/SUB}
