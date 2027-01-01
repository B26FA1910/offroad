/* ================= Helpers ================= */
const $=i=>document.getElementById(i);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let T;
try{T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js')}
catch(e){$('load').textContent='Three.js ачаалагдсангүй. Интернэтээ шалгаад дахин нээнэ үү. / Three.js could not be loaded.';throw e}

/* ================= Settings and progress kept in this browser ================= */
const KEY='snow-offroad-1',SET={lang:'mn',gbox:'auto',dmg:1,steer:'buttons',gas:'pedals',hud:'m',sens:1,gfx:'auto',unit:'kmh',sound:1,cam:1,low:0,lamp:-1,tod:'gold',hour:15.4,wx:'clear',/* minutes a whole day takes, 0 when the hour stands still; weather: 0 stays, 1 changes slowly, 2 quickly */cyc:24,wcy:1,seed:56,map:'mongol',season:'summer',worlds:{}};
try{Object.assign(SET,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
delete SET.num;if(SET.tod==='flow'){SET.tod='gold';SET.cyc=24}if(SET.wx==='auto'){SET.wx='clear';SET.wcy=1}if(![0,6,12,24].includes(SET.cyc))SET.cyc=24;if(![0,1,2].includes(SET.wcy))SET.wcy=1;if(![-1,0,1,2].includes(SET.lamp))SET.lamp=-1;
for(const[k,L]of[['season',['winter','spring','summer','autumn']],['gbox',['auto','man']],['lang',['mn','en']]])if(!L.includes(SET[k]))SET[k]=L[k==='season'?2:0];
/* the driver's own: money, cars and what is bolted to them. Every world keeps what was found there and where the car stands */
const HOMES={mongol:'ub',gobi:'dz',taiga:'khatgal',altai:'ulgii',free:'base'};if(!Object.hasOwn(HOMES,SET.map))SET.map='mongol';const WK=()=>SET.map==='free'?String(SET.seed):SET.map;
const NEWP=()=>({found:{[HOMES[SET.map]]:1},round:{},pk:{},ob:{},km:0,car:null,job:null}),NEWG=()=>({v:2,money:300000,jobs:0,km:0,cid:'shonkhor',cars:{}});
if(SET.g?.v!==2){let m=0,j=0;for(const k in SET.worlds){const w=SET.worlds[k];m+=(+w.money||0)*100;j+=w.jobs|0;SET.worlds[k]={...NEWP(),found:w.found||{base:1},round:w.round||{},km:+w.km||0}}SET.g={...NEWG(),jobs:j};SET.g.money+=Math.min(3e6,m)}
/* cars from before the trail kit existed get it now; what was bought stays bought */
if(SET.g.kit!==3){SET.g.kit=3;for(const k in SET.g.cars){const c=SET.g.cars[k];if(c?.cf){const u=c.cf.up||{};c.old={fb:Math.min(2,u.bump|0),sd:u.slid?1:0,rf:u.tent?4:u.rack?1:0,lt:u.light?1:0};c.cf={id:c.cf.id,col:c.cf.col,up:{winch:u.winch|0,snork:u.snork|0,lift:u.lift|0,lock:u.lock|0,eng:u.eng|0,boards:u.boards|0,cans:u.cans|0}};c.fresh=1}}SET.cam=1}
const G0=SET.g;let PRG;const loadPrg=()=>{PRG=Object.assign(NEWP(),SET.worlds[WK()]||{});SET.worlds[WK()]=PRG};loadPrg();
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(SET))}catch(e){}};
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ================= Perlin noise, fBM, ridged fBM ================= */
const GX=Float32Array.from({length:256},(_,i)=>Math.cos(i/256*Math.PI*2)),GY=Float32Array.from({length:256},(_,i)=>Math.sin(i/256*Math.PI*2)),PM=new Uint8Array(512);
let rnd=rng(56);
function shuffle(){const p=[...Array(256).keys()];for(let i=255;i;i--){const j=rnd()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)PM[i]=p[i&255]}
function noise(x,y){
 const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,u=a*a*a*(a*(a*6-15)+10),v=b*b*b*(b*(b*6-15)+10),A=PM[X&255],B=PM[(X+1)&255],y0=Y&255,y1=(Y+1)&255;
 const h0=PM[A+y0],h1=PM[B+y0],h2=PM[A+y1],h3=PM[B+y1],p=GX[h0]*a+GY[h0]*b,q=GX[h1]*(a-1)+GY[h1]*b,r=GX[h2]*a+GY[h2]*(b-1),s=GX[h3]*(a-1)+GY[h3]*(b-1);
 const m=p+(q-p)*u;return 1.5*(m+(r+(s-r)*u-m)*v)}
function fbm(x,y,o=4){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y);x=x*2.03+17;y=y*2.03+31;a*=.5}return s}
function ridged(x,y,o=5,gain=.5){let s=0,a=.5,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(noise(x,y));n*=n*w;s+=a*n;w=clamp(n*1.6,0,1);x=x*2.07+9;y=y*2.07+5;a*=gain}return s}
