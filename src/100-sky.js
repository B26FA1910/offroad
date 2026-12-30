/* ================= Time of day and weather ================= */
/* the five hours to choose from, on a day whose sun rises at half past six; every season has its own clock */
const TOD={dawn:7.3,day:12.2,gold:15.9,dusk:18.05,night:22.4},hourOf=k=>clockH(TOD[k]??12.2),TODK=Object.keys(TOD),WXV={clear:0,cloud:.27,snow:.58,storm:1,fog:.10},WXK=['clear','cloud','fog','snow','storm'];
let storm=0,stormTo=0,fogg=0,fogTo=0,wxT=60,skyT=0,flash=0,boltT=8;
/* what comes after what, as weather does: clouds gather before the rain, rain grows into a storm and dies away again; mist comes on cold mornings */
const NEXTW={clear:[['cloud',.70],['fog',.12],['clear',.18]],cloud:[['snow',.46],['clear',.40],['storm',.14]],snow:[['storm',.36],['cloud',.64]],storm:[['snow',.70],['cloud',.30]],fog:[['clear',.65],['cloud',.35]]};
function nextWx(){const cold=SET.hour<9.5||SET.hour>21,L=NEXTW[SET.wx]||NEXTW.clear,W=L.map(([k,p])=>[k,k==='fog'?p*(cold?3:.12):p]);let q=Math.random()*W.reduce((a,b)=>a+b[1],0);for(const[k,p]of W)if((q-=p)<=0)return k;return W[0][0]}
/* hours apart, the short way round */
const hoursTo=(a,b)=>((b-a+36)%24)-12,todNow=()=>{const h=dayH(SET.hour);return h<6.1||h>=19.1?'night':h<8.9?'dawn':h<14.2?'day':h<17.2?'gold':'dusk'};
const wxNow=()=>fogg>.45?'fog':storm<.13?'clear':storm<.42?'cloud':storm<.80?'snow':'storm';
/* a guest in a room lives under the sky of the host */
const guestSky=()=>net.guest()&&net.sky||null;
function skyStep(dt,now){const g=guestSky(),min=g?(g.td==='flow'?g.cy:0):SET.cyc;
 if(min){if(!paused&&!now)SET.hour=(SET.hour+dt*24/(min*60))%24;if(now&&!g)SET.hour=hourOf(SET.tod)}
 else{const d=hoursTo(SET.hour,hourOf(g?g.td:SET.tod));SET.hour=(SET.hour+(now?d:Math.sign(d)*Math.min(Math.abs(d),dt*2.2))+24)%24}
 if(g){stormTo=g.st;fogTo=g.fo}else{if(SET.wcy&&!paused){wxT-=dt;if(wxT<=0){SET.wx=nextWx();wxT=(SET.wx==='fog'?.8:1)*(SET.wcy===2?34+Math.random()*34:100+Math.random()*110)}}stormTo=WXV[SET.wx];fogTo=SET.wx==='fog'?1:0}
 {const q=dt*(g||!SET.wcy?.24:SET.wcy===2?.055:.022);storm=now?stormTo:storm+clamp(stormTo-storm,-q,q);fogg=now?fogTo:fogg+clamp(fogTo-fogg,-q,q)}
 {const r=LT?.rain||0,q=U.uWet;q.value=now&&r>.3?r:clamp(q.value+(r>q.value?(r-q.value)*dt*.10:-dt*.010*(1-r)),0,1)}
 /* lightning, far off, with its thunder rolling in behind */
 if(LT?.rain>.8&&mode==='play'&&!paused){boltT-=dt;if(boltT<0){boltT=9+Math.random()*17;const k=Math.random();flash=calm?.25:.5+.5*k;thunder(1.2-k*.9,.35+.65*k)}}flash=Math.max(0,flash-dt*(flash>.35?3.4:1.1));
 if(U.uX&&LT)U.uX.value=LT.exp*(1+flash*(LT.night>.5?1.5:.45));
 skyT-=dt;if(skyT>0&&!now)return;skyT=.1;setLight(skyFor(SET.hour,storm,fogg))}

/* ================= Shadow camera, glare, chase camera ================= */
function aimSun(x,y,z){const p=sun.target.position.set(x,y,z),t=SHR*2/QL.sh,a=p.dot(sx),b=p.dot(sy);p.addScaledVector(sx,Math.round(a/t)*t-a).addScaledVector(sy,Math.round(b/t)*t-b);sun.position.copy(p).addScaledVector(SUN,170);U.uSh.value.set(p.x,p.z,SHR)}
const glare=new T.Sprite(fx(new T.SpriteMaterial({map:cvs(256,256,(c)=>{const g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,248,230,1)');g.addColorStop(.12,'rgba(255,232,190,.5)');g.addColorStop(.4,'rgba(255,214,160,.14)');g.addColorStop(1,'rgba(255,200,140,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}),blending:T.AdditiveBlending,depthTest:false,depthWrite:false,fog:false,transparent:true,opacity:0}),'plain'));glare.renderOrder=9;glare.scale.setScalar(80);S.add(glare);
function flare(dt){const c=cam.position;let open=LT.sp>.4&&bY.y>-2?1:0;for(let d=14;open&&d<1500;d*=1.25)if(terr(c.x+SUN.x*d,c.z+SUN.z*d)>c.y+SUN.y*d)open=0;
 glare.position.copy(c).addScaledVector(SUN,100);const o=glare.material,k=lerp(.46,.16,LT.night)*(1-.8*sm(.5,.9,LT.flakes))*Math.min(1,LT.sp/3);o.opacity+=((open*k)-o.opacity)*Math.min(1,dt*7)}
const camP=new T.Vector3(),camL=new T.Vector3();let camA=0,garK=0,lookG=0,lookY=0,lookP=0,lookT=0,camUp=0;
let zoomG=1,lookH=0;/* the free part of the screen: its middle and its size */
const whoOn=()=>!$('chr').hidden;const FRM={x:0,y:0,w:0,h:0,t:0};function stage(dt){FRM.t-=dt;if(FRM.t<0||!FRM.w){FRM.t=.25;const g=!$('gar').hidden,look=APP.classList.contains('look');let x1=VW,y0=0,y1=VH;if(g){y0=58;if(!look)x1=box($('gPick')).left-4}else if(whoOn()){y0=58;x1=box($('cPick')).left-4}else if(!$('menu').hidden){x1=box($('pick')).left-4;y0=64;y1=box($('who')).top+8}else if(!$('pau').hidden){y0=0}if(x1<120)x1=VW;if(y1-y0<120){y0=0;y1=VH}Object.assign(FRM,{tx:x1/2,ty:(y0+y1)/2,tw:x1,th:y1-y0});if(!FRM.w)Object.assign(FRM,{x:FRM.tx,y:FRM.ty,w:FRM.tw,h:FRM.th})}const k=Math.min(1,dt*7);FRM.x+=(FRM.tx-FRM.x)*k;FRM.y+=(FRM.ty-FRM.y)*k;FRM.w+=(FRM.tw-FRM.w)*k;FRM.h+=(FRM.th-FRM.h)*k;return FRM}
const VIEWS=[[4.6,2.7],[0,0],[0,0],[8.4,4.8]];
function camera(dt,snap){const c=me;if(whoOn()){whoCam(dt);U.uEye.value.copy(cam.position);aimSun(WH.x,c.y,WH.z);flare(dt);S.sky.position.copy(cam.position);snowStep(dt);smokeStep(dt);return}const gar=!$('gar').hidden,rest=mode==='menu'||gar,go=!rest,sp=c.v.length(),sl=c.vf>3?Math.atan2(-c.v.x,-c.v.z):c.yaw;if(!(go&&FT.on))camA+=wrapA(c.yaw+wrapA(sl-c.yaw)*.5-camA)*Math.min(1,dt*(c.on?3.6:1.5));if(snap){camA=c.yaw;lookY=lookP=0}
 lookT-=dt;if(lookT<0){const k=Math.min(1,dt*2.2*(sp>1.5?1:.25));lookY-=lookY*k;lookP-=lookP*k}
 const wk=go&&FT.on,hood=go&&!wk&&SET.cam===2,cab=go&&!wk&&SET.cam===1;let a=camA+lookY,[d,h]=VIEWS[hood?0:go?SET.cam:0],ly=1.35;if(port){d+=1.1;h+=.55}d+=sp*.03;if(!hood&&!cab&&go)d+=c.sp.t;
 /* at rest the whole car stands in the part of the screen that no panel covers; a finger turns it, two fingers or the wheel bring it closer */
 if(rest){if(paused)menuT+=dt;const e=paused?1:sm(0,5,menuT);garK=paused?1:garK+((gar?1:0)-garK)*Math.min(1,dt*5);a=c.yaw+lerp(1.9,2.42,e)+Math.sin(menuT*.10)*.30*(1-garK*.6)+lookG;{const g=gar&&gView;camera.gv=(camera.gv||0)+((g?1:0)-(camera.gv||0))*Math.min(1,dt*5);if(g){camera.ga=camera.ga===undefined||camera.gv<.05?Math.PI-g[0]:camera.ga+(Math.PI-g[0]-camera.ga)*Math.min(1,dt*5);camera.gh=(camera.gh||0)+(g[1]-(camera.gh||0))*Math.min(1,dt*5)}if(camera.gv>.01)a=lerp(a,c.yaw+camera.ga+lookG,camera.gv)}
  const F1=stage(dt),s=c.sp,th=Math.tan(26*Math.PI/180),hl=(s.t-s.f)/2+.46,hw=s.hw+.3,rk=.95+(c.cf.rf?.22:0),D=Math.max(hl*1.04/(th*F1.w/VH),(rk+.35)/(th*F1.h/VH))*zoomG+hw,p=clamp(lerp(.15,.19,garK)+(camera.gh||0)*.26*camera.gv+lookH,-.02,1.25);
  d=lerp(46,D*Math.cos(p),e);h=lerp(24,.95+D*Math.sin(p),e);ly=lerp(3,.95,e);cam.setViewOffset(VW,VH,VW/2-F1.x,VH/2-F1.y,VW,VH)}else if(cam.view?.enabled)cam.clearViewOffset();
 if(wk)footCam(snap,dt);else if(cab){/* the eye sits in the cabin, and gives a little with every knock */const C=cabinOf(c.cf.id),h=Math.max(dt,.004),ay=clamp((c.v.y-(camera.vy||0))/h,-25,25);camera.vy=c.v.y;const H=camera.hb||(camera.hb=[0,0]);H[1]+=(-H[0]*160-H[1]*15-ay*.16)*Math.min(h,.03);H[0]=clamp(H[0]+H[1]*Math.min(h,.03),-.05,.05);const yy=lookY,pp=-.225-lookP*1.05,cy=Math.cos(yy);V.set(C.eye[0]+Math.sin(yy)*-.05*(yy>0?1:1),C.eye[1]+H[0],C.eye[2]-.03*Math.abs(Math.sin(yy))).applyQuaternion(c.m.quaternion).add(c.m.position);W.set(-Math.sin(yy)*Math.cos(pp),Math.sin(pp),-cy*Math.cos(pp)).applyQuaternion(c.m.quaternion).multiplyScalar(20).add(V);camP.copy(V);camL.copy(W);cam.up.copy(bY).lerp(V3Y,.12).normalize()}
 else if(hood){V.set(c.cf.id==='irves'?-.40:0,c.sp.be+.36-CY,c.sp.co-.12).applyQuaternion(c.q).add(c.p);W.set(Math.sin(lookY)*-20,.9-CY-lookP*14,-.98-Math.cos(lookY)*20).applyQuaternion(c.q).add(c.p);camP.copy(V);camL.copy(W);cam.up.copy(bY).lerp(V3Y,.35).normalize()}
 else{cam.up.set(0,1,0);const pit=rest?0:clamp(lookP,-.30,1.1),hd=d*Math.cos(pit*.8),hh=h+d*Math.sin(pit*.8);const mid=rest?(c.sp.f+c.sp.t)/2:0,ox=c.x+Math.sin(c.yaw)*mid,oz=c.z+Math.cos(c.yaw)*mid;V.set(ox+Math.sin(a)*hd,c.y+hh,oz+Math.cos(a)*hd);
  /* ride above the snow, and above any rise between camera and car */
  /* and stay out of houses, gers and trucks: come closer instead */{let k=1,up=0;for(const o of solids){if(o.h<2||V.y>o.y+o.h+.6||Math.hypot(o.x-c.x,o.z-c.z)>o.r+hd+2)continue;const R1=o.r+.55;if(o.h<4.6){/* high enough to see the car over its roof */const ax=V.x-c.x,az=V.z-c.z,l=Math.hypot(ax,az)||1,q=((o.x-c.x)*ax+(o.z-c.z)*az)/l,w=Math.abs((o.x-c.x)*az-(o.z-c.z)*ax)/l;if(w<R1&&q>.5&&q<l+R1){const t=clamp((q-o.r*.8)/l,.34,1);up=Math.max(up,Math.min(7,c.y+1.2+(o.y+o.h+.5-c.y-1.2)/t-V.y))}continue}for(let q=k;q>.3;q-=.07){if(Math.hypot(lerp(c.x,V.x,q)-o.x,lerp(c.z,V.z,q)-o.z)<R1)k=q-.07}}camera.u9=(camera.u9||0)+(up-(camera.u9||0))*(snap||rest?1:Math.min(1,dt*3));V.y+=camera.u9;camera.k9=camera.k9===undefined||snap||rest?k:Math.min(k,camera.k9+dt*1.4);if(camera.k9<.999){V.x=lerp(c.x,V.x,camera.k9);V.z=lerp(c.z,V.z,camera.k9);V.y+=(1-camera.k9)*1.3}}
  let g=-1e9;for(let i=0;i<4;i++){const t=i/4,x=lerp(V.x,c.x,t),z=lerp(V.z,c.z,t);g=Math.max(g,(snowY(x,z)+1.0-(c.y+1.4)*t)/(1-t))}V.y=Math.max(V.y,g);
  if(snap||rest)camP.copy(V);else{const k=Math.min(1,dt*9);camP.x=V.x;camP.z=V.z;camP.y+=(V.y-camP.y)*k}const mn=snowY(camP.x,camP.z)+.8;if(camP.y<mn)camP.y=mn;
  const ah=go?4.5*(1-Math.min(1,Math.abs(lookY))):0;W.set(ox-Math.sin(a)*ah,c.y+ly,oz-Math.cos(a)*ah);if(snap||!go)camL.copy(W);else{camL.x=W.x;camL.z=W.z;camL.y+=(W.y-camL.y)*Math.min(1,dt*9)}}
 cam.position.copy(camP);if(shake>0){shake-=dt;cam.position.x+=(Math.random()-.5)*shake*.35;cam.position.y+=(Math.random()-.5)*shake*.35}cam.lookAt(camL);
 const f=cab?clamp(Math.atan(1.30/cam.aspect)*114.6,56,69):(port?64:52)+(hood?8:0)+(go&&!cab?Math.min(9,sp*.26):0);if(Math.abs(cam.fov-f)>.05||snap){cam.fov=snap?f:cam.fov+(f-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix()}cam.updateMatrixWorld();
 U.uEye.value.copy(cam.position);const vx=camL.x-cam.position.x,vz=camL.z-cam.position.z,vl=Math.hypot(vx,vz)||1;aimSun(cam.position.x+vx/vl*40,c.y,cam.position.z+vz/vl*40);flare(dt);S.sky.position.copy(cam.position);
 {const y=c.yaw;beam.position.set(c.x-Math.sin(y)*2,c.y+3.6,c.z-Math.cos(y)*2);const D=lampK()===2?48:24,tx1=c.x-Math.sin(y)*D,tz1=c.z-Math.cos(y)*D;beam.target.position.set(tx1,lerp(c.y,terr(tx1,tz1),.5)+(D>30?1.6:.2),tz1);U.uBu.value.copy(bY).lerp(V3Y,.3).normalize().transformDirection(cam.matrixWorldInverse)}
 GU.b.value+=((go?clamp((sp-13)/24,0,1)*.055:0)-GU.b.value)*Math.min(1,dt*6);snowStep(dt);smokeStep(dt)}

