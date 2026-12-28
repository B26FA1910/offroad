/* ================= Time of day and weather ================= */
const TOD={dawn:7.6,day:12.2,gold:15.6,dusk:17.75,night:22.4},WXV={clear:0,snow:.42,storm:1};
let storm=0,stormTo=0,wxT=70,skyT=0;
function skyStep(dt,now){if(SET.tod==='flow'){if(mode==='play'&&!paused)SET.hour=(SET.hour+dt*24/1500)%24}else{const g=TOD[SET.tod],d=((g-SET.hour+36)%24)-12;SET.hour=(SET.hour+(now?d:Math.sign(d)*Math.min(Math.abs(d),dt*2.2))+24)%24}
 if(SET.wx==='auto'){wxT-=dt;if(wxT<=0){wxT=80+Math.random()*130;const q=Math.random();stormTo=q<.55?0:q<.85?.25+Math.random()*.3:.85}}else stormTo=WXV[SET.wx];storm=now?stormTo:storm+clamp(stormTo-storm,-dt*.03,dt*.03)*(SET.wx==='auto'?1:8);
 {const r=LT?.rain||0,q=U.uWet;q.value=now&&r>.3?r:clamp(q.value+(r>q.value?(r-q.value)*dt*.10:-dt*.010*(1-r)),0,1)}
 skyT-=dt;if(skyT>0&&!now)return;skyT=.1;setLight(skyFor(SET.hour,storm))}

/* ================= Shadow camera, glare, chase camera ================= */
function aimSun(x,y,z){const p=sun.target.position.set(x,y,z),t=SHR*2/QL.sh,a=p.dot(sx),b=p.dot(sy);p.addScaledVector(sx,Math.round(a/t)*t-a).addScaledVector(sy,Math.round(b/t)*t-b);sun.position.copy(p).addScaledVector(SUN,170);U.uSh.value.set(p.x,p.z,SHR)}
const glare=new T.Sprite(fx(new T.SpriteMaterial({map:cvs(256,256,(c)=>{const g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,248,230,1)');g.addColorStop(.12,'rgba(255,232,190,.5)');g.addColorStop(.4,'rgba(255,214,160,.14)');g.addColorStop(1,'rgba(255,200,140,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}),blending:T.AdditiveBlending,depthTest:false,depthWrite:false,fog:false,transparent:true,opacity:0}),'plain'));glare.renderOrder=9;glare.scale.setScalar(80);S.add(glare);
function flare(dt){const c=cam.position;let open=LT.sp>.4&&bY.y>-2?1:0;for(let d=14;open&&d<1500;d*=1.25)if(terr(c.x+SUN.x*d,c.z+SUN.z*d)>c.y+SUN.y*d)open=0;
 glare.position.copy(c).addScaledVector(SUN,100);const o=glare.material,k=lerp(.46,.16,LT.night)*(1-.8*sm(.5,.9,LT.flakes))*Math.min(1,LT.sp/3);o.opacity+=((open*k)-o.opacity)*Math.min(1,dt*7)}
const camP=new T.Vector3(),camL=new T.Vector3();let camA=0,garK=0,lookG=0,lookY=0,lookP=0,lookT=0,camUp=0;
const VIEWS=[[4.6,2.7],[0,0],[0,0],[8.4,4.8]];
function camera(dt,snap){const c=me,gar=!$('gar').hidden,rest=mode==='menu'||gar,go=!rest,sp=c.v.length(),sl=c.vf>3?Math.atan2(-c.v.x,-c.v.z):c.yaw;camA+=wrapA(c.yaw+wrapA(sl-c.yaw)*.5-camA)*Math.min(1,dt*(c.on?3.6:1.5));if(snap){camA=c.yaw;lookY=lookP=0}
 lookT-=dt;if(lookT<0){const k=Math.min(1,dt*2.2*(sp>1.5?1:.25));lookY-=lookY*k;lookP-=lookP*k}
 const hood=go&&SET.cam===2,cab=go&&SET.cam===1;let a=camA+lookY,[d,h]=VIEWS[hood?0:go?SET.cam:0],ly=1.35;if(port){d+=1.1;h+=.55}d+=sp*.03;if(!hood&&!cab&&go)d+=c.sp.t;
 if(rest){if(paused)menuT+=dt;const e=paused?1:sm(0,5,menuT);garK=paused?1:garK+((gar?1:0)-garK)*Math.min(1,dt*5);a=c.yaw+lerp(1.9,2.50,e)+Math.sin(menuT*.10)*.34+lookG;{const g=gar&&gView;camera.gv=(camera.gv||0)+((g?1:0)-(camera.gv||0))*Math.min(1,dt*5);if(g){camera.ga=camera.ga===undefined||camera.gv<.05?Math.PI-g[0]:camera.ga+(Math.PI-g[0]-camera.ga)*Math.min(1,dt*5);camera.gh=(camera.gh||0)+(g[1]-(camera.gh||0))*Math.min(1,dt*5)}if(camera.gv>.01)a=lerp(a,c.yaw+camera.ga+lookG,camera.gv)}d=lerp(46,port?11.5:9.6,e);h=lerp(24,port?3.2:2.4,e);ly=lerp(3,port?-1.7:1.0,e);if(garK>.001){d=lerp(d,(port?10.2:6.9)*(c.sp.t-c.sp.f)/4.6,garK);h=lerp(h,port?3.0:2.2,garK);ly=lerp(ly,port?-2.5:.55,garK);d-=camera.gv*1.1*garK;h+=(camera.gh||0)*1.5*camera.gv*garK}}
 if(cab){/* the eye sits in the cabin, and gives a little with every knock */const C=cabinOf(c.cf.id),h=Math.max(dt,.004),ay=clamp((c.v.y-(camera.vy||0))/h,-25,25);camera.vy=c.v.y;const H=camera.hb||(camera.hb=[0,0]);H[1]+=(-H[0]*160-H[1]*15-ay*.16)*Math.min(h,.03);H[0]=clamp(H[0]+H[1]*Math.min(h,.03),-.05,.05);const yy=lookY,pp=-.225-lookP*1.05,cy=Math.cos(yy);V.set(C.eye[0]+Math.sin(yy)*-.05*(yy>0?1:1),C.eye[1]+H[0],C.eye[2]-.03*Math.abs(Math.sin(yy))).applyQuaternion(c.m.quaternion).add(c.m.position);W.set(-Math.sin(yy)*Math.cos(pp),Math.sin(pp),-cy*Math.cos(pp)).applyQuaternion(c.m.quaternion).multiplyScalar(20).add(V);camP.copy(V);camL.copy(W);cam.up.copy(bY).lerp(V3Y,.12).normalize()}
 else if(hood){V.set(c.cf.id==='irves'?-.40:0,c.sp.be+.36-CY,c.sp.co-.12).applyQuaternion(c.q).add(c.p);W.set(Math.sin(lookY)*-20,.9-CY-lookP*14,-.98-Math.cos(lookY)*20).applyQuaternion(c.q).add(c.p);camP.copy(V);camL.copy(W);cam.up.copy(bY).lerp(V3Y,.35).normalize()}
 else{cam.up.set(0,1,0);const pit=clamp(lookP,-.30,1.1),hd=d*Math.cos(pit*.8),hh=h+d*Math.sin(pit*.8);V.set(c.x+Math.sin(a)*hd,c.y+hh,c.z+Math.cos(a)*hd);
  /* ride above the snow, and above any rise between camera and car */
  let g=-1e9;for(let i=0;i<4;i++){const t=i/4,x=lerp(V.x,c.x,t),z=lerp(V.z,c.z,t);g=Math.max(g,(snowY(x,z)+1.0-(c.y+1.4)*t)/(1-t))}V.y=Math.max(V.y,g);
  if(snap||rest)camP.copy(V);else{const k=Math.min(1,dt*9);camP.x=V.x;camP.z=V.z;camP.y+=(V.y-camP.y)*k}const mn=snowY(camP.x,camP.z)+.8;if(camP.y<mn)camP.y=mn;
  const ah=go?4.5*(1-Math.min(1,Math.abs(lookY))):0,sd=!go&&!port?lerp(1.55,2.05,garK):0;W.set(c.x-Math.sin(a)*ah+Math.cos(a)*sd,c.y+ly,c.z-Math.cos(a)*ah-Math.sin(a)*sd);if(snap||!go)camL.copy(W);else{camL.x=W.x;camL.z=W.z;camL.y+=(W.y-camL.y)*Math.min(1,dt*9)}}
 cam.position.copy(camP);if(shake>0){shake-=dt;cam.position.x+=(Math.random()-.5)*shake*.35;cam.position.y+=(Math.random()-.5)*shake*.35}cam.lookAt(camL);
 const f=cab?clamp(Math.atan(1.30/cam.aspect)*114.6,56,69):(port?64:52)+(hood?8:0)+(go&&!cab?Math.min(9,sp*.26):0);if(Math.abs(cam.fov-f)>.05||snap){cam.fov=snap?f:cam.fov+(f-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix()}cam.updateMatrixWorld();
 U.uEye.value.copy(cam.position);const vx=camL.x-cam.position.x,vz=camL.z-cam.position.z,vl=Math.hypot(vx,vz)||1;aimSun(cam.position.x+vx/vl*40,c.y,cam.position.z+vz/vl*40);flare(dt);S.sky.position.copy(cam.position);
 {const y=c.yaw;beam.position.set(c.x-Math.sin(y)*2,c.y+3.6,c.z-Math.cos(y)*2);const tx1=c.x-Math.sin(y)*34,tz1=c.z-Math.cos(y)*34;beam.target.position.set(tx1,lerp(c.y,terr(tx1,tz1),.5)+.4,tz1)}
 GU.b.value+=((go?clamp((sp-13)/24,0,1)*.055:0)-GU.b.value)*Math.min(1,dt*6);snowStep(dt);smokeStep(dt)}

