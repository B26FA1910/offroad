/* ================= The world: 8 x 8 km of noise, then carved by water, camps, trails and obstacles ================= */
const CELL=5.12,GN=1600,HALF=4096,SPAN=HALF*2,NC=GN*GN,HN=GN/2,HC=CELL*2,F32=(n=NC)=>new Float32Array(n);
/* HB the bare land, H the surface now (in winter the ice lies on the water), AM size of the small bumps, TD metres to the nearest trail, IC water (0.5 = shore), WL water level on the half grid */
const HB=F32(),H=F32(),AM=F32(),TD=F32(),IC=F32(),WL=F32(HN*HN);
/* land map for the graphics chip and the wheels. WMA: trail distance / 32 m, forest, water, and one channel for stones (below half) or bog (above half). WMB, half size: dry steppe, sand, moisture, high ground */
const WMA=new Uint8Array(NC*4),WMB=new Uint8Array(HN*HN*4);
let LAKEY=18,MD=MAPS.free;let PLACES=[],TRAILS=[],RIVERS=[],OBST=[],FUEL=[],BOULD=[];
/* every world number turns and mirrors the plan of the land as well as its noise */
function turn(seed){const k=seed%8,m=k>>2,q=k&3;return{fwd(u,v){if(m)u=-u;for(let i=0;i<q;i++)[u,v]=[-v,u];return[u,v]},inv(u,v){for(let i=0;i<q;i++)[u,v]=[v,-u];if(m)u=-u;return[u,v]}}}
/* the plan, in map halves: [x, z, radius x, radius z, strength] */
let PEAKS=[[-.56,-.54,.44,.40,1],[-.92,.06,.20,.50,.8],[.10,-.96,.60,.17,.8],[.94,-.10,.16,.40,.72],[-.46,.88,.40,.15,.6],[-.05,-.30,.16,.12,.42],[.64,.88,.17,.10,.45]],STEPPE=[[.52,.46,.38,.30,1]],DUNES=[[.24,.79,.19,.115,1]],RED=[],RIV=null,VOLC=[],
 WOODS=[[-.30,.46,.36,.26,1],[-.22,-.30,.26,.20,.75],[.60,-.70,.26,.18,.8],[.76,-.10,.16,.24,.55],[-.74,.32,.18,.22,.6],[.12,-.66,.18,.14,.5]],
 LAKES=[{c:[.40,-.42],r:[.200,.155],y:LAKEY,d:9},{c:[-.44,.36],r:[.062,.052],y:33,d:5}],MARSH=[[.17,-.20,.09,.07,1],[-.40,.24,.10,.06,1],[.13,.36,.07,.08,.8],[.70,-.40,.07,.06,.9]];
const blob=(u,v,b)=>sm(1.05,.2,Math.hypot((u-b[0])/b[2],(v-b[1])/b[3]))*b[4];
/* k: camp, soum (village), fuel (filling station), ovoo (summit cairn), deer (standing stones), spring, mast, hut (on the lake), truck, wood (loggers), stupa, dune, mine */
let PLAN=[
 {id:'base',k:'camp',at:[.0,.12],mn:'Манай буудал',en:'Home camp',dmn:'Аяллын эхлэл. Машинаа эндээс бэлдэнэ.',den:'Where every trip begins.'},
 {id:'fuelS',k:'fuel',at:[.13,.165],mn:'Сумын ШТС',en:'Village fuel',dmn:'Сум орох замын шатахуун түгээх станц, засварын газартай.',den:'Fuel and a workshop on the way to the village.'},
 {id:'soum',k:'soum',at:[.25,.23],mn:'Цагаан сум',en:'Tsagaan village',dmn:'Модон байшин, хашаа, их ажилтай сум.',den:'Log houses, fences and plenty of work.'},
 {id:'bat',k:'camp',at:[-.20,.27],mn:'Батынх',en:"Bat's camp",dmn:'Ойн захын айл.',den:'A family at the edge of the forest.'},
 {id:'saraa',k:'camp',at:[.64,.42],mn:'Сараагийнх',en:"Saraa's camp",dmn:'Тал хээрийн малчин айл.',den:'Herders on the open steppe.'},
 {id:'dorj',k:'camp',at:[.65,-.24],mn:'Дорж өвгөнийх',en:"Old Dorj's camp",dmn:'Нуурын зүүн эргийн айл.',den:'On the eastern shore of the lake.'},
 {id:'nomin',k:'camp',at:[-.32,-.05],mn:'Номингийнх',en:"Nomin's camp",dmn:'Их уулын бэлд, голын хөвөөнд.',den:'By the river under the great mountain.'},
 {id:'ganaa',k:'camp',at:[.08,-.56],mn:'Ганаагийнх',en:"Ganaa's camp",dmn:'Хойд хөндийн айл.',den:'A family in the north valley.'},
 {id:'great',k:'ovoo',at:[-.52,-.52],mn:'Их уулын овоо',en:'Great summit ovoo',dmn:'Хамгийн өндөр оргил. Овоог нар зөв гурав тойроорой.',den:'The highest summit. Circle the cairn three times clockwise.'},
 {id:'windy',k:'ovoo',at:[-.82,.20],mn:'Салхит даваа',en:'Windy pass',dmn:'Баруун нурууны даваа, салхи нь тасардаггүй.',den:'The western pass, where the wind never stops.'},
 {id:'sunny',k:'ovoo',at:[.85,.04],mn:'Нарны овоо',en:'Sunrise ovoo',dmn:'Нар мандахыг үзэхэд хамгийн сайхан газар.',den:'The best place to watch the sun come up.'},
 {id:'deer',k:'deer',at:[.44,.67],mn:'Буган чулуу',en:'Deer stones',dmn:'Хүрэл зэвсгийн үеийн хөшөө чулууд.',den:'Standing stones from the Bronze Age.'},
 {id:'spring',k:'spring',at:[-.66,.46],mn:'Халуун рашаан',en:'Hot spring',dmn:'Уур савссан халуун рашаан.',den:'Steam rising from the ground.'},
 {id:'mast',k:'mast',at:[.20,-.82],mn:'Радио цамхаг',en:'Radio mast',dmn:'Хойд уулын орой дахь улаан гэрэлт цамхаг.',den:'The red light on the northern ridge.'},
 {id:'hut',k:'hut',at:[.23,-.42],mn:'Загасчны овоохой',en:'Fishing hut',dmn:'Их нуурын эргийн овоохой.',den:'A hut on the shore of the great lake.'},
 {id:'truck',k:'truck',at:[.82,.74],mn:'Хуучин ачааны машин',en:'Old truck',dmn:'Хэзээ нэгэн цагт энд сууж үлдсэн машин.',den:'It got stuck here long ago.'},
 {id:'wood',k:'wood',at:[-.10,.50],mn:'Модчдын суурин',en:'Loggers’ camp',dmn:'Түлээ бэлддэг газар.',den:'Where the firewood comes from.'},
 {id:'fuelN',k:'fuel',at:[.13,-.30],mn:'Нуурын ШТС',en:'Lake fuel',dmn:'Нуурын баруун хөвөөний станц.',den:'Fuel by the western shore.'},
 {id:'fuelW',k:'fuel',at:[-.60,.10],mn:'Баруун ШТС',en:'West fuel',dmn:'Уул давахын өмнөх сүүлийн станц.',den:'The last fuel before the pass.'},
 {id:'fuelE',k:'fuel',at:[.52,.14],mn:'Талын ШТС',en:'Steppe fuel',dmn:'Тал хээрийн дундах станц.',den:'Fuel in the middle of the steppe.'},
 {id:'fuelD',k:'fuel',at:[.36,.80],mn:'Элсний ШТС',en:'Dune fuel',dmn:'Манхны захын жижиг станц.',den:'A small station by the dunes.'},
 {id:'hill',k:'soum',at:[-.62,-.13],mn:'Уулын тосгон',en:'Mountain village',dmn:'Уулын хормойн жижиг тосгон.',den:'A small village at the foot of the mountains.'},
 {id:'stupa',k:'stupa',at:[.02,-.11],mn:'Цагаан суварга',en:'White stupa',dmn:'Толгой дээрх цагаан суварга.',den:'A white stupa on a hill.'},
 {id:'dune',k:'dune',at:[.22,.77],mn:'Элсэн манхан',en:'Singing dunes',dmn:'Дугуйнхаа хийг багасгаад давж үзээрэй.',den:'Let some air out of the tyres before you climb.'},
 {id:'oyu',k:'camp',at:[.33,.47],mn:'Оюугийнх',en:"Oyu's camp",dmn:'Талын голын эхэнд нутагладаг айл.',den:'Near the source of the steppe river.'},
 {id:'tumen',k:'camp',at:[-.44,.64],mn:'Түмэнгийнх',en:"Tumen's camp",dmn:'Өмнөд ойн цаадах айл.',den:'Beyond the southern forest.'},
 {id:'erdene',k:'camp',at:[-.17,-.66],mn:'Эрдэнийнх',en:"Erdene's camp",dmn:'Их уулын ар хөндийд.',den:'In the valley behind the great mountain.'},
 {id:'saikh',k:'camp',at:[.80,-.60],mn:'Сайханыхан',en:"Saikhan's camp",dmn:'Зүүн хойд тайгын айл.',den:'In the north-eastern taiga.'},
 {id:'gorge',k:'ovoo',at:[-.22,-.34],mn:'Хавцлын овоо',en:'Gorge ovoo',dmn:'Хадан хавцлын дээд ирмэг.',den:'On the upper edge of the gorge.'},
 {id:'mine',k:'mine',at:[.02,.84],mn:'Орхигдсон карьер',en:'Old quarry',dmn:'Чулуу ачдаг байсан карьер.',den:'Where stone was once dug.'}];
/* * marks the better roads: fewer obstacles */
let LINKS=['base fuelS *','fuelS soum *','base bat','base nomin','base stupa','stupa fuelN *','fuelN ganaa *','fuelN hut','hut ganaa','soum fuelE *','fuelE saraa *','fuelE dorj','dorj sunny','sunny fuelE','dorj saikh','ganaa mast','ganaa erdene','erdene great','nomin great','nomin hill','hill fuelW *','fuelW windy','windy spring','spring tumen','bat wood','bat fuelW','wood soum','wood tumen','wood mine','mine dune','dune fuelD *','fuelD deer *','deer oyu','oyu soum','deer truck','truck saraa','nomin gorge','gorge erdene','stupa gorge','mast saikh'];
const DIM={city:[104,190,84],turtle:[17,42,24],temple:[52,96,46],cliff:[13,34,18],rocks:[15,36,20],gorge:[12,30,18],falls:[13,32,18],volcano0:[9,26,14],urts:[18,46,17],camp:[18,46,17],soum:[62,112,46],fuel:[20,46,17],ovoo:[15,34,14],deer:[18,42,15],spring:[13,34,14],mast:[11,30,10],hut:[11,26,11],truck:[8,24,9],wood:[20,46,18],stupa:[14,34,13],dune:[10,26,10],mine:[34,60,26]};
Object.assign(MAPS.free,{peaks:PEAKS,steppe:STEPPE,dunes:DUNES,woods:WOODS,lakes:LAKES,marsh:MARSH,red:[],plan:PLAN,links:LINKS,volc:[],rivers:[{a:[-.56,-.20],b:[.26,-.38],l:0},{a:[.10,.62],b:[.33,-.31],l:0},{a:[-.41,.33],b:[-.02,-.06],l:0},{a:[-.02,-.84],b:[.30,-.50],l:0},{a:[.86,-.42],b:[.55,-.42],l:0}]});
/* unfold a plan */
function useMap(k){MD=MAPS[k];PEAKS=MD.peaks;STEPPE=MD.steppe;DUNES=MD.dunes;WOODS=MD.woods;LAKES=MD.lakes;MARSH=MD.marsh;RED=MD.red;PLAN=MD.plan;LINKS=MD.links;RIV=MD.rivers;VOLC=MD.volc||[];LAKEY=LAKES[0]?.y??18;U.uAr.value=isW()?0:MD.dry?1:k==='mongol'?.85:k==='free'?.5:0}
const maxB=(L,u,v)=>{let m=0;for(const b of L)m=Math.max(m,blob(u,v,b));return m};
/* flat radius, blend radius, ring in which you count as there */
const byId=id=>PLACES.find(p=>p.id===id),GI=v=>clamp(Math.round((v+HALF)/CELL),0,GN-1),HI=(x,z)=>GI(z)*GN+GI(x),HJ=(x,z)=>clamp(Math.round((z+HALF)/HC-.25),0,HN-1)*HN+clamp(Math.round((x+HALF)/HC-.25),0,HN-1);

/* smallest-cost path over a 32 m grid */
const CG=256,CS32=SPAN/CG,CST=CS32/CELL,CH=new Float32Array(CG*CG);
const NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1],[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]].map(([a,b])=>[a,b,Math.hypot(a,b)*CS32]);
const PG0=new Float32Array(CG*CG),PF0=new Int32Array(CG*CG),PD0=new Uint8Array(CG*CG);
function path(a,b,cost){const g=PG0.fill(1e9),from=PF0.fill(-1),K=(x,z)=>clamp(Math.round((z+HALF)/CS32),1,CG-2)*CG+clamp(Math.round((x+HALF)/CS32),1,CG-2),s=K(...a),t=K(...b),hp=[],hv=[];
 const push=(v,p)=>{let i=hp.length;hp.push(p);hv.push(v);while(i){const u=(i-1)>>1;if(hp[u]<=p)break;hp[i]=hp[u];hv[i]=hv[u];i=u}hp[i]=p;hv[i]=v},pop=()=>{const r=hv[0],p=hp.pop(),v=hv.pop(),n=hp.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&hp[c+1]<hp[c])c++;if(hp[c]>=p)break;hp[i]=hp[c];hv[i]=hv[c];i=c}hp[i]=p;hv[i]=v}return r};
 const tx=t%CG,tz=t/CG|0,done=PD0.fill(0);g[s]=0;push(s,0);
 while(hp.length){const k=pop();if(k===t)break;if(done[k])continue;done[k]=1;const x=k%CG,z=k/CG|0;for(const[dx,dz,d]of NB){const X=x+dx,Z=z+dz;if(X<1||Z<1||X>CG-2||Z>CG-2)continue;const q=Z*CG+X;if(done[q])continue;const c=g[k]+cost(k,q,d);if(c<g[q]){g[q]=c;from[q]=k;push(q,c+Math.hypot(X-tx,Z-tz)*CS32*.75)}}}
 const o=[];for(let k=t;k>=0;k=from[k])o.push(k);o.reverse();const p=o.map(k=>[(k%CG)*CS32-HALF,(k/CG|0)*CS32-HALF]);p[0]=a;p[p.length-1]=b;return{p,o}}
/* corner-cutting, then a smooth curve sampled every few metres */
function curve(p,step){let q=p;for(let r=0;r<2;r++){const n=[q[0]];for(let i=1;i<q.length-1;i++)n.push([(q[i-1][0]+2*q[i][0]+q[i+1][0])/4,(q[i-1][1]+2*q[i][1]+q[i+1][1])/4]);n.push(q[q.length-1]);q=n}
 q=q.filter((_,i)=>i%2===0||i===q.length-1);if(q.length<3)q=[q[0],[(q[0][0]+q[q.length-1][0])/2,(q[0][1]+q[q.length-1][1])/2],q[q.length-1]];
 /* centripetal Catmull-Rom, measured as it goes */
 const c=new T.CatmullRomCurve3(q.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),m=q.length*8,pt=c.getPoints(m),o=[[pt[0].x,pt[0].z]];let L=0;const s=[0];for(let i=1;i<=m;i++){L+=pt[i].distanceTo(pt[i-1]);s.push(L)}const n=Math.max(4,Math.round(L/step));for(let k=1,i=1;k<=n;k++){const d=k/n*L;while(i<m&&s[i]<d)i++;const f=(d-s[i-1])/Math.max(1e-6,s[i]-s[i-1]);o.push([lerp(pt[i-1].x,pt[i].x,f),lerp(pt[i-1].z,pt[i].z,f)])}return o}
const blurA=(a,w)=>{const n=a.length,o=new Array(n);let s=0,c=0;for(let j=0;j<=Math.min(w,n-1);j++){s+=a[j];c++}for(let i=0;i<n;i++){o[i]=s/c;if(i+w+1<n){s+=a[i+w+1];c++}if(i-w>=0){s-=a[i-w];c--}}return o};
/* stamp a line of points into a distance field; near(cell, distance, point index) */
function stamp(pts,r,near){for(let i=0;i<pts.length;i++){const[x,z]=pts[i],gx=GI(x),gz=GI(z);for(let b=Math.max(0,gz-r);b<=Math.min(GN-1,gz+r);b++)for(let a=Math.max(0,gx-r);a<=Math.min(GN-1,gx+r);a++)near(b*GN+a,Math.hypot(a*CELL-HALF-x,b*CELL-HALF-z),i)}}
/* read a half grid between its points */
const half=(A,i,j)=>{const x=i>>1,y=j>>1,X=Math.min(HN-1,x+(i&1)),Y=Math.min(HN-1,y+(j&1));return(A[y*HN+x]+A[y*HN+X]+A[Y*HN+x]+A[Y*HN+X])/4};

async function genWorld(seed,tick){const tr=turn(MD.wall?0:seed);if(MD.wall)seed=MD.seed;const HK=MD.hills,RE=F32(HN*HN);rnd=rng(seed);shuffle();const n2=HN*HN,M=F32(n2),ST=F32(n2),SA=F32(n2),MA=F32(n2),h2=F32(n2),lq=LAKES.map(()=>F32(n2));
 /* the shape of the land, on the half grid */
 for(let j=0;j<HN;j++){if(j%24===0)await tick(j/HN*.36);for(let i=0;i<HN;i++){const x=i*HC-HALF,z=j*HC-HALF,k=j*HN+i;let[u,v]=tr.inv(x/HALF,z/HALF);const w0=noise(x/520+5,z/520),w1=noise(x/520,z/520+5);u+=w0*.05;v+=w1*.05;
  let m=0;for(const b of PEAKS)m=Math.max(m,blob(u,v,b));const st=maxB(STEPPE,u,v),sa=maxB(DUNES,u,v),ma=maxB(MARSH,u,v),re=maxB(RED,u,v);RE[k]=re;M[k]=m;ST[k]=st;SA[k]=sa;MA[k]=ma;const ed=Math.max(Math.abs(x),Math.abs(z));
  const wx=x+70*noise(x/190+20,z/190),wz=z+70*noise(x/190,z/190+20),r1=m>.01||ed>3500?ridged(wx/760+3,wz/760+8,6,.5):0;
  let h=32+48*HK*fbm(x/620+1,z/620,3)+m*(46+430*r1*r1)+(40*HK+60*m)*(1-.66*st)*(1-.8*ma)*Math.pow(ridged(wx/235+9,wz/235,4,.5),1.7)+(5+6*m)*(1-.6*ma)*fbm(wx/66,wz/66,3);
  if(sa>.02){/* crescent dunes: a long windward side, a short steep lee */const p=(x*.86+z*.51)/118+.9*noise(x/210+4,z/210),f=p-Math.floor(p),a=.55+.9*Math.abs(noise(x/330+8,z/330));h+=sa*(8+22*a*(f<.72?sm(0,.72,f):1-sm(.72,1,f)))}
  /* clay badlands: a tableland that breaks off in gullied walls, with a ledge half way */
  if(re>.04){const g=.5+.5*noise(x/240+11,z/240)+.17*ridged(x/70+4,z/70,3,.5)-.08,b=sm(.10,.42,re);h=lerp(h,h*.55+14,b*.6)+b*(17*sm(.50,.57,g)+15*sm(.63,.69,g)+5*sm(.42,.46,g)+2.4*noise(x/22,z/22))}
  for(const V0 of VOLC){const d=Math.hypot(x-V0[0]*HALF,z-V0[1]*HALF)*(1+.10*noise(x/90,z/90)),R0=V0[2];if(d<R0*1.3){const rim=V0[4]*1.25;h=lerp(h,Math.min(h,60),sm(R0*1.3,R0*.7,d));h+=V0[3]*(d>rim?Math.pow(sm(R0*1.15,rim,d),1.15):lerp(.38,1,sm(V0[4]*.35,rim,d)))}}
  h+=sm(.84,1,ed/HALF)*(110+260*r1);
  for(let q=0;q<LAKES.length;q++){const L=LAKES[q],R1=L.r[0]>.1?1:2.2,e=Math.hypot((u-L.c[0])/L.r[0],(v-L.c[1])/L.r[1])+.14*noise(x/190+3,z/190)*R1+.05*noise(x/60,z/60)*R1;lq[q][k]=e;if(e<2.1){const s=L.r[0]>.1?.55:1;h=lerp(L.y,Math.max(h,L.y+2.5),sm(1.02,1.02+s,e));if(e<1.02)h-=L.d*sm(1.02,.35,e)}}
  h2[k]=h}}
 await tick(.37);for(let q=0;q<4;q++)for(let j=1;j<HN-1;j++)for(let i=1;i<HN-1;i++){const k=j*HN+i;for(const o of[1,HN,-1,-HN]){const e=h2[k]-h2[k+o];if(e>8.7){const m=(e-8.7)*.26;h2[k]-=m;h2[k+o]+=m}}}
 /* up to the full grid with a cubic, then crags and gullies on the high slopes */
 const cub=(a,b,c,d)=>(-a+9*b+9*c-d)/16;for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HB[j*2*GN+i*2]=h2[j*HN+i];await tick(.39);
 for(let j=0;j<GN;j+=2)for(let i=1;i<GN;i+=2){const r=j*GN,c=v=>HB[r+clamp(v,0,GN-2)];HB[r+i]=cub(c(i-3),c(i-1),c(i+1),c(i+3))}for(let j=1;j<GN;j+=2){const r=v=>clamp(v,0,GN-2)*GN,a=r(j-3),b=r(j-1),c=r(j+1),d=r(j+3);for(let i=0;i<GN;i++)HB[j*GN+i]=cub(HB[a+i],HB[b+i],HB[c+i],HB[d+i])}
 for(let j=0;j<GN;j++){if(j%160===0)await tick(.40+j/GN*.07);for(let i=0;i<GN;i++){const m=half(M,i,j);if(m<.05)continue;const k=j*GN+i,w=sm(80,170,HB[k])*m;if(w>.01){const x=i*CELL-HALF,z=j*CELL-HALF;HB[k]+=w*((ridged(x/52+30,z/52,3,.55)-.52)*16+(ridged(x/21,z/21+30,2,.5)-.45)*3)}}}
 const coarse=()=>{for(let z=0;z<CG;z++)for(let x=0;x<CG;x++){let s=0;const X=Math.round(x*CST),Z=Math.round(z*CST);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)s+=HB[clamp(Z+b*2,0,GN-1)*GN+clamp(X+a*2,0,GN-1)];CH[z*CG+x]=s/9}};coarse();
 /* water: lakes first, then four rivers that find their own way down */
 WL.fill(-500);for(let k=0;k<n2;k++)for(let q=0;q<LAKES.length;q++)if(lq[q][k]<1.35)WL[k]=LAKES[q].y;for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){let v=0;for(let q=0;q<LAKES.length;q++)v=Math.max(v,sm(1.10,.94,half(lq[q],i,j)));IC[j*GN+i]=v}
 RIVERS=[];const VQ=VOLC;const RD=F32().fill(999),RL=F32(),RW=F32(),lp=(a,b)=>tr.fwd(a,b).map(v=>v*HALF);
 for(const{a:from,b:to,l:li}of RIV){const LY=li>=0?LAKES[li].y:26,{p}=path(lp(...from),lp(...to),(k,q,d)=>d*(1+Math.max(0,CH[q]-LY)*.04+Math.max(0,CH[q]-CH[k])/d*14)*(RD[clamp(Math.round((q/CG|0)*CST),0,GN-1)*GN+clamp(Math.round((q%CG)*CST),0,GN-1)]<6?.5:1));let pts=curve(p,6),end=li>=0?LY:-1e3;
  /* a river that meets an older one ends there */
  const cut=pts.findIndex(([x,z],i)=>i>20&&RD[HI(x,z)]<-1);if(cut>0){pts=pts.slice(0,cut+2);end=RL[HI(...pts.at(-1))]||LY}if(end<-999){end=1e9;for(const[x,z]of pts)end=Math.min(end,HB[HI(x,z)]-1.2)}
  let lev=1e9;const n=pts.length,L0=pts.map(([x,z])=>{lev=Math.min(lev,HB[HI(x,z)]-1.2);return lev=Math.max(lev,end)}),L1=blurA(L0,9);L1.forEach((v,i)=>{if(i>n-14)L1[i]=Math.max(end,lerp(end,v,(n-1-i)/14))});const R1={p:pts,l:L1,w:pts.map((_,i)=>lerp(5,11.5,Math.min(1,i/n*1.3))*(1+.35*noise(i/17,n)))};RIVERS.push(R1);
  stamp(pts,13,(k,d,i)=>{const w=R1.w[i];d-=w;if(d<RD[k]){RD[k]=d;RL[k]=L1[i];RW[k]=w}})}
 for(let k=0;k<NC;k++){const d=RD[k];if(d<56&&RL[k]){const l=RL[k],w=RW[k],lake=IC[k]>.5;if(!lake)HB[k]=lerp(l,Math.max(HB[k],l+1.2),sm(1.5,54,d));if(d<1.5&&!lake){const i=k%GN,j=k/GN|0;HB[k]=l-(.45+.75*sm(-.35,.45,noise(i/13+3,j/13)))*(1-sm(-w*.75,1.5,d))}IC[k]=Math.max(IC[k],sm(5,-5,d));if(d<34&&WL[(j2=>(j2>>1)*HN)(k/GN|0)+((k%GN)>>1)]<-400)WL[(k/GN>>1)*HN+((k%GN)>>1)]=l}}
 /* levels reach a little past the shore, so the surface runs under the banks */
 {let A=WL;for(let q=0;q<5;q++){const B=A.slice();for(let j=1;j<HN-1;j++)for(let i=1;i<HN-1;i++){const k=j*HN+i;if(A[k]>-400)continue;let s=0,c=0;for(const o of[1,-1,HN,-HN])if(A[k+o]>-400){s+=A[k+o];c++}if(c)B[k]=s/c}WL.set(B)}}
 coarse();await tick(.52);
 /* where people settled: the flattest spot near each planned place; cairns, the stupa and the mast go on the summits */
 const hiP=p=>['ovoo','mast','stupa','dune','volcano0'].includes(p.k);
 PLACES=PLAN.map(p=>{const[ax,az]=lp(...p.at),[r0,r1,rr]=DIM[p.k],R0=p.k==='dune'||p.k==='volcano0'?190:p.k==='city'?130:MD.wall?240:330;let best=null;
  if(hiP(p)){for(let z=-R0;z<=R0;z+=15)for(let x=-R0;x<=R0;x+=15){if(x*x+z*z>R0*R0||Math.max(Math.abs(ax+x),Math.abs(az+z))>3560)continue;const c=HB[HI(ax+x,az+z)];if(IC[HI(ax+x,az+z)]>.02)continue;let lo=1e9;for(let i=0;i<8;i++)lo=Math.min(lo,HB[HI(ax+x+Math.cos(i*.785)*60,az+z+Math.sin(i*.785)*60)]);const h=c-Math.hypot(x,z)*.05-Math.max(0,c-lo-22)*1.1;if(!best||h>best.h)best={h,x:ax+x,z:az+z}}}
  else for(let q=0;q<600;q++){const a=rnd()*6.283,d=Math.sqrt(rnd())*R0,x=ax+Math.cos(a)*d,z=az+Math.sin(a)*d;let lo=1e9,hi=-1e9,ice=0;for(let i=0;i<16;i++){const e=i/16*6.283,o=(i%2?1:.55)*(r0+12),k=HI(x+Math.cos(e)*o,z+Math.sin(e)*o);lo=Math.min(lo,HB[k]);hi=Math.max(hi,HB[k]);ice=Math.max(ice,IC[k])}
    let far=0;if(p.k==='hut'){far=1;for(let i=0;i<12;i++)if(IC[HI(x+Math.cos(i*.52)*58,z+Math.sin(i*.52)*58)]>.9)far=0}const s=hi-lo+d*.010+ice*60+far*30;if(!best||s<best.s)best={s,x,z}}
  return{...p,x:best.x,z:best.z,r:rr,r0,r1}});
 const flatten=(p,a,b)=>{let s=0,n=0;const R0=Math.ceil(b/CELL),gx=GI(p.x),gz=GI(p.z),each=f=>{for(let z=-R0;z<=R0;z++)for(let x=-R0;x<=R0;x++){const X=gx+x,Z=gz+z;if(X>=0&&Z>=0&&X<GN&&Z<GN)f(Z*GN+X,Math.hypot(X*CELL-HALF-p.x,Z*CELL-HALF-p.z))}};
  if(p.y===undefined){each((k,d)=>{if(d<Math.max(a,6)){s+=HB[k];n++}});p.y=s/n}each((k,d)=>{if(d<b&&IC[k]<.3)HB[k]=lerp(p.y,HB[k],sm(a,b,d))})};
 for(const p of PLACES)flatten(p,p.r0,p.r1);coarse();
 /* trails: gentle grades, and a road already made is always the easier way */
 TRAILS=[];const used=new Uint8Array(CG*CG),ci=new Float32Array(CG*CG),dp=new Float32Array(CG*CG);for(let z=0;z<CG;z++)for(let x=0;x<CG;x++){const k=Math.min(GN-1,Math.round(z*CST))*GN+Math.min(GN-1,Math.round(x*CST));ci[z*CG+x]=IC[k];dp[z*CG+x]=IC[k]>.4&&(RD[k]>40||MD.wall&&RD[k]>14)?1:0}const WK1=k=>WL[(k/GN>>1)*HN+((k%GN)>>1)],lvl=k=>WK1(k)>-400?WK1(k):RL[k];
 for(let n=0;n<LINKS.length;n++){const[a,b]=LINKS[n].split(' ').map(byId),{p,o}=path([a.x,a.z],[b.x,b.z],(k,q,d)=>{const g=Math.abs(CH[q]-CH[k])/d,x=q%CG,z=q/CG|0,e=Math.max(Math.abs(x-CG/2),Math.abs(z-CG/2));return d*(1+(g/.12)**2*1.4+(g>.34?(g-.34)*60:0))*(used[q]&&used[k]?.45:1)*(ci[q]>.3?2.4:1)*(dp[q]?MD.wall?130:14:1)*(e>CG/2-13?4:1)});
  for(const k of o)used[k]=1;let c=curve(p,4);/* where a hairpin all but touches itself, take the short way */for(let i=0;i<c.length;i++)for(let j=Math.min(c.length-1,i+70);j>i+9;j--)if(Math.hypot(c[i][0]-c[j][0],c[i][1]-c[j][1])<21){c.splice(i+1,j-i-1);break}
  TRAILS.push({a:a.id,b:b.id,main:LINKS[n].includes('*'),p:curve(c,4)});if(n%3===0)await tick(.54+n/LINKS.length*.16)}
 TD.fill(60);
 /* no trail is steeper than a loaded car can climb: cut through the rises, fill the dips, and let summits come down to meet the road */
 const GR=(MD.wall?.25:.235)*4,grade=y=>{const a=y.slice(),b=y.slice(),n=y.length;for(let i=1;i<n;i++){a[i]=Math.min(a[i],a[i-1]+GR);b[i]=Math.max(b[i],b[i-1]-GR)}for(let i=n-2;i>=0;i--){a[i]=Math.min(a[i],a[i+1]+GR);b[i]=Math.max(b[i],b[i+1]-GR)}return a.map((v,i)=>(v+b[i])/2)},top=p=>hiP(p)&&!p.set;
 const ND=F32(),NI=new Int16Array(NC),TY=F32(),TW=F32(),seen=[];
 for(let q=0;q<TRAILS.length;q++){const t=TRAILS[q],n=t.p.length,A=byId(t.a),B=byId(t.b),wet=t.p.map(([x,z])=>IC[HI(x,z)]>.42);let y=grade(blurA(blurA(t.p.map(([x,z],i)=>wet[i]?lvl(HI(x,z))-.5:HB[HI(x,z)]),6),5));if(top(A)){A.y=y[0];A.set=1}if(top(B)){B.y=y[n-1];B.set=1}
  /* held to the height of its two ends, of every older trail it meets, and of the river bed where it fords one */
  const lo=new Array(n).fill(-1e9),up=new Array(n).fill(1e9),held=new Uint8Array(n),pin=(i,v)=>{lo[i]=up[i]=v;held[i]=1};t.p.forEach(([x,z],i)=>{const k=HI(x,z);if(wet[i]&&lvl(k))pin(i,lvl(k)-.52);else if(TD[k]<4.5)pin(i,HB[k])});for(let i=0;i<3;i++){pin(i,A.y);pin(n-1-i,B.y)}
  for(let i=1;i<n;i++){lo[i]=Math.max(lo[i],lo[i-1]-GR);up[i]=Math.min(up[i],up[i-1]+GR)}for(let i=n-2;i>=0;i--){lo[i]=Math.max(lo[i],lo[i+1]-GR);up[i]=Math.min(up[i],up[i+1]+GR)}
  y=y.map((v,i)=>lo[i]>up[i]?(lo[i]+up[i])/2:clamp(v,lo[i],up[i]));t.y=y=blurA(y,2).map((v,i)=>held[i]?y[i]:v);t.wet=wet;
  /* each stretch is levelled by its own piece of road only, so hairpins above one another keep their steps; where an older trail runs, it stays as it is */
  seen.length=0;stamp(t.p,7,(k,d,i)=>{if(TW[k]===0){TW[k]=1e-20;ND[k]=999;TY[k]=0;seen.push(k)}if(d<ND[k]){ND[k]=d;NI[k]=i}});stamp(t.p,7,(k,d,i)=>{if(Math.abs(i-NI[k])>9)return;const w=1/((d*d+16)*(d*d+16));TY[k]+=w*y[i];TW[k]+=w});
  for(const k of seen){const d=ND[k];if(RD[k]>8||RD[k]<1.5||IC[k]<.02)HB[k]=lerp(HB[k],TY[k]/TW[k],(1-sm(IC[k]>.5?8:5.5,34,d))*sm(4,13,TD[k])*(IC[k]>.5?1-sm(7,13,d):1));else HB[k]=lerp(HB[k],TY[k]/TW[k],(1-sm(5.5,22,d))*sm(4,13,TD[k]));NI[k]=0;TW[k]=0}for(const k of seen)if(ND[k]<TD[k])TD[k]=ND[k];if(q%4===3)await tick(.70+q*.001)}
 /* a summit that came down to meet its road takes the rock around it down too */
 for(const p of PLACES)if(p.set){const q=36,gx=GI(p.x),gz=GI(p.z);for(let z=-q;z<=q;z++)for(let x=-q;x<=q;x++){const X=gx+x,Z=gz+z;if(X<0||Z<0||X>=GN||Z>=GN)continue;const d=Math.hypot(x,z)*CELL,k=Z*GN+X,m=p.y+Math.max(0,d-14)*.06+Math.max(0,d-74)*1.1;if(HB[k]>m)HB[k]=m+(HB[k]-m)*.10*sm(20,80,d)}}
 for(const p of PLACES)flatten(p,p.r0*.8,p.r0*1.5);
 /* no ford is deeper than the axles, whatever else has been dug there */
 if(MD.wall)for(const t of TRAILS)stamp(t.p,9,(k,d)=>{const l=WK1(k);if(l<-400)return;const m=lerp(l+.35,l-.5,sm(.05,.35,IC[k]));if(HB[k]<m)HB[k]=lerp(m,HB[k],sm(5,9,d))});
 await tick(.75);
 /* obstacles along every trail: bogs in the hollows, rock gardens on the slopes, fallen logs in the woods, bumps anywhere */
 const BG=F32(),SN=F32(),RB=F32();OBST=[];BOULD=[];const wood0=(x,z)=>{const[u,v]=tr.inv(x/HALF,z/HALF);return maxB(WOODS,u,v)};
 const put=(k,a,hard,i)=>{const c=a[a.length>>1];OBST.push({k,x:c[0],z:c[1],p:a,r:a.length*2+4,hard,i})};
 if(!MD.wall)for(const t of TRAILS){const n=t.p.length;let i=26+rnd()*30|0;while(i<n-30){const len=(t.main?6:8)+rnd()*(t.main?6:13)|0,c=t.p[i+(len>>1)],gd=Math.abs(t.y[Math.min(n-1,i+len)]-t.y[i])/(len*4),k=HI(...c),near=PLACES.some(p=>Math.hypot(p.x-c[0],p.z-c[1])<p.r1+34),wt=t.wet.slice(Math.max(0,i-4),i+len+4).some(Boolean),old=OBST.some(o=>Math.hypot(o.x-c[0],o.z-c[1])<70);
   if(!near&&!wt&&!old){const m=half(M,k%GN,k/GN|0),sa=half(SA,k%GN,k/GN|0),u=rnd(),low=HB[k]<58,ty=sa>.3?null:gd<.10&&(low?u<.62:u<.32)?'bog':m>.25||u<.72?'stone':wood0(...c)>.25&&u<.90?'logs':'bumps';if(ty){const a=[];for(let q=i;q<=i+len;q++)a.push(t.p[q]);OBST.push({k:ty,x:c[0],z:c[1],p:a,r:len*2+4,hard:t.main?.6:.7+rnd()*.3})}}
   i+=len+(t.main?95:42)+rnd()*(t.main?90:55)|0}}
 /* where the road is all there is, one obstacle follows another: what the land around it would leave there */
 else for(const t of TRAILS){const n=t.p.length;let i=8+rnd()*6|0,last='',bogs=0;while(i<n-12){const c0=t.p[i],k0=HI(...c0),m=half(M,k0%GN,k0/GN|0),sa=half(SA,k0%GN,k0/GN|0),re=half(RE,k0%GN,k0/GN|0),wo=wood0(...c0),ma=half(MA,k0%GN,k0/GN|0),low=HB[k0]<64,
   W0={bog:(ma>.2?3:low?1.5:.6)*(sa>.25||re>.5?.25:1)*(MD.dry?.35:1)*(MD.bog?1.8:1),stone:1+m*1.6+(MD.rock?1:0),boulder:1+m*1.2+re*.8,slab:.6+m*1.2+re,logs:wo>.2?1.8:.15,fallen:wo>.15?1.7:.2,bumps:1};if(sa>.35){W0.bog=0;W0.logs=.05;W0.fallen=.1;W0.bumps=2.4}if(last)W0[last]*=.35;
   let u=rnd()*Object.values(W0).reduce((a,b)=>a+b,0),ty='stone';for(const k in W0){u-=W0[k];if(u<=0){ty=k;break}}
   const len=({bog:8,stone:7,boulder:7,slab:5,logs:4,fallen:3,bumps:7})[ty]+rnd()*({bog:9,stone:8,boulder:6,slab:5,logs:5,fallen:3,bumps:7})[ty]|0,e=Math.min(n-3,i+len),c=t.p[i+(len>>1)]||c0,gd=Math.abs(t.y[e]-t.y[i])/(len*4),near=PLACES.some(p=>Math.hypot(p.x-c[0],p.z-c[1])<p.r0+14+len*2),wt=t.wet.slice(Math.max(0,i-2),e+2).some(Boolean),old=OBST.some(o=>Math.hypot(o.x-c[0],o.z-c[1])<26+len*2&&o.t!==t);
   if(ty==='bog'&&gd>.13)ty='stone';if(!near&&!wt&&!old&&e<n-5){const a=t.p.slice(i,e+1),hard=(t.main?.68:.82)+rnd()*.18,side=q=>{const p=t.p[Math.max(0,q-1)],r=t.p[Math.min(n-1,q+1)],l=Math.hypot(r[0]-p[0],r[1]-p[1])||1;return[(r[1]-p[1])/l,-(r[0]-p[0])/l,Math.atan2(r[0]-p[0],r[1]-p[1])]};put(ty,a,hard,i);OBST.at(-1).t=t;
    if(ty==='boulder'){let sg=rnd()<.5?1:-1;for(let q=i+1;q<e;q+=2+(rnd()*2|0)){const[sx,sz]=side(q),o=sg*(1.7+rnd()*1.3);BOULD.push({x:t.p[q][0]+sx*o,z:t.p[q][1]+sz*o,k:.75+rnd()*.75,a:.9+rnd()*.5,b:.75+rnd()*.35,yaw:rnd()*6.3,big:1});if(rnd()<.7){const v=-sg*(.3+rnd()*1.4);BOULD.push({x:t.p[q][0]+sx*v+rnd()-.5,z:t.p[q][1]+sz*v+rnd()-.5,k:.30+rnd()*.26,a:1+rnd()*.5,b:.8,yaw:rnd()*6.3})}if(rnd()<.75)sg=-sg}}
    if(ty==='slab')for(let q=i+1;q<e;q+=1+(rnd()*2|0)){const[sx,sz,yw]=side(q);for(const o of[-1.9,-.2,1.6])if(rnd()<.86)BOULD.push({x:t.p[q][0]+sx*(o+rnd()*.5),z:t.p[q][1]+sz*(o+rnd()*.5),k:.95+rnd()*.45,a:1+rnd()*.35,b:.42,yaw:yw+rnd()*.7,flat:.16+rnd()*(.12+.20*hard)})}
    if(ty==='fallen'){const q=i+(len>>1),[sx,sz,yw]=side(q),sg=rnd()<.5?1:-1,R0=.22+rnd()*.14,L=7+rnd()*5,o=sg*(L/2-1.2-rnd()*1.6);BOULD.push({log:1,x:t.p[q][0]+sx*o,z:t.p[q][1]+sz*o,R:R0,hl:L/2,yaw:Math.atan2(-sz*sg,sx*sg)+(rnd()-.5)*.35});for(let w=0;w<3;w++)BOULD.push({x:t.p[q][0]+(rnd()-.5)*7,z:t.p[q][1]+(rnd()-.5)*7,k:.2+rnd()*.25,a:1.2,b:.8,yaw:rnd()*6})}}
   last=ty;i=e+(t.main?4:2)+(rnd()*(t.main?7:5)|0)}}
 for(const o of OBST){if(o.k==='logs'||o.k==='fallen')continue;if(o.k==='bog'){/* how far along and beside its line a place lies: the mud thins out toward both ends and both edges, and stops there */const P=o.p,n=P.length,S0=[0];for(let i=1;i<n;i++)S0.push(S0[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=S0[n-1],B=new Map();stamp(P,2,(k,d,i)=>{const x=(k%GN)*CELL-HALF,z=(k/GN|0)*CELL-HALF;for(let j=Math.max(0,i-1);j<Math.min(n-1,i+1);j++){const[ax,az]=P[j],dx=P[j+1][0]-ax,dz=P[j+1][1]-az,l=dx*dx+dz*dz||1,f=clamp(((x-ax)*dx+(z-az)*dz)/l,j?0:-3,j<n-2?1:4),q=Math.hypot(ax+dx*f-x,az+dz*f-z),b=B.get(k);if(!b||q<b[0])B.set(k,[q,lerp(S0[j],S0[j+1],f)])}});
   for(const[k,[q,s]]of B)BG[k]=Math.max(BG[k],sm(8.4,2.6,q)*sm(-1.2,4.6,s)*sm(-1.2,4.6,L-s)*o.hard);continue}const w=6;stamp(o.p,4,(k,d,i)=>{const e=Math.min(1,Math.min(i,o.p.length-1-i)/1.6+.25),v=sm(w+4,w-2,d)*o.hard*e;{SN[k]=Math.max(SN[k],v*({bumps:MD.wall?.12:.45,boulder:.5,slab:.7}[o.k]||1));if(o.k==='bumps'&&MD.wall)RB[k]=Math.max(RB[k],v)}})}
 for(let k=0;k<NC;k++)if(BG[k]>0)HB[k]-=(MD.wall?.62:.42)*BG[k];
 /* what grows where; the rest of the land maps */
 for(let j=0;j<GN;j++){if(j%80===0)await tick(.78+j/GN*.13);for(let i=0;i<GN;i++){const x=i*CELL-HALF,z=j*CELL-HALF,k=j*GN+i,h=HB[k],td=TD[k],ice=sm(.10,.4,IC[k]),st=half(ST,i,j),sa=half(SA,i,j),m=half(M,i,j),ma=half(MA,i,j),n52=noise(x/52+7,z/52);
  const s=Math.hypot(HB[k+(i<GN-1?1:0)]-HB[k-(i?1:0)],HB[k+(j<GN-1?GN:0)]-HB[k-(j?GN:0)])/(2*CELL);let f=0;if(ice<1&&s<1&&h<205){f=-.08+.55*wood0(x,z)-.6*sm(.15,.5,half(RE,i,j));f=sm(.0,.42,f+.62*fbm(x/250+40,z/250,3)+.16)*sm(-.42,.0,n52)*(1-sm(120,205,h))*(1-sm(.62,1.0,s))*(1-sm(.15,.6,st))*(1-sm(.05,.3,sa))*(1-.8*ma)*(1-ice)*sm(5.5,10.5,td)}
  let bg=BG[k],sn=SN[k];if(ma>.2&&s<.12)bg=Math.max(bg,sm(.25,.8,ma)*sm(-.05,.35,noise(x/34+2,z/34))*sm(5,12,td));if(RD[k]<26&&RD[k]>1&&s<.2)bg=Math.max(bg,.7*sm(.12,.5,noise(x/40,z/40+9))*sm(26,6,RD[k])*sm(6,12,td));if(m>.15)sn=Math.max(sn,sm(.35,.7,s)*sm(0,.4,noise(x/46+5,z/46))*m);if(RD[k]<5&&RD[k]>-20)sn=Math.max(sn,.55+.3*n52);if(IC[k]>.55&&RD[k]>20)sn=0;
  AM[k]=(.36+.16*m-.12*st+.22*bg)*(1-ice*.75)*(1-.55*sa)*lerp(MD.wall?.26:.10,1,Math.max(sm(3.5,9,td),bg*.8,RB[k]*1.25));const o=k*4;WMA[o]=Math.min(255,td*8);WMA[o+1]=f*255;WMA[o+2]=IC[k]*255;WMA[o+3]=clamp(bg>sn?128+bg*127:128-sn*127,0,255)}}
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const k=j*HN+i,K=j*2*GN+i*2,x=i*HC-HALF,z=j*HC-HALF,h=HB[K],w=Math.min(1,sm(60,0,RD[K])+sm(.02,.5,IC[K])),o=k*4;WMB[o]=clamp(sm(.15,.85,ST[k])*(.70+.5*noise(x/170,z/170))+sm(.35,.85,noise(x/210+60,z/210))*.5,0,1)*(1-w*.7)*255;WMB[o+1]=clamp(SA[k]*1.25+.18*SA[k]*noise(x/40,z/40),0,1)*255;WMB[o+2]=clamp(.42+.5*w+.5*MA[k]-.35*ST[k]-.25*sm(60,190,h)+.3*noise(x/300,z/300+30),0,1)*255;WMB[o+3]=clamp(RE[k]*1.5,0,1)*255;if(MD.dry)WMB[o]=Math.max(WMB[o],150);if(RE[k]>.2)WMB[o]=Math.max(WMB[o],200*sm(.2,.6,RE[k]))}
 /* trodden, dusty ground between the houses of a town */
 for(const p of PLACES){const t={city:[1.25,.40],soum:[1.0,.28],fuel:[.9,.25]}[p.k];if(!t)continue;const r=p.r0*t[0],q=Math.ceil((r+24)/HC),gx=Math.round((p.x+HALF)/HC),gz=Math.round((p.z+HALF)/HC);for(let z=-q;z<=q;z++)for(let x=-q;x<=q;x++){const i=clamp(gx+x,0,HN-1),j=clamp(gz+z,0,HN-1),o=(j*HN+i)*4,X=i*HC-HALF,Z=j*HC-HALF,e=sm(r+22,r-14,Math.hypot(X-p.x,Z-p.z)+noise(X/19,Z/19)*20);WMB[o]=Math.max(WMB[o],235*e);WMB[o+1]=Math.max(WMB[o+1],(t[1]+.16*noise(X/23+9,Z/23))*255*e);WMB[o+2]*=1-.8*e}}
 for(const p of PLACES){const r=p.r0+(p.k==='camp'?9:6),q=Math.ceil((r+14)/CELL),gx=GI(p.x),gz=GI(p.z);for(let z=-q;z<=q;z++)for(let x=-q;x<=q;x++){const k=clamp(gz+z,0,GN-1)*GN+clamp(gx+x,0,GN-1),d=Math.hypot(x,z)*CELL,e=sm(r,r+12,d),o=k*4;WMA[o+1]*=e;AM[k]*=lerp(.3,1,e);WMA[o+3]=128+(WMA[o+3]-128)*e}}
 FUEL=PLACES.filter(p=>p.k==='fuel');await tick(.92)}
/* in winter the rivers and lakes are roads */
function seasonLand(){const w=SET.season==='winter';for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const k=j*GN+i;H[k]=w&&IC[k]>.30?Math.max(HB[k],half(WL,i,j)-.02):HB[k]}}

/* ---- reading the land: the same smooth surface the graphics chip draws ---- */
const DS0=2.3; /* drift noise, texels per metre */
/* quadratic B-spline through the height grid: smooth slopes, no creases */
function splN(A,N,C,x,z){const u=(x+HALF)/C,v=(z+HALF)/C,i=Math.floor(u+.5),j=Math.floor(v+.5),f=u-i,g=v-j,a0=.5*(.5-f)*(.5-f),a1=.75-f*f,a2=.5*(.5+f)*(.5+f),x0=clamp(i-1,0,N-1),x1=clamp(i,0,N-1),x2=clamp(i+1,0,N-1);
 const r=q=>{q=clamp(q,0,N-1)*N;return A[q+x0]*a0+A[q+x1]*a1+A[q+x2]*a2};return r(j-1)*.5*(.5-g)*(.5-g)+r(j)*(.75-g*g)+r(j+1)*.5*(.5+g)*(.5+g)}
const spl=(A,x,z)=>splN(A,GN,CELL,x,z);
/* one channel of a land map, 0..1 */
function map1(A,N,C,c,x,z){const u=clamp((x+HALF)/C,0,N-1.001),v=clamp((z+HALF)/C,0,N-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=(j*N+i)*4+c,w=N*4,a=A[k]+(A[k+4]-A[k])*f;return(a+(A[k+w]+(A[k+w+4]-A[k+w])*f-a)*g)/255}
const wm=(c,x,z)=>map1(WMA,GN,CELL,c,x,z),wb=(c,x,z)=>map1(WMB,HN,HC,c,x,z),bogAt=(x,z)=>Math.max(0,wm(3,x,z)*2-1.004),stoneAt=(x,z)=>Math.max(0,1.004-wm(3,x,z)*2);
const wet=(x,z)=>wm(2,x,z)>.02?splN(WL,HN,HC,x,z):-500; /* level of the water, if any is near */
const bankY=(x,z,t)=>{const e=(t-4.9)/1.3;return e*e>9?0:(SET.season==='winter'?.50:.22)*Math.exp(-e*e)*(.45+Math.abs(smp(x*5+31,z*5)))*(1-sm(.1,.4,wm(2,x,z)))};
const terr=(x,z)=>spl(H,x,z),snowY=(x,z)=>{const s=stoneAt(x,z);return spl(H,x,z)+spl(AM,x,z)*smp(x*DS0,z*DS0)+bankY(x,z,wm(0,x,z)*32)+(s>0?s*.42*smp(x*4+77,z*4):0)};
/* nearest point of the trail network, for getting back on the road */
function nearTrail(x,z){let b=null,bd=1e18;for(const t of TRAILS)for(let i=0;i<t.p.length-1;i++){const p=t.p[i],d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd&&!t.wet[i]){bd=d;b=[p[0],p[1],Math.atan2(p[0]-t.p[i+1][0],p[1]-t.p[i+1][1])]}}return b}
/* ---- the road and its invisible walls: how far outside you are, in metres (negative inside), and which way is back ---- */
const WALLR=8.4;function outside(x,z){let s=wm(0,x,z)*32-WALLR;if(s<-3)return s;for(const p of PLACES){const d=Math.hypot(p.x-x,p.z-z)-(p.r0+(p.k==='city'?26:13));if(d<s)s=d}return s}
