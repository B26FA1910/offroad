/* ================= Input ================= */
let mode='menu',paused=false,shake=0,menuT=0,hitT=0,auto=null;
const key={l:0,r:0,u:0,d:0,h:0,n:0,w:0},pad={st:0,on:0,gas:0,brk:0,hb:0,horn:0,set:0,win:0},I={st:0,gas:0,brk:0,hb:0,ana:0,horn:0,win:0};
const VSET=30; /* top of the speed lever, m/s */
function readInput(v){const d=key.r-key.l;I.ana=!d&&pad.on;I.st=d||clamp(pad.st,-1,1);I.hb=key.h||pad.hb;I.horn=key.n||pad.horn;I.win=key.w||pad.win;
 if(SET.gas==='lever'){pad.set=clamp(pad.set+(key.u-key.d)*.55/60,0,1);const s=pad.set*VSET;I.gas=clamp((s-v)*.4,0,1);I.brk=Math.max(pad.brk,v>s+2?clamp((v-s-2)*.12,0,.7):0);if(I.brk)I.gas=0}
 else{I.brk=Math.max(key.d,pad.brk);I.gas=Math.max(key.u,pad.gas)}}

/* ================= The vehicle: one rigid body on four springs, an engine, a gearbox, four tyres with air in them ================= */
const GRAV=9.81,TQK=1.04,INER=new T.Vector3(3300,3500,1250); /* inertia about pitch, yaw, roll. Weight, power and torque are those of a real vehicle */
let CY=.68,TOPY=.86,DMAX=.54,TRAV=.34,MASS=1900,WR=.46,DMIN=.10,HULL=[];
/* wear and stores of one vehicle; percent of damage, litres, psi */
const NEWW=id=>({eng:0,sus:0,body:0,fuel:CARS[id].tank*.75,cans:0,psi:30,flat:[0,0,0,0],spare:1,km:0,dn:[]});
const me={p:new T.Vector3(),v:new T.Vector3(),w:new T.Vector3(),q:new T.Quaternion(),x:0,y:0,z:0,yaw:0,sp:CARS.huleg,cf:NEWC(),W:NEWW('huleg'),vf:0,slip:0,steer:0,air:0,snow:.34,shown:-1,wh:[0,1,2,3].map(()=>({x:0,z:0,d:.36,on:false,spin:0,a:0,vl:0,n:0,roll:0,soft:0,px:0,pz:0,gy:0,dg:0,wd:0})),gas:0,brk:0,hb:0,m:null,flip:0,rev:0,gear:1,rpm:800,shiftT:0,holdT:0,load:0,dead:0,floodT:0,water:0,wade:0,lockOn:false,temp:60,use:0,/* ignition, seconds of starter left, parking pawl */ig:1,crank:0,prk:0,/* right foot on the gas and on the brake, pressure of the turbo, how the body rocks on its mounts */thr:0,stp:0,bst:0,rkA:0,rkV:0,rkP:0};
const bX=new T.Vector3(),bY=new T.Vector3(),bZ=new T.Vector3(),F0=new T.Vector3(),TQ=new T.Vector3(),pA=new T.Vector3(),pC=new T.Vector3(),rP=new T.Vector3(),vP=new T.Vector3(),nn=new T.Vector3(),ff=new T.Vector3(),ss=new T.Vector3(),tmp=new T.Vector3(),QI=new T.Quaternion(),DQ=new T.Quaternion();
const upg=k=>me.cf.up[k]||0,hasLock=()=>Math.max(me.sp.lock,upg('lock')*3)>1||upg('lock')>0;
/* weight of what is bolted on or carried */
const kitKg=c=>{const u=c.up;return(c.fb?70+c.fb*8:0)+(c.rb?50+c.rb*18:0)+(u.winch?38:0)+(c.rf?[0,38,34,74,96][c.rf]:0)+(c.lt?9:0)+(c.sd?80:0)+(u.tools?16:0)+(u.boards?9:0)+(u.snork?6:0)+(TYRES[c.tyre].r>.03?70:c.tyre==='mt'?24:0)};
/* read a configuration into the driving model */
function fitCar(cf){const c=me,s=c.sp=CARS[cf.id],old=CY;c.cf=cf;WR=tyreR(cf);const lift=liftOf(cf),droop=.175*s.sus;MASS=s.mass+kitKg(cf)+(c.W.cans||0)*18+(PRG.job?160:0);CY=s.cy;TOPY=s.wr+.36;DMAX=.36+droop+lift+.0;TRAV=droop+.15*s.sus;DMIN=Math.max(.09,DMAX-TRAV-.12);
 const L=s.t-s.f;INER.set(MASS*(L*L+2)/12,MASS*(L*L+3.4)/12,MASS*.62);c.K=MASS*GRAV/4/droop;c.CD=.42*2*Math.sqrt(c.K*MASS/4);[[1,s.zf],[-1,s.zf],[1,s.zr],[-1,s.zr]].forEach(([x,z],i)=>{c.wh[i].x=x*(s.ht+(TYRES[cf.tyre].w)*.7);c.wh[i].z=z});
 const w=s.hw+(s.fw>.09?.05:0),b=s.si,sk=cf.sd?.02:0,f=s.f-(cf.fb?.10:0),t=s.t+(cf.rb?.08:0);HULL=[[-w+.1,b+.16,f+.05,1],[w-.1,b+.16,f+.05,1],[0,b+.10,f+.12,1],[-w+.1,b+.16,t-.05,2],[w-.1,b+.16,t-.05,2],[-w+.02,b+.02-sk,-.55,3],[w-.02,b+.02-sk,-.55,3],[-w+.02,b+.02-sk,.55,3],[w-.02,b+.02-sk,.55,3],[0,b-.03,s.zf,4],[0,b-.03,s.zr,4],[0,b,0,4],[-w+.1,s.ho[0]-.05,f+.2,1],[w-.1,s.ho[0]-.05,f+.2,1],...[[-1,s.ws+.1],[1,s.ws+.1],[-1,(s.bed?s.rb[1]:s.t-.45)],[1,(s.bed?s.rb[1]:s.t-.45)]].map(([q,z])=>[q*(w-.22),s.ro-.02,z,5]),[-w+.08,s.be,t-.1,2],[w-.08,s.be,t-.1,2],[0,s.ro+.02,.4,5]].map(a=>Object.assign(new T.Vector3(a[0],a[1]-CY,a[2]),{k:a[3]}));
 c.p.y+=CY-old;c.gp=Math.sqrt(MASS/2300*(.118/.41)/((.118+TYRES[cf.tyre].w)/WR));const g=TYG[cf.tyre];c.tg=g;c.wade=s.wade+lift+(cf.up.snork?.62:0)}
/* ---- ground: what is under a point. mu grip, soft how far things sink, k what it sounds and sprays like ---- */
const TYG={at:{hard:1,mud:.84,sand:.96,snow:.96,ice:.80,rock:.97},mt:{hard:.96,mud:1.10,sand:1.0,snow:1.0,ice:.74,rock:1.06},ice:{hard:.93,mud:.80,sand:.92,snow:1.13,ice:2.1,rock:.92},claw:{hard:.86,mud:1.36,sand:1.02,snow:1.05,ice:.72,rock:1.02},big:{hard:.90,mud:1.26,sand:1.14,snow:1.07,ice:.74,rock:1.10}};
const PSN={road:32,rock:18,mud:16,sand:13,snow:14};
function surface(x,z){const g=me.tg||TYG.at,td=wm(0,x,z)*32,w3=wm(3,x,z),tr=sm(4.4,2.4,td),st=Math.max(0,1.004-w3*2),bg=Math.max(0,w3*2-1.004),wood=wm(1,x,z),wt=U.uWet.value;
 if(isW()){const ice=sm(.44,.55,wm(2,x,z)),bare1=sm(.35,.8,wb(0,x,z)),dr=sm(.10,.5,bg);let soft=(1-ice)*(.72*(1-tr*.95)*(1-.6*bare1)*(1+.25*wood));soft=lerp(soft,1.75,dr*(1-ice));soft*=1-.6*st;return{soft,ice,tr,mu:lerp(lerp(lerp(.80,.92,Math.max(tr*.6,bare1)),.66,dr)*g.snow,.27*g.ice,ice),k:ice>.5?'ice':'snow',st,mud:0,sand:0}}
 const sand=sm(.25,.6,wb(1,x,z)),mst=wb(2,x,z),shore=sm(.20,.46,wm(2,x,z)),mud=sm(.18,.5,bg*SN().mud)*(1-shore);
 let mu=lerp(.80-.16*wt,.92-.12*wt,tr)*g.hard,soft=lerp(.10+.16*mst+.16*wt,.02+.10*wt,tr);mu=lerp(mu,.66*g.sand,sand);soft=lerp(soft,1.0-.42*tr,sand);const sk=st*(1-mud);mu=lerp(mu,.98*g.rock,sk);soft*=1-sk;mu=lerp(mu,.80*g.rock,shore);soft=lerp(soft,.05,shore);
 const bd=Math.min(1.35,bg*SN().mud);mu=lerp(mu,.52*g.mud,mud);soft=lerp(soft,.62+2.75*Math.max(0,bd-.28),mud);
 const y=terr(x,z),q=SN().snw,sn=sm(q[0],q[0]+q[1],y);if(sn>0){mu=lerp(mu,.80*g.snow,sn);soft=lerp(soft,.45*(1-tr),sn)}
 return{soft,ice:0,tr,mu,k:mud>.4?'mud':sand>.5?'sand':sk>.35||shore>.5?'rock':sn>.5?'snow':tr>.4?'dirt':'grass',st:sk,mud,sand}}
const rockUnder=(x,z,y)=>y-snowY(x,z)>.03;
/* push at a point: change speed and spin by an impulse */
function impulse(r,j){me.v.addScaledVector(j,1/MASS);tmp.crossVectors(r,j).applyQuaternion(QI);tmp.set(tmp.x/INER.x,tmp.y/INER.y,tmp.z/INER.z).applyQuaternion(me.q);me.w.add(tmp)}
const invMass=(r,n)=>{tmp.crossVectors(r,n).applyQuaternion(QI);tmp.set(tmp.x/INER.x,tmp.y/INER.y,tmp.z/INER.z).applyQuaternion(me.q).cross(r);return 1/MASS+Math.max(0,tmp.dot(n))};
let nearT=[],bumpN=0,bumpK=0,sting=0;const bumpP=new T.Vector3();
function gather(){nearT=[];const R0=6.2,a=Math.floor((me.p.x-R0)/CS),b=Math.floor((me.p.x+R0)/CS),c=Math.floor((me.p.z-R0)/CS),d=Math.floor((me.p.z+R0)/CS);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){for(const q of cell(i,j).s)if(Math.abs(q.x-me.p.x)<6&&Math.abs(q.z-me.p.z)<6)nearT.push(q);for(const t of cell(i,j).t)if(!t.dead&&Math.abs(t.x-me.p.x)<5.6&&Math.abs(t.z-me.p.z)<5.6)nearT.push({x:t.x,z:t.z,r:.10+t.k*.13,h:t.h,y:t.y,t})}for(const s of solids)if(Math.hypot(s.x-me.p.x,s.z-me.p.z)<s.r+5)nearT.push(s);for(const f of friendsNear())nearT.push(f)}
function fell(t,hard){t.dead=true;if(t.w){t.w.setMatrixAt(t.i,M4.makeScale(0,0,0));t.w.instanceMatrix.needsUpdate=true}tmDirty=true;nearStep(true);for(let i=0;i<14;i++)puff(t.x+(Math.random()-.5)*1.5,t.y+Math.random()*t.h*.6,t.z+(Math.random()-.5)*1.5,me.v.x*.3+(Math.random()-.5)*3,Math.random()*2,me.v.z*.3+(Math.random()-.5)*3,.2+Math.random()*.4,isW()?null:{k:2});snd('crack',.6);if(hard){hit(.25,2);harm('body',2.5,0,.75,-2)}}
/* ---- engine and gearbox ---- */
const ratio=()=>{const s=me.sp,g=me.gear;return(g<0?-s.gr[0]*.95:g===0?0:s.gr[g-1])*s.fd*(SET.low?s.lo:1)};
/* torque at the crank by revs: turbo engines wake up late, others pull evenly; beyond the best revs power is the limit */
const TURBO={v6d:.52,i6d:.62,i4d:.50,v6t:.55,v8t:.62};
function torque(rpm){const s=me.sp,[id0,red,pk]=s.rl,e=s.eng,tb=!!TURBO[e],lo=e==='hyb'?.85:tb?.48:e==='v8s'?.80:.68,on=e==='hyb'?1:tb?pk*.62:pk*.75,t=lerp(lo,1,sm(id0*.7,on,rpm)),tune=1+.12*upg('eng');if(rpm>red)return 0;/* until the turbo has spun up only the engine's own breath is there */return Math.min(s.nm*t,s.kw*1000/(Math.max(rpm,300)*.10472))*(tb?lerp(TURBO[e],1,me.bst):1)*tune*TQK*(1-.62*Math.pow(me.W.eng/100,1.5))}
const running=()=>!!me.ig&&!me.dead&&me.W.fuel>0;
/* the key: stop the engine, or let the starter turn it until it catches */
function ignite(v){const c=me,on=v===undefined?!(c.ig||c.crank>0):v;if(!on){if(!c.ig&&c.crank<=0)return;c.crank=0;if(running())snd('stop',.8);c.ig=0;if(SET.gbox!=='man'&&Math.abs(c.vf)<1.2)c.prk=1;padMode();hint(tx('engoff'),2);return}
 if(running()||c.crank>0)return;c.ig=0;c.crank=.95;c.bad=c.W.fuel<=0?(c.W.cans?'usecan':'callfuel'):c.W.eng>=99?'fixh':c.dead?'floodh':'';snd(c.bad?'crank':'start',.8);padMode()}
function crankStep(dt){const c=me;/* an automatic left without its engine ends up in P */if(!c.ig&&c.crank<=0&&!c.prk&&SET.gbox!=='man'&&c.on&&!rp.on&&c.v.length()<.35&&I.gas<.05){c.prk=1;c.gear=1;padMode()}if(c.crank<=0)return;c.crank-=dt;if(c.crank>0)return;c.crank=0;if(c.bad){hint(tx(c.bad),4);padMode();return}c.ig=1;c.rpm=c.sp.rl[0]*1.7;padMode();if(c.prk&&mode==='play')hint(tx(SET.gbox==='man'?'prkm':'prkh'),3)}
/* P: the pawl of an automatic, the parking brake of a manual */
function park(v){const c=me,on=v===undefined?!c.prk:!!v;if(on===!!c.prk)return;if(on&&c.v.length()>1.6){hint(tx('stopf'),2);snd('clunk',.4);return}c.prk=on?1:0;if(SET.gbox!=='man')c.gear=1;snd('clunk',.6);padMode();if(on){hint(tx('prkon'),2);shut=null}}
/* what the lever shows */
const gearT=()=>me.gear<0?'R':me.prk&&SET.gbox!=='man'?'P':me.gear===0?'N':SET.gbox==='man'?String(me.gear):'D';
const lampTog=()=>{const n=(lampK()+1)%3;SET.lamp=n;store();snd('click',.7);hint(tx('lamp'+n),1.8);setLight(LT);padMode()};
function shift(n,quiet){const c=me,m=c.sp.gr.length;n=clamp(n,-1,m);if(n===c.gear)return;c.gear=n;c.shiftT=SET.gbox==='man'?.38:.26;c.holdT=.65;if(!quiet)snd('clunk',.5)}
function gearbox(h){const c=me,s=c.sp,[id0,red]=s.rl;c.shiftT-=h;c.holdT-=h;const avg=c.wh.reduce((a,w)=>a+(w.on?w.vl:c.vf)/WR+w.spin,0)/4;let r=ratio(),wr=Math.abs(avg*r)*9.549;
 if(SET.gbox!=='man'&&!c.prk&&running()){/* automatic: brake at a standstill selects reverse, throttle selects drive */
  if(c.gear<1&&I.gas>.05&&c.vf>-.8)shift(1,true);else if(c.gear>=1&&I.brk>.05&&I.gas<.05&&c.vf<.8&&!c.hold1)shift(-1,true);if(c.gear===0)shift(1,true);
  if(c.gear>0&&c.holdT<0){const th=Math.max(c.load,I.gas),up1=lerp(.42,.93,th*th)*red,dn1=lerp(.22,.46,th)*red,slipN=c.wh.reduce((a,w)=>a+Math.abs(w.spin),0)/4;if(wr>up1&&c.gear<s.gr.length&&!(slipN>4&&th<.99&&c.vf<6)){const nx=wr*s.gr[c.gear]/s.gr[c.gear-1];if(nx>id0*1.25)shift(c.gear+1,true)}else if(c.gear>1&&wr<dn1&&wr*s.gr[c.gear-2]/s.gr[c.gear-1]<red*.90)shift(c.gear-1,true)}}
 const slipR=id0+I.gas*lerp(.18,.34,I.gas)*(red-id0),tgt=!running()?(c.crank>0?230+60*Math.sin(c.crank*40):0):c.gear===0||c.prk?id0+I.gas*(red*1.02-id0):Math.max(wr,c.shiftT>0?wr:Math.min(slipR,wr<slipR?slipR:wr));c.rpm+=(tgt-c.rpm)*Math.min(1,h*(c.gear===0||c.prk?5:c.shiftT>0?9:16));c.rpm=clamp(c.rpm,0,red*1.06)}
/* how far the front wheels turn: to the stops at a walk, a few degrees on a fast road */
const steerMax=v=>lerp(me.sp.mass<1500?.60:me.sp.zr-me.sp.zf>3.1?.565:.575,.125,sm(1,27,Math.abs(v)));
/* ---- one step of the body ---- */
function physics(h){const c=me,{p,v,w,q,sp:s}=c;QI.copy(q).invert();bX.set(1,0,0).applyQuaternion(q);bY.set(0,1,0).applyQuaternion(q);bZ.set(0,0,1).applyQuaternion(q);F0.set(0,-GRAV*MASS,0);TQ.set(0,0,0);
 const vf=-v.dot(bZ),sp=v.length(),low=!!SET.low,man=SET.gbox==='man';c.vf=vf;const dmax=DMAX,K=c.K*(1-.25*c.W.sus/100),CD=c.CD*(1-.55*c.W.sus/100);gearbox(h);
 /* pedals: in an automatic the brake pedal drives backwards once it stands in reverse */
 c.thr+=clamp(I.gas-c.thr,-h*9,h*5.5);c.stp+=clamp(I.brk-c.stp,-h*10,h*6);let thr=c.thr,brk=c.stp;if(!man&&c.gear<0){if(thr>.05)brk=Math.max(brk,1),thr=0;else{thr=brk;brk=0}}if(!man&&c.gear>0&&vf<-1.2&&thr>0){brk=1;thr=0}
 const R0=ratio(),dir=c.gear<0?-1:1,cut=c.shiftT>0||c.gear===0||!!c.prk||!running(),ovr=c.rpm>s.rl[1]*.995&&Math.sign(vf||dir)===dir,sh=c.shiftT>0&&!man&&c.gear!==0&&!c.prk&&running()?.35:0,/* an automatic lets a third of the pull through while it changes gear */tq=cut&&!sh?0:(ovr?0:torque(c.rpm)*thr*(1-sm(s.vm-2,s.vm+1.5,vf)))*(sh||1),miss=c.W.eng>70&&Math.random()<(c.W.eng-70)/90?.2:1;
 const eb=cut&&(c.gear===0||c.prk)?0:(.075*s.nm+.030*s.nm*c.rpm/s.rl[1])*(1-thr)*Math.abs(R0)/WR*1.05;{const w=TURBO[s.eng]?clamp((c.rpm-s.rl[0]*1.1)/(s.rl[2]*.75-s.rl[0]*1.1),0,1)*thr:thr;c.bst+=(w-c.bst)*Math.min(1,h*(w>c.bst?2.1:4.5))}let drv=tq*miss*R0/WR*.86;const roll0=-Math.sign(vf)*eb;c.load=thr;c.pw=Math.abs(tq)*c.rpm*.10472/1000/TQK;c.rev=c.gear<0?1:0;
 const creep=!man&&running()&&thr<.03&&brk<.03&&Math.abs(vf)<1.4&&!low?dir*MASS*.35:0,/* standing in gear holds the car on a gentle slope; on a steep one it takes P, the brake or the handbrake */park=c.prk?1:rp.on?(thr<.03&&brk<.05&&sp<.6?.5:0):(thr<.03&&brk<.05&&sp<(man?1:2)&&(!man||sp<.5))?(man&&c.gear===0?.05:.24):0;
 let on=0;const lim=steerMax(vf),ang=-c.steer*lim-(c.W.sus>45?(c.W.sus-45)*.0006*Math.sin(c.W.km*9):0),lk=c.lockOn,lev=SN().lev,wetH=!isW();let wa=0,wfront=0;
 const mx=[0,0,0,0];for(let i=0;i<4;i++){const o=c.wh[i];mx[i]=o.n*(o.sf?.mu||.8)*(o.pm||1)}
 for(let i=0;i<4;i++){const o=c.wh[i],psi=c.W.flat[i]?4:c.psi??c.W.psi;pA.copy(p).addScaledVector(bX,o.x).addScaledVector(bY,TOPY-CY).addScaledVector(bZ,o.z);const d0=o.d;pC.copy(pA).addScaledVector(bY,-d0);
  const a=i<2?ang:0,cs=Math.cos(a),sn=Math.sin(a);ff.copy(bZ).multiplyScalar(-cs).addScaledVector(bX,-sn);let fx1=ff.x,fz1=ff.z;const fl=Math.hypot(fx1,fz1)||1;fx1/=fl;fz1/=fl;const wx=WR*.68;
  let g0=ground(pC.x,pC.z),gf=ground(pC.x+fx1*wx,pC.z+fz1*wx),gb=ground(pC.x-fx1*wx,pC.z-fz1*wx),gr=ground(pC.x-fz1*.22,pC.z+fx1*.22),gl=ground(pC.x+fz1*.22,pC.z-fx1*.22);
  const sf=surface(pC.x,pC.z);if(rockUnder(pC.x,pC.z,g0)){sf.soft=0;sf.mu=.98*c.tg.rock;sf.k='rock';sf.st=1}o.soft=sf.soft;o.sf=sf;
  /* air pressure: soft tyres float and grip, hard ones cut in */
  const fo=Math.pow(psi/24,.72)*c.gp,gA=clamp(1+(24-psi)*.0125,.86,1.22),pm=sf.k==='mud'||sf.k==='sand'||sf.k==='snow'?gA:sf.k==='rock'?1+(gA-1)*.75:1+(gA-1)*.25;o.pm=pm*(c.W.flat[i]?.72:1);
  const s0=.150*sf.soft*fo*Math.min(1.25,Math.max(.55,o.n/(MASS*GRAV/4)));o.sk=(o.sk||0)+(s0-(o.sk||0))*Math.min(1,h*6);const sink=.012+Math.min(.50,o.sk+o.dg),dp=wetH?wet(pC.x,pC.z)+lev-g0:-9;o.wd=dp;if(dp>0){wa+=Math.min(dp+sink,1.6)/4;if(i<2)wfront=Math.max(wfront,dp+sink)}
  let he=Math.max(g0,gf-.12*(WR/.46),gb-.12*(WR/.46),(gr+gl)/2-.02)-sink;o.gy=g0;o.sag=clamp((26-psi)*.0024,0,.055)*(sf.soft>.8?.5:1);he-=o.sag*.6;
  const dc=bY.y>.25?(pA.y-he-WR)/bY.y:9,d=clamp(dc,DMIN,dmax);o.d=d;o.on=dc<dmax;const cv=clamp((d0-d)/h,-5,5),comp=dmax-d;o.comp=comp;
  const wsp=dir*Math.min(28,c.rpm*.10472/Math.max(6,Math.abs(R0)));if(!o.on){o.n=0;o.spin+=((thr>.05&&!cut?wsp-vf/WR:0)-o.spin)*Math.min(1,h*3);o.dg*=1-h*2;continue}on++;
  let N=K*comp+CD*cv*(cv<0?1.15:1)+(comp>TRAV?150000*(comp-TRAV):0)+(dc<DMIN?170000*(DMIN-dc):0);const o2=c.wh[i^1];N+=clamp((comp-(o2.comp||comp))*9000*(MASS/1900),-2500,2500);N=clamp(N,0,MASS*33);o.n=N;
  if(dc<DMIN+.01&&cv>1.9)sting=Math.max(sting,cv);
  const lf=clamp((gf-gb)/(2*wx),-1.8,1.8),ls=clamp((gr-gl)/.44,-1.8,1.8);nn.set(-fx1*lf+fz1*ls,1,-fz1*lf-fx1*ls).normalize();o.nx=nn.x;o.nz=nn.z;
  rP.copy(pC).addScaledVector(nn,-WR*.9).sub(p);vP.crossVectors(w,rP).add(v);ff.addScaledVector(nn,-ff.dot(nn)).normalize();ss.crossVectors(ff,nn);const vl=vP.dot(ff),vs=vP.dot(ss);o.vl=vl;
  F0.addScaledVector(nn,N);TQ.add(tmp.crossVectors(rP,nn).multiplyScalar(N));
  /* grip circle: what the drive uses is missing sideways. Open differentials pass no more than the weaker wheel can hold */
  const mu=sf.mu*o.pm*(1-(sf.k==='rock'?.10:sf.k==='ice'?.05:.22)*sm(6,21,sp))*(sf.k==='mud'||sf.k==='sand'?1+.18*upg('boards')*(sp<2?1:0):1),max=mu*N;const hold=MASS/4/h*.35,ns=Math.max(1,c.nSum),load=N/ns;let Fx=drv*(lk?load:.62*load+.095);
  if(!lk&&Math.abs(Fx)>0){const oth=mx[i^1],tc=low?1.75:1.35,cap=Math.max(oth*tc,max*.22);if(Math.abs(Fx)>cap&&cap<max){o.open=1;Fx=Math.sign(Fx)*cap}else o.open=0}
  const tsink=sink-.012,rr1=.014+(sf.k==='grass'?.016:sf.k==='dirt'?.007:.004)+Math.max(0,24-psi)*.0011+(c.W.flat[i]?.10:0)+(rp.T>0?.74:1.04+1.02*sf.mud)*Math.pow(tsink/WR,1.28)*Math.min(1,.45+.27*sf.mud+Math.abs(vl)*(.25-.13*sf.mud));
  const hbk=I.hb&&i>1?1:0,fb=(brk*(brk>.8&&sp>2.5&&s.eng!=='i6d'&&s.eng!=='i4'?.93-.10*(Math.sin(U.uT.value*85+i*1.7)>.2?1:0):.95)+hbk*.8+park)*max+N*rr1;Fx+=(roll0+creep)*load;
  Fx-=Math.sign(vl)*Math.min(fb,Math.abs(vl)*hold);let slipX=0;if(Math.abs(Fx)>max*.98){slipX=(Math.abs(Fx)-max*.98)/max;Fx=Math.sign(Fx)*max*(.95-.13*Math.min(1,slipX))}
  const al=Math.atan2(Math.abs(vs),Math.abs(vl)+.35),latC=Math.sin(1.45*Math.atan(7*al))*(hbk?.55:i>1&&!low?1-.20*thr*sm(4,10,Math.abs(vf)):1),lat=Math.min(Math.sqrt(Math.max(.10*max*max,max*max-Fx*Fx))*latC,Math.abs(vs)*hold);const Fy=-Math.sign(vs)*lat;
  o.lock=hbk||c.prk||brk>.9&&slipX>0;const drvn=thr>.03&&!cut&&slipX>0,tgt=o.lock?-vl/WR:drvn?dir*clamp(Math.abs(wsp)-Math.abs(vl)/WR,0,26)*Math.min(1,slipX*2.5+.15):0;o.spin+=(tgt-o.spin)*Math.min(1,h*9);
  /* a wheel that turns without going anywhere digs its own hole */
  {const sl=Math.abs(o.spin)*WR;if(sf.soft>.35&&sl>1.2&&Math.abs(vl)<2.5)o.dg=Math.min((.34+.10*sf.mud)*Math.min(1.2,sf.soft),o.dg+h*(.038+.038*sf.mud)*sf.soft*Math.min(1,sl/5)*fo*(upg('boards')?.45:1));o.dg*=Math.exp(-h*(Math.abs(vl)*.9+(sf.soft<.3?4:0)+(rp.T>0?.7:0)))}
  F0.addScaledVector(ff,Fx).addScaledVector(ss,Fy);tmp.copy(ff).multiplyScalar(Fx).addScaledVector(ss,Fy);rP.addScaledVector(bY,.13);TQ.add(nn.crossVectors(rP,tmp))}
 c.nSum=c.wh.reduce((a,o)=>a+o.n,0)||1;c.on=on;c.water=wa;
 /* air, deep ground against the belly, water */
 F0.addScaledVector(v,-((.52+.36*s.hw*(s.ro-s.si)*(c.cf.rf?1.18:1))*.62*sp+(on?14*c.softA*Math.min(sp,14):0)));
 if(wa>.02){const k=Math.min(1,wa/.9);F0.y+=MASS*GRAV*.42*sm(.45,1.5,wa);F0.addScaledVector(v,-(MASS*.10*k+MASS*.16*k*sp));const e=5,gx=(wet(p.x-e,p.z)-wet(p.x+e,p.z))/(2*e),gz=(wet(p.x,p.z-e)-wet(p.x,p.z+e))/(2*e);if(Math.abs(gx)+Math.abs(gz)<.5){F0.x+=gx*MASS*26*k;F0.z+=gz*MASS*26*k}}
 c.wf=wfront;
 rope(h);
 if(on<2){/* in the air: settle level with the land below, a kindness of the game */const y0=terr(p.x,p.z),e=2;nn.set(terr(p.x-e,p.z)-terr(p.x+e,p.z),2*e,terr(p.x,p.z-e)-terr(p.x,p.z+e)).normalize();const m=MASS/1900;if(bY.y>.1)TQ.addScaledVector(tmp.crossVectors(bY,nn),(on?1500:3400)*m);TQ.addScaledVector(w,-(on?600:2300)*m)}
 else TQ.addScaledVector(tmp.copy(bY),-w.dot(bY)*1100*MASS/1900);
 if(bY.y<.80&&bY.y>.05&&on)TQ.addScaledVector(tmp.crossVectors(bY,V3Y),(.80-bY.y)*24000*MASS/1900);
 v.addScaledVector(F0,h/MASS);tmp.copy(TQ).applyQuaternion(QI);tmp.set(tmp.x/INER.x,tmp.y/INER.y,tmp.z/INER.z).applyQuaternion(q);w.addScaledVector(tmp,h).multiplyScalar(Math.exp(-h*.45));if(w.lengthSq()>49)w.setLength(7);
 /* hull against the ground: a stone, a bank, a hard landing, the roof */
 for(const b of HULL){rP.copy(b).applyQuaternion(q);const x=p.x+rP.x,y=p.y+rP.y,z=p.z+rP.z,soft=c.softA>.6?.10*c.softA:0,g=ground(x,z)-.03-soft;if(y>=g)continue;const e=.22;nn.set(ground(x-e,z)-ground(x+e,z),2*e,ground(x,z-e)-ground(x,z+e));nn.normalize();const pen=(g-y)*nn.y;vP.crossVectors(w,rP).add(v);const vn=vP.dot(nn);let j=-vn*(vn<-1.5?1.12:1)+Math.min(1.6,pen*7);if(j<=0)continue;j/=invMass(rP,nn);j*=.55;ss.copy(vP).addScaledVector(nn,-vn);const vt=ss.length();const jn=ff.copy(nn).multiplyScalar(j);if(vt>.05)jn.addScaledVector(ss,-Math.min(.30*j,vt*MASS*.12)/vt);impulse(rP,jn);
  if(-vn>bumpN&&vn<-1.4){bumpN=-vn;bumpK=b.k;bumpP.set(b.x,b.y+CY,b.z)}if(vn<-1.6&&Math.random()<.5)puff(x,g+.1,z,v.x*.4+(Math.random()-.5)*4,1+Math.random()*2,v.z*.4+(Math.random()-.5)*4,.15+Math.random()*.25,dustOf(c.wh[0].sf))}
 /* trunks, houses, gers, friends */
 if(nearT.length){const yw=Math.atan2(bZ.x,bZ.z),sn=Math.sin(yw),cs=Math.cos(yw),X=s.hw+.02,Zf=s.f-(me.cf.fb?.10:0),Zt=s.t;for(const o of nearT){if(o.t?.dead||p.y-CY>o.y+o.h||p.y+1<o.y)continue;const dx=o.x-p.x,dz=o.z-p.z,lx=dx*cs-dz*sn,lz=dx*sn+dz*cs,qx=clamp(lx,-X,X),qz=clamp(lz,Zf,Zt);let ex=lx-qx,ez=lz-qz,d=Math.hypot(ex,ez);if(d>=o.r)continue;
   if(o.t&&o.t.h<(low?6.2:5.4)&&(sp>2.2||o.t.h<2.6)){const k=o.t.h<2.6?.99:.86;v.multiplyScalar(k);fell(o.t,o.t.h>3);continue}
   if(d<.001){ex=Math.abs(lx)/X>Math.abs(lz)/2.2?Math.sign(lx):0;ez=ex?0:Math.sign(lz);d=1;if(!ex&&!ez)ez=-1}else{ex/=d;ez/=d}const pen=o.r-Math.hypot(lx-qx,lz-qz);nn.set(-(ex*cs+ez*sn),0,-(-ex*sn+ez*cs));rP.set(qx*cs+qz*sn,-.05,-qx*sn+qz*cs);vP.crossVectors(w,rP).add(v);if(o.v)vP.sub(o.v);const vn=vP.dot(nn);p.addScaledVector(nn,pen*.5);if(vn<0){const j=-vn*1.15/invMass(rP,nn)*(o.v?.5:1);impulse(rP,ff.copy(nn).multiplyScalar(j));if(vn<-1.5){if(-vn*1.3>bumpN){bumpN=-vn*1.3;bumpK=6;bumpP.set(qx,.85,qz)}if(o.t&&vn<-3&&isW())for(let i=0;i<16;i++)puff(o.x+(Math.random()-.5)*3,o.y+2+Math.random()*4,o.z+(Math.random()-.5)*3,0,-Math.random(),0,.25+Math.random()*.4)}}}}
 /* the invisible wall along the road: firm, but it lets you slide along it */
 if(MD.wall){const s=outside(p.x,p.z);c.edge=s;if(s>-1.6){const e=1.6;let gx=outside(p.x+e,p.z)-outside(p.x-e,p.z),gz=outside(p.x,p.z+e)-outside(p.x,p.z-e);const l=Math.hypot(gx,gz);if(l>.01){gx/=l;gz/=l;const vn=v.x*gx+v.z*gz,k=Math.min(1,(s+1.6)/1.6);if(vn>0){const q=Math.min(1,k*k*(s>0?1:h*14));v.x-=gx*vn*q;v.z-=gz*vn*q}if(s>0){const q=Math.min(9,s*7)*h;v.x-=gx*q;v.z-=gz*q;if(s>.4){p.x-=gx*Math.min(.05,s*.03);p.z-=gz*Math.min(.05,s*.03)}}}}}
 p.addScaledVector(v,h);const wl=w.length();if(wl>1e-5){DQ.setFromAxisAngle(tmp.copy(w).multiplyScalar(1/wl),wl*h);q.premultiply(DQ).normalize()}
 const lim2=HALF-120;for(const k of['x','z'])if(Math.abs(p[k])>lim2){p[k]=Math.sign(p[k])*lim2;v[k]*=-.2;edgeT=2}}
let edgeT=0,acc0=0;
/* ---- wear: what a blow does, and to what ---- */
function harm(k,a,x,y,z){const W=me.W;if(!SET.dmg||a<=0)return;if(k==='body'){a*=(z<-1.3?me.cf.fb:z>1.3?me.cf.rb:me.cf.sd)?.5:1;W.body=Math.min(100,W.body+a);if(a>1.2){const L=W.dn,n=L.find(d=>Math.hypot(d[0]-x,d[1]-y,d[2]-z)<.6);if(n)n[3]=Math.min(1,n[3]+a*.035);else{L.push([+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),Math.min(.9,.16+a*.035)]);if(L.length>6)L.shift()}dentsOn()}}else W[k]=Math.min(100,W[k]+a*(me.cf.sd&&k==='eng'?.45:1))}
const dentsOn=()=>{const m=me.m;if(m)m.u.uDn.value.forEach((v,i)=>{const d=me.W.dn[i];d?v.set(...d):v.set(0,0,0,0)})};
function blown(i,why){const W=me.W;if(W.flat[i])return;W.flat[i]=1;snd('pop',1);say(tx('blown'),2.2);hint(tx(why),4)}
let wearT=0;
function wear(dt){const c=me,W=c.W,s=c.sp,sp=Math.abs(c.vf);
 /* fuel by the work done, stretched so that a tank lasts most of an hour */
 if(running()){const d=s.eng==='v6d'||s.eng==='i6d'||s.eng==='i4d'?.225:s.eng==='hyb'?.215:.285,lh=(s.l100*.075+(c.pw||0)*d)*(c.gear===0||c.load<.02?.55:1);c.use+=(lh-c.use)*Math.min(1,dt*2);W.fuel=Math.max(0,W.fuel-lh*11*dt/3600);if(W.fuel<=0){c.ig=0;padMode();snd('die',.7);say(tx('nofuel'),3);hint(tx(W.cans?'usecan':'callfuel'),5)}else if(W.fuel<s.tank*.12&&!c.lowF){c.lowF=1;hint(tx('lowfuel'),4)}else if(W.fuel>s.tank*.15)c.lowF=0}
 /* temperature: heavy work at walking pace heats it, air and water cool */
 const amb=SN().temp,q=(c.pw||0)/s.kw;c.temp+=((running()?82+q*(me.cf.hd===1?38:46)*(1-.55*sm(2,14,sp))*(1+W.eng/160)-(c.water>.3?16:0)+(amb-10)*.18:amb)-c.temp)*dt*.045;if(c.temp>112&&SET.dmg){W.eng=Math.min(100,W.eng+dt*.7);if(!c.hotT||c.hotT<0){hint(tx('hot'),3);c.hotT=9}}c.hotT=(c.hotT||0)-dt;
 /* water in the intake stops the engine */
 if(c.wf>c.wade&&running()){c.floodT+=dt;if(c.floodT>1.1){c.dead=1;c.ig=0;c.floodT=0;padMode();harm('eng',14);snd('die',.9);say(tx('flood'),3);hint(tx('floodh'),6)}}else c.floodT=Math.max(0,c.floodT-dt);if(c.dead&&c.wf<c.wade-.15&&W.eng<99){c.deadT=(c.deadT||0)+dt;if(c.deadT>2){c.dead=0;c.deadT=0;hint(tx('dryh'),4)}}else c.deadT=0;
 if(W.eng>=99.5&&!c.dead){c.dead=1;c.ig=0;padMode();say(tx('broken'),3);hint(tx('fixh'),6)}
 /* tyres: too soft and fast overheats them, too hard or too soft on sharp stones cuts them */
 wearT-=dt;if(wearT<0&&SET.dmg){wearT=.5;for(let i=0;i<4;i++){const o=c.wh[i];if(!o.on||!o.sf||W.flat[i])continue;const ps=W.psi,to=c.cf.tyre==='mt'||c.cf.tyre==='big'?.45:1;let r=0,why='flatstone';if(o.sf.st>.4&&sp>6)r=(sp-6)*.0011*(ps>30?1+(ps-30)*.12:ps<13?1+(13-ps)*.35:.35)*to;if(ps<17&&sp>16){const q=(17-ps)*(sp-16)*.0009;if(q>r){r=q;why='flatsoft'}}if(Math.random()<r){blown(i,why);break}}}
 W.km+=sp*dt/1000}
let askT=0;
function drive(dt){const c=me;readInput(c.vf);if(auto)auto(c,I);crankStep(dt);askT-=dt;
 /* gas with the engine off, or in P: say what is missing */
 if(I.gas>.3&&askT<0&&!auto){if(!running()&&c.crank<=0){askT=3;hint(tx(c.dead?(c.W.eng>=99?'fixh':'floodh'):c.W.fuel<=0?(c.W.cans?'usecan':'callfuel'):'startit'),3)}else if(c.prk&&running()){askT=3;hint(tx(SET.gbox==='man'?'prkm':'prkh'),3)}}
const st=I.st;{/* arms need a moment for a turn of the wheel; let go, it runs back by itself, the faster the car rolls */const v=Math.abs(c.vf),d=st-c.steer,back=Math.abs(st)<Math.abs(c.steer)&&st*c.steer>=0,w=I.ana?7:back?2.2+3.6*sm(0,7,v):(3.3-1.0*sm(6,24,v))*SET.sens;c.steer+=clamp(d*Math.min(1,dt*16),-w*dt,w*dt)}c.gas=I.gas;c.brk=I.brk;c.hb=I.hb;gather();bumpN=0;bumpK=0;sting=0;c.softA=(c.wh[0].soft+c.wh[1].soft)/2||0;
 acc0+=dt;let n=0;while(acc0>=1/120&&n<8){physics(1/120);acc0-=1/120;n++}if(n===8)acc0=0;
 bZ.set(0,0,1).applyQuaternion(c.q);bY.set(0,1,0).applyQuaternion(c.q);bX.set(1,0,0).applyQuaternion(c.q);if(Math.hypot(bZ.x,bZ.z)>.2)c.yaw=Math.atan2(bZ.x,bZ.z);const o=c.p;c.x=o.x-bY.x*CY;c.y=o.y-bY.y*CY;c.z=o.z-bY.z*CY;
 c.vf=-c.v.dot(bZ);const vs=c.v.dot(bX);c.slip=Math.atan2(vs,Math.max(3,Math.abs(c.vf)));const wasAir=c.air;c.air=c.on?0:c.air+dt;
 /* hard landings go into the springs first, then into the body */
 if(sting>4){const e=sting-4;harm('sus',e*e+e*.5);if(sting>3.8){hit(Math.min(.4,sting*.05),sting*.8);snd('thud',Math.min(1,sting/5))}}
 c.hurtT=(c.hurtT||0)-dt;if(bumpN>3.8&&(c.hurtT<0||bumpN>c.hurtN*1.3)){const e=bumpN-3.8;c.hurtT=.4;c.hurtN=bumpN;if(bumpK===4||bumpK===3){harm('eng',e*e*.40);harm('sus',e*.5)}else harm('body',Math.min(32,e*e*.42+e*.4),bumpP.x,bumpP.y,bumpP.z);if(bumpK===1||bumpK===6&&bumpP.z<-1.2)harm('eng',Math.max(0,e-1.6)*1.6)}
 if(bumpN>2.2)hit(Math.min(.5,bumpN*.035),bumpN);
 for(const w of c.wh){w.a-=((w.on?w.vl:c.vf)/WR+w.spin)*dt}wear(dt);
 c.flip=bY.y<.35&&c.v.length()<1.5?c.flip+dt:0;c.stuck=c.on&&(I.gas>.6||c.gear<0&&I.brk>.6)&&Math.abs(c.vf)<.5&&c.wh.some(w=>Math.abs(w.spin)>3)?(c.stuck||0)+dt:Math.max(0,(c.stuck||0)-dt*.5);
 const go=c.v.length()*dt;if(go<3){PRG.km+=go/1000;G0.km+=go/1000}if(edgeT>0){edgeT-=dt;if(!msgT)say(tx('edge'),1.2)}}
function hit(k,s=0){shake=Math.max(shake,k);if(s>3)shed(k);if(PRG.job&&s>4.2){const l=(s-4.2)*2.6;PRG.job.ok=Math.max(20,PRG.job.ok-l)}if(hitT<=0){hitT=.25;snd(s>4?'crash':'thud',clamp(s/7,.25,1))}}
/* put the car on the ground, upright, looking along yaw */
function setCar(x,z,yaw){const c=me;c.p.set(x,0,z);let y=0,hi=-1e9;for(const o of c.wh){const g=ground(x+o.x*Math.cos(yaw)+o.z*Math.sin(yaw),z-o.x*Math.sin(yaw)+o.z*Math.cos(yaw));y+=g/4;hi=Math.max(hi,g)}y=Math.max(y,hi-.9);const e=1.4,fx1=-Math.sin(yaw),fz1=-Math.cos(yaw),pt=Math.atan((ground(x+fx1*e,z+fz1*e)-ground(x-fx1*e,z-fz1*e))/(2*e)),rl=Math.atan((ground(x-fz1*.8,z+fx1*.8)-ground(x+fz1*.8,z-fx1*.8))/1.6);
 c.q.setFromEuler(EU.set(pt,yaw,rl,'YXZ'));EU.order='XYZ';const d=.36+liftOf(c.cf);c.p.y=y+CY-.02+(WR-c.sp.wr)+liftOf(c.cf);c.v.set(0,0,0);c.w.set(0,0,0);c.steer=0;c.yaw=yaw;c.flip=c.stuck=c.air=0;c.nSum=MASS*GRAV;c.softA=0;c.gear=1;c.prk=0;c.crank=0;c.rpm=c.ig?c.sp.rl[0]:0;c.dead=c.W.eng>=99?1:0;if(c.dead)c.ig=0;c.floodT=0;for(const w of c.wh){w.d=d;w.spin=0;w.on=true;w.vl=0;w.n=MASS*GRAV/4;w.px=1e9;w.dg=w.sk=0;w.y=undefined}acc0=0;unhook(true);bY.set(0,1,0).applyQuaternion(c.q);c.x=x-bY.x*CY;c.y=c.p.y-CY;c.z=z-bY.z*CY;camA=yaw}
let resetAt=-99;
/* right the car where it lies; asked twice, bring it back to the trail */
function rescue(){if(mode!=='play')return;const t=U.uT.value;if(t-resetAt<5){const b=nearTrail(me.p.x,me.p.z);if(b)setCar(b[0],b[1],b[2]);resetAt=-99}else{resetAt=t;setCar(me.p.x,me.p.z,me.yaw);say(tx('again2'),2.2)}camera(1,true)}

/* ================= Winch: the rope has to be hooked to something that stands fast: a tree, a big rock, a fallen trunk, a post or a friend's car ================= */
const WIN=[{len:24,v:1.05,f:1.62},{len:32,v:1.4,f:2.1},{len:44,v:1.8,f:2.7}],rp={on:false,k:'',x:0,y:0,z:0,c:[0,0,0],r:.2,flat:0,L:0,T:0,id:null,t:0,pull:0,walk:0,w0:1},hookF=new T.Vector3(),hookP=new T.Vector3();
const hookAt=(out,front=1)=>{const s=me.sp;return out.set(0,s.si+.24-CY,front>0?s.f-.12:s.t+.10).applyQuaternion(me.q).add(me.p)};
/* everything within reach of the rope in front of the car, best first */
function hookList(){const c=me,R1=WIN[upg('winch')].len,L=[];hookAt(hookF);const fx1=-bZ.x,fz1=-bZ.z,l0=Math.hypot(fx1,fz1)||1,add=(k,x,y,z,r,o={},b=0)=>{const dx=x-hookF.x,dz=z-hookF.z,d=Math.hypot(dx,dz);if(d>R1-1||d<r+1.8)return;const f=(dx*fx1+dz*fz1)/d/l0;if(f<.12)return;/* what stands beyond the edge of the road would drag the car into the ditch */const e=MD.wall?outside(x,z):-3;if(e>3)return;b-=Math.max(0,e+2.5)*3.2;L.push({k,x,y,z,r,d,/* straight ahead and a good way off pulls best */s:(1-f)*26+Math.abs(d-13)*.5+(d<4.5?22:0)-b,...o})};
 for(const f of friends())if(f.m){const a=f.hook(hookF);add('car',a[0],a[1],a[2],.1,{id:f.id},14)}
 const a=Math.floor((c.p.x-R1)/CS),b=Math.floor((c.p.x+R1)/CS),e=Math.floor((c.p.z-R1)/CS),g=Math.floor((c.p.z+R1)/CS);for(let j=e;j<=g;j++)for(let i=a;i<=b;i++){const q=cell(i,j);for(const t of q.t)if(!t.dead&&t.h>6)add('tree',t.x,t.y+.75,t.z,.05+t.k*.17);for(const r of q.r)if(r.k>.72&&r.b>.58)add('rock',r.x,r.y+r.k*.12,r.z,r.k*r.a*.80,{},1);for(const p of q.s)if(p.post)add('post',p.x,p.y+.55,p.z,.16,{},3);for(const o of q.l)if(o.log&&o.R>.2){const u=clamp((hookF.x-o.x)*o.c-(hookF.z-o.z)*o.s,-o.hl*.6,o.hl*.6);add('log',o.x+o.c*u,snowY(o.x,o.z)+o.R*.55,o.z-o.s*u,o.R,{flat:1},-3)}}
 for(const s of solids)if(s.r<.6&&s.h>1.5)add('post',s.x,s.y+.6,s.z,s.r,{},0);L.sort((p,q)=>p.s-q.s);/* no two so close together that a thumb cannot tell them apart */const o=[];for(const q of L){if(o.length>5)break;if(o.some(p=>Math.abs(wrapA(Math.atan2(p.x-hookF.x,p.z-hookF.z)-Math.atan2(q.x-hookF.x,q.z-hookF.z)))<.21))continue;o.push(q)}return o}
const anchors=()=>hookList()[0]||null;
/* choosing: a mark on everything that can hold, tap one (or V again for the lit one) */
let hk=null;function hookOff(){if(!hk)return;hk=null;$('hooks').innerHTML='';APP.classList.remove('hk');if(typeof barShow==='function')barShow()}
function hookFind(){if(rp.on)return;toolTog(false);const L=hookList();if(!L.length){hint(tx('nohook'),4.5);snd('click',.8);return}if(L.length===1){hookUp(L[0]);barShow();return}hookOff();hk={L,i:0,t:14};APP.classList.add('hk');const E=$('hooks');L.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=ICO[a.k];b.append(Math.round(a.d)+' '+tx('m'));b.setAttribute('aria-label',tx('hook'+a.k)+', '+Math.round(a.d));b.onclick=()=>{hk.i=i;hookSel()};E.append(b)});hookNext(0);hint(tx('hookpick'),3);snd('click',.8);barShow()}
function hookNext(d=1){if(!hk)return;hk.i=(hk.i+d)%hk.L.length;[...$('hooks').children].forEach((b,i)=>b.classList.toggle('on',i===hk.i))}
function hookSel(){if(!hk)return;const a=hk.L[hk.i];hookOff();if(Math.hypot(a.x-me.p.x,a.z-me.p.z)>WIN[upg('winch')].len+3||a.k==='car'&&!friendBy(a.id)?.m){hint(tx('nohook'),3);return}hookUp(a);barShow()}
function hookMarks(dt){if(!hk)return;hk.t-=dt;if(hk.t<0||me.v.length()>5){hookOff();return}const E=$('hooks').children,Q=[];hk.L.forEach((a,i)=>{const b=E[i];V.set(a.x,a.y+.2,a.z).project(cam);const on=V.z<1&&V.z>-1;/* what is out of view waits at the edge of the screen */let x=V.x,y=V.y;if(!on||Math.abs(x)>.9){const w=Math.atan2(a.x-cam.position.x,a.z-cam.position.z),h=Math.atan2(camL.x-cam.position.x,camL.z-cam.position.z);x=wrapA(w-h)>0?-.9:.9;y=on?y:-.05+i*.12}Q.push([b,(clamp(x,-.9,.9)*.5+.5)*VW,(.5-clamp(y,-.55,.6)*.5)*VH])});/* side by side, never one over another */Q.sort((p,q)=>p[1]-q[1]);for(let i=1;i<Q.length;i++)Q[i][1]=Math.max(Q[i][1],Q[i-1][1]+68);const over=Q.length?Math.max(0,Q.at(-1)[1]-VW+36):0;for(const[b,x,y]of Q)b.style.transform=`translate(${(x-over).toFixed(1)}px,${y.toFixed(1)}px)`}
/* the driver carries the hook over and puts a strap around the anchor */
function hookUp(a){hookOff();Object.assign(rp,{on:true,k:a.k,c:[a.x,a.y,a.z],r:a.r||.1,flat:a.flat||0,id:a.id||null,T:0,t:0,pull:0,L:99});ropeEnd();const d=Math.hypot(rp.x-hookF.x,rp.y-hookF.y,rp.z-hookF.z);rp.w0=rp.walk=.7+d*.085;snd('clunk',.5);hint(tx('hookgo'),rp.walk)}
function unhook(q){if(!rp.on)return;rp.on=false;rp.T=0;rp.walk=0;if(!q)snd('clunk',.5)}
/* where strap and rope meet: a hand's breadth in front of the anchor, on the side of the car */
function ropeEnd(){hookAt(hookF);const[x,y,z]=rp.c;if(rp.k==='car'){rp.x=x;rp.y=y;rp.z=z;return}const dx=hookF.x-x,dz=hookF.z-z,l=Math.hypot(dx,dz)||1,e=rp.r+.42;rp.x=x+dx/l*e;rp.z=z+dz/l*e;rp.y=Math.max(y+(hookF.y-y)*Math.min(.5,e/l),snowY(rp.x,rp.z)+.12)}
/* pull of the rope, for this car as the one that winches and as the one that is winched */
function rope(h){if(rp.on){const W0=WIN[upg('winch')];if(rp.k==='car'){const f=friendBy(rp.id);if(!f||!f.m)unhook();else rp.c=f.hook(hookF)}ropeEnd();tmp.set(rp.x-hookF.x,rp.y-hookF.y,rp.z-hookF.z);const d=tmp.length();
  if(rp.walk>0){rp.walk-=h;if(rp.walk<=0){rp.walk=0;rp.L=d+.15;snd('clunk',.9);hint(tx('hook'+rp.k),2.5)}else if(d>W0.len+3){unhook();hint(tx('ropeoff'),2);return}}
  else{if(d>W0.len+6){unhook();hint(tx('ropeoff'),2);return}
   /* the motor of the winch lives off the battery: with the engine stopped it is slower and weaker */const kE=running()?1:.6,mx=MASS*GRAV*W0.f*(running()?1:.8);if(I.win){if(rp.T<mx*.97)rp.L=Math.max(1.2,rp.L-W0.v*kE*h)}rp.pull=I.win?1:0;pull(d,tmp,hookF,rp,mx)}}
 for(const f of friends())if(f.rope&&f.m){const e=f.rope;hookAt(hookP,e.end);const a=f.nose();tmp.set(a[0]-hookP.x,a[1]-hookP.y,a[2]-hookP.z);const d=tmp.length();if(d<60)pull(d,tmp,hookP,e,e.f)}}
function pull(d,dirv,at,r,max){const x=d-r.L;if(x<=0||d<.5){r.T=0;return}ff.copy(dirv).multiplyScalar(1/d);rP.copy(at).sub(me.p);vP.crossVectors(me.w,rP).add(me.v);const T1=clamp(x*MASS*42-vP.dot(ff)*MASS*5,0,max);r.T=T1;F0.addScaledVector(ff,T1);TQ.add(nn.crossVectors(rP,ff.multiplyScalar(T1)))}
/* rope, steel hook with its eye, and the flat strap around the anchor */
const RSEG=16,ropeM=(()=>{const m=new T.InstancedMesh(new T.CylinderGeometry(.0075,.0075,1,6).rotateX(Math.PI/2),fx(new T.MeshLambertMaterial({color:'#b9561a'}),'thing'),RSEG*8);m.count=0;m.frustumCulled=false;m.castShadow=true;S.add(m);return m})(),strapM=(()=>{const m=new T.InstancedMesh(new T.BoxGeometry(.010,.065,1),fx(new T.MeshLambertMaterial({color:'#c79a2a'}),'thing'),80);m.count=0;m.frustumCulled=false;m.castShadow=true;S.add(m);return m})(),
 hookM=(()=>{const L=[new T.TorusGeometry(.042,.013,8,18,4.6).rotateZ(-2.2).rotateY(Math.PI/2).translate(0,0,.085),new T.CylinderGeometry(.013,.017,.06,10).rotateX(Math.PI/2).translate(0,0,.02),new T.TorusGeometry(.024,.010,8,16).rotateY(Math.PI/2).translate(0,0,-.022)],m0=new Mesher();for(const g of L)m0.geo(g,'#8d9398');const m=new T.InstancedMesh(m0.build(50),fx(new T.MeshPhongMaterial({vertexColors:true,specular:'#ffffff',shininess:70}),'thing'),8);m.count=0;m.frustumCulled=false;m.castShadow=true;S.add(m);return m})();
function ropeDraw(){let n=0,k=0,q=0;const seg=(m,i,ax,ay,az,bx,by,bz,e=1.02)=>{const l=Math.hypot(bx-ax,by-ay,bz-az)||.001;V.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);W.set((bx-ax)/l,(by-ay)/l,(bz-az)/l);m.setMatrixAt(i,M4.compose(V,QQ.setFromUnitVectors(tmp.set(0,0,1),W),W.set(1,1,l*e)))},
  line=(ax,ay,az,bx,by,bz,sl)=>{if(n+RSEG>RSEG*8)return;const sg=Math.min(.9,sl*.55+.02);let X=ax,Y=ay,Z=az;for(let i=1;i<=RSEG;i++){const t=i/RSEG,x=lerp(ax,bx,t),z=lerp(az,bz,t),y=Math.max(lerp(ay,by,t)-sg*4*t*(1-t),i<RSEG?snowY(x,z)+.02:-1e9);seg(ropeM,n++,X,Y,Z,x,y,z);X=x;Y=y;Z=z}seg(hookM,q++,lerp(ax,bx,.985),lerp(ay,by,.985),lerp(az,bz,.985),bx,by,bz,0);V.set(bx,by,bz);W.set(bx-ax,0,bz-az).normalize();hookM.setMatrixAt(q-1,M4.compose(V,QQ.setFromUnitVectors(tmp.set(0,0,1),W),W.set(1.5,1.5,1.5)))};
 if(rp.on){hookAt(hookF);const d=Math.hypot(rp.x-hookF.x,rp.y-hookF.y,rp.z-hookF.z);if(rp.walk>0){/* the hook on its way, at the height of a hand */const u=sm(0,1,1-rp.walk/rp.w0),x=lerp(hookF.x,rp.x,u),z=lerp(hookF.z,rp.z,u);line(hookF.x,hookF.y,hookF.z,x,lerp(hookF.y,snowY(x,z)+.85,Math.min(1,u*6)*(1-u))+(rp.y-hookF.y)*u,z,.9)}
  else{line(hookF.x,hookF.y,hookF.z,rp.x,rp.y,rp.z,Math.max(0,rp.L-d));if(rp.k!=='car'){/* strap: from the hook to both sides, and around the back */const[cx,cy,cz]=rp.c,dx=rp.x-cx,dz=rp.z-cz,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,R1=rp.r*1.03+.012,at3=a=>{const e=Math.cos(a)*R1,s=Math.sin(a)*R1;return rp.flat?[cx+ux*e,cy+s,cz+uz*e]:[cx+ux*e-uz*s,cy,cz+uz*e+ux*s]};let p=[rp.x,rp.y,rp.z];for(let i=0;i<=9;i++){const a=1.05+i/9*(Math.PI*2-2.1),e=at3(a);seg(strapM,k++,...p,...e,1.03);p=e}seg(strapM,k++,...p,rp.x,rp.y,rp.z)}}}
 for(const f of friends())if(f.rope0&&f.m&&q<8){const a=f.nose(),b=f.rope0;line(...a,...b,.05)}ropeM.count=n;strapM.count=k;hookM.count=q;for(const m of[ropeM,strapM,hookM])if(m.count)m.instanceMatrix.needsUpdate=true}

/* ================= Powder, smoke, falling snow ================= */
const PN=340,powder=cvs(128,128,c=>{const r=rng(4);for(let i=0;i<46;i++){const a=r()*7,d=r()*34,x=64+Math.cos(a)*d,y=64+Math.sin(a)*d,q=12+r()*18,g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}
 for(let i=0;i<150;i++){const a=r()*7,d=Math.sqrt(r())*56;c.fillStyle=`rgba(255,255,255,${.2+r()*.75})`;c.beginPath();c.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,.5+r()*1.5,0,7);c.fill()}}),
 pf=new T.InstancedBufferAttribute(new Float32Array(PN*3),3),puffs=(()=>{const g=new T.PlaneGeometry(2,2);g.setAttribute('aF',pf);const m=fx(new T.MeshBasicMaterial({map:powder,color:'#ffffff',transparent:true,depthWrite:false}),'plain',{key:'puff',
  vedit:v=>'attribute vec3 aF;varying vec3 vF;\n'+v.replace('#include <project_vertex>','vF=aF;vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);float ca=cos(aF.y),sa=sin(aF.y);mvPosition.xy+=mat2(ca,sa,-sa,ca)*position.xy*length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*mvPosition;'),
  edit:f=>'varying vec3 vF;uniform vec3 uAmb;\n'+f.replace('#include <alphatest_fragment>','diffuseColor.rgb*=uAmb*uAmb*(vF.z<.5?vec3(.92):vF.z<1.5?vec3(.42,.41,.42):vF.z<2.5?vec3(.50,.40,.28):vF.z<3.5?vec3(.115,.078,.048):vF.z<4.5?vec3(.80,.85,.88):vec3(.62,.52,.36));diffuseColor.a*=vF.x;')});
  return new T.InstancedMesh(g,m,PN)})(),pp=Array.from({length:PN},()=>({t:99,d:1,x:0,y:0,z:0,a:0,b:0,c:0,r:0,g:4.5,k:0,gr:5.5}));puffs.renderOrder=5;puffs.frustumCulled=false;S.add(puffs);let pi=0;
function puff(x,y,z,a,b,c,r,o){Object.assign(pp[pi=(pi+1)%PN],{t:0,d:.5+Math.random()*.75,x,y,z,a,b,c,r,g:4.5,k:0,gr:5.5,al:1},o)}
function puffStep(dt){QQ.identity();for(let i=0;i<PN;i++){const p=pp[i];p.t+=dt;let k=0;if(p.t<p.d){p.b-=p.g*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;const f=1-1.4*dt;p.a*=f;p.c*=f;const u=p.t/p.d;k=p.r*(1.5+u*p.gr);pf.array[i*3]=Math.min(1,u*9)*(1-u)*(1-u)*[.95,.42,.30,.98,.75,.42][p.k|0]*p.al;pf.array[i*3+1]=i*2.4+u*.7;pf.array[i*3+2]=p.k}M4.compose(V.set(p.x,p.y,p.z),QQ,W.set(k,k,k));puffs.setMatrixAt(i,M4)}puffs.instanceMatrix.needsUpdate=pf.needsUpdate=true}
/* what a wheel throws up from each kind of ground */
const DUST={snow:{},ice:{},dirt:{k:2,gr:9,g:.6,d:1.6},grass:{k:2,gr:6,g:2.4,d:.8},sand:{k:5,gr:8,g:1.6,d:1.3},rock:{k:2,gr:7,g:1.2,d:.9},mud:{k:3,gr:1.6,g:9},water:{k:4,gr:3.2,g:8}},dustOf=sf=>{const k=sf?.k||'grass';return U.uWet.value>.35&&(k==='dirt'||k==='grass'||k==='rock')?DUST.mud:DUST[k]};
/* smoke from chimneys, steam from the spring */
let smT=0;function smokeStep(dt){smT-=dt;if(smT>0)return;smT=.15;for(const s of smokes){if(Math.hypot(s[0]-cam.position.x,s[2]-cam.position.z)<240&&Math.random()<.55)puff(s[0],s[1],s[2],.5+LT.wind*.14+Math.random()*.3,.9+Math.random()*.5,LT.wind*.10+Math.random()*.3,.16+Math.random()*.1,s[3]?{d:4+Math.random()*2,g:-.10,k:0,gr:13}:{d:3.2+Math.random()*1.6,g:-.05,k:1,gr:9})}}
/* snowfall lives entirely on the graphics chip: a box of flakes wrapped around the camera, streaked by the wind and by speed */
const FN=1500,flU={uCam:v3(),uOff:v3(),uStr:v3(),uFa:{value:1},uRn:{value:0},uIn:{value:0},uAmb:U.uAmb},flakes=(()=>{const p=[],c=[],ix=[];for(let i=0;i<FN;i++){const b=[Math.random(),Math.random(),Math.random()],s=.6+Math.random()*.9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(...b);c.push(u,v,s)}const o=i*4;ix.push(o,o+1,o+2,o,o+2,o+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aC',new T.Float32BufferAttribute(c,3));g.setIndex(ix);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:flU,transparent:true,depthWrite:false,vertexShader:`attribute vec3 aC;uniform vec3 uCam,uOff,uStr;uniform float uRn,uIn;varying vec3 q;
 void main(){vec3 B=vec3(34.,22.,34.),w=mod(position*B*aC.z*1.7+uOff*(.7+aC.z*.4)-uCam+B*.5,B)-B*.5;vec4 a=viewMatrix*vec4(uCam+w,1.),b=viewMatrix*vec4(uCam+w+uStr*(.8+aC.z*.3),1.);vec2 d=b.xy-a.xy;float l=length(d);vec2 n=l>.0001?d/l:vec2(0.,1.),s=vec2(-n.y,n.x);float r=mix(.011+.013*aC.z,.0045,uRn);
 vec4 v=a;v.xy+=s*aC.x*r+n*(aC.y*r+step(0.,aC.y)*l);v.z=mix(a.z,b.z,step(0.,aC.y));q=vec3(aC.xy,smoothstep(17.,9.,length(w))*smoothstep(.9,2.2,-a.z)*min(1.,.03/(r+l*.25)+.25));/* nothing falls inside the cabin */if(uIn>.5&&(min(-a.z,-b.z)<1.9))q.z=0.;gl_Position=q.z<=0.?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
 fragmentShader:`uniform float uFa;uniform vec3 uAmb;varying vec3 q;void main(){float a=(1.-q.x*q.x)*(1.-q.y*q.y*q.y*q.y);gl_FragColor=vec4(sqrt(uAmb)*1.02,a*q.z*uFa*.85);}`}));m.frustumCulled=false;m.renderOrder=7;S.add(m);return m})();
function snowStep(dt){const rn=LT.rain>.02,w=LT.wind*(.6+.9*Math.max(0,noise(U.uT.value*.3,3)+.35))*(rn?.45:1),a=U.uWind.value,vx=a.x*w,vz=a.y*w,vy=rn?-15:-1.6-w*.12,SK=rn?.030:.017;flU.uRn.value=rn?1:0;flU.uIn.value=mode==='play'&&SET.cam===1&&!me.sp.open?1:0;flU.uFa.value=rn?.55:1;const go=mode==='play'?1:0,m=me.v;flU.uOff.value.x+=vx*dt;flU.uOff.value.y+=vy*dt;flU.uOff.value.z+=vz*dt;flU.uCam.value.copy(cam.position);flU.uStr.value.set((vx-m.x*go)*SK,(vy-m.y*go*.5)*SK,(vz-m.z*go)*SK);
 flakes.geometry.setDrawRange(0,Math.round(FN*Math.max(LT.flakes,LT.rain)*QL.flakes)*6)}

/* ================= Wheels, spray, marks on the ground, snow and mud on the car ================= */
function shed(k){const c=me;if(c.snow<.15)return;c.snow=Math.max(.06,c.snow-k*.5);const o=isW()?null:DUST.mud;for(let i=0;i<14;i++)puff(c.x+(Math.random()-.5)*1.7,c.y+.9+Math.random(),c.z+(Math.random()-.5)*2.6,c.v.x*.75+(Math.random()-.5)*4,1+Math.random()*3,c.v.z*.75+(Math.random()-.5)*4,(.07+Math.random()*.16)*(o?.5:1),o)}
/* snow freezes on and is blown off; mud stays until water washes it away */
function cake(dt){const c=me,v=Math.min(1,Math.abs(c.vf)/18),deep=c.on?c.softA:0;let q;if(isW())q=(deep>.5?.055*v*deep:0)+LT.flakes*.004-(deep>.5?0:.018*v);else{const m=c.on?((c.wh[0].sf?.mud||0)+(c.wh[3].sf?.mud||0))/2:0,sp=Math.max(...c.wh.map(w=>Math.abs(w.spin)))/20;q=m*(.035*v+.05*Math.min(1,sp)+.004)+U.uWet.value*.006*v+.0010*v-(c.water>.25?.10*(.3+v):0)-LT.rain*.006}
 c.snow=clamp(c.snow+q*dt,.03,isW()?.86:1);if(Math.abs(c.snow-c.shown)<.004)return;c.shown=c.snow;c.m.u.uS.value=c.snow;clumps(c.m,c.snow)}
function clumps(m,s){if(!isW())return;const k=m.clump;k.count=k.list.length;k.list.forEach((q,i)=>{const e=sm(q[7],q[7]+.2,s);M4.compose(V.set(q[0],q[1],q[2]),QQ.setFromAxisAngle(V3Y,q[6]),W.set(q[3]*e,q[4]*e,q[5]*e));k.setMatrixAt(i,M4)});k.instanceMatrix.needsUpdate=true}
/* put wheels, axles, spare and shadow of any car where they belong: st = {x,y,z,q,wd:[strut],a:[turn],steer} */
function pose(m,x,y,z,q,wd,wa,st){const s=CARS[m.cf.id],R1=tyreR(m.cf),top=s.wr+.36,tw=s.ht+TYRES[m.cf.tyre].w*.7;m.position.set(x,y,z);m.quaternion.copy(q);const P=[[tw,s.zf],[-tw,s.zf],[tw,s.zr],[-tw,s.zr]];
 for(let i=0;i<4;i++){const[X,Z]=P[i],r=X>0;/* the face of the rim looks outward */QQ.setFromEuler(EU.set(wa[i],i<2?st:0,0,'YXZ'));if(!r){EU.set(-wa[i],(i<2?st:0)+Math.PI,0,'YXZ');QQ.setFromEuler(EU)}M4.compose(V.set(X,top-wd[i],Z),QQ,W.set(1,1,1));m.wh.setMatrixAt(i,M4)}EU.order='XYZ';
 const sp=m.b.spare;if(sp){if(sp[3])QQ.setFromEuler(EU.set(-.30,Math.PI/2,0,'YXZ'));else QQ.setFromAxisAngle(V3Y,-Math.PI/2);M4.compose(V.set(sp[0],sp[1],sp[2]),QQ,W.set(.94,.94,.94))}else M4.makeScale(0,0,0);EU.order='XYZ';m.wh.setMatrixAt(4,M4);m.wh.instanceMatrix.needsUpdate=true;m.uw.uSag.value.x=R1;
 const solid=s.ax==='s';for(let a=0;a<2;a++){const l=top-wd[a*2+1],r=top-wd[a*2],an=Math.atan2(r-l,tw*2);QQ.setFromEuler(EU.set(0,a?Math.PI:0,a?-an:an));M4.compose(V.set(0,(l+r)/2,P[a*2][1]),QQ,W.set(tw/.80,1,1));m.ax.setMatrixAt(a,M4)}m.ax.instanceMatrix.needsUpdate=true}
function shade0(m,x,y,z,gy,q,up){m.ao.visible=up;m.ao.position.set(x,Math.max(gy,y-.02)+.035,z);m.ao.quaternion.copy(q);m.ao.translateZ(m.aoZ||0)}
function lamps(m,brk,hd,k,hi,rv=0){const u=m.u;u.uRv.value+=(rv-u.uRv.value)*k;u.uBrk.value+=(brk-u.uBrk.value)*k;u.uHd.value+=(hd-u.uHd.value)*k;const h=u.uHd.value;const g=.22+.78*darkK();m.glow.visible=h>.05;m.glow.children.forEach((s,i)=>{if(!s.material)return;/* roof lamps burn with the high beam only */if(i>4){s.visible=!!hi;s.material.opacity=.55*g;return}s.material.opacity=i%2?(hi?1:.62)*h*g:(.35+u.uBrk.value*.5)*h*g})}
/* the engine sits on rubber: it shakes the body while the starter turns it, trembles at idle and leans it when the throttle is stabbed. What leaves the tailpipe follows how hard it works */
let rpm0=0,exT=0;function rockStep(dt){const c=me,m=c.m,h=Math.min(dt,.033),t=U.uT.value,on=running(),D=TURBO[c.sp.eng]&&c.sp.eng.endsWith('d'),jr=(c.rpm-rpm0)/Math.max(h,.004);rpm0=c.rpm;
 const free=c.gear===0||c.prk||c.shiftT>0,f=(c.crank>0?Math.sin(t*58)*1.5+Math.sin(t*23)*.8:0)+clamp(jr/5200,-1,1)*(free?1.5:.35)+(on&&!free?c.thr*.9*(.4+.6*c.bst):0);
 for(let i=0;i<2;i++){c.rkV+=(-c.rkA*420-c.rkV*9+f)*h/2;c.rkA+=c.rkV*h/2}const idle=on?(D?.00055:.00018)*Math.max(0,1.5-c.rpm/1500):0,a=clamp(c.rkA,-.02,.02)+idle*Math.sin(t*71);
 if(Math.abs(a)>1e-5){m.quaternion.multiply(QQ.setFromAxisAngle(V3Z,a));m.position.y+=idle*.6*Math.sin(t*83)}
 exT-=dt;if(exT>0||mode!=='play')return;const cold=SN().temp<0||c.temp<45&&SN().temp<12,hard=D&&on&&c.thr>.55?(1-c.bst)*c.thr:0;if(!(c.crank>0&&c.crank<.35)&&!hard&&!(on&&(cold||c.temp<50))){exT=.2;return}exT=hard>.15?.05:c.crank>0?.05:.11;
 const x=.58,y=c.sp.si+.05,z=c.sp.t+.03;V.set(x,y,z).applyQuaternion(c.q);const px=c.x+V.x,py=c.y+V.y,pz=c.z+V.z,bk=.7+c.rpm/2600;if(hard>.15||c.crank>0&&D)puff(px,py,pz,c.v.x*.5+bZ.x*bk,.25,c.v.z*.5+bZ.z*bk,.05+.10*(hard||.5),{k:1,g:-.5,gr:5,d:.8+Math.random()*.5,al:.75});else puff(px,py,pz,c.v.x*.6+bZ.x*bk,.15,c.v.z*.6+bZ.z*bk,.035+Math.random()*.03,{k:0,g:-.35,gr:cold?7:4,d:cold?1.3:.6,al:cold?.42:.22})}
const V3Z=new T.Vector3(0,0,1);
function place(dt){const c=me,m=c.m,lim=steerMax(c.vf),sp=c.v.length();
 for(const w of c.wh)w.y=lerp(w.y??w.d,w.d,dt?Math.min(1,dt*40):1);pose(m,c.x,c.y,c.z,c.q,c.wh.map(w=>w.y),c.wh.map(w=>w.a),-c.steer*lim);{const k=Math.max(...c.W.flat)?.07:clamp((26-c.W.psi)*.0026,0,.05);m.uw.uSag.value.y+=(k-m.uw.uSag.value.y)*.2}
 const gy=c.wh.reduce((s,w)=>s+(w.gy||0),0)/4,up=c.y-gy;shade0(m,c.x,c.y,c.z,gy,c.q,bY.y>.6&&up<1.2);lamps(m,c.brk>.05&&!c.rev?1:0,headOn(),Math.min(1,dt*14),lampK()===2,c.rev&&running()?1:0);ropeDraw();
 if(!dt)return;rockStep(dt);const wet0=!isW(),lev=SN().lev;
 for(let i=0;i<4;i++){const w=c.wh[i];if(!w.on||!w.sf){w.px=1e9;continue}const cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),x=c.x+w.x*cs+w.z*sn,z=c.z-w.x*sn+w.z*cs,slip=Math.min(1,Math.abs(c.slip)*2.2+Math.abs(w.spin)*.05),sf=w.sf,av=Math.abs(c.vf),inW=wet0&&w.wd>.06;
  /* a mark every hand's breadth: front wheels only where they do not run in the same line as the rear */
  const d=Math.hypot(x-w.px,z-w.pz),md=sf.k==='mud'||sf.k==='sand',mw=(WR>.44?.158:.142)+TYRES[c.cf.tyre].w*.6;if(w.px>1e8){w.px=x;w.pz=z}else if(d>.30){const n=Math.min(8,Math.ceil(d/.36)),dx=(x-w.px)/d,dz=(z-w.pz)/d;rolled=w.roll+=d;if(!inW&&sf.k!=='rock'&&(i>1||Math.abs(c.steer)>.12||slip>.25))for(let q=1;q<=n;q++)mark(lerp(w.px,x,q/n),lerp(w.pz,z,q/n),dx,dz,mw+.07*slip,d/n*.62+.04,wet0?clamp(md?.75+.25*slip:.14+.30*U.uWet.value+.5*slip+.4*Math.min(1,sf.soft),.1,1):clamp(.30+.52*Math.min(1,sf.soft)+.2*slip-.12*sf.ice,.2,1));w.px=x;w.pz=z}
  else if(Math.abs(w.spin)>7&&Math.random()<.2&&!inW)mark(x,z,-sn,-cs,.18,.27,1);
  /* powder, dust, mud or water thrown by the wheels */
  const b=c.rev?-1:1,sd=w.x>0?1:-1,th=Math.max(0,Math.abs(w.spin))*.12;
  if(inW){if(Math.random()<Math.min(1,av*.16+Math.abs(w.spin)*.05)*60*dt*QL.flakes)for(let q=0;q<2;q++)puff(x+cs*sd*.25,w.gy+w.wd,z-sn*sd*.25,c.v.x*.35+cs*sd*(1+Math.random()*av*.45)+sn*b,1+Math.random()*(1.2+av*.38),c.v.z*.35-sn*sd*(1+Math.random()*av*.45)+cs*b,.06+Math.random()*(.10+av*.018),DUST.water);continue}
  const D=dustOf(sf),dry=wet0?(D.k===2?(sf.k==='dirt'?1:.35)*(1-U.uWet.value):1):1,sft=Math.min(1,sf.soft),rate=((av/26*(wet0?1:.6)+slip*1.2)*(wet0?.6+.6*sft:.30+1.1*sft)+Math.min(1,Math.abs(w.spin)/12)*1.1)*(sf.ice>.5?.5:1)*30*dt*dry;if((av>2.5||Math.abs(w.spin)>4)&&Math.random()<rate){const heavy=D.k===3;puff(x+sn*.4*b,w.gy+.12,z+cs*.4*b,c.v.x*(heavy?.6:.42)+cs*sd*(.5+Math.random()*1.5)+sn*th*b*(heavy?1.8:1),1+Math.random()*(1.6+slip*2.4+th*(heavy?1.6:.6)),c.v.z*(heavy?.6:.42)-sn*sd*(.5+Math.random()*1.5)+cs*th*b*(heavy?1.8:1),heavy?.03+Math.random()*.07:(.07+Math.random()*(.10+av/30*.13+slip*.20+sft*.14))*(sf.ice>.5?.7:1),D)}}
 /* bow wave in deep snow or deep water */
 if(c.on&&(c.softA>.6&&isW()&&sp>8||c.water>.45&&sp>1.5)&&Math.random()<sp*(c.water>.45?2.4:.9)*dt){const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),s=Math.random()<.5?1:-1,L=-c.sp.f;puff(c.x-sn*L+cs*s*.8,c.y+.3+c.water*.5,c.z-cs*L-sn*s*.8,c.v.x*.55+cs*s*3,1.2+Math.random()*(isW()?2.2:1.2),c.v.z*.55-sn*s*3,.16+Math.random()*.26,isW()?null:DUST.water)}
 /* a hurt or boiling engine shows it */
 if((c.W.eng>55||c.temp>108)&&running()&&Math.random()<dt*(6+c.W.eng*.12)){const f=c.sp.f+.5;puff(c.x+Math.sin(c.yaw)*f+(Math.random()-.5)*.6,c.y+c.sp.ho[0],c.z+Math.cos(c.yaw)*f,c.v.x*.6,1.2,c.v.z*.6,.05+Math.random()*.06,{k:c.W.eng>80?1:0,g:-.6,gr:8,d:1.2})}
 cake(dt)}
