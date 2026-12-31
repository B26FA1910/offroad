/* ================= Windscreen wipers: what lands on the glass, and the two blades that take it off ================= */
/* The glass knows its dirt by angle: WN slices of the fan that the blades sweep, each with [mud, dust or snow; water], and one more pair for the rest of the pane */
const WN=24,WPH=[.07,1.98];/* where the blades lie at rest and where they turn back, radians from the bonnet's edge */
const wipM=()=>once('wipM',()=>fx(new T.MeshLambertMaterial({color:'#0d0f11'}),'plain')),wipG=()=>once('wipG',()=>{const m=new T.BufferGeometry(),p=[],ix=[],box=(x0,x1,y0,y1,z0,z1,q=1)=>{const o=p.length/3;for(const x of[x0,x1])for(const y of[y0,y1])for(const z of[z0,z1])p.push(x,x===x1?(y0+y1)/2+(y-(y0+y1)/2)*q:y,z);ix.push(o,o+1,o+3,o,o+3,o+2,o+4,o+6,o+7,o+4,o+7,o+5,o,o+4,o+5,o,o+5,o+1,o+2,o+3,o+7,o+2,o+7,o+6,o,o+2,o+6,o,o+6,o+4,o+1,o+5,o+7,o+1,o+7,o+3)};
 /* one unit long: a hub, the arm, the blade with its spine */box(-.035,.05,-.035,.035,.0,.055);box(.02,.60,-.013,.013,.040,.056,.55);box(.55,.63,-.016,.016,.014,.050);box(.16,1,-.006,.006,.004,.020);box(.20,.96,-.012,.012,.020,.032,.8);m.setAttribute('position',new T.Float32BufferAttribute(p,3));m.setIndex(ix);const g=m.toNonIndexed();g.computeVertexNormals();return g});
/* lay both blades at the turn k, 0 at rest, 1 where they turn back */
const wpA=new T.Matrix4(),wpB=new T.Matrix4();function wipPose(g,k){if(!g.wip)return;const W=g.b?.wp;for(let i=0;i<2;i++){const m=g.wip[i];m.visible=!!W;if(!W)continue;const a=lerp(WPH[0],WPH[1],k);m.matrix.multiplyMatrices(wpA.fromArray(W[i]),wpB.makeRotationZ(a)).scale(tmp.setScalar(W.L));m.matrixWorldNeedsUpdate=true}}
const newGlass=()=>({a:new Float32Array(WN*2),mo:0,wo:0,ph:0,k:0,run:0,wash:0,t:0});let GL9=newGlass();
const wipMode=()=>SET.wip??-1;/* -1 by itself when it is needed, 1 always, 0 never */
function wipTog(){const n={'-1':1,1:0,0:-1}[wipMode()];SET.wip=n;store();if(n===1)GL9.wash=1.1;snd('click',.6);hint(tx('wip'+(n+1)),2);wipIcon()}
function wipIcon(){for(const id of['qB','kb_wip']){const e=$(id);if(!e)continue;const m=wipMode();e.classList.toggle('on4',m===1);e.classList.toggle('off',m===0)}}
/* mud from the wheels, rain, snow and dust reach the glass; the blades answer */
function glassStep(dt){const c=me,o=GL9,g=c.m;if(!g)return;const v=Math.abs(c.vf),A=o.a,sf=c.wh[0].sf,sf2=c.wh[1].sf,in9=mode==='play'&&!paused;
 let mud=0,wat=0;if(in9){const muddy=((sf?.mud||0)+(sf2?.mud||0))/2,spin=Math.min(8,Math.abs(c.wh[0].spin)+Math.abs(c.wh[1].spin))/8;/* what the front wheels throw up */if(c.on&&muddy>.3)mud+=muddy*(sm(1.5,8,v)*.30+spin*.10);if(c.on&&isW()&&c.softA>.5)mud+=.10*sm(5,14,v);
  if(c.water>.10){wat+=1.4*sm(1,5,v);mud+=.05*sm(1.5,5,v)*(isW()?0:1)}if(isW())mud+=(LT.flakes||0)*(.020+.0045*v);else{wat+=(LT.rain||0)*(.22+.018*v)}
  const dry=isW()?0:(1-(LT.rain||0))*(.05+.006*v);for(let i=0;i<WN;i++){const q=.7+.6*Math.abs(Math.sin(i*2.4+o.t*3.1));A[i*2]=Math.min(1,A[i*2]+mud*q*dt);A[i*2+1]=clamp(A[i*2+1]+(wat*q-dry)*dt,0,1)}o.mo=Math.min(1,o.mo+mud*dt);o.wo=clamp(o.wo+(wat-dry)*dt,0,1);if(!isW())o.mo=Math.max(0,o.mo-dt*(.002+(LT.rain||0)*.03))}
 o.t+=dt;let am=0,aw=0;for(let i=2;i<WN;i++){am+=A[i*2]/(WN-2);aw+=A[i*2+1]/(WN-2)}
 /* the motor: it always finishes the stroke it has begun */const m=wipMode(),pw=!!c.ig||running(),want=in9&&pw&&(m===1||m<0&&(am>.16||aw>.24||o.run&&(am>.05||aw>.07)));if(m<0&&want&&!o.run&&am>.30&&!isW())o.wash=.9;o.run=want?1:0;
 if(want||o.ph>0){const T0=(LT.rain||0)>.75||am>.5||o.wash>0?1.05:1.5,p0=o.k;o.ph+=dt/T0;if(o.ph>=1){o.ph=want?o.ph%1:0}const k=(1-Math.cos(o.ph*Math.PI*2))/2;o.k=k;const lo=Math.min(p0,k)*WN,hi=Math.max(p0,k)*WN;if(o.wash>0){o.wash-=dt;for(let i=0;i<WN;i++)A[i*2+1]=Math.min(1,A[i*2+1]+dt*2.2)}
  /* a wet blade takes nearly all of it, a dry one smears */for(let i=Math.floor(lo);i<=Math.min(WN-1,Math.floor(hi));i++){const f=(Math.min(hi,i+1)-Math.max(lo,i)),wet9=Math.min(1,A[i*2+1]*1.6+(isW()?.6:0));if(f<=0)continue;const q=Math.pow(lerp(.50,.10,wet9),f);A[i*2]*=q;A[i*2+1]*=Math.pow(.06,f)}
  if((p0<.985&&k>=.985||p0>.02&&k<=.02)&&SET.cam===1)snd('wipe',.5+.5*(1-Math.min(1,aw*3)))}
 else o.k=0;
 wipPose(g,o.k);const u=U.uWB.value;for(let i=0;i<WN*2;i++)u[i]=A[i];U.uWO.value.set(o.mo,o.wo,o.k,o.wash>0?1:0)}
